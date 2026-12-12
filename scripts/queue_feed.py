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
    json_list,
    dedupe_entries,
    depths_for_scope,
    diff_new_entries,
    reopen_decision,
    scope_for_depths,
    source_entries_for_depth_scope,
    training_scope_for_decision,
    validate_queue_sources,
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


def _decision_effective_depth(row: dict) -> float | None:
    """Depth to use when replaying/navigating a specific ledger decision.

    ``ledger_hands.preflop_depth_bb`` is the hero/list-row stack for audit.  The
    solver tree for a decision is bounded by the opponent that can contest hero
    (effectively ``min(hero stack, max remaining opponent stack)`` preflop, and
    GTOW records that as ``ledger_decisions.solver_depth_bb``).  Study/custom
    links must use the decision depth, falling back to the played/list depth only
    when the game point did not expose one.
    """
    for key in ("solver_depth_bb", "played_depth_bb", "preflop_depth_bb"):
        value = row.get(key)
        try:
            depth = float(value)
        except (TypeError, ValueError):
            continue
        if depth > 0:
            return depth
    return None


def _review_fallback_url(row: dict) -> str | None:
    played = row.get("played_at")
    if not played:
        return None
    day = played.astimezone(TPE).strftime("%Y-%m-%d")
    return analyze_table_url(day, day)


def load_archived_detail(raw_path):
    """Read Analyzer JSON from an absolute or repository-relative archive."""
    import gzip

    if not raw_path:
        return None
    path = ROOT / raw_path
    opener = gzip.open if path.suffix == ".gz" else open
    try:
        with opener(path, "rb") as stream:
            return json.load(stream)
    except FileNotFoundError:
        return None


def _study_solution_link(row: dict) -> dict | None:
    """Validated Study URL plus frequency context for the incoming line."""
    raw_path = row.get("raw_path")
    hero_pos = row.get("hero_pos")
    street = row.get("worst_street")
    idx = row.get("worst_idx")
    if not (raw_path and hero_pos and street and idx is not None):
        return None
    try:
        from gtow_solution_url import build_hand_solution_link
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


_QUEUE_DECISION_SQL = """
SELECT d.id, d.gtow_hand_id, d.street, d.decision_idx, d.spot_category,
       d.spot_leaf, d.hero_cat, d.villain_cat, d.ip_oop, d.position,
       d.pot_type, d.eff_stack, d.ev_loss_bb, d.taken_code, d.best_code, d.gametype,
       d.played_depth_bb, d.solver_depth_bb,
       h.source hand_source, h.raw_path, h.raw_text, h.parsed_json,
       h.position hand_position, h.hero_hand, h.preflop_depth_bb
FROM ledger_decisions d
JOIN ledger_hands h ON h.gtow_hand_id=d.gtow_hand_id
WHERE d.gtow_hand_id=$1 AND d.street=$2 AND d.decision_idx=$3
"""

_QUEUE_DECISIONS_BY_STREET_SQL = _QUEUE_DECISION_SQL.replace(
    " AND d.decision_idx=$3", " ORDER BY d.decision_idx")

