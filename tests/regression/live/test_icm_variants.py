import pytest

from src.gtow import api
from src.solver import icm_modes
from src.training.icm_variants import icm_nodes


GAME = "MTTGeneral_ICM4m1000PTFT"
HAND = dict(hero_position="SB", players_at_table=4, preflop_actions="R2-AI8-F-F")
NODE = dict(gametype=GAME, hero_pos="SB", preflop_actions="R2-RAI",
            stacks="30.125-8.125-22.125-15.125", depth="20.125")


@pytest.fixture
def catalog(monkeypatch):
    configs = [dict(stacks=[f"{n}.125" for n in stacks], depth="20.125")
               for stacks in [(30, 8, 22, 15), (20, 20, 20, 20), (30, 23, 22, 15),
                              *((n, 8, 22, 15) for n in range(31, 38))]]
    monkeypatch.setattr(icm_modes, "_game_modes_cache", [dict(name=GAME, game_modes=configs)])


def test_same_stage_shove_and_bounded_node_probes(catalog, monkeypatch):
    seen = []

    def solve(**params):
        seen.append(params)
        return dict(game={"active_position": "SB"}, action_solutions=[{"action": {"code": "F"}}])

    monkeypatch.setattr(api, "get_spot_solution", solve)
    result = list(icm_nodes(HAND, 0, NODE))
    assert {row["stacks"] for row in result} == {
        NODE["stacks"], "31.125-8.125-22.125-15.125", "32.125-8.125-22.125-15.125"}
    assert len(seen) == 3
    assert all(row["gametype"] == GAME and row["preflop_actions"] == "R2-RAI" for row in seen)


@pytest.mark.parametrize("invalid", [
    None, dict(game={"active_position": "BB"}, action_solutions=[{}]),
    dict(game={"active_position": "SB"}, warning="ZERO_RANGE", action_solutions=[{}]),
    dict(game={"active_position": "SB"}, action_solutions=[]),
])
def test_no_reachable_hero_node(catalog, monkeypatch, invalid):
    seen = []
    monkeypatch.setattr(api, "get_spot_solution", lambda **kw: seen.append(kw) or invalid)
    assert not list(icm_nodes(HAND, 0, NODE))
    assert 0 < len(seen) <= 5


@pytest.mark.parametrize("node,index", [
    (dict(NODE, gametype="MTTGeneral"), 0), (NODE, 1),
    (dict(NODE, preflop_actions="R2-R7"), 0),
])
def test_no_probe_for_wrong_tree_decision_or_shove(catalog, monkeypatch, node, index):
    monkeypatch.setattr(api, "get_spot_solution", lambda **kw: pytest.fail("unexpected probe"))
    assert not list(icm_nodes(HAND, index, node))


def test_second_decision_keeps_open_fold_and_non_shove(catalog, monkeypatch):
    hand = dict(HAND, hero_position="BTN", preflop_actions="R2-C-R7-F-F-C")
    node = dict(NODE, hero_pos="BTN", preflop_actions="R2-C-R7-F-F")
    seen = []

    def solve(**params):
        seen.append(params["preflop_actions"])
        return dict(game={"active_position": "BTN"}, action_solutions=[{"action": {"code": "C"}}])

    monkeypatch.setattr(api, "get_spot_solution", solve)
    assert len(icm_nodes(hand, 1, node)) == 3
    assert seen == ["R2-C-R7-F-F"] * 3


@pytest.mark.parametrize("jam", ["AI14", "R14"])
def test_numeric_btn_jam_tracks_new_stack(monkeypatch, jam):
    """2026-08-15:1f95aa542a — GTOW records the BTN shove as R14."""
    game = "MTTGeneral_ICM8m1000PTPCT25"
    hand = dict(hero_position="HJ", players_at_table=8,
                preflop_actions=f"F-F-F-R2-F-{jam}-F-F-C")
    node = dict(gametype=game, depth="20.125", hero_pos="HJ", preflop_actions="F-F-F-R2-F-R14-F-F",
                stacks="20.125-20.125-20.125-30.125-20.125-14.125-20.125-20.125")
    stacks = node["stacks"].replace("14.125", "16.125")
    configs = [dict(stacks=stacks.split("-"), depth="20.125")]
    monkeypatch.setattr(icm_modes, "_game_modes_cache", [dict(name=game, game_modes=configs)])
    seen = []

    def solve(**params):
        seen.append(params["preflop_actions"])
        return dict(game={"active_position": "HJ"}, action_solutions=[{"action": {"code": "C"}}])

    monkeypatch.setattr(api, "get_spot_solution", solve)
    variants = icm_nodes(hand, 1, node)
    assert seen == ["F-F-F-R2-F-R14-F-F", "F-F-F-R2-F-R16-F-F"]
    assert [v["preflop_actions"] for v in variants] == seen
