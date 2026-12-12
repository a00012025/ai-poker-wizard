"""Resolve displayed actions into supported solver nodes and custom drills."""

from urllib.parse import parse_qs, urlparse

import pytest

from src.gtow import action_resolver as resolver
from src.training.custom_url import CustomSpotBuildError, build_custom_spot_url, classify_board
from tests.regression.solver_hands import hand as _hand, street as _street


def _query(hand, street="turn", *, index=0, pot="SRP", texture=False):
    url = build_custom_spot_url(hand, street, index, pot, include_board_texture=texture)
    return parse_qs(urlparse(url).query, keep_blank_values=True)


@pytest.mark.parametrize("board,expected", [
    ("4c6h8h", {"flop_paired": "not_paired", "flop_suits": "flush_draw",
                "flop_connectedness": "disconnected", "turn_paired": None}),
    ("7h8d9s", {"flop_connectedness": "connected"}),
    ("7h8dJc", {"flop_connectedness": "oesd_possible"}),
    ("4c6h8h4h", {"flop_paired": "not_paired", "turn_paired": "paired",
                  "flop_suits": "flush_draw", "turn_suit": "flush"}),
    ("4c6h8s2h", {"flop_suits": "rainbow", "turn_suit": "backdoor"}),
    ("AhKh2c", {"flop_paired": "not_paired", "flop_suits": "flush_draw"}),
    ("AhKhQh", {"flop_paired": "not_paired", "flop_suits": "monotone"}),
    ("7h7d2c", {"flop_paired": "paired", "flop_suits": "rainbow"}),
    ("7h7d7s", {"flop_paired": "tripled", "flop_suits": "rainbow"}),
    ("4c6h8h4hKh", {"flop_paired": "not_paired", "turn_paired": "paired", "river_paired": "paired",
                    "flop_suits": "flush_draw", "turn_suit": "flush", "river_suit": "flush"}),
])
def test_classify_board(board, expected):

    actual = classify_board(board)
    assert {key: actual.get(key) for key in expected} == expected


def test_classify_board_invalid_input():

    assert classify_board("") == classify_board(None) == {}
    with pytest.raises(ValueError):
        classify_board("4c6h8")


def test_resolver_9max_drops_only_leading_utg_fold():
    # Only a leading UTG fold can be dropped without changing the spot.
    from src.gtow.action_resolver import _pad_preflop_to_mtt_tree

    line = "F-R2-F-F-F-C-R5.5-F-F-C-F"
    padded, hero, positions = _pad_preflop_to_mtt_tree(line, 9, "BTN")
    assert padded == "R2-F-F-F-C-R5.5-F-F-C-F"
    assert hero == "BTN"
    assert len(positions) == 8
    _line, early_hero, _positions = _pad_preflop_to_mtt_tree(
        "F-R2-F-F-F-F-F-F-F", 9, "UTG+1")
    assert early_hero == "UTG"
    with pytest.raises(ValueError):
        _pad_preflop_to_mtt_tree("R2-F-F-F-F-F-F-F-F", 9, "UTG")


@pytest.fixture
def h2665():
    return _hand("BTN", 30, "F-F-R2.2-F-C",
                 _street("4c6h8h", ("BB", "R2.7", 2.7), ("BTN", "C")),
                 _street("4h", ("BB", "R5.4", 5.4), ("BTN", "F")), players=5)


@pytest.mark.integration
@pytest.mark.gtow
@pytest.mark.parametrize("hand,expected", [
    pytest.param(None, dict(preflop_actions="F-F-F-F-F-R2.1-F-C", flop_actions="R1.9-C",
                            turn_actions="R5.2", river_actions="", hero_pos="BTN",
                            villain_pos="BB", opener_pos="BTN", history_spot=11,
                            depth=30.125, gametype="MTTGeneral"), id="H2665"),
    # Dead money from CO's cold-call changes the flop bucket. SB's turn bet is a shove.
    pytest.param(_hand("LJ", 62.1, "F-R2-C-F-C-F-R12-F-F-C-F",
                       _street("6h3cQc", ("SB", "R10.6", 10.6), ("LJ", "C")),
                       _street("8h", ("SB", "R40.6", 40.6), ("LJ", "F"))),
                 dict(preflop_actions="F-R2.3-C-F-F-F-R10.3-F-F-C", flop_actions="R6.2-C",
                      turn_actions="RAI", history_spot=13, depth=60.125, hero_pos="LJ",
                      villain_pos="SB"), id="H3480"),
])
def test_turn_resolution_stops_before_hero_fold(h2665, hand, expected):
    node = resolver.resolve_actions_for_deviation(hand or h2665, street="turn", action_index=0)
    assert expected.items() <= node.items()


