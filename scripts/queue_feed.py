#!/usr/bin/env python3
"""Scan online leaks, promote live evidence, and merge practice-queue entries.

Drills accumulate evidence for one action line and stack band. Reviews group
costly decisions from one hand. See --help for scan and refresh commands.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import logging
import os
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")
sys.path.insert(0, str(ROOT))

from queue_sources import (
    QueueGranularityError,
    resolve_sources,
    resolve_queue_rows, training_scope,
    json_list,
    dedupe_entries,
    depths_for_scope,
    diff_new_entries,
    reopen_decision,
    source_entries_for_depth_scope,
    validate_queue_sources,
)
from queue_solver import (
    _decision_effective_depth, load_archived_detail, queue_drill_url_from_sources,
    queue_training_scope_from_sources, scoped_drill_url,
)
import spot_leaderboard as lb
from action_bias import LOSSY_MIN_BB, dominant_action_bias
from card_display import cards_to_emoji
from spot_leaderboard import analyze_table_url
from spot_naming import compact_spot_name

TPE = ZoneInfo("Asia/Taipei")
log = logging.getLogger(__name__)

# ── scan thresholds (all tunable; owner-approved defaults) ────────────────────
QUEUE_SCAN_WINDOW_DAYS = 60     # rolling window (owner's "past two months"; kept
                                # DISTINCT from scorecard's 90d focus window on purpose)
QUEUE_DRILL_MIN_N = 3           # confidence floor: >=3 lossy decisions is a pattern
                                # (§2.1; n is only a gate, ranking stays pure EV §7.3)
QUEUE_DRILL_MIN_TOTAL_BB = 3.0  # worth one <=20min Trainer session (北極星 §5.6)
QUEUE_REVIEW_MIN_BB = 5.0       # single-decision disaster threshold
LOW_FREQUENCY_BRANCH = 0.05     # path hint only; NEVER used for EV ordering (§7.3)

# Live sessions are selectively recorded and naturally noisy. Every honest
# 0.1bb+ decision stays in the ledger/session report, but a durable drill needs
# either one severe error or repeated evidence in the same action line + stack
# band. Existing open drills always accept fresh live evidence.
LIVE_QUEUE_WINDOW_DAYS = 60
LIVE_QUEUE_SEVERE_BB = 1.0
LIVE_QUEUE_PATTERN_MIN_N = 2
LIVE_QUEUE_PATTERN_MIN_TOTAL_BB = 0.5

# The honest predicate — reused VERBATIM from spot_leaderboard so the queue and
# the leak board see the same population (NOT discarded strips discarded:* buckets).
_HONEST = ("NOT excluded AND NOT discarded AND spot_leaf IS NOT NULL "
           f"AND source='online' AND strategy_context='chipev' AND confidence >= {lb.MIN_TRAINING_CONFIDENCE}")
_APPROX_KEYS = ("sizing_snap", "missing_solver_depth", "analyzer_approximation")


def _has_approx(flags) -> bool:
    return any(f in _APPROX_KEYS for f in json_list(flags))


_STREET_ORDER = {"preflop": 0, "flop": 1, "turn": 2, "river": 3}
_STREET_TITLE = {"preflop": "Preflop", "flop": "Flop", "turn": "Turn", "river": "River"}


def low_frequency_anchor(decisions: list[dict], worst_street: str,
                         worst_idx: int) -> dict | None:
    """Earliest prior hero decision whose chosen action is <=5% in GTO.

    This is a review-order hint, not an EV severity score: the queue remains
    ranked by realized EV loss.  All ledger_decisions are hero decisions.
    """
    worst_key = (_STREET_ORDER.get(worst_street, 9), int(worst_idx or 0))
    ordered = sorted(decisions, key=lambda d: (
        _STREET_ORDER.get(d.get("street"), 9), int(d.get("decision_idx") or 0)))
    for dec in ordered:
        key = (_STREET_ORDER.get(dec.get("street"), 9), int(dec.get("decision_idx") or 0))
        freq = dec.get("taken_freq")
        if key < worst_key and freq is not None and float(freq) <= LOW_FREQUENCY_BRANCH:
            return dec
    return None


def _spot_fields(row):
    return {key: row.get(key) for key in
            ("spot_category", "spot_leaf", "hero_cat", "villain_cat", "ip_oop")}


def review_label(row: dict) -> str:
    """`復盤 {M/D} {hero combo w/ suits} {spot_desc_zh(worst decision)} −{ev:.1f}bb`
    (+⚠近似 when the worst decision leans on an off-tree approximation, §5.2).

    The exact combo is included so the owner knows which hand to read in the
    Study solution the link opens to."""
    from scorecard import spot_desc_zh
    played = row.get("played_at")
    md = played.astimezone(TPE).strftime("%-m/%-d") if played else "?"
    desc = spot_desc_zh(dict(_spot_fields(row), hero_pos=row.get("hero_pos"), street=row.get("spot_category")))
    hand = cards_to_emoji(row.get("hero_hand"))
    ev = float(row.get("max_ev") or 0.0)
    anchor_title = _STREET_TITLE.get(row.get("review_anchor_street"))
    hint = (f"（{anchor_title} 走了低頻分支，建議從 {anchor_title} 開始看）"
            if anchor_title else "")
    line_freq = row.get("line_frequency")
    rare = bool(row.get("rare_line"))
    rare_hint = (f" ⚠GTO 低頻路線 {float(line_freq) * 100:.3g}%"
                 if rare and line_freq is not None else "")
    warn = " ⚠近似" if _has_approx(row.get("approx_flags")) else ""
    return (f"復盤 {md} {hand + ' ' if hand else ''}{desc} −{ev:.1f}bb"
            f"{hint}{rare_hint}{warn}")


def _review_fallback_url(row: dict) -> str | None:
    played = row.get("played_at")
    if not played:
        return None
    day = played.astimezone(TPE).strftime("%Y-%m-%d")
    return analyze_table_url(day, day)


def _study_solution_link(row: dict, *, detail: dict | None = None) -> dict | None:
    """Validated Study URL plus frequency context for the incoming line."""
    raw_path = row.get("raw_path")
    hero_pos = row.get("hero_pos")
    street = row.get("worst_street")
    idx = row.get("worst_idx")
    if not (raw_path and hero_pos and street and idx is not None):
        return None
    try:
        from gtow_solution_url import build_hand_solution_link
        if detail is None:
            detail = load_archived_detail(raw_path)
        if not detail:
            return None
        return build_hand_solution_link(
            detail, hero_pos, street, int(idx),
            preflop_depth_bb=_decision_effective_depth(row),
        )
    except Exception:
        return None


def _study_solution_url(row: dict) -> str | None:
    """Backward-compatible URL-only wrapper around the validated link result."""
    link = _study_solution_link(row)
    return link["url"] if link else None


def qex_submenu(decisions: list[dict], queue_id: int) -> list[dict]:
    """Sub-menu rows for a review item's decisions (§6.2).

    New rows carry the stable ledger decision identity
    ``gtow_hand_id/street/decision_idx``.  ``ledger_decisions.id`` is volatile
    because re-ingesting a hand deletes and re-inserts that hand's decisions.
    NEVER put the spot_leaf string in callback_data; it blows Telegram's
    64-byte limit.
    """
    from scorecard import spot_desc_zh
    rows = []
    for d in sorted(decisions, key=lambda d: (_STREET_ORDER.get(d.get("street"), 9), d["decision_idx"])):
        ev = float(d.get("ev_loss_bb") or 0.0)
        desc = spot_desc_zh(dict(_spot_fields(d), hero_pos=d.get("position"), street=d.get("spot_category")))
        prefix = f"➕ {d.get('street')} "
        suffix = f"｜損失 {ev:.1f}bb" if ev > 0 else ""
        # Preserve the only actionable annotation when a long action-line
        # description needs truncation. Frequency/BEST_MOVE details live in
        # GTOW Study; this picker only answers which line to add.
        desc_budget = max(0, 60 - len(prefix) - len(suffix))
        callback_data = f"qad2:{queue_id}:{d['gtow_hand_id']}:{d['street']}:{int(d['decision_idx'])}"
        rows.append({"text": prefix + desc[:desc_budget] + suffix,
                     "callback_data": callback_data})
    return rows


def manual_drill_item(dec: dict, *, drill_url: str | None) -> dict:
    """Manual practice can include a correct zero-loss decision."""
    ev = float(dec.get("ev_loss_bb") or 0)
    hid = dec["gtow_hand_id"]
    return {
        "kind": "drill", "added_by": "manual", "source": "manual",
        "spot_leaf": dec.get("spot_leaf"), "spot_category": dec.get("spot_category"),
        "label": compact_spot_name(dict(_spot_fields(dec), hero_pos=dec.get("position"))),
        "drill_url": drill_url, "ref_hand_id": hid, "total_ev_loss_bb": round(ev, 4),
        "source_hands": [{
            "hand_id": hid, "street": dec.get("street"), "decision_idx": dec.get("decision_idx"),
            "ev_loss_bb": ev, "taken_code": dec.get("taken_code"),
            "best_code": dec.get("best_code"), "src": "manual",
        }],
    }


_TRAINING_DEPTH_SQL = """COALESCE(
  CASE WHEN solver_depth_bb > 0 THEN solver_depth_bb -
       CASE WHEN abs(solver_depth_bb - floor(solver_depth_bb) - 0.125) < 0.000001
            THEN 0.125 ELSE 0 END END,
  NULLIF(played_depth_bb, 0))"""
_TRAINING_SCOPE_SQL = f"""CASE WHEN {_TRAINING_DEPTH_SQL} <= 25 THEN 'short'
  WHEN {_TRAINING_DEPTH_SQL} <= 60 THEN 'medium'
  WHEN {_TRAINING_DEPTH_SQL} > 60 THEN 'large' ELSE eff_stack END"""
_PRESCRIPTION_SCOPE_SQL = f"""CASE
  WHEN spot_category IN ('flop','turn','river','vsOpen','vsRaiseCall',
                         'vsSqueeze','vs3bet','vs4bet',
                         'vsCold3bet','vsCold4bet')
    OR spot_leaf LIKE '%flat_vsSqueeze%'
    OR gametype LIKE 'MTTGeneral_ICM%'
  THEN {_TRAINING_SCOPE_SQL} ELSE 'all' END"""



# ── shared upsert policy (the ONE enqueue; live_flow imports this) ────────────
_OPEN_DRILL_SQL = """
SELECT id, source_hands, n_sources, total_ev_loss_bb, depth_scope, status, spot_leaf
FROM drill_queue
WHERE spot_leaf = $1 AND depth_scope = $2
  AND kind = 'drill' AND status IN ('pending', 'prescribed')
