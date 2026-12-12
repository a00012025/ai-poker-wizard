"""Check hero's hand history actions against GTO Wizard solver.

Directly queries the API for each hero decision point, extracts hand-specific
frequencies from 169-element (preflop) or 1326-element (postflop) strategy
arrays, and flags deviations.
"""

from src.hands.position_constants import POSITION_ORDER_8MAX, POSITION_ORDERS
from src.gtow.api import (
    get_spot_solution, get_next_actions,
    find_closest_action, find_closest_nonallin_preflop_action,
    find_closest_action_postflop, find_closest_nonallin_postflop_action,
    find_unique_nonallin_raise,
)
from src.solver.gto_formatter import (
    normalize_hand_name, _CLASS_INDICES, _class_weights, _player_info, _visible_strategy,
    combo_index_for_hand as _combo_index_for_hand,
)
from src.hands.card_display import cards_to_emoji
from src.solver.tree_policy import (
    SINGLE_SIZE_GAMETYPE, SolverTree, UnsupportedSolutionSize, resolve_mtt_tree, single_allin_code,
)

# ── 169-element preflop hand index (ASCII-sorted hand names) ──

HANDS_169 = sorted(_CLASS_INDICES)
HAND_TO_169 = {h: i for i, h in enumerate(HANDS_169)}


def _convert_preflop_to_8max(preflop_actions: str, num_players: int) -> str:
    """Chip EV pads missing early positions with folds."""
    return "F-" * max(0, 8 - num_players) + preflop_actions


def _hero_continuation_context(pf_parts: list[str], num_players: int,
                               hero_idx: int) -> tuple[list[str], str | None]:
    """Return actions before hero's next preflop turn and hero's action.

    Continuation tokens rotate through players who survived the first pass.
    Folded players are removed immediately; all-in players are never eligible
    to act again.  This is needed to query the solver at hero's actual node
    rather than at the first player still pending after the initial round.
    """
    active = [
        i for i in range(min(num_players, len(pf_parts)))
        if pf_parts[i] not in ("F", "") and not pf_parts[i].startswith("AI")
    ]
    cursor = 0
    before_hero: list[str] = []
    for raw in pf_parts[num_players:]:
        if not active:
            break
        cursor %= len(active)
        actor = active[cursor]
        if actor == hero_idx:
            return before_hero, raw
        before_hero.append(raw)
        if raw == "F" or raw.startswith("AI"):
            active.pop(cursor)
        else:
            cursor = (cursor + 1) % len(active)
    return before_hero, None


def _cold_caller_reduced_prefix(prefix_parts: list[str], num_players: int,
                                hero_pos: str, gametype: str, depth,
                                stacks: str = "", keep: int = 0) -> str | None:
    """Collapse excess cold callers while preserving Hero and last aggressor.

    Some GTOW ICM trees do not contain multiway call branches.  This creates
    the same honest HU approximation used by the main analyzer: cold callers
    fold, while the complete raise sequence and the actual Hero decision stay
    intact.  The collapsed line is re-normalized because removing a caller can
    change the solver's available raise sizes at the next node.
    """
    from src.ledger.spot_taxonomy import _preflop_seat_tokens

    attributed = _preflop_seat_tokens(prefix_parts, num_players)
    aggressor = next(
        (pos for pos, code in reversed(attributed)
         if code.startswith(("R", "AI"))),
        None,
    )
    if not aggressor:
        return None
    cold_callers = [
        pos for pos, code in dict(attributed).items()
        if code == "C" and pos not in {hero_pos, aggressor}
    ]
    dropped = set(cold_callers[keep:])
    if not dropped:
        return None

    collapsed = []
    for index, (pos, code) in enumerate(attributed):
        if pos in dropped:
            if index < num_players:
                collapsed.append("F")
            continue
        collapsed.append(code)

    return _normalized_prefix(collapsed, gametype, depth, stacks)


def _normalized_prefix(parts, gametype, depth, stacks=""):
    normalized = []
    for code in parts:
        normalized.append(_normalize_preflop_action(
            code, gametype, depth, "-".join(normalized), stacks,
        ))
    return "-".join(normalized)


