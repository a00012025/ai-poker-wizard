#!/usr/bin/env python3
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
import argparse
import json
import time
from concurrent.futures import ThreadPoolExecutor
from itertools import product

from gto_api import (
    get_spot_solution, get_next_actions,
    find_closest_action, find_closest_nonallin_preflop_action,
    find_closest_action_postflop,
    find_unique_nonallin_raise, nearest_depth,
    nearest_cash_depth,
)
from gto_formatter import (
    normalize_hand_name, combo_index_for_hand, _combo_idx_in_player_range, _player_info,
)
from hand_betting import (
    _compute_preflop_pot, _solver_action_pot_pct, resolve_postflop_raise,
)
from hand_depth import (
    EffectiveStackUnknownError, _build_hero_spot_depths, _preflop_allin_effective_bb,
    _postflop_allin_effective_bb, _resolve_missing_effective_bb, resolve_icm_stacks,
)
from hand_input import (
    _get_position_order, _map_9max_mtt_to_solver_tree, _normalize_positions,
    _canonicalize_hand_board_cards,
)
from hand_multiway import (
    MULTIWAY_REAL_STRUCTURE_MARKER, _reconcile_preflop_with_streets,
    _simplify_multiway, heads_up_streets,
)
from solver_tree_policy import (
    higher_mtt_depths, match_single_stacks, resolve_mtt_tree,
    select_mtt_analysis_gametype, single_allin_code, tree_params, validate_solution_size,
)
from hand_report import format_analysis
from card_display import cards_to_emoji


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
    from gto_api import _thread_local as _gto_tl, set_user_token, clear_user_token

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

    # Reconcile mis-seated preflop callers against the flop participants BEFORE
    # padding — while the preflop line, the hero position name, and the street
    # position names are all in the table's own (un-padded) seating. Padding to
    # the 8-max tree shifts seats (a 7-max UTG becomes 8-max UTG+1), so running
    # this after padding would mis-map names to seats (H2581). Fixes parses that
    # fold the hero pre-flop in a single-raised multiway pot (H3511) — otherwise
    # the HU collapse drops hero and every postflop street shows "（無 solver 數據）".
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

    # D1: per-hero-decision-node solver depths, computed from the UN-padded
    # hand (physical seating) so the open-node max-live-cover and facing-node
    # jam depths align with player_stacks. Padding only prepends folds, which
    # leaves the hero decision-node sequence (open, facing, ...) invariant, so
    # this result is consumed safely after padding below. None for ICM / when
    # the resolver opts out — callers fall through to existing behavior.
    matched = match_single_stacks(hand)
    node_depths = None if matched else _build_hero_spot_depths(
        hand, is_icm=is_icm, is_cash=is_cash, num_players=num_players,
    )
    physical_num_players = num_players
    actual_preflop_for_pot = hand["preflop_actions"]

    hero_preflop_idx_override = None
    # Un-padded line kept for the GTOW deep-link resolver, which pads to the
    # 8-max tree itself from players_at_table. Feeding it the padded preflop +
    # the physical players_at_table makes it pad a SECOND time and misplace every
    # actor (H3490). None when no padding happened (the line is already raw).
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

    # Compute actual pot from original preflop for pot-percentage bet matching.
    # Used anywhere the solver normalizes raise sizes differently from the
    # user's actual sizes. Previously gated on multiway only; that missed HU
    # hands at depths where the solver offers sparse raise codes (e.g. 35bb
    # MTTGeneral CO opens R2.2 — user's R2 gets mapped to R2.2, inflating
    # every downstream pot by ~0.7bb, which misroutes a 4.6bb river bet
    # from the 50%-pot bucket to the 36%-pot bucket. H2767 regression.)
    # Include the standard MTT ante so target_pct lines up with the solver's
    # own pot context (which assumes 12.5% ante). Without it, a 67%-pot cbet
    # on a real 5.4bb pot reads as 80% against a 4.5bb actual_pot and lands
    # in the wrong solver bucket (H3432 regression).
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
    display_pot = actual_pot

    # Normalize preflop actions on the selected tree.
    preflop_actions = _normalize_preflop_actions(
        raw_preflop, gametype, depth, stacks=solver_stacks,
    )

    # ── Phase 1: Walk hand, discover bet codes, collect hero spots ──
    hero_spots = []

    # Preflop hero spot (initial open/fold decision)
    # Use hero's OWN stack depth (not effective_bb) for the open decision when available.
    # Reason: effective_bb = min(hero, caller) is retroactive — hero doesn't know who'll call
    # when deciding to open. The solver models uniform stacks, so hero's stack is the best proxy.
    # Fall back to original_depth (from effective_bb) when player_stacks unavailable.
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

    # Multiway (real-structure branch only): query the REAL pre-flop node
    # (cold-callers preserved) for hero's range, not the HU-collapsed line.
    # Post-flop is approximated heads-up, but pre-flop the solver models multiway
    # natively, so hero's decision should reflect the actual money in front of it.
    # H3511: BTN facing LJ-open + CO-call (F-F-R2.3-F-C) 3-bets bigger / flats a
    # different range than facing the open alone (F-F-R2.3-F-F). The collapsed
    # line is kept as a guaranteed-solvable fallback for the rare multiway pre-flop
    # node the solver lacks. Skipped for the recast fallback (hero recast as
    # opener) — there the real node would contradict the recast post-flop line.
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
        preflop_spot_gametype = select_mtt_analysis_gametype(
            gametype, float(preflop_depth) - 0.125,
            first_in_position=solver_hero_pos,
            preflop_actions=hand["preflop_actions"], players_at_table=num_players,
        )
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

        street_first_hero = True
        outstanding_bet = 0
        street_investments = {}
        _prev_allin = False
        _acted_this_street = set()  # track who has acted (for misparsed dup detection)
        # Ordered list of (position, action_code, size) the categorizer needs
        # to distinguish cbet vs facing-donk/probe vs facing-check-raise.
        _street_actions_so_far: list[dict] = []

        # Probe the flop once. Some shallow trees have no postflop solutions.
        if street_idx == 0:
            post_preflop_check = chipev_preflop if is_icm else preflop_actions
            _probe = get_next_actions(
                **tree_params(post_gametype, post_depth, solver_stacks),
                preflop_actions=post_preflop_check, board=board,
            )
            if not matched and _probe and not _probe["next_actions"].get("available_actions"):
                cur_bb = float(post_depth) - 0.125
                higher = higher_mtt_depths(cur_bb)
                hero_stack = hand.get("hero_starting_stack") if multiway_positions else None
                candidates = higher if hero_stack else higher[:3]
                if hero_stack:
                    hero_bb = float(nearest_depth(hero_stack)) - 0.125
                    if hero_bb > cur_bb:
                        candidates = [hero_bb, *higher]
                for try_bb in dict.fromkeys(candidates):
                    try_depth = try_bb + 0.125
                    try_gametype = select_mtt_analysis_gametype(
                        post_gametype, try_bb,
                        first_in_position=solver_hero_pos,
                        preflop_actions=hand["preflop_actions"], players_at_table=num_players,
                    )
                    try_pf = _normalize_preflop_actions(
                        post_preflop_check,
                        try_gametype, try_depth,
                    )
                    _probe2 = get_next_actions(
                        **tree_params(try_gametype, try_depth),
                        preflop_actions=try_pf, board=board,
                    )
                    if _probe2 and _probe2["next_actions"].get("available_actions"):
                        if hero_combo_idx is not None and not no_hero_hand:
                            root_sol = get_spot_solution(
                                **tree_params(try_gametype, try_depth),
                                preflop_actions=try_pf, board=board,
                            )
                            if (
                                root_sol
                                and not _combo_idx_in_player_range(root_sol, solver_hero_pos, hero_combo_idx)
                            ):
                                continue
                        post_depth = try_depth
                        post_gametype = try_gametype
                        # 深度升級是近似（§14.2 大聲失敗）：翻後策略取自另一個
                        # 深度的 solver，SPR 相關結論可能偏移 — 必須進輸出可見。
                        depth_escalation_note = (
                            f"⚠ Postflop 深度升級: {cur_bb:.0f}bb 無翻後解，"
                            f"已改用 {try_bb:.0f}bb solver（深度近似，SPR 相關結論請保守解讀）"
                        )
                        if is_icm:
                            chipev_depth = try_depth
                            chipev_gametype = try_gametype
                            chipev_preflop = try_pf
                        else:
                            depth = try_depth
                            gametype = try_gametype
                            preflop_actions = try_pf
                        break

        for act in street["actions"]:
            pos = act["position"]
            action_type = act["action"]
            target_size = act.get("size", 0)
            pot_fraction = act.get("pot_fraction")
            if not target_size and action_type.startswith(("R", "AI")):
                suffix = action_type[2:] if action_type.startswith("AI") else action_type[1:]
                try:
                    target_size = float(suffix or 0)
                except ValueError:
                    pass

            # OCR can split a showdown/all-in sticker into a second
            # same-player aggressive action immediately after that player has
            # already called the outstanding bet.  A player cannot call and
            # then raise again without an intervening opponent action; dropping
            # the duplicate keeps terminal streets from printing an extra
            # "no solver data" node (H2915 turn).
            if (
                _street_actions_so_far
                and _street_actions_so_far[-1].get("position") == pos
                and _street_actions_so_far[-1].get("action") == "C"
                and action_type not in ("X", "C", "F")
            ):
                prev_size = float(_street_actions_so_far[-1].get("size") or 0)
                if (
                    not target_size
                    or not prev_size
                    or abs(float(target_size) - prev_size) <= 0.1
                ):
                    continue

            # Skip duplicate simple actions from the same position on the
            # same street (e.g., two SB checks).  In multiway pots the LLM
            # sometimes assigns another player's action to the wrong position;
            # the duplicate corrupts the solver action string.
            if pos != hero_pos and action_type == "X" and pos in _acted_this_street:
                continue
            _acted_this_street.add(pos)

            post_preflop = chipev_preflop if is_icm else preflop_actions

            params = dict(
                **tree_params(post_gametype, post_depth, solver_stacks),
                preflop_actions=post_preflop, board=board,
                **actions,
            )
            taken_code = action_type
            if action_type not in ("X", "C", "F"):
                available = get_next_actions(**params)["next_actions"]["available_actions"]
                taken_code = resolve_postflop_raise(
                    available, action_type, target_size, pot_fraction, allin=act.get("allin"),
                    pot=actual_pot, outstanding=outstanding_bet, invested=street_investments.get(pos, 0),
                )

            if pos == hero_pos:
                size_str = (
                    f" {target_size}bb" if target_size
                    else (f" {float(pot_fraction):.0%} pot"
                          if pot_fraction is not None else "")
                )
                # Hero's own size snapping off-tree is an approximation the
                # verdict inherits — surface the magnitude when it exceeds the
                # honesty threshold (same 25% as ledger sizing_snap; §14.2).
                snap_warn = ""
                if target_size and taken_code and taken_code.startswith("R"):
                    try:
                        _snap_bb = float(taken_code[1:])
                        _rel = abs(_snap_bb - target_size) / target_size
                        if _snap_bb > 0 and _rel > 0.25:
                            snap_warn = (f" ⚠ 尺寸樹外：以最近的 {taken_code} 近似"
                                         f"（差 {_rel:.0%}）")
                    except ValueError:
                        pass
                actual_pot_pct = (
                    float(pot_fraction)
                    if pot_fraction is not None else None
                )
                if (
                    actual_pot_pct is None
                    and target_size
                    and display_pot > 0
                    and outstanding_bet == 0
                    and action_type not in ("X", "C", "F")
                ):
                    actual_pot_pct = target_size / display_pot
                hero_spots.append({
                    "street": street_name,
                    "header": street_header if street_first_hero else None,
                    "params": params,
                    "solver_hero_pos": solver_hero_pos,
                    "action_desc": f"  → 實際行動: {display_hero_pos} {action_type}{size_str}（solver code: {taken_code}）{snap_warn}",
                    "taken_code": taken_code,
                    "actual_pot_pct": actual_pot_pct,
                    # True when the immediately preceding action was an
                    # opponent all-in.  Hero is facing a shove: calling commits
                    # every chip to showdown (same real outcome as the solver's
                    # "All-in" line), so a call here must not be flagged as a
                    # deviation from a raise that cannot exist. H3459.
                    "facing_allin": _prev_allin,
                    # Snapshot of every prior action on this street so the
                    # spot categorizer can tell a fresh c-bet apart from a
                    # response to a donk/probe/check-raise. Copy because
                    # _street_actions_so_far keeps growing for later spots.
                    "street_actions_before_hero": list(_street_actions_so_far),
                })
                street_first_hero = False

            if actual_pot > 0 and action_type not in ("X", "F"):
                if action_type != "C" and pot_fraction is not None and not target_size:
                    # A percentage alone does not establish a new absolute pot.
                    actual_pot = display_pot = outstanding_bet = 0
                else:
                    if action_type != "C":
                        outstanding_bet = target_size
                    increment = outstanding_bet - street_investments.get(pos, 0)
                    actual_pot += increment
                    display_pot += increment
                    street_investments[pos] = outstanding_bet

            prior = actions[action_key]
            actions[action_key] = f"{prior}-{taken_code}" if prior else taken_code

            # Record this action for later hero spots on the same street.
            # Use the raw action_type (X/C/F/R<size>/AI*) so the categorizer
            # sees actual bet/raise semantics, not the solver-mapped code.
            _street_actions_so_far.append({
                "position": pos,
                "action": action_type,
                "size":   target_size,
            })

            # Detect all-in called — use normalized taken_code (RAI) since
            # the original action_type might be "R7" that got normalized to RAI
            if taken_code == "C" and _prev_allin:
                all_in_resolved = True
            # A sized all-in keeps its R{size} code, so rely on the explicit
            # ``allin`` flag (set by the parser) in addition to the RAI/AI
            # code forms. H3459.
            _prev_allin = (
                taken_code == "RAI"
                or action_type.startswith("AI")
                or bool(act.get("allin"))
            )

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
    from gto_api import _thread_local as _gto_tl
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

    # Retry preflop hero spots after any postflop depth escalation.  In
    # shallow multiway-overcall hands the postflop approximation may move to
    # hero's own stack depth where the flat-call branch exists; preflop should
    # still show the CO decision rather than no data (H2905).
    for i, (spot, sol) in enumerate(zip(hero_spots, solutions)):
        if matched or sol is not None or spot["street"] != "preflop" or spot.get("hu_fallback_params"):
            continue
        params = spot["params"]
        depths = [params.get("depth"), chipev_depth if is_icm else depth]
        if hand.get("hero_starting_stack"):
            depths.append(nearest_depth(hand["hero_starting_stack"]))
        lines = (params.get("preflop_actions"), _preflop_before_index(preflop_actions, hero_preflop_idx))
        for retry_depth, line in product(dict.fromkeys(depths), dict.fromkeys(lines)):
            if retry_depth is None or line is None:
                continue
            retry = dict(params, **tree_params(params["gametype"], retry_depth), preflop_actions=line)
            candidate = _fetch_with_token(retry, bypass_cache=True)
            if candidate:
                solutions[i] = candidate
                spot["params"] = retry
                break

    # Retry with HU fallback for spots that returned no solution
    for i, (spot, sol) in enumerate(zip(hero_spots, solutions)):
        if sol is None and spot.get("hu_fallback_params"):
            solutions[i] = _fetch_with_token(spot["hu_fallback_params"])
            if solutions[i]:
                # The preflop initial spot prefers the real multiway node; when it
                # falls back to the collapsed HU line, show that line so the
                # displayed preflop_actions matches the solution actually used.
                if spot["street"] == "preflop" and spot.get("action_desc") is None:
                    hero_spots[i]["params"] = spot["hu_fallback_params"]
                # Add multiway approximation note
                if not multiway_note:
                    multiway_note = "⚠ 多人底池，cold caller 已簡化為 heads-up 分析"

    # Retry ICM preflop spots with chip EV fallback (e.g. subscription insufficient)
    icm_fallback_note = ""
    if is_icm:
        for i, (spot, sol) in enumerate(zip(hero_spots, solutions)):
            if sol is None and spot["street"] == "preflop" and spot["params"].get("stacks"):
                chipev_params = dict(spot["params"])
                chipev_params["gametype"] = chipev_gametype
                chipev_params["depth"] = chipev_depth
                chipev_params["stacks"] = ""
                solutions[i] = _fetch_with_token(chipev_params)
                if solutions[i]:
                    hero_spots[i]["solution_params"] = chipev_params
                    icm_fallback_note = "⚠ ICM 模式不可用（可能需要更高等級的 GTO Wizard 訂閱），已自動改用 Chip EV"

    # A rare sizing can leave a later decision unsolved. Disclose the replacement.
    gto_line_note = ""
    for i, (spot, sol) in enumerate(zip(hero_spots, solutions)):
        if no_hero_hand or sol is not None or spot["street"] == "preflop":
            continue
        for j in range(i - 1, -1, -1):
            previous = hero_spots[j]
            substitution = _retry_rare_bet(spot["params"], previous, solutions[j], solver_hero_pos, hero_hand)
            if not substitution:
                continue
            retry, best_code = substitution
            candidate = _fetch_with_token(retry)
            if candidate:
                from gto_formatter import _action_label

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

    # ── Phase 2.5: Preflop open depth correction ──
    # If hero raised preflop but the solver shows 0% raise for hero's hand at the
    # current depth, try the next higher depth. This handles depth quantization
    # boundary issues where effective_bb < hero's actual stack (e.g. 16bb effective
    # maps to 17bb solver = limp/fold, but hero's 21bb stack maps to 20bb = 100% raise).
    if not matched and not no_hero_hand and not is_icm and solutions[0] is not None:
        pf_parts = preflop_actions.split("-")
        hero_pf_idx = hero_preflop_idx
        hero_pf_action = pf_parts[hero_pf_idx] if hero_pf_idx < len(pf_parts) else ""
        is_hero_open = (hero_pf_action.startswith("R") or hero_pf_action.startswith("AI"))
        all_fold_before = all(p == "F" for p in pf_parts[:hero_pf_idx])

        if is_hero_open and all_fold_before:
            from hh_deviation_check import HAND_TO_169

            idx = HAND_TO_169.get(normalize_hand_name(hero_hand))

            def can_open(solution):
                if idx is None or not solution:
                    return False
                if not any(p["player"]["position"] == solver_hero_pos and len(p.get("range", [])) == 169
                           for p in solution.get("players_info", [])):
                    return False
                return any(a["action"]["code"].startswith("R") and len(a.get("strategy") or []) > idx
                           and a["strategy"][idx] > 0.01 for a in solution.get("action_solutions", []))

            higher = higher_mtt_depths(float(preflop_depth) - 0.125)
            if higher and not can_open(solutions[0]):
                next_bb = higher[0]
                # A depth increase can cross the no-limp tree's 25bb ceiling.
                tree = select_mtt_analysis_gametype(
                    preflop_spot_gametype, next_bb, first_in_position=solver_hero_pos,
                    preflop_actions=hand["preflop_actions"], players_at_table=num_players,
                )
                retry = dict(hero_spots[0]["params"], **tree_params(tree, next_bb + 0.125))
                candidate = _fetch_with_token(retry)
                if can_open(candidate):
                    solutions[0] = candidate
                    hero_spots[0]["params"] = retry

    # ── Phase 2.6: Postflop depth upgrade for off-range hero ──
    # When hero's preflop action (e.g., raise 2bb) differs from GTO (e.g.,
    # all-in), hero's combo has 0% postflop range at this depth.  Try 1-2
    # higher depths where the combo IS in the raise range.  This gives the
    # user useful postflop analysis despite the preflop deviation.
    offrange_note = ""
    empty_actions = dict.fromkeys(actions, "")
    if not matched and not is_icm and not no_hero_hand and hero_combo_idx is not None:
        # Only a missing combo at the first postflop root warrants a depth retry.
        first_spot = next((spot for spot, sol in zip(hero_spots, solutions)
                           if spot["street"] != "preflop" and sol is not None), None)
        has_offrange = False
        if first_spot:
            root = _fetch_with_token({**first_spot["params"], **empty_actions})
            position = first_spot.get("solver_hero_pos", solver_hero_pos)
            reach = _player_info(root or {}, position).get("range", [])
            has_offrange = len(reach) == 1326 and reach[hero_combo_idx] < .005

        if has_offrange:
            current_bb = float(depth) - 0.125 if isinstance(depth, (int, float)) else 0
            higher = higher_mtt_depths(current_bb)[:2]
            for try_bb in higher:
                try_depth = try_bb + 0.125
                try_gametype = select_mtt_analysis_gametype(
                    gametype, try_bb,
                    first_in_position=solver_hero_pos,
                    preflop_actions=hand["preflop_actions"], players_at_table=num_players,
                )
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
                check_sol = _fetch_with_token(check_params)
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
                    candidate = _fetch_with_token(retry) or _fetch_with_token({**retry, **empty_actions})
                    if candidate:
                        solutions[i] = candidate
                        spot["params"] = retry
                offrange_note = (
                    f"⚠ 此深度 {hero_hand} 不在 postflop range，"
                    f"postflop 使用 {try_bb:.0f}bb solver 近似（僅供參考）"
                )
                break

    # H2902: an off-size bet can leave the exact combo unreachable later on this street.
    offrange_no_solver_idxs = set()
    if not no_hero_hand and hero_combo_idx is not None:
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

    # Explicitly grade an open misrepresented as a limp (H3471) and a
    # terminal re-raise where the hero has no continuation decision (H3510).
    if not no_hero_hand and hero_spots and solutions and solutions[0]:
        actual = verdict_pf_parts[hero_idx] if hero_idx < len(verdict_pf_parts) else ""
        code = "RAI" if actual.startswith("AI") else actual
        first = hero_spots[0]
        prior = verdict_pf_parts[:hero_idx]
        counters = _player_info(solutions[0], solver_hero_pos).get("simple_hand_counters", {})
        hand_data = counters.get(normalize_hand_name(hero_hand)) or {}
        freqs = hand_data.get("actions_total_frequencies", {})
        open_vs_limp = (all(p == "F" for p in prior) and freqs
                        and max(freqs, key=freqs.get) == "C" and float(freqs["C"] or 0) >= .80)
        terminal_raise = ("taken_code" not in first and not hero_continuation_seen
                          and any(p.startswith(("R", "AI")) for p in prior))
        if (actual.startswith(("R", "AI")) and (open_vs_limp or terminal_raise)
                and any(a.get("action", {}).get("code") == code for a in solutions[0].get("action_solutions", []))):
            first["taken_code"] = code
            first["action_desc"] = f"  → 實際行動: {display_hero_pos} {actual}（solver code: {code}）"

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

    # Last line of defense (§4b): replay the hand as a real betting game.  A
    # hard-invalid parse must NOT silently fall through to "（無 solver 數據）"
    # — attach a structured report the bot turns into a user warning, and log
    # loudly so a parse bug is distinguishable from a genuinely off-tree spot.
    #
    # Validate the hand AFTER _run_analysis has normalized it (effective_bb
    # computed, pre-flop line reconciled, all-in badges collapsed) — i.e. the
    # exact structure that was analysed and graded.  Validating the RAW parse
    # instead surfaced false "動作解析有矛盾（沒有對象的 call）" warnings for hands
    # the pipeline had already repaired and graded ✅: H3660's raw parse arrived
    # with effective_bb=None (a HARD EFFECTIVE_BB issue), but _run_analysis then
    # computed 70bb and graded every hero decision cleanly.  Warn only when the
    # analysed structure is still inconsistent, so the note can never contradict
    # a confident verdict.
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
        from hand_validator import validate_hand, user_warning, to_parser_feedback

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


def main():
    parser = argparse.ArgumentParser(description="Analyze poker hand vs GTO")
    parser.add_argument("--json", required=True, help="Hand description as JSON string")
    parser.add_argument("--solution-size", choices=("multi", "single"))
    args = parser.parse_args()

    hand = json.loads(args.json)
    if args.solution_size:
        hand["solution_size"] = args.solution_size
    result = analyze_hand(hand)
    print(result)


if __name__ == "__main__":
    main()
