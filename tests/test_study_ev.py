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


@pytest.mark.parametrize("tree,method", [
    ("MTTGeneral_ICM3m1000PTFT", "final_table"),
    ("MTTGeneral_ICM3m1000PTT2", "estimated_table_chip_share"),
])
@pytest.mark.integration
def test_icm_study_preserves_teq_and_scales_signed_ev_and_loss(tree, method):
    from src.post_session.live_gtow import LiveGTOW, SpotQuery

    solution = _solution("", [("AA", 1, 1, .93901, .54036)])
    solution["game"].update(pot="1.875", players=[{"stack": str(s)} for s in (40.125, 120.125, 20.125)])
    source = LiveGTOW(lambda *_: solution)
    spot = SpotQuery(gametype=tree, stacks="40.125-120.125-20.125", solver_depth=40.125)
    result = source.study("42", spot, compare_action_ev, action="R3", hand="AA")
    assert result["ev_unit"] == "table_equity_pct"
    assert result["cste_source"] == method
    for row in [result, result["rows"][0]]:
        assert row["actions"]["X"]["ev_table_equity_pct"] == .93901
        assert row["actions"]["X"]["ev_cste"] == pytest.approx(.93901 * 1.80375)
        assert row["delta_ev_cste"] == pytest.approx(-.39865 * 1.80375)
        assert row["simplification_cost_pot_pct"] == pytest.approx(.39865 * 180.375 / 1.875)


def test_native_cste_affine_conversion_cancels_intercept_for_gaps():
    solution = _solution("", [("AA", 1, 1, 2, 0)])
    solution["game"]["pot"] = "4"
    solution["players_info"][1]["tournament_evs_converter"] = {
        "table_equity": {"slope": .003, "intercept": .01}}
    result = compare_action_ev(solution, "R3")
    assert result["ev_unit"] == "cste"
    assert result["actions"]["X"]["ev_table_equity_pct"] == pytest.approx(1.6)
    assert result["delta_ev_table_equity_pct"] == pytest.approx(-.6)
    assert result["actions"]["R3"]["ev_pot_pct"] == 0


@pytest.mark.integration
def test_icm_query_returns_range_and_per_action_values_including_fold():
    from src.post_session.live_gtow import LiveGTOW, SpotQuery

    data = _solution("", [("K9s", 1, 1, 0, -.0287)])
    data["game"].update(current_street={"type": "preflop"}, pot="2.5", bet_display_name="RAISE")
    for line, code in zip(data["action_solutions"], ["F", "RAI"]):
        line.update(action={"code": code}, total_frequency=1 if code == "F" else 0, total_combos=4)
    data["players_info"][1].update(total_ev=.05, simple_hand_counters={"K9s": {
        "hand_ev": 0, "total_combos_available": 4, "total_combos": 4, "total_frequency": 1,
        "actions_total_frequencies": {"F": 1, "RAI": 0},
    }})
    spot = SpotQuery(gametype="MTTGeneral_ICM8m1000PTT2", solver_depth=17.125,
                     stacks="17.125-8.125-29.125-26.125-32.125-14.125-23.125-11.125")
    result = LiveGTOW(lambda *_: data).strategy("42", spot, "K9s", include_ranges=False)
    assert result["range_ev"]["ev_table_equity_pct"] == .05
    assert result["hand_action_evs"]["RAI"]["ev_pot_pct"] == pytest.approx(-.0287 * 161 / 2.5)
    assert result["hand_action_evs"]["F"]["ev_cste"] == result["hand_ev"]["ev_cste"] == 0
    assert "Table Equity" in result["hand_strategy"] and "0.00bb" not in result["hand_strategy"]
