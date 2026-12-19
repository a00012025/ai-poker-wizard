"""Telegram online reports and decision callbacks."""
from __future__ import annotations
from .markup import BadRequest, inline_keyboard


async def send_review(bot, update, session, send):
    from src.ledger.session_review import compute, render_tg

    data = await compute(bot.db.pool, session, user_id=update.effective_user.id)
    out = render_tg(data)
    await send(out["html"], parse_mode="HTML", disable_web_page_preview=True,
               reply_markup=inline_keyboard(out["buttons"]))


async def _resolve_review(pool, key: str | int, user_id):
    from src.ledger.session_review import compute, resolve_session, resolve_session_key

    resolve = resolve_session_key if isinstance(key, str) else resolve_session
    session = await resolve(pool, key)
    return await compute(pool, session, user_id=user_id) if session else None


async def enqueue_review(bot, update, data):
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
    key = session_ref if stable else int(session_ref)
    review = await _resolve_review(bot.db.pool, key, update.effective_user.id)
    if review is None:
        await query.answer("找不到這個 session。")
        return
    items = review["top_spots" if kind.startswith("srd") else "top_decisions"]
    if not 0 <= i < len(items):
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


async def load_online_hand(bot, update, send):
    query = update.callback_query
    _, stable_key, i_s = query.data.split(":")
    from src.ledger.session_review import _load_detail

    # Rebuilding the report can trigger multiple solver requests.
    await bot._answer_callback_safely(query, "⏳ 正在準備教練分析…")
    review = await _resolve_review(bot.db.pool, stable_key, update.effective_user.id)
    if review is None:
        await send("找不到這個線上 session，可能已被重建。")
        return
    decisions = review["top_decisions"]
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
