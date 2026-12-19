import pytest

from src.gtow import action_resolver, api
from src.solver import icm_modes
from src.training.chip_nodes import chip_node
from tests.regression.solver_hands import options
from .examples import parsed_hand, _street


@pytest.fixture
def provider(monkeypatch):
    calls = []
    stacks = [40, 20, 25, 30, 30, 35, 15, 20]
    config = {"depth": "40.125", "stacks": [f"{bb}.125" for bb in stacks]}
    monkeypatch.setattr(icm_modes, "_game_modes_cache", [
        {"name": "MTTGeneral_8m", "game_modes": [config]}])

    def actions(**params):
        calls.append(params)
        grid = options(("R2", 2, None), ("RAI", 20, None))
        return {"next_actions": {"available_actions": grid}}

    def solution(**params):
        calls.append(params)
        return {"action_solutions": [{"action": {"code": "C"}}], "game": {"active_position": "BB"}}

    monkeypatch.setattr(action_resolver, "get_next_actions", actions)
    monkeypatch.setattr(api, "get_spot_solution", solution)
    return calls


@pytest.mark.integration
def test_unequal_flop_uses_matched_stacks_for_all_streets_and_final_solution(provider):
    hand = parsed_hand(20, "BB", "AdKd", "R2-F-F-F-F-F-F-C",
                       _street("Jh5d4s", ("BB", "X"), ("UTG", "R2"), ("BB", "C")),
                       player_stacks=[40, None, None, None, None, None, None, 20])
    node = chip_node(hand, "flop", 1)
    assert node["gametype"] == "MTTGeneral_8m"
    assert node["stacks"].startswith("40.125-")
    assert all(p["stacks"] == node["stacks"] and p["depth"] == 40.125 for p in provider)
    assert any(p["board"] == "Jh5d4s" and p["flop_actions"] == "X-R2" for p in provider)


@pytest.mark.integration
def test_uninvolved_stacks_do_not_trigger_asymmetric_solution(provider):
    hand = parsed_hand(20, "BB", "AdKd", "R2-F-F-F-F-F-F-C",
                       player_stacks=[20, 40, None, None, None, None, None, 20])
    node = chip_node(hand, "preflop", 0)
    assert node["gametype"] == "MTTMRonlyGeneral"
    assert not node["stacks"]


@pytest.mark.integration
@pytest.mark.parametrize("failure", ["ZERO_RANGE", "wrong seat", "no actions"])
def test_unreachable_solution_has_no_drill(provider, failure, monkeypatch):
    hand = parsed_hand(20, "BB", "AdKd", "R2-F-F-F-F-F-F-C")
    monkeypatch.setattr(api, "get_spot_solution", lambda **kw: {
        "warning": failure, "action_solutions": [] if failure == "no actions" else [{}],
        "game": {"active_position": "UTG" if failure == "wrong seat" else "BB"}})
    assert chip_node(hand, "preflop", 0) is None


@pytest.mark.integration
def test_short_jam_implies_unequal_stacks_without_explicit_table(provider):
    hand = parsed_hand(30, "BB", "AdKd", "F-F-F-F-F-F-AI15-C")
    node = chip_node(hand, "preflop", 0)
    assert node["gametype"] == "MTTGeneral_8m"
    assert node["preflop_actions"].endswith("-RAI")


@pytest.mark.integration
def test_short_jam_must_not_be_resolved_as_smaller_regular_bet(provider, monkeypatch):
    hand = parsed_hand(30, "BB", "AdKd", "F-F-F-F-F-F-AI15-C")
    monkeypatch.setattr(action_resolver, "get_next_actions", lambda **kw: {
        "next_actions": {"available_actions": options(("R2", 2, None))}})
    assert chip_node(hand, "preflop", 0) is None


@pytest.mark.integration
def test_unreachable_symmetric_node_uses_asymmetric_solution(provider, monkeypatch):
    hand = parsed_hand(20, "BB", "AdKd", "R2-F-F-F-F-F-F-C")
    monkeypatch.setattr(api, "get_spot_solution", lambda **kw: {
        "game": {"active_position": "BB"}, "action_solutions": [{}] if kw["stacks"] else []})
    assert chip_node(hand, "preflop", 0)["gametype"] == "MTTGeneral_8m"
