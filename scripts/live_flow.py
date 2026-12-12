#!/usr/bin/env python3
"""線下流 v1 (Live flow, North Star §5.1 stream 3).

Shorthand live-hand batches ("Eff 50bb u+1 open hero bb Qd7d call\n..." blocks)
→ OpenAI tokenization → hand_validator → per-decision solver grading
(hh_deviation_check.check_hand, grader=own_pipeline) → spot taxonomy →
ledger (source='live') + drill_queue for deviated action lines.

Honesty (§5.2): live grading defaults to chipEV when tournament phase is
unknown. Explicit ICM headers use the nearest built-in ICM preflop config;
postflop remains chipEV because GTOW ICM modes are preflop-only. Every
decision carries approximation flags; ungraded nodes are excluded, never guessed.
Hand ids are content-hashed (live:{date}:{hash}) so re-imports are idempotent.

CLI:
  python scripts/live_flow.py --file hands.txt [--date 2026-07-10]
                              [--json-out out.json] [--dry-run]
"""
from __future__ import annotations

import argparse
import asyncio
import copy
import hashlib
import json
import logging
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")
sys.path.insert(0, str(ROOT))

from position_constants import POSITION_ORDERS
from solver_tree_policy import (
    SINGLE_SIZE_GAMETYPE, UnsupportedSolutionSize, match_single_stacks, resolve_mtt_tree,
    select_hand_size,
)
from card_display import cards_to_emoji
from live_parser import parse_block
from live_shorthand import split_batch
from action_bias import LOSSY_MIN_BB
from live_report import (
    PER_PAGE, _display_taken_label, _failure_help, _repair_explanation, severity,
)
from queue_feed import enqueue_live_candidates, remove_source_hand

log = logging.getLogger(__name__)

LIVE_HAND_COLS = [
    "gtow_hand_id", "played_at", "site", "position", "hero_hand", "boards",
    "pot_type", "total_players", "preflop_depth_bb", "total_ev_loss_bb",
    "source", "raw_text", "parsed_json", "intent_tag",
]
LIVE_DEC_COLS = [
    "gtow_hand_id", "street", "decision_idx", "source", "grader",
    "depth_band", "position", "pot_type", "facing",
    "taken_code", "best_code", "ev_loss_bb", "taken_freq",
    "strategy_context",
    "gametype", "confidence", "approx_flags", "excluded", "played_at",
    # taxonomy columns (same set backfill_spots maintains for online rows)
    "spot_category", "spot_leaf", "spot_keys", "hero_cat", "villain_cat",
    "ip_oop", "flop_seq", "turn_seq", "eff_stack", "board_suit",
    "discarded", "limp_origin",
]


def find_ghost(hand: dict) -> str | None:
    """A seat the preflop string leaves live who never acts postflop, while the
    pot plays out heads-up — the parse mis-seated someone (e.g. the 3bet
    continuation call put on a cold-caller). Returns the ghost position."""
    from spot_taxonomy import _preflop_seat_tokens
    npl = hand.get("players_at_table") or 8
    order = POSITION_ORDERS.get(npl)
    streets = hand.get("streets") or []
    tokens = [t for t in (hand.get("preflop_actions") or "").split("-") if t]
    if not order or not streets or len(tokens) < npl:
        return None
    actors = {a.get("position") for st in streets for a in (st.get("actions") or [])}
    if len(actors) != 2:
        return None
    last: dict[str, str] = {}
    for p, c in _preflop_seat_tokens(tokens, npl):
        if c:
            last[p] = c
    live_final = {p for p, c in last.items() if c != "F"}
    ghosts = live_final - actors
    return next(iter(sorted(ghosts)), None)


def hero_folded_postflop(hand: dict) -> bool:
    """Whether the recorded hand intentionally ends at Hero's postflop fold.

    Live notes are Hero-decision centric. Once Hero folds, opponents' remaining
    calls/folds are irrelevant to grading and are commonly omitted.
    """
    hero = hand.get("hero_position")
    hero_actions = [
        action.get("action") or ""
        for street in hand.get("streets") or []
        for action in street.get("actions") or []
        if action.get("position") == hero
    ]
    return bool(hero_actions and hero_actions[-1] == "F")


# ── grading (reuse the HH deviation engine; grader=own_pipeline) ─────────────
def _annotate_real_pot_fractions(hand: dict) -> None:
    """Attach real multiway pot fractions before actors are projected away."""
    from hand_betting import _compute_preflop_pot

    players = int(hand.get("players_at_table") or 8)
    real_preflop = (
        hand.get("preflop_actions_for_pot")
        or hand.get("preflop_actions")
        or "")
    ante = 0.0 if str(hand.get("gametype") or "").startswith("Cash") else 0.125
    pot = _compute_preflop_pot(
        real_preflop, float(hand.get("effective_bb") or 0),
        num_players=players, ante_per_player=ante)

    for street in hand.get("streets") or []:
        outstanding = 0.0
        invested: dict[str, float] = {}
        for action in street.get("actions") or []:
            code = str(action.get("action") or "")
            pos = action.get("position") or ""
            previous = invested.get(pos, 0.0)
            if code in ("", "X", "F"):
                continue
            if code == "C":
                paid = max(0.0, outstanding - previous)
                pot += paid
                invested[pos] = outstanding
                continue
            try:
                target = float(
                    action.get("size")
                    or (code[2:] if code.startswith("AI") else code[1:]))
            except (TypeError, ValueError):
                continue
            call_needed = max(0.0, outstanding - previous)
            if action.get("pot_fraction") is None:
                if outstanding > 0:
                    raise_increment = max(0.0, target - outstanding)
                    denominator = pot + call_needed
                    if denominator > 0:
                        action["pot_fraction"] = raise_increment / denominator
                elif pot > 0:
                    action["pot_fraction"] = target / pot
            pot += max(0.0, target - previous)
            invested[pos] = target
            outstanding = max(outstanding, target)


def _multiway_hero_fold_aggressor(streets: list[dict], hero: str) -> str | None:
    """A hero fold identifies a villain only after a visible same-street bet."""
    for street in streets:
        aggressor: str | None = None
        for action in street.get("actions") or []:
            position = action.get("position")
            code = action.get("action")
            if code == "AI" or str(code or "").startswith("R"):
                aggressor = position
            if position == hero and code == "F":
                if aggressor and aggressor != hero:
                    return aggressor
                break
    return None


