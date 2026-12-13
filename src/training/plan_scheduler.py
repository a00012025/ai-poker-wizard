"""Schedule weekly practice by freshness and EV loss within each source track."""
from __future__ import annotations

import logging
from collections import Counter
from datetime import datetime, timezone

from src.ledger.action_bias import LOSSY_MIN_BB
from src.training.queue_sources import json_list, dedupe_entries, queue_source_hand_ids

log = logging.getLogger(__name__)

# ── policy constants ─────────────────────────────────────────────────────────
QUEUE_SLOTS = 5
TRACK_SLOTS = {"online": 3, "live": 2}
REVIEW_RESERVE = {"online": 1, "live": 0}  # live produces no review rows today
BACKLOG_SLOTS_PER_TRACK = 1

# A re-surfaced drill earns its way back to a prime seat with this many new
# lossy decisions played after it was last put in front of the owner.
RELAPSE_MIN_N = 2

# Focus (the 1-2 headline spots) is stickier than the queue: it is a whole
# week's training theme, so it needs both a cooldown and fresh evidence.
FOCUS_COOLDOWN_WEEKS = 2
FOCUS_RELAPSE_MIN_N = 10

_TRACKS = ("online", "live")


# ── pure policy ──────────────────────────────────────────────────────────────
def _ev(row: dict) -> float:
    try:
        return float(row.get("track_ev_loss_bb",
                             row.get("total_ev_loss_bb")) or 0.0)
    except (TypeError, ValueError):
        return 0.0


def resolve_track(row: dict, hand_sources: dict[str, str]) -> str:
    """Vote per decision and reference hand. Live wins ties to reserve scarce seats."""
    votes = Counter(hand_sources.get(entry.get("hand_id"))
                    for entry in json_list(row.get("source_hands")))
    votes[hand_sources.get(row.get("ref_hand_id"))] += 1
    if votes["live"] or votes["online"]:
        return "live" if votes["live"] >= votes["online"] else "online"
    return "live" if row.get("source") == "live" else "online"


def track_ev_loss(row: dict, hand_sources: dict[str, str], track: str) -> float:
    """Rank mixed rows by this track's loss only. Fall back when provenance is missing."""
    entries = dedupe_entries(json_list(row.get("source_hands")))
    known = [e for e in entries if hand_sources.get(e.get("hand_id")) in _TRACKS]
    if not known:
        return _ev({"total_ev_loss_bb": row.get("total_ev_loss_bb")})
    return round(sum(float(e.get("ev_loss_bb") or 0) for e in known
                     if hand_sources.get(e.get("hand_id")) == track), 4)


def classify_freshness(row: dict) -> str:
    """Only drills can relapse after being surfaced."""
    if int(row.get("surfaced_count") or 0) == 0:
        return "fresh"
    if row.get("kind") != "review" and int(row.get("new_evidence_n") or 0) >= RELAPSE_MIN_N:
        return "relapse"
    return "backlog"


def _rotation_key(row: dict):
    """Backlog order: longest-unseen first. Never-stamped rows sort first."""
    stamped = row.get("last_surfaced_at")
    if stamped is None:
        return (0, 0.0)
    return (1, stamped.timestamp())


def _take_active(active: list[dict], slots: int, review_reserve: int) -> list[dict]:
    """Reserve reviews before filling the remaining seats by EV."""
    if slots <= 0:
        return []
    reviews = [r for r in active if r.get("kind") == "review"]
    picked = reviews[:max(0, review_reserve)][:slots]
    chosen = {id(r) for r in picked}
    rest = sorted((r for r in active if id(r) not in chosen),
                  key=_ev, reverse=True)
    picked.extend(rest[:slots - len(picked)])
    # Present highest EV first; the reserved review keeps its seat regardless.
    return sorted(picked, key=_ev, reverse=True)


def select_weekly_slate(rows: list[dict], slots: int = QUEUE_SLOTS) -> dict:
    """Reserve track and backlog seats. Only active work can fill spare seats."""
    annotated = [dict(row, track=row.get("track", "online"), bucket=classify_freshness(row))
                 for row in rows]
    picked = []
    for track, capacity in TRACK_SLOTS.items():
        candidates = [r for r in annotated if r["track"] == track]
        active = [r for r in candidates if r["bucket"] != "backlog"]
        backlog = sorted((r for r in candidates if r["bucket"] == "backlog"), key=_rotation_key)
        rotating = backlog[:min(BACKLOG_SLOTS_PER_TRACK, capacity)]
        picked.extend(_take_active(active, capacity - len(rotating), REVIEW_RESERVE[track]))
        picked.extend(rotating)

    if len(picked) < slots:
        chosen = {id(r) for r in picked}
        spare = sorted((r for r in annotated
                        if r["bucket"] != "backlog" and id(r) not in chosen),
                       key=_ev, reverse=True)
        picked.extend(spare[:slots - len(picked)])

    return {"picked": picked[:slots],
            "backlog_total": sum(1 for r in annotated
                                 if r["bucket"] == "backlog")}


