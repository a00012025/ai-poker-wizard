"""Follow-up solver queries retain the selected tournament solution family."""

import pytest

from src.gtow import api as gto_api
from src.solver import queries as solver_queries


def _context(game, depth, preflop="F-F-F-F-F-R2-F-C"):
    return {
        "gametype": game, "depth": depth, "stacks": "",
        "preflop_actions": preflop, "hero_spots": [], "solutions": [],
        "street_states": {}, "final_actions": {},
    }


@pytest.fixture
def seen(monkeypatch):
    calls = []

    def next_actions(**params):
        calls.append(params)
        actions = [{"action": {"code": "F"}}, {"action": {"code": "R2", "betsize": 2}}]
        return {"next_actions": {"available_actions": actions}}

    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **p: calls.append(p))
    monkeypatch.setattr(gto_api, "get_next_actions", next_actions)
    return calls


@pytest.mark.parametrize("depth,line,expected", [
    (20, "F-F-F-F-F", "MTTMRonlyGeneral"),
    (20, "F-F-F-F-F-F", "MTTGeneral"),
    (30, "F-F-F-F-F", "MTTGeneral"),
])
def test_standalone_tree(depth, line, expected):
    context = solver_queries.build_standalone_context({
        "effective_bb": depth, "preflop_actions_override": line,
    })
    assert context["gametype"] == expected


@pytest.mark.integration
@pytest.mark.parametrize("context,depth,expected", [
    (_context("MTTMRonlyGeneral", 20.125), 30, "MTTGeneral"),
    (_context("MTTGeneral", 30.125), 20, "MTTMRonlyGeneral"),
    (_context("MTTGeneral_ICM8m1000PTFT", "20.125"), 30, "MTTGeneral_ICM8m1000PTFT"),
])
def test_depth_override_switches_only_chip_ev_tree(seen, context, depth, expected):
    text = solver_queries.query_next_actions(context, {"street": "preflop", "effective_bb": depth})
    assert "F" in text.split() and "R2" in text.split()
    assert seen[-1]["gametype"] == expected


@pytest.mark.integration
def test_tree_selected_before_normalizing_override(seen, monkeypatch):
    def empty(**params):
        seen.append(params)
        return {"next_actions": {"available_actions": []}}

    monkeypatch.setattr(gto_api, "get_next_actions", empty)
    context = _context("MTTGeneral", 30.125)
    solver_queries.query_next_actions(context, {
        "street": "preflop", "effective_bb": 20,
        "preflop_actions_override": "F-F-F-F-F-R2-F-C",
    })
    assert {p["preflop_actions"] for p in seen} == {"F-F-F-F-F", "F-F-F-F-F-R2-F-C"}
    solver_queries.query_gto(context, {
        "street": "preflop", "effective_bb": 20, "preflop_actions_override": "F-F-F-F-F",
    })
    assert seen[-1]["preflop_actions"] == "F-F-F-F-F"
    assert {p["gametype"] for p in seen} == {"MTTMRonlyGeneral"}


@pytest.mark.parametrize("seat,line,expected", [
    ("SB", "", "F-F-F-F-F-F"),
    ("SB", "F-F-F-F-F-F", "F-F-F-F-F-F"),
    ("BB", "F-F-F-F-C", "F-F-F-F-F-F-C"),
    ("BB", "F-F-F-R2-F", "F-F-F-F-F-R2-F"),
    ("SB", None, "F-F-F-F-F-F"),  # H4061. Ignore cached placeholder folds.
])
def test_blind_line_maps_physical_seats_once(seat, line, expected):
    context = dict(_context("MTTGeneral", 14.125, "F-F-F-F-F-F-F-F"), hero_position=seat)
    args = {"street": "preflop", "num_players": 6, "position": seat}
    assert solver_queries._query_preflop_line(context, args, line) == expected


@pytest.mark.integration
@pytest.mark.parametrize("query", [solver_queries.query_gto, solver_queries.query_next_actions])
def test_short_table_blind_query_sends_padded_line_to_matching_tree(seen, query):
    query(None, {"street": "preflop", "effective_bb": 14, "num_players": 6,
                 "position": "BB", "preflop_actions_override": "F-F-F-R2-F"})
    assert seen[-1]["preflop_actions"] == "F-F-F-F-F-R2-F"
    assert {p["gametype"] for p in seen} == {"MTTMRonlyGeneral"}


@pytest.mark.integration
@pytest.mark.parametrize("query", [solver_queries.query_gto, solver_queries.query_next_actions])
def test_single_depth_followup_rebuilds_stacks_and_pads_seats(seen, query):
    context = _context("MTTGeneral_8m", 25.125)
    context.update(solution_size="single", stacks="-".join(["25.125"] * 8))
    query(context, {"street": "preflop", "effective_bb": 30, "num_players": 6,
                    "preflop_actions_override": "R2-F-F"})
    assert seen[-1]["preflop_actions"] == "F-F-R2-F-F"
    assert {(p["gametype"], p["depth"], p["stacks"]) for p in seen} == {
        ("MTTGeneral_8m", 30.125, "-".join(["30.125"] * 8))
    }


@pytest.mark.integration
@pytest.mark.parametrize("cached_params", [
    {"gametype": "MTTMRonlyGeneral"},
    {"gametype": "MTTGeneral_8m", "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"},
])
def test_single_followup_rejects_chart_from_different_tree(monkeypatch, cached_params):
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


@pytest.mark.integration
@pytest.mark.parametrize("query", [solver_queries.query_gto, solver_queries.query_next_actions])
def test_single_unequal_stacks_followup_keeps_exact_node_and_rejects_depth_change(seen, query):
    stacks = "48.125-16.125-18.125-28.125-63.125-71.125-33.125-83.125"
    ctx = _context("MTTGeneral_8m", 48.125, "F-RAI-C-F")
    ctx.update(solution_size="single", stacks=stacks, hand={"effective_bb": 13})
    for args in ({}, {"effective_bb": 48}, {"effective_bb": 13}):
        seen.clear()
        query(ctx, {"street": "preflop", **args})
        assert (seen[-1]["depth"], seen[-1]["stacks"]) == (48.125, stacks)

    seen.clear()
    message = query(ctx, {"street": "preflop", "effective_bb": 30})
    assert not seen
    assert "籌碼" in message