def _solution(params):
    try:
        return get_spot_solution(**params)
    except Exception:
        return None


def _get_hand_ev(solution: dict, hero_hand: str, hero_pos: str, is_preflop: bool,
                 combo_idx: int | None = None) -> float | None:
    player = _player_info(solution, hero_pos)
    if is_preflop or combo_idx is None:
        data = player.get("simple_hand_counters", {}).get(hero_hand)
        if data and "hand_ev" in data:
            return data["hand_ev"]

    values = player.get("hand_evs", [])
    if is_preflop:
        idx = HAND_TO_169.get(hero_hand)
        return values[idx] if idx is not None and len(values) == 169 else None
    if len(values) != 1326 or len(player.get("range", [])) != 1326:
        return None
    if combo_idx is not None:
        if 0 <= combo_idx < 1326 and player["range"][combo_idx] >= .005:
            return values[combo_idx]
        return None
    weights = list(_class_weights(solution, hero_hand, player))
    total = sum(weight for _, weight in weights)
    return sum(values[i] * weight for i, weight in weights) / total if total > .005 else None


def _action_values(solution, hand, position, field, *, preflop=False, combo_idx=None):
    """Look up a solver row or weight a postflop class by unblocked reach."""
    actions = (solution or {}).get("action_solutions")
    if not actions:
        return None
    player = _player_info(solution, position)
    ranges = player.get("range", [])
    size = 169 if preflop else 1326
    if len(ranges) != size or any(len(row.get(field) or []) != size for row in actions):
        return None
    idx = HAND_TO_169.get(hand) if preflop else combo_idx
    if preflop or idx is not None:
        # Exact EV is meaningful even for rare branches. Display frequencies
        # retain the 0.5% reach threshold used in HH reports.
        minimum = 1e-12 if not preflop and field == "evs" else .005
        if idx is None or not 0 <= idx < size or ranges[idx] < minimum:
            return None
        if field == "strategy":
            return _visible_strategy(actions, idx) or None
        return {row["action"]["code"]: row[field][idx] for row in actions}

    weights = list(_class_weights(solution, hand, player))
    if not weights:
        return None
    total = sum(weight for _, weight in weights)
    return {
        row["action"]["code"]: sum(row[field][i] * weight for i, weight in weights) / total
        for row in actions
    }


def _get_action_evs_preflop(solution, hero_hand, hero_pos):
    return _action_values(solution, hero_hand, hero_pos, "evs", preflop=True)


def _get_action_evs_postflop(solution, hero_hand, hero_pos, combo_idx=None):
    return _action_values(solution, hero_hand, hero_pos, "evs", combo_idx=combo_idx)


def _get_preflop_hand_freqs(solution, hero_hand, hero_pos):
    return _action_values(solution, hero_hand, hero_pos, "strategy", preflop=True)


def _get_postflop_hand_freqs(solution, hero_hand, hero_pos, combo_idx=None):
    freqs = _action_values(solution, hero_hand, hero_pos, "strategy", combo_idx=combo_idx)
    if combo_idx is not None or not freqs:
        return freqs
    return {code: freq for code, freq in freqs.items() if freq > .005} or None


IN_MIX_FREQ_FLOOR = 0.01


def _best_in_mix(freqs: dict, action_evs: dict,
                 floor: float = IN_MIX_FREQ_FLOOR):
    """Highest-EV action among those the solver actually plays (freq >= floor).

    Per-combo action EVs are noisy for sizes the solver plays ~never; measuring
    EV loss against a 0%-frequency "higher EV" size fabricates a mistake for an
    action that is genuinely in the GTO mix (H2 turn: hero's 15% bet was flagged
    a ❌ 大失誤 against a 0%-frequency size). Restrict the EV-loss basis to
    in-mix actions so it stays noise-free.

    Falls back to any action present in both dicts if nothing clears the floor.
    Returns (code, ev), or (None, None) when no EVs are available.
    """
    in_mix = [c for c, f in freqs.items() if f >= floor and c in action_evs]
    if not in_mix:
        in_mix = [c for c in freqs if c in action_evs]
    if not in_mix:
        return None, None
    best = max(in_mix, key=lambda c: action_evs[c])
    return best, action_evs[best]


