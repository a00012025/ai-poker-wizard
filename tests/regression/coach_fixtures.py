"""Offline solver fixtures shared across coaching regressions."""

from src.solver import strategy as solver_strategy


def _arrays(default=0.0):
    return [default] * 1326


def _categories(shares):
    return [
        {"name": name, "index": idx, "total_frequency": share}
        for idx, (name, share) in enumerate(shares.items())
    ]


def _player(position, total_eq, *, combos=(), weights=None, hands=None, draws=None):
    """Expand sparse (combo index, percentile, equity) rows into solver arrays."""
    player = {
        "player": {"position": position},
        "total_eq": total_eq,
        "range": weights if weights is not None else _arrays(),
        "hand_categories": _categories(hands or {"no_made_hand": 1.0}),
        "draw_categories": _categories(draws or {"no_draw": 1.0}),
    }
    if combos:
        player["eq_percentile"] = _arrays(-1.0)
        player["hand_eqs"] = _arrays()
        for idx, percentile, equity in combos:
            player["range"][idx] = 1.0
            player["eq_percentile"][idx] = percentile
            player["hand_eqs"][idx] = equity
    return player


def _single_node(hand, street, taken, solution, **params):
    context = {
        "hand": {"hero_hand": hand}, "hero_hand": solver_strategy.normalize_hand_name(hand),
        "hero_position": solution["game"]["active_position"], "hero_spots": [], "solutions": [],
    }
    _append_node(context, street, taken, solution, **params)
    return context


def _append_node(context, street, taken, solution, **params):
    spot = dict(street=street, solver_hero_pos=context["hero_position"], params=params)
    if taken is not None:
        spot["taken_code"] = taken
    context["hero_spots"].append(spot)
    context["solutions"].append(solution)


def _action(idx, code, ratio, total, frequency, ev, *, default_ev=-9.0):
    strategy, evs = _arrays(), _arrays(default_ev)
    for i in idx if isinstance(idx, list) else [idx]:
        strategy[i], evs[i] = frequency, ev
    return {
        "action": {"code": code, "allin": code == "RAI", "betsize_by_pot": ratio},
        "total_frequency": total, "strategy": strategy, "evs": evs,
    }


def _postflop(board, pot, hero, villain, actions, *, ip=None, oop=None, odds=None, made=None):
    """Build a two-player node. Stack pairs are listed in positional order."""
    position = hero["player"]["position"]
    game = {"active_position": position, "board": board, "pot": pot}
    if odds is not None:
        game["pot_odds"] = odds
    if ip:
        game["players"] = [
            dict(position=seat, current_stack=stack, relative_postflop_position=side)
            for side, (seat, stack) in (("IP", ip), ("OOP", oop))
        ]
    return {
        "game": game, "action_solutions": actions, "players_info": [hero, villain],
        "hand_categories_range": made if made is not None else _arrays(0),
        "draw_categories_range": _arrays(0),
    }


def _opponent(seat, equity, combo, **categories):
    player = _player(seat, equity, **categories)
    player["range"][solver_strategy.combo_index_for_hand(combo)] = 1.0
    return player


def _aa_two_tone_suit_solution():
    """Only combos with the ace of diamonds bet frequently."""
    reach, check, bet = _arrays(), _arrays(), _arrays()
    for combo, frequency in {"AdAc": 0.90, "AdAh": 0.89, "AdAs": 0.91,
                             "AcAh": 0.18, "AcAs": 0.18, "AhAs": 0.18}.items():
        i = solver_strategy.combo_index_for_hand(combo)
        reach[i], check[i], bet[i] = 1, 1 - frequency, frequency
    return {
        "game": {"active_position": "CO", "board": "Td9h7d"},
        "action_solutions": [
            {"action": {"code": "X"}, "strategy": check, "evs": _arrays()},
            {"action": {"code": "R1.95", "betsize_by_pot": 0.33}, "strategy": bet, "evs": _arrays()},
        ],
    }, {"range": reach}


