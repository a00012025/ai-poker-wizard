"""Telegram session lists, online reports and their cached decisions."""
from __future__ import annotations
from .markup import BadRequest
import re


def _report_options(bot, buttons):
    return {
        "parse_mode": "HTML",
        "disable_web_page_preview": True,
        "reply_markup": bot._rows_to_markup(buttons),
    }


def _live_stamp(session):
    from src.training.queue_feed import TPE

    created = session.get("created_at")
    local = created.astimezone(TPE) if created else None
    date = str(session.get("date") or "")
    if match := re.fullmatch(r"\d{4}-(\d{1,2})-(\d{1,2})", date):
        date = f"{int(match[1])}/{int(match[2])}"
    elif not date:
        date = local.strftime("%-m/%-d") if local else "日期未知"
    return f"{date} {local:%H:%M}" if local else date


def _session_index(sessions, *, live):
    from html import escape

    from src.ledger.session_review import _session_span, session_callback_key

    if not sessions:
        return ("🃏 還沒有線下 session — 先用 /live 匯入現場手牌。" if live else
                "♠️ 還沒有線上 session — 先用 ♠ 同步手牌或 /ingest。"), []
    heading = "🃏 <b>最近線下 Sessions</b>" if live else "♠️ <b>最近線上 Sessions</b>"
    hint = "點按鈕可重新傳送該場復盤列表。" if live else "點按鈕可重新產生並傳送該場復盤 summary。"
    lines = [heading, hint, ""]
    buttons = []
    for i, session in enumerate(sessions, 1):
        if live:
            stamp = _live_stamp(session)
            hands = session["hands"]
            detail = f"{session['mistakes']} 個偏差"
            key = f"lvs:{session['id']}"
        else:
            stamp = _session_span(session["started_at"], session["ended_at"])
            hands = int(session.get("hands_count") or 0)
            detail = f"最多 {int(session.get('max_concurrent_tables') or 1)} 桌"
            key = f"ors:{session_callback_key(session)}"
        lines.append(f"{i}. <b>{escape(stamp)}</b> · {hands} 手 · {detail}")
        buttons.append([{"text": f"↩ {i}　{stamp}（{hands} 手）", "callback_data": key}])
    return "\n".join(lines), buttons


async def recent_sessions(conn, chat_id, *, live):
    if live:
        from src.live.flow import list_recent_sessions
        return await list_recent_sessions(conn, chat_id)
    from src.ledger.session_review import list_recent_sessions
    return await list_recent_sessions(conn)


async def list_sessions(bot, update, *, live):
    if not (bot.db and bot.db.pool):
        await update.message.reply_text("Database not connected.")
        return
    bot.log.info("[%s] /%s", bot._user_label(update), "lives" if live else "sessions")
    sessions = getattr(bot, "recent_sessions", None)
    if sessions is None:
        sessions = await recent_sessions(bot.db.pool, update.effective_chat.id, live=live)
    html, buttons = _session_index(sessions, live=live)
    await update.message.reply_text(html, **_report_options(bot, buttons))


async def send_review(bot, update, context, session, send):
    from src.ledger.session_review import render_tg

    data = await _compute_review(bot.db.pool, context, session, update.effective_user.id)
    out = render_tg(data)
    await send(out["html"], **_report_options(bot, out["buttons"]))


async def _compute_review(pool, context, session, user_id):
    """Explicit requests refresh both the stable and legacy callback keys."""
    from src.ledger.session_review import compute, session_callback_key

    data = await compute(pool, session, user_id=user_id)
    cache = context.application.bot_data.setdefault("srev", {})
    cache[data["session_id"]] = cache[session_callback_key(data)] = data
    return data


async def _cached_review(pool, context, key: str | int, user_id):
    from src.ledger.session_review import resolve_session, resolve_session_key

    cached = context.application.bot_data.get("srev", {}).get(key)
    if cached is not None:
        return cached
    resolve = resolve_session_key if isinstance(key, str) else resolve_session
    session = await resolve(pool, key)
    return await _compute_review(pool, context, session, user_id) if session else None


async def enqueue_review(bot, update, context, data):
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
    from src.training.queue_feed import enqueue_one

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
    except BadRequest as exc:
        if "Message is not modified" not in str(exc):
            bot.log.exception("session-review enqueue markup refresh failed")


async def load_online_hand(bot, update, context, send):
    query = update.callback_query
    _, stable_key, i_s = query.data.split(":")
    from src.ledger.session_review import _load_detail

    # A cache miss can trigger multiple solver requests.
    await bot._answer_callback_safely(query, "⏳ 正在準備教練分析…")
    cached = await _cached_review(bot.db.pool, context, stable_key, update.effective_user.id)
    if cached is None:
        await send("找不到這個線上 session，可能已被重建。")
        return
    decisions = cached.get("top_decisions") or []
    i = int(i_s)
    if i < 0 or i >= len(decisions):
        await send("這個決策已不在清單上。")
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
        await send("找不到這手的 Analyzer 原始資料。")
        return
    try:
        from src.gtow.reconstruct import reconstruct_analyze_hand

        hand_json = reconstruct_analyze_hand(dict(row), detail)
    except Exception:
        bot.log.exception(
            "online session coach reconstruction failed: %s", hand_id
        )
        await send("無法重建這手的教練分析資料。")
        return
    return hand_id, hand_json