def _grade_action_choice(freqs: dict, action_evs: dict | None,
                         hero_code: str,
                         floor: float = IN_MIX_FREQ_FLOOR):
    """Return a dominant recommendation and a safe EV-loss comparison.

    Any action the equilibrium actually mixes at ``floor`` or above is an
    approved action and therefore has zero actionable regret.  GTOW's raw
    per-action EV arrays can use terminal accounting that differs by action;
    comparing those numbers inside the mix fabricated large losses for valid
    calls/folds (real A6s regression). Off-mix actions recommend the dominant
    branch while EV loss still uses the highest-EV action in the supported mix.
    """
    if not freqs:
        return None, None, None, None
    action_evs = action_evs or {}
    hero_ev = action_evs.get(hero_code)
    recommendation = max(freqs, key=freqs.get)
    if freqs.get(hero_code, 0.0) >= floor:
        return recommendation, hero_ev, hero_ev, 0.0 if hero_ev is not None else None
    _, best_ev = _best_in_mix(freqs, action_evs, floor=floor)
    loss = (
        max(0.0, best_ev - hero_ev)
        if best_ev is not None and hero_ev is not None else None
    )
    return recommendation, best_ev, hero_ev, loss


def _fmt_betsize(v) -> str:
    """Format betsize, stripping unnecessary trailing zeros."""
    return f"{float(v):.3f}".rstrip("0").rstrip(".")


def _get_action_label(action_solutions: list[dict], code: str) -> str:
    """Get human-readable label for an action code."""
    labels = {"X": "Check", "C": "Call", "F": "Fold"}
    if code in labels:
        return labels[code]
    for asol in action_solutions:
        if asol["action"]["code"] == code:
            act = asol["action"]
            if act.get("allin"):
                return f"All-in {_fmt_betsize(act.get('betsize', 0))}bb"
            name = act.get("display_name", code)
            betsize = act.get("betsize")
            if betsize and name.upper() in ("RAISE", "BET"):
                return f"{name} {_fmt_betsize(betsize)}bb"
            return name
    return code


def _normalize_preflop_action(code: str, gametype: str, depth: float,
                               preflop_so_far: str, stacks: str = "") -> str:
    """Map a raw preflop action code to the solver's action code."""
    if code in ("F", "C", "X"):
        return code
    try:
        resp = get_next_actions(gametype=gametype, depth=depth,
                                stacks=stacks, preflop_actions=preflop_so_far)
        avail = resp["next_actions"]["available_actions"]
        if not avail:
            return code
        # A raise/all-in must resolve to a raise (or all-in) candidate, never
        # to Complete/limp (C) — even when C's size (1bb) is numerically closer
        # than the only raise. Restricting candidates mirrors the deep-link
        # resolver's invariant (H3490); without it a small open snaps to a limp
        # and the whole hand grades against the wrong (limped-pot) tree (H4).
        raises = [a for a in avail
                  if str(a.get("action", {}).get("code", "")).startswith("R")]
        if code == "AI":
            allin = next((a["action"]["code"] for a in avail if a["action"].get("allin")), code)
            return allin
        if code.startswith("AI"):
            target = float(code[2:])
            return single_allin_code(gametype, avail) or find_closest_action(raises or avail, target)
        if code.startswith("R"):
            if code == "R":
                return find_unique_nonallin_raise(avail) or code
            target = float(code[1:])
            return find_closest_nonallin_preflop_action(avail, target) or code
    except Exception:
        pass
    return code


