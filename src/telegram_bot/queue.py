from __future__ import annotations
from .markup import BadRequest

import json


from src.gtow.api import run_with_user_token
from .delivery import _alongside_reply, _split_message

from .queue_drills import _load_drill_card
from .queue_views import (
    QUEUE_PAGE_SIZE, _action,
    _pagination, _queue_payload, _queue_source_payload,
)


async def _present_queue_detail(
    query, context, chat_id: int, html: str, markup, *, new_message: bool = False
):
    """Keep the weekly plan immutable while retaining in-place queue detail."""
    kwargs = {
        "parse_mode": "HTML",
        "disable_web_page_preview": True,
        "reply_markup": markup,
    }
    if new_message:
        await context.bot.send_message(chat_id, html, **kwargs)
    else:
        try:
            await query.edit_message_text(html, **kwargs)
        except BadRequest as exc:
            if "Message is not modified" not in str(exc):
                raise


async def _fetch_queue_page(bot, page: int = 0):
    rows = [
        dict(row)
        for row in await bot.db.pool.fetch(
            "SELECT id, spot_leaf, label, drill_url, review_anchor_url, "
            "review_anchor_street, status, n_sources, added_by, "
            "total_ev_loss_bb, kind, ref_hand_id, spot_category, "
            "bias_direction, bias_n, bias_ev_loss_bb, bias_share, depth_scope, "
            "source, source_hands "
            "FROM drill_queue WHERE status IN ('pending','prescribed')"
        )
    ]
    # A row may contain both online and live examples. Resolve provenance
    # from ledger_hands and rank on this row's own track EV so selective
    # live evidence never inflates the online ordering (§5.2).
    from src.training.plan_scheduler import annotate_rows

    rows = await annotate_rows(bot.db.pool, rows)
    rows.sort(
        key=lambda row: (
            -float(row.get("track_ev_loss_bb") or 0.0),
            row.get("status") != "pending",
        )
    )
    total = len(rows)
    page, _ = _pagination(page, total, QUEUE_PAGE_SIZE)
    start = page * QUEUE_PAGE_SIZE
    return rows[start : start + QUEUE_PAGE_SIZE], total, page


async def queue_command(bot, update, context):
    """/queue — pending/prescribed practice queue with buttons."""
    if not (bot.db and bot.db.pool):
        await update.message.reply_text("Database not connected.")
        return
    rows, total, page = await _fetch_queue_page(bot, 0)
    html, buttons = _queue_payload(rows, page=page, total=total)
    await update.message.reply_text(
        html,
        parse_mode="HTML",
        disable_web_page_preview=True,
        reply_markup=bot._rows_to_markup(buttons),
    )


async def _queue_drill_detail(
    bot,
    update,
    context,
    queue_id: int,
    page: int = 0,
    *,
    new_message: bool = False,
    refresh: bool = False,
):
    """Ensure/reuse the matching GTOW Drill, then show its practice card."""
    query = update.callback_query
    chat_id = update.effective_chat.id
    refresh_token = await bot._get_user_refresh_token(update.effective_user.id)
    if not refresh_token:
        await query.answer("請先綁定 GTO Wizard token。", show_alert=True)
        return
    await query.answer("正在準備 GTOW Drill…")
    from src.training.drill_service import GTOWDrillClient

    try:
        user_id = update.effective_user.id
        client = GTOWDrillClient(user_id, refresh_token)
        html, buttons = await _load_drill_card(
            bot, client, queue_id, user_id, refresh_token, page, refresh
        )
        await _present_queue_detail(
            query, context, chat_id, html, bot._rows_to_markup(buttons), new_message=new_message
        )
    except Exception:
        bot.log.exception("GTOW Drill detail failed for queue %s", queue_id)
        retry = [_action("🔄 重試", f"qdet:{queue_id}:{page}"), _action("⬅ 返回 Queue", f"qpg:{page}")]
        await _present_queue_detail(
            query, context, chat_id,
            "⚠️ 無法準備 GTOW Drill。可能是 GTOW token 已失效或 API 暫時異常。",
            bot._rows_to_markup([retry]), new_message=new_message,
        )


