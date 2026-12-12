"""Analyze a poker hand against GTO Wizard solutions.

Usage:
    python scripts/analyze_hand.py --json '<hand_json>'

Hand JSON format:
{
    "gametype": "MTTGeneral",
    "effective_bb": 32,
    "hero_position": "CO",
    "hero_hand": "66",
    "preflop_actions": "F-F-F-F-R2-F-F-C",
    "streets": [
        {"board": "Js6h5s", "actions": [{"position": "BB", "action": "X"}, {"position": "CO", "action": "R2", "size": 2.0}]},
        {"card": "Kc", "actions": [{"position": "BB", "action": "X"}, {"position": "CO", "action": "R6.6", "size": 6.6}]},
        {"card": "2s", "actions": [{"position": "BB", "action": "X"}, {"position": "CO", "action": "X"}]}
    ]
}

Output: Natural language analysis for each street.
"""
import time
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from itertools import product

from src.gtow.api import (
    get_spot_solution, get_next_actions,
    find_closest_action, find_closest_nonallin_preflop_action,
    find_closest_action_postflop,
    find_unique_nonallin_raise, nearest_depth,
    nearest_cash_depth,
)
from src.solver.gto_formatter import (
    normalize_hand_name, combo_index_for_hand, _combo_idx_in_player_range, _player_info,
)
from src.hands.betting import (
    _compute_preflop_pot, _solver_action_pot_pct,
)
from src.hands.depth import (
    EffectiveStackUnknownError, _build_hero_spot_depths, _preflop_allin_effective_bb,
    _postflop_allin_effective_bb, _resolve_missing_effective_bb, resolve_icm_stacks,
)
from src.hands.input import (
    _get_position_order, _map_9max_mtt_to_solver_tree, _normalize_positions,
    _canonicalize_hand_board_cards,
)
from src.hands.multiway import (
    MULTIWAY_REAL_STRUCTURE_MARKER, _reconcile_preflop_with_streets,
    _simplify_multiway, heads_up_streets,
)
from src.solver.tree_policy import (
    higher_mtt_depths, match_single_stacks, resolve_mtt_tree,
    select_mtt_analysis_gametype, single_allin_code, tree_params, validate_solution_size,
)
from src.hands.report import format_analysis
from src.solver.street import replay_street
from src.hands.card_display import cards_to_emoji


def _is_preflop_allin_code(code: str) -> bool:
    return code == "RAI" or code.startswith("AI")


def _preflop_omitted_response_prefix(
    pf_parts: list[str], num_players: int, hero_idx: int,
) -> str | None:
    """Return the provided prefix only when the next unresolved actor is Hero.

    Parser output sometimes omits Hero's final response to an all-in.  We may
    surface that missing decision, but only after replaying the continuation
    tokens the parser did provide; otherwise we query the wrong actor's node.
    """
    if len(pf_parts) < num_players:
        return None
    active = [
        i for i in range(num_players)
        if pf_parts[i] not in ("F", "") and not _is_preflop_allin_code(pf_parts[i])
    ]
    prefix_parts = list(pf_parts[:num_players])
    cont_idx = 0
    for code in pf_parts[num_players:]:
        if not active:
            return None
        cont_idx %= len(active)
        prefix_parts.append(code)
        if code == "F" or _is_preflop_allin_code(code):
            active.pop(cont_idx)
        else:
            cont_idx += 1
    if not active:
        return None
    cont_idx %= len(active)
    if active[cont_idx] != hero_idx:
        return None
    return "-".join(prefix_parts)


def _run_with_gto_token(
    parent_token: str | None,
    fn,
    *args,
    parent_client_id: str | None = None,
    parent_user_id: int | None = None,
    **kwargs,
):
    """Run a GTO API call with the caller's per-user token, then restore it.

    ``_run_analysis`` fetches some spots in executor threads and some inline on
    the main request thread. Inline calls must not clear the main thread's
    token, or later solver requests lose the requesting user's auth context.
    """
    from src.gtow.api import _thread_local as _gto_tl, set_user_token, clear_user_token

    previous_token = getattr(_gto_tl, "access_token", None)
    previous_client_id = getattr(_gto_tl, "client_id", None)
    previous_user_id = getattr(_gto_tl, "user_id", None)
    if parent_token:
        set_user_token(parent_token, parent_client_id, parent_user_id)
    try:
        return fn(*args, **kwargs)
    finally:
        if previous_token:
            set_user_token(
                previous_token,
                previous_client_id,
                previous_user_id,
            )
        else:
            clear_user_token()


CASH_GAMETYPES = {
    2: "CashHuGeneral_NL100R2",
    3: "Cash3mGeneral_3mGGAIorFoldcEV",
    4: "Cash4mGeneral_4mAnte075NL100R2",
    5: "Cash5mGeneral_5mWMXAIorFoldcEV",
    6: "Cash6mGeneral_6mNL100R2",
    7: "Cash7mGeneral_7mAnte01NL25R2",
    8: "Cash8mLiveGeneral_8mLIVER2",
    9: "Cash9mGGAnteGeneral_9mGGANTEcEVR2",
}


