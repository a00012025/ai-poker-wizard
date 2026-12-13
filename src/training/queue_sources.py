"""Identity, attribution and stack bands for practice queue evidence."""

import json
from urllib.parse import quote

REOPEN_MIN_NEW = 2              # cleared drill leaf revives only on >=this many post-clear lossy decisions
QUEUE_SOURCE_HANDS_PER_LINK = 20
GTOW_ANALYZE_HANDS_URL = "https://app.gtowizard.com/analyze/v4/hands/table"


def json_list(v):
    """asyncpg returns jsonb as a str unless a codec is set; normalize to list."""
    if v is None:
        return []
    if isinstance(v, str):
        try:
            return json.loads(v)
        except (ValueError, TypeError):
            return []
    return list(v)


class QueueGranularityError(ValueError):
    """A drill row contains evidence outside its declared prescription."""


def training_scope_for_decision(row: dict) -> str:
    """Map actual source depth to practice bands, retaining diagnostic fields."""
    from src.training.trainer_url import training_depth_scope
    for key in ("solver_depth_bb", "played_depth_bb", "preflop_depth_bb", "effective_bb"):
        try:
            depth = float(row.get(key))
        except (TypeError, ValueError):
            continue
        if key == "solver_depth_bb" and abs(depth % 1 - 0.125) < 1e-6:
            depth -= 0.125
        scope = training_depth_scope(depth)
        if scope != "all":
            return scope
    hand = row.get("_hand") or {}
    if hand.get("effective_bb") is not None:
        scope = training_depth_scope(hand["effective_bb"])
        if scope != "all":
            return scope
    return row.get("eff_stack") if row.get("eff_stack") in {"short", "medium", "large"} else "all"


def source_entries_for_depth_scope(entries: list[dict], scope: str) -> list[dict]:
    """Return only evidence represented by a restricted stack prescription."""
    if scope == "all":
        return list(entries)
    return [entry for entry in entries if training_scope_for_decision(entry) == scope]


def depths_for_scope(scope: str) -> list[int]:
    """GTOW depths for one persisted queue scope."""
    from src.training.trainer_url import DEPTH_BAND_DEPTHS, MTT_DEPTHS

    return list(DEPTH_BAND_DEPTHS.get(scope, MTT_DEPTHS))


def scope_for_depths(depths: list[int] | None) -> str | None:
    """Recognize the persisted queue scope represented by GTOW depths."""
    if depths is None:
        return None
    from src.training.trainer_url import DEPTH_BAND_DEPTHS, MTT_DEPTHS

    values = tuple(depths)
    if values == tuple(MTT_DEPTHS):
        return "all"
    return next((band for band, band_depths in DEPTH_BAND_DEPTHS.items()
                 if values == tuple(band_depths)), None)


def validate_queue_sources(item: dict, decisions: list[dict]) -> None:
    """Fail closed when source decisions do not match a drill row's identity."""
    if not decisions:
        return
    from src.ledger.spot_naming import drill_depth_scope

    for field in ("spot_leaf", "spot_category"):
        value = item.get(field)
        wrong = {str(dec.get(field)) for dec in decisions if dec.get(field) != value}
        if wrong:
            raise QueueGranularityError(f"queue {field} {value!r} has source values {sorted(wrong)!r}")
    scope = drill_depth_scope(item)
    if scope != "all":
        wrong = {training_scope_for_decision(dec) for dec in decisions} - {scope}
        if wrong:
            raise QueueGranularityError(f"queue depth_scope {scope!r} has source scopes {sorted(wrong)!r}")


def entry_key(e: dict) -> tuple:
    """Semantic identity of a queue source decision (§5.2).

    ``src`` describes the transport that added an entry, not a new poker
    decision. Likewise, a later re-grade changing EV does not create a second
    sample. Modern rows therefore dedupe on hand/street/decision index. Legacy
    rows without an index retain EV as a fallback so distinct same-street
    decisions are not silently collapsed during cleanup.
    """
    ev = e.get("ev_loss_bb")
    base = (e.get("hand_id"), e.get("street"), e.get("decision_idx"))
    if e.get("decision_idx") is not None:
        return base
    return base + (round(float(ev), 4) if ev is not None else None,)