def focus_cooldown_blocked(diagnosis_key: str, prescribed_at, now,
                           post_n: int, post_per100, global_per100) -> bool:
    """After cooldown require fresh evidence at or above the global loss rate."""
    if prescribed_at is None:
        return False
    reference = now or datetime.now(timezone.utc)
    if prescribed_at.tzinfo is None:
        prescribed_at = prescribed_at.replace(tzinfo=reference.tzinfo)
    if (reference - prescribed_at).days < FOCUS_COOLDOWN_WEEKS * 7:
        return True
    if int(post_n or 0) < FOCUS_RELAPSE_MIN_N:
        return True
    return float(post_per100 or 0.0) < float(global_per100 or 0.0)


def drill_targets(row: dict) -> tuple[int, float]:
    return int(row.get("gtow_target_hands") or 30), float(row.get("gtow_target_score") or 0.90)


def drill_attempt_passed(row: dict, attempt) -> bool:
    """Shared completion rule for Telegram and the weekly plan."""
    if attempt is None:
        return False
    target_hands, target_score = drill_targets(row)
    return (int(getattr(attempt, "total_hands", 0) or 0) >= target_hands
            and float(getattr(attempt, "gto_score", 0.0) or 0.0) >= target_score)


# ── async helpers (thin: they only fetch what the pure policy needs) ──────────
_HAND_SOURCE_SQL = ("SELECT gtow_hand_id, source FROM ledger_hands "
                    "WHERE gtow_hand_id = ANY($1::text[])")

# Ordinality keeps identical leaves, tracks and cutoffs in their own slots.
_NEW_EVIDENCE_SQL = """
SELECT q.slot, count(*) AS n
FROM unnest($1::text[], $2::text[], $3::timestamptz[]) WITH ORDINALITY
     AS q(leaf, track, surfaced, slot)
JOIN ledger_decisions d ON d.spot_leaf=q.leaf AND d.source=q.track AND d.played_at>q.surfaced
WHERE d.ev_loss_bb >= $4 AND NOT d.excluded AND NOT d.discarded AND d.confidence >= 0.8
GROUP BY q.slot
"""


async def annotate_rows(conn, rows: list[dict]) -> list[dict]:
    """Resolve ledger provenance once, then count relapse evidence per surfaced drill."""
    ids = {hid for row in rows for hid in
           queue_source_hand_ids(row.get("source_hands"), row.get("ref_hand_id"))}
    sources = {r["gtow_hand_id"]: r["source"] for r in await conn.fetch(_HAND_SOURCE_SQL, list(ids))} if ids else {}
    out = []
    surfaced = []
    for row in rows:
        track = resolve_track(row, sources)
        item = dict(row, track=track, track_ev_loss_bb=track_ev_loss(row, sources, track), new_evidence_n=0)
        out.append(item)
        if row.get("last_surfaced_at") and row.get("spot_leaf") and row.get("kind") != "review":
            surfaced.append(item)
    if surfaced:
        counts = await conn.fetch(_NEW_EVIDENCE_SQL, [r["spot_leaf"] for r in surfaced],
                                  [r["track"] for r in surfaced],
                                  [r["last_surfaced_at"] for r in surfaced], LOSSY_MIN_BB)
        for count in counts:
            surfaced[count["slot"] - 1]["new_evidence_n"] = count["n"]
    return out


_BOUND_DRILLS_SQL = """
SELECT id, gtow_drill_id, gtow_training_started_at, gtow_target_hands,
       gtow_target_score, label, drill_url, gtow_settings_hash
FROM drill_queue
WHERE status IN ('pending', 'prescribed') AND kind = 'drill'
  AND gtow_drill_id IS NOT NULL AND gtow_training_started_at IS NOT NULL
"""


