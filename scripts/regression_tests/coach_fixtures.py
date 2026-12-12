"""Offline solver fixtures shared across coaching regressions."""

import gto_formatter as gf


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
    villain_range = _arrays()
    villain_classes = {
        "77": ("7c7s", 0.47, 0),
        "99": ("9c9s", 0.35, 1),
        "A8s": ("As8s", 0.21, 2),
        "A2s": ("Ad2d", 0.16, 3),
    }
    made = [-1] * 1326
    draws = [-1] * 1326
    made[hero_idx] = 0
    draws[hero_idx] = 1
    counters = {}
    for hand_class, (combo, weight, made_idx) in villain_classes.items():
        idx = gf.combo_index_for_hand(combo)
        villain_range[idx] = weight
        made[idx] = made_idx
        draws[idx] = 2 if hand_class == "A2s" else 0
        counters[hand_class] = {"total_combos": weight}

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
                "player": {"position": "HJ"}, "range": villain_range,
                "total_eq": 0.55, "simple_hand_counters": counters,
                "hand_categories": [
                    {"name": "underpair", "index": 0, "total_combos": 0.47},
                    {"name": "overpair", "index": 1, "total_combos": 0.35},
                    {"name": "trips", "index": 2, "total_combos": 0.21},
                    {"name": "ace_high", "index": 3, "total_combos": 0.16},
                ],
                "draw_categories": [
                    {"name": "no_draw", "index": 0, "total_combos": 1.03},
                    {"name": "flush_draw", "index": 1, "total_combos": 0.0},
                    {"name": "nut_flush_draw", "index": 2, "total_combos": 0.16},
                ],
            },
        ],
        "hand_categories_range": made,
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


