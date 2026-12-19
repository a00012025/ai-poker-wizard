"""ICM phase precedence, stack selection and per-hand analysis."""

import pytest

from src.solver import icm_modes
from tests.regression.solver_hands import hand, offline_analyzer, street

_BUBBLE = [50, 30, 45, 20, 35, 25, 15, 40]


def _profile(stacks, average=None, *, depth=None, **info):
    if average is not None:
        info["avg_stack"] = average
    return dict(depth=depth or f"{stacks[0]}.125", stacks=[f"{bb}.125" for bb in stacks], info=info)


def _fake_icm_mode(name, players=8, remaining=250, total=1000, phase="PCT25", hidden=False):
    return dict(
        name=name, players=players,
        info=dict(players_remaining=remaining, tournament_players=total, tournament_phase=phase),
        game_modes=[_profile([25] * players, 25, hidden=hidden)],
    )


@pytest.mark.parametrize("phase,percent,expected", [
    ("14.9%", None, "PCT10"), (None, 6, "PCT5"),
    (None, 15, "BUBBLE152PT"), (None, 16, "BUBBLE160PT"),
    (None, 18, "BUBBLE180PT"), (None, 30, "PCT25"),
    ("15%", None, "BUBBLE152PT"), ("16.1%", None, "BUBBLE160PT"),
    *[(phase, None, "BUBBLE152PT") for phase in ("stone bubble", "soft bubble", "泡沫期", "接近錢圈")],
    ("PCT30", None, "PCT25"), ("START", None, "START"),
    ("BUBBLEEARLY", None, "BUBBLE152PT"), ("near bubble", 16, "BUBBLE160PT"),
])
def test_icm_selects_nearest_visible_phase(monkeypatch, phase, percent, expected):
    prefix = "MTTGeneral_ICM8m1000PT"
    phases = {"PCT5": 50, "PCT10": 100, "BUBBLE152PT": 152, "BUBBLE160PT": 160,
              "BUBBLE180PT": 180, "PCT25": 250, "START": 1000}
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [
        _fake_icm_mode(prefix + key, remaining=n, phase=key) for key, n in phases.items()
    ])
    assert icm_modes.find_gametype(phase=phase, players_remaining_percent=percent) == prefix + expected


@pytest.mark.integration
def test_itm_bb_call_uses_ten_percent_instead_of_closer_bubble(monkeypatch):
    from src.live.grading import _resolve_live_icm_params
    from src.live.parser import parse_block

    prefix = "MTTGeneral_ICM8m1000PT"
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [
        _fake_icm_mode(prefix + "BUBBLE152PT", remaining=152, phase="BUBBLELATE"),
        _fake_icm_mode(prefix + "PCT10", remaining=100, phase="PCT10"),
    ])
    parsed = parse_block(
        "Icm 14% avg 34bb hero bb has 15bb co has 60bb btn has 40bb "
        "Co r2 btn call hero bb call 53s"
    )
    assert parsed["players_remaining_percent"] == 14 and parsed["average_stack_bb"] == 34
    assert parsed["hero_position"] == "BB" and parsed["hero_hand"] == "53s"
    assert parsed["players_at_table"] == 8 and parsed["effective_bb"] == 15
    assert parsed["player_stacks"] == [None, None, None, None, 60, 40, None, 15]
    assert parsed["preflop_actions"] == "F-F-F-F-R2-C-F-C"
    result = _resolve_live_icm_params(parsed)
    assert result["gametype"] == prefix + "PCT10"


def test_icm_near_bubble_alias_selects_phase_before_stack_distribution(monkeypatch):
    bubble = _fake_icm_mode("MTTGeneral_ICM8m1000PTBUBBLE152PT", remaining=152,
                            phase="BUBBLE152PT")
    pct25 = _fake_icm_mode("MTTGeneral_ICM8m1000PTPCT25", remaining=250,
                           phase="PCT25")
    bubble["game_modes"][0]["stacks"] = ["64.125", "46.125"] + ["25.125"] * 6
    pct25["game_modes"][0]["stacks"] = ["80.125", "46.125"] + ["25.125"] * 6
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [pct25, bubble])

    result = icm_modes.find_icm_params(
        player_stacks=[80, 46] + [None] * 6, phase="near bubble", players_at_table=8, players_remaining=250,
    )
    assert result["gametype"] == bubble["name"]
    assert result["solver_stacks"][:2] == [64.0, 46.0]