def dedupe_entries(entries: list[dict]) -> list[dict]:
    """Drop entries with a duplicate key, preserving order."""
    unique = {}
    for entry in entries:
        unique.setdefault(entry_key(entry), entry)
    return list(unique.values())


def queue_source_hand_ids(entries: list[dict], ref_hand_id: str | None = None) -> list[str]:
    ids = [entry.get("hand_id") for entry in json_list(entries)]
    return list(dict.fromkeys(hid for hid in [*ids, ref_hand_id] if hid))


def resolve_queue_source_hands(entries: list[dict], ledger_rows,
                               ref_hand_id: str | None = None) -> list[dict]:
    """Rank unique decisions by hand. Only the ledger identifies live vs online."""
    entries = dedupe_entries(json_list(entries))
    totals = dict.fromkeys(queue_source_hand_ids(entries, ref_hand_id), 0.0)
    for entry in entries:
        hid = entry.get("hand_id")
        if hid:
            totals[hid] += float(entry.get("ev_loss_bb") or 0)

    by_id = {row["gtow_hand_id"]: dict(row) for row in ledger_rows or []}
    resolved = []
    for hid, loss in totals.items():
        meta = by_id.get(hid, {})
        source = meta.get("source")
        resolved.append({
            **meta, "hand_id": hid, "ev_loss_bb": round(loss, 4),
            "source": source if source in {"online", "live"} else "missing",
        })
    # Stable sort preserves persisted source order on tied losses.
    return sorted(resolved, key=lambda row: -row["ev_loss_bb"])


def gtow_analyze_hands_urls(hand_ids: list[str],
                            chunk_size: int = QUEUE_SOURCE_HANDS_PER_LINK
                            ) -> list[tuple[str, list[str]]]:
    """Chunk ranked exact-hand filters into Telegram-safe URLs.

    ``hand_ids`` already arrive ordered by this queue item's attributed EV
    loss.  Do not ask GTOW to re-sort by whole-hand total EV: that would let
    unrelated later-street losses override the queue item's spot ranking.
    """
    unique_ids = list(dict.fromkeys(hand_id for hand_id in hand_ids if hand_id))
    urls = []
    for start in range(0, len(unique_ids), chunk_size):
        chunk = unique_ids[start:start + chunk_size]
        filters = json.dumps({"hand_id__in": chunk}, separators=(",", ":"))
        url = (f"{GTOW_ANALYZE_HANDS_URL}?filters={quote(filters)}"
               "&preselectGamemode=TOURNAMENT")
        urls.append((url, chunk))
    return urls


def diff_new_entries(existing: list[dict], incoming: list[dict]) -> tuple[list[dict], float]:
    """Entries in ``incoming`` whose key is absent from ``existing``, plus the
    EV those fresh entries add. Python-side diff — never a blind ``|| append``
    (§5.2 idempotency: a rolling re-scan of overlapping windows must not
    re-inflate a pending row's totals)."""
    have = {entry_key(e) for e in existing}
    fresh, add_ev = [], 0.0
    for e in dedupe_entries(incoming):
        if entry_key(e) not in have:
            fresh.append(e)
            add_ev += float(e.get("ev_loss_bb") or 0.0)
    return fresh, round(add_ev, 4)


def reopen_decision(open_exists: bool, cleared_at, played_ats: list) -> str:
    """Route a scanned drill candidate: 'merge' into an open row, 'insert' a
    fresh pending row, or 'skip'. A cleared leaf does NOT blindly revive — it
    needs >=REOPEN_MIN_NEW lossy decisions played after the clear (§5.2)."""
    if open_exists:
        return "merge"
    if cleared_at is not None:
        new_ev = [p for p in played_ats if p is not None and p > cleared_at]
        return "insert" if len(new_ev) >= REOPEN_MIN_NEW else "skip"
    return "insert"


