"""Offline solver fixtures shared across coaching regressions."""

from src.solver import gto_formatter as gf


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
    position = solution["game"]["active_position"]
    return {
        "hand": {"hero_hand": hand},
        "hero_hand": gf.normalize_hand_name(hand),
        "hero_position": position,
        "hero_spots": [{
            "street": street, "taken_code": taken,
            "solver_hero_pos": position, "params": params,
        }],
        "solutions": [solution],
    }


def _action(idx, code, ratio, total, frequency, ev, *, default_ev=-9.0):
    strategy, evs = _arrays(), _arrays(default_ev)
    for i in idx if isinstance(idx, list) else [idx]:
        strategy[i], evs[i] = frequency, ev
    return {
        "action": {"code": code, "allin": code == "RAI", "betsize_by_pot": ratio},
        "total_frequency": total, "strategy": strategy, "evs": evs,
    }


def _aa_two_tone_suit_solution():
    """AA uses the board-suit ace as the flop betting selector."""
    combos = {
        "AdAc": (0.10, 0.90),
        "AdAh": (0.11, 0.89),
        "AdAs": (0.09, 0.91),
        "AcAh": (0.82, 0.18),
        "AcAs": (0.82, 0.18),
        "AhAs": (0.82, 0.18),
    }
    player_range = _arrays()
    check = _arrays()
    bet = _arrays()
    for combo, (check_frequency, bet_frequency) in combos.items():
        idx = gf.combo_index_for_hand(combo)
        player_range[idx] = 1.0
        check[idx] = check_frequency
        bet[idx] = bet_frequency
    return {
        "game": {"active_position": "CO", "board": "Td9h7d"},
        "action_solutions": [
            {"action": {"code": "X"}, "strategy": check, "evs": _arrays()},
            {"action": {"code": "R1.95", "betsize_by_pot": 0.33},
             "strategy": bet, "evs": _arrays()},
        ],
    }, {"range": player_range}


def _live_qdjd_turn_jam_context():
    """live:2026-08-15:b5807e517b — CO faces HJ's turn all-in."""
    hero_hand = "QdJd"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    villain_classes = {"77": 0.47, "99": 0.35, "A8s": 0.21, "A2s": 0.16}
    draws = _arrays(-1)
    draws[hero_idx] = 1

    solution = {
        "game": {
            "active_position": "CO", "board": "8d6d4h8h", "pot": "29.0",
            "pot_odds": "0.320",
            "players": [
                {"position": "CO", "current_stack": "13.5",
                 "relative_postflop_position": "IP"},
                {"position": "HJ", "current_stack": "0", "chips_on_table": "13.5",
                 "relative_postflop_position": "OOP"},
            ],
            "current_street": {"type": "TURN", "start_pot": "15.5"},
        },
        "action_solutions": [
            _action(hero_idx, "F", None, 0.60, 1.0, 0.0),
            _action(hero_idx, "C", None, 0.40, 0.0, -1.65),
        ],
        "players_info": [
            _player(
                "CO", 0.45, combos=[(hero_idx, 0.31, 0.263)],
                draws={"no_draw": 0, "flush_draw": 1, "nut_flush_draw": 0},
            ),
            {
                "player": {"position": "HJ"}, "total_eq": 0.55,
                "draw_categories": [
                    {"name": "no_draw", "index": 0, "total_combos": 1.03},
                    {"name": "nut_flush_draw", "index": 2, "total_combos": 0.16},
                ],
                "simple_hand_counters": {
                    name: {"total_combos": weight} for name, weight in villain_classes.items()
                },
                "hand_categories": [
                    {"name": name, "index": index, "total_combos": weight}
                    for index, (name, weight) in enumerate(zip(
                        ("underpair", "overpair", "trips", "ace_high"), villain_classes.values(),
                    ))
                ],
            },
        ],
        "hand_categories_range": _arrays(0),
        "draw_categories_range": draws,
    }
    return _single_node(
        hero_hand, "turn", "F", solution, preflop_actions="F-F-F-R2-C-F-F-F",
        board="8d6d4h8h", flop_actions="R4.5-C", turn_actions="RAI",
    )


