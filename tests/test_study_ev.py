"""Raw EV comparisons are independent of the played-hand grader."""

import pytest

from src.post_session.action_ev import compare_action_ev
from src.solver.strategy import HAND_TO_169, combo_index_for_hand


def _solution(board, entries):
    size = 1326 if board else 169
    reach = [0.0] * size
    actions = [
        {"action": {"code": code}, "strategy": [0.0] * size, "evs": [0.0] * size}
        for code in ("X", "R3")
    ]
    for hand, weight, check, ev_check, ev_bet in entries:
        index = combo_index_for_hand(hand) if board else HAND_TO_169[hand]
        reach[index] = weight
        for row, freq, ev in zip(actions, (check, 1 - check), (ev_check, ev_bet)):
            row["strategy"][index], row["evs"][index] = freq, ev
    return {
        "game": {"active_position": "CO", "board": board},
        "players_info": [
            {"player": {"position": "BB"}, "range": [0.0] * size},
            {"player": {"position": "CO"}, "range": reach},
        ],
        "action_solutions": actions,
    }


def test_preflop_cost_weights_combo_multiplicity_and_reach_before_limit():
    solution = _solution("", [("AA", 1, 1, 2, 0), ("AKo", .25, 0, 0, 3)])
    result = compare_action_ev(solution, "X", limit=1)
    assert result["position"] == "CO" and result["granularity"] == "class"
    assert result["row_count"] == 2 and result["weighted_combos"] == 9
    assert result["actions"]["X"] == pytest.approx({"frequency": 2 / 3, "ev": 4 / 3})
    assert result["simplification_cost"] == 1
    assert result["delta_ev"] == -1
    assert [row["hand"] for row in result["rows"]] == ["AKo"]

    exact = compare_action_ev(solution, "R3", hand="KhAs")
    assert exact["rows"][0]["hand"] == "AKo"
    assert exact["simplification_cost"] == 0


def test_combo_comparison_includes_rare_reach_and_raw_zero_frequency_evs():
    solution = _solution("Jd7h4d", [
        ("KsQh", .001, 1, .2, .4), ("KsQd", .003, .25, 1, .5),
        ("KdQd", 1, .8, 4, 1), ("KsJd", 1, 0, 1, 40),
    ])
    result = compare_action_ev(solution, "X", "R3", hand="KQo")
    assert result["row_count"] == 2 and result["granularity"] == "combo"
    assert result["actions"]["X"] == pytest.approx({"frequency": .4375, "ev": .8})
    assert result["delta_ev"] == pytest.approx(.325)
    assert result["simplification_cost"] == pytest.approx(.05)
    assert [row["hand"] for row in result["rows"]] == ["KsQd", "KsQh"]
    assert compare_action_ev(solution, "X")["row_count"] == 3

    exact = compare_action_ev(solution, "X", hand="KsQh")
    assert exact["ev_unit"] == "solver_native"
    row = exact["rows"][0]
    assert row["actions"]["R3"] == {"ev": .4, "frequency": 0}
    assert row["best_action"] == "R3" and row["delta_ev"] == pytest.approx(-.2)


@pytest.mark.parametrize(("args", "status"), [
    ({"hand": "KhQs"}, "offrange"),
    ({"hand": "JdKs"}, "invalid_hand"),
    ({"hand": "AsAs"}, "invalid_hand"),
    ({"hand": "KQ"}, "invalid_hand"),
    ({"compare_to": "R9"}, "invalid_action"),
    ({"action": "R2"}, "invalid_action"),
])
def test_invalid_or_offrange_selection_has_no_ev(args, status):
    solution = _solution("Jd7h4d", [("KsQh", 1, 1, .2, .4)])
    result = compare_action_ev(solution, **({"action": "X"} | args))
    assert result["status"] == status and "delta_ev" not in result


@pytest.mark.parametrize(("field", "value"), [
    ("evs", None), ("evs", float("nan")), ("strategy", None),
])
def test_missing_action_data_does_not_turn_into_zero_or_partial_range(field, value):
    solution = _solution("", [("AA", 1, 1, 2, 0), ("AKo", .25, 0, 0, 3)])
    solution["action_solutions"][1][field][HAND_TO_169["AKo"]] = value
    assert compare_action_ev(solution, "X")["status"] == "incomplete_data"
    assert compare_action_ev(solution, "X", hand="AA")["status"] == "ok"


def test_float_roundoff_in_pure_strategy_is_not_incomplete():
    solution = _solution("", [("AA", 1, 1, 2, 0)])
    solution["action_solutions"][0]["strategy"][HAND_TO_169["AA"]] = 1.00000011921
    result = compare_action_ev(solution, "R3", hand="AA")
    assert result["status"] == "ok"
    assert result["actions"]["X"]["frequency"] == 1
