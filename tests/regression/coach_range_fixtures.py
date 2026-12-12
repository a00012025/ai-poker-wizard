"""Paired hero and villain ranges for H3855 and H3856."""

from src.solver import gto_formatter as gf
from tests.regression.coach_fixtures import _action, _arrays, _categories, _player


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
        for position in ("UTG+1", "BB")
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
        "hero_spots": [
            {"street": "flop", "taken_code": "R5.3", "params": {"flop_actions": "X"}},
            {"street": "turn", "taken_code": "X", "params": {"turn_actions": "X"}},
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
