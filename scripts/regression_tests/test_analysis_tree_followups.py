"""Follow-up solver queries retain the selected tournament solution family."""

from src import solver_queries

import pytest


def _context(game, depth, preflop="F-F-F-F-F-R2-F-C"):
    return {
        "gametype": game, "depth": depth, "stacks": "",
        "preflop_actions": preflop, "hero_spots": [], "solutions": [],
        "street_states": {}, "final_actions": {},
    }


pytestmark = pytest.mark.integration


def test_standalone_followup_uses_no_limp_tree_and_sb_exception():
    btn = solver_queries.build_standalone_context({
        "effective_bb": 20, "preflop_actions_override": "F-F-F-F-F",
    })
    sb = solver_queries.build_standalone_context({
        "effective_bb": 20, "preflop_actions_override": "F-F-F-F-F-F",
    })
    deep = solver_queries.build_standalone_context({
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
    context = _context("MTTMRonlyGeneral", 20.125)
    solver_queries.query_next_actions(context, {"street": "preflop", "effective_bb": 30})
    assert captured[-1]["gametype"] == "MTTGeneral"
    context = _context("MTTGeneral", 30.125)
    solver_queries.query_next_actions(context, {"street": "preflop", "effective_bb": 20})
    assert captured[-1]["gametype"] == "MTTMRonlyGeneral"


def test_next_actions_selects_tree_before_action_normalization(monkeypatch):
    import gto_api

    context = _context("MTTGeneral", 30.125)
    seen = []

    def next_actions(**params):
        seen.append((params["gametype"], params["preflop_actions"]))
        return {"next_actions": {"available_actions": []}}

    monkeypatch.setattr(gto_api, "get_next_actions", next_actions)
    solver_queries.query_next_actions(context, {
        "street": "preflop", "effective_bb": 20,
        "preflop_actions_override": "F-F-F-F-F-R2-F-C",
    })
    assert {game for game, _ in seen} == {"MTTMRonlyGeneral"}
    assert {line for _, line in seen} == {"F-F-F-F-F", "F-F-F-F-F-R2-F-C"}


def test_query_gto_depth_override_switches_solution_family(monkeypatch):
    import gto_api

    captured = []

    def fake_spot_solution(**params):
        captured.append(params)
        return None

    monkeypatch.setattr(gto_api, "get_spot_solution", fake_spot_solution)
    context = _context("MTTGeneral", 30.125)
    solver_queries.query_gto(context, {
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
    context = _context("MTTGeneral_ICM8m1000PTFT", "20.125")
    solver_queries.query_next_actions(context, {"street": "preflop", "effective_bb": 30})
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
    args = {"street": "preflop", "effective_bb": 20}
    solver_queries.query_gto(context, args)
    solver_queries.query_next_actions(context, args)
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
    for seat, line, expected, game in [
        ("SB", "", "F-F-F-F-F-F", "MTTGeneral"),
        ("SB", "F-F-F-F-F-F", "F-F-F-F-F-F", "MTTGeneral"),
        ("BB", "F-F-F-F-C", "F-F-F-F-F-F-C", "MTTGeneral"),
        ("BB", "F-F-F-R2-F", "F-F-F-F-F-R2-F", "MTTMRonlyGeneral"),
    ]:
        args = {"street": "preflop", "effective_bb": 14, "num_players": 6,
                "position": seat, "preflop_actions_override": line}
        for query in (solver_queries.query_gto, solver_queries.query_next_actions):
            query(None, args)
            assert calls[-1]["preflop_actions"] == expected
            assert {p["gametype"] for p in calls} == {game}
            calls.clear()