def project_multiway_postflop(
        hand: dict) -> tuple[dict | None, dict | None, str | None]:
    """Select one heads-up tree while retaining the real players' pot contributions."""
    streets = hand.get("streets") or []
    if not streets:
        return None, None, None

    from hand_multiway import (
        MULTIWAY_REAL_STRUCTURE_MARKER,
        _collapse_multiway_to_hu,
        _reaches_flop,
        _simplify_multiway,
    )
    from gto_api import nearest_depth
    from spot_categorizer import compute_pot_type_from_preflop

    preflop = hand.get("preflop_actions") or ""
    if len(_reaches_flop(preflop)) <= 2:
        return None, None, None
    if hand.get("_single_stack_note"):
        # The multiway projection chooses a new symmetric stack depth.
        return None, None, "multiway_unresolved"
    if compute_pot_type_from_preflop(
            preflop, int(hand.get("players_at_table") or 8)) in ("limp", "iso"):
        return None, None, "multiway_unresolved"

    hero = hand.get("hero_position")
    try:
        simplified, solver_depth, note, active = _simplify_multiway(
            hand, hero, SINGLE_SIZE_GAMETYPE if hand.get("solution_size") == "single"
            else hand.get("gametype") or "MTTGeneral",
            nearest_depth(float(hand.get("effective_bb") or 0)),
        )
    except Exception:
        log.warning("live multiway projection failed", exc_info=True)
        return None, None, "multiway_unresolved"
    structure_preserved = MULTIWAY_REAL_STRUCTURE_MARKER in (note or "")

    if not active or hero not in active or len(active) != 2:
        villain = _multiway_hero_fold_aggressor(streets, hero)
        fallback = (
            _collapse_multiway_to_hu(preflop, hero, villain)
            if villain else None
        )
        if not fallback or _reaches_flop(fallback) != {hero, villain}:
            return None, None, "multiway_unresolved"
        simplified = fallback
        solver_depth = nearest_depth(float(hand.get("effective_bb") or 0))
        active = {hero, villain}
        note = (
            f"⚠ 多人底池：{hero} 面對 {villain} 的下注棄牌，"
            f"以 {villain} vs {hero} HU 節點近似；"
            "其他仍存活玩家只保留已投入籌碼，不視為精確三人解"
        )
        structure_preserved = True

    projected = copy.deepcopy(hand)
    projected["preflop_actions_for_pot"] = (
        hand.get("preflop_actions_for_pot") or preflop)
    projected["preflop_actions"] = simplified
    # MTT depths are encoded as bb + .125. check_hand accepts real bb and
    # applies nearest_depth itself, so decode before handing the projection in.
    projected["effective_bb"] = (
        float(solver_depth) - 0.125
        if abs(float(solver_depth) % 1 - 0.125) < 1e-9
        else float(solver_depth)
    )
    _annotate_real_pot_fractions(projected)
    for street in projected["streets"]:
        street["actions"] = [
            action for action in (street.get("actions") or [])
            if action.get("position") in active
        ]

    order = POSITION_ORDERS.get(
        int(hand.get("players_at_table") or 8), POSITION_ORDERS[8])
    positions = sorted(active, key=lambda pos: order.index(pos))
    meta = {
        "positions": positions,
        "label": " vs ".join(positions),
        "solver_depth_bb": projected["effective_bb"],
        "note": note,
        "fidelity": (
            "structure_preserved" if structure_preserved
            else "structure_recast"),
    }
    return projected, meta, None


def training_hand_for_postflop(hand: dict) -> dict:
    """Use the graded heads-up line for both taxonomy and practice links."""
    projected = hand.get("_multiway_projected_hand")
    if isinstance(projected, dict):
        return projected
    if not hand.get("_multiway_projection"):
        return hand
    projected, _meta, reason = project_multiway_postflop(hand)
    if projected is None:
        raise ValueError(
            f"persisted multiway projection cannot be reconstructed: {reason}"
        )
    return projected


def _resolve_live_icm_params(hand: dict) -> dict | None:
    """Resolve an explicit live ICM header to one built-in preflop config."""
    if hand.get("tournament_type") != "icm":
        return None
    from icm_modes import find_icm_params

    players = int(hand.get("players_at_table") or 8)
    stacks = hand.get("player_stacks")
    if not stacks:
        stacks = [float(hand.get("effective_bb") or 20)] * players
    hero_idx = POSITION_ORDERS[players].index(hand["hero_position"])
    return find_icm_params(
        hero_index=hero_idx if hand.get("player_stacks") else None,
        player_stacks=stacks,
        pko=hand.get("pko", False),
        tournament_size=hand.get("tournament_size", 1000),
        players_remaining=hand.get("players_remaining"),
        players_remaining_percent=hand.get("players_remaining_percent"),
        phase=hand.get("phase"),
        players_at_table=players,
        # Match the decision node, not the recorded hero fold/result.
        preflop_actions="-".join(hand.get("preflop_actions", "").split("-")[:hero_idx]),
        average_stack_bb=hand.get("average_stack_bb"),
    )


def grade_hand(hand: dict) -> dict[tuple[str, int], dict]:
    """Run check_hand and index graded nodes by (street, per-street idx)."""
    from hh_deviation_check import check_hand
    h = copy.deepcopy(hand)
    h.setdefault("num_players", h.get("players_at_table", 8))
    _annotate_real_pot_fractions(h)
    icm_params = _resolve_live_icm_params(h)
    single_tree = match_single_stacks(h)
    if single_tree:
        hand["_single_stack_note"] = h["_single_stack_note"] = single_tree.note
    if icm_params:
        hand["_icm_params"] = copy.deepcopy(icm_params)
    else:
        hand.pop("_icm_params", None)

    # Ungraded placeholders keep later decision indices aligned with taxonomy.
    def _check(candidate: dict) -> list[dict]:
        if single_tree:
            return check_hand(candidate, single_tree=single_tree, emit_ungraded=True)
        if icm_params:
            return check_hand(
                candidate, icm_params=icm_params, emit_ungraded=True)
        return check_hand(candidate, emit_ungraded=True)

    projected, projection_meta, projection_failure = project_multiway_postflop(h)
    if projected is not None:
        # A heads-up projection changes the actual preflop action line.
        devs = [d for d in _check(dict(h, streets=[])) if d.get("street") == "preflop"]
        devs.extend(d for d in _check(projected) if d.get("street") != "preflop")
        hand["_multiway_projection"] = projection_meta
        hand["_multiway_projected_hand"] = projected
        hand.pop("_multiway_unresolved", None)
    else:
        devs = _check(h)
        if projection_failure:
            hand["_multiway_unresolved"] = True
            hand.pop("_multiway_projection", None)
            devs = [
                d if d.get("street") == "preflop" else
                {"street": d.get("street", "flop"), "ungraded": True,
                 "reason": "multiway_unresolved"}
                for d in devs
            ]
    out: dict[tuple[str, int], dict] = {}
    counters: dict[str, int] = {}
    for d in devs:
        s = d["street"]
        out[(s, counters.get(s, 0))] = d
        counters[s] = counters.get(s, 0) + 1
    return out