def _live_qdjd_turn_jam_context():
    """live:2026-08-15:b5807e517b — CO faces HJ's turn all-in."""
    idx = solver_strategy.combo_index_for_hand("QdJd")
    hero = _player("CO", 0.45, combos=[(idx, 0.31, 0.263)],
                   draws={"no_draw": 0, "flush_draw": 1, "nut_flush_draw": 0})
    classes = {"77": 0.47, "99": 0.35, "A8s": 0.21, "A2s": 0.16}
    villain = {
        "player": {"position": "HJ"}, "total_eq": 0.55,
        "draw_categories": [
            {"name": "no_draw", "index": 0, "total_combos": 1.03},
            {"name": "nut_flush_draw", "index": 2, "total_combos": 0.16},
        ],
        "simple_hand_counters": {k: {"total_combos": v} for k, v in classes.items()},
        "hand_categories": [
            dict(name=name, index=i, total_combos=mass)
            for i, (name, mass) in enumerate(zip(("underpair", "overpair", "trips", "ace_high"), classes.values()))
        ],
    }
    solution = _postflop("8d6d4h8h", "29.0", hero, villain, [
        _action(idx, "F", None, 0.6, 1.0, 0.0),
        _action(idx, "C", None, 0.4, 0.0, -1.65),
    ], ip=("CO", "13.5"), oop=("HJ", "0"), odds="0.320")
    solution["game"]["players"][1]["chips_on_table"] = "13.5"
    solution["game"]["current_street"] = {"type": "TURN", "start_pot": "15.5"}
    solution["draw_categories_range"][idx] = 1
    return _single_node("QdJd", "turn", "F", solution, preflop_actions="F-F-F-R2-C-F-F-F",
                        board="8d6d4h8h", flop_actions="R4.5-C", turn_actions="RAI")


def _h3818_like_context():
    """Same class, opposite blocker effects and very different river sizing."""
    idx, peer = map(solver_strategy.combo_index_for_hand, ("QdJs", "QcJh"))
    hero = _player("HJ", 0.6313, combos=[(idx, 0.129, 0.0598), (peer, 0.15, 0.06)],
                   hands={"no_made_hand": 0.2527, "flush": 0.318, "set": 0.1593, "two_pair": 0.3584})
    masses = [(10, 25.27, 36.77), (5, 15.28, 51.13), (6, 19.82, 11.01), (20, 35.84, 1.09)]
    for category, values in zip(hero["hand_categories"], masses, strict=True):
        category["actions_total_combos"] = dict(zip(("X", "R14.5", "RAI"), values))
    villain = _opponent("BTN", 0.3687, "AsKd",
                        hands={"no_made_hand": 0.40, "flush": 0.1225, "set": 0.0345, "two_pair": 0.20})
    jam = _action(idx, "RAI", 2.0, 0.10, 0.0, 0.20)
    jam["strategy"][peer], jam["evs"][peer] = 1.0, 2.50
    solution = _postflop("Ac6h5d2cKc", "24.9", hero, villain, [
        _action(idx, "X", None, 0.60, 0.0553, 0.414),
        _action(idx, "R14.5", 0.5823, 0.30, 0.9447, 2.363),
        jam,
    ])
    for key, value, other in (("blocker_rate", 2.0, 7.0), ("unblocker_rate", 7.0, 2.0)):
        solution[key] = _arrays(-1.0)
        solution[key][idx], solution[key][peer] = value, other
    return _single_node("QdJs", "river", "R14.5", solution)


def _low_spr_88_context(*, taken="F", strategy=((0, 0), (0.005, 0.9), (0.995, 1.5))):
    """Online 88 jam-over-donk with independently adjustable combo strategy."""
    idx = solver_strategy.combo_index_for_hand("8s8d")
    hero = _player("HJ", 0.413, combos=[(idx, 0.573, 0.355)],
                   hands={"third_pair": 0.236, "set": 0.046, "overpair": 0.116})
    hero["hand_categories"][0]["actions_total_combos"] = {"F": 0, "C": 0.1, "RAI": 20}
    villain = _opponent("SB", 0.587, "AsKd",
                        hands={"ace_high": 0.314, "king_high": 0.103, "overpair": 0.499},
                        draws={"no_draw": 0.781, "twocards_bdfd": 0.116, "gutshot": 0.103})
    sizes = [("F", None, 0.413), ("C", None, 0.003), ("RAI", 0.72, 0.584)]
    actions = [_action(idx, *size, *play) for size, play in zip(sizes, strategy, strict=True)]
    solution = _postflop("Js9h3c", "30.450", hero, villain, actions,
                         ip=("HJ", 21.9), oop=("SB", 11.75), odds="0.252")
    return _single_node("8s8d", "flop", taken, solution, preflop_actions="F-R2.1-F-C-F-F-R8.1-F-F-C")


