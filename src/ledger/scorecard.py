"""Weekly scorecard = training plan (action-line taxonomy, Version A loop).

Diagnose (action-line leak board by avg EV loss) -> prescribe 1-2 focus spots
with precise multi-depth GTOW Trainer drill links (the drill itself is the
retrieval practice) -> next-cycle EV-loss readback on the treated spot.

Windows (§2.2 歸因): weekly mode diagnoses only the current Taipei ISO week,
and the readback of last week's focus spot is computed strictly over the
post-prescription window — the only window where treatment can be observed.

--preview   full-history window, no DB writes; emits data/scorecards/preview.*
--weekly    current ISO week, writes scorecards + coach_focus + readback backfill
"""
from __future__ import annotations

import json
import logging
import re
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from src.ledger import spot_leaderboard as lb
from src.ledger.scorecard_render import exact_analyze_url, render_html
from src.ledger.spot_naming import spot_desc_zh

progress = logging.getLogger(__name__)
TPE = ZoneInfo("Asia/Taipei")

LIVE_FOCUS_MIN_TOTAL_BB = 0.10

_SOURCED_DECISIONS = """(SELECT d.* FROM ledger_decisions d
    JOIN ledger_hands h USING (gtow_hand_id, source))"""

TRAINING_READINESS_SQL = f"""
SELECT count(*) FILTER (
         WHERE NOT excluded AND NOT discarded AND confidence >= 0.8) eligible,
       count(*) FILTER (
         WHERE NOT excluded AND NOT discarded AND spot_leaf IS NOT NULL
           AND confidence >= 0.8 AND spot_parent IS NOT NULL
           AND played_depth_bb IS NOT NULL) ready
FROM {_SOURCED_DECISIONS} AS decisions WHERE source='online'
"""


def training_readiness(row) -> tuple[bool, str]:
    eligible, ready = int(row["eligible"] or 0), int(row["ready"] or 0)
    ok = eligible == ready
    return ok, f"ledger hierarchy readiness {ready}/{eligible}"


async def ensure_training_ready(conn) -> None:
    """Fail closed instead of publishing a partial migration/backfill cohort."""
    row = await conn.fetchrow(TRAINING_READINESS_SQL)
    ok, note = training_readiness(row)
    if not ok:
        raise RuntimeError(f"{note}; run python scripts/backfill_spots.py")


# ── pure assembly ──────────────────────────────────────────────────────────
def compute_training_plan(window_label, weekly_series, spots, top_hands,
                          readback, honesty, focus_k=2, focus_exclude=None, *, live=()) -> dict:
    """Assemble the weekly plan.

    ``focus_exclude`` holds diagnosis keys under focus cooldown (see
    ``plan_scheduler.focus_exclusions``). They are skipped when choosing this
    week's focus but stay on the leak board: hiding a spot from the ranking
    just because it was recently treated would misreport where EV is going.
    """
    current = weekly_series[-1] if weekly_series else None
    previous = weekly_series[-2] if len(weekly_series) >= 2 else None
    if re.fullmatch(r"\d{4}-W\d{2}", window_label):
        current = next((row for row in weekly_series
                        if row.get("week") == window_label), None)
        prior = [row for row in weekly_series
                 if str(row.get("week") or "") < window_label]
        previous = prior[-1] if prior else None
    has_current_week_data = current is not None
    per100 = float(current.get("per100") or 0.0) if current else 0.0
    n = int(current.get("n") or 0) if current else 0
    hands = int(current.get("hands") or n) if current else 0
    previous_hands = int(previous.get("hands") or previous.get("n") or 0) if previous else 0
    delta = (per100 - float(previous.get("per100") or 0.0)
             if current and previous else 0.0)
    change = (f"本週觀察值較上週少 {abs(delta):.2f}" if delta < 0 else
              (f"本週觀察值較上週多 {delta:.2f}" if delta > 0 else "與上週相同"))
    focus = []
    for it in weekly_focus_candidates(spots, live, focus_k, focus_exclude):
        r = it["row"]
        focus.append({
            "spot_leaf": r["spot_leaf"], "spot_category": r["spot_category"],
            "diagnosis_key": r.get("diagnosis_key", r["spot_leaf"]),
            "diagnosis_level": r.get("diagnosis_level", "leaf"),
            "representative_leaf": r.get("representative_leaf", r["spot_leaf"]),
            "desc": spot_desc_zh(r), "per100": r["avg_ev"] * 100, "n": r["n"],
            "shrunk_per100": r.get("shrunk_avg_ev", r["avg_ev"]) * 100,
            "hero_cat": r.get("hero_cat"), "villain_cat": r.get("villain_cat"),
            "ip_oop": r.get("ip_oop"), "drill_url": it["url"],
            "drill_urls": it.get("urls") or ([it["url"]] if it["url"] else []),
            "restrict": it.get("restrict"),
            "fragile": bool(it.get("fragile")),
            "source": it.get("source", "online"),
            "action_bias": r.get("action_bias"),
            "samples": [dict(s) for s in it.get("samples", [])],
        })
    return {
        "window": window_label,
        "headline": f"本週平均 EV 損失 {per100:.2f} bb/100（共 {hands} 手），{change}",
        "per100": per100, "n": n, "hands": hands,
        "previous_hands": previous_hands,
        "has_current_week_data": has_current_week_data,
        "delta": delta, "weekly_series": weekly_series,
        "leaderboard": [dict(it["row"], drill_url=it["url"], restrict=it.get("restrict"))
                        for it in spots],
        "focus": focus, "readback": readback,
        "top_hands": top_hands, "honesty": honesty,
    }


