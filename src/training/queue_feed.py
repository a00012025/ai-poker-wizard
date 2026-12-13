"""Scan online leaks, promote live evidence, and merge practice-queue entries.

Drills accumulate evidence for one action line and stack band. Reviews group
costly decisions from one hand. See --help for scan and refresh commands.
"""
from __future__ import annotations

import json
import logging
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from src.training.trainer_url import SHORT_MAX, MEDIUM_MAX
from src.training.queue_sources import (
    backfill_live_preflop_pot_lines as backfill_live_preflop_pot_lines,
    resolve_queue_rows, training_scope,
    json_list,
    dedupe_entries,
    depths_for_scope,
    reopen_decision,
    source_entries_for_depth_scope,
)
from src.gtow.reconstruct import load_archived_detail
from src.training.queue_solver import (
    _decision_effective_depth, queue_drill_url_from_sources,
    scoped_drill_url,
)
from src.ledger import spot_leaderboard as lb
from src.ledger.action_bias import LOSSY_MIN_BB, dominant_action_bias
from src.hands.card_display import cards_to_emoji
from src.ledger.spot_leaderboard import analyze_table_url
from src.ledger.spot_naming import compact_spot_name, drill_depth_scope
from src.training.queue_store import (
    _OPEN_DRILL_SQL as _OPEN_DRILL_SQL, QueueBatch, enqueue, enqueue_one,
    move_drill, pending_collision, replace_sources, reset_if_changed,
)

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

_HONEST = f"{lb.eligible()} AND spot_leaf IS NOT NULL"
_APPROX_KEYS = ("sizing_snap", "missing_solver_depth", "analyzer_approximation")


_STREET_ORDER = {"preflop": 0, "flop": 1, "turn": 2, "river": 3}


def _decision_order(row):
    return _STREET_ORDER.get(row.get("street"), 9), int(row.get("decision_idx") or 0)


def low_frequency_anchor(decisions: list[dict], worst_street: str,
                         worst_idx: int) -> dict | None:
    """Earliest low-frequency choice before the worst decision. Does not affect EV ranking."""
    worst_key = (_STREET_ORDER.get(worst_street, 9), int(worst_idx or 0))
    eligible = (d for d in decisions if d.get("taken_freq") is not None
                and float(d["taken_freq"]) <= LOW_FREQUENCY_BRANCH and _decision_order(d) < worst_key)
    return min(eligible, key=_decision_order, default=None)


def _spot_fields(row):
    return {key: row.get(key) for key in
            ("spot_category", "spot_leaf", "hero_cat", "villain_cat", "ip_oop")}


def review_label(row: dict) -> str:
    """Identify the exact hand in Study and flag approximations on its worst decision."""
    from src.ledger.spot_naming import spot_desc_zh
    played = row.get("played_at")
    md = played.astimezone(TPE).strftime("%-m/%-d") if played else "?"
    desc = spot_desc_zh(dict(_spot_fields(row), hero_pos=row.get("hero_pos"), street=row.get("spot_category")))
    hand = cards_to_emoji(row.get("hero_hand"))
    ev = float(row.get("max_ev") or 0.0)
    street = row.get("review_anchor_street")
    anchor_title = street.title() if street in _STREET_ORDER else None
    hint = (f"（{anchor_title} 走了低頻分支，建議從 {anchor_title} 開始看）"
            if anchor_title else "")
    line_freq = row.get("line_frequency")
    rare_hint = (f" ⚠GTO 低頻路線 {float(line_freq) * 100:.3g}%"
                 if row.get("rare_line") and line_freq is not None else "")
    warn = " ⚠近似" if any(f in _APPROX_KEYS for f in json_list(row.get("approx_flags"))) else ""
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
        from src.gtow.review_link import build_hand_solution_link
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
    """Use stable hand/street/index keys. Row IDs change on re-ingest."""
    from src.ledger.spot_naming import spot_desc_zh
    rows = []
    for d in sorted(decisions, key=_decision_order):
        ev = float(d.get("ev_loss_bb") or 0.0)
        desc = spot_desc_zh(dict(_spot_fields(d), hero_pos=d.get("position"), street=d.get("spot_category")))
        prefix = f"➕ {d.get('street')} "
        suffix = f"｜損失 {ev:.1f}bb" if ev > 0 else ""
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
_TRAINING_SCOPE_SQL = f"""CASE WHEN {_TRAINING_DEPTH_SQL} <= {SHORT_MAX} THEN 'short'
  WHEN {_TRAINING_DEPTH_SQL} <= {MEDIUM_MAX} THEN 'medium'
  WHEN {_TRAINING_DEPTH_SQL} > {MEDIUM_MAX} THEN 'large' ELSE eff_stack END"""
