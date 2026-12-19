from __future__ import annotations

from contextlib import suppress
from functools import partial

from src.gtow.api import run_with_user_token
from src.hands.description import describe_hand

from .commands import SYNC_PROMPT
from .delivery import _ResilientStatus, _alongside_reply, _send_reply
from .markup import inline_keyboard
from .queue import handle_queue_button
from .sessions import enqueue_review, load_online_hand, send_review


def _live_page(session_id, result, page=0):
    from src.live.report import telegram_page

    pages = (result.get("telegram_menu") or {}).get("pages")
    payload = dict(pages[page]) if pages and 0 <= page < len(pages) else telegram_page(result, session_id, page)
    return payload.pop("text"), payload


async def live_command(bot, update, context):
    """/live — import a live-hand shorthand batch into the ledger."""
    bot.log.info(f"[{bot._user_label(update)}] /live")
    parts = (update.message.text or "").split(None, 1)
    if len(parts) == 2:
        await bot._process_live_batch(update, parts[1])


async def _process_live_batch(bot, update, text: str):
    """Stage a durable job for the Worker to grade after webhook admission."""
    from datetime import datetime, timezone

    from src.live.flow import hand_id_for
    from src.live.shorthand import split_batch

    blocks = split_batch(text)
    n = len(blocks)
    if n == 0:
        await update.message.reply_text(
            "沒有偵測到手牌 — 每手要以「Eff <有效籌碼>」開頭。"
        )
        return
    date = datetime.now(timezone.utc).date().isoformat()
    bot.live_job = {
        "blocks": blocks, "hands": [], "date": date, "notice": f"🃏 收到 {n} 手，解析評分中…",
        "key": hand_id_for(text, date), "thread": update.message.thread,
    }


async def _apply_live_resend(
    bot, update, context, session_id: int, hand_idx: int, block: str
):
    from src.live.flow import (
        load_session,
        overwrite_hand,
        process_resend_block,
        resend_entry_can_replace,
        resend_failure_message,
        set_session_message,
    )

    from src.live.parser import worker_responses

    msg = await update.message.reply_text("🔁 重新解析並覆蓋中…")
    session_hint = await load_session(bot.db.pool, session_id)
    if not session_hint:
        await msg.edit_text("這個線下 session 已過期，請重跑 /live。")
        return

    refresh_token = await bot._get_user_refresh_token(update.effective_user.id)
    if not refresh_token:
        await msg.edit_text(SYNC_PROMPT)
        return

    # Finish solver I/O before acquiring the write transaction.
    new_entry = await run_with_user_token(
        update.effective_user.id, refresh_token, process_resend_block,
        block, session_hint["result"].get("date"),
        create_response=worker_responses(bot.session_manager._openai_coach_client),
    )
    old_entry = session_hint["result"]["hands"][hand_idx]
    if not resend_entry_can_replace(old_entry, new_entry):
        await msg.edit_text(resend_failure_message(hand_idx, new_entry))
        return

    async with bot.db.pool.acquire() as conn:
        applied = await overwrite_hand(conn, session_id, hand_idx, new_entry)
    if not applied.get("ok"):
        if applied.get("error") == "session_missing":
            await msg.edit_text("這個線下 session 已過期，請重跑 /live。")
        else:
            await msg.edit_text(
                resend_failure_message(hand_idx, applied.get("entry") or new_entry)
            )
        return

    session = applied["session"]
    html, options = _live_page(session_id, applied["result"], applied["page"])
    with suppress(Exception):
        await msg.delete()
    if session.get("message_id"):
        try:
            await context.bot.edit_message_text(
                html,
                chat_id=session["chat_id"],
                message_id=session["message_id"],
                **options,
            )
            await update.message.reply_text(f"✅ Hand {hand_idx + 1} 已更新。")
            return
        except Exception:
            bot.log.warning("live resend edit_message_text failed", exc_info=True)

    sent = await update.message.reply_text(html, **options)
    await set_session_message(bot.db.pool, session_id, sent.message_id)