def _h3840_showdown_value_context():
    """Bottom pair still leads verified draws."""
    idx = solver_strategy.combo_index_for_hand("Kc2c")
    hero = _player("BB", 0.428, combos=[(idx, 0.50, 0.407)], hands={"low_pair": 1.})
    villain = _player("SB", 0.572, hands={"no_made_hand": 0.5, "top_pair": 0.4, "two_pair": 0.1},
                      draws={"no_draw": 0.6, "gutshot": 0.3, "oesd": 0.1})
    solution = _postflop("9dQc4h2s", "9.15", hero, villain, [
        _action(idx, "F", None, 0.35, 0.005, 0.0),
        _action(idx, "C", None, 0.60, 0.946, 0.242),
        _action(idx, "RAI", None, 0.05, 0.049, 0.230),
    ], ip=("BB", "12.4"), oop=("SB", "12.4"), odds="0.318")
    for combo, made, draw in [
        ("Qh8s", 1, 0), ("Qd7s", 1, 0), ("Qs6h", 1, 0), ("Qd5s", 1, 0),
        ("JhTs", 0, 1), ("JdTc", 0, 1), ("8d7c", 0, 1), ("6d5c", 0, 2),
        ("Ad3s", 0, 0), ("9h2d", 2, 0),
    ]:
        i = solver_strategy.combo_index_for_hand(combo)
        villain["range"][i] = 1.
        solution["hand_categories_range"][i] = made
        solution["draw_categories_range"][i] = draw
    return _single_node("Kc2c", "turn", "F", solution, preflop_actions="F-F-F-F-F-C-X")


def _bb_solution(hero_idx, board, specs, pot, *, stack, hero, villain, draw=0):
    actions = [_action(hero_idx, *spec) for spec in specs]
    solution = _postflop(board, str(pot), hero, villain, actions,
                         ip=(villain["player"]["position"], stack), oop=("BB", stack))
    solution["draw_categories_range"][hero_idx] = draw
    return solution


def _h3841_mistake_focus_context():
    """A correct flop plus the missed turn draw shove."""
    hero_idx = solver_strategy.combo_index_for_hand("Qc3c")

    def solution(board, action_specs, equity, pot):
        villain = _opponent("UTG+1", 0.60, "AhKd", hands={"ace_high": 1.0})
        hero = _player("BB", 0.40, combos=[(hero_idx, 0.45, equity)],
                       draws={"no_draw": 0.5, "flush_draw": 0.5})
        return _bb_solution(hero_idx, board, action_specs, pot, stack="13",
                            hero=hero, villain=villain, draw=int(len(board) == 8))

    flop = solution("Tc5h8h", [("X", None, 1.0, 1.0, 0.14)], 0.184, 4.0)
    turn = solution(
        "Tc5h8hJc",
        [("F", None, 0.0, 0.0, 0.0), ("C", None, 0.001, 0.001, 1.588),
         ("R4.8", 0.33, 0.20, 0.20, 1.795),
         ("RAI", 1.45, 0.799, 0.799, 1.799)],
        0.284, 7.30,
    )
    prefix = "F-R2-F-F-F-F-F-C"
    context = _single_node("Qc3c", "flop", "X", flop, preflop_actions=prefix)
    _append_node(context, "turn", "C", turn, preflop_actions=prefix)
    return context


def _value_size_context():
    """Every reachable 44 uses the all-in bucket."""
    indices = list(map(solver_strategy.combo_index_for_hand, ("4h4d", "4h4c", "4d4c")))
    hero = _player("HJ", 0.62, combos=[(idx, 0.97, 0.99) for idx in indices], hands={"fullhouse": 0.21})
    hero["hand_categories"][0]["actions_total_combos"] = {"R7": 22, "RAI": 20}
    villain = _opponent("BTN", 0.38, "KdQs", hands={"top_pair": 0.35})
    solution = _postflop("KhJhJc7s4s", "25", hero, villain, [
        _action(indices, "X", None, 0.05, 0.0, 8.0),
        _action(indices, "R7", 0.28, 0.80, 0.001, 10.0),
        _action(indices, "RAI", 1.20, 0.15, 0.999, 12.0),
    ])
    return _single_node("4h4d", "river", "R7", solution)


def _preflop_node(position, hand, pot, actions, *, reach=1.0):
    from src.solver.strategy import HAND_TO_169

    def hand_array(value):
        values = [0.0] * 169
        values[HAND_TO_169[hand]] = value
        return values

    return {
        "game": {"active_position": position, "pot": pot, "board": ""},
        "players_info": [{"player": {"position": position}, "range": hand_array(reach)}],
        "action_solutions": [
            {
                "action": {"code": code, "betsize_by_pot": size},
                "strategy": hand_array(frequency),
                "evs": hand_array(ev),
                "total_frequency": total,
            }
            for code, size, frequency, ev, total in actions
        ],
    }


