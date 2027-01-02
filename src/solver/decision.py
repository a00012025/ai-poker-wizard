"""Project a cached solver decision for coaching, extension and MCP clients."""
from dataclasses import dataclass
from functools import partial
from typing import Callable, Literal

from src.solver.ev_units import ev_units
from src.solver.strategy import (_combo_idx_in_player_range, _get_hand_ev, _player_info, action_values,
                                 combo_index_for_hand, normalize_hand_name)
from src.solver.tree_policy import CHIPEV_TREES, SINGLE_SIZE_GAMETYPE


def _icm_requested_percent(hand: dict) -> float | None:
    percent = hand.get("players_remaining_percent")
    if percent is not None:
        return float(percent)
    phase = hand.get("phase")
    if phase:
        from src.solver.icm_modes import _percent_from_phase
        return _percent_from_phase(
            str(phase).strip().upper().replace(" ", "").replace("_", "").replace("-", ""))
    return None


def solver_spot_from_params(params: dict, parsed_hand: dict) -> dict:
    """Keep the exact solved tree when a client navigates from a played hand."""
    spot = {key: params.get(key, "") for key in (
        "gametype", "stacks", "preflop_actions", "board",
        "flop_actions", "turn_actions", "river_actions")}
    depth = params.get("depth")
    spot["solver_depth"] = depth
    spot["effective_bb"] = parsed_hand.get("effective_bb")
    if spot["effective_bb"] is None and isinstance(depth, (float, int)):
        spot["effective_bb"] = float(depth) - 0.125
    if spot["gametype"] == SINGLE_SIZE_GAMETYPE:
        spot["solution_size"] = "single"
    elif "_ICM" in str(spot["gametype"]):
        spot["icm_requested_percent"] = _icm_requested_percent(parsed_hand)
    return spot


def _solver_actions(solution: dict) -> list[dict]:
    """Expose advertised sizes and aggregate frequencies without prose parsing."""
    actions = []
    for row in solution.get("action_solutions") or []:
        action = row.get("action") or {}
        try:
            betsize = float(action["betsize"]) if action.get("betsize") is not None else None
            fraction = (float(action["betsize_by_pot"])
                        if action.get("betsize_by_pot") is not None else None)
        except (TypeError, ValueError):
            betsize, fraction = None, None
        actions.append({"code": action.get("code"), "betsize_bb": betsize,
                        "pot_fraction": fraction,
                        "display_name": action.get("display_name"),
                        "frequency": row.get("total_frequency"),
                        "combos": row.get("total_combos")})
    return actions


RangeView = Literal["text", "numbers", "both"] | None


def _action_ranges(solution: dict, position: str) -> dict[str, list[dict]]:
    """Use the same class frequencies and weighted combo counts for played and arbitrary nodes."""
    player = _player_info(solution, position)
    rows: dict[str, list[dict]] = {}
    for hand, counters in player.get("simple_hand_counters", {}).items():
        for code, frequency in counters.get("actions_total_frequencies", {}).items():
            if frequency < 0.001:
                continue
            rows.setdefault(code, []).append({
                "hand": hand, "frequency": frequency,
                "combos": counters.get("actions_total_combos", {}).get(code, 0),
            })
    for hands in rows.values():
        hands.sort(key=lambda item: (-item["frequency"], item["hand"]))
    return rows


