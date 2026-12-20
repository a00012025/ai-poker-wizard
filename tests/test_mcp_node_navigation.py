"""Offline contracts for solver node navigation in MCP follow-up questions."""

import pytest

from src.post_session.node_navigation import advance_node, normalize_preflop_prefix


@pytest.mark.parametrize("players,actor,line,prefix,solver,padding,truncated", [
    (8, "HJ", "F-R2-F-F-F-F-F-F", "F-R2-F", "HJ", 0, 5),
    (7, "BB", "R2-F-F-F-F-F-F", "F-R2-F-F-F-F-F", "BB", 1, 1),
    (7, "UTG", "", "F", "UTG+1", 1, 0),
    (8, "HJ", "F-R2-F-F-C", "F-R2-F-F-C", "HJ", 0, 0),
])
def test_preflop_alignment_preserves_played_actions(players, actor, line, prefix, solver, padding, truncated):
    result = normalize_preflop_prefix(line, players_at_table=players, acting_position=actor)
    assert result["preflop_actions"] == prefix and result["solver_position"] == solver
    assert result["padded_leading_folds"] == padding and result["truncated_trailing_folds"] == truncated


@pytest.mark.parametrize("selector,code,approximate", [
    ({"bet_size_bb": 2}, "R2.1", True),
    ({"action_code": "RAI"}, "RAI", False),
    ({"action_code": "AI"}, "RAI", False),
])
def test_first_in_uses_advertised_action(selector, code, approximate):
    actions = [{"code": "F"}, {"code": "R2.1", "betsize": 2.1}, {"code": "RAI", "betsize": 20, "allin": True}]
    result = advance_node({"first_in_position": "BTN"}, actions, street="preflop", **selector)
    assert result["status"] == "ok" and result["chosen_action"]["code"] == code
    assert result["spot"]["preflop_actions"] == f"F-F-F-F-F-{code}"
    assert result["spot"]["first_in_position"] is None
    assert result["sizing_approximation"] is approximate
    assert result["requested_bet_size_bb"] == selector.get("bet_size_bb")


@pytest.mark.parametrize("selector,codes", [({"bet_size_bb": 15}, ["F", "C", "RAI"]), ({"action_code": "RAI"}, ["F"])])
def test_unavailable_action_never_substitutes_an_all_in(selector, codes):
    actions = [{"code": "F"}, {"code": "C", "betsize": 6.9}, {"code": "RAI", "betsize": 40, "allin": True}]
    result = advance_node({"preflop_actions": "F-F-F-F-R2.3-R6.9-F-F"}, actions[:len(codes)], street="preflop", **selector)
    assert result["status"] == "action_unavailable" and result["available_action_codes"] == codes


@pytest.mark.parametrize("requested,chosen", [(0.5, 0.4), (0.575, 0.75)])
def test_postflop_pot_fraction_snaps_up_on_tie(requested, chosen):
    actions = [{"action": {"code": f"R{f}", "betsize": f * 5, "betsize_by_pot": f}} for f in (0.4, 0.75)]
    result = advance_node({"flop_actions": "X"}, actions, street="flop", pot_fraction=requested)
    assert result["status"] == "ok" and result["sizing_approximation"]
    assert result["spot"]["flop_actions"] == f"X-R{chosen}"
    assert result["chosen_action"]["betsize_by_pot"] == chosen


@pytest.mark.parametrize("selector,hint", [
    ({}, "action_code"), ({"action_code": "X", "bet_size_bb": 1}, "exactly one"),
    ({"pot_fraction": 0}, "pot_fraction"), ({"bet_size_bb": -1}, "bet_size_bb"),
])
def test_advance_requires_one_valid_selector(selector, hint):
    result = advance_node({}, [{"code": "X"}], street="flop", **selector)
    assert result["status"] == "invalid_request"
    assert hint in result["reason"]