def _next_depth_up(effective_bb: float) -> float | None:
    """Next AVAILABLE_DEPTHS integer strictly above the base bracket, else None."""
    from solver_tree_policy import higher_mtt_depths, nearest_mtt_depth
    higher = higher_mtt_depths(nearest_mtt_depth(effective_bb))
    return float(higher[0]) if higher else None


def grade_hand_with_escalation(hand: dict) -> tuple[dict, set, dict]:
    """Grade at the hand's depth and try at most two higher solver depths.

    Returns ``(devmap, escalated_keys, escalation_state)``. The state records
    each attempted depth and per-node outcome so callers can distinguish a
    solved approximation from offrange, no_solution, and provider failure.
    """
    base = grade_hand(hand)
    pending = {k for k, d in base.items()
               if d.get("ungraded") and d.get("reason") in {"offrange", "no_solution"}
               and (hand.get("tournament_type") != "icm" or k[0] != "preflop")}
    state = {
        "attempted": False, "failed": False, "depth": None,
        "failed_keys": set(), "offrange_after_attempt_keys": set(),
        "no_solution_after_attempt_keys": set(),
        "attempted_depths_bb": [], "rescued_depths": {}, "retry_trace": {},
    }
    if not pending or hand.get("_single_stack_note"):
        return base, set(), state
    rescued: set = set()
    current_depth = float(hand.get("effective_bb") or 0)
    for _ in range(2):
        if not pending:
            break
        up = _next_depth_up(current_depth)
        if up is None:
            break
        state["attempted"] = True
        state["depth"] = int(up)
        state["attempted_depths_bb"].append(float(up))
        h2 = {**hand, "effective_bb": up}
        try:
            esc = grade_hand(h2)
        except Exception as exc:
            log.warning("live depth escalation failed at %sbb: %s", up, exc,
                        exc_info=True)
            state["failed"] = True
            state["failed_keys"] = set(pending)
            for key in pending:
                state["retry_trace"].setdefault(key, []).append(
                    {"depth_bb": float(up), "status": "failed"})
            break
        next_pending = set()
        for key in pending:
            retry = esc.get(key)
            if retry is not None and not retry.get("ungraded"):
                base[key] = retry
                rescued.add(key)
                state["rescued_depths"][key] = float(up)
                status = "solved"
            else:
                status = (retry or {}).get("reason", "missing")
                if status in {"offrange", "no_solution"}:
                    next_pending.add(key)
            state["retry_trace"].setdefault(key, []).append(
                {"depth_bb": float(up), "status": status})
        pending = next_pending
        current_depth = float(up)
    for key in pending:
        trace = state["retry_trace"].get(key) or []
        if trace and trace[-1]["status"] == "offrange":
            state["offrange_after_attempt_keys"].add(key)
        elif trace and trace[-1]["status"] == "no_solution":
            state["no_solution_after_attempt_keys"].add(key)
    return base, rescued, state


def _boards_str(hand: dict) -> str:
    return "".join(st.get("board") or st.get("cards") or st.get("card") or ""
                   for st in hand.get("streets") or [])


def _sizing_snap(taken_code: str, requested) -> bool:
    try:
        req = float(requested)
        snap = float(taken_code[1:])
        return req > 0 and abs(req - snap) / req > 0.25
    except (TypeError, ValueError, IndexError):
        return False


def _recorded_size(spot: dict, effective_bb: float | None = None) -> float | None:
    value = spot.get("hero_size")
    if value is None:
        code = spot.get("hero_action_raw") or ""
        if code.startswith("R"):
            value = code[1:]
        elif code.startswith("AI"):
            value = code[2:] or effective_bb
    try:
        return float(value) if value is not None else None
    except (TypeError, ValueError):
        return None