async def _queue_show_sources(
    bot,
    update,
    context,
    queue_id: int,
    page: int = 0,
    *,
    queue_page: int = 0,
    edit: bool = False,
):
    """Show the exact online/live hands that produced one queue item."""
    query = update.callback_query
    item = await bot.db.pool.fetchrow(
        "SELECT label, kind, spot_leaf, spot_category, drill_url, depth_scope, "
        "source_hands, ref_hand_id "
        "FROM drill_queue WHERE id=$1",
        queue_id,
    )
    if not item:
        await query.answer("找不到這個 queue item。")
        return
    from src.training.queue_sources import json_list, queue_source_hand_ids, resolve_queue_source_hands

    entries = json_list(item["source_hands"])
    hand_ids = queue_source_hand_ids(entries, item["ref_hand_id"])
    ledger_rows = []
    if hand_ids:
        ledger_rows = await bot.db.pool.fetch(
            "SELECT gtow_hand_id, source, raw_text, played_at, position, hero_hand "
            "FROM ledger_hands WHERE gtow_hand_id = ANY($1::text[])",
            hand_ids,
        )
    sources = resolve_queue_source_hands(
        entries, ledger_rows, ref_hand_id=item["ref_hand_id"]
    )
    if item["kind"] == "drill":
        from src.ledger.spot_naming import compact_spot_name

        source_label = compact_spot_name(item)
    else:
        source_label = item["label"] or str(queue_id)
    html, buttons = _queue_source_payload(
        queue_id,
        source_label,
        sources,
        page=page,
        queue_page=queue_page,
        kind=item["kind"],
    )
    async with _alongside_reply(query.answer()):
        await _present_queue_detail(
            query, context, update.effective_chat.id, html,
            bot._rows_to_markup(buttons), new_message=not edit,
        )


async def _queue_send_live_raw(
    bot,
    update,
    context,
    hand_id: str,
    *,
    queue_id: int | None = None,
    source_page: int = 0,
    queue_page: int = 0,
):
    """Replace the source menu with live shorthand + Study/back buttons."""
    query = update.callback_query
    from src.live.flow import load_live_hand

    raw_text, parsed = await load_live_hand(bot.db.pool, hand_id)
    if not raw_text:
        await query.answer("找不到這手的原始記錄。")
        return

    await query.answer("正在準備 Study 連結…")
    study_url = None
    try:
        decisions = await bot.db.pool.fetch(
            "SELECT street, decision_idx, excluded, approx_flags "
            "FROM ledger_decisions "
            "WHERE gtow_hand_id=$1 AND source='live' "
            "AND grader='own_pipeline'",
            hand_id,
        )
        refresh_token = await bot._get_user_refresh_token(update.effective_user.id)
        if parsed and decisions and refresh_token:
            from src.gtow.solution_url import build_last_hero_hand_url

            study_url = await run_with_user_token(
                update.effective_user.id, refresh_token, build_last_hero_hand_url,
                parsed, [dict(d) for d in decisions],
            )
    except Exception:
        bot.log.debug(
            "Live raw Study URL build failed for %s", hand_id, exc_info=True
        )

    payload = f"📝 線下原始紀錄\n\n{raw_text}"
    buttons = []
    if study_url:
        buttons.append([{"text": "🧙 查看 Study Spot", "url": study_url}])
    if queue_id is not None:
        data = f"qsrc:{queue_id}:{source_page}:{queue_page}"
        buttons.append([_action("⬅ 返回來源牌局", data)])
    markup = bot._rows_to_markup(buttons)
    chunks = _split_message(payload)
    await query.edit_message_text(
        chunks[0], disable_web_page_preview=True, reply_markup=markup
    )
    for chunk in chunks[1:]:
        await context.bot.send_message(update.effective_chat.id, chunk)