def _low_spr_88_context():
    """Synthetic version of the real online 88 jam-over-donk node."""
    hero_hand = "8s8d"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    villain_idx = gf.combo_index_for_hand("AsKd")
    positions = ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    players = []
    for position in positions:
        active = position in {"HJ", "SB"}
        players.append({
            "position": position,
            "is_folded": not active,
            "current_stack": "21.900" if position == "HJ" else (
                "11.750" if position == "SB" else "30.000"
            ),
            "relative_postflop_position": (
                "IP" if position == "HJ" else ("OOP" if position == "SB" else None)
            ),
        })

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
            _action(hero_idx, "F", None, 0.413, 0.0, 0.0),
            _action(hero_idx, "C", None, 0.003, 0.005, 0.9),
            _action(hero_idx, "RAI", 0.72, 0.584, 0.995, 1.5),
        ],
        "players_info": [hero, villain],
        "hand_categories_range": _arrays(0),
        "draw_categories_range": _arrays(0),
    }
    return _single_node(
        hero_hand, "flop", "F", solution, preflop_actions="F-R2.1-F-C-F-F-R8.1-F-F-C",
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


def _h3841_mistake_focus_context():
    """Synthetic H3841: a correct flop plus the missed turn draw shove."""
    hero_hand = "Qc3c"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    villain_idx = gf.combo_index_for_hand("AhKd")

    def solution(board, action_specs, equity, pot):
        villain = _player("UTG+1", 0.60, hands={"ace_high": 1.0})
        villain["range"][villain_idx] = 1.0
        draws = _arrays(0)
        draws[hero_idx] = 1 if len(board) == 8 else 0

        return {
            "game": {
                "active_position": "BB", "board": board, "pot": str(pot),
                "players": [
                    {"position": "UTG+1", "relative_postflop_position": "IP",
                     "current_stack": "13", "is_folded": False},
                    {"position": "BB", "relative_postflop_position": "OOP",
                     "current_stack": "13", "is_folded": False},
                ],
            },
            "action_solutions": [_action(hero_idx, *spec) for spec in action_specs],
            "players_info": [
                _player(
                    "BB", 0.40, combos=[(hero_idx, 0.45, equity)],
                    draws={"no_draw": 0.5, "flush_draw": 0.5},
                ),
                villain,
            ],
            "hand_categories_range": _arrays(0),
            "draw_categories_range": draws,
        }

    flop = solution("Tc5h8h", [("X", None, 1.0, 1.0, 0.14)], 0.184, 4.0)
    turn = solution(
        "Tc5h8hJc",
        [("F", None, 0.0, 0.0, 0.0), ("C", None, 0.001, 0.001, 1.588),
         ("R4.8", 0.33, 0.20, 0.20, 1.795),
         ("RAI", 1.45, 0.799, 0.799, 1.799)],
        0.284, 7.30,
    )
    return {
        "hand": {"hero_hand": hero_hand},
        "hero_hand": "Q3s", "hero_position": "BB",
        "preflop_actions": "F-R2-F-F-F-F-F-C",
        "hero_spots": [
            {"street": "flop", "taken_code": "X", "solver_hero_pos": "BB",
             "params": {"preflop_actions": "F-R2-F-F-F-F-F-C"}},
            {"street": "turn", "taken_code": "C", "solver_hero_pos": "BB",
             "params": {"preflop_actions": "F-R2-F-F-F-F-F-C"}},
        ],
        "solutions": [flop, turn], "validation": {},
    }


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
    from hh_deviation_check import HAND_TO_169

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
        players = [
            {"position": "SB", "relative_postflop_position": "IP",
             "current_stack": "20"},
            {"position": "BB", "relative_postflop_position": "OOP",
             "current_stack": "20"},
        ]
        return {
            "game": {
                "active_position": "BB", "board": board, "pot": str(pot),
                "players": players,
            },
            "action_solutions": [_action(hero_idx, *spec) for spec in specs],
            "players_info": [
                _player("BB", 0.40, combos=[(hero_idx, 0.10, 0.10)]),
                villain,
            ],
            "hand_categories_range": [0] * 1326,
            "draw_categories_range": [0] * 1326,
        }

    params = {"preflop_actions": "R2-C"}
    spots = [
        {"street": "preflop", "solver_hero_pos": "BB",
         "params": {"preflop_actions": "R2"}},
        {"street": "flop", "taken_code": "X", "solver_hero_pos": "BB",
         "params": params},
        {"street": "flop", "taken_code": "R5", "solver_hero_pos": "BB",
         "params": params},
        {"street": "turn", "taken_code": "R7", "solver_hero_pos": "BB",
         "params": params},
        {"street": "river", "taken_code": "RAI", "solver_hero_pos": "BB",
         "params": params},
    ]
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
    river_blocker = _arrays(-1.0)
    river_trash = _arrays(-1.0)
    river_blocker[hero_idx] = 2.0
    river_trash[hero_idx] = 7.0
    solutions[-1]["blocker_rate"] = river_blocker
    solutions[-1]["unblocker_rate"] = river_trash
    return {
        "hand": {"hero_hand": hero_hand},
        "hero_hand": "93s",
        "hero_position": "BB",
        "preflop_actions": "R2-C",
        "hero_spots": spots,
        "solutions": solutions,
        "validation": {},
    }


def response_solution(position, board, combo_rows, action_frequencies):
    categories = {name: i for i, name in enumerate(dict.fromkeys(r[2] for r in combo_rows))}
    draws = {name: i for i, name in enumerate(dict.fromkeys(r[3] for r in combo_rows))}
    actor_range = _arrays()
    made_range = [0] * 1326
    draw_range = [0] * 1326
    by_code = {
        code: _action([], code, None, total, 0, 0, default_ev=0.0)
        for code, total in action_frequencies.items()
    }
    for combo, weight, made, draw, frequencies in combo_rows:
        idx = gf.combo_index_for_hand(combo)
        actor_range[idx] = weight
        made_range[idx] = categories[made]
        draw_range[idx] = draws[draw]
        for code, frequency in frequencies.items():
            by_code[code]["strategy"][idx] = frequency
    return {
        "game": {"active_position": position, "board": board},
        "action_solutions": list(by_code.values()),
        "players_info": [{
            "player": {"position": position}, "range": actor_range,
            "hand_categories": _categories(dict.fromkeys(categories, 0.1)),
            "draw_categories": _categories(dict.fromkeys(draws, 0.1)),
        }],
        "hand_categories_range": made_range,
        "draw_categories_range": draw_range,
    }

def _h3855_range_job_context():
    """Sparse real-shape fixture for QdJd on AsTh9d-Qc.

    The frequencies and response classes lock the teaching behavior observed
    in H3855 without committing multi-megabyte raw solver payloads.
    """
    hero_hand = "QdJd"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    categories = {
        "no_made_hand": 0, "king_high": 1, "low_pair": 2,
        "underpair": 3, "third_pair": 4, "second_pair": 5,
        "top_pair": 6, "two_pair": 7, "set": 8, "straight": 9,
    }
    draws = {"no_draw": 0, "oesd": 1, "gutshot": 2}
    game_players = [
        {"position": position, "current_stack": 39.0,
         "relative_postflop_position": "IP" if position == "UTG+1" else "OOP"}
        for position in ("UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB")
    ]

    def hero_solution(board, street, category, percentile, action_rows,
                      action_composition, villain_rows, pot):
        made_range = [categories["no_made_hand"]] * 1326
        made_range[hero_idx] = categories[category]
        draw_range = [draws["no_draw"]] * 1326
        draw_range[hero_idx] = draws["oesd"]

        villain_range = _arrays()
        villain_category_totals = {name: 0.0 for name in categories}
        for combo, weight, made, _draw, _frequencies in villain_rows:
            idx = gf.combo_index_for_hand(combo)
            villain_range[idx] = weight
            made_range[idx] = categories[made]
            villain_category_totals[made] += weight

        category_rows = []
        for name, index in categories.items():
            per_action = {
                code: masses.get(name, 0.0)
                for code, masses in action_composition.items()
            }
            category_rows.append({
                "name": name, "index": index,
                "total_frequency": max(0.01, sum(per_action.values())),
                "actions_total_combos": per_action,
            })
        simple = {}
        for hand_class, mass in (
            (("AQo", 42), ("AQs", 11), ("QJs", 9), ("AA", 5),
             ("55", 4), ("TT", 4), ("88", 4), ("44", 3))
            if street == "turn" else
            (("AQo", 12), ("AJo", 5), ("TT", 5), ("99", 5),
             ("KQo", 5), ("AJs", 4), ("AQs", 4), ("QJs", 3))
        ):
            branch_code = "R15.85" if street == "turn" else "R5.3"
            simple[hand_class] = {
                "actions_total_combos": {branch_code: mass},
            }
        hero = _player(
            "UTG+1", 0.48, combos=[(hero_idx, percentile, 0.37 if street == "flop" else 0.39)],
            draws=dict.fromkeys(draws, 0.1),
        )
        hero["simple_hand_counters"] = simple
        hero["hand_categories"] = category_rows
        return {
            "game": {
                "active_position": "UTG+1", "board": board, "pot": pot,
                "players": game_players,
            },
            "action_solutions": action_rows,
            "players_info": [
                hero,
                _player(
                    "BB", 0.52, weights=villain_range,
                    hands=villain_category_totals, draws=dict.fromkeys(draws, 0.1),
                ),
            ],
            "hand_categories_range": made_range,
            "draw_categories_range": draw_range,
        }

    flop_villain = [
        ("Kc6c", 1.0, "king_high", "no_draw", {"F": 1.0}),
        ("Kc7c", 0.8, "king_high", "no_draw", {"F": 1.0}),
        ("JcJh", 0.8, "underpair", "no_draw", {"F": 0.35, "C": 0.65}),
        ("KcKh", 1.0, "underpair", "no_draw", {"F": 0.12, "C": 0.88}),
        ("AcAh", 0.8, "set", "no_draw", {"C": 0.6, "R15.75": 0.4}),
        ("7c6c", 0.7, "no_made_hand", "gutshot", {"C": 1.0}),
        ("8c7c", 0.7, "no_made_hand", "oesd", {"C": 1.0}),
    ]
    turn_villain = [
        ("JcJh", 1.0, "third_pair", "oesd", {"C": 1.0}),
        ("KcKh", 1.4, "underpair", "gutshot", {"F": 0.87, "C": 0.13}),
        ("KcTc", 0.8, "third_pair", "gutshot", {"F": 1.0}),
        ("8c7c", 0.4, "no_made_hand", "oesd", {"C": 1.0}),
        ("7c6c", 0.5, "no_made_hand", "gutshot", {"F": 1.0}),
        ("AcAh", 0.9, "set", "no_draw", {"RAI": 1.0}),
        ("AcJh", 0.6, "top_pair", "oesd", {"C": 0.5, "RAI": 0.5}),
        ("TcTs", 0.5, "set", "no_draw", {"RAI": 1.0}),
    ]
    flop_actions = [
        _action(hero_idx, "X", None, 0.65, 0.65, 11.16, default_ev=0.0),
        _action(hero_idx, "R2.1", 0.10, 0.11, 0.11, 10.92, default_ev=0.0),
        _action(hero_idx, "R5.3", 0.25, 0.17, 0.17, 11.01, default_ev=0.0),
        _action(hero_idx, "R10.55", 0.50, 0.08, 0.08, 10.74, default_ev=0.0),
    ]
    turn_actions = [
        _action(hero_idx, "X", None, 0.17, 0.17, 11.74, default_ev=0.0),
        _action(hero_idx, "R7.9", 0.25, 0.21, 0.21, 11.53, default_ev=0.0),
        _action(hero_idx, "R15.85", 0.50, 0.62, 0.62, 11.56, default_ev=0.0),
    ]
    flop_composition = {
        "R5.3": {
            "top_pair": 34, "low_pair": 16, "set": 13, "king_high": 12,
            "second_pair": 11, "two_pair": 6, "underpair": 5,
            "no_made_hand": 3,
        },
    }
    turn_composition = {
        "R15.85": {
            "two_pair": 53, "low_pair": 18, "second_pair": 10,
            "set": 10, "top_pair": 7, "third_pair": 1,
        },
        "R7.9": {"top_pair": 33, "set": 21, "two_pair": 14, "low_pair": 17},
    }
    flop_solution = hero_solution(
        "AsTh9d", "flop", "no_made_hand", 0.59, flop_actions,
        flop_composition, flop_villain, 21.1,
    )
    turn_solution = hero_solution(
        "AsTh9dQc", "turn", "second_pair", 0.35, turn_actions,
        turn_composition, turn_villain, 31.7,
    )
    return {
        "hand": {"hero_hand": hero_hand}, "hero_hand": "QJs",
        "hero_position": "UTG+1",
        "preflop_actions": "F-R2.3-F-F-F-F-F-R9.8-C",
        "hero_spots": [
            {
                "street": "flop", "taken_code": "R5.3",
                "solver_hero_pos": "UTG+1",
                "params": {
                    "gametype": "MTTGeneral", "depth": 50.125,
                    "preflop_actions": "F-R2.3-F-F-F-F-F-R9.8-C",
                    "board": "AsTh9d", "flop_actions": "X",
                    "turn_actions": "", "river_actions": "", "stacks": "",
                },
            },
            {
                "street": "turn", "taken_code": "X",
                "solver_hero_pos": "UTG+1",
                "params": {
                    "gametype": "MTTGeneral", "depth": 50.125,
                    "preflop_actions": "F-R2.3-F-F-F-F-F-R9.8-C",
                    "board": "AsTh9dQc", "flop_actions": "X-R5.3-C",
                    "turn_actions": "X", "river_actions": "", "stacks": "",
                },
            },
        ],
        "solutions": [flop_solution, turn_solution],
        "responses": {
            "X-R5.3": response_solution(
                "BB",
                "AsTh9d", flop_villain,
                {"F": 0.15, "C": 0.77, "R15.75": 0.08},
            ),
            "X-R15.85": response_solution(
                "BB",
                "AsTh9dQc", turn_villain,
                {"F": 0.30, "C": 0.41, "RAI": 0.29},
            ),
        },
        "validation": {},
    }


def _pure_aggression_after_check_context():
    """H3856 changes H3855 to a pure bet with a material check penalty."""
    context = _h3855_range_job_context()
    spot = context["hero_spots"][1]
    solution = context["solutions"][1]
    hero_idx = gf.combo_index_for_hand("QdJd")
    for row in solution["action_solutions"]:
        code = row["action"]["code"]
        if code == "X":
            row["strategy"][hero_idx] = 0.0
            row["evs"][hero_idx] = 6.0
        elif code == "R15.85":
            row["strategy"][hero_idx] = 1.0
            row["evs"][hero_idx] = 11.0
        else:
            row["strategy"][hero_idx] = 0.0

    buckets = ["90_100", "80_90", "70_80", "60_70", "50_60", "0_50"]
    for player, frequencies in zip(solution["players_info"], [
        (0.18, 0.15, 0.15, 0.10, 0.10, 0.32),
        (0.03, 0.08, 0.12, 0.10, 0.10, 0.57),
    ], strict=True):
        player["equity_buckets_advanced"] = [
            {"name": f"hands_{key}", "total_frequency": frequency}
            for key, frequency in zip(buckets, frequencies, strict=True)
        ]
    context["hero_spots"] = [spot]
    context["solutions"] = [solution]
    return context


def _h3944_zero_preflop_range_context():
    from hh_deviation_check import HAND_TO_169

    def arr(default=0.0):
        return [default] * 169

    lj_range = arr()
    hj_range = arr()
    fold = arr()
    call = arr()
    for hand, freq in {"77": 1.0, "88": 1.0, "99": 0.9649, "TT": 1.0,
                       "JJ": 1.0, "QQ": 1.0, "KK": 1.0, "AA": 1.0,
                       "AKs": 1.0, "AKo": 1.0}.items():
        idx = HAND_TO_169[hand]
        lj_range[idx] = 1.0
        call[idx] = freq
        fold[idx] = 1.0 - freq
    for hand, combos in {"AKo": 12.0, "AA": 6.0, "JJ": 6.0, "KK": 6.0,
                         "QQ": 6.0, "AKs": 4.0, "AQs": 1.6}.items():
        idx = HAND_TO_169[hand]
        hj_range[idx] = combos / (12.0 if hand.endswith("o") else 6.0 if len(hand) == 2 else 4.0)

    def counters(range_arr, action_freqs=None):
        out = {}
        for hand, idx in HAND_TO_169.items():
            weight = range_arr[idx]
            if weight <= 0:
                continue
            combos_avail = 12.0 if hand.endswith("o") else 6.0 if len(hand) == 2 else 4.0
            total = weight * combos_avail
            row = {"name": hand, "total_combos_available": combos_avail,
                   "total_combos": total, "total_frequency": weight,
                   "actions_total_combos": {}, "actions_total_frequencies": {}}
            if action_freqs:
                for code, freqs in action_freqs.items():
                    freq = freqs[idx]
                    if freq > 0:
                        row["actions_total_frequencies"][code] = freq
                        row["actions_total_combos"][code] = total * freq
            out[hand] = row
        return out

    solution = {
        "game": {"active_position": "LJ", "board": "", "pot": "35.7",
                 "current_street": {"type": "PREFLOP"},
                 "players": [{"position": "LJ"}, {"position": "HJ"}]},
        "players_info": [
            {"player": {"position": "LJ"}, "range": lj_range,
             "simple_hand_counters": counters(lj_range, {"F": fold, "C": call})},
            {"player": {"position": "HJ"}, "range": hj_range,
             "simple_hand_counters": counters(hj_range)},
        ],
        "action_solutions": [
            {"action": {"code": "F", "display_name": "FOLD"}, "strategy": fold, "evs": arr()},
            {"action": {"code": "C", "type": "CALL", "display_name": "CALL", "allin": True}, "strategy": call, "evs": arr()},
        ],
    }
    return {
        "hero_position": "LJ", "hero_hand": "AJs",
        "preflop_actions": "R2.1-F-R6.1-RAI-F-F-F-F-F",
        "hero_spots": [{"street": "preflop", "solver_hero_pos": "LJ",
                         "params": {"preflop_actions": "R2.1-F-R6.1-RAI-F-F-F-F-F"}}],
        "solutions": [solution],
    }
