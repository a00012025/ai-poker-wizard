from __future__ import annotations

import asyncio
import json
from datetime import datetime, timezone

import telegram
from telegram import Update
from telegram.ext import ContextTypes

from .delivery import _split_message

QUEUE_PAGE_SIZE = 10
QUEUE_SOURCE_PAGE_SIZE = 8


def _queue_payload(
    rows, *, page: int = 0, total: int | None = None
) -> tuple[str, list[list[dict]]]:
    """Render the current practice queue for both /queue and qcl refresh."""
    total = len(rows) if total is None else int(total)
    if total <= 0:
        return "📥 練習佇列已清空 — 沒有待練的行動線。", []
    from html import escape as _esc

    pages = max(1, (total + QUEUE_PAGE_SIZE - 1) // QUEUE_PAGE_SIZE)
    page = max(0, min(int(page), pages - 1))
    if pages > 1:
        heading = f"📥 <b>練習佇列</b>（{total} 項，第 {page + 1}/{pages} 頁）"
    else:
        heading = f"📥 <b>練習佇列</b>（{total} 項）"
    L = [heading, ""]
    buttons: list[list[dict]] = []
    start = page * QUEUE_PAGE_SIZE
    for local_i, r in enumerate(rows, 1):
        i = start + local_i
        if r["kind"] == "review":
            lbl = r["label"] or r["spot_leaf"]
        else:
            from spot_naming import compact_spot_name

            lbl = compact_spot_name(r)
        st = "（本週課表內）" if r["status"] == "prescribed" else ""
        if r["kind"] == "review":
            L.append(f"🔍 {i}. {_esc(lbl)}{st}")
            row_btns = []
            anchor = r.get("review_anchor_url")
            anchor_street = r.get("review_anchor_street")
            if anchor:
                row_btns.append(
                    {
                        "text": f"↩ {i} {(anchor_street or '上游').title()}",
                        "url": anchor,
                    }
                )
            if r["drill_url"]:
                text = f"💥 {i} 損失" if anchor else f"🔗 復盤 {i}"
                from gtow_trainer_url import apply_trainer_defaults

                row_btns.append(
                    {"text": text, "url": apply_trainer_defaults(r["drill_url"])}
                )
            actions = [
                {"text": f"📚 {i} 來源", "callback_data": f"qsrc:{r['id']}"},
                {"text": f"✔ {i} 完成", "callback_data": f"qcl:{r['id']}:{page}"},
                {"text": f"➕ {i} 加練", "callback_data": f"qex:{r['id']}"},
            ]
            if anchor and row_btns:
                buttons.append(row_btns)
                row_btns = actions
            else:
                row_btns.extend(actions)
        else:
            from spot_naming import telegram_bias_summary

            ev = r["total_ev_loss_bb"] or 0
            # 手動加練（➕加練 / 復盤排入）不設 EV 門檻，可能是 0bb 的
            # non-leak spot；標「（手動加入）」讓 0.0bb 不被誤讀為算錯。
            manual = "（手動加入）" if r.get("added_by") == "manual" else ""
            L.append(
                f"🎯 {i}. {_esc(lbl)} — 來自 {r['n_sources']} 手，累計損失 {ev:.1f}bb{st}{manual}"
            )
            bias = telegram_bias_summary(r)
            if bias:
                L.append(f"   ↳ {_esc(bias)}")
            row_btns = [
                {
                    "text": f"🎯 詳細／練習 {i}",
                    "callback_data": f"qdet:{r['id']}:{page}",
                }
            ]
            row_btns.append(
                {"text": f"📚 {i} 來源", "callback_data": f"qsrc:{r['id']}"}
            )
            row_btns.append(
                {
                    "text": f"✔ {i} 完成",
                    "callback_data": f"qcl:{r['id']}:{page}:completed",
                }
            )
        buttons.append(row_btns)
    if pages > 1:
        nav = []
        if page > 0:
            nav.append({"text": "⬅ 上一頁", "callback_data": f"qpg:{page - 1}"})
        if page + 1 < pages:
            nav.append({"text": "下一頁 ➡", "callback_data": f"qpg:{page + 1}"})
        if nav:
            buttons.append(nav)
    return "\n".join(L), buttons


def _queue_source_payload(
    queue_id: int,
    label: str,
    sources: list[dict],
    *,
    page: int = 0,
    queue_page: int = 0,
    kind: str = "drill",
) -> tuple[str, list[list[dict]]]:
    """Render exact online links + lightweight live-hand callbacks."""
    from html import escape as _esc

    from queue_sources import QUEUE_SOURCE_HANDS_PER_LINK, gtow_analyze_hands_urls

    online = [source for source in sources if source.get("source") == "online"]
    live = [source for source in sources if source.get("source") == "live"]
    missing = [source for source in sources if source.get("source") == "missing"]
    action_rows: list[list[dict]] = []

    online_ids = [source["hand_id"] for source in online]
    online_urls = gtow_analyze_hands_urls(online_ids)
    for index, (url, chunk) in enumerate(online_urls):
        start = index * QUEUE_SOURCE_HANDS_PER_LINK + 1
        end = start + len(chunk) - 1
        if len(online_urls) == 1:
            text = f"🌐 線上實際牌局（{len(chunk)}）"
        else:
            text = f"🌐 線上實際牌局 {start}–{end} / {len(online_ids)}"
        action_rows.append([{"text": text, "url": url}])

    for source in live:
        played_at = source.get("played_at")
        if hasattr(played_at, "astimezone"):
            from queue_feed import TPE

            date_text = played_at.astimezone(TPE).strftime("%-m/%-d")
        elif hasattr(played_at, "strftime"):
            date_text = played_at.strftime("%-m/%-d")
        else:
            date_text = "線下"
        detail = " ".join(
            part
            for part in (date_text, source.get("position"), source.get("hero_hand"))
            if part
        )
        ev = float(source.get("ev_loss_bb") or 0.0)
        text = f"🎴 {detail} · 損失 {ev:.1f}bb"[:60]
        action_rows.append(
            [
                {
                    "text": text,
                    "callback_data": f"qraw:{queue_id}:{page}:{queue_page}:{source['hand_id']}",
                }
            ]
        )

    pages = max(
        1, (len(action_rows) + QUEUE_SOURCE_PAGE_SIZE - 1) // QUEUE_SOURCE_PAGE_SIZE
    )
    page = max(0, min(int(page), pages - 1))
    heading = "📚 <b>來源牌局</b>"
    if pages > 1:
        heading += f"（第 {page + 1}/{pages} 頁）"
    counts = f"線上 {len(online)} 手、線下 {len(live)} 手"
    if missing:
        counts += f"、缺資料 {len(missing)} 手"
    html = (
        f"{heading}\n{_esc(label or str(queue_id))}\n"
        f"{counts}\n線上以實際來源牌局分組；線下保留原始紀錄。"
    )
    if online_ids:
        html += (
            "\n線上只列這個項目的實際來源牌局，"
            f"每組最多 {QUEUE_SOURCE_HANDS_PER_LINK} 手。"
        )
    buttons = action_rows[
        page * QUEUE_SOURCE_PAGE_SIZE : (page + 1) * QUEUE_SOURCE_PAGE_SIZE
    ]
    if pages > 1:
        nav = []
        if page > 0:
            nav.append(
                {
                    "text": "⬅ 上一頁",
                    "callback_data": f"qsrc:{queue_id}:{page - 1}:{queue_page}",
                }
            )
        if page + 1 < pages:
            nav.append(
                {
                    "text": "下一頁 ➡",
                    "callback_data": f"qsrc:{queue_id}:{page + 1}:{queue_page}",
                }
            )
        buttons.append(nav)
    if kind == "drill":
        buttons.append(
            [
                {
                    "text": "⬅ 返回練習詳情",
                    "callback_data": f"qdet:{queue_id}:{queue_page}",
                }
            ]
        )
    else:
        buttons.append(
            [
                {
                    "text": "⬅ 返回 Queue",
                    "callback_data": f"qpg:{queue_page}",
                }
            ]
        )
    return html, buttons


def _gtow_drill_lifetime_html(binding, lifetime) -> str:
    """Shared GTOW Drill identity and lifetime record for queue and hand review."""
    from html import escape

    link_state = "剛建立" if binding.created else "已連結既有"
    score = f"{lifetime.gto_score * 100:.1f}%" if lifetime.total_hands else "—"
    return (
        f"• {link_state}：{escape(binding.name)}\n"
        f"• 歷史累計：{lifetime.total_hands} hands / "
        f"{lifetime.played_moves} decisions\n"
        f"• 歷史 Score：{score}\n"
        f"• 歷史 EV loss：{lifetime.total_ev_loss_bb:.2f}bb\n"
    )


def _queue_drill_detail_payload(
    item: dict, binding, lifetime, attempt, *, page: int = 0,
    refreshed_at: str | None = None,
) -> tuple[str, list[list[dict]]]:
    """Render one queue prescription after its GTOW Drill is ensured."""
    from html import escape as _esc

    from plan_scheduler import drill_attempt_passed, drill_targets
    from spot_naming import compact_spot_name, telegram_bias_summary

    label = compact_spot_name(item)
    bias = telegram_bias_summary(item)
    bias_line = f"• {_esc(bias)}\n" if bias else ""
    target_hands, target_score = drill_targets(item)
    passed = drill_attempt_passed(item, attempt)
    attempt_score = f"{attempt.gto_score * 100:.1f}%" if attempt.total_hands else "—"
    status = "✅ 本次 Drill 已達標" if passed else "⏳ 尚未達標"
    refresh_line = f"• 🔄 成績已更新：{_esc(refreshed_at)}\n" if refreshed_at else ""
    html = (
        f"🎯 <b>{_esc(label)}</b>\n\n"
        f"<b>處方來源</b>\n"
        f"• 來自 {int(item.get('n_sources') or 0)} 手真實對局\n"
        f"• 累計 EV loss：{float(item.get('total_ev_loss_bb') or 0):.1f}bb\n\n"
        f"{bias_line}"
        f"<b>GTOW Drill</b>\n"
        f"{_gtow_drill_lifetime_html(binding, lifetime)}\n"
        f"<b>本次處方</b>\n"
        f"• {attempt.sessions} sessions · {attempt.total_hands}/{target_hands} hands"
        f" · {attempt.played_moves} decisions\n"
        f"• Score：{attempt_score}（目標 ≥{target_score * 100:.0f}%）\n"
        f"• EV loss：{attempt.total_ev_loss_bb:.2f}bb\n"
        f"{refresh_line}"
        f"• {status}\n\n"
        "門檻只用來標示是否達標；即使未達標，也可以隨時完成。"
    )
    qid = int(item["id"])
    buttons = [
        [{"text": "🎯 開始練習", "url": item["drill_url"]}],
        [
            {"text": "🔄 更新成績", "callback_data": f"qdst:{qid}:{page}"},
            {"text": "📚 來源牌局", "callback_data": f"qsrc:{qid}:0:{page}"},
        ],
        [
            {"text": "✔ 完成", "callback_data": f"qcl:{qid}:{page}:completed"},
            {"text": "⬅ 返回 Queue", "callback_data": f"qpg:{page}"},
        ],
    ]
    return html, buttons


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
        except telegram.error.BadRequest as exc:
            if "Message is not modified" not in str(exc):
                raise


def _prescription_attempt_started_at(item: dict, fallback=None):
    """Use the prescription surface time, never a later detail-menu open."""
    starts = [item.get("gtow_training_started_at"), item.get("last_surfaced_at")]
    return min(value for value in starts if value is not None) if any(starts) else fallback


def _trainer_upgrade_resets_attempt(current_url: str, upgraded_url: str) -> bool:
    """Reset only when solver settings changed, not GTOW display state."""
    from gtow_drill_service import settings_from_trainer_url, settings_hash

    return settings_hash(settings_from_trainer_url(current_url)) != settings_hash(
        settings_from_trainer_url(upgraded_url)
    )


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
    from plan_scheduler import annotate_rows

    rows = await annotate_rows(bot.db.pool, rows)
    rows.sort(
        key=lambda row: (
            -float(row.get("track_ev_loss_bb") or 0.0),
            row.get("status") != "pending",
        )
    )
    total = len(rows)
    pages = max(1, (total + QUEUE_PAGE_SIZE - 1) // QUEUE_PAGE_SIZE)
    page = max(0, min(int(page), pages - 1))
    start = page * QUEUE_PAGE_SIZE
    return rows[start : start + QUEUE_PAGE_SIZE], total, page


async def queue_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """/queue — owner-only: pending/prescribed practice queue with buttons."""
    if not bot._is_owner(update):
        return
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


async def _queue_child_drill_urls(conn, item, user_id, refresh_token):
    """Replay exact source actions when a persisted solution becomes stale."""
    from urllib.parse import parse_qs, urlsplit

    from gtow_trainer_url import DEPTH_BAND_DEPTHS, MTT_DEPTHS, split_trainer_url
    url = item["drill_url"]
    params = parse_qs(urlsplit(url).query)
    depths = [int(float(d)) for d in
              params.get("depth_list", params.get("depth", [""]))[0].split(",") if d]
    exact = params.get("fh_start_spot") == ["custom_spot"]
    sb_open = params.get("fh_hero") == ["SB"] and params.get("fh_actions") == ["RFI"]
    postflop = (item.get("spot_category") in {"flop", "turn", "river"}
                or any(params.get(f"{street}_actions") for street in ("flop", "turn", "river")))
    standard_mtt = params.get("gametype", [""])[0] in {"MTTGeneral", "MTTMRonlyGeneral"}
    stale = (exact and not sb_open and params.get("gametype") == ["MTTGeneral"]
             and any(d <= 25 for d in depths))
    scope = item.get("depth_scope")
    original_scope = scope
    entries = item.get("source_hands") or []
    if isinstance(entries, str):
        entries = json.loads(entries)
    if scope in DEPTH_BAND_DEPTHS and entries:
        from queue_solver import queue_training_scope_from_sources
        scope = await queue_training_scope_from_sources(conn, entries) or scope
        # This is a copied runtime row. Persisted queue identity/evidence
        # stay unchanged until the collision-aware queue refresh runs.
        item["depth_scope"] = scope
    scope_changed = scope != original_scope
    requested_depths = list(MTT_DEPTHS) if scope == "all" else DEPTH_BAND_DEPTHS.get(scope)
    stale_band = bool(not postflop and requested_depths and (
        set(depths) != set(requested_depths) if not exact
        else any(d not in requested_depths for d in depths)))
    # A saved exact preflop URL may be only one valid child of a broader
    # prescription. Re-resolve the full requested scope, not that subset.
    full_exact_scope = bool(exact and not postflop and standard_mtt
                            and requested_depths and scope in {"medium", "all"})
    mixed_exact = bool(exact and not postflop and standard_mtt
                       and any(d <= 25 for d in depths) and any(d > 25 for d in depths))
    if stale or stale_band or full_exact_scope or mixed_exact or scope_changed:
        from queue_solver import queue_drill_urls_from_sources
        urls = await queue_drill_urls_from_sources(
            conn, entries, depths=requested_depths if (stale_band or full_exact_scope or scope_changed) else depths,
            solver_user_id=user_id, solver_refresh_token=refresh_token)
        if not urls:
            raise ValueError("Exact queue drill cannot be rebuilt in the selected solution")
        return urls
    return split_trainer_url(url)


async def _split_queue_drill_detail(bot, conn, item, client, urls, *, page=0):
    """Keep one queue prescription while exposing separate solution drills."""
    from html import escape
    from urllib.parse import parse_qs, urlsplit

    from gtow_drill_service import settings_from_trainer_url, settings_hash
    from spot_naming import compact_spot_name

    qid = int(item["id"])
    # A single legacy binding must never auto-close a two-solution task.
    # Preserve the parent's source evidence and complete depth scope.
    await conn.execute(
        "UPDATE drill_queue SET gtow_drill_id=NULL, gtow_drill_name=NULL, "
        "gtow_settings_hash=NULL, gtow_drill_synced_at=NULL, "
        "gtow_training_started_at=NULL, gtow_baseline_totals=NULL WHERE id=$1",
        qid,
    )
    title = compact_spot_name(dict(item))
    lines = [f"🎯 <b>{escape(title)}</b>",
             "此處方依 solution 分成以下 drills。各自顯示歷史成績；"
             "不合併判定本次達標，練完請手動完成 Queue 項目。"]
    buttons = []
    for url in urls:
        params = parse_qs(urlsplit(url).query)
        depths = [float(d) - .125 for d in
                  params.get("depth_list", params.get("depth", [""]))[0].split(",") if d]
        depth_label = (f"{min(depths):g}–{max(depths):g}bb" if len(depths) > 1
                       else f"{depths[0]:g}bb" if depths else "")
        name = f"{title}｜{depth_label}"
        fingerprint = settings_hash(settings_from_trainer_url(url))
        await conn.fetchval(
            "SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", fingerprint)
        try:
            binding = await asyncio.to_thread(client.ensure_drill, url, name)
            lifetime = await asyncio.to_thread(client.drill_totals, binding.drill_id)
            lines.append(f"\n<b>{escape(depth_label)}</b>\n"
                         + _gtow_drill_lifetime_html(binding, lifetime))
            buttons.append([{"text": f"🎯 練習 {depth_label}", "url": url}])
        except Exception:
            bot.log.warning("Split queue drill unavailable: %s", name, exc_info=True)
            lines.append(f"\n{escape(depth_label)}：建立或讀取成績失敗，請重試。")
    buttons.extend([
        [{"text": "🔄 重試／更新成績", "callback_data": f"qdst:{qid}:{page}"},
         {"text": "📚 來源牌局", "callback_data": f"qsrc:{qid}:0:{page}"}],
        [{"text": "✔ 手動完成", "callback_data": f"qcl:{qid}:{page}:completed"},
         {"text": "⬅ 返回 Queue", "callback_data": f"qpg:{page}"}],
    ])
    return "\n".join(lines), buttons


async def _queue_drill_detail(
    bot,
    update: Update,
    context: ContextTypes.DEFAULT_TYPE,
    queue_id: int,
    page: int = 0,
    *,
    new_message: bool = False,
    refresh: bool = False,
):
    """Ensure/reuse the matching GTOW Drill, then show its practice card."""
    query = update.callback_query
    chat_id = update.effective_chat.id
    if not (bot.db and bot.db.pool):
        await query.answer("Database not connected.")
        return
    refresh_token = await bot._get_user_refresh_token(update.effective_user.id)
    if not refresh_token:
        await query.answer("請先綁定 GTO Wizard token。", show_alert=True)
        return
    await query.answer("正在準備 GTOW Drill…")
    try:
        from gtow_drill_service import (
            GTOWDrillClient,
            settings_from_trainer_url,
            settings_hash,
            stats_json,
        )

        client = GTOWDrillClient(update.effective_user.id, refresh_token)
        async with bot.db.pool.acquire() as conn:
            async with conn.transaction():
                item = await conn.fetchrow(
                    "SELECT id, spot_leaf, spot_category, label, drill_url, "
                    "source_hands, kind, n_sources, bias_direction, bias_n, "
                    "bias_ev_loss_bb, bias_share, "
                    "depth_scope, "
                    "gtow_drill_id, gtow_drill_name, gtow_settings_hash, "
                    "total_ev_loss_bb, gtow_target_hands, gtow_target_score, "
                    "gtow_training_started_at, last_surfaced_at "
                    "FROM drill_queue WHERE id=$1 FOR UPDATE",
                    queue_id,
                )
                if not item or item["kind"] != "drill":
                    await _present_queue_detail(
                        query,
                        context,
                        chat_id,
                        "找不到這個 Drill queue item。",
                        None,
                        new_message=new_message,
                    )
                    return
                if not item["drill_url"]:
                    await _present_queue_detail(
                        query,
                        context,
                        chat_id,
                        "這個項目目前沒有可精確重建的 GTOW Trainer 連結。",
                        None,
                        new_message=new_message,
                    )
                    return
                item = dict(item)
                child_urls = await _queue_child_drill_urls(
                    conn, item, update.effective_user.id, refresh_token)
                if len(child_urls) > 1:
                    html, buttons = await _split_queue_drill_detail(bot, conn, item, client, child_urls, page=page)
                    await _present_queue_detail(
                        query, context, chat_id, html,
                        bot._rows_to_markup(buttons), new_message=new_message)
                    return
                # Upgrade the chosen solution and street-mode settings
                # before matching; reset stale attempt identity when the
                # prescribed exercise changes.
                from gtow_trainer_url import apply_trainer_defaults

                attempt_reset = False
                upgraded_url = apply_trainer_defaults(child_urls[0])
                if upgraded_url != item["drill_url"]:
                    attempt_reset = _trainer_upgrade_resets_attempt(
                        item["drill_url"], upgraded_url)
                    item = await conn.fetchrow(
                        "UPDATE drill_queue SET drill_url=$2, "
                        "gtow_settings_hash=NULL, gtow_drill_synced_at=NULL, "
                        "gtow_training_started_at=NULL, "
                        "gtow_baseline_totals=NULL, last_added=NOW() "
                        "WHERE id=$1 RETURNING *",
                        queue_id,
                        upgraded_url,
                    )
                fingerprint = settings_hash(
                    settings_from_trainer_url(item["drill_url"])
                )
                # Serialize ensure/create across different queue rows that
                # resolve to the same settings; rapid taps cannot create
                # duplicate GTOW Drills.
                await conn.fetchval(
                    "SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",
                    fingerprint,
                )
                from spot_naming import compact_spot_name

                drill_name = compact_spot_name(item)
                binding = await asyncio.to_thread(
                    client.ensure_drill,
                    item["drill_url"],
                    drill_name,
                    known_drill_id=(
                        str(item["gtow_drill_id"])
                        if item["gtow_drill_id"]
                        else None
                    ),
                    known_drill_name=item["gtow_drill_name"],
                    known_settings_hash=item["gtow_settings_hash"],
                )
                item = await conn.fetchrow(
                    "UPDATE drill_queue SET gtow_drill_id=$2::uuid, "
                    "gtow_drill_name=$3, gtow_settings_hash=$4, "
                    "label=$6, "
                    "gtow_drill_synced_at=NOW(), "
                    "gtow_training_started_at=$7, "
                    "gtow_baseline_totals="
                    "COALESCE(gtow_baseline_totals, $5::jsonb) "
                    "WHERE id=$1 RETURNING *",
                    queue_id,
                    binding.drill_id,
                    binding.name,
                    binding.settings_hash,
                    json.dumps(stats_json(binding.stats)),
                    drill_name,
                    (datetime.now(timezone.utc) if attempt_reset else
                     _prescription_attempt_started_at(
                         item, datetime.now(timezone.utc))),
                )

        lifetime, attempt = await asyncio.gather(
            asyncio.to_thread(client.drill_totals, binding.drill_id),
            asyncio.to_thread(
                client.attempt_stats,
                binding.drill_id,
                item["gtow_training_started_at"],
            ),
        )
        refreshed_at = None
        if refresh:
            from queue_feed import TPE
            refreshed_at = datetime.now(TPE).strftime("%H:%M:%S")
        html, buttons = _queue_drill_detail_payload(
            dict(item), binding, lifetime, attempt, page=page,
            refreshed_at=refreshed_at,
        )
        await _present_queue_detail(
            query,
            context,
            chat_id,
            html,
            bot._rows_to_markup(buttons),
            new_message=new_message,
        )
    except Exception as exc:
        bot.log.error(
            "GTOW Drill detail failed for queue %s: %s",
            queue_id,
            exc,
            exc_info=True,
        )
        await _present_queue_detail(
            query,
            context,
            chat_id,
            "⚠️ 無法準備 GTOW Drill。可能是 GTOW token 已失效或 API 暫時異常。",
            bot._rows_to_markup(
                [
                    [
                        {
                            "text": "🔄 重試",
                            "callback_data": f"qdet:{queue_id}:{page}",
                        },
                        {"text": "⬅ 返回 Queue", "callback_data": f"qpg:{page}"},
                    ]
                ]
            ),
            new_message=new_message,
        )


async def _queue_show_sources(
    bot,
    update: Update,
    context: ContextTypes.DEFAULT_TYPE,
    queue_id: int,
    page: int = 0,
    *,
    queue_page: int = 0,
    edit: bool = False,
):
    """Show the exact online/live hands that produced one queue item."""
    query = update.callback_query
    if not (bot.db and bot.db.pool):
        await query.answer("Database not connected.")
        return
    item = await bot.db.pool.fetchrow(
        "SELECT label, kind, spot_leaf, spot_category, drill_url, depth_scope, "
        "source_hands, ref_hand_id "
        "FROM drill_queue WHERE id=$1",
        queue_id,
    )
    if not item:
        await query.answer("找不到這個 queue item。")
        return
    from queue_sources import json_list, queue_source_hand_ids, resolve_queue_source_hands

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
        from spot_naming import compact_spot_name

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
    markup = bot._rows_to_markup(buttons)
    await query.answer()
    if edit:
        await query.edit_message_text(
            html,
            parse_mode="HTML",
            disable_web_page_preview=True,
            reply_markup=markup,
        )
    else:
        await context.bot.send_message(
            update.effective_chat.id,
            html,
            parse_mode="HTML",
            disable_web_page_preview=True,
            reply_markup=markup,
        )


async def _queue_send_live_raw(
    bot,
    update: Update,
    context: ContextTypes.DEFAULT_TYPE,
    hand_id: str,
    *,
    queue_id: int | None = None,
    source_page: int = 0,
    queue_page: int = 0,
):
    """Replace the source menu with live shorthand + Study/back buttons."""
    query = update.callback_query
    if not (bot.db and bot.db.pool):
        await query.answer("Database not connected.")
        return
    row = await bot.db.pool.fetchrow(
        "SELECT raw_text, parsed_json FROM ledger_hands "
        "WHERE gtow_hand_id=$1 AND source='live'",
        hand_id,
    )
    raw_text = row["raw_text"] if row else None
    if not raw_text:
        await query.answer("找不到這手的原始記錄。")
        return

    await query.answer("正在準備 Study 連結…")
    study_url = None
    try:
        parsed = row["parsed_json"]
        if isinstance(parsed, str):
            parsed = json.loads(parsed)
        decisions = await bot.db.pool.fetch(
            "SELECT street, decision_idx, excluded, approx_flags "
            "FROM ledger_decisions "
            "WHERE gtow_hand_id=$1 AND source='live' "
            "AND grader='own_pipeline'",
            hand_id,
        )
        refresh_token = await bot._get_user_refresh_token(update.effective_user.id)
        if parsed and decisions and refresh_token:

            def build_study_url():
                bot._setup_user_token(update.effective_user.id, refresh_token)
                try:
                    from gtow_solution_url import build_last_hero_hand_url

                    return build_last_hero_hand_url(
                        parsed, [dict(d) for d in decisions]
                    )
                finally:
                    bot._clear_user_token()

            study_url = await asyncio.to_thread(build_study_url)
    except Exception:
        bot.log.debug(
            "Live raw Study URL build failed for %s", hand_id, exc_info=True
        )

    payload = f"📝 線下原始紀錄\n\n{raw_text}"
    buttons = []
    if study_url:
        buttons.append(
            [
                {
                    "text": "🧙 查看 Study Spot",
                    "url": study_url,
                }
            ]
        )
    if queue_id is not None:
        buttons.append(
            [
                {
                    "text": "⬅ 返回來源牌局",
                    "callback_data": f"qsrc:{queue_id}:{source_page}:{queue_page}",
                }
            ]
        )
    markup = bot._rows_to_markup(buttons) if buttons else None
    chunks = _split_message(payload)
    await query.edit_message_text(
        chunks[0], disable_web_page_preview=True, reply_markup=markup
    )
    for chunk in chunks[1:]:
        await context.bot.send_message(update.effective_chat.id, chunk)


async def plan_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """/plan — owner-only: resend the latest weekly training plan."""
    if not bot._is_owner(update):
        return
    if not (bot.db and bot.db.pool):
        await update.message.reply_text("Database not connected.")
        return
    import json as _json

    row = await bot.db.pool.fetchrow(
        "SELECT week, data_json FROM scorecards ORDER BY created_at DESC LIMIT 1"
    )
    if not row:
        await update.message.reply_text("還沒有訓練計畫 — 週日 21:00 會自動產生。")
        return
    from scorecard import weekly_tg_payload

    data = (
        _json.loads(row["data_json"])
        if isinstance(row["data_json"], str)
        else row["data_json"]
    )
    payload = weekly_tg_payload(row["week"], data)
    await update.message.reply_text(
        payload["html"],
        parse_mode="HTML",
        disable_web_page_preview=True,
        reply_markup=bot._rows_to_markup(payload["buttons"]),
    )


async def _queue_expand_review(
    bot, update: Update, context: ContextTypes.DEFAULT_TYPE, queue_id: int
):
    """qex:<queue_id> — show a review hand's graded decisions as a sub-menu;
    each row's ➕ button adds that decision as a manual drill (§6.2)."""
    query = update.callback_query
    chat_id = update.effective_chat.id
    if not (bot.db and bot.db.pool):
        await query.answer("Database not connected.")
        return
    await query.answer()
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

    from queue_feed import qex_submenu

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
    update: Update,
    context: ContextTypes.DEFAULT_TYPE,
    queue_id: int,
    decision_ref,
):
    """qad:<queue_id>:<decision_id> or
    qad2:<queue_id>:<gtow_hand_id>:<street>:<decision_idx> — add one graded decision as a manual
    drill (kind='drill', added_by='manual', source='manual'), §6.2."""
    query = update.callback_query
    chat_id = update.effective_chat.id
    if not (bot.db and bot.db.pool):
        await query.answer("Database not connected.")
        return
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

    from queue_sources import depths_for_scope
    from queue_feed import enqueue, manual_drill_item
    from queue_solver import queue_drill_url_from_sources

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

    if not (bot.db and bot.db.pool):
        return await query.answer("Database not connected.")
    if action == "qpg":
        page = int(payload)
        await query.answer()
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
            except telegram.error.BadRequest as exc:
                if "Message is not modified" not in str(exc):
                    bot.log.exception("Failed to refresh weekly plan after qcl")
            return
        await query.answer("🗑 已移除誤植項目" if reason == "mistake" else "✔ 已標記為完成")
    else:
        return

    rows, total, page = await _fetch_queue_page(bot, page)
    html, buttons = _queue_payload(rows, page=page, total=total)
    try:
        await query.edit_message_text(
            html, parse_mode="HTML", disable_web_page_preview=True,
            reply_markup=bot._rows_to_markup(buttons),
        )
    except telegram.error.BadRequest as exc:
        if action == "qpg":
            raise
        if "Message is not modified" not in str(exc):
            bot.log.exception("Failed to refresh queue after qcl")