_EXACT_SOURCE_CATEGORIES = {
    "flop", "turn", "river", "vsCold3bet", "vsCold4bet",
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


def _load_source_hand(dec: dict, detail_loader=None) -> dict:
    """Reconstruct the parsed-hand shape required by the custom URL builder."""
    source = dec.get("hand_source")
    if source == "live":
        parsed = dec.get("parsed_json")
        if isinstance(parsed, str):
            parsed = json.loads(parsed)
        if not isinstance(parsed, dict):
            raise ValueError("live ledger hand has no parsed_json")
        parsed = dict(parsed)
        if not parsed.get("preflop_actions_for_pot") and dec.get("raw_text"):
            from live_shorthand import preflop_actions_for_pot_from_raw
            pot_line = preflop_actions_for_pot_from_raw(dec["raw_text"], parsed)
            if pot_line:
                parsed["preflop_actions_for_pot"] = pot_line
        if dec.get("street") != "preflop" and parsed.get("_multiway_projection"):
            from live_flow import training_hand_for_postflop
            parsed = training_hand_for_postflop(parsed)
        return parsed

    raw_path = dec.get("raw_path")
    depth = _decision_effective_depth(dec)
    hero_pos = dec.get("hand_position") or dec.get("position")
    if depth is None or not hero_pos:
        raise ValueError("online ledger hand is missing archive/depth/position")
    from gtow_solution_url import _parsed_hand_from_analyze
    detail = load_archived_detail(raw_path)
    if detail is None:
        if detail_loader is None:
            from gtow_analyze_api import hand_detail
            detail_loader = hand_detail
        detail = detail_loader(dec.get("gtow_hand_id"))
        if not detail:
            raise ValueError("online ledger hand detail is unavailable")
    return _parsed_hand_from_analyze(
        detail, hero_pos, float(depth), dec.get("gametype") or "MTTGeneral")


def _is_flat_vs_squeeze(dec: dict) -> bool:
    return "flat_vsSqueeze" in str(dec.get("spot_leaf") or "")


def _exact_pot_type(dec: dict) -> str:
    category = dec.get("spot_category")
    if _is_flat_vs_squeeze(dec) or category == "vsSqueeze":
        return "squeezed"
    if category == "vsCold3bet":  # legacy rows only; new taxonomy emits vs3bet
        return "3bet"
    if category == "vsCold4bet":
        return "4bet"
    return dec.get("pot_type") or ""


def _decision_is_icm(dec: dict) -> bool:
    parsed = dec.get("parsed_json")
    if isinstance(parsed, str):
        try:
            parsed = json.loads(parsed)
        except (TypeError, ValueError):
            parsed = None
    return (
        isinstance(parsed, dict) and parsed.get("tournament_type") == "icm"
    ) or str(dec.get("gametype") or "").startswith("MTTGeneral_ICM")


def decision_requires_exact_scope(dec: dict) -> bool:
    """Whether one representative source URL forces a stack-band identity."""
    return (dec.get("spot_category") in _EXACT_SOURCE_CATEGORIES
            or _is_flat_vs_squeeze(dec)
            or _decision_is_icm(dec))


def _decision_target(dec, depths, load_hand, *, resolver=None, solution_loader=None):
    """Build a standard or exact Trainer target and its verified preflop nodes."""
    if not decision_requires_exact_scope(dec):
        from gtow_trainer_url import drill_url_for_spot
        url = drill_url_for_spot(
            dec.get("spot_category"), hero_pos=dec.get("position"), hero_cat=dec.get("hero_cat"),
            villain_cat=dec.get("villain_cat"), ip_oop=dec.get("ip_oop"), pot_type=dec.get("pot_type"),
            depths=depths if depths is not None else depths_for_scope(training_scope_for_decision(dec)),
        )
        return url, []

    try:
        from gtow_custom_url import build_custom_spot_url

        hand = load_hand(dec)
        idx = int(dec.get("decision_idx") or 0)
        street = dec.get("street") or "preflop"
        options = {"opponent_role": "opener"} if dec.get("spot_category") == "vsRaiseCall" else {}
        nodes = []
        if resolver is not None and dec.get("street") == "preflop":
            # Parent templates spanning the two tree families use the deep tree.
            if depths and min(depths) <= 25 < max(depths):
                hand = {**hand, "effective_bb": max(depths)}
            nodes, options["depths"] = exact_preflop_nodes(
                hand, idx, depths, resolver=resolver, solution_loader=solution_loader)
            if not nodes:
                return None, []
        return build_custom_spot_url(hand, street, idx, _exact_pot_type(dec), **options), nodes
    except Exception as exc:
        log.warning("queue Trainer exact URL failed (%s %s[%s]): %s",
                    dec.get("gtow_hand_id"), dec.get("street"), dec.get("decision_idx"), exc)
        return None, []


def queue_drill_url_for_decision(dec: dict, depths: list[int] | None = None) -> str | None:
    """Leaderboard preview without the queue's solver-based hand narrowing."""
    url, _ = _decision_target(dec, depths, _load_source_hand)
    return url


def _user_detail_loader(user_id: int, refresh_token: str | None):
    """Authenticated Analyze detail loader for a Telegram worker thread."""
    import requests
    from gto_credentials import get_user_credentials
    from gtow_analyze_api import hand_detail

    def load(hand_id: str):
        credentials = get_user_credentials(
            user_id, fallback_refresh=refresh_token)

        def request(method, url, **kwargs):
            headers = {
                "authorization": f"Bearer {credentials.access_token}",
                "origin": "https://app.gtowizard.com",
                "content-type": "application/json",
            }
            if credentials.client_id:
                headers["gwclientid"] = credentials.client_id
            return requests.request(
                method, url, headers=headers, timeout=30, **kwargs)

        return hand_detail(hand_id, request_fn=request)
    return load


def exact_preflop_nodes(
    hand: dict, decision_idx: int, depths: list[int] | None,
    *, resolver, solution_loader,
) -> tuple[list[tuple[dict, str]], list[int] | None]:
    """Keep only solver-supported depths for one exact preflop action line."""
    from gtow_custom_url import trainer_source_hand
    hand = trainer_source_hand(hand)
    resolved = resolver(hand, "preflop", decision_idx)
    multi_depth = resolved.get("gametype") in ("MTTGeneral", "MTTMRonlyGeneral") and bool(depths)
    candidates = list(depths) if multi_depth else [resolved["depth"]]
    nodes = []
    valid_depths = []
    for candidate in candidates:
        value = float(candidate)
        solver_depth = value + 0.125 if value.is_integer() else candidate
        solution = solution_loader(
            gametype=resolved.get("gametype") or "MTTGeneral",
            depth=solver_depth,
            stacks=resolved.get("stacks") or "",
            preflop_actions=resolved.get("preflop_actions") or "",
        )
        if solution:
            nodes.append((solution, resolved["hero_pos"]))
            if multi_depth:
                valid_depths.append(int(value))
    return nodes, valid_depths if multi_depth else None


def resolve_training_node(hand: dict, decision_idx: int, trainer_url: str, resolver):
    """Resolve source actions again when the training solution differs."""
    from urllib.parse import parse_qs, urlsplit
    from gtow_trainer_url import split_trainer_url
    resolved = resolver(hand, "preflop", decision_idx)
    source_depth = float(resolved["depth"])
    children = split_trainer_url(trainer_url)
    selected = None
    for child in children:
        params = parse_qs(urlsplit(child).query)
        depths = [float(d) for d in params.get("depth_list", params.get("depth", []))[0].split(",")]
        if len(children) == 1 or any((d < 26) == (source_depth < 26) for d in depths):
            selected = params.get("gametype", [resolved.get("gametype")])[0]
            break
    if selected and selected != resolved.get("gametype"):
        return resolver({**hand, "gametype": selected}, "preflop", decision_idx)
    return resolved


def queue_drill_url_for_decisions(
    decisions: list[dict],
    depths: list[int] | None = None,
    *,
    hand_loader=None,
    resolver=None,
    solution_loader=None,
    next_actions_loader=None,
    solver_user_id: int | None = None,
    solver_refresh_token: str | None = None,
) -> str | None:
    """Build one source-faithful URL and narrow preflop hands dynamically."""
    if not decisions:
        return None
    hand_loader = hand_loader or _load_source_hand
    if resolver is None:
        from gtow_action_resolver import resolve_actions_for_deviation
        resolver = resolve_actions_for_deviation
    if solution_loader is None:
        from gto_api import get_spot_solution
        solution_loader = get_spot_solution

    token_bound = False
    detail_loader = None
    if solver_user_id is not None:
        try:
            from gto_api import set_user_token
            from gto_credentials import get_user_credentials
            credentials = get_user_credentials(
                solver_user_id, fallback_refresh=solver_refresh_token)
            set_user_token(
                credentials.access_token, credentials.client_id, solver_user_id)
            token_bound = True
            detail_loader = _user_detail_loader(
                solver_user_id, solver_refresh_token)
        except Exception as exc:
            log.warning("queue solver credentials unavailable: %s", exc)
            return None

    hands: dict[tuple[str, str, int], dict] = {}

    def load_hand(dec: dict) -> dict:
        key = (str(dec.get("gtow_hand_id")), str(dec.get("street")),
               int(dec.get("decision_idx") or 0))
        if key not in hands:
            hands[key] = hand_loader(dec, detail_loader=detail_loader)
        return hands[key]

    try:
        for base_decision in reversed(decisions):
            base_url, base_nodes = _decision_target(
                base_decision, depths, load_hand, resolver=resolver, solution_loader=solution_loader)
            if base_url:
                break
        else:
            return None

        # Exact targets retain only the verified source action line.
        preflop = [base_decision] if base_nodes else [
            dec for dec in decisions if dec.get("street") == "preflop"
        ]
        if not preflop:
            return base_url

        from urllib.parse import parse_qs, urlsplit
        from drill_shortcut_ranges import apply_shortcut_hand_groups, SUPPORTED_SHORTCUTS
        from gtow_trainer_url import split_trainer_url, with_trainer_hand_groups
        params = parse_qs(urlsplit(base_url).query)
        if (params.get("fh_start_spot") == ["preflop"]
                and params.get("fh_actions", [""])[0] in SUPPORTED_SHORTCUTS):
            required = [dec.get("hero_hand") or load_hand(dec).get("hero_hand") or ""
                        for dec in preflop]
            groups = set()
            for child in split_trainer_url(base_url):
                restricted = apply_shortcut_hand_groups(
                    child, solution_loader=solution_loader,
                    next_actions_loader=next_actions_loader, required_hands=required)
                groups.update(parse_qs(urlsplit(restricted).query)["fh_groups"][0].split(","))
            return with_trainer_hand_groups(base_url, sorted(groups))

        nodes = list(base_nodes)
        required_hands = [
            base_decision.get("hero_hand")
            or load_hand(base_decision).get("hero_hand") or ""
        ] if base_nodes else []
        seen_params = set()
        for dec in ([] if base_nodes else preflop):
            hand = load_hand(dec)
            resolved = resolve_training_node(
                hand, int(dec.get("decision_idx") or 0), base_url, resolver)
            params = {
                "gametype": resolved.get("gametype") or "MTTGeneral",
                "depth": resolved["depth"],
                "stacks": resolved.get("stacks") or "",
                "preflop_actions": resolved.get("preflop_actions") or "",
            }
            key = json.dumps(params, sort_keys=True, default=str)
            if key not in seen_params:
                solution = solution_loader(**params)
                if not solution:
                    return None
                nodes.append((solution, resolved["hero_pos"]))
                seen_params.add(key)
            required_hands.append(dec.get("hero_hand") or hand.get("hero_hand") or "")

        from drill_hand_selector import select_preflop_hand_groups
        groups = select_preflop_hand_groups(nodes, required_hands=required_hands)
        return with_trainer_hand_groups(base_url, groups) if groups else None
    except Exception as exc:
        log.warning("queue dynamic hand range unavailable: %s", exc)
        return None
    finally:
        if token_bound:
            from gto_api import clear_user_token
            clear_user_token()


async def _source_decisions(conn, entries: list[dict]) -> list[dict]:
    out = []
    for entry in entries:
        if not (entry.get("hand_id") and entry.get("street")):
            continue
        if entry.get("decision_idx") is not None:
            row = await conn.fetchrow(
                _QUEUE_DECISION_SQL, entry["hand_id"], entry["street"],
                int(entry["decision_idx"]))
        else:
            # Rows created before the unified queue migration omitted the
            # decision index.  Repair them by matching the stored EV on the
            # same hand/street (or the sole decision on that street).
            candidates = [dict(r) for r in await conn.fetch(
                _QUEUE_DECISIONS_BY_STREET_SQL, entry["hand_id"], entry["street"])]
            if len(candidates) == 1:
                row = candidates[0]
            elif candidates and entry.get("ev_loss_bb") is not None:
                target = float(entry["ev_loss_bb"])
                row = min(candidates, key=lambda d: abs(
                    float(d.get("ev_loss_bb") or 0.0) - target))
                if abs(float(row.get("ev_loss_bb") or 0.0) - target) > 0.001:
                    row = None
            else:
                row = None
        if row:
            out.append(dict(row))
    return out


async def queue_training_scope_from_sources(conn, entries: list[dict]) -> str:
    """Runtime practice scope; mixed source bands stay together as all-depth."""
    decisions = await _source_decisions(conn, entries)
    scopes = {training_scope_for_decision(dec) for dec in decisions}
    return next(iter(scopes)) if len(scopes) == 1 else "all"


async def normalize_source_entries(conn, entries: list[dict]) -> list[dict]:
    """Backfill queue-source identity and action facts from the ledger."""
    normalized = []
    for entry in entries:
        fixed = dict(entry)
        if (fixed.get("decision_idx") is None or fixed.get("taken_code") is None
                or fixed.get("best_code") is None):
            matches = await _source_decisions(conn, [fixed])
            if matches:
                fixed["decision_idx"] = int(matches[0]["decision_idx"])
                fixed.setdefault("src", matches[0].get("hand_source") or "online")
                fixed["taken_code"] = matches[0].get("taken_code")
                fixed["best_code"] = matches[0].get("best_code")
                for key in ("solver_depth_bb", "played_depth_bb", "preflop_depth_bb"):
                    if matches[0].get(key) is not None:
                        fixed[key] = matches[0][key]
        normalized.append(fixed)
    return normalized


async def _drill_sources(conn, entries):
    decisions = await _source_decisions(conn, entries)
    leaves = {decision.get("spot_leaf") for decision in decisions}
    if len(leaves) > 1:
        raise QueueGranularityError(
            f"cannot build one drill from source spot_leaf values {sorted(leaves, key=str)!r}")
    return decisions


async def queue_drill_url_from_sources(conn, entries: list[dict],
                                       depths: list[int] | None = None,
                                       *, solver_user_id: int | None = None,
                                       solver_refresh_token: str | None = None) -> str | None:
    """Use the newest source decision that can produce a faithful URL.

    ``source_hands`` is persisted chronologically.  New evidence should own
    the representative depth and bet sizes; older hands are fallback only
    when the latest source cannot be reconstructed exactly.
    """
    decisions = await _drill_sources(conn, entries)
    if decisions:
        declared_scope = scope_for_depths(depths)
        if declared_scope not in {None, "all"}:
            source_scopes = {training_scope_for_decision(decision) for decision in decisions}
            if source_scopes != {declared_scope}:
                raise QueueGranularityError(
                    f"{declared_scope} drill has source scopes "
                    f"{sorted(str(scope) for scope in source_scopes)!r}")
        if depths is None and len({training_scope_for_decision(decision) for decision in decisions}) > 1:
            raise QueueGranularityError(
                "multi-source drill must declare an explicit all-depth or stack-band scope")
    # Source loading plus solver queries are blocking.  One worker call also
    # lets Telegram bind its per-user credentials inside the same thread.
    return await asyncio.to_thread(
        queue_drill_url_for_decisions, decisions, depths,
        solver_user_id=solver_user_id,
        solver_refresh_token=solver_refresh_token)


async def queue_drill_urls_from_sources(conn, entries: list[dict],
                                        depths: list[int] | None = None,
                                        *, solver_user_id: int | None = None,
                                        solver_refresh_token: str | None = None) -> list[str]:
    """Resolve runtime child drills without changing the parent queue identity."""
    from gtow_trainer_url import MTT_DEPTHS, split_trainer_url
    decisions = await _drill_sources(conn, entries)
    if not decisions:
        return []
    selected = list(depths or MTT_DEPTHS)
    preflop = all(dec.get("street") == "preflop" for dec in decisions)
    groups = ([g for g in ([d for d in selected if d <= 25],
                           [d for d in selected if d > 25]) if g]
              if preflop else [None])
    def build():
        urls = []
        for group in groups:
            def loader(dec, **kwargs):
                hand = _load_source_hand(dec, **kwargs)
                if group and dec.get("street") == "preflop" and decision_requires_exact_scope(dec):
                    hand = {**hand, "effective_bb": group[len(group) // 2]}
                return hand
            url = queue_drill_url_for_decisions(
                decisions, group, hand_loader=loader,
                solver_user_id=solver_user_id,
                solver_refresh_token=solver_refresh_token)
            if not url:
                raise QueueGranularityError(
                    f"Cannot build a faithful drill for depths {group}")
            urls.extend(split_trainer_url(url))
        return list(dict.fromkeys(urls))
    return await asyncio.to_thread(build)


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
        incoming = await normalize_source_entries(conn, incoming)
        decisions = await _source_decisions(conn, incoming)
        if len(decisions) != len(incoming):
            raise QueueGranularityError(
                f"resolved {len(decisions)}/{len(incoming)} queue source decisions")
        scopes = {training_scope_for_decision(dec) for dec in decisions}
        actual_scope = next(iter(scopes)) if len(scopes) == 1 else "all"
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
def _drill_scan_sql(win_col: str = "$1") -> str:
    return f"""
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
WHERE {_HONEST} AND played_at >= {win_col} AND ev_loss_bb >= $2
GROUP BY spot_leaf, spot_category, {_PRESCRIPTION_SCOPE_SQL}
HAVING count(*) >= $3 AND sum(ev_loss_bb) >= $4
ORDER BY sum(ev_loss_bb) DESC
"""


_REVIEW_SCAN_SQL = f"""
SELECT gtow_hand_id ref_hand_id,
       sum(ev_loss_bb) total_ev,
       (array_agg(spot_leaf     ORDER BY ev_loss_bb DESC))[1] spot_leaf,
       (array_agg(spot_category ORDER BY ev_loss_bb DESC))[1] spot_category,
       (array_agg(hero_cat      ORDER BY ev_loss_bb DESC))[1] hero_cat,
       (array_agg(villain_cat   ORDER BY ev_loss_bb DESC))[1] villain_cat,
       (array_agg(ip_oop        ORDER BY ev_loss_bb DESC))[1] ip_oop,
       (array_agg(position      ORDER BY ev_loss_bb DESC))[1] hero_pos,
       (array_agg(ev_loss_bb       ORDER BY ev_loss_bb DESC))[1] max_ev,
       (array_agg(approx_flags     ORDER BY ev_loss_bb DESC))[1] approx_flags,
       (array_agg(played_depth_bb  ORDER BY ev_loss_bb DESC))[1] played_depth_bb,
       (array_agg(solver_depth_bb  ORDER BY ev_loss_bb DESC))[1] solver_depth_bb,
       (array_agg(played_at        ORDER BY ev_loss_bb DESC))[1] played_at,
       (array_agg(street           ORDER BY ev_loss_bb DESC))[1] worst_street,
       (array_agg(decision_idx  ORDER BY ev_loss_bb DESC))[1] worst_idx,
       jsonb_agg(jsonb_build_object(
           'hand_id', gtow_hand_id, 'street', street,
           'decision_idx', decision_idx, 'ev_loss_bb', ev_loss_bb,
           'src', source) ORDER BY ev_loss_bb DESC) source_hands
FROM ledger_decisions
WHERE {_HONEST} AND played_at >= $1 AND ev_loss_bb >= $2
GROUP BY gtow_hand_id
ORDER BY sum(ev_loss_bb) DESC
"""

# per-hand meta for the Study link + combo (kept off the grouped scan to avoid a
# ledger_hands JOIN — both tables carry a `source` column, which would make the
# honesty predicate ambiguous).
_HAND_META_SQL = ("SELECT hero_hand, raw_path, position, preflop_depth_bb FROM ledger_hands "
                  "WHERE gtow_hand_id = $1")
_HAND_DECISIONS_SQL = """
SELECT street, decision_idx, taken_freq, spot_category, spot_leaf, hero_cat,
       villain_cat, ip_oop, position, ev_loss_bb, approx_flags,
       played_depth_bb, solver_depth_bb
FROM ledger_decisions
WHERE gtow_hand_id=$1 AND NOT excluded AND NOT discarded
  AND confidence >= 0.8
ORDER BY CASE street WHEN 'preflop' THEN 0 WHEN 'flop' THEN 1
         WHEN 'turn' THEN 2 WHEN 'river' THEN 3 ELSE 9 END, decision_idx
"""

_CLEARED_SQL = ("SELECT max(cleared_at) c FROM drill_queue "
                "WHERE spot_leaf = $1 AND depth_scope = $2 "
                "AND kind = 'drill' AND status = 'cleared'")
_OPEN_EXISTS_SQL = ("SELECT count(*) FROM drill_queue WHERE spot_leaf = $1 "
                    "AND depth_scope = $2 AND kind = 'drill' "
                    "AND status IN ('pending', 'prescribed')")
_REVIEW_EXISTS_SQL = ("SELECT count(*) FROM drill_queue "
                      "WHERE ref_hand_id = $1 AND kind = 'review'")


async def _build_drill_items(conn, since) -> list[dict]:
    rows = await conn.fetch(_drill_scan_sql(), since, LOSSY_MIN_BB,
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


async def _review_presentation(conn, row, street, index, *, refresh=False):
    """Build the same decision label and Study links for scans and refreshes."""
    decisions = [dict(d) for d in await conn.fetch(_HAND_DECISIONS_SQL, row["ref_hand_id"])]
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
    rows = await conn.fetch(_REVIEW_SCAN_SQL, since, QUEUE_REVIEW_MIN_BB)
    items: list[dict] = []
    for r in rows:
        if await conn.fetchval(_REVIEW_EXISTS_SQL, r["ref_hand_id"]):
            continue                       # 復盤過就是過了 (any status blocks)
        row = dict(r)
        meta = await conn.fetchrow(_HAND_META_SQL, r["ref_hand_id"])
        if meta:
            row["hero_hand"] = meta["hero_hand"]
            row["raw_path"] = meta["raw_path"]
            row["hero_pos"] = meta["position"] or row.get("hero_pos")
            row["preflop_depth_bb"] = meta["preflop_depth_bb"]
        review = await _review_presentation(conn, row, row["worst_street"], row["worst_idx"])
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
    rows = await conn.fetch(_REVIEW_REFRESH_SQL, include_all)
    tally = {"checked": len(rows), "updated": 0, "unresolved": 0}
    for raw in rows:
        row = dict(raw)
        entries = json_list(row.get("source_hands"))
        worst = entries[0] if entries else {}
        review = await _review_presentation(
            conn, row, worst.get("street"), worst.get("decision_idx"), refresh=True)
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
    for row in rows:
        entries = json_list(row["source_hands"])
        normalized = await normalize_source_entries(conn, entries)
        scope = row["depth_scope"]
        if scope != "all":
            scope = await queue_training_scope_from_sources(conn, normalized)
        rebuilt = await queue_drill_url_from_sources(
            conn, normalized, depths=depths_for_scope(scope))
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
