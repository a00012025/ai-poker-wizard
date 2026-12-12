"""Regression coverage for deterministic initial-coaching teaching cards."""

import asyncio
import json
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

import coach_teaching as ct
import gto_formatter as gf
from coach_evidence import EvidenceBundle, audit_evidence_answer

from regression_tests.harness import (
    SCRIPTS_DIR,
    assert_eq,
    assert_in,
    assert_not_in,
    assert_true,
)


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

    def response_solution(board, combo_rows, action_frequencies):
        actor_range = _arrays()
        made_range = [categories["no_made_hand"]] * 1326
        draw_range = [draws["no_draw"]] * 1326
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
            "game": {"active_position": "BB", "board": board},
            "action_solutions": list(by_code.values()),
            "players_info": [{
                "player": {"position": "BB"}, "range": actor_range,
                "hand_categories": _categories(dict.fromkeys(categories, 0.1)),
                "draw_categories": _categories(dict.fromkeys(draws, 0.1)),
            }],
            "hand_categories_range": made_range,
            "draw_categories_range": draw_range,
        }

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
        "_coach_response_solutions": {
            "flop:R5.3": response_solution(
                "AsTh9d", flop_villain,
                {"F": 0.15, "C": 0.77, "R15.75": 0.08},
            ),
            "turn:R15.85": response_solution(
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


def test_live_qdjd_turn_jam_names_both_ranges_and_calling_math():
    """The coach must explain HJ's actual jam, not CO's unrelated range."""
    digest = ct.build_teaching_digest(_live_qdjd_turn_jam_context())
    decision = digest["decisions"][0]
    facing = decision["facing_action_range"]
    assert_eq(
        (facing["actor"], facing["street"], facing["action_label"]),
        ("HJ", "turn", "all-in"),
    )
    assert_eq(
        [row["hand_class"] for row in facing["representative_classes"][:4]],
        ["77", "99", "A8s", "A2s"],
    )
    assert_in("三條", [row["label"] for row in facing["main_categories"]])
    assert_in("堅果同花聽牌", [row["label"] for row in facing["draw_categories"]])

    math = decision["allin_calling_math"]
    assert_eq(math["required_equity"], 0.32)
    assert_eq(math["combo_equity"], 0.263)
    assert_true(not math["has_enough_equity"])

    fallback = ct.render_fallback(digest)
    assert all(token in fallback for token in ("HJ", "CO", "QdJd", "32%", "26%"))
    audit = ct.audit_draft(fallback, digest)
    assert_true(audit.ok, f"{audit.violations}: {fallback}")


def test_h3855_coaching_explains_action_jobs_and_check_tradeoff():
    """H3855: replace frequency narration with grounded range/action reasons."""
    digest = ct.build_teaching_digest(_h3855_range_job_context())
    assert_eq([row["street"] for row in digest["decisions"]], ["flop", "turn"])

    flop, turn = digest["decisions"]
    assert_eq(flop["action_range_profile"]["shape"], "merged")
    assert_eq(flop["aggression_job"]["combo_job"], "semi_bluff")
    assert_eq(flop["aggression_job"]["value_targets"], [])
    assert_in("JJ", flop["aggression_job"]["bluff_targets"])
    assert_in("JJ", flop["aggression_job"]["indifferent_targets"])
    assert_eq(
        flop["drivers"]["primary"],
        "下注／加注的 value、bluff 與 protection 任務",
    )

    assert_eq(turn["action_range_profile"]["shape"], "polar")
    assert_eq(
        turn["action_range_profile"]["value_threshold"],
        "兩對、set 為主要價值端",
    )
    assert_eq(turn["aggression_job"]["combo_job"], "hybrid")
    assert_in("JJ", turn["aggression_job"]["value_targets"])
    assert_in("KK", turn["aggression_job"]["bluff_targets"])
    assert_in("KTs", turn["aggression_job"]["protection_targets"])
    assert_in("AJo", turn["aggression_job"]["indifferent_targets"])
    assert_true(turn["check_story"]["free_card"])
    assert_eq(
        turn["drivers"]["primary"],
        "過牌的相對牌力、equity realization 與替代分支",
    )

    fallback = ct.render_fallback(digest)
    assert_in("*Flop*", fallback)
    assert_in("*Turn*", fallback)
    assert_in("merged／線性", fallback)
    fallback_audit = ct.audit_draft(fallback, digest)
    assert_true(fallback_audit.ok, fallback_audit.violations)


def test_coach_teaching_ignores_numerical_noise_in_better_hand_folds():
    """A microscopic solver fold must not become 'the straight folds'."""
    bucket = {
        "share": 0.0000087,
        "mass": 0.0057,
        "classes": [{"hand_class": "86o", "mass": 0.0030}],
        "categories": [{"label": "順子", "mass": 0.0038}],
    }
    assert_eq(ct._target_names(bucket), [])


def test_coach_teaching_names_non_flush_air_folds_separately():
    """Flop protection wording distinguishes folding air from flush draws."""
    decision = {
        "opponent_response_profile": {
            "actor": "BB",
            "targets": {"folds_worse_with_equity": {"categories": [
                {"category": "no_made_hand", "label": "未成牌"},
                {"category": "ace_high", "label": "A 高"},
                {"category": "king_high", "label": "K 高"},
            ]}},
            "indifferent": {},
            "unpaired_response": {
                "non_flush": {"mass": 100, "fold": 0.70},
                "flush_draw": {"mass": 20, "continue": 0.70, "raise": 0.10},
            },
        },
        "hero_role": {"made_hand": "overpair", "live_draws": []},
    }
    story = ct._aggression_job_story(decision)
    assert_in(
        "沒有同花聽牌的未成牌、A 高與 K 高",
        story["fold_pressure_summary"],
    )
    assert_in("同花聽牌則多數繼續", story["interpretation"])


def test_coach_teaching_surfaces_two_tone_pair_suit_selector():
    """A material AA suit split becomes a cautious, grounded coaching fact."""
    solution, player_info = _aa_two_tone_suit_solution()
    story = ct._same_class_suit_story(solution, player_info, "AsAh")
    assert_true(story is not None)
    assert_eq(story["suit_card"], "Ad")
    assert_true(story["with_suit_aggression"] > 0.85)
    assert_true(story["without_suit_aggression"] < 0.20)
    assert_true(not story["hero_has_suit_card"])
    assert_in("雙方塊同花聽牌", story["interpretation"])
    assert_in("後門 A-high 同花潛力", story["interpretation"])


def test_pure_solver_bet_after_check_is_range_context_and_never_justifies_check():
    """H3856: a zero-frequency check cannot receive a fabricated check story."""
    digest = ct.build_teaching_digest(_pure_aggression_after_check_context())
    decision = digest["decisions"][0]
    assert_eq(decision["actual_action"]["code"], "X")
    assert_eq(decision["actual_action"]["frequency"], 0.0)
    assert_eq(decision["preferred_action"]["code"], "R15.85")
    assert_eq(decision["preferred_action"]["frequency"], 1.0)
    assert_true(decision["check_story"] is None)
    assert_true(decision["aggressive_branch_is_preferred"])
    assert_true(not decision["aggression_job"]["is_alternative"])
    assert_eq(
        decision["causal_mechanisms"][0]["id"],
        "grounded_aggression_job",
    )


    fallback = ct.render_fallback(digest)
    assert all(token in fallback for token in ("Turn", "50%", "QdJd", "JJ", "87s", "value"))
    assert {"JJ", "87s"} <= set(decision["aggression_job"]["value_targets"])
    assert_not_in("過牌的理由", fallback)
    assert_not_in("免費保留", fallback)
    assert_true(ct.audit_draft(fallback, digest).ok, fallback)


def test_raise_facing_bet_names_protection_and_indifferent_targets():
    """A raise over a bet explains which worse-equity hands are denied."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "RAI"
    combos = {
        "AsKd": ("ace_high", "no_draw", {"F": 1.0}),
        "QhTh": ("king_high", "oesd", {"F": 0.5, "C": 0.5}),
        "JcTc": ("top_pair", "no_draw", {"C": 1.0}),
    }
    category_index = {"ace_high": 0, "king_high": 1, "top_pair": 2}
    draw_index = {"no_draw": 0, "oesd": 1}
    actor_range = _arrays()
    made_range = [0] * 1326
    draw_range = [0] * 1326
    fold_strategy = _arrays()
    call_strategy = _arrays()
    for combo, (made, draw, frequencies) in combos.items():
        idx = gf.combo_index_for_hand(combo)
        actor_range[idx] = 1.0
        made_range[idx] = category_index[made]
        draw_range[idx] = draw_index[draw]
        fold_strategy[idx] = frequencies.get("F", 0.0)
        call_strategy[idx] = frequencies.get("C", 0.0)
    response = {
        "game": {"active_position": "SB", "board": "Js9h3c"},
        "action_solutions": [
            {"action": {"code": "F"}, "total_frequency": 0.50,
             "strategy": fold_strategy, "evs": _arrays()},
            {"action": {"code": "C"}, "total_frequency": 0.50,
             "strategy": call_strategy, "evs": _arrays()},
        ],
        "players_info": [{
            "player": {"position": "SB"}, "range": actor_range,
            "hand_categories": [
                {"name": name, "index": index, "total_frequency": 0.33}
                for name, index in category_index.items()
            ],
            "draw_categories": [
                {"name": name, "index": index, "total_frequency": 0.5}
                for name, index in draw_index.items()
            ],
        }],
        "hand_categories_range": made_range,
        "draw_categories_range": draw_range,
    }
    context["_coach_response_solutions"] = {"flop:RAI": response}

    digest = ct.build_teaching_digest(context)
    decision = digest["decisions"][0]
    job = decision["aggression_job"]
    assert_eq(job["combo_job"], "hybrid")
    assert_true(not job["is_alternative"])
    assert_in("AKo", job["protection_targets"])
    assert_in("QTs", job["protection_targets"])
    assert_in("QTs", job["value_targets"])
    assert_in("QTs", job["indifferent_targets"])


def test_coach_teaching_h3835_covers_decisions_in_action_order():
    """Every Hero decision is explained in order; deeper teaching stays selective."""
    context = _h3835_multi_decision_context()
    digest = ct.build_teaching_digest(context)
    decisions = digest["all_decisions"]
    assert [row["coverage_label"] for row in decisions] == [
        "Preflop", "Flop ①", "Flop ②", "Turn", "River",
    ]
    assert [row["actual_action"]["code"] for row in decisions] == ["C", "X", "R5", "R7", "RAI"]
    assert [row["ev_loss_bb"] for row in decisions] == [0.0] * 5
    assert_eq(len(digest["decisions"]), 2, "correct hands may offer two teaching candidates")
    fallback = ct.render_fallback(digest)
    positions = [fallback.index(f"{row['coverage_label']}：") for row in digest["all_decisions"]]
    assert_eq(positions, sorted(positions), "fallback should follow the action line")
    fallback_audit = ct.audit_draft(fallback, digest)
    assert_true(fallback_audit.ok, str(fallback_audit.violations))

def test_correct_check_raise_node_beats_bare_check_for_coaching_focus():
    """A check-raise must outrank the bare check earlier on the same street."""
    context = _h3835_multi_decision_context()
    context["hero_spots"] = context["hero_spots"][:4]
    context["solutions"] = context["solutions"][:4]

    digest = ct.build_teaching_digest(context)

    assert_eq(
        [row["coverage_label"] for row in digest["decisions"]],
        ["Flop ②", "Turn"],
        "flop response raise and turn bet should replace the bare flop check",
    )
    assert_eq(digest["decisions"][0]["actual_action"]["code"], "R5")


def test_coach_teaching_h3841_focuses_on_mistake_and_explains_equity_source():
    """H3841: the missed turn shove, not a correct flop, owns the explanation."""
    digest = ct.build_teaching_digest(_h3841_mistake_focus_context())
    assert_true(digest is not None)
    assert_eq([row["coverage_label"] for row in digest["decisions"]], ["Turn"])
    decision = digest["decisions"][0]
    assert_eq(decision["preferred_action"]["code"], "RAI")
    assert_eq(decision["hero_role"]["made_hand"], "no_made_hand")
    assert_in("同花聽牌", decision["hero_role"]["draw_summary"])
    assert_in("卡順聽牌", decision["hero_role"]["draw_summary"])
    assert_true(decision.get("draw_aggression") is not None)
    assert_eq(
        decision["causal_mechanisms"][0]["id"],
        "draw_equity_aggressive_allocation",
    )


    fallback = ct.render_fallback(digest)
    assert_in("同花聽牌", fallback)
    assert_in("卡順聽牌", fallback)
    assert_in("未成牌", fallback)
    assert_in("all-in", fallback)
    assert_in("Flop：check 正確", fallback)
    fallback_audit = ct.audit_draft(fallback, digest)
    assert_true(fallback_audit.ok, str(fallback_audit.violations))


def test_coach_teaching_h3840_explains_showdown_value_against_draws():
    """H3840: bottom pair calls because it still leads verified unmade draws."""
    digest = ct.build_teaching_digest(_h3840_showdown_value_context())
    assert_true(digest is not None)
    decision = digest["decisions"][0]
    showdown = decision.get("showdown_value")
    assert_true(showdown is not None)
    assert_true(showdown["unpaired_draw_share"] >= 0.30)
    assert_in("卡順聽牌", showdown["draw_labels"])
    assert_in("兩頭順子聽牌", showdown["draw_labels"])
    assert_eq(decision["causal_mechanisms"][0]["id"], "made_hand_showdown_buffer")

    fallback = ct.render_fallback(digest)
    assert_in("仍領先", fallback)
    assert_in("未成牌", fallback)
    assert_in("順", fallback)
    assert_in("不需要領先整個下注 range", fallback)
    assert_true(ct.audit_draft(fallback, digest).ok)


def test_coach_teaching_keeps_off_tree_hero_decision_visible_and_neutral():
    """A 0%-reach Hero action is still a decision, but has no EV verdict."""
    context = _h3835_multi_decision_context()
    hero_idx = gf.combo_index_for_hand("9c3c")
    turn_solution = context["solutions"][3]
    turn_solution["players_info"][0]["range"][hero_idx] = 0.0

    digest = ct.build_teaching_digest(context)
    assert_true(digest is not None)
    assert_eq(len(digest["all_decisions"]), 5)
    turn = digest["all_decisions"][3]
    assert_eq(turn["coverage_label"], "Turn")
    assert_true(turn.get("off_tree"), "Turn must be represented as off-tree")
    assert_in("無法判定對錯", turn["coverage_verdict"])

    fallback = ct.render_fallback(digest)
    assert_in("Turn", fallback)
    assert_in("off-tree", fallback)
    assert_in("無法判定對錯", fallback)
    assert_true(ct.audit_draft(fallback, digest).ok)

    freeform_misgrade = "轉牌 all-in 正確，整手打得很好；river 的混合策略也可以接受。"
    misgrade_audit = ct.audit_draft(freeform_misgrade, digest)
    assert_in("off-tree decision graded turn", misgrade_audit.violations)


def test_coach_teaching_h3818_keeps_range_and_blocker_roles_separate():
    """H3818 shape: nut-region capacity is primary; negative blocker stays secondary."""
    digest = ct.build_teaching_digest(_h3818_like_context())
    assert_true(digest is not None)
    decision = digest["decisions"][0]
    assert_eq(decision["hero_role"]["range_band"], "range 底端")
    assert_eq(decision["hero_role"]["made_hand_label"], "未成牌")
    assert_eq(decision["blocker"]["direction"], "unfavorable")
    assert_eq(decision["blocker"]["same_class_suit_sensitivity"], "high")
    assert_eq(decision["drivers"]["primary"], "雙方強牌結構")
    assert_true(decision["size_structure"] is not None, "larger size is more polarized")

    assert not ct.audit_draft("QdJs blocks JT nuts。", digest).ok


def test_coach_teaching_low_spr_vulnerable_pair_selects_equity_denial():
    """Low-SPR 88: range-EQ deficit is a guardrail; denial explains the jam."""
    digest = ct.build_teaching_digest(_low_spr_88_context())
    assert_true(digest is not None)
    decision = digest["decisions"][0]
    assert_eq(decision["hero_role"]["made_hand"], "third_pair")
    assert_eq(decision["preferred_action"]["code"], "RAI")
    assert_eq(decision["range_equity"]["use"], "prevents_bad_inference")
    assert_true(decision["equity_denial"] is not None)
    assert_true(decision["equity_denial"]["effective_spr"] < 0.4)
    assert_eq(
        decision["drivers"]["primary"],
        "低 SPR 下的 equity denial 與脆弱成牌保護",
    )
    assert_eq(decision["causal_mechanisms"][0]["id"], "low_spr_equity_denial")
    assert_eq(
        decision["causal_mechanisms"][0]["evidence_tier"],
        "B_within_node_structure",
    )
    assert_in("半詐唬", decision["causal_mechanisms"][0]["forbidden_inferences"])
    assert_eq(decision["node_context"]["hero_preflop_role"], "caller")
    assert_eq(decision["node_context"]["villain_preflop_role"], "3bettor")
    assert_eq(decision["node_context"]["hero_relative_position"], "IP")


def test_coach_teaching_normalizes_gtow_fullhouse_alias():
    """GTOW's fullhouse spelling participates in Chinese labels and polar sizing."""
    player_info = {
        "hand_categories": [{
            "name": "fullhouse", "index": 0, "total_frequency": 0.25,
            "actions_total_combos": {"RAI": 10},
        }],
    }
    assert_eq(ct._category_shares(player_info), {"full_house": 0.25})
    assert_eq(ct._action_composition(player_info, "RAI"), {"full_house": 1.0})
    assert_eq(ct._MADE_ZH[ct._normalize_category("fullhouse")], "葫蘆")


@pytest.mark.integration
def test_coach_teaching_advanced_equity_buckets_quantify_range_and_size_shape():
    """Advanced buckets expose top-end ownership and relative size polarization."""
    def buckets(top, strong, middle, weak):
        return [
            {"name": "hands_90_100", "total_frequency": top},
            {"name": "hands_80_90", "total_frequency": strong},
            {"name": "hands_70_80", "total_frequency": 0.0},
            {"name": "hands_60_70", "total_frequency": middle / 2},
            {"name": "hands_50_60", "total_frequency": middle / 2},
            {"name": "hands_25_50", "total_frequency": weak / 2},
            {"name": "hands_0_25", "total_frequency": weak / 2},
        ]

    hero = {"equity_buckets_advanced": buckets(0.12, 0.28, 0.30, 0.30)}
    villain = {"equity_buckets_advanced": buckets(0.03, 0.17, 0.40, 0.40)}
    structure = ct._range_structure("HJ", "BB", hero, villain)
    assert_true(structure is not None)
    assert_eq(structure["nut_region"]["owner"], "HJ")
    assert_eq(structure["nut_region"]["label"], "90–100% equity 頂端區域")
    assert_true(structure["nut_region"]["gap"] > 0.08)

    solution = {
        "action_solutions": [
            {
                "action": {"code": "R2", "betsize_by_pot": 0.25},
                "total_frequency": 0.60,
                "equity_buckets_advanced": buckets(0.05, 0.20, 0.50, 0.25),
            },
            {
                "action": {"code": "R8", "betsize_by_pot": 1.00},
                "total_frequency": 0.20,
                "equity_buckets_advanced": buckets(0.20, 0.20, 0.15, 0.45),
            },
        ],
    }
    size = ct._size_structure(solution, {"hand_categories": []})
    assert_true(size is not None)
    assert_eq(size["evidence_source"], "advanced_equity_buckets")
    assert_true(size["larger_profile"]["strong"] > size["smaller_profile"]["strong"])
    assert_true(size["larger_profile"]["weak"] > size["smaller_profile"]["weak"])
    assert_true(size["larger_profile"]["middle"] < size["smaller_profile"]["middle"])

    import coach_causal_rules as rules

    mechanisms = rules.select_causal_mechanisms({
        "range_plan": {
            "facing_bet": False,
            "frequencies": {"X": 0.5},
            "strength": "mixed",
        },
        "range_evidence": [],
        "range_equity": {"use": "omit"},
        "range_structure": structure,
    })
    assert_eq(mechanisms[-1]["id"], "top_equity_region_structure")

    conflicting = dict(structure)
    conflicting["strong_region"] = dict(structure["strong_region"], owner="BB")
    assert_true(not rules._aligned_top_equity_structure({"range_structure": conflicting}))


def test_coach_teaching_blocker_frequency_delta_keeps_opponent_card_semantics():
    """Per-card action deltas are conditional on Villain's card, not Hero's hand."""
    solution = {
        "blockers_frequencies": [
            {
                "card": "As",
                "actions": [
                    {"action": "X", "frequency": 0.04},
                    {"action": "R2", "frequency": -0.03},
                ],
            },
            {
                "card": "Qh",
                "actions": [
                    {"action": "X", "frequency": -0.01},
                    {"action": "R2", "frequency": 0.02},
                ],
            },
        ],
    }
    effects = ct._opponent_card_action_effects(solution, "R2")
    assert_true(effects is not None)
    assert_eq(effects["semantics"], "conditional_on_villain_card")
    assert_eq(effects["action_code"], "R2")
    assert_eq(effects["largest_effects"][0]["card"], "As")
    assert_eq(effects["largest_effects"][0]["direction"], "decrease")
    assert_true(effects["largest_effects"][0]["delta"] < 0)
    assert_in("不可解讀成 Hero 手牌", effects["scope"])


def test_coach_teaching_value_size_uses_exact_class_allocation_without_polar_claim():
    """A pure 44 jam supports class allocation, not invented range polarization."""
    digest = ct.build_teaching_digest(_value_size_context())
    assert_true(digest is not None)
    decision = digest["decisions"][0]
    assert_eq(decision["hero_role"]["made_hand"], "full_house")
    assert_eq(decision["preferred_action"]["code"], "RAI")
    assert_true(decision["size_choice"] is not None)
    assert_eq(decision["size_choice"]["combo_count"], 3)
    assert_eq(decision["drivers"]["primary"], "價值 hand class 的 size allocation")
    assert_true(decision["size_structure"] is None)

    fallback = ct.render_fallback(digest)
    assert_in("同類手牌的尺寸分配", fallback)
    assert_not_in("更極化", fallback)
    fallback_audit = ct.audit_draft(fallback, digest)
    assert_true(fallback_audit.ok, str(fallback_audit.violations))


def test_coach_teaching_fallback_is_short_and_teachable():
    """Audit fallback: selective natural coaching, no raw internal dump."""
    digest = ct.build_teaching_digest(_h3818_like_context())
    answer = ct.render_fallback(digest)
    assert_in("River bet 58% pot 正確", answer)
    assert_not_in("*核心判斷*", answer)
    assert_not_in("*你要記得*", answer)
    assert_in("同花", answer)
    assert_not_in("percentile", answer)
    assert_not_in("removal", answer)
    assert_not_in("JT", answer)

    digest["decisions"][0]["blocker"] = None
    digest["decisions"][0]["drivers"]["primary"] = "Hero 這個 combo 的 range 角色與 EV"
    no_blocker_answer = ct.render_fallback(digest)
    assert_not_in("blocker", no_blocker_answer)


def test_coach_teaching_distinguishes_actual_size_from_solver_bucket():
    """A 38% real bet mapped to 58% must retain both labels in coaching."""
    context = _h3818_like_context()
    context["hero_spots"][0]["actual_pot_pct"] = 0.38
    digest = ct.build_teaching_digest(context)
    decision = digest["decisions"][0]

    action = decision["actual_action"]
    assert action["actual_pot_ratio"] == pytest.approx(0.38)
    assert round(action["pot_ratio"] * 100) == 58
    fallback = ct.render_fallback(digest)
    assert fallback.index("38%") < fallback.index("58%")
    audit = ct.audit_draft(fallback, digest)
    assert_true(audit.ok, str(audit.violations))


def test_coach_teaching_keeps_low_reach_node_with_caveat():
    """Low-reach river: keep useful node facts, but downgrade confidence."""
    context = _h3818_like_context()
    idx = gf.combo_index_for_hand("QdJs")
    context["solutions"][0]["players_info"][0]["range"][idx] = 0.0035
    digest = ct.build_teaching_digest(context)
    assert_true(digest is not None)
    assert_eq(digest["confidence"], "medium")
    assert_eq(digest["decisions"][0]["confidence"], "medium")
    assert_in("少量到達", digest["decisions"][0]["scope"])


    fallback = ct.render_fallback(digest)
    assert_in("少量到達", fallback)
    assert_not_in("River 是前街低頻線", fallback)


@pytest.mark.integration
def test_session_initial_teaching_block_caches_digest():
    """The prompt summarizes decisions while the digest stays available for auditing."""
    from gemini_session import GeminiSessionManager

    context = _h3818_like_context()
    block = GeminiSessionManager._initial_teaching_block(context)
    assert_in("River", block)
    assert_true(context.get("_teaching_digest") is not None)


def _narrator(context=None):
    from gemini_session import GeminiSessionManager

    manager = GeminiSessionManager.__new__(GeminiSessionManager)
    manager._logger = logging.getLogger("test")
    manager._openai_coach_client = object()
    manager.coach_narrator_model = "test-model"
    manager.coach_narrator_reasoning = "low"
    manager.coach_narrator_max_output_tokens = 900
    manager.histories = {}
    if context is not None:
        manager._initial_teaching_block(context)
    return manager


@pytest.mark.integration
def test_session_initial_coaching_replaces_unsupported_draft():
    context = _h3818_like_context()
    manager = _narrator(context)
    manager._call_openai_narrator = AsyncMock(return_value=(
        "*核心判斷*\nRiver bet 正確。\n\n"
        "*為什麼*\nQdJs blocks JT nuts。\n\n"
        "*你要記得*\n每次都 bluff。"
    ))
    answer = asyncio.run(manager._verified_initial_coaching(
        1, "prompt", context, "H3818", disable_tools=True,
    ))
    assert_true(len(answer.strip()) >= 20, "second coaching message must survive repair")
    assert_not_in("JT", answer)
    assert_not_in("nuts", answer)
    assert manager._call_openai_narrator.await_count == 2


@pytest.mark.integration
def test_session_initial_coaching_accepts_selective_natural_first_draft():
    """Happy path keeps one grounded insight instead of replaying the solver card."""
    context = _h3835_multi_decision_context()
    manager = _narrator(context)
    draft = (
        "整手沒有實質 EV 損失，真正值得看的是 river。"
        "這個 combo 雖然最常 check，但 all-in 也是 solver 保留的 mix；"
        "主動打光不需要因為頻率較低而修正。"
    )

    manager._call_openai_narrator = AsyncMock(return_value=draft)
    answer = asyncio.run(manager._verified_initial_coaching(
        3, "prompt", context, "H3835", disable_tools=True,
    ))
    assert_eq(answer, draft)
    manager._call_openai_narrator.assert_awaited_once()


@pytest.mark.integration
def test_session_initial_coaching_accepts_grounded_repair():
    """Coach session: one constrained rewrite preserves the LLM narrator role."""
    context = _h3818_like_context()
    manager = _narrator(context)
    manager.histories = {2: ["base-history"]}
    observed_histories = []
    observed_prompts = []
    drafts = iter([
        (
            "*核心判斷*\nRiver bet 正確。\n\n"
            "*為什麼*\nQdJs blocks JT nuts。\n\n"
            "*你要記得*\n每次都 bluff。\n\n"
            "FOLLOWUP: River 為什麼能下注？"
        ),
        (
            "*核心判斷*\nRiver 的 bet 58% pot 是正確選擇。\n\n"
            "*為什麼*\nRiver 時它是 range 底端的未成牌，沒有聽牌；"
            "平均 range equity 無法選擇下注 size，應改看各 size 的 range construction；"
            "HJ 的同花、set較多；blocker 對這個 bluff 不利，它不是支持下注的理由。\n\n"
            "*你要記得*\n先找雙方誰擁有更多可辨認的強牌類別，"
            "再用 blocker 排序 value 或 bluff 候選，而不是反過來編理由。"
            "這條結論只適用目前的深度、牌面與 action line。"
        ),
    ])

    async def fake_chat(prompt, system, usage_acc=None):
        observed_prompts.append(prompt)
        observed_histories.append(list(manager.histories[2]))
        manager.histories[2].append(f"internal-draft-{len(observed_histories)}")
        return next(drafts)

    manager._call_openai_narrator = fake_chat
    original_question = "面對對手全下，我應該跟注還是棄牌？對方範圍有哪些牌？"
    answer = asyncio.run(manager._verified_initial_coaching(
        2, "prompt", context, original_question, disable_tools=True,
    ))
    assert_in("range 底端的未成牌", answer)
    assert_in("blocker 對這個 bluff 不利", answer)
    assert_not_in("JT", answer)
    assert_eq(
        observed_histories,
        [["base-history"], ["base-history"]],
        "repair must not see the rejected draft in conversation history",
    )
    assert_in("FOLLOWUP: River 為什麼能下注？", answer)
    assert_in(f"使用者原問題：{original_question}", observed_prompts[1])


@pytest.mark.integration
def test_session_grounded_initial_narrator_uses_openai_without_gemini_context():
    """OpenAI narrates the distilled card without loading Gemini coach context."""
    manager = _narrator()
    response = SimpleNamespace(
        output_text="grounded narrator",
        usage=SimpleNamespace(input_tokens=100, output_tokens=25, total_tokens=125,
                              output_tokens_details=SimpleNamespace(reasoning_tokens=7)),
    )
    create = AsyncMock(return_value=response)
    manager._openai_coach_client = SimpleNamespace(responses=SimpleNamespace(create=create))
    usage = {}
    answer = asyncio.run(manager._generate_initial_narrator(
        7, "card", digest={"decisions": [{}]},
        usage_acc=usage, system_override="narration policy",
    ))
    request = create.await_args.kwargs
    assert request["model"] == manager.coach_narrator_model
    assert request["instructions"] == "narration policy"
    assert request["input"] == "card"
    assert_eq(answer, "grounded narrator")
    assert_eq(usage["prompt_tokens"], 100)
    assert_eq(usage["thinking_tokens"], 7)


@pytest.mark.integration
def test_coach_hand_uses_shared_followup_extractor():
    """Initial coaching strips and stores only pipeline-answerable followups."""
    from coach_runtime import ChatWorkflow, WorkflowDeps
    from gemini_session import GeminiSessionManager

    context = {"text": "solver card"}

    captured_prompts = []

    async def generate_initial(chat_id, prompt, *args, **kwargs):
        captured_prompts.append(prompt)
        return "回答本文\nFOLLOWUP: Turn 對手下注 50% pot，Hero AhKh 要怎麼打？"

    workflow = ChatWorkflow(WorkflowDeps(
        get_hand_context=lambda chat_id: context,
        clear_followup_node_street=lambda chat_id: None,
        build_evidence_context=lambda chat_id: "",
        history_for_evidence=lambda chat_id: "",
        evaluate_hand=lambda chat_id, args: "",
        execute_tool=lambda *a, **k: "",
        model_response=lambda **kwargs: None,
        accept_history=lambda *a, **k: None,
        tool_status=lambda result: "ok",
        model="test", max_tool_calls=1, max_evidence_rounds=1,
        reasoning="low", max_output_tokens=100, logger=logging.getLogger("test"),
        build_teaching_block=lambda ctx: "骨架",
        generate_initial=generate_initial,
        extract_followups=GeminiSessionManager.extract_followups,
    ))

    answer = asyncio.run(workflow.coach_hand(
        1, context, hand_description="hand", user_text="user",
        source_instruction="instruction",
    ))
    assert_eq(answer, "回答本文")
    assert_in("骨架", captured_prompts[0])
    assert_eq(context["followup_questions"],
              ["Turn 對手下注 50% pot，Hero AhKh 要怎麼打？"])


@pytest.mark.integration
def test_session_grounded_initial_narrator_does_not_fall_back_to_another_llm():
    """An OpenAI outage degrades honestly instead of unaudited Gemini prose."""
    manager = _narrator()
    manager._call_openai_narrator = AsyncMock(side_effect=RuntimeError("provider failure"))
    answer = asyncio.run(manager._generate_initial_narrator(
        7, "card", digest={"decisions": [{}]},
        disable_tools=True, system_override="test",
    ))
    assert_in("solver 事實卡", answer)
    assert_not_in("gemini", answer.lower())


@pytest.mark.integration
def test_initial_coach_provider_failure_uses_fallback_once(monkeypatch):
    context = _h3818_like_context()
    manager = _narrator(context)
    manager._call_openai_narrator = AsyncMock(side_effect=RuntimeError("quota exhausted"))
    monkeypatch.setattr("gemini_session.render_teaching_fallback", lambda digest: "fallback")
    answer = asyncio.run(manager._verified_initial_coaching(
        7, "card", context, "H3912", disable_tools=True,
    ))
    assert answer == "fallback"
    manager._call_openai_narrator.assert_awaited_once()


def test_coach_teaching_ignores_zero_frequency_ev_noise():
    """Coach focus and loss must not use an action outside the solver mix."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "C"
    action_rows = context["solutions"][0]["action_solutions"]
    hero_idx = gf.combo_index_for_hand("8s8d")
    # Fold/call/RAI: all-in has an impossible high EV but is below the same
    # 1% in-mix floor used by the deviation grader.
    action_rows[0]["strategy"][hero_idx] = 0.33
    action_rows[0]["evs"][hero_idx] = -3.0
    action_rows[1]["strategy"][hero_idx] = 0.669
    action_rows[1]["evs"][hero_idx] = -2.62
    action_rows[2]["strategy"][hero_idx] = 0.001
    action_rows[2]["evs"][hero_idx] = 7.30

    digest = ct.build_teaching_digest(context)
    assert_true(digest is not None)
    decision = digest["decisions"][0]
    assert_eq(decision["preferred_action"]["code"], "C")
    assert_eq(decision["best_action_by_ev"]["code"], "C")
    assert_eq(decision["ev_loss_bb"], 0.0)
    assert_true(decision["equity_denial"] is None)


def test_coach_teaching_card_parser_does_not_read_words_as_combos():
    """English prose such as 'exact combo' must not tokenize as AcTc."""
    digest = ct.build_teaching_digest(_low_spr_88_context())
    answer = (
        "*核心判斷*\nFlop fold 是明顯失誤。\n\n"
        "*為什麼*\n這個 exact combo 是脆弱第三對，低 SPR 下應 all-in。\n\n"
        "*你要記得*\n先看這個 combo 的 solver action；只適用目前 node。"
    )
    violations = ct.audit_draft(answer, digest).violations
    assert not violations


def test_coach_teaching_audit_ignores_followup_questions_not_claims():
    """Suggested questions may name hypotheticals; they are not coach claims."""
    digest = ct.build_teaching_digest(_low_spr_88_context())
    with_questions = ct.render_fallback(digest) + (
        "\n\n• 若 Hero 改拿 A♥️8♥️，策略會如何？"
        "\n• SB 哪些牌會面對 all-in 繼續？"
        "\n• 如果 turn 是 K☘️，range 會怎麼調整？"
    )
    audit = ct.audit_draft(with_questions, digest)
    assert_true(audit.ok, str(audit.violations))


def test_coach_teaching_mixed_action_is_frequency_preference_not_error():
    """A meaningful fold/raise mix teaches allocation without reversing verdict."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "F"
    rows = context["solutions"][0]["action_solutions"]
    idx = gf.combo_index_for_hand("8s8d")
    rows[0]["strategy"][idx], rows[0]["evs"][idx] = 0.42, 0.0
    rows[1]["strategy"][idx], rows[1]["evs"][idx] = 0.02, -4.0
    rows[2]["strategy"][idx], rows[2]["evs"][idx] = 0.56, 8.0

    digest = ct.build_teaching_digest(context)
    decision = digest["decisions"][0]
    assert_eq(decision["ev_loss_bb"], 0.0)
    mix = decision["mix_strategy"]
    assert mix["actual_frequency"] == 0.42
    assert mix["preferred_frequency"] == 0.56
    assert mix["actual_label"] in mix["mixed_labels"]
    assert "exact_combo_mix" not in {row["id"] for row in decision["causal_mechanisms"]}
    fallback = ct.render_fallback(digest)
    assert_in("沒有實質 EV 損失", fallback)
    assert_true(ct.audit_draft(fallback, digest).ok)


@pytest.mark.integration
def test_followup_why_facts_include_guarded_removal_and_range_structure():
    """The GPT sees blocker/range facts, while the final prompt can stay concise."""
    import coach_facts as cf

    context = _h3818_like_context()
    facts = cf.fetch_followup_facts(
        cf.Ctx(question="river 為什麼這手可以下注？", hand_context=context),
        "why_action", street="river",
    )
    rendered = facts.render()
    assert_in("GTOW removal metrics", rendered)
    assert_in("value removal", rendered)
    assert_in("trash removal", rendered)
    assert_in("同 hand class 花色敏感度", rendered)
    assert_in("可辨認強牌類別", rendered)
    assert_in("HJ 的同花、set較多", rendered)


def test_followup_decision_renderer_labels_top_equity_as_proxy_not_nuts():
    """Advanced equity buckets quantify range tops without claiming literal nuts."""
    lines = ct.render_decision_evidence({
        "hero_role": {}, "drivers": {}, "scope": "node only",
        "range_structure": {
            "nut_region": {
                "owner": "HJ", "label": "90–100% equity 頂端區域",
                "hero_share": 0.20, "villain_share": 0.10,
            },
            "strong_region": {},
        },
    })
    rendered = "\n".join(lines)
    assert_in("Range 強端 proxy", rendered)
    assert_in("不是 literal nuts", rendered)


@pytest.mark.integration
def test_followup_why_facts_include_low_spr_equity_denial_guardrail():
    """A vulnerable made-hand jam carries denial evidence, not a range-EQ shortcut."""
    import coach_facts as cf

    context = _low_spr_88_context()
    facts = cf.fetch_followup_facts(
        cf.Ctx(question="flop 為什麼這手要 all-in？", hand_context=context),
        "why_action", street="flop",
    )
    rendered = facts.render()
    assert_in("Equity denial", rendered)
    assert_in("脆弱成牌", rendered)
    assert_in("未成牌與聽牌", rendered)
    assert_in("Range equity gate=prevents_bad_inference", rendered)
    assert_in("range 劣勢不能直接翻譯成 fold", rendered)


def test_coach_teaching_audit_rejects_in_mix_action_called_error():
    """A selected solver-supported mix branch cannot be narrated as a leak."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "F"
    rows = context["solutions"][0]["action_solutions"]
    idx = gf.combo_index_for_hand("8s8d")
    rows[0]["strategy"][idx], rows[0]["evs"][idx] = 0.42, 0.0
    rows[1]["strategy"][idx], rows[1]["evs"][idx] = 0.02, -4.0
    rows[2]["strategy"][idx], rows[2]["evs"][idx] = 0.56, 8.0
    digest = ct.build_teaching_digest(context)
    answer = "Flop fold 是小錯誤；這個 combo 應該改用 all-in。"
    assert_in(
        "verdict mismatch flop:in-mix-called-error",
        ct.audit_draft(answer, digest).violations,
    )


def test_coach_teaching_low_ev_offmix_action_stays_offmix():
    """Negligible EV loss and solver support are separate deterministic facts."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "C"
    rows = context["solutions"][0]["action_solutions"]
    idx = gf.combo_index_for_hand("8s8d")
    rows[0]["strategy"][idx], rows[0]["evs"][idx] = 0.0, -3.0
    rows[1]["strategy"][idx], rows[1]["evs"][idx] = 0.0, 7.99
    rows[2]["strategy"][idx], rows[2]["evs"][idx] = 1.0, 8.0
    digest = ct.build_teaching_digest(context)
    fallback = ct.render_fallback(digest)
    assert_in("不在可採信的 solver mix", fallback)
    unrelated_fold = fallback.replace(
        "\n\n",
        "\n\n這手第二對不該 fold。",
        1,
    )
    assert_not_in(
        "verdict mismatch flop:in-mix-called-error",
        ct.audit_draft(unrelated_fold, digest).violations,
    )


def test_coach_audit_separates_prior_actions_from_later_turn_and_river_verdicts():
    """A chronological summary must not transfer earlier solver support to a bad call."""
    import copy
    digest = ct.build_teaching_digest(_h3835_multi_decision_context())
    decisions = digest["all_decisions"]
    turn_call = next(row for row in decisions if row["street"] == "turn")
    turn_check = copy.deepcopy(turn_call)
    turn_check["actual_action"].update(code="X", label="check", frequency=0.5)
    turn_check["ev_loss_pot"] = 0.0
    turn_check["coverage_label"] = "Turn ①"
    turn_call["actual_action"].update(code="C", label="call", frequency=0.0)
    turn_call["ev_loss_pot"] = 0.04
    turn_call["ev_loss_bb"] = 0.32
    turn_call["coverage_label"] = "Turn ②"
    decisions.insert(decisions.index(turn_call), turn_check)
    river = next(row for row in decisions if row["street"] == "river")
    river["off_tree"] = True

    good = (
        "這手要修正的是 Turn 面對下注後的跟注；"
        "前面的 call 與 check 都受 solver 支持，River 則沒有這手牌的策略對照。"
    )
    violations = ct.audit_draft(good, digest).violations
    assert_not_in("verdict mismatch turn:loss-called-correct", violations)
    assert_not_in("off-tree decision graded river", violations)

    numbered = ct.audit_draft(
        "Turn ①：check 正確，solver 最常用這個動作。"
        "Turn ②：call 有實質 EV 損失，應偏向 fold。"
        "River：check 屬 off-tree，這個 combo 0% 到達此節點，無法判定對錯。",
        digest,
    ).violations
    assert_not_in("verdict mismatch turn:loss-called-correct", numbered)

    bad = ct.audit_draft("Turn 面對下注的 call 受到 solver 支持。River check 正確。", digest).violations
    assert_in("off-tree decision graded river", bad)
    contradictory_river = ct.audit_draft(
        "River check 正確，但沒有這手牌的策略對照。", digest,
    ).violations
    assert_in("off-tree decision graded river", contradictory_river)
    numbered_bad = ct.audit_draft("Turn ②：call 正確。", digest).violations
    assert_in("verdict mismatch turn:loss-called-correct", numbered_bad)


def test_h3931_fallback_keeps_scored_decisions_readable_when_model_fails():
    """A failed narrator must not collapse a scored hand to a data-warning line."""
    digest = json.loads(
        (SCRIPTS_DIR / "test_fixtures" / "coach_h3931_digest.json").read_text()
    )
    answer = ct.render_fallback(digest)
    assert_not_in("目前缺少可用的 exact-combo solver 對照", answer)
    assert_eq(answer.count("*Turn*"), 1)
    assert_in("0.32bb", answer)
    assert_not_in("fourth_pair", answer)
    assert_true(ct.audit_draft(answer, digest).ok, answer)


def test_coach_teaching_single_focus_core_verdict_binds_without_street_word():
    """The core verdict cannot evade auditing by saying '這裡' instead of Turn."""
    digest = ct.build_teaching_digest(_low_spr_88_context())
    answer = "Flop 這裡 fold 沒有實質 EV 損失；低 SPR 下仍可繼續。"
    assert_in(
        "verdict mismatch flop:loss-called-correct",
        ct.audit_draft(answer, digest).violations,
    )


def test_coach_tool_registry_translates_provider_neutral_schemas_for_openai():
    """The GPT tool registry preserves every solver tool with JSON Schema types."""
    from coach_tools import coach_tool_specs

    specs = {spec.name: spec for spec in coach_tool_specs(False)}
    assert_true("query_coach_facts" in specs)
    assert_true("query_gto" in specs)
    assert_true("query_next_actions" in specs)
    assert_true("evaluate_hand" in specs)
    tool = specs["query_gto"].as_openai_tool()
    assert_eq(tool["type"], "function")
    assert_eq(tool["parameters"]["type"], "object")
    assert_eq(tool["parameters"]["properties"]["street"]["type"], "string")

    db_specs = {spec.name for spec in coach_tool_specs(True)}
    assert_true({
        "lookup_hand", "get_training_plan", "get_progress",
        "query_ledger_summary", "query_ledger_hands",
    }.issubset(db_specs), "GPT follow-ups must retain every ledger/session tool")


def test_evidence_audit_rejects_invented_combo_number_and_category():
    """Generic follow-up prose cannot invent range members, percentages or hand types."""
    bundle = EvidenceBundle()
    bundle.add_text(
        "query_gto", {"street": "turn"},
        "BTN turn bet range：頂對 40%；KQs check 80%",
    )
    audit = audit_evidence_answer(
        "BTN 用 AA 下注 73%，因為它是 set。", bundle, ["E1.1"],
        require_refs=True,
    )
    assert_true(not audit.ok)
    joined = " | ".join(audit.violations)
    assert_in("AA", joined)
    assert_in("73%", joined)
    assert_in("set", joined)


@pytest.mark.parametrize("fact,claim,violation", [
    ("board=7h5c4c；A7s 下注 87%", "這是濕潤牌面，所以 A7s 下注 87%。", "濕潤"),
    ("此節點沒有可量化頻率", "對手會棄牌 73%。", "73%"),
    ("solver 動作：下注1.5 80%", "面對 1.3 的下注，這手跟注。", "action number"),
    ("HJ 的 90–100% equity 頂端區域較多；這不是 literal nuts",
     "所以 HJ 有 nut advantage、這手是 nuts。", "literal nuts"),
    ("HJ 的同花、set較多\nGTOW removal metrics：blocker 方向 unfavorable",
     "這手 blocks 同花，所以適合詐唬。", "blocker target"),
    ("92s：equity 74%；solver 動作：跟注 100%", "這手 EV 最高的路線是跟注。", "EV ranking"),
    ("92s：solver 動作跟注 100%", "跟注是為了保留對手下注範圍。", "induced-action"),
    ("A6s：加注 54% | 棄牌 42% | 跟注 2%", "如果不想加注，就直接 fold。", "personalized"),
], ids=["texture", "no-numbers", "size", "nuts", "blocker", "ev", "induce", "mix"])
def test_evidence_rejects_unsupported_claim(fact, claim, violation):
    bundle = EvidenceBundle()
    bundle.add_text("query_coach_facts", {}, fact)
    refs = [f"E1.{i}" for i in range(1, len(fact.splitlines()) + 1)]
    audit = audit_evidence_answer(claim, bundle, refs, require_refs=True)
    assert not audit.ok
    assert any(violation in error for error in audit.violations), audit.violations


def test_evidence_audit_requires_causal_gate_for_category_to_action_join():
    """More sets in a range do not alone prove the betting range is strong."""
    bundle = EvidenceBundle()
    bundle.add_text(
        "query_coach_facts", {},
        "因果優先序：exact combo mixed strategy；次要機制：range equity guardrail\n"
        "可辨認強牌類別：CO 的set較多",
    )
    answer = "CO 有較多 set，因此讓整體下注 range 有足夠強度。"
    audit = audit_evidence_answer(answer, bundle, ["E1.1"], require_refs=True)
    assert_in("unconditioned range category", " | ".join(audit.violations))

    supported = EvidenceBundle()
    supported.add_text(
        "query_coach_facts", {},
        "因果優先序：exact combo；次要機制：range 頂端與強端的厚度\n"
        "可辨認強牌類別：CO 的順子、set較多",
    )
    allowed = audit_evidence_answer(
        "CO 有較多順子與 set，因此可讓部分底端聽牌加注。",
        supported, ["E1.1"], require_refs=True,
    )
    assert_true(allowed.ok, "explicit strong-end causal card should authorize the join")


def test_evidence_audit_rejects_exact_combo_action_from_class_average():
    """A9s aggregate frequencies cannot be attributed to A♦9♦."""
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=BTN Ad9d")
    bundle.add_text(
        "query_gto", {}, "A9s：Call 83% | Raise 17%",
    )
    audit = audit_evidence_answer(
        "A♦9♦ 主要 call 83%。", bundle, ["E2.1"], require_refs=True,
    )
    assert_in("exact combo action", " | ".join(audit.violations))

    exact = EvidenceBundle()
    exact.add_text("current_hand", {}, "hero=BTN Ad9d")
    exact.add_text(
        "query_gto", {}, "A♦9♦（A9s）\n策略: Call 82% | Raise 17%",
    )
    allowed = audit_evidence_answer(
        "A♦9♦ 主要 call 82%。", exact, ["E2.1", "E2.2"], require_refs=True,
    )
    assert_true(allowed.ok)


def test_evidence_audit_rejects_exact_action_from_zero_reach_notice():
    """A low-reach notice proves absence, not an exact-combo recommendation."""
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=UTG+1 Ad8d")
    bundle.add_text(
        "query_coach_facts", {},
        "A♦8♦（A8s）：在 GTO 中此線極少出現（頻率近 0），數據參考性低",
    )
    bundle.add_text(
        "query_gto", {},
        "Exact combo 在此 solver node 沒有可用的 range／strategy；"
        "不可把下方 hand-class 平均直接套用到這個花色。\n"
        "UTG+1 整體 Fold 8.4% / Call 91.6%",
    )
    audit = audit_evidence_answer(
        "A♦8♦ 應以 call 為主，solver 顯示 call 91.6%。",
        bundle, ["E2.1", "E3.1", "E3.2"], require_refs=True,
    )
    assert_in("exact combo action", " | ".join(audit.violations))

    honest = audit_evidence_answer(
        "A♦8♦ 在這個節點無法可靠判定該 call 或 fold；exact combo 沒有可用策略。",
        bundle, ["E2.1", "E3.1"], require_refs=True,
    )
    assert_true(honest.ok, "an explicit refusal is not an action recommendation")


def test_evidence_audit_binds_hand_class_action_to_local_not_node_totals():
    """Whole-range Call 91.6% cannot be renamed as an A8s class average."""
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=UTG+1 Ad8d")
    bundle.add_text(
        "query_gto", {},
        "UTG+1 整體 Fold: 8.4%\nUTG+1 整體 Call: 91.6%\n"
        "【UTG+1 A♦8♦（A8s）】\n"
        "Exact combo 在此 solver node 沒有可用的 range／strategy",
    )
    bad = audit_evidence_answer(
        "A8s 類別平均主要 call 91.6%，但 A♦8♦ 無法可靠判定。",
        bundle, ["E2.1", "E2.2", "E2.3"], require_refs=True,
    )
    assert_in("hand-class action attributed", " | ".join(bad.violations))

    local = EvidenceBundle()
    local.add_text(
        "query_gto", {},
        "【BTN A9s】\nRange 頻率 80%\n策略:\nCall 82%\nRaise 18%",
    )
    good = audit_evidence_answer(
        "A9s 主要 call 82%。", local, ["E1.1", "E1.4"], require_refs=True,
    )
    assert_true(good.ok, str(good.violations))


def test_evidence_audit_forbids_judging_actual_action_when_exact_is_unavailable():
    """Zero reach permits recording Hero's fold, not calling it reasonable."""
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=SB 3h2h; taken=F")
    bundle.add_text(
        "query_coach_facts", {},
        "3♥2♥：在 GTO 中此線極少出現（頻率近 0），數據參考性低",
    )
    bad = audit_evidence_answer(
        "3♥2♥ 實戰 fold 是合理的。",
        bundle, ["E2.1"], require_refs=True,
    )
    assert_in("unavailable exact combo", " | ".join(bad.violations))

    honest = audit_evidence_answer(
        "3♥2♥ 實戰選擇 fold，但現有資料無法判定正確或錯誤。",
        bundle, ["E2.1"], require_refs=True,
    )
    assert_true(honest.ok, str(honest.violations))


def test_evidence_audit_rejects_hero_verdict_from_villain_range_only():
    """An action-conditioned villain range cannot prove Hero should fold."""
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=UTG+1 Ad8d")
    bundle.add_text(
        "query_coach_facts", {},
        "對手採取 all-in 後的 action-conditioned range：overpair 29%",
    )
    audit = audit_evidence_answer(
        "A♦8♦ 在這裡 solver 指定 fold。", bundle, ["E2.1"], require_refs=True,
    )
    assert_in("exact combo action", " | ".join(audit.violations))


def test_evidence_audit_rejects_raw_equity_as_bet_cause():
    """High equity describes strength; it does not itself select bet vs check."""
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=CO Ac7c")
    bundle.add_text(
        "query_coach_facts", {},
        "A♣7♣：equity 80%、percentile 94%\nsolver 動作：下注 87% | 過牌 12%",
    )
    audit = audit_evidence_answer(
        "A♣7♣ equity 80%，因此被分配進下注策略。",
        bundle, ["E2.1", "E2.2"], require_refs=True,
    )
    assert_in("raw equity", " | ".join(audit.violations))

    across_clause = audit_evidence_answer(
        "這手 equity 80%，同時有改善空間；因此能進入下注 range。",
        bundle, ["E2.1", "E2.2"], require_refs=True,
    )
    assert_in("raw equity", " | ".join(across_clause.violations))


def test_evidence_audit_rejects_invented_check_raise_label():
    """Opponent check then Hero bet is not a Hero check-raise."""
    bundle = EvidenceBundle()
    bundle.add_text(
        "current_hand", {},
        "decision flop#1: taken=R1; actions_before=X\n"
        "decision flop#2: taken=RAI; actions_before=X-R1-R3.75",
    )
    bundle.add_text(
        "query_coach_facts", {}, "9♥2♥：solver 動作跟注 100%",
    )
    audit = audit_evidence_answer(
        "check-raise 到 1bb 後應該跟注。",
        bundle, ["E2.1"], require_refs=True,
    )
    assert_in("action-line label", " | ".join(audit.violations))


def test_evidence_audit_preserves_facing_bet_vs_raise_semantics():
    """Raw R4 after a check is a bet, not a raise to 4bb."""
    bundle = EvidenceBundle()
    bundle.add_text(
        "current_hand", {},
        "hero=SB 3h2h\n"
        "decision river#2: taken=F; actions_before=X-R4; "
        "facing_villain_action=bet_to_4bb",
    )
    bundle.add_text(
        "query_coach_facts", {},
        "3♥2♥：在 GTO 中此線極少出現（頻率近 0）",
    )
    wrong = audit_evidence_answer(
        "3♥2♥ 面對 river 加注至 4bb 無法可靠判定。",
        bundle, ["E2.1"], require_refs=True,
    )
    assert_in("facing action semantics", " | ".join(wrong.violations))

    right = audit_evidence_answer(
        "3♥2♥ 面對 river 下注 4bb 無法可靠判定。",
        bundle, ["E2.1"], require_refs=True,
    )
    assert_true(right.ok, str(right.violations))


@pytest.mark.integration
def test_compact_evidence_context_labels_facing_villain_action():
    """The GPT context carries deterministic bet/raise semantics, not raw R only."""
    from gemini_session import GeminiSessionManager

    manager = GeminiSessionManager.__new__(GeminiSessionManager)
    manager.last_hand_ids = {7: "H-test"}
    manager.hand_contexts = {7: {
        "hero_position": "SB",
        "hero_hand": "32s",
        "hand": {"hero_position": "SB", "hero_hand": "3h2h", "effective_bb": 30},
        "hero_spots": [{
            "street": "river", "taken_code": "F", "action_desc": "fold",
            "params": {"river_actions": "X-R4"},
            "street_actions_before_hero": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R", "size": 4},
            ],
        }],
        "solutions": [{"game": {"board": "9c7h4c2sKh"}}],
        "street_states": {"river": {"board": "9c7h4c2sKh"}},
        "final_actions": {"river_actions": "X-R4-F"},
    }}
    text = manager._build_compact_evidence_context(7)
    assert_in("facing_villain_action=bet_to_4bb", text)


def test_evidence_safe_fallback_shows_tool_facts_not_internal_context():
    """A failed narrator degrades to useful facts, not hand_id/gametype internals."""
    from coach_evidence import EvidenceBundle, render_safe_fallback

    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hand_id=H1\ngametype=MTTGeneral")
    bundle.add_text("query_gto", {}, "BTN call 61%")
    answer = render_safe_fallback(bundle)
    assert_in("BTN call 61%", answer)
    assert_not_in("hand_id", answer)


def test_range_fallback_returns_coach_summary_not_complete_hand_list():
    """A verifier fallback must stay readable instead of dumping the artifact."""
    from coach_evidence import EvidenceBundle, render_safe_fallback

    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hand_id=H3874\nHero=UTG KTs")
    bundle.add_text(
        "query_gto",
        {"street": "preflop", "position": "UTG", "hand": "KTs",
         "include_range": True},
        "【UTG 在 Preflop 的策略分佈】\n"
        "All-in（97 combos）:\n  55+, A8s+, ATo+, KTs+, KQo\n"
        "Raise（29 combos）:\n  AA(20%), A5s(30%)\n"
        "Limp（93 combos）:\n  22-44, A2s-A7s\n"
        "Fold（1107 combos）:\n  其餘範圍\n"
        "【UTG KTs】\n  Fold 100%",
    )

    answer = render_safe_fallback(bundle)

    assert_in("教練摘要", answer)
    assert_in("All-in（97 combos）", answer)
    assert_in("Fold（1107 combos）", answer)
    assert_not_in("55+, A8s+, ATo+, KTs+, KQo", answer)
    assert_not_in("完整 solver 範圍", answer)


def test_exhaustive_range_text_is_reduced_to_representative_examples():
    from coach_evidence import suppress_exhaustive_hand_lists

    answer = suppress_exhaustive_hand_lists(
        "同花 (4 combos, 7%): AJs(33%), A9s(14%), QJs(74%), Q9s(22%), "
        "Q8s(34%), Q7s(5%), Q6s(0%), Q5s(3%)"
    )

    assert_in("同花 (4 combos, 7%)", answer)
    assert_in("代表如", answer)
    assert_not_in("Q7s", answer)
    assert_not_in("Q6s", answer)
    assert_not_in("Q5s", answer)


def test_telegram_output_boundary_does_not_rewrite_coaching_content():
    from telegram_bot.bot import _format_for_telegram

    formatted = _format_for_telegram(
        "【BB 的策略分佈】\n"
        "同花: AJs, A9s, QJs, Q9s, Q8s, Q7s, Q6s, Q5s, Q4s, Q3s"
    )

    assert_in("AJs, A9s, QJs, Q9s", formatted)
    assert_in("Q7s", formatted)
    assert_in("Q3s", formatted)

    multiline = _format_for_telegram(
        "同花: AJs, A9s\n順子: QJs, QJo\n兩對: ATs, KTs"
    )
    assert_in("AJs", multiline)
    assert_in("QJs", multiline)
    assert_in("QJo", multiline)
    assert_in("ATs", multiline)


def test_evidence_safe_fallback_hides_range_mix_when_exact_combo_is_unavailable():
    """A failed exact-combo narration must not expose range totals as advice."""
    from coach_evidence import EvidenceBundle, render_safe_fallback

    bundle = EvidenceBundle()
    bundle.add_text("evaluate_hand", {}, "A♦8♦ 在 turn 是中對")
    bundle.add_text(
        "query_coach_facts", {},
        "A♦8♦（A8s）：在 GTO 中此線極少出現（頻率近 0），數據參考性低",
    )
    bundle.add_text(
        "query_gto", {},
        "UTG+1 整體 Fold: 8.4%\nUTG+1 整體 Call: 91.6%\n"
        "Exact combo 在此 solver node 沒有可用的 range／strategy；"
        "不可用 hand-class 平均替代。",
    )
    answer = render_safe_fallback(bundle)
    assert_in("Exact combo", answer)
    assert_in("頻率近 0", answer)
    assert_in("中對", answer)
    assert_not_in("91.6%", answer)
    assert_not_in("8.4%", answer)


def test_evidence_safe_fallback_prioritizes_causal_facts_over_titles():
    """Even a failed narrator leaves a compact learnable evidence card."""
    from coach_evidence import EvidenceBundle, render_safe_fallback

    bundle = EvidenceBundle()
    bundle.add_text(
        "query_coach_facts", {},
        "CO 在 turn 的 solver 決策數據：\n"
        "A6s：equity 15%\n"
        "solver 動作：加注 54% | 棄牌 42% | 跟注 2%\n"
        "Hero range 角色：range 底端的A高，卡順聽牌\n"
        "因果優先序：mixed strategy；次要機制：range 頂端厚度",
    )
    answer = render_safe_fallback(bundle)
    assert_in("solver 動作", answer)
    assert_in("因果優先序", answer)
    assert_not_in("solver 決策數據：", answer)


def test_coach_term_normalizer_expands_flush_draw_shorthand_safely():
    """花聽牌 becomes 同花聽牌 without corrupting 梅花聽牌."""
    from coach_prompts import _normalize_terms

    assert_eq(_normalize_terms("堅果花聽牌"), "堅果同花聽牌")
    assert_eq(_normalize_terms("梅花聽牌"), "梅花聽牌")


def test_coach_term_normalizer_canonicalizes_legacy_card_emoji():
    """LLM glyph variants must not leak past the Telegram output boundary."""
    from coach_prompts import _normalize_terms

    old = "BB Q♠7♠ 面對 A♦K♣；另一組是 J♥T♥。"
    canonical = "BB Q♠️7♠️ 面對 A🔷K☘️；另一組是 J♥️T♥️。"

    assert_eq(_normalize_terms(old), canonical)
    assert_eq(_normalize_terms(canonical), canonical, "normalization is idempotent")
    assert_eq(_normalize_terms("Q7s、AKo、AA"), "Q7s、AKo、AA",
              "169 hand classes remain machine-readable")


def test_h3874_coach_normalizer_repairs_impossible_emoji_hand_class():
    """Two exact-card glyphs followed by s/o are a malformed 169 class."""
    from coach_evidence import display_exact_cards

    assert_eq(display_exact_cards("UTG K♠️T♠️o 在 12bb fold"),
              "UTG KTo 在 12bb fold")
    assert_eq(display_exact_cards("UTG K♠️T♠️s 在 12bb fold"),
              "UTG KTs 在 12bb fold")


def test_coach_term_normalizer_removes_scope_boilerplate_but_keeps_low_reach():
    """A useful low-reach warning must not end in generic node boilerplate."""
    from coach_prompts import _normalize_terms

    text = (
        "注意此 combo 是沿前街低頻路線才少量到達，"
        "結論只限這個深度、牌面與 action line。"
    )
    normalized = _normalize_terms(text)
    assert_eq(normalized, "注意此 combo 是沿前街低頻路線才少量到達。")
    assert_not_in("action line", normalized)


def test_evidence_audit_checks_emoji_board_suits():
    """T♥ in evidence cannot silently become T♠ in Telegram prose."""
    bundle = EvidenceBundle()
    bundle.add_text("query_gto", {}, "board=Th9c2c；9h2h 是兩對")
    audit = audit_evidence_answer(
        "9♥2♥ 在 T♠9♣2♣ 是兩對。", bundle, ["E1.1"], require_refs=True,
    )
    assert_true(not audit.ok)
    assert_in("Ts", " | ".join(audit.violations))


def test_evidence_display_formats_exact_cards_but_not_hand_classes():
    """The user sees suit glyphs while A9s/QQ remain solver hand classes."""
    from coach_evidence import display_exact_cards

    answer = display_exact_cards("Hero Ad9d 在 Qs9c5d2c；class A9s，pair QQ")
    assert_in("A🔷", answer)
    assert_in("Q♠️9☘️5🔷2☘️", answer)
    assert_in("A9s", answer)
    assert_in("QQ", answer)


def _tool_call(response_id, tool, **args):
    call = SimpleNamespace(type="function_call", name=tool,
                           arguments=json.dumps(args), call_id=f"call-{response_id}")
    return SimpleNamespace(id=response_id, usage=None, output_text="", output=[call])


def _no_tool(response_id):
    return SimpleNamespace(id=response_id, usage=None, output_text="NO_TOOL", output=[])


def _narration(answer, refs):
    text = json.dumps({
        "answer": answer, "fact_refs": refs,
        "needs_more_evidence": False, "missing_evidence": "",
    }, ensure_ascii=False)
    return SimpleNamespace(id="answer", usage=None, output=[], output_text=text)


def _evidence_manager(responses):
    from coach_runtime import ChatWorkflow, WorkflowDeps
    from coach_tools import coach_tool_specs

    class FakeResponses:
        def __init__(self, queue):
            self.queue = list(queue)
            self.calls = []

        async def create(self, **kwargs):
            self.calls.append(kwargs)
            if not self.queue:
                raise AssertionError("unexpected OpenAI call")
            return self.queue.pop(0)

    api = FakeResponses(responses)
    manager = SimpleNamespace()
    manager.histories = {}
    manager.hand_contexts = {7: {
        "hero_position": "HJ", "hero_hand": "QdJs", "depth": "50.125",
        "preflop_actions": "F-F-F-R2.3-F-C-F-F",
        "street_states": {"turn": {"board": "6hAc5d2c"}},
        "final_actions": {"turn_actions": "R9-C"},
    }}

    def _append_history(chat_id, user_text, answer):
        manager.histories.setdefault(chat_id, []).extend([
            {"role": "user", "content": user_text},
            {"role": "model", "content": answer},
        ])

    async def _execute_tool(chat_id, user_text, name, args, **kwargs):
        return await manager._execute_coach_tool(chat_id, user_text, name, args, **kwargs)

    manager.workflow = ChatWorkflow(WorkflowDeps(
        get_hand_context=lambda chat_id: manager.hand_contexts.get(chat_id),
        clear_followup_node_street=lambda chat_id: manager.hand_contexts.get(chat_id, {}).pop("_followup_node_street", None),
        build_evidence_context=lambda chat_id: "Hero HJ QdJs turn board 6hAc5d2c",
        history_for_evidence=lambda chat_id: "",
        evaluate_hand=lambda chat_id, args: "Q♦J♠：high card",
        execute_tool=_execute_tool,
        model_response=api.create,
        accept_history=_append_history,
        tool_status=lambda result: "missing" if "沒有 solver" in (result or "") else "ok",
        model="test-model", max_tool_calls=4, max_evidence_rounds=2,
        reasoning="low", max_output_tokens=900, logger=logging.getLogger("test"),
    ))
    manager.run_evidence = manager.workflow.run
    manager.tool_specs = coach_tool_specs(False)
    return manager, api


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_uses_tool_evidence_then_saves_only_verified_history():
    """Opponent street bet-range answers are planned, grounded and narrated by Terra."""
    planner = _tool_call("plan-1", "query_coach_facts", intent="villain_range", street="turn")
    after_tool = _no_tool("plan-2")
    final = _narration("*核心判斷*\n對手 turn 的下注範圍以頂對為主（40%）。", ["E2.1"])
    manager, api = _evidence_manager([planner, after_tool, final])

    async def fake_execute(*args, **kwargs):
        return "對手 BTN 在 turn 的下注範圍：頂對 佔 40%"

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "對手 turn 的下注範圍是什麼？",
    ))
    assert_in("頂對", answer)
    assert_in("40%", answer)
    assert_eq(len(api.calls), 3)
    assert_eq(api.calls[0]["model"], "test-model")
    assert_eq(api.calls[1]["previous_response_id"], "plan-1")
    assert_eq(api.calls[2]["text"]["format"]["type"], "json_schema")
    assert_eq(len(manager.histories[7]), 2)
    assert_in("對手 turn", manager.histories[7][0]["content"])
    assert_in("頂對", manager.histories[7][1]["content"])


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_hero_range_query_is_enriched_with_exact_combo():
    """One range query returns both the full range and exact-suit strategy."""
    from card_display import cards_to_emoji

    planner = _tool_call("plan-hero-range", "query_gto", street="turn", position="HJ")
    after_tool = _no_tool("plan-after-range")
    final = _narration("*核心判斷*\nHero turn range 以 check 為主；Q♦J♠ check 97%。", ["E2.1", "E2.2"])
    manager, _ = _evidence_manager([planner, after_tool, final])
    manager.hand_contexts[7]["hand"] = {
        "hero_position": "HJ", "hero_hand": "QdJs",
    }
    observed = []

    async def fake_execute(chat_id, user_text, name, args, **kwargs):
        observed.append((name, dict(args)))
        return "HJ turn range：Check 72%\nQ♦J♠\n策略: Check 97%"

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "Hero turn 的範圍怎麼分？",
    ))
    assert_in(cards_to_emoji("QdJs"), answer)
    assert_eq(observed[0][1].get("hand"), "QdJs")
    assert_true(observed[0][1].get("include_range"),
                "range intent must survive exact-combo enrichment")


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_forces_solver_tool_when_planner_skips_strategy_query():
    """A strategy question cannot reach final narration without a solver evidence call."""
    skipped = _no_tool("plan-skip")
    forced = _tool_call("plan-forced", "query_gto", street="turn", position="HJ")
    final = _narration("*核心判斷*\nHJ turn 主要下注（62%）。", ["E2.1"])
    manager, api = _evidence_manager([skipped, forced, final])

    async def fake_execute(*args, **kwargs):
        return "HJ turn 整體下注頻率 62%"

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "HJ turn 應該用哪些牌下注？", tool_specs=manager.tool_specs,
    ))
    assert_in("62%", answer)
    assert_eq(api.calls[1]["tool_choice"], "required")


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_repairs_unsupported_range_claim_before_history():
    """An invented combo is rejected; only the repaired answer enters conversation history."""
    planner = _tool_call("plan-r", "query_gto", street="turn", position="HJ")
    after_tool = _no_tool("plan-r2")
    bad = _narration("HJ 用 AA 下注 73%。", ["E2.1"])
    repaired = _narration("*核心判斷*\nHJ turn 整體下注 62%。", ["E2.1"])
    manager, _ = _evidence_manager([planner, after_tool, bad, repaired])

    async def fake_execute(*args, **kwargs):
        return "HJ turn 整體下注頻率 62%"

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "HJ turn 的下注範圍怎麼打？",
    ))
    assert_in("62%", answer)
    assert_not_in("AA", answer)
    history_text = manager.histories[7][-1]["content"]
    assert_not_in("73", history_text)


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_missing_solver_data_fails_honestly_without_narration():
    """A failed solver tool stops before prose generation and never guesses a range."""
    planner = _tool_call("plan-missing", "query_gto", street="turn", position="HJ")
    after_tool = _no_tool("plan-missing-2")
    manager, api = _evidence_manager([planner, after_tool])

    async def fake_execute(*args, **kwargs):
        return "turn 沒有 solver 數據（無效 action line）"

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "HJ turn 應該用哪些牌下注？",
    ))
    assert_in("沒有取得可驗證的 solver 資料", answer)
    assert_in("不會", answer)
    assert_eq(len(api.calls), 2, "missing evidence must skip the final narrator")
    assert_eq(len(manager.histories[7]), 2)


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_next_actions_is_completed_by_hypothetical_strategy():
    """Discovery-only output must be followed by exact strategy evidence."""
    planner = _tool_call("plan-next-only", "query_next_actions", street="turn")
    after_tool = _tool_call("plan-next-only-2", "query_coach_facts", intent="why_action", street="turn")
    final = _narration("*核心判斷*\n最近 solver 分支下，7♦7♣ 棄牌 100%。", ["E3.1"])
    manager, api = _evidence_manager([planner, after_tool, final])
    manager.hand_contexts[7]["hand"] = {"hero_hand": "7d7c"}
    called = []

    async def fake_execute(_chat_id, _question, name, args, **kwargs):
        called.append((name, args))
        if name == "query_next_actions":
            return "turn 可用動作：Check、Bet 25% pot、All-in 70% pot"
        return ("50% pot 不在樹中，映射 70% pot all-in\n"
                "7d7c：equity 25%\n      solver 動作：棄牌 100%")

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "如果我跟注 flop，turn 8h 對手下注半池，77 怎麼打？",
    ))
    assert_in("棄牌 100%", answer)
    assert_eq([name for name, _ in called],
              ["query_next_actions", "query_coach_facts"])
    assert_eq(len(api.calls), 3)