@pytest.mark.parametrize("phase,percent,modes,expected", [
    ("unclear tournament stage", None, [_fake_icm_mode("MTTGeneral_ICM8m1000PTPCT25")], "MTTGeneral"),
    (None, 25, [_fake_icm_mode("MTTGeneral_ICM8m1000PTPCT25", remaining=0)], "MTTGeneral"),
    ("FT2", 15.2, [_fake_icm_mode("MTTGeneral_ICM8m1000PTBUBBLE152PT", remaining=152)], "MTTGeneral"),
    ("FT2", 15.2, [
        _fake_icm_mode("MTTGeneral_ICM8m1000PTBUBBLE152PT", remaining=152, phase="BUBBLE152PT"),
        _fake_icm_mode("MTTGeneral_ICM8m200PTT2", remaining=16, total=200, phase="T2"),
    ], "MTTGeneral_ICM8m200PTT2"),
])
def test_explicit_stage_and_missing_metadata(monkeypatch, phase, percent, modes, expected):
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: modes)
    assert icm_modes.find_gametype(phase=phase, players_remaining_percent=percent) == expected


def test_icm_percent_matching_filters_visibility_table_pko_and_size_fallback(monkeypatch):
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [
        _fake_icm_mode("MTTGeneral_ICM8m1000PTPCT16HIDDEN", remaining=160, hidden=True),
        _fake_icm_mode("MTTGeneral_ICM7m1000PTPCT16", players=7, remaining=160, phase="PCT16"),
        _fake_icm_mode("MTTGeneral_ICMPKO8m1000PTPCT16", remaining=160, phase="PCT16"),
        _fake_icm_mode("MTTGeneral_ICM8m200PTPCT16", remaining=32, total=200, phase="PCT16"),
    ])

    assert icm_modes.find_gametype(players_remaining_percent=16, tournament_size=1000) == "MTTGeneral_ICM8m200PTPCT16"
    assert icm_modes.find_gametype(players_remaining_percent=16, tournament_size=1000, pko=True) == "MTTGeneral_ICMPKO8m1000PTPCT16"
    assert icm_modes.find_gametype(players_remaining_percent=16, tournament_size=500) == "MTTGeneral_ICM8m200PTPCT16"


def test_icm_percent_validation_and_find_params_pass_through(monkeypatch):
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [
        _fake_icm_mode("MTTGeneral_ICM8m1000PTBUBBLE152PT", remaining=152, phase="BUBBLE152PT"),
    ])

    for bad in [0, -1, 101, float("inf"), float("nan")]:
        with pytest.raises(ValueError):
            icm_modes.find_gametype(players_remaining_percent=bad)
    for bad_phase in ["0%", "101%", "nan%"]:
        with pytest.raises(ValueError):
            icm_modes.find_gametype(phase=bad_phase)

    result = icm_modes.find_icm_params(
        player_stacks=[25] * 8,
        players_remaining_percent=15.2,
    )
    assert result["gametype"] == "MTTGeneral_ICM8m1000PTBUBBLE152PT"

    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [])
    result = icm_modes.find_icm_params(
        player_stacks=[None, 25, None, 25],
        players_remaining_percent=15.2,
    )
    assert result["gametype"] == "MTTGeneral"


@pytest.mark.parametrize("stacks", [
    [60, 45, 30, 25],
    [109, 21, 18, 33, 16],
    [80, 50, 40, 35, 30, 25, 20],
    [0, 0, 8, 0, 23, 10, 18, 23],  # Five active players at an eight-seat FT.
    [60, 50, 45, 40, 35, 30, 25, 20, 15],
])
def test_final_table_preserves_solver_seat_count(monkeypatch, stacks):
    modes = [_fake_icm_mode(f"MTTGeneral_ICM{n}m1000PTFT", n, n, phase="FT")
             for n in (4, 5, 7, 8, 9)]
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: modes)
    result = icm_modes.find_icm_params(player_stacks=stacks, phase="FT", players_at_table=len(stacks))
    assert result["gametype"] == f"MTTGeneral_ICM{len(stacks)}m1000PTFT"
    assert result["stacks"].split("-") == ["25.125"] * len(stacks)
    assert result["depth"] == "25.125"
    assert "ICM" in result["approximation_note"]


@pytest.fixture
def bubble_modes(monkeypatch):
    mode = _fake_icm_mode("MTTGeneral_ICM8m1000PTBUBBLE160PT", remaining=160, phase="BUBBLE160PT")
    mode["game_modes"] = [
        _profile(_BUBBLE, 32.5, depth="32.625", stacks_type="ASYMMETRIC_FAR"),
        _profile([12, 22] * 4, 17, depth="17.125", stacks_type="ASYMMETRIC_FAR"),
        _profile([20] * 8, 20, stacks_type="SYMMETRIC"),
    ]
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [mode])


