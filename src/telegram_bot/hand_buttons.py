"""Inline actions attached to a hand summary or coaching reply."""
from __future__ import annotations

import re
import uuid
from functools import partial

from .markup import inline_keyboard
from src.coach.followups import extract_followups, suggested_questions
from src.solver.tree_policy import supports_single_size
from .delivery import _alongside_reply, _ResilientStatus, _send_reply


def _review_buttons(bot, ctx, study):
    rows = []
    if study and (url := bot._build_gto_solution_url(ctx)):
        rows.append([dict(text="🧙 在 GTO Wizard 開啟", url=url)])
    hand_id = ctx.get("hand_id")
    # Four bytes reserved for hdm: in Telegram's 64-byte callback.
    if ctx.get("hand") and isinstance(hand_id, str) and re.fullmatch(r"[A-Za-z0-9_]{1,60}", hand_id):
        rows.append([dict(text="🎯 建立 Drill", callback_data=f"hdm:{hand_id}")])
    return rows


def _finalize_followups(
    bot, chat_id: int, response: str, include_gto_link: bool = False
) -> tuple[str, dict | None]:
    clean, recovered = extract_followups(response)
    if recovered:
        ctx = bot.session_manager.hand_contexts.get(chat_id)
        if ctx is not None:
            ctx["followup_questions"] = recovered
            ctx["_followup_sent"] = False
    markup = bot._build_followup_markup(chat_id, include_gto_link=include_gto_link)
    return clean, markup


def with_study_video(session, chat_id, checkpoint, response, markup):
    """Only accepted coach turns qualify. Keep links out of Markdown and session history."""
    history = session.history_checkpoint(chat_id)
    if history == checkpoint or len(history) < 2 or history[-2][0] != "user":
        return response, markup
    context = session.hand_contexts.get(chat_id) or {}
    if (context.get("validation") or {}).get("user_warning"):
        return response, markup
    if re.search("即時策略|即時協助|對局中|牌局進行中|請先完成牌局|請先作答|先說說你的思路", response):
        return response, markup
    from src.strategy.videos import video_note

    hand = context.get("original_hand") or context.get("hand") or {}
    game = hand.get("game_format", "mtt") if hand else ""
    if game not in ("", "mtt", "cash"):
        return response, markup
    question = history[-2][1]
    if not hand and not re.search(
        "賽後|牌後|[復複]盤|已結束|打完|研究|教學|練習|影片|課程|想學|想看|review|study|video|tutorial",
        question, re.I,
    ):
        return response, markup
    note = video_note(question, game)
    if not note:
        return response, markup
    caption, url = note
    rows = (markup or {}).get("inline_keyboard", [])
    button = {"text": "▶ 開啟教學影片", "url": url}
    return f"{response}\n\n{caption}", inline_keyboard([[button], *rows])


def _build_followup_markup(
    bot, chat_id: int, include_gto_link: bool = False,
    include_drill: bool = False,
) -> dict | None:
    try:
        ctx = bot.session_manager.hand_contexts.get(chat_id)
        if not ctx or ctx.get("_followup_sent"):
            return None
        hand = ctx.get("hand", {})
        if not hand.get("hero_position"):
            return None
        questions = suggested_questions(ctx)

        # Store full questions in context and use short callback IDs.
        # callback_data has a 64-byte limit; Chinese strategy questions
        # often exceed it and used to be truncated before execution.
        button_map = {str(i): q for i, q in enumerate(questions)}
        ctx["_followup_buttons"] = button_map
        ctx["_followup_answered"] = set()

        keyboard = [
            [dict(text=q, callback_data=f"fq:{i}")]
            for i, q in button_map.items()
        ]
        if ctx.get("solution_size") and supports_single_size(ctx.get("original_hand") or hand):
            target = "Multi" if ctx["solution_size"] == "single" else "Single"
            key = "size-" + uuid.uuid4().hex
            button_map[key] = f"切換到 {target} Size"
            keyboard.append([dict(text=button_map[key], callback_data=f"fq:{key}")])

        if include_gto_link or include_drill:
            keyboard.extend(_review_buttons(bot, ctx, include_gto_link))
        if not keyboard:
            return None

        ctx["_followup_sent"] = True
        return inline_keyboard(keyboard)

    except Exception:
        return None


def _build_gto_link_markup(bot, chat_id: int) -> dict | None:
    ctx = bot.session_manager.hand_contexts.get(chat_id)
    rows = _review_buttons(bot, ctx, True) if ctx else []
    return inline_keyboard(rows)


def _build_gto_solution_url(bot, ctx: dict) -> str | None:
    """Prefer the follow-up decision over hero's last played node (H3515)."""
    try:
        from src.gtow.solution_url import build_last_node_url, build_node_url_for_street

        node_street = ctx.get("_followup_node_street")
        if node_street:
            url = build_node_url_for_street(ctx, node_street)
            if url:
                return url
        return build_last_node_url(ctx)
    except Exception:
        bot.log.debug("GTOW solution URL build failed", exc_info=True)
        return None


async def handle_followup_button(
    bot, update, context, *, refresh_token=None
):
    query = update.callback_query
    await query.answer()
    chat_id = update.effective_chat.id
    key_or_question = query.data[3:]
    ctx = bot.session_manager.hand_contexts.get(chat_id, {})
    if key_or_question.startswith("size-") and key_or_question not in ctx.get("_followup_buttons", {}):
        await context.bot.send_message(chat_id, "這個按鈕已過期，請在目前手牌下切換解。")
        return
    question = (ctx.get("_followup_buttons", {}) or {}).get(
        key_or_question, key_or_question
    )
    answered = ctx.setdefault("_followup_answered", set())
    if key_or_question in answered:
        return
    user_id = update.effective_user.id
    label = f"followup-{chat_id}"
    bot.log.info(f"[{label}] Button: {question}")
    history_checkpoint = bot.session_manager.history_checkpoint(chat_id)
    # Reserve once during this turn. Only delivered answers persist across Workers.
    answered.add(key_or_question)
    delivered = False
    status_msg = None
    try:
        send = partial(context.bot.send_message, chat_id)
        async with _alongside_reply(query.edit_message_reply_markup(reply_markup=None)):
            await send(f"💬 {question}")
        raw_status = await send("⏳ 查詢中...")
        status_msg = _ResilientStatus(raw_status, log=bot.log, label=label)

        async def _on_status(msg: str):
            await status_msg.edit_text(f"⏳ {msg}")

        refresh_token = refresh_token or await bot._get_user_refresh_token(user_id)
        response = await bot.session_manager.send_message(
            chat_id,
            question,
            on_status=_on_status,
            user_id=user_id,
            refresh_token=refresh_token,
            force_followup=True,
        )
        await status_msg.delete()
        if response and response.strip():
            response, markup = bot._finalize_followups(
                chat_id, response, include_gto_link=key_or_question.startswith("size-")
            )
            await _send_reply(partial(context.bot.send_message, chat_id), response, bot.log, label, markup)
            delivered = True

        # Flush any range images queued by tool calls during this turn.
        # Without this, images get stranded and bleed into the next message.
        await bot._send_pending_range_images(update, chat_id, label)
    except Exception as e:
        bot.log.error(f"[{label}] Error: {e}", exc_info=True)
        try:
            if status_msg:
                await status_msg.delete()
        except Exception:
            pass
        try:
            await context.bot.send_message(chat_id, "抱歉，處理問題時出錯了。")
        except Exception:
            pass
    finally:
        if not delivered:
            answered.discard(key_or_question)
            bot.session_manager.restore_history(chat_id, history_checkpoint)
