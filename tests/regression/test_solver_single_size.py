import pytest

from src.solver import analyze_hand
from src.solver import tree_policy as policy
from tests.regression.solver_hands import hand, options, street


@pytest.mark.parametrize("extra", [
    {"game_format": "cash"}, {"players_at_table": 2},
    {"tournament_type": "icm"}, {"pko": True}, {"solution_size": "typo"},
])
def test_unsupported_tree_rejected_before_lookup(extra, monkeypatch):
    monkeypatch.setattr(analyze_hand, "get_next_actions", lambda **kw: pytest.fail("unexpected lookup"))
    with pytest.raises(policy.UnsupportedSolutionSize):
        analyze_hand.analyze_hand_full({"solution_size": "single", **extra})


@pytest.mark.integration
@pytest.mark.parametrize("empty_flop,depth", [(False, 25.125), (True, 30.125)])
def test_single_replays_original_line_and_rebuilds_stacks(monkeypatch, empty_flop, depth):
    calls = []

    def actions(**params):
        calls.append(params)
        if params.get("board"):
            grid = [] if empty_flop and params["depth"] == 25.125 else options(("X", 0, None), ("R1.6", 1.6, None))
        else:
            grid = options(("F", 0, None), ("C", 0, None), ("R2", 2, None))
        return {"next_actions": {"available_actions": grid}}

    monkeypatch.setattr(analyze_hand, "get_next_actions", actions)
    monkeypatch.setattr(analyze_hand, "get_spot_solution", lambda **kw: calls.append(kw))
    result = analyze_hand.analyze_hand_full(hand(
        "BTN", 25, "F-F-R2-F-F-C-F-F", street("Qc7s5s", ("LJ", "X"), ("BTN", "X")),
        street("7d", ("LJ", "R1.6", 1.6), ("BTN", "C")), hero_hand="AQs", solution_size="single",
    ))
    assert result["solution_size"] == "single"
    assert result["depth"] == depth
    assert result["stacks"] == "-".join([str(depth)] * 8)
    for params in calls + [s["params"] for s in result["hero_spots"]]:
        assert params["gametype"] == "MTTGeneral_8m"
        assert params["stacks"] == "-".join([str(params["depth"])] * 8)
    _, flop, turn = result["hero_spots"]
    assert flop["params"]["flop_actions"] == "X"
    assert turn["params"]["board"] == "Qc7s5s7d"
    assert turn["params"]["preflop_actions"] == "F-F-R2-F-F-C-F-F"
    assert turn["params"]["flop_actions"] == "X-X"
    assert turn["params"]["turn_actions"] == "R1.6"


def _shove_call():
    return hand("CO", 13, "F-AI13-C-F-AI65-F-F-F", hero_hand="AKo",
                player_stacks=[None, 13, 50, None, 65, None, None, None])


@pytest.mark.parametrize("extra,expected", [
    ({}, "single"), ({"solution_size": "multi"}, "multi"),
    ({"player_stacks": [None, 13, 13, None, None, None, None, None]}, "multi"),
    ({"tournament_type": "icm"}, "multi"), ({"game_format": "cash"}, "multi"),
])
def test_only_unequal_chip_ev_text_defaults_to_single(extra, expected):
    assert policy.select_hand_size({**_shove_call(), **extra}) == expected


@pytest.mark.integration
def test_shove_call_uses_reachable_unequal_stacks_without_depth_retry(monkeypatch):
    from src.gtow import api as gto_api
    from src.solver import icm_modes

    def config(bb):
        return {"depth": f"{bb[0]}.125", "stacks": [f"{v}.125" for v in bb]}

    nearest = config([58, 16, 28, 34, 64, 52, 46, 22])
    reachable = config([48, 16, 18, 28, 63, 71, 33, 83])
    monkeypatch.setattr(icm_modes, "_game_modes_cache", [
        {"name": "MTTGeneral_8m", "game_modes": [nearest, reachable, config([13] * 8)]}
    ])
    tried = []

    def probe(**params):
        assert params["preflop_actions"] == "F-RAI-C-F"
        tried.append(params["stacks"])
        return {"warning": "ZERO_RANGE" if params["depth"] == 58.125 else None,
                "game": {"active_position": "CO"}, "action_solutions": [{"action": {"code": "C"}}]}

    monkeypatch.setattr(gto_api, "get_spot_solution", probe)
    calls = []
    def actions(**params):
        calls.append(params)
        grid = options(("R12", 12, None), ("RAI", 16, None), ("C", 16, None))
        return {"next_actions": {"available_actions": grid}}

    monkeypatch.setattr(analyze_hand, "get_next_actions", actions)
    monkeypatch.setattr(analyze_hand, "get_spot_solution", lambda **kw: calls.append(kw))
    result = analyze_hand.analyze_hand_full(dict(_shove_call(), solution_size="single"))
    assert tried == ["-".join(g["stacks"]) for g in (nearest, reachable)]
    assert result["hero_spots"][0]["params"]["preflop_actions"] == "F-RAI-C-F"
    assert result["depth"] == 48.125
    assert result["stacks"] == tried[1]
    assert calls and all(c["stacks"] == tried[1] for c in calls)
    for output in ["text", "text_compact"]:
        assert "50→18" in result[output]
        assert "ZERO_RANGE" in result[output]
    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **kw: {"warning": "ZERO_RANGE"})
    with pytest.raises(policy.UnsupportedSolutionSize):
        policy.match_single_stacks(dict(_shove_call(), solution_size="single"))


@pytest.mark.parametrize("cached", [False, True])
def test_single_zero_range_is_not_a_strategy(monkeypatch, cached):
    from types import SimpleNamespace

    from src.gtow import api as gto_api

    zero = {"warning": "ZERO_RANGE", "action_solutions": [{"action": {"code": "F"}}]}
    monkeypatch.setattr(gto_api, "cache_get", lambda *args: zero if cached else gto_api.SENTINEL)
    monkeypatch.setattr(gto_api, "cache_put", lambda *args: None)
    monkeypatch.setattr(gto_api, "_get_with_retry", lambda *args, **kw: SimpleNamespace(
        status_code=200, raise_for_status=lambda: None, json=lambda: zero))
    assert gto_api.get_spot_solution(
        gametype="MTTGeneral_8m", depth=58.125, preflop_actions="F-RAI-C-F",
        stacks="58.125-16.125-28.125-34.125-64.125-52.125-46.125-22.125",
    ) is None
