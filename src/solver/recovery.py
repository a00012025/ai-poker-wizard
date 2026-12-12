"""Recover missing solver nodes while retaining explicit approximation notes."""

from itertools import product

from src.gtow.api import nearest_depth
from src.hands.betting import _solver_action_pot_pct
from src.solver.gto_formatter import _combo_idx_in_player_range, _player_info, normalize_hand_name
from src.solver.tree_policy import higher_mtt_depths, tree_params


def _retry_rare_bet(params, previous, solution, position, hand):
    """Replace only the hero token at the exact prefix already solved."""
    code = previous.get("taken_code")
    if not solution or not code or code in ("X", "C", "F"):
        return None
    counters = _player_info(solution, position).get("simple_hand_counters", {})
    freqs = (counters.get(hand) or {}).get("actions_total_frequencies", {})
    if not freqs or freqs.get(code, 0) >= 0.10:
        return None
    best = max(freqs, key=freqs.get)
    if best == code or freqs[best] <= 0:
        return None

    key = f"{previous['street']}_actions"
    prefix = previous["params"].get(key, "")
    expected = f"{prefix}-{code}" if prefix else code
    line = params.get(key, "")
    if line != expected and not line.startswith(expected + "-"):
        return None
    replacement = f"{prefix}-{best}" if prefix else best
    return {**params, key: replacement + line[len(expected):]}, best


def recover_preflop(hero_spots, solutions, fetch, multiway_note, *, fixed,
                      chip_game, chip_depth, hero_stack, prefix):
    """Prefer the real multiway node. Only missing solutions can use HU or chip EV."""
    icm_note = ""
    for i, (spot, solution) in enumerate(zip(hero_spots, solutions)):
        if solution is not None or spot["street"] != "preflop":
            continue
        params = spot["params"]
        fallback = spot.get("hu_fallback_params")
        if fallback:
            solutions[i] = fetch(fallback)
            if solutions[i]:
                if spot.get("action_desc") is None:
                    spot["params"] = fallback
                multiway_note = multiway_note or "⚠ 多人底池，cold caller 已簡化為 heads-up 分析"
        elif not fixed:
            # H2905: the shallow overcall may exist only at the upgraded depth.
            depths = [params.get("depth"), chip_depth]
            if hero_stack:
                depths.append(nearest_depth(hero_stack))
            lines = (params.get("preflop_actions"), prefix)
            for depth, line in product(dict.fromkeys(depths), dict.fromkeys(lines)):
                if depth is None or line is None:
                    continue
                retry = dict(params, **tree_params(params["gametype"], depth), preflop_actions=line)
                candidate = fetch(retry, bypass_cache=True)
                if candidate:
                    solutions[i], spot["params"] = candidate, retry
                    break

        if solutions[i] is None and chip_game and params.get("stacks"):
            retry = dict(params, gametype=chip_game, depth=chip_depth, stacks="")
            solutions[i] = fetch(retry)
            if solutions[i]:
                spot["solution_params"] = retry
                icm_note = "⚠ ICM 模式不可用（可能需要更高等級的 GTO Wizard 訂閱），已自動改用 Chip EV"
    return multiway_note, icm_note


def recover_rare_bets(hero_spots, solutions, fetch, solver_hero_pos, hero_hand):
    # A rare sizing can leave a later decision unsolved. Disclose the replacement.
    gto_line_note = ""
    for i, (spot, sol) in enumerate(zip(hero_spots, solutions)):
        if sol is not None or spot["street"] == "preflop":
            continue
        for j in range(i - 1, -1, -1):
            previous = hero_spots[j]
            substitution = _retry_rare_bet(spot["params"], previous, solutions[j], solver_hero_pos, hero_hand)
            if not substitution:
                continue
            retry, best_code = substitution
            candidate = fetch(retry)
            if candidate:
                from src.solver.gto_formatter import _action_label

                solutions[i] = candidate
                spot["params"] = retry
                street = previous["street"]
                taken = _action_label(previous["taken_code"], solutions[j])
                best = _action_label(best_code, solutions[j])
                gto_line_note = (
                    f"⚠ Hero 在 {street.capitalize()} 的下注（{taken}）偏離 GTO 建議（{best}），"
                    f"{spot['street'].capitalize()} 的分析假設走 GTO 建議路線（{best}）作為參考"
                )
            break
    return gto_line_note


def offrange_after_snap(hero_spots, solutions, solver_hero_pos, hero_combo_idx):
    # H2902: an off-size bet can leave the exact combo unreachable later on this street.
    offrange_no_solver_idxs = set()
    if hero_combo_idx is not None:
        mismatched = set()
        for i, (spot, sol) in enumerate(zip(hero_spots, solutions)):
            street = spot["street"]
            if not sol or street == "preflop":
                continue
            if street in mismatched and sol.get("action_solutions"):
                position = spot.get("solver_hero_pos", solver_hero_pos)
                if not _combo_idx_in_player_range(sol, position, hero_combo_idx, min_range=.005):
                    offrange_no_solver_idxs.add(i)
            actual_pct = spot.get("actual_pot_pct")
            if actual_pct:
                solver_pct = _solver_action_pot_pct(sol, spot.get("taken_code"))
                if solver_pct is not None and abs(float(actual_pct) - solver_pct) >= .10:
                    mismatched.add(street)
    return offrange_no_solver_idxs


def retry_open(spot, solution, fetch, select_tree, hero_hand, line, seat, game, depth):
    """At a depth boundary, prefer a reachable open one step deeper."""
    parts = line.split("-")
    if seat >= len(parts) or not parts[seat].startswith(("R", "AI")) or any(p != "F" for p in parts[:seat]):
        return solution

    from src.hands.hh_deviation_check import HAND_TO_169

    idx = HAND_TO_169.get(normalize_hand_name(hero_hand))
    position = spot["solver_hero_pos"]

    def can_open(node):
        if idx is None or not node or len(_player_info(node, position).get("range", [])) != 169:
            return False
        return any(a["action"]["code"].startswith("R") and len(a.get("strategy") or []) > idx
                   and a["strategy"][idx] > .01 for a in node.get("action_solutions", []))

    higher = higher_mtt_depths(float(depth) - .125)
    if higher and not can_open(solution):
        bb = higher[0]
        retry = dict(spot["params"], **tree_params(select_tree(game, bb), bb + .125))
        candidate = fetch(retry)
        if can_open(candidate):
            spot["params"] = retry
            return candidate
    return solution
