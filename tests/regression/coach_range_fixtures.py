"""Paired hero and villain ranges for H3855 and H3856."""

from src.solver import strategy as solver_strategy
from tests.regression.coach_fixtures import (
    _action,
    _append_node,
    _arrays,
    _categories,
    _player,
    _postflop,
    _single_node,
)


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
        idx = solver_strategy.combo_index_for_hand(combo)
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


def _range_pair(board, pot, *, made, percentile, equity, actions, masses, branch, classes,
                villain_rows, response):
    """Create independent ranges for the original decision and the reply to the bet."""
    categories = ("no_made_hand", "king_high", "low_pair", "underpair", "third_pair",
                  "second_pair", "top_pair", "two_pair", "set", "straight")
    draws = {"no_draw": 0.1, "oesd": 0.1, "gutshot": 0.1}
    idx = solver_strategy.combo_index_for_hand("QdJd")
    hero = _player("UTG+1", 0.48, combos=[(idx, percentile, equity)], draws=draws)
    hero["simple_hand_counters"] = {
        name: {"actions_total_combos": {branch: mass}} for name, mass in classes.items()
    }
    hero["hand_categories"] = []
    for index, name in enumerate(categories):
        counts = {code: weights.get(name, 0.0) for code, weights in masses.items()}
        hero["hand_categories"].append(dict(name=name, index=index, actions_total_combos=counts,
                                             total_frequency=max(0.01, sum(counts.values()))))

    reply = response_solution("BB", board, villain_rows, response)
    totals = dict.fromkeys(categories, 0.0)
    made_range = _arrays(0)
    made_range[idx] = categories.index(made)
    for combo, weight, category, _, _ in villain_rows:
        made_range[solver_strategy.combo_index_for_hand(combo)] = categories.index(category)
        totals[category] += weight
    villain = _player("BB", 0.52, weights=reply["players_info"][0]["range"].copy(), hands=totals, draws=draws)
    rows = [_action(idx, code, ratio, total, freq, ev, default_ev=0.0)
            for code, ratio, total, freq, ev in actions]
    node = _postflop(board, pot, hero, villain, rows, ip=("UTG+1", 39.0), oop=("BB", 39.0),
                     made=made_range)
    node["draw_categories_range"][idx] = 1  # OESD
    return node, reply


def _turn_pair(*, pure=False):
    """The same turn presents a mixed check in H3855 and a pure bet in H3856."""
    return _range_pair(
        "AsTh9dQc", 31.7, made="second_pair", percentile=0.35, equity=0.39,
        actions=[
            ("X", None, 0.17, 0.0 if pure else 0.17, 6.0 if pure else 11.74),
            ("R7.9", 0.25, 0.21, 0.0 if pure else 0.21, 11.53),
            ("R15.85", 0.50, 0.62, 1.0 if pure else 0.62, 11.0 if pure else 11.56),
        ],
        masses={
            "R15.85": dict(two_pair=53, low_pair=18, second_pair=10, set=10, top_pair=7, third_pair=1),
            "R7.9": dict(top_pair=33, set=21, two_pair=14, low_pair=17),
        },
        branch="R15.85", classes={"AQo": 42, "AQs": 11, "QJs": 9, "AA": 5, "55": 4, "TT": 4, "88": 4, "44": 3},
        response={"F": 0.30, "C": 0.41, "RAI": 0.29},
        villain_rows=[
            ("JcJh", 1.0, "third_pair", "oesd", {"C": 1.0}),
            ("KcKh", 1.4, "underpair", "gutshot", {"F": 0.87, "C": 0.13}),
            ("KcTc", 0.8, "third_pair", "gutshot", {"F": 1.0}),
            ("8c7c", 0.4, "no_made_hand", "oesd", {"C": 1.0}),
            ("7c6c", 0.5, "no_made_hand", "gutshot", {"F": 1.0}),
            ("AcAh", 0.9, "set", "no_draw", {"RAI": 1.0}),
            ("AcJh", 0.6, "top_pair", "oesd", {"C": 0.5, "RAI": 0.5}),
            ("TcTs", 0.5, "set", "no_draw", {"RAI": 1.0}),
        ],
    )


def _h3855_range_job_context():
    flop, flop_reply = _range_pair(
        "AsTh9d", 21.1, made="no_made_hand", percentile=0.59, equity=0.37,
        actions=[
            ("X", None, 0.65, 0.65, 11.16), ("R2.1", 0.10, 0.11, 0.11, 10.92),
            ("R5.3", 0.25, 0.17, 0.17, 11.01), ("R10.55", 0.50, 0.08, 0.08, 10.74),
        ],
        masses={"R5.3": dict(top_pair=34, low_pair=16, set=13, king_high=12,
                             second_pair=11, two_pair=6, underpair=5, no_made_hand=3)},
        branch="R5.3", classes={"AQo": 12, "AJo": 5, "TT": 5, "99": 5, "KQo": 5, "AJs": 4, "AQs": 4, "QJs": 3},
        response={"F": 0.15, "C": 0.77, "R15.75": 0.08},
        villain_rows=[
            ("Kc6c", 1.0, "king_high", "no_draw", {"F": 1.0}),
            ("Kc7c", 0.8, "king_high", "no_draw", {"F": 1.0}),
            ("JcJh", 0.8, "underpair", "no_draw", {"F": 0.35, "C": 0.65}),
            ("KcKh", 1.0, "underpair", "no_draw", {"F": 0.12, "C": 0.88}),
            ("AcAh", 0.8, "set", "no_draw", {"C": 0.6, "R15.75": 0.4}),
            ("7c6c", 0.7, "no_made_hand", "gutshot", {"C": 1.0}),
            ("8c7c", 0.7, "no_made_hand", "oesd", {"C": 1.0}),
        ],
    )
    turn, turn_reply = _turn_pair()
    context = _single_node("QdJd", "flop", "R5.3", flop, flop_actions="X")
    _append_node(context, "turn", "X", turn, turn_actions="X")
    context["responses"] = {"X-R5.3": flop_reply, "X-R15.85": turn_reply}
    return context


def _pure_aggression_after_check_context():
    solution, reply = _turn_pair(pure=True)
    buckets = ["90_100", "80_90", "70_80", "60_70", "50_60", "0_50"]
    for player, frequencies in zip(solution["players_info"], [
        (0.18, 0.15, 0.15, 0.10, 0.10, 0.32),
        (0.03, 0.08, 0.12, 0.10, 0.10, 0.57),
    ], strict=True):
        player["equity_buckets_advanced"] = [
            {"name": f"hands_{key}", "total_frequency": frequency}
            for key, frequency in zip(buckets, frequencies, strict=True)
        ]
    context = _single_node("QdJd", "turn", "X", solution, turn_actions="X")
    context["responses"] = {"X-R15.85": reply}
    return context
