"""Analyze a poker hand against GTO Wizard solutions."""

import time
from concurrent.futures import ThreadPoolExecutor
from functools import partial

from src.gtow.api import (
    current_identity, token_scope, get_spot_solution, get_next_actions,
    find_closest_action, find_closest_nonallin_preflop_action,
    find_unique_nonallin_raise, nearest_depth,
    nearest_cash_depth,
)
from src.solver.strategy import (
    normalize_hand_name, combo_index_for_hand,
)
from src.hands.betting import _compute_preflop_pot
from src.solver.recovery import (
    playable_flop, recover_postflop,
    recover_preflop, recover_rare_bets, offrange_after_snap, retry_open,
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
    match_single_stacks, resolve_mtt_tree,
    select_mtt_analysis_gametype, single_allin_code, tree_params, validate_solution_size,
)
from src.hands.report import format_analysis
from src.solver.preflop import grade_first_raise, preflop_continuations
from src.solver.street import replay_postflop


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
    return "-".join(preflop_actions.split("-")[:hero_idx])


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

    continuations, hero_continuation_seen = preflop_continuations(
        pf_parts, num_players, hero_idx, solver_hero_pos, display_hero_pos, gametype, depth, solver_stacks,
    )
    hero_spots.extend(continuations)

    post_game, post_depth = (chipev_gametype, chipev_depth) if is_icm else (gametype, depth)
    post_tree = tree_params(post_game, post_depth, solver_stacks)
    post_tree["preflop_actions"] = preflop_actions

    def flop_tree(board, has_actions):
        line = post_tree["preflop_actions"]
        if is_icm:
            line = _normalize_preflop_actions(hand["preflop_actions"], post_game, post_depth)
        selected = None
        if has_actions:
            selected = playable_flop(
                post_game, post_depth, solver_stacks, line, board,
                fixed=bool(matched), hero_stack=hand.get("hero_starting_stack") if multiway_positions else None,
                hero_combo=None if no_hero_hand else hero_combo_idx,
                position=solver_hero_pos, select_tree=select_tree,
                normalize=_normalize_preflop_actions, next_actions=get_next_actions, fetch=get_spot_solution,
            )
        if not selected:
            return {**post_tree, "preflop_actions": line}, None
        game, bucket, line = selected
        return {**tree_params(game, bucket, solver_stacks), "preflop_actions": line}, selected

    post_spots, actions, street_states, selected = replay_postflop(
        streets, hand["preflop_actions"], hero=hero_pos, solver_position=solver_hero_pos,
        display_position=display_hero_pos, no_hero_hand=no_hero_hand, pot=actual_pot,
        tree=post_tree, flop_tree=flop_tree, next_actions=get_next_actions,
    )
    hero_spots.extend(post_spots)
    if selected:
        depth_escalation_note = (
            f"⚠ Postflop 深度升級: {float(post_depth) - .125:.0f}bb 無翻後解，"
            f"已改用 {selected[1] - .125:.0f}bb solver（深度近似，SPR 相關結論請保守解讀）"
        )
        if is_icm:
            chipev_gametype, chipev_depth, _ = selected
        else:
            gametype, depth, preflop_actions = selected

    t_phase1 = time.time()

    # ── Phase 2: Fetch all spot solutions in parallel ──
    # Propagate thread-local user token into executor threads
    parent = current_identity()

    def _fetch_with_token(params, bypass_cache: bool = False):
        with token_scope(*parent):
            return get_spot_solution(**params, bypass_cache=bypass_cache)

    with ThreadPoolExecutor(max_workers=len(hero_spots)) as executor:
        solutions = list(executor.map(_fetch_with_token, (spot["params"] for spot in hero_spots)))

    multiway_note, icm_fallback_note = recover_preflop(
        hero_spots, solutions, _fetch_with_token, multiway_note,
        fixed=bool(matched), chip_game=chipev_gametype if is_icm else None,
        chip_depth=chipev_depth if is_icm else depth, hero_stack=hand.get("hero_starting_stack"),
        prefix=_preflop_before_index(preflop_actions, hero_preflop_idx),
    )
    gto_line_note = "" if no_hero_hand else recover_rare_bets(
        hero_spots, solutions, _fetch_with_token, solver_hero_pos, hero_hand,
    )

    offrange_note = ""
    if not matched and not is_icm and not no_hero_hand:
        if solutions[0] is not None:
            solutions[0] = retry_open(
                hero_spots[0], solutions[0], _fetch_with_token, select_tree, hero_hand,
                preflop_actions, hero_idx, preflop_spot_gametype, preflop_depth,
            )
        if hero_combo_idx is not None:
            offrange_note = recover_postflop(
                hero_spots, solutions, _fetch_with_token, select_tree, hero_hand, hero_combo_idx,
                gametype, depth, preflop_actions, streets,
                normalize=_normalize_preflop_actions, next_actions=get_next_actions,
            )

    offrange_no_solver_idxs = offrange_after_snap(
        hero_spots, solutions, solver_hero_pos, hero_combo_idx,
    )
    if not no_hero_hand and solutions[0]:
        grade_first_raise(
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
