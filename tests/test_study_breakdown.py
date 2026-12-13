"""Conditional strategy and range evidence from postflop solver arrays."""

import pytest

from src.post_session.breakdown import BreakdownFilters, range_breakdown


def _array(*values):
    return list(values) + [0] * (1326 - len(values))


@pytest.fixture
def node():
    player = {
        "player": {"position": "CO"},
        "range": _array(1, .5, .5, .25),
        "total_combos": 2.25, "total_eq": .61, "total_eqr": 1.1, "total_ev": 6.71,
        "hand_eqs": _array(.8, .2, .4, 0),
        "hand_evs": _array(7, 1, 3, 0),
        "hand_categories": [{"index": 7, "name": "top_pair"}, {"index": 0, "name": "no_made_hand"}],
        "draw_categories": [{"index": 3, "name": "flush_draw"}, {"index": 0, "name": "no_draw"}],
        "equity_buckets_range": _array(1, 3, 2, 3),
        "equity_buckets": [{"index": 1, "name": "good_hands"}, {"index": 2, "name": "weak_hands"},
                           {"index": 3, "name": "trash_hands"}],
        "equity_buckets_advanced_range": _array(1, 6, 5, 6),
        "equity_buckets_advanced": [{"index": 1, "name": "hands_80_90"},
                                    {"index": 5, "name": "hands_25_50"},
                                    {"index": 6, "name": "hands_0_25"}],
    }
    return {
        "game": {"board": "Jd7h4d", "pot": "10", "active_position": "CO"},
        "players_info": [player, {**player, "player": {"position": "BB"}, "total_eq": .39,
                                  "range": _array(.25, 0, 1), "total_combos": 1.25}],
        "action_solutions": [
            {"action": {"code": "X"}, "strategy": _array(.5, 1, 0, 0)},
            {"action": {"code": "R3"}, "strategy": _array(.5, 0, 1, 1)},
            {"action": {"code": "RAI"}, "strategy": _array(0, 0, 0, 0)},
        ],
        "hand_categories_range": _array(7, 7, 0, 0),
        "draw_categories_range": _array(3, 0, 3, 0),
    }


def test_both_conditionals_use_weighted_combo_mass(node):
    result = range_breakdown(node)
    assert result["status"] == "ok" and result["position"] == "CO"
    assert {p["position"]: p["eq"] for p in result["players"]} == {"CO": .61, "BB": .39}
    top = next(row for row in result["rows"] if row["name"] == "top_pair")
    assert top["share"] == pytest.approx(1.5 / 2.25)
    assert top["eq"] == pytest.approx(.6)
    assert top["ev"] == 5
    assert top["eqr"] == pytest.approx(5 / 6)
    assert top["actions"]["R3"]["action_given_group"] == pytest.approx(.5 / 1.5)
    assert top["actions"]["R3"]["group_given_action"] == pytest.approx(.5 / 1.25)
    assert top["actions"]["RAI"]["group_given_action"] is None


@pytest.mark.parametrize(("group", "expected"), [
    ("draw_category", {"flush_draw": 1.5}),
    ("equity_bucket", {"good_hands": 1, "weak_hands": .5}),
    ("equity_bucket_advanced", {"hands_80_90": 1, "hands_25_50": .5}),
])
def test_filter_before_grouping_uses_intersection_and_inclusive_equity_bounds(node, group, expected):
    filters = BreakdownFilters(hand_category=["top_pair", "no_made_hand"], draw_category=["flush_draw"],
                               min_equity=.4, max_equity=.8)
    result = range_breakdown(node, group_by=group, action="R3", filters=filters)
    assert result["matched_combos"] == 1.5
    assert {r["name"]: r["combos"] for r in result["rows"]} == expected
    assert all(set(r["actions"]) == {"R3"} for r in result["rows"])
    assert sum(r["actions"]["R3"]["group_given_action"] for r in result["rows"]) == 1


def test_opponent_never_inherits_actors_strategy(node):
    result = range_breakdown(node, "BB")
    assert result["matched_combos"] == 1.25
    assert all(not row["actions"] for row in result["rows"])
    assert range_breakdown(node, "BB", action="X")["status"] == "not_actor"


def test_missing_metric_does_not_become_zero_or_disable_equity_filter(node):
    del node["players_info"][0]["hand_eqs"]
    assert all(row["eq"] is row["eqr"] is None for row in range_breakdown(node)["rows"])
    result = range_breakdown(node, filters=BreakdownFilters(max_equity=.3))
    assert result["status"] == "missing_data"


def test_empty_selection_and_invalid_requests_do_not_return_full_range(node):
    assert range_breakdown(node, action="R99")["status"] == "invalid_action"
    assert range_breakdown(node, position="BTN")["status"] == "invalid_position"
    assert range_breakdown(node, filters=BreakdownFilters(min_equity=.9))["status"] == "no_matches"
    assert range_breakdown(node, filters=BreakdownFilters(draw_category=["four_flush"]))["status"] == "invalid_filter"
    node["game"]["board"] = ""
    assert range_breakdown(node)["status"] == "postflop_required"


@pytest.mark.parametrize(("field", "location"), [
    ("range", "player"), ("strategy", "action"), ("hand_categories_range", "node"),
])
def test_misaligned_combo_arrays_do_not_generate_partial_frequencies(node, field, location):
    target = {"player": node["players_info"][0], "action": node["action_solutions"][0], "node": node}
    target[location][field].pop()
    assert range_breakdown(node)["status"] == "missing_data"