@pytest.mark.integration
def test_openai_followup_without_client_never_falls_back_to_gemini():
    """A missing GPT client fails closed instead of switching providers."""
    from gemini_session import GeminiSessionManager

    manager = GeminiSessionManager.__new__(GeminiSessionManager)
    manager._logger = logging.getLogger("missing-openai-client-test")
    manager._openai_coach_client = None
    answer = asyncio.run(manager._chat(7, "turn 怎麼打？"))
    assert_in("未設定 GPT 教練模型", answer)
    assert_in("不會改用另一個模型", answer)


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_can_chain_next_actions_into_strategy_query():
    """A hypothetical line resolves an action code before querying its strategy."""
    first = _tool_call("plan-next", "query_next_actions", street="turn", actions_so_far="X")
    second = _tool_call("plan-gto", "query_gto", street="turn", position="HJ", turn_actions_override="X-R4.15")
    final = _narration("*核心判斷*\n假設 check 後面對 4.15bb，HJ 主要 call（61%）。", ["E3.1"])
    manager, api = _evidence_manager([first, second, final])
    called = []

    async def fake_execute(_chat_id, _question, name, args, **kwargs):
        called.append((name, args))
        if name == "query_next_actions":
            return "turn 可用動作：R4.15（下注 4.15bb）"
        return "HJ 面對 4.15bb：call 61%"

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "如果 turn check 後對手下注，我該怎麼打？",
    ))
    assert_in("call", answer)
    assert_eq([name for name, _ in called], ["query_next_actions", "query_gto"])
    assert_eq(api.calls[1]["previous_response_id"], "plan-next")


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