async def review_command(bot, update, context):
    """/review [session_id] — 這場（預設最近一個 online session）
    的復盤摘要（EV 加權、單場不作趨勢判斷）。只讀不動本週焦點 spot。"""
    if not (bot.db and bot.db.pool):
        await update.message.reply_text("Database not connected.")
        return
    parts = (update.message.text or "").split()
    sid = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else None
    from src.ledger.session_review import resolve_session

    session = await resolve_session(bot.db.pool, sid)
    if not session:
        await update.message.reply_text(
            "還沒有可復盤的 session — 先用 ♠ 同步手牌或 /ingest。"
        )
        return
    await send_review(bot, update, session, update.message.reply_text)


async def _live_add_menu(bot, send, session, hand_idx: int):
    """Expand a live hand's graded decisions as ➕ manual-add buttons."""
    from src.training.queue_feed import qex_submenu

    hands = session["result"]["hands"]
    if hand_idx < 0 or hand_idx >= len(hands) or not hands[hand_idx].get("ok"):
        await send("這手沒有可加練的決策。")
        return

    hand_id = hands[hand_idx]["hand_id"]
    rows = await bot.db.pool.fetch(
        "SELECT id, gtow_hand_id, street, decision_idx, spot_category, "
        "spot_leaf, hero_cat, villain_cat, ip_oop, position, ev_loss_bb "
        "FROM ledger_decisions "
        "WHERE gtow_hand_id=$1 AND source='live' AND NOT excluded "
        "AND NOT discarded "
        "ORDER BY CASE street WHEN 'preflop' THEN 0 WHEN 'flop' THEN 1 "
        "WHEN 'turn' THEN 2 WHEN 'river' THEN 3 ELSE 9 END, decision_idx",
        hand_id,
    )
    if not rows:
        await send("這手沒有可加練的已評分決策。")
        return

    btn_rows = qex_submenu([dict(r) for r in rows], queue_id=0)
    await send(
        f"➕ <b>選一條 action line 加入練習</b>\nHand {hand_idx + 1}",
        parse_mode="HTML",
        reply_markup=inline_keyboard([[b] for b in btn_rows]),
    )


async def handle_live_button(
    bot, update, context
):
    """Private callbacks from live, online review and practice queue cards."""
    query = update.callback_query
    data = query.data or ""
    chat_id = update.effective_chat.id
    user_id = update.effective_user.id

    if data.startswith("wlive:"):
        from .weekly_live import show_live_line
        return await show_live_line(bot, update, context)

    if data.startswith("q"):
        return await handle_queue_button(bot, update, context)

    send = partial(context.bot.send_message, chat_id)
    if data.startswith("ors:"):
        from src.ledger.session_review import resolve_session_key

        _, stable_key = data.split(":", 1)
        session = await resolve_session_key(bot.db.pool, stable_key)
        if not session:
            await query.answer("找不到這個線上 session，可能已被重建。")
            return
        async with _alongside_reply(query.answer()):
            return await send_review(bot, update, session, send)

    if data.startswith(("lvadd:", "lvr:")):
        from html import escape as _esc

        from src.live.flow import load_session
        from src.live.report import _repair_explanation

        action, sid, hand = data.split(":")
        session_id, index = int(sid), int(hand)
        session = await load_session(bot.db.pool, session_id)
        if not session or session["chat_id"] != chat_id:
            await query.answer("這個線下 session 已過期，請重跑 /live。")
            return
        async with _alongside_reply(query.answer()):
            if action == "lvadd":
                return await _live_add_menu(bot, send, session, index)
            h = session["result"]["hands"][index]
            bot._live_resend_pending[chat_id] = (user_id, session_id, index)
            reps = (
                "；".join(_repair_explanation(str(r)) for r in (h.get("repairs") or []))
                or "無"
            )
            await send(
                f"請貼上 <b>Hand {index + 1}</b> 的單手更正版本"
                f"（Header / Flop / Turn / River 各一行）。\n"
                f"目前 echo：{_esc(h.get('echo') or '（無法評分）')}\n"
                f"目前校正：{_esc(reps)}",
                parse_mode="HTML",
            )
            return

    if data.startswith(("srd:", "srv:", "srd2:", "srv2:")):
        await enqueue_review(bot, update, data)
        return

    if data.startswith("src2:"):
        loaded = await load_online_hand(bot, update, send)
        if not loaded:
            return
        hand_id, hand_json = loaded
        source = "online"
        await send(f"💬 教練分析：`{hand_id}`", parse_mode="Markdown")
    else:
        await query.answer()
        hand_id = data[4:]  # lvd:<hand_id>
        from src.live.flow import load_live_hand

        raw_text, hand_json = await load_live_hand(bot.db.pool, hand_id) if bot.db and bot.db.pool else ("", {})
        if not hand_json or not raw_text:
            await send("找不到這手的原始記錄。")
            return
        source = "live"
        await send(f"💬 深入分析：\n{raw_text}")

    await _coach_detail(bot, update, send, hand_id, hand_json, source)


