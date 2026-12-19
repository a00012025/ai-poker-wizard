"""Resolve and bind a queued drill, then load its GTOW practice results."""
from __future__ import annotations
from src.gtow.api import provider_call

import asyncio
import json
from datetime import datetime, timezone
from urllib.parse import parse_qs, urlsplit

from .queue_views import _drill_actions, _gtow_drill_lifetime_html, _queue_drill_detail_payload


def _prescription_attempt_started_at(item: dict, fallback=None):
    """Use the prescription surface time, never a later detail-menu open."""
    starts = [item.get("gtow_training_started_at"), item.get("last_surfaced_at")]
    return min(value for value in starts if value is not None) if any(starts) else fallback


def _trainer_upgrade_resets_attempt(current_url: str, upgraded_url: str) -> bool:
    """Reset only when solver settings changed, not GTOW display state."""
    from src.training.drill_service import settings_from_trainer_url, settings_hash

    return settings_hash(settings_from_trainer_url(current_url)) != settings_hash(
        settings_from_trainer_url(upgraded_url)
    )


async def _queue_child_drill_urls(conn, item, user_id, refresh_token):
    """Replay exact source actions when a persisted solution becomes stale."""

    from src.training.trainer_url import DEPTH_BAND_DEPTHS, MTT_DEPTHS, split_trainer_url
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
        from src.training.queue_solver import queue_training_scope_from_sources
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
        from src.training.queue_solver import queue_drill_urls_from_sources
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

    from src.training.drill_service import settings_from_trainer_url, settings_hash
    from src.ledger.spot_naming import compact_spot_name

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
            binding = await provider_call(client.ensure_drill, url, name)
            lifetime = await provider_call(client.drill_totals, binding.drill_id)
            lines.append(f"\n<b>{escape(depth_label)}</b>\n"
                         + _gtow_drill_lifetime_html(binding, lifetime))
            buttons.append([{"text": f"🎯 練習 {depth_label}", "url": url}])
        except Exception:
            bot.log.warning("Split queue drill unavailable: %s", name, exc_info=True)
            lines.append(f"\n{escape(depth_label)}：建立或讀取成績失敗，請重試。")
    buttons.extend(_drill_actions(qid, page, split=True))
    return "\n".join(lines), buttons


async def _bind_drill(conn, item, client, url):
    from src.training.drill_service import settings_from_trainer_url, settings_hash, stats_json
    queue_id = item["id"]
    # Upgrade the chosen solution and street-mode settings
    # before matching; reset stale attempt identity when the
    # prescribed exercise changes.
    from src.training.trainer_url import apply_trainer_defaults

    attempt_reset = False
    upgraded_url = apply_trainer_defaults(url)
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
    from src.ledger.spot_naming import compact_spot_name

    drill_name = compact_spot_name(item)
    binding = await provider_call(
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

    return item, binding


async def _load_drill_card(bot, client, queue_id, user_id, refresh_token, page, refresh):
    async with bot.db.pool.acquire() as conn, conn.transaction():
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
            return "找不到這個 Drill queue item。", []
        if not item["drill_url"]:
            return "這個項目目前沒有可精確重建的 GTOW Trainer 連結。", []
        item = dict(item)
        urls = await _queue_child_drill_urls(conn, item, user_id, refresh_token)
        if len(urls) > 1:
            return await _split_queue_drill_detail(bot, conn, item, client, urls, page=page)
        item, binding = await _bind_drill(conn, item, client, urls[0])

    lifetime, attempt = await asyncio.gather(
        provider_call(client.drill_totals, binding.drill_id),
        provider_call(
            client.attempt_stats,
            binding.drill_id,
            item["gtow_training_started_at"],
        ),
    )
    refreshed_at = None
    if refresh:
        from src.training.queue_feed import TPE
        refreshed_at = datetime.now(TPE).strftime("%H:%M:%S")
    return _queue_drill_detail_payload(
        dict(item), binding, lifetime, attempt, page=page,
        refreshed_at=refreshed_at,
    )