def build_hand_rows(hand: dict, hand_id: str, played_at: datetime,
                    raw_text: str, devmap: dict,
                    escalated_keys=frozenset(),
                    escalation_state: dict | None = None) -> tuple[dict, list[dict]]:
    """Assemble the ledger_hands row + ledger_decisions rows (graded + honest)."""
    from spot_categorizer import compute_pot_type_from_preflop
    from spot_taxonomy import walk_spots_from_parsed
    from gto_api import nearest_depth

    npl = hand.get("players_at_table") or 8
    depth = float(hand.get("effective_bb") or 0)
    dec_rows: list[dict] = []
    total_loss = 0.0
    pot_type = compute_pot_type_from_preflop(hand.get("preflop_actions") or "", npl)
    n_repairs = len(hand.get("_repairs") or [])
    parse_flags = list(hand.get("_parse_flags") or [])
    solver_assumptions = list(hand.get("_solver_assumptions") or [])
    if hand.get("_single_stack_note"):
        solver_assumptions.append("single_stack_approximation")
    parse_conf = (0.5 if parse_flags
                  else round(max(0.6, 1.0 - 0.1 * n_repairs), 2))
    escalation_state = escalation_state or {}
    escalation_depth = escalation_state.get("depth")
    rescued_depths = escalation_state.get("rescued_depths") or {}
    retry_traces = escalation_state.get("retry_trace") or {}
    escalation_failed_keys = escalation_state.get("failed_keys") or set()
    escalation_offrange_keys = escalation_state.get("offrange_after_attempt_keys") or set()
    escalation_no_solution_keys = escalation_state.get("no_solution_after_attempt_keys") or set()
    icm_params = hand.get("_icm_params") if hand.get("tournament_type") == "icm" else None
    icm_active = bool(icm_params and icm_params.get("gametype") not in
                      {"MTTGeneral", "MTTMRonlyGeneral"})

    training_hand = training_hand_for_postflop(hand)
    original_spots = list(walk_spots_from_parsed(hand))
    if training_hand is hand:
        spots = original_spots
    else:
        spots = [s for s in original_spots if s["street"] == "preflop"]
        spots.extend(
            s for s in walk_spots_from_parsed(training_hand)
            if s["street"] != "preflop"
        )

    for spot in spots:
        key = (spot["street"], spot["decision_idx"])
        rescue_depth = rescued_depths.get(key, escalation_depth)
        large_depth_gap = bool(
            key in escalated_keys and depth > 0 and rescue_depth
            and abs(float(rescue_depth) - depth) / depth > 0.25)
        dev = devmap.get(key)
        forced_unsolved_reason = None
        if icm_active and spot["street"] == "preflop":
            flags = ["icm_grading", "icm_stack_approximation"]
            if any(stack is None for stack in (hand.get("player_stacks") or [])):
                flags.append("icm_partial_stack_distribution")
        elif icm_active:
            flags = ["chipev_postflop_icm_preflop_only"]
        elif icm_params:
            flags = ["chipev_grading", "icm_unavailable_chipev"]
        else:
            flags = ["chipev_grading", "live_phase_unknown"]
        flags.extend(f"parse:{flag}" for flag in parse_flags)
        flags.extend(solver_assumptions)
        if key in escalated_keys:
            flags.append(f"depth_escalated:{int(rescue_depth or _next_depth_up(float(hand.get('effective_bb') or 0)) or 0)}")
            if large_depth_gap:
                flags.append("depth_escalation_large_gap")
        elif key in escalation_failed_keys:
            flags.append("depth_escalation_failed")
        elif key in escalation_offrange_keys:
            flags.append(f"depth_escalation_offrange:{int(escalation_depth or 0)}")
        elif key in escalation_no_solution_keys:
            flags.append(f"depth_escalation_no_solution:{int(escalation_depth or 0)}")
        excluded = bool(parse_flags or solver_assumptions) or large_depth_gap
        ev_loss = taken = best = taken_freq = None
        if abs(depth - nearest_depth(depth)) > 3.0:
            flags.append("depth_snap_gap")
        if spot["limp_origin"]:
            flags.append("limp_origin")
        # 3+ 人非 limp 翻後底池被以 HU 方式評分 — 這正是線下 solver 覆蓋最弱
        # 的區域（§0），必須掛旗（§5.2 誠實層）
        if (spot["street"] != "preflop"
                and (spot.get("villain_cat") == "multi"
                     or hand.get("_multiway_projection"))):
            flags.append("multiway_recast")
        if (spot["street"] != "preflop"
                and (hand.get("_multiway_projection") or {}).get("fidelity")
                == "structure_recast"):
            flags.append("multiway_structure_recast")
            forced_unsolved_reason = "multiway_structure_recast"
            dev = None
            excluded = True
        solver_params = (dev or {}).get("solver_params")
        solver_action = ((dev or {}).get("normalized_action")
                         or (dev or {}).get("hero_action"))
        if spot["street"] != "preflop" and hand.get("_multiway_unresolved"):
            flags.append("multiway_unresolved")
        if parse_flags:
            flags.append("parse_uncertain")
            taken = spot.get("hero_action_raw")
            dev = None
        elif dev is None or dev.get("ungraded"):
            reason = forced_unsolved_reason or (dev or {}).get(
                "reason", "not_graded")
            flags.append(f"unsolved:{reason}")
            excluded = True
            taken = spot.get("hero_action_raw")
            dev = None
        else:
            taken, best = dev["hero_action"], dev["gto_action"]
            if dev.get("approximation"):
                flags.append(dev["approximation"])
            taken_freq = dev.get("hero_freq")
            if "ev_loss" in dev:
                ev_loss = round(float(dev["ev_loss"]), 4)
            else:
                flags.append("no_ev")
                excluded = True
                if taken_freq is not None and taken_freq <= 0:
                    flags.append("off_tree_action")
        recorded_size = _recorded_size(spot, depth)
        if not parse_flags and solver_action and _sizing_snap(solver_action, recorded_size):
            flags.append("sizing_snap")
            excluded = True

        if ev_loss is not None and not excluded:
            total_loss += max(ev_loss, 0.0)

        solver_hand = training_hand if spot["street"] != "preflop" else hand
        chip_tree = resolve_mtt_tree(
            "MTTGeneral", float(
                rescue_depth if key in escalated_keys and rescue_depth
                else solver_hand.get("effective_bb") or depth),
            solution_size=solver_hand.get("solution_size", "multi"),
            preflop_actions=solver_hand.get("preflop_actions") or "",
            first_in_position=solver_hand.get("hero_position"),
            players_at_table=int(solver_hand.get("players_at_table") or npl),
        )
        dec_rows.append({
            "gtow_hand_id": hand_id, "street": spot["street"],
            "decision_idx": spot["decision_idx"],
            "source": "live", "grader": "own_pipeline",
            "depth_band": spot["tags"]["depth_band"], "position": spot["hero_pos"],
            "pot_type": pot_type,
            "facing": spot["facing"], "taken_code": taken, "best_code": best,
            "ev_loss_bb": ev_loss, "taken_freq": taken_freq,
            "gametype": (
                icm_params.get("gametype", "MTTGeneral")
                if icm_active and spot["street"] == "preflop"
                else chip_tree.gametype
            ),
            "strategy_context": (
                "icm" if icm_active and spot["street"] == "preflop"
                else "icm_postflop_chipev" if icm_active else "chipev"
            ),
            "confidence": parse_conf,
            "approx_flags": flags, "excluded": excluded, "played_at": played_at,
            "recorded_action": spot.get("hero_action_raw"),
            "recorded_size_bb": recorded_size,
            "solver_action": solver_action,
            "solver_params": solver_params,
            "depth_retry_trace": retry_traces.get(key) or [],
            "spot_category": spot["category"], "spot_leaf": spot["leaf"],
            "spot_keys": spot["keys"], "hero_cat": spot["hero_cat"],
            "villain_cat": spot["villain_cat"], "ip_oop": spot["ip_oop"],
            "flop_seq": spot["flop_seq"], "turn_seq": spot["turn_seq"],
            "eff_stack": spot["tags"]["eff_stack"],
            "board_suit": spot["tags"]["board_suit"],
            "discarded": spot["discarded"], "limp_origin": spot["limp_origin"],
            # display-only extras (dropped before DB write)
            "_dev": dev, "_spot": spot,
            "_hand": solver_hand,
        })

    persisted_hand = {k: v for k, v in hand.items()
                      if k not in {"_multiway_projected_hand", "_icm_params"}}
    hand_row = {
        "gtow_hand_id": hand_id, "played_at": played_at, "site": "live",
        "position": hand.get("hero_position"), "hero_hand": hand.get("hero_hand"),
        "boards": _boards_str(hand),
        "pot_type": pot_type,
        "total_players": npl, "preflop_depth_bb": depth,
        "total_ev_loss_bb": round(total_loss, 4),
        "source": "live", "raw_text": raw_text,
        "parsed_json": json.dumps(persisted_hand, ensure_ascii=False),
        "intent_tag": "uncertain",   # 線下選擇性記錄的預設意圖（§5.1）
    }
    return hand_row, dec_rows


