"""Resolve displayed actions into supported solver nodes and custom drills."""

from urllib.parse import parse_qs, urlparse

import pytest

from src.gtow import action_resolver as resolver
from src.training.custom_url import CustomSpotBuildError, build_custom_spot_url
from tests.regression.solver_hands import hand as _hand
from tests.regression.solver_hands import options
from tests.regression.solver_hands import street as _street


def _query(hand, street="turn", *, index=0, pot="SRP"):
    url = build_custom_spot_url(hand, street, index, pot)
    return parse_qs(urlparse(url).query, keep_blank_values=True)


def _solver_menu(monkeypatch, tree, key="preflop_actions"):
    def next_actions(**params):
        return {"next_actions": {"available_actions": tree[params[key]]}}

    monkeypatch.setattr(resolver, "get_next_actions", next_actions)


def test_resolver_9max_drops_only_leading_utg_fold():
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


@pytest.mark.integration
@pytest.mark.gtow
def test_h3480_folded_cold_caller_still_funds_flop_and_turn_stops_before_hero_fold():
    hand = _hand("LJ", 62.1, "F-R2-C-F-C-F-R12-F-F-C-F",
                 _street("6h3cQc", ("SB", "R10.6", 10.6), ("LJ", "C")),
                 _street("8h", ("SB", "R40.6", 40.6), ("LJ", "F")))
    result = resolver.resolve_actions_for_deviation(hand, street="turn", action_index=0)
    assert dict(preflop_actions="F-R2.3-C-F-F-F-R10.3-F-F-C", flop_actions="R6.2-C",
                turn_actions="RAI", history_spot=13, depth=60.125, hero_pos="LJ",
                villain_pos="SB", river_actions="").items() <= result.items()


def test_resolve_3bet_pot_preflop(monkeypatch):
    hand = _hand("CO", 40, "F-F-R2.3-R6.5-F-F-C",
                 _street("2c7dJh", ("CO", "X"), ("BTN", "X")), players=6)
    tree = {"F-F-F-F": options(("R2.1", 2.1, None)),
            "F-F-F-F-R2.1": options(("C", 2.1, None), ("R7", 7, None))}
    _solver_menu(monkeypatch, tree)
    result = resolver.resolve_actions_for_deviation(hand, street="flop", action_index=0)
    assert result["preflop_actions"] == "F-F-F-F-R2.1-R7-F-F-C"
    assert dict(hero_pos="CO", villain_pos="BTN", opener_pos="CO").items() <= result.items()


def test_resolve_second_preflop_decision_stops_after_threebet(monkeypatch):
    hand = _hand("HJ", 25, "F-F-F-R2.1-F-F-RAI-F-F")
    _solver_menu(monkeypatch, {"F-F-F": options(("R2.1", 2.1, None))})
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
    from src.gtow.solution_url import build_last_node_url
    from tests.regression.solver_hands import analyze

    ctx = analyze("CO", "Ac3c", 29, "F-F-R2-F-F-R5-C",
                  _street("5dKc3h", ("BB", "R5.8", 5.8), ("CO", "C")),
                  _street("2c", ("BB", "R18.3", 18.3), ("CO", "F")), players=6,
                  player_stacks=[14.9, 30.6, 42.6, 14.5, 39.5, 29.1])
    assert (ctx["deeplink_raw_preflop"], ctx["deeplink_raw_players"]) == ("F-F-R2-F-F-R5-C", 6)
    query = parse_qs(urlparse(build_last_node_url(ctx)).query)
    assert dict(preflop_actions=["F-F-F-F-R2.1-F-F-R8.2-C"], flop_actions=["R8.95-C"],
                turn_actions=["RAI"], board=["Kc5d3h2c"], depth=["30.125"],
                history_spot=["12"]).items() <= query.items()


@pytest.mark.parametrize("hero,line,expected", [
    ("LJ", "F-R2-C-F-C-F-R12-F-F-C-F", "F-R2-C-F-F-F-R12-F-F-C"),  # H3480
    ("BTN", "F-F-F-F-F-R2.3-F-C", "F-F-F-F-F-R2.3-F-C"),  # caller saw flop
    ("CO", "R2.3-F-F-F-R7-F-F-F-F", "R2.3-F-F-F-R7-F-F-F-F"),  # opener folded
])
def test_collapse_only_coldcall_folders(hero, line, expected):
    from src.hands.preflop import collapse_callers

    assert collapse_callers(line, resolver.POSITION_ORDERS[8], hero) == expected


@pytest.mark.integration
@pytest.mark.gtow
def test_build_custom_spot_url_h2665():
    query = _query(_hand("BTN", 30, "F-F-R2.2-F-C",
                         _street("4c6h8h", ("BB", "R2.7", 2.7), ("BTN", "C")),
                         _street("4h", ("BB", "R5.4", 5.4), ("BTN", "F")), players=5))
    expected = dict(fh_start_spot="custom_spot", gmfs_solution_tab="ai_sols",
                    preflop_actions="F-F-F-F-F-R2.1-F-C", flop_actions="R1.9-C",
                    turn_actions="R5.2", history_spot="11", fh_hero="BTN", fh_opponent="BB",
                    fh_actions="SRP", depth="30.125", depth_list="30.125", gametype="MTTGeneral",
                    gmff_variant="with_limps", fh_trainer_mode="stop_end_of_street",
                    dialogs="trainer-advanced-filter-dialog_namespace-tra/alpha_tmpNamespace-tmp/primary")
    for key, value in expected.items():
        assert query[key] == [value]
    assert query.keys().isdisjoint({"river_actions", "flop_paired", "flop_suits", "flop_connectedness",
                                    "turn_paired", "turn_suit", "river_paired", "river_suit"})