_PRESCRIPTION_SCOPE_SQL = f"""CASE
  WHEN spot_category IN ('flop','turn','river','vsOpen','vsRaiseCall',
                         'vsSqueeze','vs3bet','vs4bet',
                         'vsCold3bet','vsCold4bet')
    OR spot_leaf LIKE '%flat_vsSqueeze%'
    OR gametype LIKE 'MTTGeneral_ICM%'
  THEN {_TRAINING_SCOPE_SQL} ELSE 'all' END"""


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
    """Keep watchlist items in the session report without persisting a queue row."""

    tally = {"merged": 0, "inserted": 0, "noop": 0, "watchlist": 0}
    window_start = datetime.now(timezone.utc) - timedelta(
        days=LIVE_QUEUE_WINDOW_DAYS)
    batch = QueueBatch(scoped_drill_url)
    for item in items:
        item["depth_scope"] = drill_depth_scope(item)
        leaf, scope = item["spot_leaf"], item["depth_scope"]
        route = "merge"
        if not await conn.fetchval(_OPEN_EXISTS_SQL, leaf, scope):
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
            item["queue_id"] = None
        else:
            route = await enqueue_one(conn, item, batch=batch)
        item.update(promotion=route, promoted=route != "watchlist")
        tally[route] += 1
    return tally


async def remove_source_hand(conn, hand_id: str) -> None:
    """Resends remove prior evidence and clear auto or live drills that become empty."""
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
        try:
            rebuilt_url = await queue_drill_url_from_sources(
                conn, kept, depths=depths_for_scope(r["depth_scope"]))
        except Exception as exc:
            log.warning("queue source URL rebuild failed for row %s: %s",
                        r["id"], exc, exc_info=True)
            rebuilt_url = None
        await replace_sources(conn, r, kept, rebuilt_url)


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


async def _build_drill_items(conn, since, *, batch=None) -> list[dict]:
    rows = await conn.fetch(_DRILL_SCAN_SQL, since, LOSSY_MIN_BB,
                            QUEUE_DRILL_MIN_N, QUEUE_DRILL_MIN_TOTAL_BB)
    if not rows:
        return []
    leaves = {r["spot_leaf"] for r in rows}
    bands = await lb.grouped_evidence(conn, lb.band_sql(since),
                                     (r["spot_leaf"] for r in rows if (r["prescription_scope"] or "all") == "all"), since)
    biases = await lb.grouped_evidence(conn, lb.action_bias_sql(since, family=True),
                                      (r["spot_parent"] for r in rows), since)
    states = await conn.fetch("""
        SELECT spot_leaf, depth_scope, bool_or(status IN ('pending', 'prescribed')) is_open,
               max(cleared_at) FILTER (WHERE status='cleared') cleared
        FROM drill_queue WHERE kind='drill' AND spot_leaf=ANY($1::text[])
        GROUP BY spot_leaf, depth_scope
    """, list(leaves))
    current = {(s["spot_leaf"], s["depth_scope"]): (s["is_open"], s["cleared"]) for s in states}
    candidates = []
    for row in rows:
        leaf = row["spot_leaf"]
        restrict = row.get("prescription_scope") or "all"
        if restrict == "all":
            restrict, depths = lb.choose_depths(bands[leaf])
        else:
            depths = depths_for_scope(restrict)
        entries = json_list(row["source_hands"])
        played_ats = list(row["played_ats"])
        if restrict:
            scoped = source_entries_for_depth_scope(entries, restrict)
            scoped_total = sum(float(entry.get("ev_loss_bb") or 0.0)
                               for entry in scoped)
            if (len(scoped) >= QUEUE_DRILL_MIN_N
                    and scoped_total >= QUEUE_DRILL_MIN_TOTAL_BB):
                entries = scoped
                played_ats = [played for played, scope in zip(
                    row["played_ats"], row["source_scopes"]) if scope == restrict]
            else:
                depths = depths_for_scope("all")
        bias_key = row.get("spot_parent") or leaf
        action_bias = dominant_action_bias(biases[bias_key] if row.get("spot_parent") else entries)
        candidates.append({
            "kind": "drill", "added_by": "auto", "source": "online",
            "spot_leaf": leaf, "spot_category": row["spot_category"],
            "label": compact_spot_name(row), "depths": depths, "played_ats": played_ats,
            "action_bias": action_bias, "bias_key": bias_key,
            "source_hands": entries,
            "total_ev_loss_bb": round(sum(
                float(entry.get("ev_loss_bb") or 0.0) for entry in entries), 4),
        })

    items = []
    batch = batch or QueueBatch(scoped_drill_url)
    batches = await resolve_queue_rows(conn, candidates, hands=batch.hands)
    for item, pairs in zip(candidates, batches, strict=True):
        decisions = [d for _, d in pairs if d]
        item["drill_url"] = await batch.url(decisions, item.pop("depths"))
        scope = item["depth_scope"] = drill_depth_scope(item)
        state = current.get((item["spot_leaf"], scope), (False, None))
        if reopen_decision(*state, item.pop("played_ats")) != "skip":
            items.append(item)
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
    """Refresh open reviews in weekly scans and optionally cleared history from the CLI."""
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


