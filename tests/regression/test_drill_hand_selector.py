"""Dynamic preflop Trainer hand-range regression tests."""

import pytest
from urllib.parse import parse_qs, urlparse
from types import SimpleNamespace
from unittest.mock import Mock

from src.gtow import action_resolver, api, credentials
from src.training.drill_hand_selector import select_preflop_hand_groups
from src.training.queue_solver import queue_drill_url_for_decisions


def _solution(continues: dict[str, float], *, reachable=None, hero_position="BB"):
    from src.solver.strategy import HANDS_169

    reachable = set(reachable or HANDS_169)
    fold_strategy = []
    call_strategy = []
    fold_evs = []
    call_evs = []
    for hand in HANDS_169:
        frequency = float(continues.get(hand, 0.0))
        fold_strategy.append(1.0 - frequency)
        call_strategy.append(frequency)
        # Boundary hands have a small continue regret; remote trash has a
        # large one.  This also makes the expected selection deterministic.
        fold_evs.append(0.0)
        call_evs.append(-0.02 if hand in {"JJ", "TT", "AQs", "AKo"} else -5.0)
    return {
        "players_info": [{
            "player": {"position": hero_position},
            "range": [1.0 if hand in reachable else 0.0 for hand in HANDS_169],
        }],
        "action_solutions": [
            {"action": {"code": "F"}, "strategy": fold_strategy, "evs": fold_evs},
            {"action": {"code": "C"}, "strategy": call_strategy, "evs": call_evs},
        ],
    }


def test_narrow_continue_range_keeps_all_continues_and_adds_boundary_halo():

    continues = {"AA": 1.0, "KK": 1.0, "QQ": 1.0, "AKs": 1.0}
    selected = select_preflop_hand_groups(
        [(_solution(continues), "BB")], required_hands=["72o"])

    assert set(continues).issubset(selected)
    assert {"JJ", "TT", "AQs", "AKo"}.intersection(selected)
    assert "72o" in selected  # the user's actual mistake is always replayable
    assert 4 < len(selected) < 169


def test_multiple_source_nodes_use_union_without_dropping_any_continue_hand():

    first = _solution({"AA": 1.0, "KK": 1.0, "AKs": 0.5})
    second = _solution({"AA": 1.0, "QQ": 1.0, "AQs": 0.5})
    selected = select_preflop_hand_groups([(first, "BB"), (second, "BB")])

    assert {"AA", "KK", "QQ", "AKs", "AQs"}.issubset(selected)
    assert len(selected) < 169


def test_broad_continue_range_still_adds_pure_fold_boundary_hands():
    from src.solver.strategy import HANDS_169

    continues = {hand: 1.0 for hand in HANDS_169[:120]}
    selected = select_preflop_hand_groups([(_solution(continues), "BB")])

    assert set(continues).issubset(selected)
    assert len(selected) > len(continues)


def test_invalid_or_actionless_solution_fails_open_to_full_range():

    assert select_preflop_hand_groups([({}, "BB")]) is None
    assert select_preflop_hand_groups([(_solution({}), "BB")]) is None


def test_selected_groups_survive_global_url_default_upgrade():
    from src.training.trainer_url import (ALL_TRAINER_GROUPS, apply_trainer_defaults,
                                  build_drill_url, with_trainer_hand_groups)

    url = with_trainer_hand_groups(build_drill_url(
        "vsRaiseCall", "preflop", 20, ["BB"],
        opponent_positions=["UTG", "UTG+1"], depths=[10, 15, 20],
    ), ["AA", "KK", "QQ", "AKs", "JJ"])
    upgraded = apply_trainer_defaults(url)
    params = parse_qs(urlparse(upgraded).query)

    assert params["fh_groups"] == ["AA,KK,QQ,AKs,JJ"]
    default_groups = parse_qs(urlparse(build_drill_url(
        "vsRaiseCall", "preflop", 20, ["BB"])).query)["fh_groups"][0]
    assert set(default_groups.split(",")) == set(ALL_TRAINER_GROUPS.split(","))


@pytest.mark.integration
@pytest.mark.parametrize("existing", [False, True])
def test_queue_persists_range_from_all_sources(monkeypatch, existing):
    import asyncio
    from unittest.mock import AsyncMock
    from src.training import queue_feed as qf

    def source(hand):
        return dict(hand_id=hand, street="preflop", decision_idx=0, ev_loss_bb=1.0)

    conn = AsyncMock()
    conn.fetch.side_effect = lambda sql, ids: [
        dict(gtow_hand_id=h, street="preflop", decision_idx=0,
             spot_leaf="BB_RFI", spot_category="RFI", eff_stack="short") for h in ids]
    conn.fetchrow.return_value = (dict(id=7, source_hands=[source("old")], n_sources=1)
                                  if existing else None)
    rebuild = Mock(return_value="https://trainer/?fh_groups=AA%2CKK")
    monkeypatch.setattr("src.training.queue_solver.queue_drill_url_for_decisions", rebuild)
    result = asyncio.run(qf.enqueue_one(conn, dict(
        spot_leaf="BB_RFI", spot_category="RFI", depth_scope="short",
        source_hands=[source("new")], total_ev_loss_bb=1.0,
    )))
    assert result == ("merged" if existing else "inserted")
    decisions, depths = rebuild.call_args.args
    assert [d["gtow_hand_id"] for d in decisions] == (["old", "new"] if existing else ["new"])
    assert depths == [10, 12, 14, 17, 20, 25]
    assert conn.execute.await_args.args[5 if existing else 4] == rebuild.return_value


