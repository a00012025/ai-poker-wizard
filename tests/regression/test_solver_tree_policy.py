"""The analysis tree must match the drill tree for the same MTT spot."""

import pytest

from src.solver.tree_policy import select_mtt_analysis_gametype


@pytest.mark.parametrize("depth,line,position,expected", [
    (20, "F-F-F-F-F", "BTN", "MTTMRonlyGeneral"),
    (25, "F-F-F-F-F", "BTN", "MTTMRonlyGeneral"),
    (30, "F-F-F-F-F", "BTN", "MTTGeneral"),
    (20, "F-F-F-F-F-F", "SB", "MTTGeneral"),
    (14, "F-F-F-F-F-F-C", None, "MTTGeneral"),
    (20, "F-F-F-F-F-F-R2", None, "MTTGeneral"),
    (20, "F-F-F-F-F-R2-F", None, "MTTMRonlyGeneral"),
    (7, "F-F-F-F-F", "BTN", "MTTGeneral"),
])
def test_chip_ev_tree(depth, line, position, expected):
    assert select_mtt_analysis_gametype(
        "MTTGeneral", depth, preflop_actions=line,
        first_in_position=position, players_at_table=8,
    ) == expected


def test_other_solver_families_are_preserved():
    for game in ("Cash6mGeneral_6mNL100R2", "MTTGeneral_ICM8m1000PTFT"):
        assert select_mtt_analysis_gametype(game, 20) == game


@pytest.mark.integration
@pytest.mark.parametrize("depth,position,line,expected", [
    (10, "BTN", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
    (20, "SB", "F-F-F-F-F-F-R2-F", "MTTGeneral"),
    (14, "SB", "F-F-F-F-F-F-F-F", "MTTGeneral"),
    (30, "BTN", "F-F-F-F-F-R2-F-F", "MTTGeneral"),
])
def test_live_review_link_uses_the_analysis_tree(
    monkeypatch, depth, position, line, expected,
):
    from urllib.parse import parse_qs, urlsplit
    from src.gtow import action_resolver as resolver
    from src.gtow.solution_url import build_last_hero_hand_url

    seen = []

    def replay(gametype, _depth, actions, _index, **_kwargs):
        seen.append(gametype)
        return actions

    monkeypatch.setattr(resolver, "_resolve_preflop_codes", replay)
    hand = {
        "gametype": "MTTGeneral", "effective_bb": depth,
        "hero_position": position, "hero_hand": "K7o",
        "players_at_table": 8, "preflop_actions": line, "streets": [],
    }
    url = build_last_hero_hand_url(
        hand, [{"street": "preflop", "decision_idx": 0}])
    assert parse_qs(urlsplit(url).query)["gametype"] == [expected]
    assert seen == [expected]


@pytest.mark.integration
def test_full_analyzer_uses_no_limp_tree_for_button_at_20bb(monkeypatch):
    from src.solver import analyze_hand as ah

    monkeypatch.setattr(ah, "get_next_actions", lambda **_kw: {"next_actions": {"available_actions": []}})
    monkeypatch.setattr(ah, "get_spot_solution", lambda **_kw: None)
    result = ah.analyze_hand_full({
        "gametype": "MTTGeneral", "effective_bb": 20,
        "hero_position": "BTN", "hero_hand": "AsKh", "players_at_table": 8,
        "preflop_actions": "F-F-F-F-F-R2-F-F", "streets": [],
    })
    assert result["hero_spots"][0]["params"]["gametype"] == "MTTMRonlyGeneral"


@pytest.mark.integration
def test_full_analyzer_switches_tree_for_each_preflop_node(monkeypatch):
    from src.solver import analyze_hand as ah

    monkeypatch.setattr(ah, "get_next_actions", lambda **_kw: {"next_actions": {"available_actions": []}})
    monkeypatch.setattr(ah, "get_spot_solution", lambda **_kw: None)
    result = ah.analyze_hand_full({
        "gametype": "MTTGeneral", "hero_hand": "6s6c",
        "effective_bb": 37.8, "hero_position": "UTG",
        "player_stacks": [17.9, 30.8, 6.4, 10.9, 9.1, 25.7, 71.9, 37.3],
        "preflop_actions": "R2-F-F-AI19.9-F-F-F-F",
        "players_at_table": 8, "hero_starting_stack": 39.3,
    })
    spots = [spot for spot in result["hero_spots"] if spot["street"] == "preflop"]
    assert [spot["params"]["gametype"] for spot in spots] == [
        "MTTGeneral", "MTTMRonlyGeneral",
    ]


@pytest.mark.integration
def test_icm_unavailable_uses_no_limp_chipev_without_icm_stacks(monkeypatch):
    from src.solver import analyze_hand as ah
    from src.solver import icm_modes

    monkeypatch.setattr(ah, "get_next_actions", lambda **_kw: {"next_actions": {"available_actions": []}})
    monkeypatch.setattr(ah, "get_spot_solution", lambda **_kw: None)
    monkeypatch.setattr(icm_modes, "find_icm_params", lambda **_kw: {
        "gametype": "MTTGeneral", "depth": 20.125, "stacks": "",
        "approximation_note": "ICM unavailable",
    })
    result = ah.analyze_hand_full({
        "gametype": "MTTGeneral", "tournament_type": "icm",
        "effective_bb": 20, "player_stacks": [20] * 8,
        "hero_position": "BTN", "hero_hand": "AsKh", "players_at_table": 8,
        "preflop_actions": "F-F-F-F-F-R2-F-F", "streets": [],
    })
    params = result["hero_spots"][0]["params"]
    assert params["gametype"] == "MTTMRonlyGeneral"
    assert params["stacks"] == ""
    assert "ICM 模式" in result["text_compact"]


@pytest.mark.integration
@pytest.mark.parametrize("position,line,expected", [
    ("SB", "F-F-F-F-F-F-F-F", "MTTGeneral"),
    ("BB", "F-F-F-F-F-F-C-X", "MTTGeneral"),
    ("BB", "F-F-F-F-F-F-R3-F", "MTTGeneral"),
    ("SB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
    ("BB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
    ("BTN", "F-F-F-F-F-F-F-F", "MTTMRonlyGeneral"),
])
def test_h4061_range_query_tree(monkeypatch, position, line, expected):
    from src.solver import analyze_hand as ah

    monkeypatch.setattr(ah, "get_next_actions", lambda **kw: {"next_actions": {"available_actions": []}})
    monkeypatch.setattr(ah, "get_spot_solution", lambda **kw: None)
    result = ah.analyze_hand_full({
        "gametype": "MTTGeneral", "hero_hand": "AA", "effective_bb": 14,
        "no_hero_hand": True, "hero_position": position, "preflop_events": [],
        "preflop_actions": line, "players_at_table": 8,
    })
    assert result["hero_spots"][0]["params"]["gametype"] == expected