def _normalize_preflop_actions(preflop_actions: str, gametype: str, depth: float, stacks: str = "") -> str:
    """Resolve only raises, shoves and the possible closing BB check."""
    base = {"stacks": stacks, **tree_params(gametype, depth, stacks)}
    parts = preflop_actions.split("-")
    for i, code in enumerate(parts):
        closing_call = code == "C" and i > 0 and "C" not in parts[i + 1:]
        if not closing_call and not code.startswith(("AI", "R")):
            continue
        try:
            response = get_next_actions(
                **base,
                preflop_actions="-".join(parts[:i]),
            )
            options = response["next_actions"]["available_actions"] or []
            if closing_call:
                codes = {row["action"]["code"] for row in options}
                if "X" in codes and "C" not in codes:
                    parts[i] = "X"
            elif code.startswith("AI"):
                if not options:
                    parts[i] = "RAI"
                elif allin := single_allin_code(gametype, options):
                    parts[i] = allin
                elif code == "AI":
                    parts[i] = next(
                        (row["action"]["code"] for row in options if row["action"].get("allin")),
                        code,
                    )
                else:
                    # A short shove must not become a call just because it is closer.
                    raises = [row for row in options if row["action"]["code"].startswith("R")
                              or row["action"].get("allin")]
                    parts[i] = find_closest_action(raises or options, float(code[2:]))
            elif options:
                parts[i] = (find_unique_nonallin_raise(options) if code == "R" else
                            find_closest_nonallin_preflop_action(options, float(code[1:]))) or code
        except Exception:
            # Preserve the input code when a node is unavailable or not numeric.
            continue
    return "-".join(parts)


def _preflop_before_index(preflop_actions: str, hero_idx: int) -> str:
    """Get preflop action string up to (but not including) a seat index."""
    parts = preflop_actions.split("-")
    before = parts[:hero_idx]
    return "-".join(before) if before else ""


STREET_NAMES = ["flop", "turn", "river"]


def _rederive_postflop_codes(
    params: dict,
    flop_board: str, turn_board: str, river_board: str,
    old_flop: str, old_turn: str, old_river: str,
) -> tuple[str, str, str]:
    """Re-match opponent bet/raise codes against the solver bet grid at
    ``params``' depth.

    Used by the off-range depth-escalation retry: a code like ``R4.25``
    valid at the original depth may not exist at the escalated depth.  The
    GTO API silently collapses an unmatched action string to the street
    *root* node — so a hero-facing-bet spot turns into the opponent's
    first-action node (wrong player to act, wrong strategy shown).

    Each street's codes are re-walked segment by segment so the accumulated
    (re-matched) prefix is the context for the next segment.  Simple codes
    (X/C/F) and all-in (RAI) are depth-stable and pass through unchanged.
    """
    base = dict(**tree_params(params.get("gametype"), params.get("depth")),
                preflop_actions=params.get("preflop_actions", ""))

    def _rematch(board: str, prefix_kw: dict, street_key: str, old_str: str) -> str:
        if not old_str:
            return ""
        new_codes: list[str] = []
        for code in old_str.split("-"):
            if code in ("X", "C", "F", "RAI") or not code.startswith("R"):
                new_codes.append(code)
                continue
            try:
                target = float(code[1:])
            except ValueError:
                new_codes.append(code)
                continue
            kw = dict(base, board=board, **prefix_kw)
            kw[street_key] = "-".join(new_codes)
            resp = get_next_actions(**kw)
            avail = ((resp or {}).get("next_actions") or {}).get(
                "available_actions", [])
            if avail:
                new_codes.append(find_closest_action_postflop(avail, target))
            else:
                new_codes.append(code)
        return "-".join(new_codes)

    new_flop = _rematch(
        flop_board, {"turn_actions": "", "river_actions": ""},
        "flop_actions", old_flop)
    new_turn = _rematch(
        turn_board or flop_board,
        {"flop_actions": new_flop, "river_actions": ""},
        "turn_actions", old_turn)
    new_river = _rematch(
        river_board or turn_board or flop_board,
        {"flop_actions": new_flop, "turn_actions": new_turn},
        "river_actions", old_river)
    return new_flop, new_turn, new_river


def _preflop_continuations(
    pf_parts, num_players, hero_idx, solver_hero_pos, display_hero_pos, gametype, depth, solver_stacks,
):
    """Replay explicit continuations, then check for an omitted hero response."""
    if len(pf_parts) < num_players:
        return [], False

    spots = []
    base = {"stacks": solver_stacks, **tree_params(gametype, depth, solver_stacks)}
    active = [i for i, token in enumerate(pf_parts[:num_players]) if token not in ("F", "")]
    cursor = 0
    for index in range(num_players, len(pf_parts)):
        if not active:
            break
        cursor %= len(active)
        code = pf_parts[index]
        if active[cursor] == hero_idx:
            prefix = pf_parts[:index]
            raises = [i for i, token in enumerate(prefix) if token.startswith(("R", "AI"))]
            label = "Continuation"
            if len(raises) >= 2:
                label = "Facing 4-bet" if len(raises) >= 3 else "Facing 3-bet"

            # Keep the real line first. Retry without cold callers only if unavailable.
            fallback = None
            if raises:
                callers = set(active) - {hero_idx, raises[-1]}
                if callers:
                    reduced = ["F" if i in callers else token for i, token in enumerate(prefix)]
                    fallback = dict(base, preflop_actions="-".join(reduced))
            spots.append({
                "street": "preflop", "header": f"【Preflop — {label}】",
                "params": dict(base, preflop_actions="-".join(prefix)),
                "solver_hero_pos": solver_hero_pos,
                "action_desc": f"  → 實際行動: {display_hero_pos} {code}（solver code: {code}）",
                "taken_code": code, "depth_caveat": None, "hu_fallback_params": fallback,
            })
        if code == "F":
            active.pop(cursor)
        else:
            cursor += 1

    if spots:
        return spots, True
    # H3428: replay all-in actors before assuming a missing response belongs to hero.
    prefix = _preflop_omitted_response_prefix(pf_parts, num_players, hero_idx)
    raises = [i for i, token in enumerate(pf_parts) if token.startswith(("R", "AI"))]
    if prefix and raises and raises[-1] > hero_idx:
        label = "Facing 4-bet" if len(raises) >= 3 else "Facing 3-bet"
        if _is_preflop_allin_code(pf_parts[raises[-1]]):
            label = "Facing all-in"
        spots.append({
            "street": "preflop", "header": f"【Preflop — {label}】",
            "params": dict(base, preflop_actions=prefix),
            "solver_hero_pos": solver_hero_pos, "action_desc": None, "depth_caveat": None,
        })
    return spots, False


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