async def refresh_trainer_links(conn, include_all: bool = False, *, batch=None) -> dict:
    """Semantically rebuild persisted links from their ledger source decisions."""
    status = "" if include_all else "AND status IN ('pending', 'prescribed')"
    rows = await conn.fetch(
        f"SELECT id, spot_leaf, status, drill_url, source_hands, depth_scope "
        f"FROM drill_queue "
        f"WHERE kind='drill' "
        f"{status} ORDER BY id")
    tally = {"checked": len(rows), "updated": 0, "unresolved": 0}
    batch = batch or QueueBatch(scoped_drill_url)
    resolved = await resolve_queue_rows(conn, rows, hands=batch.hands)
    for row, pairs in zip(rows, resolved, strict=True):
        entries = json_list(row["source_hands"])
        normalized = [e for e, _ in pairs]
        decisions = [d for _, d in pairs if d]
        scope = "all" if row["depth_scope"] == "all" else training_scope(decisions)
        rebuilt = await batch.url(decisions, depths_for_scope(scope))
        if not rebuilt:
            tally["unresolved"] += 1
            if normalized != entries:
                await conn.execute(
                    "UPDATE drill_queue SET source_hands=$2::jsonb, "
                    "n_sources=$3 WHERE id=$1",
                    row["id"], json.dumps(normalized), len(normalized))
                tally["updated"] += 1
            continue
        rebuilt_scope = drill_depth_scope({"drill_url": rebuilt})
        if rebuilt == row["drill_url"] and normalized == entries and rebuilt_scope == row["depth_scope"]:
            continue
        collision = None
        if row["status"] == "pending" and rebuilt_scope != row["depth_scope"]:
            collision = await pending_collision(conn, row, rebuilt_scope)
        if collision:
            merged = dedupe_entries(json_list(collision["source_hands"]) + normalized)
            await move_drill(conn, collision["id"], merged, rebuilt, rebuilt_scope,
                             [row["id"]], pending_only=True)
        else:
            await conn.execute(
                "UPDATE drill_queue SET "
                f"{reset_if_changed('drill_url IS DISTINCT FROM $2')}, "
                "drill_url=$2, source_hands=$3::jsonb, depth_scope=$4 WHERE id=$1",
                row["id"], rebuilt, json.dumps(normalized), rebuilt_scope)
        tally["updated"] += 1
    return tally


async def scan_online(conn, window_days: int = QUEUE_SCAN_WINDOW_DAYS,
                      dry_run: bool = False) -> dict:
    """Scan and enqueue the rolling online window before weekly scheduling."""
    since = datetime.now(timezone.utc) - timedelta(days=window_days)
    refresh = {"checked": 0, "updated": 0, "unresolved": 0}
    trainer_refresh = {"checked": 0, "updated": 0}
    batch = QueueBatch(scoped_drill_url)
    if not dry_run:
        refresh = await refresh_review_links(conn)
        trainer_refresh = await refresh_trainer_links(conn, batch=batch)
    drill_items = await _build_drill_items(conn, since, batch=batch)
    review_items = await _build_review_items(conn, since)
    tally = {"merged": 0, "inserted": 0, "noop": 0}
    if not dry_run:
        tally = await enqueue(conn, drill_items + review_items, batch=batch)
    return {"since": since, "drill": drill_items, "review": review_items,
            "tally": tally, "refresh": refresh,
            "trainer_refresh": trainer_refresh}