@pytest.mark.integration
def test_build_custom_spot_url_preserves_icm_solver_context(monkeypatch):
    stacks = "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"
    game = "MTTGeneral_ICM8m1000PTPCT25"
    _solver_menu(monkeypatch, {"F-F-F": options(("R2", 2, None)),
                               "F-F-F-R2-F": options(("R12", 12, None))})
    hand = _hand("HJ", 25, "F-F-F-R2-F-R12-F-F-C", game=game, stacks=stacks)
    hand["depth"] = "25.125"
    qs = _query(hand, "preflop", index=1, pot="3bet")
    assert qs["preflop_actions"] == ["F-F-F-R2-F-R12-F-F"]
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
def test_custom_spot_resolves_legacy_sized_bet_token(monkeypatch):
    _solver_menu(monkeypatch, {"": options(("R2", 2, None)), "Ah9h5d": options(("R1.5", 1.5, .27))}, "board")
    hand = _hand("CO", 17, "F-F-F-F-R2-F-F-C",
                 _street("Ah9h5d", ("BB", "X"), ("CO", "B", 1.5), ("BB", "C")),
                 _street("6s", ("BB", "X"), ("CO", "X")),
                 _street("3c", ("BB", "X"), ("CO", "X")))
    query = _query(hand, "river")
    assert query["flop_actions"] == ["X-R1.5-C"]
    assert query["turn_actions"] == ["X-X"] and query["river_actions"] == ["X"]
    assert query["fh_trainer_mode"] == ["stop_end_of_street"]


@pytest.mark.parametrize("pot,actions,tree,expected,final", [
    # Bet 4/7, then raise (9-4)/(7+4+4). Absolute BB matching picks R4 and R9.
    pytest.param(7., _street("6c4c3d", ("BB", "X"), ("LJ", "R", 4), ("BB", "R", 9), ("LJ", "C")),
                 {"X": options(("R4", 4, 2/7), ("R8", 8, 4/7)),
                  "X-R8": options(("R9", 9, 1/30), ("R18", 18, 1/3), ("R26", 26, .6))},
                 "X-R8-R18-C", 25., id="multiway"),
    pytest.param(15.875, _street("Tc", ("BB", "X"), ("HJ", "AI12.5", 12.5), ("BB", "F")),
                 {"X": options(("R12.5", 12.5, .8), ("RAI", 20, 1.26))},
                 "X-RAI", 28.375, id="live-24-shove"),
    pytest.param(0., {"board": "Kc7d2h", "actions": [dict(position="BB", action="X"),
                                  dict(position="BTN", action="R", pot_fraction=.25),
                                  dict(position="BB", action="F")]},
                 {"X": options(("R1", 1, .08), ("R3.2", 3.2, .25))},
                 "X-R3.2-F", 0., id="unknown-pot"),
])
def test_resolver_raise_targets(monkeypatch, pot, actions, tree, expected, final):
    key = "river" if "card" in actions else "flop"
    _solver_menu(monkeypatch, tree, f"{key}_actions")
    assert resolver._resolve_street_codes(
        gametype="MTTGeneral", depth=30.125, preflop_actions="F-F-R2-F-F-F-F-C",
        board_so_far=actions.get("board", "Ac3c8h5hTc"), street_key=key,
        raw_actions=actions["actions"], stop_after_n=2 if key == "river" else len(actions["actions"]),
        prior_streets={}, actual_pot=pot,
    ) == (expected, final)


@pytest.mark.integration
def test_custom_spot_refuses_multiway_after_resolving_actions(monkeypatch):
    _solver_menu(monkeypatch, {"": options(("R2.5", 2.5, None)), "2c7dJh": options(("R1.8", 1.8, .2))}, "board")
    case = _hand("BTN", 30, "F-F-R2.5-C-F-C", _street(
        "2c7dJh", ("BB", "X"), ("CO", "R1.8", 1.8), ("BTN", "C"), ("BB", "C")), players=6)
    with pytest.raises(CustomSpotBuildError, match="HU villain"):
        _query(case, "flop")


def test_unknown_pot_has_no_trainer_mapping():
    with pytest.raises(CustomSpotBuildError, match="fh_actions"):
        _query({}, "flop", pot="straddled")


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


def test_unavailable_solver_cannot_produce_a_trainer_link(monkeypatch):
    from unittest.mock import Mock

    monkeypatch.setattr(resolver, "resolve_actions_for_deviation", Mock(side_effect=TimeoutError()))
    with pytest.raises(CustomSpotBuildError) as error:
        _query({}, "flop")
    assert isinstance(error.value.__cause__, TimeoutError)


def test_sized_shove_without_allin_option_reuses_node(monkeypatch):
    from unittest.mock import Mock

    lookup = Mock(return_value={"next_actions": {"available_actions": options(("R7", 7, None))}})
    monkeypatch.setattr(resolver, "get_next_actions", lookup)
    assert resolver._resolve_preflop_codes("MTTGeneral", 20.125, "F-AI8") == "F-R7"
    assert lookup.call_count == 1