def _playable_flop(game, depth, stacks, line, board, *, fixed, hero_stack,
                   hero_combo, position, select_tree):
    """Try deeper trees only when the current flop has no actions."""
    probe = get_next_actions(**tree_params(game, depth, stacks), preflop_actions=line, board=board)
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
        normalized = _normalize_preflop_actions(line, tree, new_depth)
        params = dict(**tree_params(tree, new_depth), preflop_actions=normalized, board=board)
        probe = get_next_actions(**params)
        if not probe or not probe["next_actions"].get("available_actions"):
            continue
        if hero_combo is not None:
            root = get_spot_solution(**params)
            if root and not _combo_idx_in_player_range(root, position, hero_combo):
                continue
        return tree, new_depth, normalized
    return None


def _recover_preflop(hero_spots, solutions, fetch, multiway_note, *, fixed,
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


def _recover_rare_bets(hero_spots, solutions, fetch, solver_hero_pos, hero_hand):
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


def _offrange_after_snap(hero_spots, solutions, solver_hero_pos, hero_combo_idx):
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


def _grade_first_raise(first, solution, verdict_pf_parts, hero_idx, hero_hand,
                       solver_hero_pos, display_hero_pos, hero_continuation_seen):
    # Explicitly grade an open misrepresented as a limp (H3471) and a
    # terminal re-raise where the hero has no continuation decision (H3510).
    actual = verdict_pf_parts[hero_idx] if hero_idx < len(verdict_pf_parts) else ""
    code = "RAI" if actual.startswith("AI") else actual
    prior = verdict_pf_parts[:hero_idx]
    counters = _player_info(solution, solver_hero_pos).get("simple_hand_counters", {})
    hand_data = counters.get(normalize_hand_name(hero_hand)) or {}
    freqs = hand_data.get("actions_total_frequencies", {})
    open_vs_limp = (all(p == "F" for p in prior) and freqs
                    and max(freqs, key=freqs.get) == "C" and float(freqs["C"] or 0) >= .80)
    terminal_raise = ("taken_code" not in first and not hero_continuation_seen
                      and any(p.startswith(("R", "AI")) for p in prior))
    if (actual.startswith(("R", "AI")) and (open_vs_limp or terminal_raise)
            and any(a.get("action", {}).get("code") == code for a in solution.get("action_solutions", []))):
        first["taken_code"] = code
        first["action_desc"] = f"  → 實際行動: {display_hero_pos} {actual}（solver code: {code}）"


def _retry_open(spot, solution, fetch, select_tree, hero_hand, line, seat, game, depth):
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


def _recover_postflop(hero_spots, solutions, fetch, select_tree, hero_hand, hero_combo_idx,
                      gametype, depth, preflop_actions, streets):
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
            renorm_pf = _normalize_preflop_actions(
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
        turn_board = first_board + (streets[1].get("card", "") if len(streets) > 1 else "")
        river_board = turn_board + (streets[2].get("card", "") if len(streets) > 2 else "")
        for i, spot in enumerate(hero_spots):
            if spot["street"] == "preflop":
                continue
            retry = dict(spot["params"], **tree_params(try_gametype, try_depth),
                         preflop_actions=renorm_pf)
            codes = _rederive_postflop_codes(
                retry, first_board, turn_board, river_board,
                *(retry.get(key, "") for key in empty_actions),
            )
            retry.update(zip(empty_actions, codes))
            # A raise snapped to a call at shallow depth may now be legal.
            desc = spot.get("action_desc") or ""
            if spot.get("taken_code") in ("C", "X") and " R" in desc and "bb" in desc:
                import re
                probe = get_next_actions(**retry) or {}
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


def _run_analysis(hand: dict) -> dict:
    """Core analysis: walk hand, discover bet codes, fetch spot solutions.

    Returns structured data with both formatted text and raw solutions
    for caching and follow-up queries.
    """
    t0 = time.time()
    solution_size = hand.get("solution_size", "multi")
    validate_solution_size(hand, solution_size)
    if solution_size == "single":
        # Keep the physical seating rules until the eight-seat line is built.
        hand = {**hand, "gametype": "MTTGeneral"}
    if hand.get("no_hero_hand"):
        hand = {**hand, "hero_hand": ""}
    hand = _normalize_positions(hand)
    gametype = hand.get("gametype", "MTTGeneral")
    declared_players = int(
        hand.get("players_at_table") or hand.get("num_players") or 0
    )
    if (
        gametype == "MTTGeneral"
        and declared_players == 2
        and hand.get("game_format") != "cash"
    ):
        # Parser/OCR inputs use MTTGeneral as their generic tournament default.
        # A physical two-player table is nevertheless a different GTOW tree:
        # SB/Button acts first preflop but is IP postflop, so padding R2-C into
        # the 8-max fold-to-SB-open node reverses the postflop positions (H3834).
        gametype = "MTTHUGeneral"
        hand = dict(hand)
        hand["gametype"] = gametype

    # Missing post-flop depth must be recovered from a decisive terminal all-in
    # or rejected.  Never fabricate a tree from ``open_size * 10``: H3838's
    # ordinary 2.5bb open silently became a fake 25bb stack despite a 53.2bb
    # river shove.  The legacy approximation remains preflop-only.
    if "effective_bb" not in hand or hand["effective_bb"] is None:
        hand["effective_bb"] = _resolve_missing_effective_bb(hand)

    depth = nearest_depth(hand["effective_bb"])
    hero_pos = hand["hero_position"]
    hero_hand_raw = hand["hero_hand"]
    hero_hand = normalize_hand_name(hero_hand_raw)
    no_hero_hand = hand.get("no_hero_hand", False)
    # Compute 1326-combo index for exact postflop lookup (e.g. Ah6h vs generic A6s)
    hero_combo_idx = combo_index_for_hand(hero_hand_raw)
    hand, streets, board_approx_notes = _canonicalize_hand_board_cards(hand)
    hand, streets, nine_max_meta = _map_9max_mtt_to_solver_tree(hand, streets)
    hero_pos = hand["hero_position"]
    display_hero_pos = nine_max_meta["physical_hero"] if nine_max_meta else hero_pos

    # Determine position order based on number of players
    # Prefer players_at_table (explicitly set) over len(player_stacks)
    # (OCR may detect extra stacks from pot values or non-player text)
    num_players = hand.get("players_at_table", 0) or hand.get("num_players", 0)
    if not num_players:
        num_players = len(hand.get("player_stacks", []))
    if not num_players:
        # MTTGeneral always uses 8 positions in GTO Wizard API. Default to 8
        # to avoid position misalignment when preflop_actions are incomplete
        # (e.g. hero SB hasn't acted → only 6 actions for an 8-max table).
        # Genuine smaller tables should specify players_at_table explicitly.
        if gametype == "MTTGeneral":
            num_players = 8
        else:
            parts = hand["preflop_actions"].split("-")
            num_raises = sum(1 for p in parts if p.startswith("R") or p.startswith("AI"))
            num_players = len(parts) - max(0, num_raises - 1)
            num_players = max(2, min(9, num_players))

    # Cash game support: resolve gametype and depth
    is_cash = hand.get("game_format") == "cash"
    if is_cash:
        gametype = CASH_GAMETYPES.get(num_players, "Cash6mGeneral_6mNL100R2")
        depth = nearest_cash_depth(hand["effective_bb"])

    # H3511: reconcile callers while flop seats still match the physical table.
    _reconciled_pf, _pf_changed = _reconcile_preflop_with_streets(
        hand["preflop_actions"], streets, hero_pos, _get_position_order(num_players),
    )
    if _pf_changed:
        hand = dict(hand)
        hand["preflop_actions"] = _reconciled_pf

    # Pad preflop actions and stacks to match target table size.
    # - MTTGeneral (chip EV): always pad to 8 positions
    # - ICM: pad to players_at_table (e.g., 5 given stacks at 8-max FT → pad to 8)
    is_icm = hand.get("tournament_type") == "icm"
    if is_icm:
        target_players = hand.get("players_at_table", num_players)
    elif gametype == "MTTGeneral":
        target_players = 8
    else:
        target_players = num_players

    # Padding only adds folds. Compute node depths against physical stacks first.
    matched = match_single_stacks(hand)
    node_depths = None if matched else _build_hero_spot_depths(
        hand, is_icm=is_icm, is_cash=is_cash, num_players=num_players,
    )
    physical_num_players = num_players
    actual_preflop_for_pot = hand["preflop_actions"]

    hero_preflop_idx_override = None
    # H3490: deep links pad the table independently, so retain the raw line.
    deeplink_raw_preflop = nine_max_meta["raw_preflop"] if nine_max_meta else None
    deeplink_raw_players = nine_max_meta["raw_players"] if nine_max_meta else None
    if target_players > num_players:
        pad_count = target_players - num_players
        original_pos_order = _get_position_order(num_players)
        if hero_pos in original_pos_order:
            hero_preflop_idx_override = pad_count + original_pos_order.index(hero_pos)
        padding = "-".join(["F"] * pad_count)
        deeplink_raw_preflop = hand["preflop_actions"]
        deeplink_raw_players = num_players
        hand = dict(hand)  # shallow copy to avoid mutating original
        hand["preflop_actions"] = padding + "-" + hand["preflop_actions"]
        if hand.get("player_stacks"):
            hand["player_stacks"] = [0] * pad_count + hand["player_stacks"]
        num_players = target_players

    pos_order = _get_position_order(num_players)
    hero_preflop_idx = (
        hero_preflop_idx_override
        if hero_preflop_idx_override is not None and hero_preflop_idx_override < len(pos_order)
        else pos_order.index(hero_pos)
    )
    solver_hero_pos = pos_order[hero_preflop_idx]
    select_tree = partial(select_mtt_analysis_gametype, first_in_position=solver_hero_pos,
                          preflop_actions=hand["preflop_actions"], players_at_table=num_players)

    allin_effective = _preflop_allin_effective_bb(hand, solver_hero_pos, pos_order)
    # A shove can also land post-flop (H3660): take the tighter of the pre-flop
    # and post-flop all-in caps so a flop/turn/river jam is not solved at the
    # deep raw-effective_bb depth.
    postflop_allin = _postflop_allin_effective_bb(hand, hero_pos, pos_order)
    if postflop_allin and (allin_effective is None or postflop_allin < allin_effective):
        allin_effective = postflop_allin
    if allin_effective and allin_effective < float(hand["effective_bb"]) - 0.5:
        hand = dict(hand)
        hand["effective_bb"] = allin_effective
        depth = (nearest_cash_depth(allin_effective) if is_cash
                 else nearest_depth(allin_effective))

    if not is_cash and not is_icm:
        tree = matched or resolve_mtt_tree(
            gametype, float(depth) - 0.125, solution_size,
            first_in_position=solver_hero_pos,
            preflop_actions=hand["preflop_actions"], players_at_table=num_players,
        )
        gametype, depth = tree.gametype, tree.depth

    # Keep an asymmetric distribution fixed across all decisions.
    solver_stacks = matched.stacks if matched else ""
    icm_note = ""
    icm_solver_average_bb = None
    if is_icm:
        params = resolve_icm_stacks(hand, hero_preflop_idx, num_players)
        gametype = params["gametype"]
        depth = params["depth"]
        solver_stacks = params["stacks"]
        icm_note = params["approximation_note"]
        icm_solver_average_bb = params.get("solver_average_bb")

    # For ICM preflop_only modes, postflop falls back to chip EV
    # For cash, use the same cash gametype throughout
    if is_cash:
        chipev_gametype = gametype
        chipev_depth = depth
    else:
        chipev_gametype = (
            "MTTHUGeneral" if physical_num_players == 2 else "MTTGeneral"
        )
        chipev_depth = nearest_depth(hand["effective_bb"])
        chipev_gametype = select_mtt_analysis_gametype(
            chipev_gametype, float(chipev_depth) - 0.125,
            first_in_position=solver_hero_pos,
            preflop_actions=hand["preflop_actions"], players_at_table=num_players,
        )
        if is_icm and gametype == "MTTGeneral":
            # ICM mode discovery can explicitly fall back to Chip EV.
            gametype = chipev_gametype
            depth = chipev_depth
            solver_stacks = ""

    # Detect multiway and simplify to heads-up if needed
    raw_preflop = hand["preflop_actions"]
    multiway_note = ""
    depth_escalation_note = ""
    multiway_positions = None  # set of 2 positions if multiway simplified
    original_depth = depth  # preserve for preflop open spot (before multiway adjustment)
    if not matched:
        simplified_preflop, adjusted_depth, multiway_note, multiway_positions = _simplify_multiway(
            hand, hero_pos, gametype if not is_icm else chipev_gametype,
            depth if not is_icm else chipev_depth,
        )
    if multiway_note:
        raw_preflop = simplified_preflop
        if not is_icm:
            depth = adjusted_depth
        chipev_depth = adjusted_depth

    if multiway_positions:
        streets = heads_up_streets(streets, multiway_positions, hero_pos)

    # Match sizes against the physical pot including antes, even if the solver
    # normalized the open or simplified a multiway line (H2767, H3432).
    ante_per_player = (
        0.0 if is_cash
        else float(hand.get("ante_per_player", hand.get("ante_bb", 0.125)))
    )
    actual_pot = _compute_preflop_pot(
        actual_preflop_for_pot,
        hand["effective_bb"],
        num_players=physical_num_players,
        ante_per_player=ante_per_player,
    )

    # Normalize preflop actions on the selected tree.
    preflop_actions = _normalize_preflop_actions(
        raw_preflop, gametype, depth, stacks=solver_stacks,
    )

    # ── Phase 1: Walk hand, discover bet codes, collect hero spots ──
    hero_spots = []

    # Before anyone calls, the eventual caller cannot cap the opener's depth.
    preflop_before = _preflop_before_index(preflop_actions, hero_preflop_idx)
    hero_is_opening = all(
        token in ("F", "") for token in preflop_before.split("-") if token
    )
    preflop_depth = original_depth if multiway_note else depth
    pf_parts = preflop_actions.split("-")
    verdict_pf_parts = pf_parts
    hero_idx = hero_preflop_idx
    hero_opened_unopened = (
        hero_is_opening
        and hero_idx < len(pf_parts)
        and pf_parts[hero_idx].startswith(("R", "AI"))
    )
    if (not is_icm and not multiway_note and node_depths
            and node_depths.get("nodes")):
        # The first hero action may face an open/jam rather than be an RFI.
        # Use its resolved aggressor-bound depth as well as continuation depths.
        preflop_depth = float(node_depths["nodes"][0]["depth"])
    # A later jam caps the call depth, not the earlier opening decision.
    opening_depth = preflop_depth
    if hero_opened_unopened and not is_icm and not matched:
        if allin_effective and node_depths and not multiway_note and node_depths.get("open"):
            opening_depth = float(node_depths["open"]["depth"])
        elif not allin_effective and not node_depths:
            hero_stack = hand.get("hero_starting_stack")
            stacks = hand.get("player_stacks") or []
            if not hero_stack and len(stacks) == num_players and hero_idx < len(stacks):
                hero_stack = stacks[hero_idx]
            if hero_stack and hero_stack > hand.get("effective_bb", 0):
                opening_depth = nearest_depth(hero_stack)
    if opening_depth != preflop_depth:
        renorm = _normalize_preflop_actions(hand["preflop_actions"], gametype, opening_depth)
        preflop_before = _preflop_before_index(renorm, hero_idx)
        preflop_depth = opening_depth

    # H3511: query the actual preflop overcall before the simplified HU fallback.
    # A recast opener has no matching real preflop decision.
    preflop_stacks = tree_params(gametype, preflop_depth, solver_stacks).get("stacks", solver_stacks)
    preflop_hu_fallback = None
    if multiway_note and MULTIWAY_REAL_STRUCTURE_MARKER in multiway_note:
        try:
            real_norm = _normalize_preflop_actions(
                hand["preflop_actions"], gametype, preflop_depth, stacks=solver_stacks)
            real_before = _preflop_before_index(real_norm, hero_preflop_idx)
            collapsed_norm = _normalize_preflop_actions(
                raw_preflop, gametype, preflop_depth, stacks=solver_stacks)
            collapsed_before = _preflop_before_index(collapsed_norm, hero_preflop_idx)
        except Exception:
            real_before = collapsed_before = None
        if real_before and collapsed_before and real_before != collapsed_before:
            preflop_before = real_before
            verdict_pf_parts = real_norm.split("-")
            preflop_hu_fallback = dict(
                gametype=gametype, depth=preflop_depth, stacks=preflop_stacks,
                preflop_actions=collapsed_before)

    preflop_spot_gametype = gametype
    if not is_icm and not is_cash:
        preflop_spot_gametype = select_tree(gametype, float(preflop_depth) - .125)
        if preflop_spot_gametype != gametype:
            renorm = _normalize_preflop_actions(
                hand["preflop_actions"], preflop_spot_gametype, preflop_depth)
            preflop_before = _preflop_before_index(renorm, hero_preflop_idx)
            if preflop_hu_fallback:
                preflop_hu_fallback["gametype"] = preflop_spot_gametype

    hero_spots.append({
        "street": "preflop",
        "header": "【Preflop】",
        "params": dict(gametype=preflop_spot_gametype, depth=preflop_depth, stacks=preflop_stacks,
                       preflop_actions=preflop_before),
        "solver_hero_pos": solver_hero_pos,
        "action_desc": None,
        "hu_fallback_params": preflop_hu_fallback,
    })

    continuations, hero_continuation_seen = _preflop_continuations(
        pf_parts, num_players, hero_idx, solver_hero_pos, display_hero_pos, gametype, depth, solver_stacks,
    )
    hero_spots.extend(continuations)

    board = ""
    actions = {f"{street}_actions": "" for street in STREET_NAMES}
    chipev_preflop = preflop_actions  # default; overridden for ICM on flop
    all_in_resolved = False  # True after an all-in is called — no further betting

    # Check if preflop ended with all-in called
    _raw_pf_parts = hand["preflop_actions"].split("-")
    if len(_raw_pf_parts) >= 2 and _raw_pf_parts[-1] == "C":
        prev = _raw_pf_parts[-2]
        if prev == "AI" or prev.startswith("AI") and prev[2:].replace(".", "", 1).isdigit():
            all_in_resolved = True

    # Track action strings at each street boundary (for hypothetical queries)
    street_states = {}

    for street_idx, street in enumerate(streets):
        street_name = STREET_NAMES[street_idx]
        action_key = f"{street_name}_actions"
        if all_in_resolved:
            break
        if street_idx == 0:
            board = street.get("board") or street.get("cards") or street.get("card", "")
            street_header = f"【Flop: {cards_to_emoji(board)}】"
        else:
            card = street.get("card") or street.get("cards", "")
            board += card
            street_header = f"【{street_name.capitalize()}: {cards_to_emoji(card)}（Board: {cards_to_emoji(board)}）】"

        acts = street.get("actions")
        has_later = any(s.get("actions") for s in streets[street_idx + 1:])
        if not acts and has_later:
            actions[action_key] = "X-X"
            continue
        if not acts and not no_hero_hand:
            continue

        street_states[street_name] = {"board": board, **actions}
        # Postflop uses chip EV for ICM modes (preflop_only)
        post_gametype = chipev_gametype if is_icm else gametype
        post_depth = chipev_depth if is_icm else depth
        # Normalize preflop for chip EV context (only once on flop)
        if is_icm and street_idx == 0:
            chipev_preflop = _normalize_preflop_actions(
                hand["preflop_actions"], chipev_gametype, chipev_depth,
            )
        if not acts:
            hero_spots.append({
                "street": street_name, "header": street_header,
                "params": {
                    **tree_params(post_gametype, post_depth, solver_stacks),
                    "preflop_actions": chipev_preflop if is_icm else preflop_actions,
                    **street_states[street_name],
                },
                "solver_hero_pos": solver_hero_pos, "action_desc": None,
            })
            continue

        # A parser may omit hero's only response to the last bet.
        if acts[-1]["action"] not in ("X", "F") and not any(a["position"] == hero_pos for a in acts):
            acts.append({"position": hero_pos, "action": "C", "size": acts[-1].get("size", 0)})

        post_preflop = chipev_preflop if is_icm else preflop_actions
        if street_idx == 0:
            selected = _playable_flop(
                post_gametype, post_depth, solver_stacks, post_preflop, board,
                fixed=bool(matched), hero_stack=hand.get("hero_starting_stack") if multiway_positions else None,
                hero_combo=None if no_hero_hand else hero_combo_idx,
                position=solver_hero_pos, select_tree=select_tree,
            )
            if selected:
                current_bb = float(post_depth) - .125
                post_gametype, post_depth, post_preflop = selected
                depth_escalation_note = (
                    f"⚠ Postflop 深度升級: {current_bb:.0f}bb 無翻後解，"
                    f"已改用 {post_depth - .125:.0f}bb solver（深度近似，SPR 相關結論請保守解讀）"
                )
                if is_icm:
                    chipev_gametype, chipev_depth, chipev_preflop = selected
                else:
                    gametype, depth, preflop_actions = selected

        spots, actions[action_key], actual_pot, all_in_resolved = replay_street(
            acts, street=street_name, header=street_header,
            params={**tree_params(post_gametype, post_depth, solver_stacks),
                    "preflop_actions": post_preflop, **street_states[street_name]},
            hero=hero_pos, solver_position=solver_hero_pos, display_position=display_hero_pos,
            pot=actual_pot, next_actions=get_next_actions,
        )
        hero_spots.extend(spots)
        if has_later and not all_in_resolved and actions[action_key] == "X":
            actions[action_key] = "X-X"

    # A final check can leave a pending hero decision without an action token.
    last_actions = streets[-1].get("actions", []) if streets else []
    if (last_actions and not all_in_resolved
            and not any(a["position"] == hero_pos for a in last_actions)):
        params = dict(
            **tree_params(chipev_gametype if is_icm else gametype, chipev_depth if is_icm else depth, solver_stacks),
            preflop_actions=chipev_preflop if is_icm else preflop_actions,
            board=board,
        )
        for street in STREET_NAMES[:len(streets)]:
            key = f"{street}_actions"
            params[key] = actions[key]
        card = streets[-1].get("card") or board
        hero_spots.append({
            "street": street_name,
            "header": f"{street_name.capitalize()}: {cards_to_emoji(card)}",
            "params": params,
            "solver_hero_pos": solver_hero_pos,
            "action_desc": "→ Hero 的決策點",
            "taken_code": None,
            "street_actions_before_hero": [
                {"position": a.get("position"), "action": a.get("action"), "size": a.get("size", 0)}
                for a in last_actions
            ],
        })

    t_phase1 = time.time()

    # ── Phase 2: Fetch all spot solutions in parallel ──
    # Propagate thread-local user token into executor threads
    from src.gtow.api import _thread_local as _gto_tl
    _parent_token = getattr(_gto_tl, "access_token", None)
    _parent_client_id = getattr(_gto_tl, "client_id", None)
    _parent_user_id = getattr(_gto_tl, "user_id", None)

    def _fetch_with_token(params, bypass_cache: bool = False):
        return _run_with_gto_token(
            _parent_token,
            get_spot_solution,
            parent_client_id=_parent_client_id,
            parent_user_id=_parent_user_id,
            **params,
            bypass_cache=bypass_cache,
        )

    with ThreadPoolExecutor(max_workers=len(hero_spots)) as executor:
        solutions = list(executor.map(_fetch_with_token, (spot["params"] for spot in hero_spots)))

    multiway_note, icm_fallback_note = _recover_preflop(
        hero_spots, solutions, _fetch_with_token, multiway_note,
        fixed=bool(matched), chip_game=chipev_gametype if is_icm else None,
        chip_depth=chipev_depth if is_icm else depth, hero_stack=hand.get("hero_starting_stack"),
        prefix=_preflop_before_index(preflop_actions, hero_preflop_idx),
    )
    gto_line_note = "" if no_hero_hand else _recover_rare_bets(
        hero_spots, solutions, _fetch_with_token, solver_hero_pos, hero_hand,
    )

    offrange_note = ""
    if not matched and not is_icm and not no_hero_hand:
        if solutions[0] is not None:
            solutions[0] = _retry_open(
                hero_spots[0], solutions[0], _fetch_with_token, select_tree, hero_hand,
                preflop_actions, hero_idx, preflop_spot_gametype, preflop_depth,
            )
        if hero_combo_idx is not None:
            offrange_note = _recover_postflop(
                hero_spots, solutions, _fetch_with_token, select_tree, hero_hand, hero_combo_idx,
                gametype, depth, preflop_actions, streets,
            )

    offrange_no_solver_idxs = _offrange_after_snap(
        hero_spots, solutions, solver_hero_pos, hero_combo_idx,
    )
    if not no_hero_hand and solutions[0]:
        _grade_first_raise(
            hero_spots[0], solutions[0], verdict_pf_parts, hero_idx, hero_hand,
            solver_hero_pos, display_hero_pos, hero_continuation_seen,
        )

    t_phase2 = time.time()

    result = {
        "hand": hand,
        "solution_size": solution_size,
        "stacks": solver_stacks,
        **tree_params(gametype, depth, solver_stacks),
        "single_stack_note": matched.note if matched else "",
        "is_icm": is_icm,
        "icm_solver_average_bb": icm_solver_average_bb,
        "multiway_note": multiway_note,
        "hero_position": display_hero_pos,
        "hero_hand": hero_hand,
        "no_hero_hand": no_hero_hand,
        "preflop_actions": preflop_actions,
        "street_states": street_states,
        "final_actions": actions,
        "hero_spots": hero_spots,
        "solutions": solutions,
        # Un-padded preflop + physical table size for the GTOW deep-link
        # resolver (None unless analyze padded to the 8-max tree). See H3490.
        "deeplink_raw_preflop": deeplink_raw_preflop,
        "deeplink_raw_players": deeplink_raw_players,
    }
    result["text"], result["text_compact"] = format_analysis(
        result, solver_hero_pos=solver_hero_pos, pos_order=pos_order,
        hero_preflop_idx=hero_preflop_idx, raw_preflop=raw_preflop,
        is_cash=is_cash, num_players=num_players, nine_max_meta=nine_max_meta,
        chipev_depth=chipev_depth, icm_note=icm_note, icm_fallback_note=icm_fallback_note,
        board_approx_notes=board_approx_notes, offrange=offrange_no_solver_idxs,
        solver_notes=[n for n in (result["single_stack_note"], depth_escalation_note, gto_line_note, offrange_note) if n],
        timing=(f"⏱ Discovery: {t_phase1 - t0:.1f}s | Analysis: {t_phase2 - t_phase1:.1f}s"
                f" | Total: {t_phase2 - t0:.1f}s"),
    )
    if solution_size == "single":
        for key in ("text", "text_compact"):
            result[key] = "MTT ChipEV · Single Size\n" + result[key]
    return result


def analyze_hand(hand: dict) -> str:
    """Run full multi-street analysis and return natural language summary."""
    return _run_analysis(hand)["text"]


def analyze_hand_full(hand: dict) -> dict:
    """Run full analysis and return structured data for caching.

    Returns dict with keys:
        text: formatted natural language summary
        gametype, depth, hero_position, hero_hand, preflop_actions
        street_states: {flop/turn/river: {board, flop_actions, turn_actions, river_actions}}
        hero_spots: list of {street, params, ...} per hero decision
        solutions: list of raw spot-solution API responses (parallel to hero_spots)
    """
    try:
        result = _run_analysis(hand)
    except EffectiveStackUnknownError:
        # Fail closed before any solver request.  The bot's existing hard-stop
        # path renders the validator warning and refuses GTO/coaching, while
        # CLI/library callers receive an explicit structured result instead of
        # a plausible-looking analysis at an invented depth.
        validation = _build_validation(hand)
        warning = (
            validation.get("user_warning")
            or "⚠️ 無法可靠辨識有效籌碼；修正前不提供 GTO 判定。"
        )
        return {
            "text": warning,
            "text_compact": warning,
            "hand": hand,
            "gametype": hand.get("gametype", "MTTGeneral"),
            "solution_size": hand.get("solution_size", "multi"),
            "depth": None,
            "stacks": "",
            "is_icm": hand.get("tournament_type") == "icm",
            "hero_position": hand.get("hero_position"),
            "hero_hand": normalize_hand_name(hand.get("hero_hand", "")),
            "no_hero_hand": hand.get("no_hero_hand", False),
            "preflop_actions": hand.get("preflop_actions", ""),
            "street_states": {},
            "final_actions": {
                "flop_actions": "", "turn_actions": "", "river_actions": "",
            },
            "hero_spots": [],
            "solutions": [],
            "deeplink_raw_preflop": None,
            "deeplink_raw_players": None,
            "validation": validation,
        }

    # H3660: validate the repaired hand that was graded, not the incomplete input.
    validation_hand, _, _ = _canonicalize_hand_board_cards(hand)
    validation = _build_validation(validation_hand)
    result["validation"] = validation

    # Cash-game fallback: if all spot solutions came back None (typically a 403
    # from a subscription that doesn't cover the cash solver tree), retry as
    # MTTGeneral at the same effective depth. Users who only have the MTT
    # subscription routinely describe 100bb deep scenarios without specifying
    # a tournament context, which the parser classifies as cash.
    is_cash = hand.get("game_format") == "cash"
    solutions = result.get("solutions") or []
    if (
        is_cash
        and solutions
        and all(s is None for s in solutions)
        and hand.get("tournament_type") != "icm"
    ):
        mtt_hand = dict(hand)
        mtt_hand["game_format"] = "mtt"
        mtt_result = _run_analysis(mtt_hand)
        mtt_solutions = mtt_result.get("solutions") or []
        if any(s is not None for s in mtt_solutions):
            note = "⚠ Cash 牌型無對應 solver 解（可能訂閱未涵蓋 Cash 6-max），已自動改用 MTT 100bb 參考"
            mtt_result["text"] = note + "\n\n" + mtt_result.get("text", "")
            mtt_result["validation"] = validation
            return mtt_result

    return result


def _build_validation(hand: dict) -> dict:
    """Replay ``hand`` through the rules validator; return a serializable report.

    Pure + defensive: any validator error degrades to "ok" so analysis is never
    blocked by the safety net itself.
    """
    try:
        from src.hands.validator import validate_hand, user_warning, to_parser_feedback

        report = validate_hand(hand)
        if report.hard:
            import logging
            logging.getLogger(__name__).warning(
                "[hand_validator] hard-invalid parse reached analysis: %s",
                "; ".join(f"{i.code}@{i.street}:{i.message}" for i in report.hard))

        def _ser(i):
            return {"code": i.code, "severity": i.severity, "street": i.street,
                    "action_index": i.action_index, "positions": i.positions,
                    "message": i.message, "repair_hint": i.repair_hint}

        return {
            "ok": report.ok,
            "hard": [_ser(i) for i in report.hard],
            "soft": [_ser(i) for i in report.soft],
            "user_warning": user_warning(report),
            "parser_feedback": to_parser_feedback(report),
        }
    except Exception as e:  # never let the validator block analysis
        import logging
        logging.getLogger(__name__).warning("[hand_validator] validation skipped: %s", e)
        return {"ok": True, "hard": [], "soft": [], "user_warning": "",
                "parser_feedback": ""}