_QUEUE_DECISION_SQL = """
SELECT d.id, d.gtow_hand_id, d.street, d.decision_idx, d.spot_category,
       d.spot_leaf, d.hero_cat, d.villain_cat, d.ip_oop, d.position,
       d.pot_type, d.eff_stack, d.ev_loss_bb, d.taken_code, d.best_code, d.gametype,
       d.played_depth_bb, d.solver_depth_bb,
       h.source hand_source, h.raw_path, h.raw_text, h.parsed_json,
       h.position hand_position, h.hero_hand, h.preflop_depth_bb
FROM ledger_decisions d
JOIN ledger_hands h ON h.gtow_hand_id=d.gtow_hand_id
WHERE d.gtow_hand_id = ANY($1::text[])
ORDER BY d.decision_idx
"""


def _match(entry, candidates):
    if entry.get("decision_idx") is not None:
        index = int(entry["decision_idx"])
        return next((d for d in candidates if d["decision_idx"] == index), None)
    if len(candidates) == 1:
        return candidates[0]
    if candidates and entry.get("ev_loss_bb") is not None:
        target = float(entry["ev_loss_bb"])
        def gap(d):
            return abs(float(d["ev_loss_bb"] or 0) - target)
        nearest = min(candidates, key=gap)
        if gap(nearest) <= 0.001:
            return nearest


async def resolve_sources(conn, entries, *, hands=None):
    """One batch read. Preserve duplicates, order and unresolved slots for audits."""
    if hands is None:
        hands = {}
    ids = [hid for hid in queue_source_hand_ids(entries) if hid not in hands]
    if ids:
        rows = await conn.fetch(_QUEUE_DECISION_SQL, ids)
        hands.update((hid, {}) for hid in ids)
        for row in rows:
            hands[row["gtow_hand_id"]].setdefault(row["street"], []).append(dict(row))

    pairs = []
    for entry in entries:
        candidates = hands.get(entry.get("hand_id"), {}).get(entry.get("street"), ())
        decision = _match(entry, candidates)
        fixed = dict(entry)
        if decision and any(entry.get(k) is None for k in ("decision_idx", "taken_code", "best_code")):
            fixed.setdefault("src", decision.get("hand_source") or "online")
            for key in ("decision_idx", "taken_code", "best_code"):
                fixed[key] = decision.get(key)
            for key in ("solver_depth_bb", "played_depth_bb", "preflop_depth_bb"):
                if decision.get(key) is not None:
                    fixed[key] = decision[key]
        pairs.append((fixed, decision))
    return pairs


async def resolve_queue_rows(conn, rows, *, hands=None):
    """Share a ledger read across drills while keeping each source in its original slot."""
    groups = [json_list(row.get("source_hands")) for row in rows]
    resolved = iter(await resolve_sources(conn, [e for group in groups for e in group], hands=hands))
    return [[next(resolved) for _ in group] for group in groups]


def training_scope(decisions):
    scopes = {training_scope_for_decision(dec) for dec in decisions}
    return next(iter(scopes)) if len(scopes) == 1 else "all"


async def backfill_live_preflop_pot_lines(conn) -> dict:
    """Persist real multiway preflop contributions into live parsed_json.

    Older rows only retained the HU-repaired solver line.  Rebuild the pot
    line from the raw live note so future queue URLs and GTOW Drill PATCHes
    remain correct even outside this process.
    """
    from src.live.shorthand import preflop_actions_for_pot_from_raw

    tally = {"scanned": 0, "updated": 0, "unresolved": 0}
    rows = await conn.fetch(
        "SELECT gtow_hand_id, raw_text, parsed_json FROM ledger_hands "
        "WHERE source='live' AND raw_text IS NOT NULL")
    for row in rows:
        tally["scanned"] += 1
        parsed = row["parsed_json"]
        if isinstance(parsed, str):
            parsed = json.loads(parsed)
        if not isinstance(parsed, dict):
            tally["unresolved"] += 1
            continue
        pot_line = preflop_actions_for_pot_from_raw(row["raw_text"], parsed)
        if not pot_line:
            tally["unresolved"] += 1
            continue
        if parsed.get("preflop_actions_for_pot") == pot_line:
            continue
        parsed["preflop_actions_for_pot"] = pot_line
        await conn.execute(
            "UPDATE ledger_hands SET parsed_json=$2::jsonb WHERE gtow_hand_id=$1",
            row["gtow_hand_id"], json.dumps(parsed, ensure_ascii=False))
        tally["updated"] += 1
    return tally