@pytest.mark.integration
@pytest.mark.gtow
def test_resolve_3bet_pot_preflop():
    hand = _hand("CO", 40, "F-F-R2.3-R6.5-F-F-C",
                 _street("2c7dJh", ("CO", "X"), ("BTN", "X")), players=6)
    result = resolver.resolve_actions_for_deviation(hand, street="flop", action_index=0)
    pf = result["preflop_actions"].split("-")
    assert pf[:4] == ["F"] * 4 and pf[6:] == ["F", "F", "C"]
    assert pf[4].startswith("R") and pf[5].startswith("R")
    assert dict(hero_pos="CO", villain_pos="BTN", opener_pos="CO").items() <= result.items()


def test_resolve_second_preflop_decision_stops_after_threebet(monkeypatch):
    hand = _hand("HJ", 25, "F-F-F-R2.1-F-F-RAI-F-F")
    monkeypatch.setattr(resolver, "_resolve_preflop_codes", lambda _g, _d, actions, _n: actions)
    result = resolver.resolve_actions_for_deviation(hand, street="preflop", action_index=1)
    assert result["preflop_actions"] == "F-F-F-R2.1-F-F-RAI-F"
    assert result["history_spot"] == 8
    assert result["villain_pos"] == "SB"


def test_resolve_cash_game_depth_has_no_125():
    hand = _hand("BTN", 100, "F-F-F-R2.5-F-C", players=6, game="Cash6m100")
    assert resolver.resolve_actions_for_deviation(hand, street="preflop", action_index=0)["depth"] == 100


@pytest.mark.integration
@pytest.mark.gtow
def test_build_last_node_url_h3490_no_double_pad():
    """H3490 had double padding and an undersized BB three-bet snapped to Call."""
    from src.solver.analyze_hand import analyze_hand_full
    from src.gtow.solution_url import build_last_node_url

    parsed = _hand("CO", 29, "F-F-R2-F-F-R5-C",
                   _street("5dKc3h", ("BB", "R5.8", 5.8), ("CO", "C")),
                   _street("2c", ("BB", "R18.3", 18.3), ("CO", "F")), players=6)
    parsed.update(hero_hand="Ac3c", player_stacks=[14.9, 30.6, 42.6, 14.5, 39.5, 29.1])
    ctx = analyze_hand_full(parsed)
    # analyze padded to the 8-max tree → must preserve the raw line for the resolver
    assert ctx.get("deeplink_raw_preflop") == "F-F-R2-F-F-R5-C"
    assert ctx.get("deeplink_raw_players") == 6

    url = build_last_node_url(ctx)
    assert url is not None, "H3490 turn node must build a URL"
    qs = parse_qs(urlparse(url).query)
    assert qs["preflop_actions"] == ["F-F-F-F-R2.1-F-F-R8.2-C"], (
        "preflop padded once, BB 3bet kept as a raise"
    )
    assert qs["flop_actions"] == ["R8.95-C"], "flop bet snaps by pot ratio"
    assert qs["turn_actions"] == ["RAI"], "turn shove is all-in"
    assert qs["board"] == ["Kc5d3h2c"], "canonical board through the turn"
    assert qs["depth"] == ["30.125"]
    assert qs["history_spot"] == ["12"]


@pytest.mark.parametrize("hero,line,expected", [
    ("LJ", "F-R2-C-F-C-F-R12-F-F-C-F", "F-R2-C-F-F-F-R12-F-F-C"),  # H3480
    ("BTN", "F-F-F-F-F-R2.3-F-C", "F-F-F-F-F-R2.3-F-C"),  # caller saw flop
    ("CO", "R2.3-F-F-F-R7-F-F-F-F", "R2.3-F-F-F-R7-F-F-F-F"),  # opener folded
])
def test_collapse_only_coldcall_folders(hero, line, expected):
    assert resolver._collapse_coldcall_folders(line, resolver.POSITION_ORDERS[8], hero) == expected


@pytest.mark.integration
@pytest.mark.gtow
def test_build_custom_spot_url_h2665(h2665):
    query = _query(h2665)
    expected = dict(fh_start_spot="custom_spot", gmfs_solution_tab="ai_sols",
                    preflop_actions="F-F-F-F-F-R2.1-F-C", flop_actions="R1.9-C",
                    turn_actions="R5.2", history_spot="11", fh_hero="BTN", fh_opponent="BB",
                    fh_actions="SRP", depth="30.125", depth_list="30.125", gametype="MTTGeneral",
                    gmff_variant="with_limps", fh_trainer_mode="stop_end_of_street",
                    dialogs="trainer-advanced-filter-dialog_namespace-tra/alpha_tmpNamespace-tmp/primary")
    for key, value in expected.items():
        assert query[key] == [value]
    flags = dict(flop_paired="not_paired", flop_suits="flush_draw", flop_connectedness="disconnected",
                 turn_paired="paired", turn_suit="flush")
    river = {"river_paired", "river_suit"}
    assert not (query.keys() & (flags.keys() | river))
    texture = _query(h2665, texture=True)
    for key, value in flags.items():
        assert texture[key] == [value]
    assert not (texture.keys() & river)