@pytest.mark.integration
@pytest.mark.parametrize("failure", [None, "credentials", "solver"])
def test_queue_range_keeps_source_mistake_and_clears_user_token(monkeypatch, failure):
    events = []
    auth = Mock(return_value=SimpleNamespace(access_token="access", client_id="client"))
    loader = Mock(return_value=_solution(dict.fromkeys(["AA", "KK", "QQ", "AKs"], 1.0),
                                         hero_position="BTN"))
    if failure:
        (auth if failure == "credentials" else loader).side_effect = RuntimeError(failure)
    monkeypatch.setattr(credentials, "get_user_credentials", auth)
    monkeypatch.setattr(api, "set_user_token", lambda *args: events.append(args))
    monkeypatch.setattr(api, "clear_user_token", lambda: events.append("clear"))
    decision = dict(street="preflop", spot_category="RFI", position="BTN", hero_hand="72o")
    url = queue_drill_url_for_decisions([decision], depths=[10, 12, 14, 17, 20, 25],
                                       solution_loader=loader, solver_user_id=7,
                                       solver_refresh_token="refresh")
    assert events == ([] if failure == "credentials" else [("access", "client", 7), "clear"])
    if failure:
        assert url is None
        if failure == "credentials":
            loader.assert_not_called()
        else:
            loader.assert_called_once()
        return
    assert {call.kwargs["depth"] for call in loader.call_args_list} == {10.125, 12.125, 14.125, 17.125, 20.125, 25.125}
    assert all(call.kwargs["gametype"] == "MTTMRonlyGeneral" for call in loader.call_args_list)
    groups = parse_qs(urlparse(url).query)["fh_groups"][0].split(",")
    assert {"AA", "KK", "QQ", "AKs", "72o"}.issubset(groups)
    assert len(groups) < 169


@pytest.fixture
def resolved(monkeypatch):
    node = dict(gametype="MTTGeneral", depth=14.125, stacks="", history_spot=7,
                preflop_actions="F-R2-F-F-C-F-F", flop_actions="", turn_actions="", river_actions="",
                hero_pos="BB", villain_pos="CO", opener_pos="UTG+1")
    monkeypatch.setattr(action_resolver, "resolve_actions_for_deviation", Mock(return_value=node))
    return node


def test_exact_raise_call_drill_pins_opener_and_band(resolved):
    from src.training.custom_url import build_custom_spot_url

    url = build_custom_spot_url({"streets": [{"board": "4c6h8"}]}, "preflop", 0, "SRP", opponent_role="opener",
                                depths=[10, 12, 14, 17, 20])
    params = parse_qs(urlparse(url).query)
    assert params["fh_opponent"] == ["UTG+1"]
    assert params["preflop_actions"] == ["F-R2-F-F-C-F-F"]
    assert params["depth"] == ["14.125"]
    assert params["depth_list"] == ["10.125,12.125,14.125,17.125,20.125"]


@pytest.mark.integration
@pytest.mark.parametrize("icm", [False, True])
def test_custom_preflop_url_only_includes_verified_depths(resolved, icm):
    if icm:
        resolved.update(gametype="MTTGeneral_ICM8m1000PTPCT25", depth="25.125",
                        stacks="25.125-30.125", preflop_actions="R2-F-R5", hero_pos="HJ")
    available = {"25.125": "AA"} if icm else {
        10.125: "AA", 14.125: "KK", 17.125: "QQ", 20.125: "AKs",
    }
    calls = []

    def solution(**params):
        depth = params["depth"]
        calls.append(depth)
        if depth in available:
            return _solution({available[depth]: 1.0}, hero_position=resolved["hero_pos"])

    decision = dict(street="preflop", spot_category="vs3bet" if icm else "vsCold3bet",
                    pot_type="3bet", gametype=resolved["gametype"], hero_hand="72o")
    url = queue_drill_url_for_decisions(
        [decision], depths=[10, 12, 14, 17, 20], hand_loader=Mock(return_value={}),
        solution_loader=solution)
    assert calls == (["25.125"] if icm else [10.125, 12.125, 14.125, 17.125, 20.125])
    assert action_resolver.resolve_actions_for_deviation.call_count == 1
    params = parse_qs(urlparse(url).query)
    assert params["depth_list"] == [",".join(map(str, available))]
    assert {*available.values(), "72o"}.issubset(params["fh_groups"][0].split(","))


@pytest.mark.integration
def test_postflop_custom_drill_keeps_full_starting_hand_range(resolved):
    from src.training.trainer_url import ALL_TRAINER_GROUPS

    url = queue_drill_url_for_decisions(
        [dict(street="turn", spot_category="turn", pot_type="SRP")], hand_loader=Mock(return_value={}))
    params = parse_qs(urlparse(url).query)
    assert set(params["fh_groups"][0].split(",")) == set(ALL_TRAINER_GROUPS.split(","))