# ── async fetch + build + CLI ──────────────────────────────────────────────
# All stats queries are source='online' only (§5.2 source isolation): live
# hands are selectively recorded — their averages are biased by design and
# surface in their own queue section instead.
WEEKLY_SQL = f"""
SELECT to_char((played_at AT TIME ZONE 'Asia/Taipei'), 'IYYY-"W"IW') week,
       count(*) n, count(DISTINCT gtow_hand_id) hands,
       avg(ev_loss_bb)*100 per100, sum(ev_loss_bb) total_bb
FROM {_SOURCED_DECISIONS} AS decisions
WHERE NOT excluded AND NOT discarded AND spot_leaf IS NOT NULL AND source='online'
  AND confidence >= 0.8
GROUP BY 1 ORDER BY 1
"""


def top_hands_sql(since=None) -> str:
    win = " AND h.played_at >= $1" if since else ""
    return f"""
SELECT h.gtow_hand_id, h.played_at, h.hero_hand, h.position, h.boards,
       sum(d.ev_loss_bb) total_ev_loss_bb
FROM ledger_hands h JOIN ledger_decisions d ON d.gtow_hand_id=h.gtow_hand_id
WHERE h.source='online' AND d.source='online' AND NOT d.excluded AND NOT d.discarded
  AND d.confidence >= 0.8{win}
GROUP BY h.gtow_hand_id, h.played_at, h.hero_hand, h.position, h.boards
HAVING sum(d.ev_loss_bb) > 0
ORDER BY sum(d.ev_loss_bb) DESC LIMIT 3
"""


# Prescribed-but-uncleared items are never DELETED (§14.2: silently dropping an
# unpracticed prescription degrades the coaching signal) — they stay in /queue
# forever. They just stop monopolising the weekly plan: plan_scheduler sorts
# open rows into fresh / relapsed / backlog and fills reserved online+live
# seats, rotating at most one backlog item per track. Fetch every open row so
# the backlog tally the message reports is the real one.
QUEUE_SQL = """
SELECT id, spot_leaf, spot_category, label, drill_url, review_anchor_url,
       review_anchor_street, n_sources, total_ev_loss_bb, source, status,
       prescribed_week, kind, ref_hand_id, bias_direction, bias_n,
       bias_ev_loss_bb, bias_share, source_hands, surfaced_count,
       last_surfaced_at, last_surfaced_week, depth_scope
FROM drill_queue WHERE status IN ('pending', 'prescribed')
ORDER BY (status = 'pending') DESC, total_ev_loss_bb DESC NULLS LAST LIMIT 200
"""


async def _honesty(conn) -> dict:
    row = await conn.fetchrow(f"""
        WITH decisions AS (
          SELECT *, NOT excluded AND NOT discarded AS graded
          FROM {_SOURCED_DECISIONS} AS decisions WHERE source='online'
        )
        SELECT count(*) total,
               count(*) FILTER (WHERE excluded) excluded_n,
               count(*) FILTER (WHERE discarded) discarded_n,
               count(*) FILTER (WHERE graded AND confidence < 0.8) low_confidence_n,
               count(*) FILTER (WHERE graded AND approx_flags ? 'sizing_snap') sizing_snap_n,
               count(*) FILTER (WHERE graded AND approx_flags ? 'played_solver_depth_gap') depth_snap_n,
               avg((coalesce(approx_flags::text LIKE '%chipev_grading%', false))::int)
                   FILTER (WHERE graded AND confidence >= 0.8) chipev_share
        FROM decisions
    """)
    return dict(row, chipev_share=float(row["chipev_share"] or 0))