# ── drill queue ──────────────────────────────────────────────────────────────
def drill_url_for(dec: dict) -> str | None:
    from gtow_trainer_url import MTT_DEPTHS, DEPTH_BAND_DEPTHS, drill_url_for_spot
    from queue_sources import training_scope_for_decision
    from queue_solver import _exact_pot_type, decision_requires_exact_scope

    hand = dec.get("_hand")
    training_scope = training_scope_for_decision(dec)
    category = dec.get("spot_category")
    gametype = str((hand or {}).get("gametype") or dec.get("gametype") or "")
    is_icm = bool(hand and hand.get("tournament_type") == "icm") or gametype.startswith("MTTGeneral_ICM")
    is_cash = bool(hand and hand.get("game_format") == "cash") or gametype.startswith("Cash")
    if is_cash and not gametype.startswith("Cash"):
        return None
    needs_exact = decision_requires_exact_scope(dec) or is_icm or is_cash
    if hand and needs_exact:
        try:
            from gtow_custom_url import build_custom_spot_url
            kwargs = ({"opponent_role": "opener"}
                      if category == "vsRaiseCall" else {})
            if dec.get("street") == "preflop" and gametype == "MTTGeneral":
                from gto_api import get_spot_solution
                from gtow_action_resolver import resolve_actions_for_deviation
                from queue_solver import exact_preflop_nodes

                depths = DEPTH_BAND_DEPTHS.get(training_scope)
                nodes, valid_depths = exact_preflop_nodes(
                    hand, int(dec.get("decision_idx") or 0), depths,
                    resolver=resolve_actions_for_deviation,
                    solution_loader=get_spot_solution,
                )
                if not nodes:
                    return None
                kwargs["depths"] = valid_depths
                if valid_depths and min(valid_depths) <= 25 < max(valid_depths):
                    # Internal persisted template only; queue detail replays
                    # each solution family before presenting practice links.
                    hand = {**hand, "effective_bb": max(valid_depths)}
            return build_custom_spot_url(
                hand, dec["street"], int(dec.get("decision_idx") or 0),
                _exact_pot_type(dec),
                **kwargs,
            )
        except Exception:
            # A broad pot-family link is not this action line.  Omit the button
            # rather than silently teaching a different spot.
            return None

    if needs_exact:
        return None

    depths = DEPTH_BAND_DEPTHS.get(training_scope, list(MTT_DEPTHS))
    return drill_url_for_spot(
        dec["spot_category"], hero_pos=dec.get("position"),
        hero_cat=dec.get("hero_cat"), villain_cat=dec.get("villain_cat"),
        ip_oop=dec.get("ip_oop"), pot_type=dec.get("pot_type"), depths=depths)


def select_queue_items(all_dec_rows: list[dict]) -> list[dict]:
    """Deviated decisions (EV loss >= LOSSY_MIN_BB, scored, not limp/discarded)
    grouped by spot_leaf + depth scope → one queue item per training band."""
    from spot_naming import drill_depth_scope

    by_leaf: dict[tuple[str, str], dict] = {}
    for d in all_dec_rows:
        if d.get("gametype") == SINGLE_SIZE_GAMETYPE:
            continue  # One-off MCP analysis has no matching Trainer queue.
        ev = d.get("ev_loss_bb")
        if (ev is None or ev < LOSSY_MIN_BB or d["excluded"]
                or d["discarded"] or d["limp_origin"]):
            continue
        if float(d.get("confidence", 1.0) or 0.0) < 0.8:
            continue
        url = drill_url_for(d)
        depth_scope = drill_depth_scope({**d, "drill_url": url})
        key = (d["spot_leaf"], depth_scope)
        it = by_leaf.get(key)
        if it is None:
            it = by_leaf[key] = {
                "spot_leaf": d["spot_leaf"], "spot_category": d["spot_category"],
                "drill_url": url, "label": spot_label_zh({**d, "drill_url": url}),
                "depth_scope": depth_scope,
                "source_hands": [], "total_ev_loss_bb": 0.0,
                "kind": "drill", "added_by": "auto", "source": "live"}
        elif not it.get("drill_url"):
            # A leaf may have several source hands.  Keep looking after an
            # unresolvable first hand so a later faithful custom spot can own
            # the shared drill button.
            it["drill_url"] = url
        # Semantic identity is hand/street/decision_idx. ``src`` remains audit
        # metadata; it must not turn one decision into two EV samples.
        it["source_hands"].append({"hand_id": d["gtow_hand_id"],
                                   "street": d["street"],
                                   "decision_idx": d.get("decision_idx"),
                                   "ev_loss_bb": ev, "src": "live"})
        it["total_ev_loss_bb"] = round(it["total_ev_loss_bb"] + ev, 4)
    return sorted(by_leaf.values(), key=lambda x: -x["total_ev_loss_bb"])


def spot_label_zh(dec: dict) -> str:
    from spot_naming import compact_spot_name
    from queue_sources import training_scope_for_decision
    return compact_spot_name({**dec, "hero_pos": dec.get("position"),
                              "depth_scope": training_scope_for_decision(dec)})



async def open_drill_queue_id(conn, item: dict) -> int | None:
    """Resolve the open queue row for this exact action line + depth scope."""
    from spot_naming import drill_depth_scope

    return await conn.fetchval(
        "SELECT id FROM drill_queue WHERE spot_leaf=$1 AND depth_scope=$2 "
        "AND kind='drill' AND status IN ('pending','prescribed') "
        "ORDER BY (status='pending') DESC, last_added DESC LIMIT 1",
        item["spot_leaf"], drill_depth_scope(item))


# ── DB upserts ───────────────────────────────────────────────────────────────
def _upsert_sql(table: str, cols: list[str], conflict: str) -> str:
    ph = ", ".join(f"${i+1}" for i in range(len(cols)))
    keys = [c.strip() for c in conflict.split(",")]
    upd = ", ".join(f"{c}=EXCLUDED.{c}" for c in cols if c not in keys)
    return (f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({ph}) "
            f"ON CONFLICT ({conflict}) DO UPDATE SET {upd}")


