"""Recover missing solver nodes while retaining explicit approximation notes."""

import re
from itertools import product

from src.gtow.api import find_closest_action_postflop, nearest_depth
from src.hands.betting import _solver_action_pot_pct
from src.solver.strategy import HAND_TO_169, _combo_idx_in_player_range, _player_info, normalize_hand_name
from src.solver.tree_policy import higher_mtt_depths, tree_params
from src.solver.street import STREET_NAMES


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


def rematch_actions(params, boards, next_actions):
    """H2890: stale raises at a new depth silently reset GTOW to the street root."""
    base = tree_params(params.get("gametype"), params.get("depth"))
    base["preflop_actions"] = params.get("preflop_actions", "")
    lines = {f"{street}_actions": "" for street in STREET_NAMES}
    for index, key in enumerate(lines):
        board = boards[min(index, len(boards) - 1)]
        codes = []
        for code in params.get(key, "").split("-"):
            if code.startswith("R") and code != "RAI":
                try:
                    size = float(code[1:])
                except ValueError:
                    pass
                else:
                    response = next_actions(**base, board=board, **lines) or {}
                    grid = (response.get("next_actions") or {}).get("available_actions")
                    if grid:
                        code = find_closest_action_postflop(grid, size)
            codes.append(code)
            lines[key] = "-".join(codes)
    return lines


def playable_flop(game, depth, stacks, line, board, *, fixed, hero_stack,
                   hero_combo, position, select_tree, normalize, next_actions, fetch):
    """Try deeper trees only when the current flop has no actions."""
    probe = next_actions(**tree_params(game, depth, stacks), preflop_actions=line, board=board)
    if fixed or not probe or probe["next_actions"].get("available_actions"):
        return None
    current_bb = float(depth) - .125
    candidates = higher_mtt_depths(current_bb)
    if hero_stack:
        hero_bb = float(nearest_depth(hero_stack)) - .125
        if hero_bb > current_bb:
            candidates = [hero_bb, *candidates]
    else:
        candidates = candidates[:3]

    for bb in dict.fromkeys(candidates):
        tree = select_tree(game, bb)
        new_depth = bb + .125
        normalized = normalize(line, tree, new_depth)
        params = dict(**tree_params(tree, new_depth), preflop_actions=normalized, board=board)
        probe = next_actions(**params)
        if not probe or not probe["next_actions"].get("available_actions"):
            continue
        if hero_combo is not None:
            root = fetch(**params)
            if root and not _combo_idx_in_player_range(root, position, hero_combo):
                continue
        return tree, new_depth, normalized
    return None


def recover_postflop(hero_spots, solutions, fetch, select_tree, hero_hand, hero_combo_idx,
                      gametype, depth, preflop_actions, streets, *, normalize, next_actions):
    """Retry at most two depths, only if the combo is absent at the street root."""
    first = next((spot for spot, sol in zip(hero_spots, solutions)
                  if spot["street"] != "preflop" and sol is not None), None)
    if not first:
        return ""
    solver_hero_pos = first["solver_hero_pos"]
    empty_actions = {f"{street}_actions": "" for street in STREET_NAMES}
    root = fetch({**first["params"], **empty_actions})
    reach = _player_info(root or {}, solver_hero_pos).get("range", [])
    if len(reach) != 1326 or reach[hero_combo_idx] >= .005:
        return ""

    current_bb = float(depth) - 0.125 if isinstance(depth, (int, float)) else 0
    higher = higher_mtt_depths(current_bb)[:2]
    for try_bb in higher:
        try_depth = try_bb + 0.125
        try_gametype = select_tree(gametype, try_bb)
        # Re-normalize the simplified preflop for higher depth
        # (raise sizes differ — e.g., R2 at 20bb → R2.1 at 25bb)
        try:
            renorm_pf = normalize(
                preflop_actions, try_gametype, try_depth)
        except Exception:
            renorm_pf = preflop_actions
        # Check if hero combo IS in range at higher depth.
        # Query flop start (no actions) to avoid action-code mismatch.
        first_board = streets[0].get("board", "") if streets else ""
        check_params = dict(**tree_params(try_gametype, try_depth),
                            preflop_actions=renorm_pf, board=first_board,
                            flop_actions="")
        check_sol = fetch(check_params)
        if not check_sol or not _combo_idx_in_player_range(
            check_sol, solver_hero_pos, hero_combo_idx, min_range=.005,
        ):
            continue
        # H2890: stale bet codes silently query the wrong player at a new depth.
        boards = [first_board]
        for street in streets[1:]:
            boards.append(boards[-1] + street.get("card", ""))
        for i, spot in enumerate(hero_spots):
            if spot["street"] == "preflop":
                continue
            retry = dict(spot["params"], **tree_params(try_gametype, try_depth),
                         preflop_actions=renorm_pf)
            retry.update(rematch_actions(retry, boards, next_actions))
            # A raise snapped to a call at shallow depth may now be legal.
            desc = spot.get("action_desc") or ""
            if spot.get("taken_code") in ("C", "X") and " R" in desc and "bb" in desc:
                probe = next_actions(**retry) or {}
                available = probe.get("next_actions", {}).get("available_actions", [])
                if available:
                    match = re.search(r"([\d.]+)bb", desc)
                    size = float(match.group(1)) if match else 0
                    code = find_closest_action_postflop(available, size)
                    spot["taken_code"] = code
                    spot["action_desc"] = desc.rsplit("solver code:", 1)[0] + f"solver code: {code}）"
            candidate = fetch(retry) or fetch({**retry, **empty_actions})
            if candidate:
                solutions[i] = candidate
                spot["params"] = retry
        return (
            f"⚠ 此深度 {hero_hand} 不在 postflop range，"
            f"postflop 使用 {try_bb:.0f}bb solver 近似（僅供參考）"
        )
    return ""