ORDER BY (status = 'pending') DESC, last_added DESC LIMIT 1
"""

_MERGE_SQL = """
UPDATE drill_queue SET
  source_hands = $2::jsonb,
  n_sources = $3,
  total_ev_loss_bb = COALESCE(total_ev_loss_bb, 0) + $4,
  gtow_settings_hash = CASE
    WHEN $5::text IS NOT NULL AND drill_url IS DISTINCT FROM $5::text
      THEN NULL ELSE gtow_settings_hash END,
  gtow_drill_synced_at = CASE
    WHEN $5::text IS NOT NULL AND drill_url IS DISTINCT FROM $5::text
      THEN NULL ELSE gtow_drill_synced_at END,
  gtow_training_started_at = CASE
    WHEN $5::text IS NOT NULL AND drill_url IS DISTINCT FROM $5::text
      THEN NULL ELSE gtow_training_started_at END,
  gtow_baseline_totals = CASE
    WHEN $5::text IS NOT NULL AND drill_url IS DISTINCT FROM $5::text
      THEN NULL ELSE gtow_baseline_totals END,
  drill_url = COALESCE($5::text, drill_url),
  label = COALESCE($6, label),
  bias_key = CASE WHEN $7 THEN $8 ELSE bias_key END,
  bias_direction = CASE WHEN $7 THEN $9 ELSE bias_direction END,
  bias_n = CASE WHEN $7 THEN $10 ELSE bias_n END,
  bias_ev_loss_bb = CASE WHEN $7 THEN $11 ELSE bias_ev_loss_bb END,
  bias_share = CASE WHEN $7 THEN $12 ELSE bias_share END,
  last_added = NOW()