@pytest.mark.parametrize("average,metadata_avg,alternative", [
    (None, 21, [25] * 8),
    (25, 20, [25, 37, 19, 20, 16, 12, 18, 53]),
])
def test_known_positions_outweigh_stack_average(monkeypatch, average, metadata_avg, alternative):
    target = [17, 8, 29, 26, 32, 14, 23, 11]
    configs = [_profile(alternative, 25, stacks_type="SYMMETRIC" if len(set(alternative)) == 1 else "ASYMMETRIC_FAR"),
               _profile(target, metadata_avg, stacks_type="ASYMMETRIC_FAR")]
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [{"name": "TEST", "game_modes": configs}])
    depth, stacks, metadata = icm_modes.find_stacks(
        "TEST", [None, None, None, 28, None, 14, None, None],
        preflop_actions="F-F-F-R2-F-AI14-F-F-C",
        target_average_bb=average, return_metadata=True,
    )
    assert depth == "17.125"
    assert stacks == "17.125-8.125-29.125-26.125-32.125-14.125-23.125-11.125"
    assert metadata["avg_stack"] == metadata_avg


def test_icm_bubble_params(bubble_modes):
    result = icm_modes.find_icm_params(player_stacks=[50, 30, 45, 20, 35, 25, 15, 40], phase="BUBBLE")
    assert result["gametype"] == "MTTGeneral_ICM8m1000PTBUBBLE160PT"
    assert result["stacks"].split("-") == ["50.125", "30.125", "45.125", "20.125", "35.125", "25.125", "15.125", "40.125"]
    assert result["depth"] == "32.625"
    assert "Solver metadata 均碼:" in result["approximation_note"]


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("stacks,hero,cards,depth,line,players", [
    ([30, 25, 50, 40, 15, 20], "BTN", "TT", 40, "F-F-R2-F-F-F", None),
    ([109, 21, 18, 33, 16], "BB", "5s2c", 16, "F-R2-F-F-F", 5),
])
def test_short_final_table_uses_solved_preflop_node(stacks, hero, cards, depth, line, players):
    from tests.regression.solver_hands import analyze

    result = analyze(hero, cards, depth, line, players=players, tournament_type="icm", phase="FT", player_stacks=stacks)
    assert result["is_icm"] and result["stacks"] and result["solutions"][0]
    assert result["gametype"].startswith(f"MTTGeneral_ICM{len(stacks)}m")
    assert result["hero_position"] == hero


@pytest.mark.integration
def test_incomplete_final_table_keeps_explicit_table_size(monkeypatch):
    mode = _fake_icm_mode("MTTGeneral_ICM8m1000PTFT", remaining=8, phase="FT")
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [mode])
    result = offline_analyzer(monkeypatch)(hand(
        "CO", 23, "F-R2-F-F-F", hero_hand="AKs", tournament_type="icm", phase="FT", player_stacks=[8, 23, 10, 18, 23],
    ))
    assert result["is_icm"] and result["gametype"] == mode["name"]
    assert result["stacks"]
    assert "用戶籌碼" in result["text"] and "Solver 籌碼" in result["text"]


@pytest.mark.integration
@pytest.mark.parametrize("depth", [17, 20])
def test_symmetric_stacks_require_supported_depth(bubble_modes, monkeypatch, depth):
    """H2702: a 17bb asymmetric config cannot serve a uniform 17bb request."""
    result = offline_analyzer(monkeypatch)(hand(
        "CO", depth, "F-R2-F-F-R5-F-F-F", tournament_type="icm", phase="BUBBLE", hero_hand="QQ",
    ))
    assert result["is_icm"]
    assert result["stacks"].split("-") == ["20.125"] * 8
    assert result["depth"] == "20.125"
    assert f"用戶籌碼: {depth}bb" in result["text"]
    assert "Solver 籌碼: 20bb" in result["text"]


@pytest.mark.gtow
@pytest.mark.integration
def test_icm_postflop_falls_back_to_chipev():
    """ICM: postflop streets fall back to chip EV (ICM is preflop_only)."""
    from src.solver.analyze_hand import analyze_hand_full
    result = analyze_hand_full(hand(
        "CO", 50, "F-F-F-F-R2-F-F-C", street("Ks7d2c", ("BB", "X"), ("CO", "R2", 2.)),
        hero_hand="AKs", tournament_type="icm", phase="BUBBLE", player_stacks=_BUBBLE,
    ))
    assert result["is_icm"] and result["stacks"] and result["solutions"][0]
    preflop, flop = result["hero_spots"]
    assert preflop["params"]["gametype"].startswith("MTTGeneral_ICM")
    assert flop["params"]["gametype"] == "MTTGeneral"
    assert "Chip EV" in result["text"]
    assert "Flop" in result["text"]