def _h3818_like_context():
    """Small synthetic node locking the H3818 river mechanisms."""
    hero_hand = "QdJs"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    peer_idx = gf.combo_index_for_hand("QcJh")
    blocker = _arrays(-1.0)
    trash = _arrays(-1.0)
    blocker[hero_idx], trash[hero_idx] = 2.0, 7.0
    blocker[peer_idx], trash[peer_idx] = 7.0, 2.0

    def action(code, ratio, total, frequency, ev, peer_freq=0.0, peer_ev=-9.0):
        row = _action(hero_idx, code, ratio, total, frequency, ev)
        row["strategy"][peer_idx] = peer_freq
        row["evs"][peer_idx] = peer_ev
        return row

    hero = _player(
        "HJ", 0.6313, combos=[(hero_idx, 0.129, 0.0598), (peer_idx, 0.15, 0.06)],
        hands={"no_made_hand": 0.2527, "flush": 0.3180, "set": 0.1593, "two_pair": 0.3584},
    )
    masses = [
        (10, 25.27, 36.77), (5, 15.28, 51.13),
        (6, 19.82, 11.01), (20, 35.84, 1.09),
    ]
    for category, values in zip(hero["hand_categories"], masses, strict=True):
        category["actions_total_combos"] = dict(zip(("X", "R14.5", "RAI"), values))
    villain = _player(
        "BTN", 0.3687,
        hands={"no_made_hand": 0.40, "flush": 0.1225, "set": 0.0345, "two_pair": 0.20},
    )
    villain["range"][gf.combo_index_for_hand("AsKd")] = 1.0
    solution = {
        "game": {"active_position": "HJ", "board": "Ac6h5d2cKc", "pot": "24.9"},
        "action_solutions": [
            action("X", None, 0.60, 0.0553, 0.414),
            action("R14.5", 0.5823, 0.30, 0.9447, 2.363),
            action("RAI", 2.0, 0.10, 0.0, 0.20, 1.0, 2.50),
        ],
        "players_info": [hero, villain],
        "hand_categories_range": _arrays(0),
        "draw_categories_range": _arrays(0),
        "blocker_rate": blocker,
        "unblocker_rate": trash,
    }
    return _single_node(hero_hand, "river", "R14.5", solution)


def _low_spr_88_context(*, taken="F", strategy=((0, 0), (0.005, 0.9), (0.995, 1.5))):
    """Synthetic version of the real online 88 jam-over-donk node."""
    hero_hand = "8s8d"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    villain_idx = gf.combo_index_for_hand("AsKd")
    players = [
        {"position": "HJ", "current_stack": 21.9, "relative_postflop_position": "IP"},
        {"position": "SB", "current_stack": 11.75, "relative_postflop_position": "OOP"},
    ]

    hero = _player(
        "HJ", 0.413, combos=[(hero_idx, 0.573, 0.355)],
        hands={"third_pair": 0.236, "set": 0.046, "overpair": 0.116},
    )
    hero["hand_categories"][0]["actions_total_combos"] = {"F": 0, "C": 0.1, "RAI": 20}
    villain = _player(
        "SB", 0.587,
        hands={"ace_high": 0.314, "king_high": 0.103, "overpair": 0.499},
        draws={"no_draw": 0.781, "twocards_bdfd": 0.116, "gutshot": 0.103},
    )
    villain["range"][villain_idx] = 1.0
    solution = {
        "game": {
            "active_position": "HJ", "board": "Js9h3c", "pot": "30.450",
            "pot_odds": "0.252", "players": players,
        },
        "action_solutions": [
            _action(hero_idx, code, ratio, total, frequency, ev)
            for (code, ratio, total), (frequency, ev) in zip(
                [("F", None, 0.413), ("C", None, 0.003), ("RAI", 0.72, 0.584)],
                strategy, strict=True,
            )
        ],
        "players_info": [hero, villain],
        "hand_categories_range": _arrays(0),
        "draw_categories_range": _arrays(0),
    }
    return _single_node(
        hero_hand, "flop", taken, solution, preflop_actions="F-R2.1-F-C-F-F-R8.1-F-F-C",
    )