WHERE id = $1
"""

_INSERT_SQL = """
INSERT INTO drill_queue (spot_leaf, spot_category, label, drill_url,
                         review_anchor_url, review_anchor_street, source_hands,
                         n_sources, total_ev_loss_bb, kind, added_by, source,
                         ref_hand_id, bias_direction, bias_n, bias_ev_loss_bb,
                         bias_share, bias_key, depth_scope)
VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, $13,
        $14, $15, $16, $17, $18, $19)
"""

_REFRESH_BIAS_SQL = """
UPDATE drill_queue SET label=$2, bias_key=$3, bias_direction=$4, bias_n=$5,
  bias_ev_loss_bb=$6, bias_share=$7, last_added=NOW()
WHERE id=$1
"""


async def _reclassify_open_drill(conn, row: dict, scope: str) -> None:
    """Move legacy training identity without dropping colliding evidence."""
    entries = json_list(row["source_hands"])
    collision = await conn.fetchrow(
        "SELECT id, source_hands FROM drill_queue WHERE id<>$1 "
        "AND spot_leaf=$2 AND depth_scope=$3 AND kind='drill' "
        "AND status='pending' ORDER BY id LIMIT 1",
        row["id"], row["spot_leaf"], scope)
    retiring = [row["id"]] if collision else []
    target_id = collision["id"] if collision else row["id"]
    if collision:
        entries = dedupe_entries(json_list(collision["source_hands"]) + entries)
        combined_scope = await queue_training_scope_from_sources(conn, entries)
        if combined_scope != scope:
            # Two stale identities can swap bands. Keep their complete
            # evidence in an all-depth parent instead of recursive moves.
            scope = "all"
            all_row = await conn.fetchrow(
                "SELECT id, source_hands FROM drill_queue WHERE id<>ALL($1::bigint[]) "
                "AND spot_leaf=$2 AND depth_scope='all' AND kind='drill' "
                "AND status='pending' ORDER BY id LIMIT 1",
                [row["id"], collision["id"]], row["spot_leaf"])
            if all_row:
                entries = dedupe_entries(json_list(all_row["source_hands"]) + entries)
                retiring.append(collision["id"])
                target_id = all_row["id"]
    url = await queue_drill_url_from_sources(conn, entries, depths=depths_for_scope(scope))
    if not url:
        raise QueueGranularityError("Cannot reclassify a legacy drill without a faithful URL")
    async with conn.transaction():
        for retired_id in retiring:
            await conn.execute(
                "UPDATE drill_queue SET status='cleared', cleared_at=NOW(), "
                "clear_reason='scope_dedupe' WHERE id=$1", retired_id)
        await conn.execute(
            "UPDATE drill_queue SET depth_scope=$2, drill_url=$3, source_hands=$4::jsonb, "
            "n_sources=$5, total_ev_loss_bb=$6, gtow_settings_hash=NULL, "
            "gtow_drill_synced_at=NULL, gtow_training_started_at=NULL, "
            "gtow_baseline_totals=NULL WHERE id=$1", target_id, scope, url,
            json.dumps(entries), len(entries),
            sum(float(entry.get("ev_loss_bb") or 0) for entry in entries))


async def enqueue_one(conn, it: dict) -> str:
    """Idempotent upsert of one queue item. Returns 'merged' | 'inserted' |
    'noop'. Drill items merge into an OPEN row of the same leaf (dedupe-aware);
    review items always insert (the scan guards ref_hand_id uniqueness)."""
    kind = it.get("kind", "drill")
    if kind == "drill":
        from spot_naming import drill_depth_scope
        it = {**it, "label": compact_spot_name(it),
              "depth_scope": drill_depth_scope(it)}
    incoming = dedupe_entries(list(it.get("source_hands") or []))
    if kind == "drill" and incoming:
        pairs = await resolve_sources(conn, incoming)
        incoming = [entry for entry, _ in pairs]
        decisions = [decision for _, decision in pairs if decision]
        if len(decisions) != len(incoming):
            raise QueueGranularityError(
                f"resolved {len(decisions)}/{len(incoming)} queue source decisions")
        actual_scope = training_scope(decisions)
        numeric_sources = all(any(dec.get(key) is not None for key in
            ("solver_depth_bb", "played_depth_bb", "preflop_depth_bb", "effective_bb"))
            or (dec.get("_hand") or {}).get("effective_bb") is not None for dec in decisions)
        if numeric_sources and it["depth_scope"] != "all" and actual_scope != it["depth_scope"]:
            it = {**it, "depth_scope": actual_scope, "drill_url": None}
            it["label"] = compact_spot_name(it)
        validate_queue_sources(it, decisions)
    refresh_bias = "action_bias" in it
    bias = it.get("action_bias") or {}
    if kind == "drill":
        open_row = await conn.fetchrow(
            _OPEN_DRILL_SQL, it["spot_leaf"], it["depth_scope"])
        if open_row and open_row.get("depth_scope") not in (None, "all"):
            actual = await queue_training_scope_from_sources(
                conn, json_list(open_row["source_hands"]))
            if actual != open_row["depth_scope"]:
                await _reclassify_open_drill(conn, dict(open_row), actual)
                open_row = await conn.fetchrow(
                    _OPEN_DRILL_SQL, it["spot_leaf"], it["depth_scope"])
        if open_row:
            existing = json_list(open_row["source_hands"])
            fresh, add_ev = diff_new_entries(existing, incoming)
            if not fresh:
                if refresh_bias:
                    await conn.execute(
                        _REFRESH_BIAS_SQL, open_row["id"], it.get("label"),
                        it.get("bias_key"), bias.get("direction"), bias.get("n"),
                        bias.get("ev_loss_bb"), bias.get("share"))
                return "noop"
            merged = existing + fresh
        else:
            merged = incoming
        url = await queue_drill_url_from_sources(
            conn, merged, depths=depths_for_scope(it["depth_scope"]))
        if url:
            it["drill_url"] = url
        if open_row:
            await conn.execute(
                _MERGE_SQL, open_row["id"], json.dumps(merged),
                (open_row["n_sources"] or 0) + len(fresh), add_ev,
                it.get("drill_url"), it.get("label"), refresh_bias,
                it.get("bias_key"), bias.get("direction"), bias.get("n"),
                bias.get("ev_loss_bb"), bias.get("share"))
            return "merged"
    await conn.execute(
        _INSERT_SQL, it.get("spot_leaf"), it.get("spot_category"), it.get("label"),
        it.get("drill_url"), it.get("review_anchor_url"),
        it.get("review_anchor_street"), json.dumps(incoming), len(incoming),
        it.get("total_ev_loss_bb"), kind, it.get("added_by", "auto"),
        it.get("source", "online"), it.get("ref_hand_id"),
        bias.get("direction"), bias.get("n"), bias.get("ev_loss_bb"),
        bias.get("share"), it.get("bias_key"), it.get("depth_scope", "all"))
    return "inserted"


async def enqueue(conn, items: list[dict]) -> dict:
    """Upsert every item; returns a small {merged,inserted,noop} tally."""
    tally = {"merged": 0, "inserted": 0, "noop": 0}
    for it in items:
        tally[await enqueue_one(conn, it)] += 1
    return tally


_LIVE_EVIDENCE_SQL = f"""
SELECT count(*)::int n,
       COALESCE(sum(ev_loss_bb), 0)::float total_ev,
       COALESCE(max(ev_loss_bb), 0)::float max_ev
