"""Follow-up solver queries retain the selected tournament solution family."""

from src.solver import queries as solver_queries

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
    from src.gtow import api as gto_api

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
    from src.gtow import api as gto_api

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
    from src.gtow import api as gto_api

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
    from src.gtow import api as gto_api

    captured = []
    monkeypatch.setattr(gto_api, "get_next_actions", lambda **params: (
        captured.append(params) or {"next_actions": {"available_actions": []}}
    ))
    context = _context("MTTGeneral_ICM8m1000PTFT", "20.125")
    solver_queries.query_next_actions(context, {"street": "preflop", "effective_bb": 30})
    assert captured[-1]["gametype"] == "MTTGeneral_ICM8m1000PTFT"


def test_h4061_depth_followup_uses_sb_decision_before_placeholder_folds(monkeypatch):
    from src.gtow import api as gto_api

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
    from src.gtow import api as gto_api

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


@pytest.mark.parametrize("query", [solver_queries.query_gto, solver_queries.query_next_actions])
def test_single_depth_followup_rebuilds_stacks_and_pads_seats(monkeypatch, query):
    from src.gtow import api as gto_api

    context = _context("MTTGeneral_8m", 25.125)
    context.update(solution_size="single", stacks="-".join(["25.125"] * 8))
    seen = []
    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **p: seen.append(p))
    monkeypatch.setattr(gto_api, "get_next_actions", lambda **p: (
        seen.append(p) or {"next_actions": {"available_actions": []}}
    ))
    query(context, {"street": "preflop", "effective_bb": 30, "num_players": 6,
                    "preflop_actions_override": "R2-F-F"})
    assert seen[-1]["preflop_actions"] == "F-F-R2-F-F"
    assert {(p["gametype"], p["depth"], p["stacks"]) for p in seen} == {
        ("MTTGeneral_8m", 30.125, "-".join(["30.125"] * 8))
    }


@pytest.mark.parametrize("cached_params", [
    {"gametype": "MTTMRonlyGeneral"},
    {"gametype": "MTTGeneral_8m", "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"},
])
def test_single_followup_rejects_chart_from_different_tree(monkeypatch, cached_params):
    from src.gtow import api as gto_api

    context = _context("MTTGeneral_8m", 25.125, "F-F-R2-F-F-C-F-F")
    context.update(solution_size="single", stacks="-".join(["25.125"] * 8),
                   street_states={"flop": {"board": "Qc7s5s", "flop_actions": "X"}},
                   hero_spots=[{"street": "flop", "params": cached_params}],
                   solutions=[{"size": "multi"}])
    charts = []
    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **p: {"size": p["gametype"]})
    monkeypatch.setattr(solver_queries, "format_solution", lambda sol, *a, **kw: sol["size"])
    solver_queries.query_gto(context, {"street": "flop", "position": "BTN"},
                             queue_chart=lambda sol, pos: charts.append((sol["size"], pos)))
    assert charts == [("MTTGeneral_8m", "BTN")]


@pytest.mark.parametrize("query", [solver_queries.query_gto, solver_queries.query_next_actions])
def test_single_unequal_stacks_followup_keeps_exact_node_and_rejects_depth_change(monkeypatch, query):
    from src.gtow import api as gto_api

    stacks = "48.125-16.125-18.125-28.125-63.125-71.125-33.125-83.125"
    ctx = _context("MTTGeneral_8m", 48.125, "F-RAI-C-F")
    ctx.update(solution_size="single", stacks=stacks, hand={"effective_bb": 13})
    seen = []
    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **p: seen.append(p))
    monkeypatch.setattr(gto_api, "get_next_actions", lambda **p: (
        seen.append(p) or {"next_actions": {"available_actions": []}}
    ))
    for args in ({}, {"effective_bb": 48}, {"effective_bb": 13}):
        seen.clear()
        query(ctx, {"street": "preflop", **args})
        assert (seen[-1]["depth"], seen[-1]["stacks"]) == (48.125, stacks)

    seen.clear()
    message = query(ctx, {"street": "preflop", "effective_bb": 30})
    assert not seen
    assert "籌碼" in message