def _h3840_showdown_value_context():
    """Synthetic H3840 turn: bottom pair still leads a verified draw region."""
    hero_hand = "Kc2c"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    villain_range = _arrays()
    made = [-1] * 1326
    draws = [-1] * 1326
    made[hero_idx] = 0
    draws[hero_idx] = 0

    villain_combos = (
        ("Qh8s", 1, 0), ("Qd7s", 1, 0), ("Qs6h", 1, 0),
        ("Qd5s", 1, 0), ("JhTs", 0, 1), ("JdTc", 0, 1),
        ("8d7c", 0, 1), ("6d5c", 0, 2), ("Ad3s", 0, 0),
        ("9h2d", 2, 0),
    )
    for combo, made_index, draw_index in villain_combos:
        idx = gf.combo_index_for_hand(combo)
        villain_range[idx] = 1.0
        made[idx] = made_index
        draws[idx] = draw_index

    solution = {
        "game": {
            "active_position": "BB", "board": "9dQc4h2s", "pot": "9.15",
            "pot_odds": "0.318",
            "players": [
                {"position": "SB", "relative_postflop_position": "OOP",
                 "current_stack": "12.4", "is_folded": False},
                {"position": "BB", "relative_postflop_position": "IP",
                 "current_stack": "12.4", "is_folded": False},
            ],
        },
        "action_solutions": [
            _action(hero_idx, "F", None, 0.35, 0.005, 0.0),
            _action(hero_idx, "C", None, 0.60, 0.946, 0.242),
            _action(hero_idx, "RAI", None, 0.05, 0.049, 0.230),
        ],
        "players_info": [
            _player("BB", 0.428, combos=[(hero_idx, 0.50, 0.407)], hands={"low_pair": 1.0}),
            _player(
                "SB", 0.572, weights=villain_range,
                hands={"no_made_hand": 0.5, "top_pair": 0.4, "two_pair": 0.1},
                draws={"no_draw": 0.6, "gutshot": 0.3, "oesd": 0.1},
            ),
        ],
        "hand_categories_range": made,
        "draw_categories_range": draws,
    }
    return _single_node(hero_hand, "turn", "F", solution, preflop_actions="F-F-F-F-F-C-X")


def _bb_solution(hero_idx, board, specs, pot, *, stack, hero, villain, draw=0):
    draws = _arrays(0)
    draws[hero_idx] = draw
    return {
        "game": {
            "active_position": "BB", "board": board, "pot": str(pot),
            "players": [
                {"position": villain["player"]["position"], "relative_postflop_position": "IP", "current_stack": stack},
                {"position": "BB", "relative_postflop_position": "OOP", "current_stack": stack},
            ],
        },
        "action_solutions": [_action(hero_idx, *spec) for spec in specs],
        "players_info": [hero, villain],
        "hand_categories_range": _arrays(0),
        "draw_categories_range": draws,
    }


def _h3841_mistake_focus_context():
    """A correct flop plus the missed turn draw shove."""
    hero_idx = gf.combo_index_for_hand("Qc3c")

    def solution(board, action_specs, equity, pot):
        villain = _player("UTG+1", 0.60, hands={"ace_high": 1.0})
        villain["range"][gf.combo_index_for_hand("AhKd")] = 1.0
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
    context["hero_spots"].append(dict(context["hero_spots"][0], street="turn", taken_code="C"))
    context["solutions"].append(turn)
    return context


def _value_size_context():
    """Synthetic river node where every reachable 44 uses the all-in bucket."""
    hero_hand = "4h4d"
    hero_combos = ("4h4d", "4h4c", "4d4c")
    hero_indices = [gf.combo_index_for_hand(combo) for combo in hero_combos]
    hero = _player(
        "HJ", 0.62, combos=[(idx, 0.97, 0.99) for idx in hero_indices],
        hands={"fullhouse": 0.21},
    )
    hero["hand_categories"][0]["actions_total_combos"] = {"R7": 22, "RAI": 20}
    made = _arrays(-1)
    for idx in hero_indices:
        made[idx] = 0
    villain = _player("BTN", 0.38, hands={"top_pair": 0.35})
    villain["range"][gf.combo_index_for_hand("KdQs")] = 1.0
    solution = {
        "game": {"active_position": "HJ", "board": "KhJhJc7s4s", "pot": "25"},
        "action_solutions": [
            _action(hero_indices, "X", None, 0.05, 0.0, 8.0),
            _action(hero_indices, "R7", 0.28, 0.80, 0.001, 10.0),
            _action(hero_indices, "RAI", 1.20, 0.15, 0.999, 12.0),
        ],
        "players_info": [hero, villain],
        "hand_categories_range": made,
        "draw_categories_range": _arrays(0),
    }
    return _single_node(hero_hand, "river", "R7", solution)