def _format_solution(solution: dict, position: str, hand: str | None, *, ranges: RangeView) -> dict:
    from src.solver.gto_formatter import format_action_summary, format_hand_detail, format_range_by_action

    units = ev_units(solution, position)
    answer = {**units.metadata, "summary": format_action_summary(solution),
              "actions": _solver_actions(solution)}
    if units.source:
        total = _player_info(solution, position).get("total_ev")
        answer["range_ev"] = {"ev": total, **units.fields(total)}
    if ranges in ("text", "both"):
        answer["range"] = format_range_by_action(solution, position)
    if ranges in ("numbers", "both"):
        answer["action_ranges"] = _action_ranges(solution, position)
    if hand:
        if units.source:
            name = normalize_hand_name(hand)
            preflop = not solution["game"].get("board")
            idx = combo_index_for_hand(hand) if len(hand) == 4 and not preflop else None
            value = _get_hand_ev(solution, name, position, preflop, idx)
            actions = action_values(solution, name, position, "evs", preflop=preflop, combo_idx=idx) or {}
            answer["hand_ev"] = {"ev": value, **units.fields(value)}
            answer["hand_action_evs"] = {
                code: {"ev": ev, **units.fields(ev)} for code, ev in actions.items()
            }
        answer["hand_strategy"] = format_hand_detail(solution, hand, position)
    return answer


def _hand_outside_solver_range(solution: dict, position: str, hand: str) -> bool:
    """Check exact combo occupancy before presenting a node as hand evidence."""
    player = _player_info(solution, position)
    if not player:
        return False
    range_weights = player.get("range") or []
    combo_index = combo_index_for_hand(hand)
    if len(range_weights) == 1326 and combo_index is not None:
        return not _combo_idx_in_player_range(solution, position, combo_index)
    if len(range_weights) == 169:
        hand_row = (player.get("simple_hand_counters") or {}).get(
            normalize_hand_name(hand))
        if hand_row is not None:
            return float(hand_row.get("total_frequency") or 0) < 1e-12
    return False


@dataclass(kw_only=True)
class DecisionReader:
    solution_formatter: Callable | None = None

    def cached_decision(
        self, result: dict, parsed_hand: dict, street: str,
        decision_index: int, hand: str | None, validation: dict, *, ranges: RangeView = None,
    ) -> dict:
        """Read the same decision from an already analyzed, user-scoped hand."""
        if street not in {"preflop", "flop", "turn", "river"} or decision_index < 1:
            return {"status": "invalid_input"}
        spots = result.get("hero_spots") or []
        solutions = result.get("solutions") or []
        indexes = [i for i, spot in enumerate(spots) if spot.get("street") == street]
        if decision_index > len(indexes):
            return {"status": "node_not_found", "available_decisions": len(indexes),
                    "validation": validation}
        index = indexes[decision_index - 1]
        spot = spots[index]
        params = dict(spot.get("params") or {})
        position = spot.get("solver_hero_pos")
        answer = {
            "status": "no_solution", "street": street,
            "decision_index": decision_index,
            "position": position,
            "solver_params": params,
            "followup_spot": solver_spot_from_params(params, parsed_hand),
            "multiway_note": result.get("multiway_note"),
            "is_icm": result.get("is_icm"),
            "validation": validation,
        }
        if result.get("is_icm") and params.get("gametype") in CHIPEV_TREES:
            answer["icm_postflop_chipev"] = street != "preflop"
            answer["solver_context_warning"] = (
                "ICM modes are preflop-only; this postflop node uses chip EV."
                if street != "preflop" else
                "No matching ICM solver configuration; this preflop node uses chip EV."
            )
        elif params.get("gametype") == SINGLE_SIZE_GAMETYPE:
            answer["solver_context_warning"] = (
                result.get("single_stack_note") or parsed_hand.get("_single_stack_note")
            )
        solution = solutions[index] if index < len(solutions) else None
        if solution is None:
            return answer
        position = position or solution.get("game", {}).get("active_position")
        answer["position"] = position
        offrange = bool(hand and position and _hand_outside_solver_range(
            solution, position, hand))
        try:
            if self.solution_formatter is None:
                solution = dict(solution, gametype=params.get("gametype"), stacks=params.get("stacks"))
            format_node = self.solution_formatter or partial(_format_solution, ranges=ranges)
            answer.update(format_node(solution, position, None if offrange else hand))
        except Exception as exc:
            return {**answer, "status": "format_failed", "error_type": type(exc).__name__}
        answer["status"] = "offrange" if offrange else "ok"
        if offrange:
            answer["reason"] = "exact_hand_outside_node_range"
        return answer