FROM ledger_decisions
WHERE spot_leaf = $1 AND source = 'live' AND played_at >= $2
  AND ev_loss_bb >= $4 AND NOT excluded AND NOT discarded
  AND NOT limp_origin AND confidence >= 0.8
  AND ($3 = 'all' OR ({_TRAINING_SCOPE_SQL}) = $3)
"""


def live_promotion_decision(open_exists: bool, evidence_n: int,
                            total_ev: float, max_ev: float) -> str:
    """Return ``merge`` | ``insert`` | ``watchlist`` for live evidence.

    Counts are only a confidence gate. Once admitted, scheduling remains
    EV-weighted. Callers scope evidence to the rolling window or, for a
    cleared drill, to decisions played after its most recent clear.
    """
    if open_exists:
        return "merge"
    if float(max_ev or 0.0) >= LIVE_QUEUE_SEVERE_BB:
        return "insert"
    if (int(evidence_n or 0) >= LIVE_QUEUE_PATTERN_MIN_N
            and float(total_ev or 0.0) >= LIVE_QUEUE_PATTERN_MIN_TOTAL_BB):
        return "insert"
    return "watchlist"


async def enqueue_live_candidates(conn, items: list[dict]) -> dict:
    """Promote honest live candidates into the durable queue.

    Items that fail the promotion gate are annotated as ``watchlist`` and stay
    in the live-session JSON/ledger, but no ``drill_queue`` row is written.
    This is intentionally separate from :func:`enqueue`: online scan thresholds
    and explicit/manual inserts already have their own admission decisions.
    """
    from spot_naming import drill_depth_scope

    tally = {"merged": 0, "inserted": 0, "noop": 0, "watchlist": 0}
    window_start = datetime.now(timezone.utc) - timedelta(
        days=LIVE_QUEUE_WINDOW_DAYS)
    for item in items:
        item["depth_scope"] = drill_depth_scope(item)
        leaf, scope = item["spot_leaf"], item["depth_scope"]
        open_exists = bool(await conn.fetchval(
            _OPEN_EXISTS_SQL, leaf, scope))
        if open_exists:
            route = "merge"
        else:
            cleared_at = await conn.fetchval(_CLEARED_SQL, leaf, scope)
            since = window_start
            if cleared_at is not None:
                if cleared_at.tzinfo is None:
                    cleared_at = cleared_at.replace(tzinfo=timezone.utc)
                since = max(since, cleared_at)
            evidence = await conn.fetchrow(
                _LIVE_EVIDENCE_SQL, leaf, since, scope, LOSSY_MIN_BB)
            route = live_promotion_decision(
                False, evidence["n"], evidence["total_ev"], evidence["max_ev"])

        if route == "watchlist":
            item["promotion"] = route
            item["promoted"] = False
            item["queue_id"] = None
            tally[route] += 1
            continue

        outcome = await enqueue_one(conn, item)
        item["promotion"] = outcome
        item["promoted"] = True
        tally[outcome] += 1
    return tally


async def remove_source_hand(conn, hand_id: str) -> None:
    """Strip a hand's contributions from every open drill queue row.

    For pending/prescribed rows whose ``source_hands`` includes ``hand_id``,
    drop those source entries, recompute EV/n, and clear empty auto/live drill
    rows as resend fallout.
    """
    rows = await conn.fetch(
        "SELECT id, source_hands, added_by, kind, drill_url, depth_scope "
        "FROM drill_queue "
        "WHERE status IN ('pending','prescribed') "
        "AND source_hands::text LIKE '%' || $1 || '%'", hand_id)
    for r in rows:
        srcs = json_list(r["source_hands"])
        kept = [s for s in srcs if s.get("hand_id") != hand_id]
        if len(kept) == len(srcs):
            continue
        if (not kept and r["kind"] == "drill"
                and r["added_by"] in ("auto", "live")):
            await conn.execute(
                "UPDATE drill_queue SET status='cleared', cleared_at=NOW(), "
                "clear_reason='resend', source_hands='[]'::jsonb, "
                "total_ev_loss_bb=0, n_sources=0, drill_url=NULL, "
                "gtow_drill_id=NULL, gtow_drill_name=NULL, "
                "gtow_settings_hash=NULL, gtow_drill_synced_at=NULL, "
                "gtow_training_started_at=NULL, gtow_baseline_totals=NULL "
                "WHERE id=$1", r["id"])
            continue
        total = round(sum(float(s.get("ev_loss_bb") or 0) for s in kept), 4)
        old_url = r.get("drill_url") if hasattr(r, "get") else r["drill_url"]
        try:
            rebuilt_url = await queue_drill_url_from_sources(
                conn, kept, depths=depths_for_scope(r["depth_scope"]))
        except Exception as exc:
            log.warning("queue source URL rebuild failed for row %s: %s",
                        r["id"], exc, exc_info=True)
            rebuilt_url = None
        if rebuilt_url is None:
            await conn.execute(
                "UPDATE drill_queue SET source_hands=$2::jsonb, "
                "total_ev_loss_bb=$3, n_sources=$4 WHERE id=$1",
                r["id"], json.dumps(kept), total, len(kept))
        elif rebuilt_url == old_url:
            await conn.execute(
                "UPDATE drill_queue SET source_hands=$2::jsonb, "
                "total_ev_loss_bb=$3, n_sources=$4, drill_url=$5 WHERE id=$1",
                r["id"], json.dumps(kept), total, len(kept), rebuilt_url)
        else:
            from spot_naming import drill_depth_scope
            rebuilt_scope = drill_depth_scope({"drill_url": rebuilt_url})
            await conn.execute(
                "UPDATE drill_queue SET source_hands=$2::jsonb, "
                "total_ev_loss_bb=$3, n_sources=$4, drill_url=$5, "
                "depth_scope=$6, "
                "gtow_settings_hash=NULL, gtow_drill_synced_at=NULL, "
                "gtow_training_started_at=NULL, gtow_baseline_totals=NULL "
                "WHERE id=$1",
                r["id"], json.dumps(kept), total, len(kept), rebuilt_url,
                rebuilt_scope)


# ── online scan ──────────────────────────────────────────────────────────────
_DRILL_SCAN_SQL = f"""
SELECT spot_leaf, spot_category,
       {_PRESCRIPTION_SCOPE_SQL} prescription_scope,
       count(*) n, sum(ev_loss_bb) total_ev,
       mode() WITHIN GROUP (ORDER BY spot_parent)  spot_parent,
       mode() WITHIN GROUP (ORDER BY hero_cat)    hero_cat,
       mode() WITHIN GROUP (ORDER BY villain_cat) villain_cat,
       mode() WITHIN GROUP (ORDER BY ip_oop)      ip_oop,
       mode() WITHIN GROUP (ORDER BY position)    hero_pos,
       jsonb_agg(jsonb_build_object(
           'hand_id', gtow_hand_id, 'street', street,
           'decision_idx', decision_idx, 'ev_loss_bb', ev_loss_bb,
           'taken_code', taken_code, 'best_code', best_code,
           'eff_stack', eff_stack,
           'solver_depth_bb', solver_depth_bb, 'played_depth_bb', played_depth_bb,
           'src', source) ORDER BY played_at) source_hands,
       array_agg(played_at ORDER BY played_at) played_ats,
       array_agg({_TRAINING_SCOPE_SQL} ORDER BY played_at) source_scopes