async def plan_command(bot, update, context):
    """/plan — resend the latest weekly training plan."""
    if not (bot.db and bot.db.pool):
        await update.message.reply_text("Database not connected.")
        return

    row = await bot.db.pool.fetchrow(
        "SELECT id, week, xmin::text AS version, data_json FROM scorecards ORDER BY created_at DESC LIMIT 1"
    )
    if not row:
        await update.message.reply_text("還沒有訓練計畫 — 週日 21:00 會自動產生。")
        return
    data = row["data_json"]
    if isinstance(data, str):
        data = json.loads(data)
    message = data.get("telegram_menu")
    if not message:
        from src.ledger.scorecard_render import weekly_tg_message

        message = weekly_tg_message(row["week"], data)
    await update.message.reply_text(
        message["text"],
        parse_mode=message["parse_mode"],
        disable_web_page_preview=message["disable_web_page_preview"],
        reply_markup=bot._rows_to_markup(message.get("reply_markup", {}).get("inline_keyboard", [])),
    )
    if not data.get("telegram_menu"):
        # An intervening publication or another reader's backfill changes xmin.
        try:
            await bot.db.pool.execute(
                "UPDATE scorecards SET data_json=jsonb_set(data_json, '{telegram_menu}', $3::jsonb) "
                "WHERE id=$1 AND xmin::text=$2",
                row["id"], row["version"], json.dumps(message),
            )
        except Exception as exc:
            bot.log.warning("Weekly menu backfill failed (%s)", type(exc).__name__)


async def _queue_expand_review(
    bot, update, context, queue_id: int
):
    """qex:<queue_id> — show a review hand's graded decisions as a sub-menu;
    each row's ➕ button adds that decision as a manual drill (§6.2)."""
    query = update.callback_query
    chat_id = update.effective_chat.id
    item = await bot.db.pool.fetchrow(
        "SELECT ref_hand_id, label FROM drill_queue WHERE id=$1", queue_id
    )
    if not item or not item["ref_hand_id"]:
        await context.bot.send_message(chat_id, "找不到這個復盤項的來源手。")
        return
    rows = await bot.db.pool.fetch(
        "SELECT id, gtow_hand_id, street, decision_idx, spot_category, spot_leaf, hero_cat, "
        "villain_cat, ip_oop, position, ev_loss_bb "
        "FROM ledger_decisions "
        "WHERE gtow_hand_id=$1 AND NOT excluded AND NOT discarded "
        "ORDER BY CASE street WHEN 'preflop' THEN 0 WHEN 'flop' THEN 1 "
        "WHEN 'turn' THEN 2 WHEN 'river' THEN 3 ELSE 9 END, decision_idx",
        item["ref_hand_id"],
    )
    if not rows:
        await context.bot.send_message(chat_id, "這手沒有可加練的已評分決策。")
        return
    from html import escape as _esc

    from src.training.queue_feed import qex_submenu

    btn_rows = qex_submenu([dict(r) for r in rows], queue_id)
    await context.bot.send_message(
        chat_id,
        f"➕ <b>選一條 action line 加入練習</b>\n"
        f"{_esc(item['label'] or item['ref_hand_id'])}",
        parse_mode="HTML",
        reply_markup=bot._rows_to_markup([[b] for b in btn_rows]),
    )


async def _queue_add_manual(
    bot,
    update,
    context,
    queue_id: int,
    decision_ref,
):
    """qad:<queue_id>:<decision_id> or
    qad2:<queue_id>:<gtow_hand_id>:<street>:<decision_idx> — add one graded decision as a manual
    drill (kind='drill', added_by='manual', source='manual'), §6.2."""
    query = update.callback_query
    chat_id = update.effective_chat.id
    select_cols = (
        "SELECT id, gtow_hand_id, street, decision_idx, spot_category, spot_leaf, "
        "hero_cat, villain_cat, ip_oop, position, pot_type, eff_stack, ev_loss_bb "
        "FROM ledger_decisions "
    )
    if isinstance(decision_ref, tuple):
        hid, street, decision_idx = decision_ref
        dec = await bot.db.pool.fetchrow(
            select_cols + "WHERE gtow_hand_id=$1 AND street=$2 AND decision_idx=$3",
            hid,
            street,
            decision_idx,
        )
    else:
        # Backward compatibility for old Telegram messages emitted before
        # stable qad2 callbacks existed.
        dec = await bot.db.pool.fetchrow(
            select_cols + "WHERE id=$1", int(decision_ref)
        )
    if not dec:
        await query.answer("找不到這個決策。")
        return
    from html import escape as _esc

    from src.training.queue_sources import depths_for_scope
    from src.training.queue_feed import enqueue, manual_drill_item
    from src.training.queue_solver import queue_drill_url_from_sources

    async with bot.db.pool.acquire() as conn:
        url = await queue_drill_url_from_sources(
            conn,
            [
                {
                    "hand_id": dec["gtow_hand_id"],
                    "street": dec["street"],
                    "decision_idx": int(dec["decision_idx"]),
                    "src": "manual",
                }
            ],
            depths=depths_for_scope(dec["eff_stack"] or "all"),
            solver_user_id=update.effective_user.id,
        )
        item = manual_drill_item(dict(dec), drill_url=url)
        await enqueue(conn, [item])
    await query.answer("➕ 已加入練習佇列")
    await context.bot.send_message(
        chat_id,
        f"➕ 已加入練習：{_esc(item['label'] or item['spot_leaf'] or '?')}\n"
        "用 /queue 查看。",
    )