async def autoclose_passed_drills(conn, client) -> dict:
    """Retire passing drills. Leave them open if the practice API is unavailable."""
    import asyncio

    tally = {"checked": 0, "closed": 0, "skipped": 0}
    rows = [dict(r) for r in await conn.fetch(_BOUND_DRILLS_SQL)]
    tally["checked"] = len(rows)
    from src.training.trainer_url import split_trainer_url
    from urllib.parse import parse_qs, urlsplit
    from src.training.drill_service import settings_from_trainer_url, settings_hash
    eligible = []
    for row in rows:
        url = row.get("drill_url")
        try:
            params = parse_qs(urlsplit(url or "").query)
            depths = [float(d) for d in params.get("depth_list", [""])[0].split(",") if d]
            mixed_custom = (
                params.get("fh_start_spot") == ["custom_spot"]
                and params.get("gametype", [""])[0] in ("MTTGeneral", "MTTMRonlyGeneral")
                and depths and min(depths) < 26 <= max(depths))
            children = split_trainer_url(url) if url else []
            stale = (len(children) != 1 or row.get("gtow_settings_hash") !=
                     settings_hash(settings_from_trainer_url(children[0])))
        except (ValueError, IndexError, TypeError):
            tally["skipped"] += 1
            continue
        preflop = params.get("preflop_actions", [""])[0].split("-")
        first_action = next((i for i, action in enumerate(preflop)
                             if action and action != "F"), None)
        needs_source_replay = (
            params.get("fh_start_spot") == ["custom_spot"]
            and params.get("gametype") == ["MTTGeneral"]
            and depths and min(depths) < 26 and first_action != 6)
        if stale or mixed_custom or needs_source_replay:
            tally["skipped"] += 1
        else:
            eligible.append(row)
    rows = eligible
    if not rows:
        return tally
    started_ats = {str(r["gtow_drill_id"]): r["gtow_training_started_at"]
                   for r in rows}
    try:
        attempts = await asyncio.to_thread(client.attempts_by_drill, started_ats)
    except Exception as exc:  # noqa: BLE001 - fail soft, see docstring
        log.warning("GTOW auto-close skipped (practice API unavailable): %s", exc)
        tally["skipped"] += len(rows)
        return tally
    for row in rows:
        if not drill_attempt_passed(row, attempts.get(str(row["gtow_drill_id"]))):
            continue
        await conn.execute(
            "UPDATE drill_queue SET status='cleared', cleared_at=NOW(), "
            "clear_reason='drill_passed' WHERE id=$1 "
            "AND status IN ('pending','prescribed')", row["id"])
        tally["closed"] += 1
        log.info("auto-closed drill queue row %s (%s): GTOW target met",
                 row["id"], row.get("label"))
    return tally


async def mark_surfaced(conn, queue_ids: list[int], week: str) -> None:
    """Record that these rows were put in front of the owner this week."""
    ids = [int(i) for i in (queue_ids or [])]
    if not ids:
        return
    await conn.execute(
        "UPDATE drill_queue SET surfaced_count = surfaced_count + 1, "
        "last_surfaced_at = NOW(), last_surfaced_week = $2 "
        "WHERE id = ANY($1::bigint[])", ids, week)


_FOCUS_POST_SQL = """
SELECT q.key, q.prescribed, count(*) n, avg(d.ev_loss_bb)*100 per100
FROM unnest($1::text[], $2::boolean[], $3::timestamptz[]) AS q(key, parent, prescribed)
JOIN ledger_decisions d ON d.played_at >= q.prescribed AND
    ((q.parent AND d.spot_parent=q.key) OR (NOT q.parent AND d.spot_leaf=q.key))
JOIN ledger_hands h ON h.gtow_hand_id=d.gtow_hand_id AND h.source='online'
WHERE d.source='online' AND NOT d.excluded AND NOT d.discarded
  AND d.spot_leaf IS NOT NULL AND d.confidence >= 0.8
GROUP BY q.key, q.prescribed
"""


async def focus_exclusions(conn, history: list[dict], now=None,
                           global_per100: float = 0.0) -> set[str]:
    """Newest prescription wins. Without fresh evidence the key stays blocked."""
    latest = {}
    for entry in history or []:
        key = entry.get("diagnosis_key") or entry.get("spot_leaf")
        if key:
            latest.setdefault(key, entry)
    keys = [key for key, entry in latest.items() if entry.get("prescribed_at") is not None]
    if not keys:
        return set()
    rows = await conn.fetch(_FOCUS_POST_SQL, keys,
                            [latest[k].get("diagnosis_level") == "parent" for k in keys],
                            [latest[k]["prescribed_at"] for k in keys])
    reference = now or datetime.now(timezone.utc)
    return set(keys) - {row["key"] for row in rows if not focus_cooldown_blocked(
        row["key"], row["prescribed"], reference, row["n"], row["per100"], global_per100,
    )}