def test_coach_teaching_keeps_preflop_range_fact_when_exact_hand_is_zero_reach():
    """H3944: AJs is absent, but the LJ node still has useful range evidence."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())
    assert_true(digest is not None)
    decision = digest["all_decisions"][0]
    assert_true(decision.get("preflop_range_only"))
    assert ct.audit_draft("LJ call range 包含 88。HJ all-in range 包含 AKo、AQs。", digest).ok


def test_range_only_explains_zero_reach_from_previous_solver_call_without_repeating_disclaimer():
    """H3944: explain the 100% prior call and keep useful current ranges."""
    import copy
    from hh_deviation_check import HAND_TO_169

    context = _h3944_zero_preflop_range_context()
    previous_solution = copy.deepcopy(context["solutions"][0])
    previous_solution["game"]["players"] = [
        {"position": position}
        for position in ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    ]
    idx = HAND_TO_169["AJs"]
    lj = next(
        row for row in previous_solution["players_info"]
        if row["player"]["position"] == "LJ"
    )
    lj["range"][idx] = 1.0
    for action in previous_solution["action_solutions"]:
        action["strategy"] = list(action["strategy"])
        action["evs"] = list(action["evs"])
        action["strategy"][idx] = float(action["action"]["code"] == "C")
        action["evs"][idx] = 0.46 if action["action"]["code"] == "C" else 0.34
    raise_strategy = [0.0] * 169
    raise_evs = [0.0] * 169
    previous_solution["action_solutions"].append({
        "action": {"code": "R6.1", "type": "RAISE", "display_name": "RAISE",
                   "betsize": "6.1", "betsize_by_pot": 0.6},
        "strategy": raise_strategy,
        "evs": raise_evs,
        "total_frequency": 0.035,
    })
    context["hero_spots"].insert(0, {
        "street": "preflop", "solver_hero_pos": "LJ", "taken_code": "R6.1",
        "params": {"preflop_actions": "R2.1-F"},
    })
    context["solutions"].insert(0, previous_solution)

    digest = ct.build_teaching_digest(context)
    fallback = ct.render_fallback(digest)

    assert digest["decisions"][0]["preflop_range_fact"]["previous_action"] == {
        "code": "C", "frequency": 1.0, "opener": "UTG",
    }
    assert digest["all_decisions"][0]["ev_loss_bb"] == pytest.approx(0.46)
    assert_not_in("不能判定 call/fold", fallback)
    assert_in("solver 對 AJs 是 Call 100%", fallback)
    assert_in("LJ 面對 UTG open 的整體 call range", fallback)
    assert_true(ct.audit_draft(fallback, digest).ok, fallback)

    answer = "前一個 LJ 面對 UTG open 時，solver 對 AJs 是 100% call；因此這條策略不會走到 HJ all-in 節點。LJ 整體 call 範圍是 77+~、AKs、AKo；HJ all-in range 是 AKo、AA、JJ、KK、QQ、AKs、AQs。"
    answer_audit = ct.audit_draft(answer, digest)
    assert_true(answer_audit.ok, answer_audit.violations)


def test_coach_teaching_range_only_rejects_exact_response_but_allows_earlier_node_call():
    """H3944: final HJ jam node has no AJs response, but earlier UTG-open node may still be described."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())

    bad = ct.audit_draft("AJs 這裡可以跟注 HJ all-in。", digest)
    assert_in("range-only exact response claim", bad.violations)

    observed_fold = ct.audit_draft(
        "接著你面對 HJ all-in、UTG 棄牌，可以參考兩個不同決策點的範圍。",
        digest,
    )
    assert_not_in("range-only exact response claim", observed_fold.violations)

    misleading = ct.audit_draft(
        "這手 AJs 應該棄牌：更根本的是，LJ 對 UTG open 本來就該 100% 跟注。",
        digest,
    )
    assert_in("range-only exact response claim", misleading.violations)

    good = ct._audit_range_only_exact_response(
        "AJs 面對 UTG open 原本 solver call 100%；但面對 HJ all-in 這個 node 沒有 exact-combo 策略。",
        digest,
    )
    assert_eq(good, [])