def _match_allin_from_solution(raw_code: str, normalized_code: str,
                               solution: dict) -> str:
    """Use the opened solution to resolve a recorded all-in when next-actions fails.

    A Study node may be cached while next-actions is unavailable. In that case
    ``AI50`` must still match the solution's ``RAI`` at 50bb, or an 85% jam
    appears as a 0% off-tree action. Keep unmatched sizes untouched.
    """
    if not raw_code.startswith("AI"):
        return normalized_code
    allins = [entry.get("action") or {}
              for entry in solution.get("action_solutions") or []
              if (entry.get("action") or {}).get("allin")]
    if raw_code == "AI":
        return allins[0].get("code", normalized_code) if len(allins) == 1 else normalized_code
    try:
        target = float(raw_code[2:])
    except ValueError:
        return normalized_code
    for action in allins:
        try:
            size = float(action["betsize"])
        except (KeyError, TypeError, ValueError):
            continue
        if abs(size - target) <= max(0.5, 0.02 * target):
            return action.get("code") or normalized_code
    return normalized_code


def _match_raise_from_solution(normalized_code: str, solution: dict,
                               target_size: float | str | None,
                               *, postflop: bool = False,
                               pot_fraction: float | None = None) -> str:
    """Use the opened solution's raise codes for frequency and EV lookup."""
    if target_size is None and pot_fraction is None:
        return normalized_code
    try:
        size = float(target_size or 0)
    except (TypeError, ValueError):
        return normalized_code
    raises = [
        entry for entry in solution.get("action_solutions") or []
        if str(entry.get("action", {}).get("code", "")).startswith("R")
        and not entry.get("action", {}).get("allin")
    ]
    if not raises:
        return normalized_code
    if postflop:
        return (find_closest_nonallin_postflop_action(
            raises, size, pot_fraction) or normalized_code)
    return (find_closest_nonallin_preflop_action(raises, size)
            or normalized_code)


