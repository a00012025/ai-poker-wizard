"""Map solver decisions and approximation flags to Live ledger rows."""

import json
from datetime import datetime

from src.solver.tree_policy import resolve_mtt_tree

from .grading import training_hand_for_postflop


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
                    retry_traces: dict | None = None) -> tuple[dict, list[dict]]:
    """Assemble the ledger_hands row + ledger_decisions rows (graded + honest)."""
    from src.gtow.api import nearest_depth
    from src.ledger.spot_categorizer import compute_pot_type_from_preflop
    from src.ledger.spot_taxonomy import walk_spots_from_parsed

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
    retry_traces = retry_traces or {}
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
        trace = retry_traces.get(key, [])
        last = trace[-1] if trace else {}
        status = last.get("status")
        rescue_depth = last.get("depth_bb") if status == "solved" else None
        large_depth_gap = bool(
            depth > 0 and rescue_depth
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
        if rescue_depth:
            flags.append(f"depth_escalated:{int(rescue_depth)}")
            if large_depth_gap:
                flags.append("depth_escalation_large_gap")
        elif status == "failed":
            flags.append("depth_escalation_failed")
        elif status in {"offrange", "no_solution"}:
            flags.append(f"depth_escalation_{status}:{int(last['depth_bb'])}")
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
        if spot["street"] != "preflop" and hand.get("_multiway_unresolved"):
            flags.append("multiway_unresolved")
            forced_unsolved_reason = "multiway_unresolved"
            dev = None
        solver_params = (dev or {}).get("solver_params")
        solver_action = ((dev or {}).get("normalized_action")
                         or (dev or {}).get("hero_action"))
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
                rescue_depth if rescue_depth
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
            **{k: dev[k] for k in ("pot_bb", "tournament_evs_converter") if dev and k in dev},
            "depth_retry_trace": trace,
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