_WEEK_EVIDENCE_SQL = f"""
WITH requests AS (
    SELECT * FROM unnest($1::text[], $2::text[], $3::text[]) WITH ORDINALITY
        AS q(leaf, track, review_id, slot)
)
SELECT q.slot, decisions.gtow_hand_id hand_id, decisions.street, decisions.decision_idx, decisions.ev_loss_bb
FROM requests q JOIN {_SOURCED_DECISIONS} AS decisions
    ON decisions.spot_leaf=q.leaf AND decisions.source=q.track
WHERE decisions.played_at >= $4 AND decisions.ev_loss_bb >= 0.10
  AND NOT decisions.excluded AND NOT decisions.discarded AND decisions.confidence >= 0.8
UNION ALL
SELECT q.slot, h.gtow_hand_id, NULL, NULL, NULL
FROM requests q JOIN ledger_hands h ON h.gtow_hand_id=q.review_id AND h.source=q.track
WHERE h.played_at >= $4
ORDER BY slot, ev_loss_bb DESC
"""


async def _weekly_evidence(conn, rows, since):
    """Keep repeated leaves and reviews in their original queue slots."""
    evidence = [[] for _ in rows]
    records = await conn.fetch(
        _WEEK_EVIDENCE_SQL,
        [r.get("spot_leaf") if r.get("kind") != "review" else None for r in rows],
        [r["track"] for r in rows],
        [r.get("ref_hand_id") if r.get("kind") == "review" else None for r in rows],
        since)
    for record in records:
        source = dict(record)
        evidence[source.pop("slot") - 1].append(source)

    current = []
    for row, sources in zip(rows, evidence, strict=True):
        if not sources:
            continue
        item = dict(row, week_evidence_n=len(sources))
        if row.get("kind") == "drill":
            ids = [s["hand_id"] for s in sources]
            item["week_source_hands"] = [dict(s, src=row["track"]) for s in sources]
            item["week_n_sources"] = len(set(ids))
            item["week_total_ev_loss_bb"] = round(sum(float(s["ev_loss_bb"]) for s in sources), 4)
            if row["track"] == "online":
                item["week_analyze_url"] = exact_analyze_url(ids)
        current.append(item)
    return current


async def fetch_drill_queue(conn, since=None) -> dict:
    """This week's practice slate: ``{"picked": [...], "backlog_total": int}``.

    Freshness and the reserved online/live seats are decided by
    ``plan_scheduler.select_weekly_slate``; this only loads the open rows and
    normalizes their display labels.
    """
    from src.training.plan_scheduler import annotate_rows, select_weekly_slate
    rows = [dict(r) for r in await conn.fetch(QUEUE_SQL)]
    from src.ledger.spot_naming import compact_spot_name
    for row in rows:
        if row.get("kind") == "drill":
            row["label"] = compact_spot_name(row)
    rows = await annotate_rows(conn, rows)
    if since and rows:
        rows = await _weekly_evidence(conn, rows, since)
    return select_weekly_slate(rows)


async def bind_focus_queue_items(conn, focus: list[dict]) -> None:
    """Bind focuses already admitted by the queue's scan/promotion gates."""
    from src.ledger.spot_naming import drill_depth_scope

    if not focus:
        return
    rows = await conn.fetch("""
        SELECT DISTINCT ON (q.slot) q.slot, d.id
        FROM unnest($1::text[], $2::text[]) WITH ORDINALITY AS q(leaf, scope, slot)
        JOIN drill_queue d ON d.spot_leaf=q.leaf AND d.depth_scope=q.scope
        WHERE d.kind='drill' AND d.status IN ('pending','prescribed')
        ORDER BY q.slot, (d.status='pending') DESC, d.last_added DESC, d.id
    """, [f.get("spot_leaf") or None for f in focus], [drill_depth_scope(f) for f in focus])
    for row in rows:
        focus[row["slot"] - 1]["queue_id"] = int(row["id"])