def check_hand(hand: dict, icm_params: dict | None = None,
               emit_ungraded: bool = False, *, single_tree: SolverTree | None = None) -> list[dict]:
    """Check a single hand for GTO deviations.

    Args:
        hand: parsed hand dict from hh_parser
        icm_params: optional ICM params dict with gametype, depth, stacks
                    (from icm_modes.find_icm_params). None = chip EV only.
        single_tree: fixed asymmetric ChipEV distribution for this hand.
        emit_ungraded: also emit stub dicts {"street", "ungraded": True,
                    "reason": "offrange"|"no_solution"} for hero decisions the
                    solver could not grade. Keeps per-street node ordering
                    aligned for callers that zip decisions positionally
                    (live flow); default False preserves legacy output.

    Returns list of deviation dicts, each containing:
        street, hero_action, hero_freq, gto_action, gto_freq, actions_detail
    """
    hero_pos = hand["hero_position"]
    hero_hand_raw = hand["hero_hand"]
    hero_hand = normalize_hand_name(hero_hand_raw)
    hero_combo_idx = _combo_index_for_hand(hero_hand_raw)
    num_players = hand.get("num_players", hand.get("table_size", 8))
    streets = hand.get("streets", [])
    # Select the same chip-EV family as drills before normalizing any action.
    # This choice must carry through the full preflop line and every postflop
    # node; action codes and bet sizes are tree-specific.
    tree = single_tree or resolve_mtt_tree(
        "MTTGeneral", hand["effective_bb"], hand.get("solution_size", "multi"),
        preflop_actions=hand["preflop_actions"],
        first_in_position=hero_pos,
        players_at_table=num_players,
    )

    gametype, depth = tree.gametype, tree.depth

    icm = icm_params or {}
    if icm.get("gametype", "MTTGeneral") == "MTTGeneral":
        icm = {}

    # A named stack and its action must move to the same solver seat.
    pos_order_n = POSITION_ORDERS.get(num_players, POSITION_ORDER_8MAX)
    physical_hero = hero_pos
    preflop = hand["preflop_actions"]
    if gametype == SINGLE_SIZE_GAMETYPE and num_players != 8:
        from src.gtow.action_resolver import _pad_preflop_to_mtt_tree
        solver_index = pos_order_n.index(hero_pos) + 8 - num_players
        if solver_index < 0:
            raise UnsupportedSolutionSize("無法將九人桌 UTG 決策映射到八人桌。")
        preflop, _, pos_order_n = _pad_preflop_to_mtt_tree(preflop, num_players, hero_pos)
        hero_pos = pos_order_n[solver_index]
        num_players = 8
    pf_8max = _convert_preflop_to_8max(preflop, num_players)

    deviations = []

    def record(solution, taken, params, street, spot, approximation=None):
        preflop = street == "preflop"
        freqs = None
        if solution:
            freqs = (_get_preflop_hand_freqs(solution, hero_hand, hero_pos) if preflop
                     else _get_postflop_hand_freqs(solution, hero_hand, hero_pos, hero_combo_idx))
        if not freqs:
            if emit_ungraded:
                deviations.append({
                    "street": street, "ungraded": True,
                    "reason": "offrange" if solution else "no_solution",
                    "solver_params": params, "normalized_action": taken,
                })
            return

        evs = (_get_action_evs_preflop(solution, hero_hand, hero_pos) if preflop
               else _get_action_evs_postflop(solution, hero_hand, hero_pos, hero_combo_idx))
        best, best_ev, taken_ev, loss = _grade_action_choice(freqs, evs, taken)
        actions = solution["action_solutions"]
        entry = {
            "street": street,
            "spot": spot,
            "hero_action": taken,
            "normalized_action": taken,
            "hero_action_label": _get_action_label(actions, taken),
            "hero_freq": freqs.get(taken, 0),
            "gto_action": best,
            "gto_action_label": _get_action_label(actions, best),
            "gto_freq": freqs[best],
            "all_freqs": freqs,
            "hero_ev": _get_hand_ev(solution, hero_hand, hero_pos, preflop, hero_combo_idx),
            "solver_params": params,
        }
        if approximation:
            entry["approximation"] = approximation
        if loss is not None:
            entry.update(hero_action_ev=taken_ev, best_action_ev=best_ev,
                         ev_loss=loss, action_evs=evs)
        deviations.append(entry)

    # ICM queries use physical seats. Chip EV queries use the padded 8-max line.
    hero_idx = pos_order_n.index(hero_pos)
    hero_idx_8 = POSITION_ORDER_8MAX.index(hero_pos)
    parts = preflop.split("-")
    pf_parts_8 = pf_8max.split("-")
    if hero_idx >= len(parts):
        return deviations
    mode = icm.get("gametype") or gametype
    pf_depth = icm.get("depth") or depth
    stacks = icm.get("stacks") or tree.stacks

    def preflop_decision(raw, native, padded, *, continuation=False):
        prefix = _normalized_prefix(native if icm else padded, mode, pf_depth, stacks)
        params = dict(gametype=mode, depth=pf_depth, stacks=stacks, preflop_actions=prefix)
        taken = _normalize_preflop_action(raw, mode, pf_depth, prefix, stacks)
        solution = _solution(params)
        approximation = None

        # Preserve one caller for the open spot, but use heads-up for a re-raise.
        if solution is None and (continuation or not icm):
            reduced = _cold_caller_reduced_prefix(
                prefix.split("-") if prefix else [], num_players, hero_pos,
                mode, pf_depth, stacks, keep=0 if continuation else 1,
            )
            if reduced:
                solution = _solution({**params, "preflop_actions": reduced})
                if solution is not None:
                    params["preflop_actions"] = reduced
                    approximation = "cold_callers_folded_hu" if continuation else "cold_callers_reduced_one"
                    if not continuation:
                        taken = _normalize_preflop_action(raw, mode, pf_depth, reduced, stacks)

        if solution is None and icm:
            chip_prefix = _normalized_prefix(padded, gametype, depth)
            fallback = dict(gametype=gametype, depth=depth, stacks="", preflop_actions=chip_prefix)
            solution = _solution(fallback)
            if solution is not None:
                params = fallback
                taken = _normalize_preflop_action(raw, gametype, depth, chip_prefix)

        if solution:
            taken = _match_allin_from_solution(raw, taken, solution)
            if raw.startswith("R") and raw != "R":
                taken = _match_raise_from_solution(taken, solution, raw[1:])
        spot = "facing 3bet/4bet" if continuation else "open/first action"
        record(solution, taken, params, "preflop", spot, approximation)
        # Only reuse actions on the same tree when replaying the postflop path.
        return taken if solution and not icm else None

    hero_pf_action = preflop_decision(parts[hero_idx], parts[:hero_idx], pf_parts_8[:hero_idx_8])
    before_hero_cont, response = _hero_continuation_context(parts, num_players, hero_idx)
    intervening = parts[hero_idx + 1:num_players] + before_hero_cont
    hero_cont_solution_code = None
    if response and any(code.startswith(("R", "AI")) for code in intervening):
        hero_cont_solution_code = preflop_decision(
            response, parts[:num_players] + before_hero_cont, pf_parts_8[:8] + before_hero_cont,
            continuation=True,
        )

    # ── Postflop streets ──
    if not streets:
        return deviations

    # Build full normalized preflop for postflop queries
    all_norm = []
    for i, code in enumerate(pf_parts_8):
        so_far = "-".join(all_norm)
        if i == hero_idx_8 and hero_pf_action:
            all_norm.append(hero_pf_action)
            continue
        if i == 8 + len(before_hero_cont) and hero_cont_solution_code:
            all_norm.append(hero_cont_solution_code)
            continue
        if i >= 8 and code == "C":
            try:
                response = get_next_actions(
                    gametype=gametype, depth=depth, stacks=tree.stacks,
                    preflop_actions=so_far)
                available = response["next_actions"]["available_actions"]
                codes = {a["action"]["code"] for a in available}
                if "F" in codes and "C" not in codes:
                    if emit_ungraded:
                        for street_idx, street in enumerate(streets):
                            for action in street.get("actions") or []:
                                if action.get("position") == physical_hero:
                                    deviations.append({
                                        "street": ["flop", "turn", "river"][street_idx],
                                        "ungraded": True,
                                        "reason": "invalid_preflop_line",
                                    })
                    return deviations
            except Exception:
                pass
        norm_code = _normalize_preflop_action(code, gametype, depth, so_far, tree.stacks)
        all_norm.append(norm_code)
    full_preflop_norm = "-".join(all_norm)

    board = ""
    history = dict(flop_actions="", turn_actions="", river_actions="")
    for street_idx, street in enumerate(streets):
        street_name = ["flop", "turn", "river"][street_idx]
        history_key = f"{street_name}_actions"

        if street_idx == 0:
            board = street.get("board") or street.get("cards") or street.get("card", "")
        else:
            card = street.get("card") or street.get("cards", "")
            board += card

        for act in street["actions"]:
            pos = act["position"]
            action_type = act["action"]
            is_allin = (bool(act.get("allin"))
                        or str(action_type).upper().startswith(("AI", "ALL")))
            target_size = act.get("size", 0)
            pot_fraction = act.get("pot_fraction")
            params = dict(
                gametype=gametype, depth=depth, stacks=tree.stacks,
                preflop_actions=full_preflop_norm, board=board,
                **history,
            )
            # Both players advance through the same tree with its own sizing grid.
            taken = action_type
            if action_type not in ("X", "C", "F"):
                try:
                    avail = get_next_actions(**params)["next_actions"]["available_actions"]
                    if is_allin:
                        allin = next((a["action"]["code"] for a in avail if a["action"].get("allin")), None)
                        taken = allin or find_closest_action_postflop(avail, target_size)
                    else:
                        taken = find_closest_nonallin_postflop_action(
                            avail, target_size, pot_fraction) or action_type
                except Exception:
                    taken = action_type

            if pos == physical_hero:
                solution = _solution(params)
                if solution and not is_allin and action_type not in ("X", "C", "F"):
                    taken = _match_raise_from_solution(
                        taken, solution, target_size, postflop=True, pot_fraction=pot_fraction,
                    )
                # A call can be priced as an all-in at this node, but replay remains C.
                graded = taken
                if solution and taken == "C":
                    actions = [row["action"] for row in solution["action_solutions"]]
                    if not any(a["code"] == "C" for a in actions):
                        graded = next((a["code"] for a in actions if a.get("allin")), taken)
                record(solution, graded, params, street_name, f"board {cards_to_emoji(board)}")

            previous = history[history_key]
            history[history_key] = f"{previous}-{taken}" if previous else taken

    return deviations
