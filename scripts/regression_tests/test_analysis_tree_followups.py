"""Follow-up solver queries retain the selected tournament solution family."""

import pytest
import logging

from gemini_session import GeminiSessionManager


def _manager(context=None):
    manager = GeminiSessionManager.__new__(GeminiSessionManager)
    manager.hand_contexts = {} if context is None else {1: context}
    manager._logger = logging.getLogger(__name__)
    return manager


def _context(game, depth, preflop="F-F-F-F-F-R2-F-C"):
    return {
        "gametype": game, "depth": depth, "stacks": "",
        "preflop_actions": preflop, "hero_spots": [], "solutions": [],
        "street_states": {}, "final_actions": {},
    }


pytestmark = pytest.mark.integration


def test_standalone_followup_uses_no_limp_tree_and_sb_exception():
    manager = _manager()
    btn = manager._build_standalone_context({
        "effective_bb": 20, "preflop_actions_override": "F-F-F-F-F",
    })
    sb = manager._build_standalone_context({
        "effective_bb": 20, "preflop_actions_override": "F-F-F-F-F-F",
    })
    deep = manager._build_standalone_context({
        "effective_bb": 30, "preflop_actions_override": "F-F-F-F-F",
    })
    assert btn["gametype"] == "MTTMRonlyGeneral"
    assert sb["gametype"] == "MTTGeneral"
    assert deep["gametype"] == "MTTGeneral"


def test_next_actions_depth_override_switches_solution_family(monkeypatch):
    import gto_api

    captured = []

    def fake_next_actions(**params):
        captured.append(params)
        return {"next_actions": {"available_actions": [{"action": {"code": "F"}}]}}

    monkeypatch.setattr(gto_api, "get_next_actions", fake_next_actions)
    manager = _manager(_context("MTTMRonlyGeneral", 20.125))
    manager._execute_query_next_actions(1, {"street": "preflop", "effective_bb": 30})
    assert captured[-1]["gametype"] == "MTTGeneral"
    manager.hand_contexts[1] = _context("MTTGeneral", 30.125)
    manager._execute_query_next_actions(1, {"street": "preflop", "effective_bb": 20})
    assert captured[-1]["gametype"] == "MTTMRonlyGeneral"


def test_next_actions_selects_tree_before_action_normalization(monkeypatch):
    import gto_api

    manager = _manager(_context("MTTGeneral", 30.125))
    seen = []
    manager._normalize_override_actions = lambda params, *_a, **_k: (
        seen.append(params["gametype"]) or params
    )
    monkeypatch.setattr(gto_api, "get_next_actions", lambda **_kw: {
        "next_actions": {"available_actions": []},
    })
    manager._execute_query_next_actions(1, {
        "street": "preflop", "effective_bb": 20,
        "preflop_actions_override": "F-F-F-F-F-R2-F-C",
    })
    assert seen == ["MTTMRonlyGeneral"]


def test_query_gto_depth_override_switches_solution_family(monkeypatch):
    import gto_api

    captured = []

    def fake_spot_solution(**params):
        captured.append(params)
        return None

    monkeypatch.setattr(gto_api, "get_spot_solution", fake_spot_solution)
    manager = _manager(_context("MTTGeneral", 30.125))
    manager._execute_query_gto(1, {
        "street": "preflop", "effective_bb": 20,
        "preflop_actions_override": "F-F-F-F-F",
    })
    assert captured[-1]["gametype"] == "MTTMRonlyGeneral"


def test_icm_followup_keeps_icm_solution_family(monkeypatch):
    import gto_api

    captured = []
    monkeypatch.setattr(gto_api, "get_next_actions", lambda **params: (
        captured.append(params) or {"next_actions": {"available_actions": []}}
    ))
    manager = _manager(_context("MTTGeneral_ICM8m1000PTFT", "20.125"))
    manager._execute_query_next_actions(1, {"street": "preflop", "effective_bb": 30})
    assert captured[-1]["gametype"] == "MTTGeneral_ICM8m1000PTFT"


def test_h4061_depth_followup_uses_sb_decision_before_placeholder_folds(monkeypatch):
    import gto_api

    captured = []
    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **params: captured.append(params))
    monkeypatch.setattr(gto_api, "get_next_actions", lambda **params: (
        captured.append(params) or {"next_actions": {"available_actions": []}}
    ))
    context = _context("MTTGeneral", 14.125, "F-F-F-F-F-F-F-F")
    context["hero_position"] = "SB"
    manager = _manager(context)
    args = {"street": "preflop", "effective_bb": 20}
    manager._execute_query_gto(1, args)
    manager._execute_query_next_actions(1, args)
    assert [(p["gametype"], p["preflop_actions"]) for p in captured] == [
        ("MTTGeneral", "F-F-F-F-F-F"),
        ("MTTGeneral", "F-F-F-F-F-F"),
    ]


def test_coach_standalone_blind_queries_use_solver_seats(monkeypatch):
    import gto_api

    calls = []
    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **p: calls.append(p))

    def next_actions(**params):
        calls.append(params)
        return {"next_actions": {"available_actions": [
            {"action": {"code": "R2", "betsize": 2}},
        ]}}

    monkeypatch.setattr(gto_api, "get_next_actions", next_actions)
    manager = _manager()
    for seat, line, expected, game in [
        ("SB", "", "F-F-F-F-F-F", "MTTGeneral"),
        ("SB", "F-F-F-F-F-F", "F-F-F-F-F-F", "MTTGeneral"),
        ("BB", "F-F-F-F-C", "F-F-F-F-F-F-C", "MTTGeneral"),
        ("BB", "F-F-F-R2-F", "F-F-F-F-F-R2-F", "MTTMRonlyGeneral"),
    ]:
        args = {"street": "preflop", "effective_bb": 14, "num_players": 6,
                "position": seat, "preflop_actions_override": line}
        for query in (manager._execute_query_gto, manager._execute_query_next_actions):
            query(1, args)
            assert calls[-1]["preflop_actions"] == expected
            assert {p["gametype"] for p in calls} == {game}
            calls.clear()