async def write_hand(conn, hand_row: dict, dec_rows: list[dict]):
    await conn.execute(_upsert_sql("ledger_hands", LIVE_HAND_COLS, "gtow_hand_id"),
                       *[hand_row.get(c) for c in LIVE_HAND_COLS])
    sql = _upsert_sql("ledger_decisions", LIVE_DEC_COLS,
                      "gtow_hand_id, street, decision_idx")
    for d in dec_rows:
        vals = [d.get(c) for c in LIVE_DEC_COLS]
        vals[LIVE_DEC_COLS.index("approx_flags")] = json.dumps(d["approx_flags"])
        vals[LIVE_DEC_COLS.index("spot_keys")] = json.dumps(d["spot_keys"])
        await conn.execute(sql, *vals)


# ── orchestration ────────────────────────────────────────────────────────────
def hand_id_for(block: str, date_str: str) -> str:
    return f"live:{date_str}:{hashlib.sha1(block.strip().encode()).hexdigest()[:10]}"


def process_batch(text: str, date_str: str | None = None,
                  progress=print, *, solution_size: str | None = None, _allow_parallel: bool = True) -> dict:
    """Parse + validate + grade a batch. Pure of DB — returns the full result."""
    date_str = date_str or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    base_dt = datetime.fromisoformat(f"{date_str}T12:00:00+00:00")
    blocks = split_batch(text)
    workers = max(1, min(int(os.getenv("LIVE_GRADE_WORKERS", "3")), 4))
    user_id = os.getenv("GTOW_USER_ID")
    total = len(blocks)
    if _allow_parallel and user_id and total > 1 and workers > 1:
        from concurrent.futures import ThreadPoolExecutor, as_completed
        from gto_api import clear_user_token, set_user_token
        from gto_credentials import request_credentials

        credentials = request_credentials(user_id=int(user_id))

        def run_one(index, block):
            set_user_token(credentials.access_token, credentials.client_id,
                           credentials.user_id)
            try:
                return _process_hand(block, index, total, date_str, base_dt, lambda _: None, solution_size)
            finally:
                clear_user_token()

        with ThreadPoolExecutor(max_workers=min(workers, total)) as pool:
            jobs = [pool.submit(run_one, i, block) for i, block in enumerate(blocks, 1)]
            for count, job in enumerate(as_completed(jobs), 1):
                job.result()
                progress(f"[{count}/{total}] completed")
            hands = [job.result() for job in jobs]
    else:
        hands = [_process_hand(block, i, total, date_str, base_dt, progress, solution_size)
                 for i, block in enumerate(blocks, 1)]
    return _summarize_session({"date": date_str, "hands": hands})


def _process_hand(block, i, total, date_str, base_dt, progress, solution_size):
    """Grade one hand. Only the owning session builds queue candidates."""
    from hand_validator import validate_hand

    progress(f"[{i}/{total}] parsing...")
    entry = {"idx": i, "raw": block, "hand_id": None, "ok": False,
             "error": None, "echo": None, "decisions": [],
             "validation_soft": [], "repairs": []}
    hand = parse_block(block)
    if hand is None or hand.get("_refused"):
        entry["error"] = "parse_failed" if hand is None else "parse_refused"
        entry["refusal"] = list((hand or {}).get("_refused") or [])
        return entry
    if solution_size is not None:
        hand = {**hand, "solution_size": solution_size}
    if select_hand_size(hand) == "single":
        hand["solution_size"] = "single"
    repairs = list(hand.pop("_repairs", []))
    ghost = find_ghost(hand)
    if ghost and not hero_folded_postflop(hand):
        entry["error"] = "parse_inconsistent"
        entry["validation_hard"] = [
            f"{ghost} preflop 未棄牌但翻牌後從未行動 — 動作歸屬解析不一致，請人工確認"]
        return entry
    entry["repairs"] = repairs
    rep = validate_hand(hand)
    if not rep.ok:
        entry["error"] = "validation_failed"
        entry["validation_hard"] = [iss.message for iss in rep.hard]
        return entry
    entry["validation_soft"] = [iss.message for iss in rep.soft]

    hand_id = hand_id_for(block, date_str)
    played_at = base_dt.replace(minute=i % 60)
    entry["hand_id"] = hand_id
    boards = _boards_str(hand)
    entry["echo"] = (f"{hand.get('hero_position')} {cards_to_emoji(hand.get('hero_hand'))} "
                     f"{hand.get('effective_bb')}bb · {hand.get('preflop_actions')}"
                     + (f" · {cards_to_emoji(boards)}" if boards else ""))

    progress(f"[{i}/{total}] grading {cards_to_emoji(hand.get('hero_hand'))} "
             f"{hand.get('hero_position')}...")
    # Only omitted preflop sizing has a solver proxy. Keep other uncertain lines ungraded.
    if any(not (flag.startswith("preflop:") and flag.endswith(":size_missing"))
           for flag in hand.get("_parse_flags") or []):
        devmap, escalated_keys = {}, set()
        escalation_state = {"attempted": False}
    else:
        try:
            devmap, escalated_keys, escalation_state = (
                grade_hand_with_escalation(hand))
        except UnsupportedSolutionSize as exc:
            entry["error"] = "unsupported_solution"
            entry["validation_hard"] = [str(exc)]
            return entry
        except Exception as e:
            entry["error"] = f"grading_failed: {e}"
            return entry
    if repairs:
        hand["_repairs"] = repairs   # audit trail into ledger parsed_json
    if hand.get("_multiway_projection"):
        entry["multiway_projection"] = hand["_multiway_projection"]
    entry["depth_escalation"] = {
        "attempted": bool(escalation_state.get("attempted")),
        "depth_bb": escalation_state.get("depth"),
        "attempted_depths_bb": escalation_state.get("attempted_depths_bb") or [],
        "failed": bool(escalation_state.get("failed")),
    }
    if hand.get("_icm_params"):
        icm = hand["_icm_params"]
        entry["icm_resolution"] = {key: icm.get(key) for key in (
            "gametype", "depth", "stacks", "approximation_note",
            "user_stacks", "solver_stacks", "solver_average_bb",
        )}
    hand_row, dec_rows = build_hand_rows(hand, hand_id, played_at, block, devmap,
                                         escalated_keys, escalation_state)
    entry["ok"] = True
    entry["hand_row"] = hand_row
    for d in dec_rows:
        dev = d.pop("_dev")
        spot = d.pop("_spot")
        graded = dev is not None and not dev.get("ungraded")
        flags = d["approx_flags"]
        details = dict(f.split(":", 1) for f in flags if ":" in f)
        reason = details.get("unsolved") or next(
            (r for r in ("parse_uncertain", "off_tree_action", "no_ev") if r in flags), None)
        disp = {"street": d["street"], "idx": d["decision_idx"],
                "leaf": d["spot_leaf"],
                "ev_loss": None if "single_stack_approximation" in flags else d["ev_loss_bb"],
                "severity": ("❌" if reason == "off_tree_action" else
                             severity(d["ev_loss_bb"] if not d["excluded"] else None)),
                "taken": d["taken_code"], "best": d["best_code"],
                "taken_label": (_display_taken_label(dev, spot) if graded else
                                {"F": "Fold", "C": "Call", "X": "Check"}.get(d["taken_code"])),
                "best_label": dev.get("gto_action_label") if graded else None,
                "gto_freq": dev.get("gto_freq") if graded else None,
                "taken_freq": d.get("taken_freq") if graded else None,
                "ungraded_reason": reason,
                "discarded": d["discarded"], "limp_origin": d["limp_origin"],
                "one_caller_approx": "cold_callers_reduced_one" in flags,
                "depth_escalation_failed": "depth_escalation_failed" in flags}
        for field in ("depth_escalated", "depth_escalation_offrange"):
            disp[field] = int(details[field]) if field in details else None
        entry["decisions"].append(disp)
    entry["dec_rows"] = dec_rows
    try:
        from gtow_solution_url import build_last_hero_hand_url
        entry["review_url"] = build_last_hero_hand_url(
            hand, dec_rows)
        if hand.get("tournament_type") == "icm":
            entry["review_urls"] = build_icm_review_urls(hand, dec_rows,
                _builder=build_last_hero_hand_url)
    except Exception:
        log.debug("live review_url generation failed for %s", hand_id,
                  exc_info=True)
        entry["review_url"] = None
    return entry