@pytest.mark.gtow
@pytest.mark.integration
def test_icm_hh_deviation_differs_from_chipev():
    """ICM HH: bubble ICM flags T9s UTG raise as deviation (chip EV says raise 100%)."""
    from src.hands.hh_deviation_check import check_hand
    from src.solver.icm_modes import find_icm_params

    case = hand("UTG", 20, "R2-F-F-F-F-F-F-F", hero_hand="Ts9s")
    chip = check_hand(case)[0]
    bubble = find_icm_params(player_stacks=[20] * 8, phase="BUBBLE")
    icm = check_hand(case, icm_params=bubble)[0]
    assert chip["hero_action"] == chip["gto_action"]
    assert icm["hero_action"] != icm["gto_action"] == "F"


@pytest.mark.integration
def test_icm_fold_analysis_matches_before_hero_decision(monkeypatch):
    from unittest.mock import Mock

    from src.hands.depth import resolve_icm_stacks

    stacks = [None, None, 16, None, None, None, None, 80]
    lookup = Mock()
    monkeypatch.setattr(icm_modes, "find_icm_params", lookup)
    resolve_icm_stacks({
        "player_stacks": stacks, "preflop_actions": "F-F-F-F-F-F-F-F",
        "phase": "BUBBLEEARLY", "average_stack_bb": 30,
    }, hero_idx=2, players=8)
    assert lookup.call_args.kwargs["preflop_actions"] == "F-F"
    assert lookup.call_args.kwargs["player_stacks"] == stacks


@pytest.mark.parametrize(('known', 'prefix', 'average', 'expected'), [
    ([None, None, 16, None, None, None, None, 80], 'F-F', 30, [26, 58, 18, 66, 34, 82, 42, 74]),
    ([None, None, None, 14, None, None, None, 80], 'F-F-F', 30, [100, 35, 50, 15, 30, 25, 20, 45]),
    ([None, None, None, 14, None, None, None, None], 'F-F-F', 35, [20, 33, 51, 15, 50, 45, 25, 41]),
])
def test_icm_reported_stacks_outweigh_average_pool(known, prefix, average, expected, monkeypatch):
    profiles = [
        (30, [22, 26, 28, 38, 24, 32, 36, 34]),
        (30, [15, 20, 50, 35, 40, 25, 10, 45]),
        (25, [34, 17, 16, 30, 29, 9, 21, 44]),
        (50, [26, 58, 18, 66, 34, 82, 42, 74]),
        (40, [100, 35, 50, 15, 30, 25, 20, 45]),
        (35, [20, 33, 51, 15, 50, 45, 25, 41]),
        (20, [24, 27, 16, 14, 22, 26, 13, 18]),
    ]
    gametype = "MTTGeneral_ICM8m1000PTBUBBLE152PT"
    mode = _fake_icm_mode(gametype, remaining=152, phase="BUBBLELATE")
    mode["game_modes"] = [_profile(stacks, avg) for avg, stacks in profiles]
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [mode])
    params = icm_modes.find_icm_params(
        player_stacks=known, preflop_actions=prefix,
        players_remaining_percent=15.2, average_stack_bb=average)
    assert params['gametype'] == gametype
    assert params['user_stacks'] == known
    assert params['solver_stacks'] == expected
    assert f'用戶全賽事均碼: {average:g}bb' in params['approximation_note']


@pytest.fixture
def average_profiles(monkeypatch):
    # Identical seats tie on stack fit. Only the second profile has the target average.
    modes = [_profile([15, 80], avg) for avg in (50, 30)]
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [{"name": "TEST", "game_modes": modes}])
    return modes


@pytest.mark.parametrize("average", [0, -1, float("nan"), float("inf")])
def test_invalid_stack_average(average_profiles, average):
    with pytest.raises(ValueError, match="target_average_bb"):
        icm_modes.find_stacks("TEST", [16, 80], target_average_bb=average)


@pytest.mark.parametrize("known", [[16, 80], [None, None]])
def test_average_breaks_ties_and_ignores_missing_metadata(average_profiles, known):
    if not any(known):
        average_profiles[0]["info"].clear()
    _, _, metadata = icm_modes.find_stacks("TEST", known, target_average_bb=30, return_metadata=True)
    assert metadata["avg_stack"] == 30


def test_icm_missing_average_metadata_is_not_fabricated(monkeypatch):
    mode = _fake_icm_mode("MTTGeneral_ICM8m1000PTBUBBLE152PT", remaining=152, phase="BUBBLE152PT")
    mode["game_modes"] = [_profile([20, 20, 16, 20, 20, 20, 20, 80], depth="16.125"),
                          _profile([30] * 8, 30, depth="28.125")]
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [mode])
    result = icm_modes.find_icm_params(
        [None, None, 16, None, None, None, None, 80], players_remaining_percent=15.2,
        preflop_actions="F-F", average_stack_bb=30,
    )
    assert result["solver_stacks"][2] == 16 and result["solver_average_bb"] is None
    assert "Solver metadata 均碼: 未提供" in result["approximation_note"]