async def fetch_readback(conn, prev_focus, prev_at) -> list[dict] | None:
    """Keep prescriptions distinct even when live and online share a representative leaf."""
    if not prev_focus or not prev_at:
        return None
    rows = await conn.fetch(f"""
        SELECT q.slot, count(d.gtow_hand_id) n, avg(d.ev_loss_bb)*100 per100
        FROM unnest($1::text[], $2::boolean[], $3::text[]) WITH ORDINALITY
             AS q(key, parent, source, slot)
        LEFT JOIN {_SOURCED_DECISIONS} AS d
          ON d.source=q.source AND d.played_at >= $4
         AND NOT d.excluded AND NOT d.discarded AND d.confidence >= 0.8
         AND CASE WHEN q.parent THEN d.spot_parent ELSE d.spot_leaf END=q.key
        GROUP BY q.slot ORDER BY q.slot
    """, [f.get("diagnosis_key") or f.get("spot_leaf") for f in prev_focus],
        [f.get("diagnosis_level") == "parent" for f in prev_focus],
        [f.get("source", "online") for f in prev_focus], prev_at)
    return [{
        "spot_leaf": f.get("spot_leaf"),
        "label": f.get("desc") or f.get("label") or f.get("spot_leaf"),
        "prescribed_per100": f.get("per100"), "n": row["n"],
        "current_per100": float(row["per100"]) if row["per100"] is not None else None,
        "note": "列入練習後的實戰讀數",
    } for f, row in zip(prev_focus, rows, strict=True)]


async def focus_history(conn) -> list[dict]:
    """All past focus prescriptions, newest first, for the cooldown.

    The diagnosis window is 90 days, so a fixed 12-week limit leaves a gap in
    which an 85–90-day-old prescription can be selected again without fresh
    evidence. The table grows by one small row per week; reading it all keeps
    the "time alone never resurrects a treated spot" contract exact.
    """
    out = []
    for row in await conn.fetch(
            "SELECT week, families, created_at FROM coach_focus "
            "ORDER BY created_at DESC"):
        fam = row["families"]
        fam = json.loads(fam) if isinstance(fam, str) else fam
        for entry in fam or []:
            if entry.get("source", "online") != "online":
                continue
            key = entry.get("diagnosis_key") or entry.get("spot_leaf")
            if key:
                out.append({"diagnosis_key": key,
                            "diagnosis_level": entry.get("diagnosis_level"),
                            "prescribed_at": row["created_at"],
                            "week": row["week"]})
    return out


def weekly_focus_candidates(online, live, focus_k=2, focus_exclude=None) -> list[dict]:
    """Reserve one seat for material live loss. Cooldown applies only to online data."""
    picked = {}
    for item in live:
        row = item["row"]
        if float(row.get("total_ev") or 0.0) >= LIVE_FOCUS_MIN_TOTAL_BB:
            picked[row.get("diagnosis_key") or row.get("spot_leaf")] = dict(item, source="live")
            break
    for item in online:
        if len(picked) >= focus_k:
            break
        row = item["row"]
        key = row.get("diagnosis_key") or row.get("spot_leaf")
        if key not in picked and key not in (focus_exclude or ()):
            picked[key] = dict(item, source="online")
    return list(picked.values())[:focus_k]