def _preflop_node(position, hand, pot, actions, *, reach=1.0):
    from src.hands.hh_deviation_check import HAND_TO_169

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
    """Synthetic H3835 shape: five Hero decisions, two of them on the flop."""

    hero_hand = "9c3c"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    villain_idx = gf.combo_index_for_hand("Ks8h")

    def postflop_solution(board, specs, pot):
        villain = _player("SB", 0.60)
        villain["range"][villain_idx] = 1.0
        hero = _player("BB", 0.40, combos=[(hero_idx, 0.10, 0.10)])
        return _bb_solution(hero_idx, board, specs, pot, stack="20",
                            hero=hero, villain=villain)

    spots = [
        {"street": "preflop", "solver_hero_pos": "BB", "params": {"preflop_actions": "R2"}},
    ]
    for street, code in (("flop", "X"), ("flop", "R5"), ("turn", "R7"), ("river", "RAI")):
        spots.append({"street": street, "taken_code": code, "solver_hero_pos": "BB",
                      "params": {"preflop_actions": "R2-C"}})
    solutions = [
        _preflop_node("BB", "93s", "3.25", [
            ("F", None, 0.0, 0.0, 0.0),
            ("C", None, 1.0, 0.25, 1.0),
        ]),
        postflop_solution("4cAh2s", [("X", None, 1.0, 1.0, 0.58)], 4.25),
        postflop_solution(
            "4cAh2s",
            [("F", None, 0.44, 0.0, 0.0), ("C", None, 0.38, 0.52, 0.52),
             ("R5", 0.36, 0.17, 0.48, 0.52)],
            6.25,
        ),
        postflop_solution(
            "4cAh2sQd",
            [("X", None, 0.51, 0.03, 1.0), ("R3", 0.21, 0.04, 0.01, 1.0),
             ("R7", 0.49, 0.45, 0.96, 1.11)],
            14.25,
        ),
        postflop_solution(
            "4cAh2sQdJd",
            [("X", None, 0.20, 0.94, 0.0), ("R3", 0.11, 0.10, 0.04, 0.0),
             ("RAI", 0.70, 0.70, 0.02, 0.0)],
            28.25,
        ),
    ]
    for key, value in (("blocker_rate", 2.0), ("unblocker_rate", 7.0)):
        solutions[-1][key] = _arrays(-1.0)
        solutions[-1][key][hero_idx] = value
    return {
        "hand": {"hero_hand": hero_hand},
        "hero_hand": "93s",
        "hero_position": "BB",
        "preflop_actions": "R2-C",
        "hero_spots": spots,
        "solutions": solutions,
        "validation": {},
    }


def _h3944_zero_preflop_range_context():
    from src.hands.hh_deviation_check import HAND_TO_169

    lj_range = [0.0] * 169
    call = [0.0] * 169
    fold = [0.0] * 169
    counters = {}
    for hand in ("77", "88", "99", "TT", "JJ", "QQ", "KK", "AA", "AKs", "AKo"):
        idx = HAND_TO_169[hand]
        lj_range[idx] = 1.0
        call[idx] = 0.9649 if hand == "99" else 1.0
        fold[idx] = 1.0 - call[idx]
        count = len(gf._CLASS_INDICES[hand])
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
    return {
        "hero_position": "LJ", "hero_hand": "AJs",
        "preflop_actions": "R2.1-F-R6.1-RAI-F-F-F-F-F",
        "hero_spots": [{"street": "preflop", "solver_hero_pos": "LJ",
                         "params": {"preflop_actions": "R2.1-F-R6.1-RAI-F-F-F-F-F"}}],
        "solutions": [solution],
    }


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