def test_build_custom_spot_url_preserves_icm_solver_context(monkeypatch):
    stacks = "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"
    game = "MTTGeneral_ICM8m1000PTPCT25"
    monkeypatch.setattr(resolver, "resolve_actions_for_deviation", lambda *args, **kwargs: dict(
        preflop_actions="F-F-F-R2-F-R12-F-F", flop_actions="", turn_actions="", river_actions="",
        history_spot=8, depth="25.125", gametype=game, stacks=stacks, hero_pos="HJ", villain_pos="BTN"))
    qs = _query({"hero_position": "HJ", "streets": []}, "preflop", index=1, pot="3bet")
    assert qs["gametype"] == [game] and qs["stacks"] == [stacks]
    assert qs["depth"] == qs["depth_list"] == ["25.125"]


@pytest.mark.integration
@pytest.mark.gtow
@pytest.mark.parametrize("hand,depth,line", [
    (_hand("BB", 30, "F-F-R2-F-F-F-F-C",
           _street("6c4c3d", ("BB", "X"), ("LJ", "R4", 4), ("BB", "R9", 9), ("LJ", "C")),
           _street("Ad", ("BB", "X"), ("LJ", "R10", 10), ("BB", "C"))), "30.125", "X-R4.75-R9.75-C"),
    (_hand("BB", 17, "F-F-R2-F-F-F-F-C",
           _street("8s3s2d", ("BB", "X"), ("LJ", "R", 1.5), ("BB", "R", 5), ("LJ", "C")),
           _street("8d", ("BB", "AI", 10), ("LJ", "F"))), "17.125", "X-R1.8-R4.8-C"),
])
def test_custom_turn_first_act_keeps_source_depth_and_sizing(hand, depth, line):
    query = _query(hand)
    assert query["history_spot"] == ["12"]
    assert query["depth"] == [depth] and query["flop_actions"] == [line]
    assert "turn_actions" not in query
    assert query["fh_trainer_mode"] == ["stop_end_of_street"]


@pytest.mark.integration
@pytest.mark.gtow
def test_custom_spot_resolves_legacy_sized_bet_token():
    hand = _hand("CO", 17, "F-F-F-F-R2-F-F-C",
                 _street("Ah9h5d", ("BB", "X"), ("CO", "B", 1.5), ("BB", "C")),
                 _street("6s", ("BB", "X"), ("CO", "X")),
                 _street("3c", ("BB", "X"), ("CO", "X")))
    query = _query(hand, "river")
    assert query["flop_actions"][0].startswith("X-R") and "B" not in query["flop_actions"][0]
    assert query["turn_actions"] == ["X-X"] and query["river_actions"] == ["X"]
    assert query["fh_trainer_mode"] == ["stop_end_of_street"]


def test_multiway_projection_matches_every_raise_by_real_pot_percentage(monkeypatch):
    """Both the opening bet and subsequent raise use real-pot percentages.

    With a 7bb real pot: 4bb is 57%; after that bet, raising total-to 9bb is
    a 5bb increment into the 15bb pot-after-call, i.e. 33%.
    """

    seen = []

    def fake_resolve(**kwargs):
        seen.append((kwargs["target_size"], kwargs["actual_pot"],
                     kwargs["target_pct"]))
        return f"R{kwargs['target_size']:g}"

    monkeypatch.setattr(resolver, "_resolve_one_raise", fake_resolve)
    line, final_pot = resolver._resolve_street_codes(
        gametype="MTTGeneral", depth=30.125,
        preflop_actions="F-F-R2-F-F-F-F-C",
        board_so_far="6c4c3d", street_key="flop",
        raw_actions=[
            {"position": "BB", "action": "X"},
            {"position": "LJ", "action": "R", "size": 4},
            {"position": "BB", "action": "R", "size": 9},
            {"position": "LJ", "action": "C"},
        ],
        stop_after_n=4, prior_streets={}, actual_pot=7.0,
    )

    assert line == "X-R4-R9-C"
    assert abs(seen[0][2] - 4 / 7) < 1e-9
    assert abs(seen[1][2] - 5 / 15) < 1e-9
    assert final_pot == 25.0