def build_icm_review_urls(hand: dict, decisions: list[dict], *,
                          _builder=None) -> dict:
    """Link the last preflop and last queryable postflop graded hero nodes."""
    if _builder is None:
        from gtow_solution_url import build_last_hero_hand_url
        _builder = build_last_hero_hand_url
    graded = [d for d in decisions if not d.get("excluded")]
    urls: dict = {}
    preflop = [d for d in graded if d.get("street") == "preflop"]
    if preflop:
        url = _builder(hand, preflop)
        if url:
            urls["preflop"] = url
    street_order = {"flop": 0, "turn": 1, "river": 2}
    postflop = sorted(
        (d for d in graded if d.get("street") in street_order),
        key=lambda d: (street_order[d["street"]], int(d.get("decision_idx") or 0)),
        reverse=True,
    )
    for decision in postflop:
        url = _builder(hand, [decision])
        if url:
            urls["postflop"] = {"street": decision["street"], "url": url}
            break
    return urls


def _summarize_session(result: dict) -> dict:
    """Aggregate once after import or resend, including older display-only sessions."""
    hands = result["hands"]
    rows = [row for hand in hands if hand.get("ok") for row in hand.get("dec_rows") or []]
    graded = mistakes = decisions = 0
    for hand in hands:
        if not hand.get("ok"):
            continue
        display = hand["decisions"]
        decisions += len(display)
        if hand.get("dec_rows"):
            graded += sum(not row["excluded"] for row in hand["dec_rows"])
        else:
            graded += sum(d.get("ev_loss") is not None for d in display)
        mistakes += sum(d.get("ev_loss") is not None and d["ev_loss"] >= LOSSY_MIN_BB
                        and not d.get("discarded") for d in display)
    result["totals"] = {
        "hands": len(hands), "decisions": decisions, "graded": graded,
        "mistakes": mistakes,
        "parse_failed": sum(not h.get("ok") and h.get("error") != "unsupported_solution"
                            and not str(h.get("error")).startswith("grading_failed")
                            for h in hands),
    }
    result["queue"] = select_queue_items(rows)
    return result


def splice_hand(result: dict, hand_idx: int, new_entry: dict) -> dict:
    """Keep the hand number and rebuild totals and practice items after a resend."""
    new_entry = dict(new_entry)
    new_entry["idx"] = result["hands"][hand_idx]["idx"]
    result["hands"][hand_idx] = new_entry
    return _summarize_session(result)


async def persist(result: dict) -> None:
    import asyncpg
    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
    try:
        for entry in result["hands"]:
            if entry.get("ok"):
                await write_hand(conn, entry["hand_row"], entry["dec_rows"])
        await enqueue_live_candidates(conn, result["queue"])
        # The JSON result is sent straight to Telegram after persistence.
        # Attach the canonical open-row id so its immediate drill button uses
        # the same detail/provisioning menu as /queue instead of bypassing it.
        for item in result["queue"]:
            if item.get("promoted"):
                item["queue_id"] = await open_drill_queue_id(conn, item)
    finally:
        await conn.close()


def process_resend_block(block: str, date_str: str | None = None) -> dict:
    """Parse/grade one corrected live hand block. Pure of DB.

    A failed replacement is returned as a display-shaped failed hand and must be
    reported without mutating the old ledger/session/queue footprint.
    """
    single = process_batch(block, date_str)
    if single.get("hands"):
        return single["hands"][0]
    return {
        "idx": 1, "ok": False, "hand_id": None, "error": "parse_failed",
        "refusal": ["空白或無法辨識"], "decisions": [],
        "repairs": [], "raw": block,
    }


def resend_entry_is_graded(entry: dict) -> bool:
    """True only for replacement hands safe to apply destructively."""
    return bool(entry.get("ok") and any(
        not d.get("excluded") and d.get("ev_loss_bb") is not None
        for d in (entry.get("dec_rows") or [])))


def resend_entry_can_replace(old_entry: dict, new_entry: dict) -> bool:
    """Allow ungraded corrections only when they cannot erase graded data."""
    return bool(new_entry.get("ok") and (
        resend_entry_is_graded(new_entry) or not resend_entry_is_graded(old_entry)))


def resend_failure_message(hand_idx: int, entry: dict) -> str:
    """Owner-facing message for a failed corrected block; no DB changes made."""
    if entry.get("ok") and not resend_entry_is_graded(entry):
        title = "沒有可評分決策"
        help_text = "這次重傳雖然可解析，但沒有任何可入帳的已評分決策；原本的 ledger / queue / session 已保留不變。"
    else:
        title, help_text = _failure_help({**entry, "idx": hand_idx + 1})
    bits = [f"⚠️ Hand {hand_idx + 1} 重傳未套用：{title}", help_text]
    repairs = entry.get("repairs") or []
    if repairs:
        bits.append("校正：" + "；".join(_repair_explanation(str(r)) for r in repairs))
    return "\n".join(bits)


