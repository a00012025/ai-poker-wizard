from __future__ import annotations

import asyncio
import json
import os
import re
import sys
import tempfile
from functools import partial
from pathlib import Path

import telegram
from card_display import cards_to_emoji
from telegram import Update
from telegram.ext import ContextTypes

from src.provider_errors import LLM_API_ERROR_MESSAGE, is_llm_api_error

from .delivery import _ResilientStatus, _send_reply
from .queue import handle_queue_button

LIVE_SESSION_LIST_LIMIT = 8
ONLINE_SESSION_LIST_LIMIT = 8


def _estimate_live_batch_minutes(hand_count: int) -> tuple[int, int]:
    """Return a conservative ETA range for /live batch solver grading.

    Three-worker grading measured 21 postflop-heavy hands in 78 seconds.
    Keep a conservative 12-18 hands/minute range because solver latency and
    decisions per hand vary substantially.
    """
    n = max(1, hand_count)
    low = max(1, n // 18)
    high = max(2, (n + 11) // 12)
    return low, high


def _recent_live_sessions_payload(sessions: list[dict]) -> tuple[str, list[list[dict]]]:
    """Render the persisted /live report index and resend callbacks."""
    if not sessions:
        return "🃏 還沒有線下 session — 先用 /live 匯入現場手牌。", []

    from html import escape as _esc

    lines = ["🃏 <b>最近線下 Sessions</b>", "點按鈕可重新傳送該場復盤列表。", ""]
    buttons: list[list[dict]] = []
    for i, session in enumerate(sessions, 1):
        result = session.get("result") or {}
        totals = result.get("totals") or {}
        hands = int(totals.get("hands") or len(result.get("hands") or []))
        mistakes = int(totals.get("mistakes") or 0)
        created_at = session.get("created_at")
        created_label = ""
        if created_at:
            from zoneinfo import ZoneInfo

            local_created = created_at.astimezone(ZoneInfo("Asia/Taipei"))
            created_label = local_created.strftime("%H:%M")
        raw_date = str(result.get("date") or "")
        date_match = re.fullmatch(r"\d{4}-(\d{1,2})-(\d{1,2})", raw_date)
        if date_match:
            date_label = f"{int(date_match.group(1))}/{int(date_match.group(2))}"
        elif raw_date:
            date_label = raw_date
        elif created_at:
            date_label = local_created.strftime("%-m/%-d")
        else:
            date_label = "日期未知"
        stamp = f"{date_label} {created_label}".strip()
        lines.append(f"{i}. <b>{_esc(stamp)}</b> · {hands} 手 · {mistakes} 個偏差")
        buttons.append(
            [
                {
                    "text": f"↩ {i}　{stamp}（{hands} 手）",
                    "callback_data": f"lvs:{session['id']}",
                }
            ]
        )
    return "\n".join(lines), buttons


def _recent_online_sessions_payload(
    sessions: list[dict],
) -> tuple[str, list[list[dict]]]:
    """Render recent online ledger sessions with stable summary callbacks."""
    if not sessions:
        return ("♠️ 還沒有線上 session — 先用 ♠ 同步手牌或 /ingest。", [])

    from html import escape as _esc

    from session_review import _session_span, session_callback_key

    lines = [
        "♠️ <b>最近線上 Sessions</b>",
        "點按鈕可重新產生並傳送該場復盤 summary。",
        "",
    ]
    buttons: list[list[dict]] = []
    for i, session in enumerate(sessions, 1):
        span = _session_span(session["started_at"], session["ended_at"])
        hands = int(session.get("hands_count") or 0)
        tables = int(session.get("max_concurrent_tables") or 1)
        lines.append(f"{i}. <b>{_esc(span)}</b> · {hands} 手 · 最多 {tables} 桌")
        buttons.append(
            [
                {
                    "text": f"↩ {i}　{span}（{hands} 手）",
                    "callback_data": f"ors:{session_callback_key(session)}",
                }
            ]
        )
    return "\n".join(lines), buttons


async def live_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """/live — owner-only: import a live-hand shorthand batch into the ledger."""
    if not bot._is_owner(update):
        return
    bot.log.info(f"[{bot._user_label(update)}] /live")
    parts = (update.message.text or "").split(None, 1)
    payload = parts[1] if len(parts) > 1 else ""
    if payload.strip():
        async with bot._user_lock(update.effective_chat.id):
            await bot._process_live_batch(update, payload)
    else:
        bot._live_pending.add(update.effective_chat.id)
        await update.message.reply_text(
            "貼上現場手牌（下一則訊息）。每手以「Eff <有效籌碼>」開頭，"
            "一則訊息可貼多手；街與街換行，例如：\n\n"
            "Eff 25bb co raise hero bb call As2s\n"
            "AhQhJh x b1.2 c\n2h x b1.5 f"
        )


async def live_sessions_command(
    bot, update: Update, context: ContextTypes.DEFAULT_TYPE
):
    """/lives — owner-only: list recent persisted live-session reports."""
    if not bot._is_owner(update):
        return
    if not (bot.db and bot.db.pool):
        await update.message.reply_text("Database not connected.")
        return
    bot.log.info(f"[{bot._user_label(update)}] /lives")
    from live_flow import list_recent_sessions

    sessions = await list_recent_sessions(
        bot.db.pool, update.effective_chat.id, LIVE_SESSION_LIST_LIMIT
    )
    html, buttons = _recent_live_sessions_payload(sessions)
    await update.message.reply_text(
        html,
        parse_mode="HTML",
        disable_web_page_preview=True,
        reply_markup=bot._rows_to_markup(buttons),
    )


async def online_sessions_command(
    bot, update: Update, context: ContextTypes.DEFAULT_TYPE
):
    """/sessions — owner-only: list recent online sessions for review resend."""
    if not bot._is_owner(update):
        return
    if not (bot.db and bot.db.pool):
        await update.message.reply_text("Database not connected.")
        return
    bot.log.info(f"[{bot._user_label(update)}] /sessions")
    from session_review import list_recent_sessions

    sessions = await list_recent_sessions(bot.db.pool, ONLINE_SESSION_LIST_LIMIT)
    html, buttons = _recent_online_sessions_payload(sessions)
    await update.message.reply_text(
        html,
        parse_mode="HTML",
        disable_web_page_preview=True,
        reply_markup=bot._rows_to_markup(buttons),
    )


async def _process_live_batch(bot, update: Update, text: str):
    """Run scripts/live_flow.py on the batch, reply with the deviation
    report + [Hand N 詳細] callbacks + 🎯 drill URL buttons."""
    import json as _json

    from live_shorthand import split_batch

    label = bot._user_label(update)
    n = len(split_batch(text))
    if n == 0:
        await update.message.reply_text(
            "沒有偵測到手牌 — 每手要以「Eff <有效籌碼>」開頭。"
        )
        return
    eta_low, eta_high = _estimate_live_batch_minutes(n)
    msg = await update.message.reply_text(
        f"🃏 收到 {n} 手，解析評分中…（約 {eta_low}-{eta_high} 分鐘，依 solver 速度浮動）"
    )
    refresh_token = await bot._get_user_refresh_token(update.effective_user.id)
    if not refresh_token:
        await msg.edit_text("請先使用 /settoken 綁定你的 GTO Wizard 帳號。")
        return
    root = Path(__file__).resolve().parent.parent.parent
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as f:
        f.write(text)
        tmp_in = f.name
    tmp_out = tmp_in + ".json"
    try:
        child_env = {
            **os.environ,
            "GTOW_USER_ID": str(update.effective_user.id),
        }
        child_env.pop("GTOW_REFRESH_TOKEN", None)
        child_env.pop("POKER_BOT_PROCESS", None)
        proc = await asyncio.create_subprocess_exec(
            sys.executable,
            "-u",
            "scripts/live_flow.py",
            "--file",
            tmp_in,
            "--json-out",
            tmp_out,
            cwd=str(root),
            env=child_env,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.STDOUT,
        )
        if getattr(proc, "stdout", None) is None:  # unit-test/process fallback
            out, _ = await proc.communicate()
        else:
            output = bytearray()
            while line := await proc.stdout.readline():
                output.extend(line)
                match = re.match(
                    rb"\[(\d+)/(\d+)\] (?:grading|completed)", line)
                if match:
                    current, total = map(int, match.groups())
                    try:
                        await msg.edit_text(
                            f"🃏 評分中：第 {current}/{total} 手…")
                    except Exception:
                        pass
            await proc.wait()
            out = bytes(output)
        if proc.returncode != 0 or not Path(tmp_out).exists():
            tail = out.decode(errors="replace")[-500:]
            await msg.edit_text(
                LLM_API_ERROR_MESSAGE if is_llm_api_error(tail)
                else f"⚠️ 匯入失敗：\n{tail}")
            return
        result = _json.loads(Path(tmp_out).read_text())
        from live_flow import (
            hand_id_for,
            save_session,
            set_session_message,
        )
        from live_report import render_session_page, session_page_buttons

        date_str = result.get("date")
        session_key = hand_id_for(text, date_str)
        async with bot.db.pool.acquire() as conn:
            session_id = await save_session(
                conn, session_key, update.effective_chat.id, result
            )
        html, _prev, _next = render_session_page(result, 0)
        markup = bot._rows_to_markup(session_page_buttons(result, session_id, 0))
        try:
            await msg.delete()
        except Exception:
            pass
        sent = await update.message.reply_text(
            html,
            parse_mode="HTML",
            disable_web_page_preview=True,
            reply_markup=markup,
        )
        async with bot.db.pool.acquire() as conn:
            await set_session_message(conn, session_id, sent.message_id)
        bot.log.info(f"[{label}] /live done: {result['totals']}")
    except Exception as e:
        bot.log.error(f"[{label}] /live failed: {e}", exc_info=True)
        try:
            await msg.edit_text(f"⚠️ 匯入失敗：{e}")
        except Exception:
            pass
    finally:
        for p in (tmp_in, tmp_out):
            try:
                os.unlink(p)
            except OSError:
                pass


async def _apply_live_resend(
    bot, update, context, session_id: int, hand_idx: int, block: str
):
    from live_flow import (
        load_session,
        overwrite_hand,
        process_resend_block,
        resend_entry_can_replace,
        resend_failure_message,
        set_session_message,
    )
    from live_report import render_session_page, session_page_buttons

    msg = await update.message.reply_text("🔁 重新解析並覆蓋中…")
    async with bot.db.pool.acquire() as conn:
        session_hint = await load_session(conn, session_id)
    if not session_hint:
        await msg.edit_text("這個線下 session 已過期，請重跑 /live。")
        return

    refresh_token = await bot._get_user_refresh_token(update.effective_user.id)
    if not refresh_token:
        await msg.edit_text("請先使用 /settoken 綁定你的 GTO Wizard 帳號。")
        return

    # Parsing and solver grading is synchronous; do it off the event loop and
    # before acquiring the write transaction/connection.  The worker thread
    # must receive the requesting user's GTO token and clear it afterward.
    _user_id = update.effective_user.id
    _refresh_token = refresh_token
    _setup = bot._setup_user_token
    _clear = bot._clear_user_token
    _date = session_hint["result"].get("date")

    def _process_with_token():
        _setup(_user_id, _refresh_token)
        try:
            return process_resend_block(block, _date)
        finally:
            _clear()

    new_entry = await asyncio.to_thread(_process_with_token)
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
    result = applied["result"]
    page = applied["page"]
    html, _prev, _next = render_session_page(result, page)
    markup = bot._rows_to_markup(session_page_buttons(result, session_id, page))
    try:
        await msg.delete()
    except Exception:
        pass
    if session.get("message_id"):
        try:
            await context.bot.edit_message_text(
                html,
                chat_id=session["chat_id"],
                message_id=session["message_id"],
                parse_mode="HTML",
                disable_web_page_preview=True,
                reply_markup=markup,
            )
            await update.message.reply_text(f"✅ Hand {hand_idx + 1} 已更新。")
            return
        except Exception:
            bot.log.warning("live resend edit_message_text failed", exc_info=True)
    sent = await update.message.reply_text(
        html, parse_mode="HTML", disable_web_page_preview=True, reply_markup=markup
    )
    async with bot.db.pool.acquire() as conn:
        await set_session_message(conn, session_id, sent.message_id)


async def _send_or_edit_session_page(bot, query, session: dict, page: int):
    """Re-render one live session page and edit the report message in place."""
    from live_flow import (
        update_session_result,
    )
    from live_report import render_session_page, session_page_buttons

    result = session["result"]
    html, _prev, _next = render_session_page(result, page)
    markup = bot._rows_to_markup(session_page_buttons(result, session["id"], page))
    async with bot.db.pool.acquire() as conn:
        await update_session_result(conn, session["id"], result, page)
    try:
        await query.edit_message_text(
            html,
            parse_mode="HTML",
            disable_web_page_preview=True,
            reply_markup=markup,
        )
    except telegram.error.BadRequest as exc:
        if "Message is not modified" not in str(exc):
            raise


async def review_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """/review [session_id] — owner-only: 這場（預設最近一個 online session）
    的復盤摘要（EV 加權、單場不作趨勢判斷）。只讀不動本週焦點 spot。"""
    if not bot._is_owner(update):
        return
    if not (bot.db and bot.db.pool):
        await update.message.reply_text("Database not connected.")
        return
    parts = (update.message.text or "").split()
    sid = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else None
    from session_review import resolve_session

    session = await resolve_session(bot.db.pool, sid)
    if not session:
        await update.message.reply_text(
            "還沒有可復盤的 session — 先用 ♠ 同步手牌或 /ingest。"
        )
        return
    from session_review import render_tg
    out = render_tg(await _compute_review(bot.db.pool, context, session, update.effective_user.id))
    await update.message.reply_text(
        out["html"],
        parse_mode="HTML",
        disable_web_page_preview=True,
        reply_markup=bot._rows_to_markup(out["buttons"]),
    )


async def _compute_review(pool, context, session, user_id):
    """Explicit requests refresh both the stable and legacy callback keys."""
    from session_review import compute, session_callback_key

    data = await compute(pool, session, user_id=user_id)
    cache = context.application.bot_data.setdefault("srev", {})
    cache[data["session_id"]] = cache[session_callback_key(data)] = data
    return data


async def _cached_review(pool, context, key: str | int, user_id):
    from session_review import resolve_session, resolve_session_key

    cached = context.application.bot_data.get("srev", {}).get(key)
    if cached is not None:
        return cached
    resolve = resolve_session_key if isinstance(key, str) else resolve_session
    session = await resolve(pool, key)
    return await _compute_review(pool, context, session, user_id) if session else None


async def _session_review_enqueue(
    bot, update: Update, context: ContextTypes.DEFAULT_TYPE, data: str
):
    """srd|srv:<session_id>:<i> or srd2|srv2:<stable_key>:<i> — enqueue the i-th session-review spot(drill)/
    decision(review) into drill_queue (added_by='session', threshold-free). Idempotent
    via queue_feed.enqueue_one; the tapped button is relabelled ✅."""
    query = update.callback_query
    if not (bot.db and bot.db.pool):
        await query.answer("Database not connected.")
        return
    kind, session_ref, i_s = data.split(":")
    i = int(i_s)
    stable = kind in {"srd2", "srv2"}
    cache_key = session_ref if stable else int(session_ref)
    cached = await _cached_review(bot.db.pool, context, cache_key, update.effective_user.id)
    if cached is None:
        await query.answer("找不到這個 session。")
        return
    items = (
        cached["top_spots"]
        if kind.startswith("srd")
        else (cached.get("top_decisions") or cached.get("top_hands") or [])
    )
    if i >= len(items):
        await query.answer("這個項目已不在清單上。")
        return
    from queue_feed import enqueue_one

    result = await enqueue_one(bot.db.pool, items[i]["enqueue_item"])
    await query.answer(
        {
            "inserted": "✅ 已排入佇列",
            "merged": "✅ 已併入佇列",
            "noop": "✔ 已在佇列中",
        }.get(result, "✅ 已排入")
    )
    try:
        await query.edit_message_reply_markup(
            reply_markup=bot._mark_button_done(query.message.reply_markup, data)
        )
    except telegram.error.BadRequest as exc:
        if "Message is not modified" not in str(exc):
            bot.log.exception("session-review enqueue markup refresh failed")


async def _live_add_menu(bot, context, chat_id, session, hand_idx: int):
    """Expand a live hand's graded decisions as ➕ manual-add buttons."""
    from queue_feed import qex_submenu

    hands = session["result"]["hands"]
    if hand_idx < 0 or hand_idx >= len(hands) or not hands[hand_idx].get("ok"):
        await context.bot.send_message(chat_id, "這手沒有可加練的決策。")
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
        await context.bot.send_message(chat_id, "這手沒有可加練的已評分決策。")
        return

    btn_rows = qex_submenu([dict(r) for r in rows], queue_id=0)
    await context.bot.send_message(
        chat_id,
        f"➕ <b>選一條 action line 加入練習</b>\nHand {hand_idx + 1}",
        parse_mode="HTML",
        reply_markup=bot._rows_to_markup([[b] for b in btn_rows]),
    )


async def handle_live_button(
    bot, update: Update, context: ContextTypes.DEFAULT_TYPE
):
    """Practice-queue + live-hand callbacks (all owner-only, §6.3):
    lvd:<hand_id> — deep-dive a live hand via the normal coach path;
    src2:<stable_session_key>:<i> — coach the i-th online session decision;
    qsrc:<queue_id>[:source_page[:queue_page]] — exact online/live
    source-hand menu;
    qraw:<queue_id>:<source_page>:<queue_page>:<hand_id> — show stored
    live shorthand + Study link in place;
    qdet:<queue_id> — ensure/reuse GTOW Drill and show its detail menu;
    qdst:<queue_id> — refresh the same detail menu and practice results;
    qcl:<queue_id> — mark a queue item cleared (writes cleared_at);
    qex:<queue_id> — expand a review item into its decisions to hand-pick;
    qad:<queue_id>:<decision_id> — add one decision as a manual drill
    qad2:<queue_id>:<gtow_hand_id>:<street>:<decision_idx> — stable add."""
    query = update.callback_query
    data = query.data or ""
    chat_id = update.effective_chat.id
    user_id = update.effective_user.id

    if not bot._is_owner(update):
        await query.answer()
        return

    if data.startswith("lvs:"):
        from live_flow import (
            load_session,
            set_session_message,
        )
        from live_report import render_session_page, session_page_buttons

        _, sid = data.split(":")
        async with bot.db.pool.acquire() as conn:
            session = await load_session(conn, int(sid))
        if not session or session["chat_id"] != chat_id:
            await query.answer("找不到這個線下 session。")
            return
        await query.answer()
        html, _prev, _next = render_session_page(session["result"], 0)
        markup = bot._rows_to_markup(
            session_page_buttons(session["result"], session["id"], 0)
        )
        sent = await context.bot.send_message(
            chat_id,
            html,
            parse_mode="HTML",
            disable_web_page_preview=True,
            reply_markup=markup,
        )
        async with bot.db.pool.acquire() as conn:
            await set_session_message(conn, session["id"], sent.message_id)
        return

    if data.startswith("ors:"):
        from session_review import resolve_session_key

        _, stable_key = data.split(":", 1)
        session = await resolve_session_key(bot.db.pool, stable_key)
        if not session:
            await query.answer("找不到這個線上 session，可能已被重建。")
            return
        await query.answer()
        from session_review import render_tg
        out = render_tg(await _compute_review(bot.db.pool, context, session, user_id))
        await context.bot.send_message(
            chat_id,
            out["html"],
            parse_mode="HTML",
            disable_web_page_preview=True,
            reply_markup=bot._rows_to_markup(out["buttons"]),
        )
        return

    if data.startswith(("lvpg:", "lvadd:", "lvr:")):
        from html import escape as _esc

        from live_flow import load_session
        from live_report import _repair_explanation

        action, sid, index = data.split(":")
        async with bot.db.pool.acquire() as conn:
            session = await load_session(conn, int(sid))
        if not session:
            await query.answer("這個線下 session 已過期，請重跑 /live。")
            return
        await query.answer()
        if action == "lvpg":
            return await _send_or_edit_session_page(bot, query, session, int(index))
        if action == "lvadd":
            return await _live_add_menu(bot, context, chat_id, session, int(index))
        hand_idx_i = int(index)
        h = session["result"]["hands"][hand_idx_i]
        bot._live_resend_pending[chat_id] = (user_id, int(sid), hand_idx_i)
        reps = (
            "；".join(_repair_explanation(str(r)) for r in (h.get("repairs") or []))
            or "無"
        )
        await context.bot.send_message(
            chat_id,
            f"請貼上 <b>Hand {hand_idx_i + 1}</b> 的單手更正版本"
            f"（Header / Flop / Turn / River 各一行）。\n"
            f"目前 echo：{_esc(h.get('echo') or '（無法評分）')}\n"
            f"目前校正：{_esc(reps)}",
            parse_mode="HTML",
        )
        return

    if data.startswith("q"):
        return await handle_queue_button(bot, update, context)

    if data.startswith(("srd:", "srv:", "srd2:", "srv2:")):
        await _session_review_enqueue(bot, update, context, data)
        return

    if data.startswith("src2:"):
        _, stable_key, i_s = data.split(":")
        from session_review import _load_detail

        # A cache miss can trigger multiple solver requests.
        await bot._answer_callback_safely(query, "⏳ 正在準備教練分析…")
        cached = await _cached_review(bot.db.pool, context, stable_key, user_id)
        if cached is None:
            await context.bot.send_message(chat_id, "找不到這個線上 session，可能已被重建。")
            return
        decisions = cached.get("top_decisions") or []
        i = int(i_s)
        if i < 0 or i >= len(decisions):
            await context.bot.send_message(chat_id, "這個決策已不在清單上。")
            return
        hand_id = decisions[i].get("ref_hand_id")
        row = await bot.db.pool.fetchrow(
            "SELECT gtow_hand_id, raw_path, position, hero_hand, total_players, "
            "preflop_depth_bb FROM ledger_hands "
            "WHERE gtow_hand_id=$1 AND source='online'",
            hand_id,
        )
        detail = _load_detail(row["raw_path"] if row else None)
        if not row or not detail:
            await context.bot.send_message(
                chat_id, "找不到這手的 Analyzer 原始資料。"
            )
            return
        try:
            from analysis_fidelity_check import reconstruct_analyze_hand

            hand_json = reconstruct_analyze_hand(dict(row), detail)
        except Exception:
            bot.log.exception(
                "online session coach reconstruction failed: %s", hand_id
            )
            await context.bot.send_message(chat_id, "無法重建這手的教練分析資料。")
            return

        source = "online"
        await context.bot.send_message(
            chat_id, f"💬 教練分析：`{hand_id}`", parse_mode="Markdown"
        )
    else:
        await query.answer()
        hand_id = data[4:]  # lvd:<hand_id>
        row = None
        if bot.db and bot.db.pool:
            row = await bot.db.pool.fetchrow(
                "SELECT raw_text, parsed_json FROM ledger_hands "
                "WHERE gtow_hand_id=$1 AND source='live'",
                hand_id,
            )
        hand_json = _decode_live_parsed_json(row["parsed_json"]) if row else None
        if not hand_json or not row["raw_text"]:
            await context.bot.send_message(chat_id, "找不到這手的原始記錄。")
            return
        source = "live"
        await context.bot.send_message(chat_id, f"💬 深入分析：\n{row['raw_text']}")

    label = f"{source}-detail-{chat_id}"
    bot.log.info("[%s] deep dive %s", label, hand_id)
    raw_status = await context.bot.send_message(chat_id, "🔍 分析中...")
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
            await _send_reply(partial(context.bot.send_message, chat_id), response, bot.log, label, markup, timeout=None)
        await bot._send_pending_range_images(update, chat_id, label)
    except Exception as e:
        bot.log.error(f"[{label}] Error: {e}", exc_info=True)
        try:
            await status_msg.delete()
        except Exception:
            pass
        await context.bot.send_message(
            chat_id, "抱歉，深入分析時出錯了。" if source == "live" else "抱歉，教練分析時出錯了。"
        )


def _decode_live_parsed_json(value) -> dict | None:
    """Return ledger_hands.parsed_json as a dict, accepting DB JSONB/string.

    Live detail buttons must reuse the already-ingested parsed hand.  The raw
    shorthand is only a user-facing echo; sending it back through the normal
    parser can produce a different hand than the one just graded.
    """
    if isinstance(value, dict):
        return value
    if isinstance(value, str) and value.strip():
        try:
            parsed = json.loads(value)
        except json.JSONDecodeError:
            return None
        return parsed if isinstance(parsed, dict) else None
    return None


def _live_hand_desc(hand_id: str, hand: dict) -> str:
    """Deterministic hand description for live deep-dive coaching."""
    desc = [
        f"Hand ID: {hand_id}",
        f"Hero {hand.get('hero_position')} {cards_to_emoji(hand.get('hero_hand'))} "
        f"({hand.get('effective_bb')}bb, {hand.get('players_at_table') or hand.get('num_players') or 8}人)",
        f"Preflop: {hand.get('preflop_actions')}",
    ]
    for street in hand.get("streets") or []:
        board = (
            street.get("board") or street.get("card") or street.get("cards") or ""
        )
        acts = " ".join(
            f"{a.get('position')}:{a.get('action')}"
            + (f"({a.get('size')}bb)" if a.get("size") is not None else "")
            for a in (street.get("actions") or [])
        )
        desc.append(f"{cards_to_emoji(board)} → {acts}".rstrip())
    repairs = hand.get("_repairs") or []
    if repairs:
        desc.append("Live parse repairs: " + "；".join(str(r) for r in repairs))
    return "\n".join(desc)


async def _analyze_stored_hand(
    bot, chat_id, user_id, hand_id, hand_json, on_status, refresh_token, *, source,
) -> str:
    """Reuse the recorded actions and never parse the original text again."""
    if not refresh_token:
        return "請先使用 /settoken 綁定你的 GTO Wizard 帳號。"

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
        from solver_tree_policy import select_hand_size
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
        hand_description=_live_hand_desc(hand_id, hand_json),
        user_text=f"請深入分析 {source} hand {hand_id}",
        source_instruction=instruction, on_status=on_status,
        user_id=user_id, refresh_token=refresh_token,
    )
    warning = (context.get("validation") or {}).get("user_warning")
    if warning:
        response += f"\n\n{warning}"
    return f"📋 `{hand_id}`\n\n{response}"