def test_live_hand_24_resolver_converts_sized_river_allin_to_solver_code(monkeypatch):
    """A live ``AI12.5`` token must never leak into a GTOW solutions URL."""

    seen = []

    def fake_resolve(**kwargs):
        seen.append((kwargs["target_size"], kwargs["force_allin"]))
        return "RAI"

    monkeypatch.setattr(resolver, "_resolve_one_raise", fake_resolve)
    line, final_pot = resolver._resolve_street_codes(
        gametype="MTTGeneral", depth=20.125,
        preflop_actions="F-F-F-R2-F-F-F-C",
        board_so_far="Ac3c8h5hTc", street_key="river",
        raw_actions=[
            {"position": "BB", "action": "X"},
            {"position": "HJ", "action": "AI12.5", "size": 12.5},
            {"position": "BB", "action": "F"},
        ],
        stop_after_n=2,
        prior_streets={"flop": "X-R1.4-C", "turn": "X-R4.15-C"},
        actual_pot=15.875,
    )

    assert line == "X-RAI"
    assert seen == [(12.5, True)]
    assert final_pot == 28.375


def test_custom_spot_resolver_uses_explicit_pot_fraction_without_bb_pot(monkeypatch):
    """A persisted ``pot_fraction`` is enough to resolve a custom solver line
    even when no absolute size/pot can be reconstructed."""

    seen = []

    def fake_resolve(**kwargs):
        seen.append(dict(kwargs))
        return "R3.2"

    monkeypatch.setattr(resolver, "_resolve_one_raise", fake_resolve)
    line, final_pot = resolver._resolve_street_codes(
        gametype="MTTGeneral", depth=30.125,
        preflop_actions="F-F-F-F-F-R2-F-C",
        board_so_far="Kc7d2h", street_key="flop",
        raw_actions=[
            {"position": "BB", "action": "X"},
            {"position": "BTN", "action": "R",
             "pot_fraction": 0.25},
            {"position": "BB", "action": "F"},
        ],
        stop_after_n=3, prior_streets={}, actual_pot=0.0,
    )

    assert line == "X-R3.2-F"
    assert seen[0]["target_size"] == 0.0
    assert seen[0]["target_pct"] == 0.25
    assert seen[0]["target_pct_explicit"]
    assert final_pot == 0.0


@pytest.mark.parametrize("raises,expected", [(["R10"], "R10"), (["R8", "R10"], "R")])
def test_bare_preflop_raise_requires_unique_size(monkeypatch, raises, expected):
    def choices(**kwargs):
        codes = ["R2"] if kwargs["preflop_actions"] == "F-F-F-F" else ["C", *raises, "RAI"]
        actions = [dict(action=dict(code=code, betsize="100" if code == "RAI" else code[1:] or "2", allin=code == "RAI"))
                   for code in codes]
        return {"next_actions": {"available_actions": actions}}

    monkeypatch.setattr(resolver, "get_next_actions", choices)
    line = resolver._resolve_preflop_codes("MTTGeneral", 100.125, "F-F-F-F-R2-C-R", 0)
    assert line == f"F-F-F-F-R2-C-{expected}"


@pytest.mark.parametrize("hand,pot", [
    (_hand("BTN", 30, "F-F-R2.5-C-F-C", _street(
        "2c7dJh", ("BB", "X"), ("CO", "R1.8", 1.8), ("BTN", "C"), ("BB", "C")), players=6), "SRP"),
    (_hand("BTN", 30, "F-F-R2.2-F-C", players=5), "straddled"),
])
def test_custom_spot_refuses_multiway_and_unknown_pots(hand, pot):
    with pytest.raises(CustomSpotBuildError):
        _query(hand, "flop", pot=pot)


def test_build_custom_spot_url_rejects_generic_action_tokens(monkeypatch):
    """Queue 26. A generic B token silently clears the Trainer history."""

    monkeypatch.setattr(resolver, "resolve_actions_for_deviation", lambda *_args: {
        "villain_pos": "BB", "hero_pos": "BTN", "depth": 25,
        "gametype": "MTTGeneral", "preflop_actions": "F-F-R2.3-F-C",
        "flop_actions": "X-B-C", "turn_actions": "", "river_actions": "",
        "history_spot": 8,
    })
    with pytest.raises(CustomSpotBuildError, match="unsupported Trainer action token 'B'"):
        build_custom_spot_url({"streets": []}, "flop", 0, "SRP")


def test_identify_villain_with_unplayed_river_street():
    hand = _hand("CO", 30, "F-F-F-F-R2.1-F-F-C",
                 _street("7h9sJs", ("BB", "X"), ("CO", "X")),
                 _street("Ah", ("BB", "X"), ("CO", "R4.2")), _street("Th"))
    assert resolver._identify_villain(hand, hero_pos_8max="CO",
                                      preflop_codes=hand["preflop_actions"], street="turn") == "BB"