def test_coach_teaching_range_only_fallback_is_self_audited_with_call_range():
    """The deterministic fallback keeps the relevant call range concise."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())
    fallback = ct.render_fallback(digest)

    assert_in("77+~", fallback)
    assert_not_in("Fold（21 combos）", fallback)
    assert_true(ct.audit_draft(fallback, digest).ok, fallback)


def test_coach_teaching_range_only_rejects_continue_defend_response_but_allows_unavailable_caveat():
    """Unknown AJs response cannot be renamed continue/defend advice."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())

    bad = ct.audit_draft("AJs 這裡可以繼續防守 HJ all-in。", digest)
    assert_in("range-only exact response claim", bad.violations)

    good = ct.audit_draft(
        "AJs 這裡沒有 exact-combo 策略，不能判定是否繼續防守 HJ all-in。",
        digest,
    )
    assert_true(good.ok, good.violations)


def test_coach_teaching_fallback_summary_uses_coverage_ev_loss_before_range_only_focus():
    """A range-only selected focus must not hide an earlier known EV loss."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())
    digest["allowed_bb"].append(0.32)
    digest["allowed_percentages"].append(60.0)
    digest["all_decisions"].insert(0, {
        "street": "preflop",
        "coverage_label": "Preflop ①",
        "coverage_verdict": "raise 60% pot 有實質 EV 損失，應偏向 call",
        "coverage_reason": "這個 hand class 在目前 preflop node 幾乎純用 call",
        "ev_loss_bb": 0.32,
        "ev_loss_pot": 0.01,
        "actual_action": {"code": "R6.1", "frequency": 0.0},
        "preferred_action": {"code": "C", "frequency": 1.0, "label": "call"},
        "best_action_by_ev": {"code": "C", "frequency": 1.0, "label": "call"},
        "action_contract": {"frequencies": {"R6.1": 0.0, "C": 1.0}},
        "range_plan": {"facing_bet": False},
    })

    fallback = ct.render_fallback(digest)

    assert_in("Preflop ①", fallback)
    assert_in("0.32bb", fallback)
    assert_not_in("整手沒有實質 EV 損失", fallback)


def test_range_only_cannot_compare_unknown_exact_response_ev():
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())
    digest["allowed_bb"].append(0.32)
    for claim in [
        "AJs 這裡跟注 EV 比 fold 好，而且這是面對 HJ all-in 的回答；"
        "目前雖然標成沒有 exact-combo 策略，但我仍然判定跟注比較賺。",
        "UTG open 後，AJs 面對 HJ all-in 跟注 EV 比 fold 好。",
        "AJs 沒有個別策略；這裡跟注 EV 比較好。",
        "AJs 面對 HJ all-in 這裡跟注 EV 是 0.32bb，這個回應已由 solver 評分。",
    ]:
        audit = ct.audit_draft(claim, digest)
        assert_in("range-only exact response claim", audit.violations)


def test_range_only_can_reference_verified_earlier_preflop_actor():
    context = _h3944_zero_preflop_range_context()
    context["solutions"][0]["game"]["players"] = [
        {"position": position}
        for position in ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    ]
    digest = ct.build_teaching_digest(context)
    audit = ct.audit_draft(
        "UTG 開池、LJ 3bet 後，HJ 的 Preflop all-in range 包含 AKs、AKo。",
        digest,
    )
    assert_true(audit.ok, audit.violations)


def test_h4018_fallback_keeps_both_solved_preflop_decisions():
    """An AKo open and four-bet shove both have preflop solver evidence."""
    facing_three_bet = "F-R2.3-R6.9-F-F-F-F-F"
    digest = ct.build_teaching_digest({
        "hero_position": "UTG+1",
        "hero_hand": "AKo",
        "preflop_actions": facing_three_bet + "-RAI",
        "hero_spots": [
            {"street": "preflop", "params": {"preflop_actions": "F"}},
            {"street": "preflop", "params": {"preflop_actions": facing_three_bet},
             "taken_code": "RAI"},
        ],
        "solutions": [
            _preflop_node("UTG+1", "AKo", 2.5, [
                ("F", 0, 0, 0, 0), ("R2.3", 0.37, 1, 2.01, 0),
            ]),
            _preflop_node("UTG+1", "AKo", 11.7, [
                ("F", 0, 0, 0, 0), ("C", 0, 0, 0, 0),
                ("R16", 0.56, 0.15, 4.22, 0), ("RAI", 0, 0.85, 4.22, 0),
            ]),
        ],
    })

    answer = ct.render_fallback(digest)

    assert "Preflop ①" in answer
    assert "Preflop ②" in answer
    assert "AKo" in answer
    assert "85%" in answer
    assert "15%" in answer
    assert "缺少可用" not in answer
    assert ct.audit_draft(answer, digest).ok


def test_h4020_preflop_review_explains_range_role_without_repeating_verdict():
    actions = [
        ("F", 0, 0, 0, 0.708),
        ("C", 0, 0.737, 0.241, 0.088),
        ("R6", 0.63, 0.086, 0.239, 0.029),
        ("RAI", 0, 0.176, 0.240, 0.176),
    ]
    prefix = "F-F-F-F-F-R2.1"
    node = _preflop_node("SB", "QJo", 4.6, actions, reach=0.998)
    node["game"]["players"] = [
        {"position": pos} for pos in ("UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB")
    ]
    digest = ct.build_teaching_digest({
        "hero_position": "SB",
        "hero_hand": "QJo",
        "preflop_actions": prefix + "-C-F",
        "hero_spots": [{"street": "preflop", "params": {"preflop_actions": prefix}}],
        "solutions": [node],
    })

    answer = ct.render_fallback(digest)

    assert "73.7%" in answer
    assert "8.8%" in answer
    assert "EV 接近" in answer
    assert "BTN" in answer
    assert "QJo" in answer
    assert "call 正確" not in answer
    assert "預設" in answer
    assert ct.audit_draft(answer, digest).ok


@pytest.mark.integration
def test_initial_coach_reads_every_node_and_can_query_another_combo(monkeypatch):

    context = _h3835_multi_decision_context()
    from src import coach_mcp
    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")

    async def lookup(user_id, name, args):
        assert user_id == 42 and name == "query_hand_decision"
        assert args["decision_index"] == 2 and args["hand"] == "Ks8h"
        return '{"status":"offrange"}'

    monkeypatch.setattr(coach_mcp, "call_tool", lookup)
    # Real archived node payload for the second decision after a missing first node.
    archive = json.loads((SCRIPTS_DIR / "test_fixtures/coach_facts/ctx.json").read_text())
    context["solutions"][1] = None
    context["solutions"][2] = archive["solutions"][1]
    context["hero_spots"][2]["solver_hero_pos"] = "CO"
    requests = []

    async def respond(**kwargs):
        requests.append(kwargs)
        if len(requests) == 1:
            call = SimpleNamespace(type="function_call", name="query_hand_decision",
                arguments='{"parsed_hand":{},"street":"flop","decision_index":2,"hand":"Ks8h"}',
                call_id="second")
            return SimpleNamespace(id="r1", output=[call], output_text="")
        return SimpleNamespace(output=[], output_text="第二次決策可混合。")

    manager = _narrator()
    manager._openai_response = respond
    asyncio.run(manager._verified_initial_coaching(1, "分析", context, "復盤", user_id=42))
    assert len(requests) >= 2
    assert "query_hand_decision" in {tool["name"] for tool in requests[0]["tools"]}
    prompt = requests[0]["input"]
    for label in ("preflop#1", "flop#1", "flop#2", "turn#1", "river#1"):
        assert label in prompt
    assert "no_solution" in prompt and "9c3c" in prompt
    assert "R5" in prompt and "range" in prompt and "56.5%" in prompt
    output = requests[1]["input"][-1]
    assert output["call_id"] == "second"
    assert "offrange" in output["output"]


@pytest.mark.integration
def test_initial_range_frequencies_verified_against_full_archived_node():
    from gemini_session import GeminiSessionManager

    context = json.loads((SCRIPTS_DIR / "test_fixtures/coach_facts/ctx.json").read_text())
    digest = ct.build_teaching_digest(context)
    nodes = GeminiSessionManager._decision_evidence(context)
    assert digest["decisions"][0]["hero_hand"] == "KdJh"
    assert "56.5%" in nodes[1] and "17.8%" in nodes[1]
    answer = "Flop 整體策略：小注 56.5%，check 17.8%。"
    assert ct.audit_draft(answer, digest, nodes).ok
    assert not ct.audit_draft(answer.replace("56.5%", "123.4%"), digest, nodes).ok


@pytest.mark.integration
def test_h4062_range_overview_omits_placeholder_and_duplicate_solver_table():

    requests = []

    async def respond(**kwargs):
        requests.append(kwargs)
        return SimpleNamespace(output=[], output_text="SB 以 Limp 為主。")

    manager = _narrator()
    manager._openai_response = respond
    context = {
        "no_hero_hand": True, "hand": {"hero_hand": "AA", "no_hero_hand": True},
        "hero_spots": [{"street": "preflop"}], "text": "SB Limp: 48.1%",
    }
    question = "有效14bb sb 入池範圍策略"
    asyncio.run(manager.coach_parsed_hand(
        1, context, hand_description=question, user_text=question,
        source_instruction="",
    ))
    request = requests[0]
    assert "parsed_hand=" not in request["input"]
    assert request["input"].count("SB Limp: 48.1%") == 1


def test_mcp_evidence_accepts_combos_outside_digest_examples():
    digest = ct.build_teaching_digest(_low_spr_88_context())
    answer = "AcKs 的下注頻率為 38%。"
    assert ct.audit_draft(answer, digest, [answer]).ok
    assert not ct.audit_draft(answer, digest, ["38%"]).ok
    assert not ct.audit_draft(answer, digest, ["AcKs"]).ok


def test_fallback_does_not_explain_value_check_with_unverified_blockers():
    context = _value_size_context()
    context["hero_spots"][0]["taken_code"] = "X"
    answer = ct.render_fallback(ct.build_teaching_digest(context))
    assert "blocker" not in answer.lower()
    assert "4.00bb" in answer and "all-in" in answer