def _h3835_multi_decision_context():
    """Five decisions including a flop check-raise with distinct solutions."""
    idx = solver_strategy.combo_index_for_hand("9c3c")
    preflop = _preflop_node("BB", "93s", "3.25", [
        ("F", None, 0.0, 0.0, 0.0),
        ("C", None, 1.0, 0.25, 1.0),
    ])
    context = _single_node("9c3c", "preflop", None, preflop, preflop_actions="R2")
    context["preflop_actions"] = "R2-C"

    def add(street, code, board, pot, actions):
        hero = _player("BB", 0.4, combos=[(idx, 0.1, 0.1)])
        villain = _opponent("SB", 0.6, "Ks8h")
        node = _bb_solution(idx, board, actions, pot, stack="20", hero=hero, villain=villain)
        _append_node(context, street, code, node, preflop_actions="R2-C")

    add("flop", "X", "4cAh2s", 4.25, [("X", None, 1.0, 1.0, 0.58)])
    add("flop", "R5", "4cAh2s", 6.25, [
        ("F", None, 0.44, 0.0, 0.0), ("C", None, 0.38, 0.52, 0.52), ("R5", 0.36, 0.17, 0.48, 0.52),
    ])
    add("turn", "R7", "4cAh2sQd", 14.25, [
        ("X", None, 0.51, 0.03, 1.0), ("R3", 0.21, 0.04, 0.01, 1.0), ("R7", 0.49, 0.45, 0.96, 1.11),
    ])
    add("river", "RAI", "4cAh2sQdJd", 28.25, [
        ("X", None, 0.20, 0.94, 0.0), ("R3", 0.11, 0.10, 0.04, 0.0), ("RAI", 0.70, 0.70, 0.02, 0.0),
    ])
    river = context["solutions"][-1]
    for key, value in (("blocker_rate", 2.0), ("unblocker_rate", 7.0)):
        river[key] = _arrays(-1.0)
        river[key][idx] = value
    return context


def _h3944_zero_preflop_range_context():
    from src.solver.strategy import HAND_TO_169

    lj_range = [0.0] * 169
    call = [0.0] * 169
    fold = [0.0] * 169
    counters = {}
    for hand in ("77", "88", "99", "TT", "JJ", "QQ", "KK", "AA", "AKs", "AKo"):
        idx = HAND_TO_169[hand]
        lj_range[idx] = 1.0
        call[idx] = 0.9649 if hand == "99" else 1.0
        fold[idx] = 1.0 - call[idx]
        count = len(solver_strategy._CLASS_INDICES[hand])
        counters[hand] = {
            "actions_total_frequencies": {"C": call[idx], "F": fold[idx]},
            "actions_total_combos": {"C": count * call[idx], "F": count * fold[idx]},
        }
    villain = {"AKo": 12, "AA": 6, "JJ": 6, "KK": 6, "QQ": 6, "AKs": 4, "AQs": 1.6}
    solution = {
        "game": {"active_position": "LJ", "board": "", "pot": "35.7",
                 "current_street": {"type": "PREFLOP"},
                 "players": [{"position": "LJ"}, {"position": "HJ"}]},
        "players_info": [
            {"player": {"position": "LJ"}, "range": lj_range,
             "simple_hand_counters": counters},
            {"player": {"position": "HJ"}, "simple_hand_counters": {
                name: {"total_combos": count} for name, count in villain.items()
            }},
        ],
        "action_solutions": [
            {"action": {"code": "F", "display_name": "FOLD"}, "strategy": fold, "evs": [0.0] * 169},
            {"action": {"code": "C", "type": "CALL", "display_name": "CALL", "allin": True}, "strategy": call, "evs": [0.0] * 169},
        ],
    }
    prefix = "R2.1-F-R6.1-RAI-F-F-F-F-F"
    context = _single_node("AJs", "preflop", None, solution, preflop_actions=prefix)
    context["preflop_actions"] = prefix
    return context


def h3914_preflop():
    """An unopened HJ pot with different limp strategies and no valid equity."""
    counters = {
        "AA": {"total_combos_available": 6, "total_combos": 6, "total_frequency": 1,
               "hand_ev": 5.85, "hand_eq": 0, "actions_total_frequencies": {"C": 1}},
        "KK": {"hand_eq": 0, "actions_total_frequencies": {"C": 0.555, "RAI": 0.445}},
    }
    return _single_node("AA", "preflop", "RAI", {
        "game": {"active_position": "HJ", "board": ""},
        "players_info": [{"player": {"position": "HJ"}, "range": [1] * 169, "simple_hand_counters": counters}],
        "action_solutions": [{"action": {"code": code}} for code in ("F", "C", "RAI")],
    }, preflop_actions="F-F-F")
