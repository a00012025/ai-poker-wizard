"""Offline contracts for solver node navigation in MCP follow-up questions."""

import pytest

from src.post_session.node_navigation import advance_node, normalize_preflop_prefix


def _available(*actions):
    return [{"action": action} for action in actions]


def test_trailing_folds_are_removed_at_target_decision():
    result = normalize_preflop_prefix("F-R2-F-F-F-F-F-F", acting_position="HJ")
    assert result["preflop_actions"] == "F-R2-F"
    assert result["truncated_trailing_folds"] == 5
    assert result["padded_leading_folds"] == 0


def test_seven_max_line_pads_to_eight_max_solver_without_losing_target():
    result = normalize_preflop_prefix("R2-F-F-F-F-F-F", players_at_table=7,
                                      acting_position="BB")
    assert result["preflop_actions"] == "F-R2-F-F-F-F-F"
    assert result["solver_position"] == "BB"
    assert result["padded_leading_folds"] == 1
    assert result["truncated_trailing_folds"] == 1


def test_seven_max_utg_first_in_maps_to_solver_utg_plus_one():
    result = normalize_preflop_prefix("", players_at_table=7,
                                      acting_position="UTG")
    assert result["preflop_actions"] == "F"
    assert result["solver_position"] == "UTG+1"


def test_advance_snaps_preflop_bet_size_using_discovered_actions():
    spot = {"gametype": "MTTGeneral", "effective_bb": 20,
            "preflop_actions": "F-F-F-F-F", "board": ""}
    actions = _available({"code": "F"},
                         {"code": "R2.1", "betsize": 2.1},
                         {"code": "RAI", "betsize": 20, "allin": True})
    result = advance_node(spot, actions, street="preflop", bet_size_bb=2)
    assert result["status"] == "ok"
    assert result["spot"]["preflop_actions"] == "F-F-F-F-F-R2.1"
    assert result["chosen_action"]["code"] == "R2.1"
    assert result["sizing_approximation"] is True
    assert result["requested_bet_size_bb"] == 2


def test_numeric_non_all_in_raise_never_snaps_to_all_in_branch():
    spot = {"preflop_actions": "F-F-F-F-R2.3-R6.9-F-F"}
    actions = _available({"code": "F"}, {"code": "C", "betsize": 6.9},
                         {"code": "RAI", "betsize": 40, "allin": True})
    result = advance_node(spot, actions, street="preflop", bet_size_bb=15)
    assert result["status"] == "action_unavailable"
    assert result["available_action_codes"] == ["F", "C", "RAI"]


def test_advance_postflop_fraction_uses_solver_pot_fraction():
    spot = {"preflop_actions": "F-F-R2-C", "board": "AsKd2h",
            "flop_actions": "X"}
    actions = _available({"code": "R0.4", "betsize": 2.0,
                          "betsize_by_pot": 0.4},
                         {"code": "R0.75", "betsize": 3.75,
                          "betsize_by_pot": 0.75})
    result = advance_node(spot, actions, street="flop", pot_fraction=0.5)
    assert result["status"] == "ok"
    assert result["spot"]["flop_actions"] == "X-R0.4"
    assert result["chosen_action"]["betsize_by_pot"] == 0.4
    assert result["sizing_approximation"] is True


def test_advance_exact_action_does_not_approximate():
    spot = {"preflop_actions": "F-F-F-F-F"}
    actions = _available({"code": "F"}, {"code": "RAI", "betsize": 20,
                                               "allin": True})
    result = advance_node(spot, actions, street="preflop", action_code="RAI")
    assert result["status"] == "ok"
    assert result["spot"]["preflop_actions"] == "F-F-F-F-F-RAI"
    assert result["sizing_approximation"] is False


def test_advance_first_in_expands_position_to_action_prefix():
    spot = {"first_in_position": "BTN", "preflop_actions": ""}
    result = advance_node(spot, _available({"code": "R2", "betsize": 2}),
                          street="preflop", action_code="R2")
    assert result["status"] == "ok"
    assert result["spot"]["preflop_actions"] == "F-F-F-F-F-R2"
    assert result["spot"]["first_in_position"] is None


def test_advance_rejects_unavailable_action_instead_of_guessing():
    result = advance_node({"preflop_actions": ""}, _available({"code": "F"}),
                          street="preflop", action_code="RAI")
    assert result["status"] == "action_unavailable"
    assert result["available_action_codes"] == ["F"]


@pytest.mark.parametrize("street", ["preflop", "flop", "turn", "river"])
def test_advance_rejects_missing_or_conflicting_action(street):
    available = _available({"code": "X"})
    assert advance_node({}, available, street=street)["status"] == "invalid_request"
    assert advance_node({}, available, street=street, action_code="X",
                        bet_size_bb=1)["status"] == "invalid_request"