async def handle_queue_button(bot, update, context):
    query = update.callback_query
    if not (bot.db and bot.db.pool):
        return await query.answer("Database not connected.")
    data = query.data
    action, payload = data.split(":", 1)
    parts = payload.split(":", 3)
    if action == "qraw":
        if len(parts) == 4 and parts[0].isdigit():
            return await _queue_send_live_raw(
                bot, update, context, parts[3], queue_id=int(parts[0]),
                source_page=int(parts[1]), queue_page=int(parts[2]),
            )
        # Older messages carry just the hand ID.
        return await _queue_send_live_raw(bot, update, context, payload)

    queue_id = int(parts[0])
    if action == "qex":
        async with _alongside_reply(query.answer()):
            return await _queue_expand_review(bot, update, context, queue_id)
    if action in ("qad", "qad2"):
        if action == "qad":
            decision = int(parts[1])
        else:
            hand_id, street, idx = payload.split(":", 1)[1].rsplit(":", 2)
            decision = (hand_id, street, int(idx))
        return await bot._queue_add_manual(update, context, queue_id, decision)

    page = int(parts[1]) if len(parts) > 1 else 0
    if action == "qsrc":
        return await _queue_show_sources(
            bot, update, context, queue_id, page,
            queue_page=int(parts[2]) if len(parts) > 2 else 0, edit=len(parts) > 1,
        )
    if action in ("qdet", "qdst"):
        return await _queue_drill_detail(
            bot, update, context, queue_id, page, refresh=action == "qdst",
            new_message=action == "qdet" and parts[2:3] == ["plan"],
        )

    if action == "qpg":
        page = int(payload)
        ack = query.answer()
    elif action == "qcl":
        reason = parts[2] if len(parts) > 2 else "completed"
        if reason not in {"completed", "mistake", "skipped"}:
            reason = "completed"
        await bot.db.pool.execute(
            "UPDATE drill_queue SET status='cleared', cleared_at=NOW(), "
            "clear_reason=$2 WHERE id=$1", queue_id, reason,
        )
        if parts[3:] == ["plan"]:
            await query.answer("✔ 已標記為完成")
            try:
                await query.edit_message_reply_markup(
                    reply_markup=bot._mark_button_done(
                        query.message.reply_markup, data, done_text="✅ 已完成"
                    )
                )
            except BadRequest as exc:
                if "Message is not modified" not in str(exc):
                    bot.log.exception("Failed to refresh weekly plan after qcl")
            return
        ack = query.answer("🗑 已移除誤植項目" if reason == "mistake" else "✔ 已標記為完成")
    else:
        return

    async with _alongside_reply(ack):
        rows, total, page = await _fetch_queue_page(bot, page)
        html, buttons = _queue_payload(rows, page=page, total=total)
        try:
            await query.edit_message_text(
                html, parse_mode="HTML", disable_web_page_preview=True,
                reply_markup=bot._rows_to_markup(buttons),
            )
        except BadRequest as exc:
            if action == "qpg" and "Message is not modified" not in str(exc):
                raise
            if "Message is not modified" not in str(exc):
                bot.log.exception("Failed to refresh queue after qcl")