FROM ledger_decisions
WHERE {_HONEST} AND played_at >= $1 AND ev_loss_bb >= $2
GROUP BY spot_leaf, spot_category, {_PRESCRIPTION_SCOPE_SQL}
HAVING count(*) >= $3 AND sum(ev_loss_bb) >= $4
ORDER BY sum(ev_loss_bb) DESC
"""


_REVIEW_SCAN_SQL = f"""
WITH losses AS (
  SELECT DISTINCT ON (gtow_hand_id)
         gtow_hand_id ref_hand_id, spot_leaf, spot_category, position, played_at,
         street worst_street, decision_idx worst_idx, ev_loss_bb max_ev,
         sum(ev_loss_bb) OVER hand total_ev,
         jsonb_agg(jsonb_build_object(
             'hand_id', gtow_hand_id, 'street', street, 'decision_idx', decision_idx,
             'ev_loss_bb', ev_loss_bb, 'src', source)) OVER hand source_hands
  FROM ledger_decisions
  WHERE {_HONEST} AND played_at >= $1 AND ev_loss_bb >= $2
  WINDOW hand AS (PARTITION BY gtow_hand_id ORDER BY ev_loss_bb DESC, street, decision_idx
                  ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
  ORDER BY gtow_hand_id, ev_loss_bb DESC, street, decision_idx
)
SELECT l.*, h.hero_hand, h.raw_path, coalesce(h.position, l.position) hero_pos, h.preflop_depth_bb
FROM losses l JOIN ledger_hands h ON h.gtow_hand_id=l.ref_hand_id AND h.source='online'
WHERE NOT EXISTS (SELECT 1 FROM drill_queue WHERE kind='review' AND ref_hand_id=l.ref_hand_id)
ORDER BY total_ev DESC
"""

_HAND_DECISIONS_SQL = """
SELECT gtow_hand_id, street, decision_idx, taken_freq, spot_category, spot_leaf, hero_cat,
       villain_cat, ip_oop, position, ev_loss_bb, approx_flags, played_depth_bb, solver_depth_bb
FROM ledger_decisions
WHERE gtow_hand_id=ANY($1::text[]) AND NOT excluded AND NOT discarded AND confidence >= 0.8
"""

_CLEARED_SQL = ("SELECT max(cleared_at) c FROM drill_queue "
                "WHERE spot_leaf = $1 AND depth_scope = $2 "
                "AND kind = 'drill' AND status = 'cleared'")
_OPEN_EXISTS_SQL = ("SELECT count(*) FROM drill_queue WHERE spot_leaf = $1 "
                    "AND depth_scope = $2 AND kind = 'drill' "
                    "AND status IN ('pending', 'prescribed')")


async def _build_drill_items(conn, since) -> list[dict]:
    rows = await conn.fetch(_DRILL_SCAN_SQL, since, LOSSY_MIN_BB,
                            QUEUE_DRILL_MIN_N, QUEUE_DRILL_MIN_TOTAL_BB)
    items: list[dict] = []
    for r in rows:
        leaf = r["spot_leaf"]
        row = dict(r)
        prescription_scope = row.get("prescription_scope") or "all"
        if prescription_scope == "all":
            bands = [dict(b) for b in await conn.fetch(
                lb.band_sql(since), leaf, since)]
            restrict, depths = lb.choose_depths(bands)
        else:
            restrict = prescription_scope
            depths = depths_for_scope(prescription_scope)
        entries = json_list(row["source_hands"])
        played_ats = list(r["played_ats"])
        if restrict:
            scoped = source_entries_for_depth_scope(entries, restrict)
            scoped_total = sum(float(entry.get("ev_loss_bb") or 0.0)
                               for entry in scoped)
            if (len(scoped) >= QUEUE_DRILL_MIN_N
                    and scoped_total >= QUEUE_DRILL_MIN_TOTAL_BB):
                entries = scoped
                played_ats = [played for played, scope in zip(
                    r["played_ats"], r["source_scopes"]) if scope == restrict]
            else:
                restrict = None
                from gtow_trainer_url import MTT_DEPTHS
                depths = list(MTT_DEPTHS)
        bias_key = row.get("spot_parent") or leaf
        if row.get("spot_parent"):
            bias_rows = await conn.fetch(
                lb.action_bias_sql("parent", since), bias_key, since)
            action_bias = dominant_action_bias(bias_rows)
        else:
            action_bias = dominant_action_bias(entries)
        url = await queue_drill_url_from_sources(conn, entries, depths=depths)
        from spot_naming import drill_depth_scope
        depth_scope = drill_depth_scope({"drill_url": url})
        open_exists = bool(await conn.fetchval(
            _OPEN_EXISTS_SQL, leaf, depth_scope))
        cleared_at = await conn.fetchval(_CLEARED_SQL, leaf, depth_scope)
        route = reopen_decision(open_exists, cleared_at, played_ats)
        if route == "skip":
            continue
        items.append({
            "kind": "drill", "added_by": "auto", "source": "online",
            "spot_leaf": leaf, "spot_category": row["spot_category"],
            "label": compact_spot_name(row), "drill_url": url,
            "depth_scope": depth_scope,
            "action_bias": action_bias, "bias_key": bias_key,
            "source_hands": entries,
            "total_ev_loss_bb": round(sum(
                float(entry.get("ev_loss_bb") or 0.0) for entry in entries), 4),
        })
    return items


async def _review_rows(conn, sql, *args):
    rows = await conn.fetch(sql, *args)
    by_hand = {r["ref_hand_id"]: [] for r in rows}
    if by_hand:
        for dec in await conn.fetch(_HAND_DECISIONS_SQL, list(by_hand)):
            by_hand[dec["gtow_hand_id"]].append(dict(dec))
    for row in rows:
        yield dict(row), by_hand[row["ref_hand_id"]]


def _review_presentation(decisions, row, street, index, *, refresh=False):
    worst = next((d for d in decisions if d.get("street") == street
                  and int(d.get("decision_idx") or 0) == int(index or 0)), None)
    if refresh and not worst:
        return None
    worst = worst or {}
    context = {**row, **worst, "worst_street": street, "worst_idx": index,
               "max_ev": row.get("max_ev", worst.get("ev_loss_bb")),
               "hero_pos": row.get("hero_pos") or worst.get("position")}
    loss = _study_solution_link(context)
    if loss:
        context.update(line_frequency=loss.get("line_frequency"), rare_line=loss.get("rare_line"))
    anchor = low_frequency_anchor(decisions, street, index)
    anchor_url = None
    if anchor:
        anchor_url = _study_solution_url({
            **row, **anchor, "hero_pos": context["hero_pos"],
            "worst_street": anchor["street"], "worst_idx": anchor["decision_idx"],
        })
    context["review_anchor_street"] = anchor["street"] if anchor_url else None
    return {
        "label": review_label(context),
        "drill_url": loss["url"] if loss else (None if refresh else _review_fallback_url(context)),
        "review_anchor_url": anchor_url,
        "review_anchor_street": context["review_anchor_street"],
    }


async def _build_review_items(conn, since) -> list[dict]:
    items = []
    async for row, decisions in _review_rows(conn, _REVIEW_SCAN_SQL, since, QUEUE_REVIEW_MIN_BB):
        review = _review_presentation(decisions, row, row["worst_street"], row["worst_idx"])
        items.append({
            "kind": "review", "added_by": "auto", "source": "online",
            "ref_hand_id": row["ref_hand_id"], "spot_leaf": row["spot_leaf"],
            "spot_category": row["spot_category"],
            **review,
            "source_hands": json_list(row["source_hands"]),
            "total_ev_loss_bb": round(float(row["total_ev"]), 4),
        })
    return items


_REVIEW_REFRESH_SQL = """
SELECT q.id, q.label, q.drill_url, q.review_anchor_url,
       q.review_anchor_street, q.ref_hand_id, q.source_hands,
       h.raw_path, h.position hero_pos, h.hero_hand,
       h.preflop_depth_bb, h.played_at
FROM drill_queue q
JOIN ledger_hands h ON h.gtow_hand_id = q.ref_hand_id
WHERE q.kind = 'review'
  AND ($1::boolean OR q.status IN ('pending', 'prescribed'))
ORDER BY q.id
"""


async def refresh_review_links(conn, include_all: bool = False) -> dict:
    """Rebuild persisted review URLs, path hints, and normalized labels.

    Weekly scans refresh open rows so old approximate links cannot remain in
    the visible queue.  The maintenance CLI can include cleared history too.
    """
    tally = {"checked": 0, "updated": 0, "unresolved": 0}
    async for row, decisions in _review_rows(conn, _REVIEW_REFRESH_SQL, include_all):
        tally["checked"] += 1
        entries = json_list(row.get("source_hands"))
        worst = entries[0] if entries else {}
        review = _review_presentation(
            decisions, row, worst.get("street"), worst.get("decision_idx"), refresh=True)
        if not review or not review["drill_url"]:
            tally["unresolved"] += 1
            if not review:
                continue
            # A failed lookup must not remove an existing button.
            review["drill_url"] = row.get("drill_url")
        if any(row.get(key) != value for key, value in review.items()):
            await conn.execute(
                "UPDATE drill_queue SET drill_url=$2, review_anchor_url=$3, "
                "review_anchor_street=$4, label=$5 WHERE id=$1",
                row["id"], review["drill_url"], review["review_anchor_url"],
                review["review_anchor_street"], review["label"])
            tally["updated"] += 1
    return tally


async def refresh_trainer_links(conn, include_all: bool = False) -> dict:
    """Semantically rebuild persisted links from their ledger source decisions."""
    status = "" if include_all else "AND status IN ('pending', 'prescribed')"
    rows = await conn.fetch(
        f"SELECT id, spot_leaf, status, drill_url, source_hands, depth_scope "
        f"FROM drill_queue "
        f"WHERE kind='drill' "
        f"{status} ORDER BY id")
    tally = {"checked": len(rows), "updated": 0, "unresolved": 0}
    resolved = await resolve_queue_rows(conn, rows)
    for row, batch in zip(rows, resolved, strict=True):
        entries = json_list(row["source_hands"])
        normalized = [e for e, _ in batch]
        decisions = [d for _, d in batch if d]
        scope = "all" if row["depth_scope"] == "all" else training_scope(decisions)
        rebuilt = await scoped_drill_url(decisions, depths=depths_for_scope(scope))
        if not rebuilt:
            tally["unresolved"] += 1
            if normalized != entries:
                await conn.execute(
                    "UPDATE drill_queue SET source_hands=$2::jsonb, "
                    "n_sources=$3 WHERE id=$1",
                    row["id"], json.dumps(normalized), len(normalized))
                tally["updated"] += 1
            continue
        from spot_naming import drill_depth_scope
        rebuilt_scope = drill_depth_scope({"drill_url": rebuilt})
        if (rebuilt != row["drill_url"] or normalized != entries
                or rebuilt_scope != row["depth_scope"]):
            collision = None
            if row["status"] == "pending" and rebuilt_scope != row["depth_scope"]:
                collision = await conn.fetchrow(
                    "SELECT id, source_hands FROM drill_queue "
                    "WHERE id<>$1 AND spot_leaf=$2 AND depth_scope=$3 "
                    "AND kind='drill' AND status='pending' ORDER BY id LIMIT 1",
                    row["id"], row["spot_leaf"], rebuilt_scope)
            if collision:
                # A legacy/wide-depth row can normalize into a band that
                # already has a pending row.  Preserve all provenance on the
                # existing canonical row and retire the duplicate before its
                # depth update can violate idx_drill_queue_pending_leaf.
                merged = dedupe_entries(
                    json_list(collision["source_hands"]) + normalized)
                total = round(sum(
                    float(entry.get("ev_loss_bb") or 0.0) for entry in merged
                ), 4)
                async with conn.transaction():
                    await conn.execute(
                        "UPDATE drill_queue SET status='cleared', "
                        "cleared_at=NOW(), clear_reason='scope_dedupe' "
                        "WHERE id=$1 AND status='pending'",
                        row["id"])
                    await conn.execute(
                        "UPDATE drill_queue SET source_hands=$2::jsonb, "
                        "n_sources=$3, total_ev_loss_bb=$4, drill_url=$5, "
                        "gtow_settings_hash=NULL, gtow_drill_synced_at=NULL, "
                        "gtow_training_started_at=NULL, gtow_baseline_totals=NULL "
                        "WHERE id=$1",
                        collision["id"], json.dumps(merged), len(merged),
                        total, rebuilt)
                tally["updated"] += 1
                continue
            await conn.execute(
                "UPDATE drill_queue SET "
                "gtow_settings_hash=CASE WHEN drill_url IS DISTINCT FROM $2 THEN NULL "
                "ELSE gtow_settings_hash END, "
                "gtow_drill_synced_at=CASE WHEN drill_url IS DISTINCT FROM $2 THEN NULL "
                "ELSE gtow_drill_synced_at END, "
                "gtow_training_started_at=CASE WHEN drill_url IS DISTINCT FROM $2 "
                "THEN NULL ELSE gtow_training_started_at END, "
                "gtow_baseline_totals=CASE WHEN drill_url IS DISTINCT FROM $2 THEN NULL "
                "ELSE gtow_baseline_totals END, "
                "drill_url=$2, source_hands=$3::jsonb, depth_scope=$4 WHERE id=$1",
                row["id"], rebuilt, json.dumps(normalized), rebuilt_scope)
            tally["updated"] += 1
    return tally


async def backfill_live_preflop_pot_lines(conn) -> dict:
    """Persist real multiway preflop contributions into live parsed_json.

    Older rows only retained the HU-repaired solver line.  Rebuild the pot
    line from the raw live note so future queue URLs and GTOW Drill PATCHes
    remain correct even outside this process.
    """
    from live_shorthand import preflop_actions_for_pot_from_raw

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


async def scan_online(conn, window_days: int = QUEUE_SCAN_WINDOW_DAYS,
                      dry_run: bool = False) -> dict:
    """Scan the rolling online window; enqueue drill + review items (idempotent).

    Called by scorecard's weekly job BEFORE it drains the queue (§5.4), and by
    the CLI's first run (which IS the owner's "past two months" backfill)."""
    since = datetime.now(timezone.utc) - timedelta(days=window_days)
    refresh = {"checked": 0, "updated": 0, "unresolved": 0}
    trainer_refresh = {"checked": 0, "updated": 0}
    if not dry_run:
        refresh = await refresh_review_links(conn)
        trainer_refresh = await refresh_trainer_links(conn)
    drill_items = await _build_drill_items(conn, since)
    review_items = await _build_review_items(conn, since)
    tally = {"merged": 0, "inserted": 0, "noop": 0}
    if not dry_run:
        tally = await enqueue(conn, drill_items + review_items)
    return {"since": since, "drill": drill_items, "review": review_items,
            "tally": tally, "refresh": refresh,
            "trainer_refresh": trainer_refresh}


# ── CLI ──────────────────────────────────────────────────────────────────────
def _print_scan(res: dict, dry_run: bool) -> None:
    print(f"\n== online scan since {res['since'].astimezone(TPE):%Y-%m-%d} "
          f"({'DRY-RUN' if dry_run else 'committed'}) ==")
    print(f"drill candidates: {len(res['drill'])}")
    for it in res["drill"]:
        print(f"  🎯 {it['spot_leaf']}  n={len(it['source_hands'])} "
              f"total={it['total_ev_loss_bb']:.1f}bb  "
              f"{'url' if it['drill_url'] else 'NO-URL'}  — {it['label']}")
    print(f"review candidates: {len(res['review'])}")
    for it in res["review"]:
        print(f"  🔍 {it['ref_hand_id']}  total={it['total_ev_loss_bb']:.1f}bb  "
              f"— {it['label']}")
    if not dry_run:
        print(f"enqueue tally: {res['tally']}")
        print(f"review-link refresh: {res['refresh']}")
        print(f"trainer-link refresh: {res['trainer_refresh']}")


async def _run(args):
    import asyncpg
    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
    try:
        if args.refresh_review_links:
            print("review-link refresh:", await refresh_review_links(conn, args.all_statuses))
        elif args.refresh_trainer_links:
            print("live pot-line backfill:", await backfill_live_preflop_pot_lines(conn))
            print("trainer-link refresh:", await refresh_trainer_links(conn, args.all_statuses))
        else:
            result = await scan_online(conn, window_days=args.window_days, dry_run=args.dry_run)
            _print_scan(result, args.dry_run)
    finally:
        await conn.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scan", action="store_true", help="scan the online window and enqueue")
    ap.add_argument("--refresh-review-links", action="store_true",
                    help="rebuild persisted review links from real Analyze actions")
    ap.add_argument("--refresh-trainer-links", action="store_true",
                    help="rebuild persisted Trainer links from source decisions")
    ap.add_argument("--all-statuses", action="store_true",
                    help="with either refresh command, include cleared rows")
    ap.add_argument("--window-days", type=int, default=QUEUE_SCAN_WINDOW_DAYS)
    ap.add_argument("--dry-run", action="store_true", help="print candidates, no DB writes")
    a = ap.parse_args()
    if not (a.scan or a.refresh_review_links or a.refresh_trainer_links):
        print("usage: queue_feed.py --scan [--window-days 60] [--dry-run] | "
              "--refresh-review-links [--all-statuses] | "
              "--refresh-trainer-links [--all-statuses]")
        raise SystemExit(1)
    asyncio.run(_run(a))


if __name__ == "__main__":
    main()