async def overwrite_hand(conn, session_id: int, hand_idx: int,
                         new_entry: dict, page: int | None = None) -> dict:
    """Atomically overwrite one hand's ledger/queue/session footprint.

    ``new_entry`` must already be parsed/graded off the event loop. Failed
    replacements and ungraded replacements of graded hands are non-destructive.
    """
    if not new_entry.get("ok"):
        return {"ok": False, "error": "replacement_failed", "entry": new_entry}

    async with conn.transaction():
        session = await load_session(conn, session_id, for_update=True)
        if not session:
            return {"ok": False, "error": "session_missing", "entry": new_entry}

        result = session["result"]
        old = result["hands"][hand_idx]
        if not resend_entry_can_replace(old, new_entry):
            return {"ok": False, "error": "replacement_failed", "entry": new_entry}
        old_hand_id = old.get("hand_id")

        if old_hand_id:
            await conn.execute(
                "DELETE FROM ledger_decisions WHERE gtow_hand_id=$1",
                old_hand_id)
            await conn.execute(
                "DELETE FROM ledger_hands WHERE gtow_hand_id=$1",
                old_hand_id)
            await remove_source_hand(conn, old_hand_id)

        await write_hand(conn, new_entry["hand_row"], new_entry["dec_rows"])

        result = splice_hand(result, hand_idx, new_entry)
        await enqueue_live_candidates(conn, result["queue"])
        for item in result["queue"]:
            if item.get("promoted"):
                item["queue_id"] = await open_drill_queue_id(conn, item)
        page = hand_idx // PER_PAGE if page is None else page
        await update_session_result(conn, session_id, result, page)
        return {"ok": True, "session": session, "result": result, "page": page}


async def save_session(conn, session_key: str, chat_id: int,
                       result: dict) -> int:
    """Insert/replace a live session; returns its id. Idempotent on key."""
    return await conn.fetchval(
        "INSERT INTO live_sessions (session_key, chat_id, result_json) "
        "VALUES ($1, $2, $3) "
        "ON CONFLICT (session_key) DO UPDATE SET "
        "result_json = EXCLUDED.result_json, chat_id = EXCLUDED.chat_id "
        "RETURNING id",
        session_key, chat_id, json.dumps(result, ensure_ascii=False, default=str))


async def set_session_message(conn, session_id: int, message_id: int) -> None:
    await conn.execute(
        "UPDATE live_sessions SET message_id=$2 WHERE id=$1",
        session_id, message_id)


def _session_row(row) -> dict:
    raw_result = row["result_json"]
    result = (json.loads(raw_result)
              if isinstance(raw_result, (str, bytes, bytearray))
              else dict(raw_result))
    return {
        "id": row["id"],
        "session_key": row["session_key"],
        "chat_id": row["chat_id"],
        "message_id": row["message_id"],
        "page": row["page"],
        "created_at": row.get("created_at") if hasattr(row, "get") else None,
        "result": result,
    }


async def list_recent_sessions(conn, chat_id: int, limit: int = 8) -> list[dict]:
    """Return the newest persisted live reports for one Telegram chat."""
    limit = max(1, min(int(limit), 20))
    rows = await conn.fetch(
        "SELECT id, session_key, chat_id, message_id, page, result_json, created_at "
        "FROM live_sessions WHERE chat_id=$1 "
        "ORDER BY created_at DESC LIMIT $2",
        chat_id, limit)
    return [_session_row(row) for row in rows]


async def load_session(conn, session_id: int, *, for_update: bool = False) -> dict | None:
    sql = ("SELECT id, session_key, chat_id, message_id, page, result_json, created_at "
           "FROM live_sessions WHERE id=$1"
           + (" FOR UPDATE" if for_update else ""))
    row = await conn.fetchrow(sql, session_id)
    if not row:
        return None
    return _session_row(row)


async def update_session_result(conn, session_id: int, result: dict,
                                page: int) -> None:
    await conn.execute(
        "UPDATE live_sessions SET result_json=$2, page=$3 WHERE id=$1",
        session_id, json.dumps(result, ensure_ascii=False, default=str), page)


def result_for_json_out(result: dict) -> dict:
    """Preserve the full ledger payload for Telegram resends and manual queue adds."""
    return json.loads(json.dumps(result, ensure_ascii=False, default=str))


# ── CLI ──────────────────────────────────────────────────────────────────────
def main():
    ap = argparse.ArgumentParser()
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--file", help="text file with the hand batch")
    src.add_argument("--text", help="inline batch text")
    ap.add_argument("--date", help="session date YYYY-MM-DD (default: today)")
    ap.add_argument("--json-out", help="write full result JSON here (for the bot)")
    ap.add_argument("--dry-run", action="store_true", help="no DB writes")
    a = ap.parse_args()

    text = Path(a.file).read_text() if a.file else a.text
    result = process_batch(text, a.date)
    if not a.dry_run:
        asyncio.run(persist(result))
    if a.json_out:
        full = result_for_json_out(result)
        Path(a.json_out).write_text(json.dumps(full, ensure_ascii=False))

    # human summary
    t = result["totals"]
    print(f"\n== {t['hands']} hands, {t['decisions']} decisions, "
          f"{t['graded']} graded, {t['mistakes']} deviations, "
          f"{t['parse_failed']} parse-failed ==")
    for h in result["hands"]:
        if not h.get("ok"):
            why = "；".join((h.get("refusal") or []) + (h.get("validation_hard") or []))
            print(f"Hand {h['idx']}: FAILED {h.get('error')}"
                  f"{(' — ' + why) if why else ''}")
            continue
        print(f"Hand {h['idx']}: {h['echo']}")
        if h.get("repairs"):
            print(f"  REPAIRS: {'; '.join(h['repairs'])}")
        for d in h["decisions"]:
            ev = f"{d['ev_loss']:.2f}bb" if d["ev_loss"] is not None else "-"
            why = f" [{d['ungraded_reason']}]" if d.get("ungraded_reason") else ""
            print(f"  {d['severity']} {d['street']}#{d['idx']} {d['leaf']}"
                  f"  taken={d['taken']} best={d['best']} loss={ev}{why}")
    for it in result["queue"]:
        print(f"QUEUE + {it['spot_leaf']}  ({len(it['source_hands'])} hands, "
              f"{it['total_ev_loss_bb']:.2f}bb)  {it['drill_url'] or 'no-url'}")


if __name__ == "__main__":
    main()
