"""The analysis tree must match the drill tree for the same MTT spot."""

import pytest

from src.solver.tree_policy import select_mtt_analysis_gametype
from tests.regression.solver_hands import hand, offline_analyzer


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
    case = hand(position, depth, line, hero_hand="K7o")
    url = build_last_hero_hand_url(case, [{"street": "preflop", "decision_idx": 0}])
    assert parse_qs(urlsplit(url).query)["gametype"] == [expected]
    assert seen == [expected]


@pytest.mark.integration
@pytest.mark.parametrize("icm", [True, False])
def test_button_open_keeps_no_limp_tree_when_icm_unavailable(monkeypatch, icm):
    from src.solver import icm_modes

    case = hand("BTN", 20, "F-F-F-F-F-R2-F-F", hero_hand="AsKh")
    if icm:
        case.update(tournament_type="icm", player_stacks=[20] * 8)
        monkeypatch.setattr(icm_modes, "find_icm_params", lambda **kw: {
            "gametype": "MTTGeneral", "depth": 20.125, "stacks": "", "approximation_note": "ICM unavailable",
        })
    result = offline_analyzer(monkeypatch)(case)
    params = result["hero_spots"][0]["params"]
    assert params["gametype"] == "MTTMRonlyGeneral" and not params["stacks"]
    if icm:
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
    result = offline_analyzer(monkeypatch)(hand(
        position, 14, line, hero_hand="AA", no_hero_hand=True, preflop_events=[],
    ))
    assert result["hero_spots"][0]["params"]["gametype"] == expected