async def _coach_detail(bot, update, send, hand_id, hand_json, source):
    chat_id, user_id = update.effective_chat.id, update.effective_user.id
    label = f"{source}-detail-{chat_id}"
    bot.log.info("[%s] deep dive %s", label, hand_id)
    raw_status = await send("🔍 分析中...")
    status_msg = _ResilientStatus(raw_status, log=bot.log, label=label)

    async def _on_status(m: str):
        await status_msg.edit_text(f"⏳ {m}")

    refresh_token = await bot._get_user_refresh_token(user_id)
    try:
        response = await _analyze_stored_hand(bot,
            chat_id, user_id, hand_id, hand_json, _on_status, refresh_token, source=source
        )
        await status_msg.delete()
        if response and response.strip():
            response, markup = bot._finalize_followups(
                chat_id, response, include_gto_link=True
            )
            await _send_reply(send, response, bot.log, label, markup)
        await bot._send_pending_range_images(update, chat_id, label)
    except Exception as e:
        bot.log.error(f"[{label}] Error: {e}", exc_info=True)
        await status_msg.delete()
        await send("抱歉，深入分析時出錯了。" if source == "live" else "抱歉，教練分析時出錯了。")


async def _analyze_stored_hand(
    bot, chat_id, user_id, hand_id, hand_json, on_status, refresh_token, *, source,
) -> str:
    """Reuse the recorded actions and never parse the original text again."""
    if not refresh_token:
        return SYNC_PROMPT

    instruction = {
        "live": (
            "這是 /live 入帳後的深入分析。手牌已由 live_flow 解析、修補並入帳；"
            "請使用穩定 parsed_json，不要重新解析原始 shorthand。"
        ),
        "online": (
            "這是線上 session 總結中選出的 Analyzer 手牌。手牌已從封存的 "
            "GTOW Analyzer 原始資料精確重建；不要重新解析或改寫動作。"
            "聚焦最大 EV loss 決策，並用可帶上桌的 heuristic 收尾。"
        ),
    }[source]
    if on_status:
        await on_status("查詢 GTO 策略中...")
    if source == "live":
        from src.solver.tree_policy import select_hand_size
        if select_hand_size(hand_json) == "single":
            hand_json = dict(hand_json, solution_size="single")
    context = await bot.session_manager.analyze_parsed_hand(
        chat_id, hand_json, user_id=user_id, refresh_token=refresh_token
    )
    context["hand_id"] = hand_id
    if on_status:
        await on_status("分析回覆中...")
    response = await bot.session_manager.coach_parsed_hand(
        chat_id, context,
        hand_description=describe_hand(hand_json, hand_id=hand_id, live=True),
        user_text=f"請深入分析 {source} hand {hand_id}",
        source_instruction=instruction, user_id=user_id,
    )
    warning = (context.get("validation") or {}).get("user_warning")
    if warning:
        response += f"\n\n{warning}"
    return f"📋 `{hand_id}`\n\n{response}"