async def build(conn, window_label, prev_focus, min_n=50, *, since=None,
                prev_at=None, provision_focus=False):
    from src.training.plan_scheduler import focus_exclusions

    weekly = [dict(r) for r in await conn.fetch(WEEKLY_SQL)]
    # Rank and apply the cooldown against the same global mean.
    avg = await conn.fetchval(lb.global_avg_sql(since), *([since] if since else []))
    global_avg = float(avg or 0)
    excluded = await focus_exclusions(conn, await focus_history(conn), global_per100=global_avg * 100)
    online = await lb.leaderboard(
        conn, min_n=max(25, min_n // 2), top=8, since=since, family_mean=global_avg)
    live = await lb.leaderboard(conn, min_n=1, top=8, since=since, source="live")
    top_hands = [dict(r) for r in await conn.fetch(
        top_hands_sql(since), *([since] if since else []))]
    honesty = await _honesty(conn)
    readback = await fetch_readback(conn, prev_focus, prev_at)
    data = compute_training_plan(window_label, weekly, online, top_hands, readback, honesty,
                                 focus_exclude=excluded, live=live)
    data["focus_excluded"] = sorted(excluded)
    slate = await fetch_drill_queue(conn, since=since)
    data["drill_queue"] = slate["picked"]
    if provision_focus:
        await bind_focus_queue_items(conn, data["focus"])
        selected_ids = {int(q["id"]) for q in slate["picked"]}
        data["focus"] = [f for f in data["focus"] if f.get("queue_id") in selected_ids]
    data["focus_queue_ids"] = [f["queue_id"] for f in data["focus"] if "queue_id" in f]
    data["queue_backlog_total"] = slate["backlog_total"]
    return data


async def _autoclose(conn) -> dict:
    """Close drills whose bound GTOW attempt met its targets (fail-soft).

    Needs the owner's GTOW session; without a token there is simply nothing to
    read, and the weekly plan must still go out.
    """
    from src.training.plan_scheduler import autoclose_passed_drills
    try:
        from src.gtow.owner_token import resolve_owner_db_token
        from src.training.drill_service import GTOWDrillClient
        owner = resolve_owner_db_token()
        if not owner:
            return {"skipped": "no owner GTOW refresh token"}
        client = GTOWDrillClient(owner[0], owner[1])
    except Exception as exc:  # noqa: BLE001 - never block the weekly plan
        return {"skipped": f"no GTOW session ({exc})"}
    return await autoclose_passed_drills(conn, client)


async def preview(conn, min_n: int) -> dict:
    await ensure_training_ready(conn)
    return await build(conn, "歷史全部資料（預覽）", None, min_n=min_n)


async def publish_week(conn, min_n: int) -> tuple[str, str, dict, int]:
    """Persist the current ISO week's scorecard, focus and drill prescriptions."""
    await ensure_training_ready(conn)
    now = datetime.now(TPE)
    y, wk, _ = now.isocalendar()
    week = f"{y}-W{wk:02d}"
    prev = await conn.fetchrow(
        "SELECT week, families, created_at FROM coach_focus ORDER BY created_at DESC LIMIT 1")
    prev_focus, prev_at = None, None
    if prev:
        fam = prev["families"]
        prev_focus = json.loads(fam) if isinstance(fam, str) else fam
        prev_at = prev["created_at"]
    # Retire drills whose bound GTOW attempt already met both targets, so a
    # passed drill cannot take a seat from work that still needs doing.
    # Runs before the scan: a re-scan would otherwise merge fresh evidence
    # into a row that is about to be closed.
    progress.info(f"gtow auto-close: {await _autoclose(conn)}")
    # Keep the durable queue fully refreshed, then let build() show only
    # evidence played in this ISO week. Older unfinished work remains in
    # /queue but no longer occupies the new weekly plan.
    from src.training.queue_feed import scan_online
    scan = await scan_online(conn)
    progress.info(f"queue scan: {len(scan['drill'])} drill + {len(scan['review'])} "
          f"review candidates, tally={scan['tally']}")
    week_start_tpe = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start_tpe -= timedelta(days=now.weekday())
    since = week_start_tpe.astimezone(timezone.utc)
    data = await build(conn, week, prev_focus, min_n=min_n, since=since,
                       prev_at=prev_at, provision_focus=True)
    html = render_html(data)
    fields = ("spot_leaf", "diagnosis_key", "diagnosis_level", "source", "desc",
              "per100", "n", "drill_url", "drill_urls")
    fam_payload = [{key: f[key] for key in fields} for f in data["focus"]]
    presc = [{"label": f["desc"], "url": url} for f in fam_payload for url in f["drill_urls"]]
    await conn.execute(
        "INSERT INTO scorecards (week, html, data_json) VALUES ($1,$2,$3) "
        "ON CONFLICT (week) DO UPDATE SET html=EXCLUDED.html, data_json=EXCLUDED.data_json",
        week, html, json.dumps(data, default=str))
    await conn.execute(
        "INSERT INTO coach_focus (week, families, rationale, prescriptions, readback) "
        "VALUES ($1,$2,$3,$4,$5) ON CONFLICT (week) DO UPDATE SET "
        "families=EXCLUDED.families, prescriptions=EXCLUDED.prescriptions",
        week, json.dumps(fam_payload, default=str),
        json.dumps({"per100": data["per100"]}, default=str),
        json.dumps(presc, default=str), json.dumps(None))
    if prev and data.get("readback"):
        await conn.execute("UPDATE coach_focus SET readback=$2 WHERE week=$1",
                           prev["week"], json.dumps(data["readback"], default=str))
    # Focus IDs were intersected with the selected slate in build().
    dq_ids = list(dict.fromkeys(q["id"] for q in data["drill_queue"]))
    if dq_ids:
        # surfaced in this week's plan -> prescribed (still visible in /queue
        # until the player marks them cleared). prescribed_week keeps the
        # FIRST prescription week; surfaced_count/last_surfaced_at track the
        # repeats that the next slate rotates on.
        await conn.execute(
            "UPDATE drill_queue SET status='prescribed', prescribed_week=$1 "
            "WHERE id = ANY($2) AND status='pending'", week, dq_ids)
        from src.training.plan_scheduler import mark_surfaced
        await mark_surfaced(conn, dq_ids, week)
    return week, html, data, len(dq_ids)
