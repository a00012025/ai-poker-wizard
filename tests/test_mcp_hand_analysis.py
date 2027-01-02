"""Offline contracts for the MCP hand-analysis adapter."""

import asyncio
import json
import math
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from src.hands.validator import Report

from src.post_session.hand_analysis import HandAnalysisService, _run_with_owner_session


def _offline(**providers):
    def run(owner, call):
        assert owner == "42"
        return call()

    return HandAnalysisService(session_runner=run, **providers)


def test_text_analysis_refuses_multiple_hands_before_solver_call():
    analyzer = Mock()
    service = _offline(text_analyzer=analyzer, splitter=lambda text: text.split("\n\n"))
    assert service.analyze_text("42", "BTN 20bb A7o\n\nBTN 30bb KQo")["status"] == "invalid_input"
    analyzer.assert_not_called()


@pytest.mark.parametrize("pending,stage", [(False, False), (True, False), (True, True)])
def test_parse_preserves_action_line_and_unresolved_context_without_solver(pending, stage):
    parsed = {"hero_position": "CO", "hero_hand": None if pending else "TT",
              "effective_bb": 40, "preflop_actions": "F-F-F-F-R2-R6-F-F",
              "_solver_assumptions": ["preflop:CO:open_size_assumed_2bb"]}
    if pending:
        parsed["_pending_actors"] = ["CO"]
    if stage:
        parsed.update(tournament_type="icm", players_remaining_percent=15.2,
                      player_stacks=[None] * 4 + [80, 46, None, None])
    service = HandAnalysisService(
        text_parser=lambda _: parsed, validator=lambda _: Report(ok=True),
        session_runner=lambda *_: pytest.fail("unexpected solver session"),
    )
    result = service.parse_text("42", "CO open BTN 3bet 6bb")
    assert result["parsed_hand"]["preflop_actions"] == parsed["preflop_actions"]
    assert result["assumptions"] == parsed["_solver_assumptions"]
    assert result["status"] == ("spot_parsed" if pending else "ok")
    if pending:
        decision = result["pending_decision"]
        assert decision["actor"] == "CO" and decision["hand"] is None
        assert decision["raw_preflop_actions"] == parsed["preflop_actions"]
        assert decision["requires_solver_branch_normalization"]
    if stage:
        context = result["tournament_context"]
        assert context["players_remaining_percent"] == 15.2
        assert context["player_stacks"] == parsed["player_stacks"]
        assert context["resolution_required_before_node_query"]


@pytest.mark.parametrize("tree, fallback", [
    ("MTTGeneral", True), ("MTTMRonlyGeneral", True), ("MTTGeneral_ICM_FT", False),
])
def test_icm_stack_mapping_distinguishes_both_chip_ev_fallbacks(tree, fallback):
    stacks = [50, 45, 30]
    entry = {
        "ok": True, "dec_rows": [{"street": "preflop", "gametype": tree, "decision_idx": 0, "ev_loss_bb": .17}],
        "decisions": [{"street": "preflop", "idx": 0, "ev_loss": .17}],
        "hand_row": {"parsed_json": {"tournament_type": "icm", "player_stacks": stacks}},
    }
    if not fallback:
        entry["dec_rows"][0].update(solver_params={"gametype": tree, "stacks": "50-45-30"}, pot_bb=2.5)
        entry["icm_resolution"] = {"gametype": tree, "solver_stacks": stacks,
                                   "approximation_note": "nearest"}
    service = _offline(text_analyzer=Mock(return_value={"hands": [entry]}))
    answer = service.analyze_text("42", "FT 20bb BTN A7o")
    assert answer["grading_status"] == "complete" and answer["decisions"][0]["ev_loss"] == .17
    assert answer["icm_fallback_to_chipev"] == fallback
    if not fallback:
        for projection in ("decision_nodes", "solver_coverage", "decisions"):
            item = answer[projection][0]
            assert item["ev_loss_table_equity_pct"] == .17
            assert item.get("ev_loss_bb") is None
            assert item["ev_loss_cste"] == pytest.approx(.2125)
            assert item["ev_loss_pot_pct"] == pytest.approx(8.5)
    assert answer["solver_context"] == ("chip_ev" if fallback else "icm")
    if fallback:
        assert "chip EV" in answer["solver_context_warning"]
    else:
        context = answer["stack_context"]
        assert context["provided_stacks_bb"] == context["solver_stacks_bb"] == stacks
        assert context["approximation_note"] == "nearest"


@pytest.mark.integration
def test_text_analysis_distinguishes_parsed_hand_from_street_solver_coverage():
    text = ("那這手大盲 3b pot 打的如何？\n\n"
            "Eff 45bb btn r2 sb call Hero bb r7 Kh8s btn fold sb call\n\n"
            "5s8c2c x b8 call\n\n7s x b14 call\n\nTd x x")
    parsed = {
        "effective_bb": 45, "hero_position": "BB", "hero_hand": "Kh8s",
        "preflop_actions": "F-F-F-F-F-R2-C-R7-F-C",
        "streets": [{"board": "5s8c2c"}, {"card": "7s"}, {"card": "Td"}],
    }
    rows = [
        {"street": street, "decision_idx": 0, "gametype": "MTTGeneral",
         "excluded": True, "approx_flags": flags}
        for street, flags in (
            ("preflop", ["sizing_snap", "cold_callers_reduced_one"]),
            ("flop", ["unsolved:offrange"]),
            ("turn", ["unsolved:offrange", "depth_escalation_no_solution:60"]),
            ("river", ["unsolved:no_solution"]),
        )
    ]
    rows[0].update(taken_code="R10.3", best_code="C", ev_loss_bb=.071, solver_params={
        "gametype": "MTTGeneral", "depth": 50.125, "preflop_actions": "F-F-F-F-F-R2.3-C",
    })
    entry = {
        "ok": True, "hand_row": {"parsed_json": json.dumps(parsed), "raw_text": "private"},
        "multiway_projection": {"note": "HU approximation"}, "dec_rows": rows,
        "decisions": [{"street": "preflop", "idx": 0, "best": "C", "ev_loss": .071}],
    }
    analyzer = Mock(return_value={"hands": [entry]})
    answer = _offline(text_analyzer=analyzer).analyze_text("42", text)
    assert answer["status"] == "ok" and analyzer.call_args.kwargs["_allow_parallel"] is False
    assert answer["parsed_hand"] == parsed and answer["decisions"][0]["best"] == "C"
    assert answer["decision_nodes"][0]["approx_flags"] == ["sizing_snap", "cold_callers_reduced_one"]
    assert answer["multiway_projection"]["note"] == "HU approximation"
    assert "hand_row" not in answer and "private" not in str(answer)
    assert answer["solver_context"] == "chip_ev"
    assert answer["stack_context"]["solver_gametype"] == "MTTGeneral"
    assert answer["stack_context"]["solver_depth"] == 50.125
    assert answer["grading_status"] == "partial"
    assert [item["status"] for item in answer["solver_coverage"]] == [
        "approximate", "offrange", "offrange", "no_solution"]
    assert answer["solver_coverage"][2]["retry_depth_bb"] == 60
    assert answer["solver_coverage"][2]["retry_result"] == "no_solution"
    assert answer["solver_coverage"][0]["recorded_action"] == "R7"
    assert answer["solver_coverage"][0]["solver_action"] == "R10.3"
    assert answer["solver_coverage"][0]["solver_spot"]["preflop_actions"] == "F-F-F-F-F-R2.3-C"
    assert answer["solver_coverage"][0]["recorded_size_bb"] == 7
    assert answer["solver_coverage"][0]["solver_size_bb"] == 10.3
    assert answer["solver_coverage"][1]["hero_hand_eval"]["made_hand"] == "top_pair"
    assert answer["solver_coverage"][1]["hero_hand_eval"]["draws"] == []
    assert answer["solver_coverage"][2]["hero_hand_eval"]["made_hand"] == "top_pair"
    assert answer["solver_coverage"][3]["hero_hand_eval"]["made_hand"] == "second_pair"
    assert answer["decisions"][0]["ev_loss"] is None
    assert answer["decision_nodes"][0]["ev_loss_bb"] is None
    assert answer["solver_coverage"][0]["approximate_ev_loss_bb"] == 0.071
    assert "solver" in answer["solver_context_warning"].lower()


@pytest.mark.parametrize("kind,error", [("analysis", "analysis_failed"), ("icm", "resolution_failed")])
def test_provider_exception_never_leaks_credentials(kind, error):
    fail = Mock(side_effect=RuntimeError("private-token"))
    service = _offline(text_analyzer=fail, icm_resolver=fail)
    result = (service.analyze_text("42", "BTN 20bb A7o") if kind == "analysis"
              else service.resolve_icm([20, 30], phase="FT"))
    fail.assert_called_once()
    assert result["status"] == error and "private-token" not in str(result)
    assert "retry" in result["reason"].lower()


def test_hard_validation_stops_solver():
    from src.hands.validator import Issue

    invalid = Report(ok=False, hard=[Issue("bad", "hard", message="invalid")])
    solver = Mock()
    service = _offline(validator=lambda _: invalid, structured_analyzer=solver)
    result = service.analyze_structured("42", {"hero_hand": "AsAs"})
    solver.assert_not_called()
    assert result["status"] == "validation_failed" and result["validation"]["hard"][0]["message"] == "invalid"


@pytest.mark.parametrize("depth,status", [(20.125, "ok"), (None, "ungraded")])
def test_structured_analysis_does_not_mutate_input_or_expose_raw_solution(depth, status):
    hand = {"streets": [{"board": "AhKs2d"}]}

    def solve(parsed):
        board = parsed["streets"].pop()
        return {"depth": depth, "hero_spots": [{"street": "flop", "params": board}],
                "multiway_note": "HU approximation", "solutions": [{"token": "private"}]}

    result = _offline(validator=lambda _: Report(ok=True), structured_analyzer=solve).analyze_structured("42", hand)
    assert result["status"] == status and "solutions" not in result
    if status == "ungraded":
        assert "EV" in result["reason"]
    assert result["hero_spots"][0]["params"] == {"board": "AhKs2d"}
    assert result["multiway_note"] == "HU approximation"
    assert hand["streets"] == [{"board": "AhKs2d"}]


def test_query_decision_selects_exact_played_node_for_followup():
    spots = [{"street": "flop", "solver_hero_pos": "BTN", "params": {
        "gametype": "MTTGeneral", "depth": 20.125, "board": "AsKd2h",
        "preflop_actions": "F-F-F-F-F-R2-F-C", "flop_actions": actions,
    }} for actions in ("X", "X-R0.33")]
    context = {"hero_spots": spots, "solutions": [{"id": "first"}, {"id": "second"}],
               "multiway_note": "HU approximation"}
    formatter = Mock(return_value={"summary": "real solver summary"})
    service = _offline(validator=lambda _: Report(ok=True), structured_analyzer=lambda _: context,
                       solution_formatter=formatter)
    answer = service.query_decision("42", {"hero_hand": "AhKh"}, "flop", 2, "AhKh")
    formatter.assert_called_once_with({"id": "second"}, "BTN", "AhKh")
    assert answer["status"] == "ok" and answer["position"] == "BTN"
    assert answer["solver_params"]["flop_actions"] == "X-R0.33"
    assert answer["followup_spot"]["solver_depth"] == 20.125
    assert answer["multiway_note"] == "HU approximation"
    assert answer["summary"] == "real solver summary" and "solutions" not in answer


@pytest.mark.parametrize("street,icm", [("turn", False), ("flop", True)])
def test_missing_solution_reports_followup_depth_and_icm_fallback(street, icm):
    spot = {"street": street, "params": {"depth": 20.125, "gametype": "MTTGeneral"}}
    context = {"is_icm": icm, "hero_spots": [spot], "solutions": [None]}
    answer = HandAnalysisService().cached_decision(context, {}, street, 1, None, {})
    assert answer["status"] == "no_solution" and answer["followup_spot"]["solver_depth"] == 20.125
    if icm:
        assert answer["icm_postflop_chipev"] and "chip EV" in answer["solver_context_warning"]


@pytest.mark.integration
def test_cached_decision_keeps_range_but_withholds_offrange_verdict():
    solution = {"players_info": [{"player": {"position": "BB"}, "range": [0.] * 1326}],
                "game": {"board": "5s8c2c"}}
    spot = {"street": "flop", "solver_hero_pos": "BB", "params": {"board": "5s8c2c", "depth": 50.125}}
    service = HandAnalysisService(solution_formatter=lambda *_: {"range": "BB range"})
    answer = service.cached_decision({"hero_spots": [spot], "solutions": [solution]},
                                     {"effective_bb": 45}, "flop", 1, "Kh8s", {})
    assert answer["status"] == "offrange" and answer["range"] == "BB range"
    assert "hand_strategy" not in answer


@pytest.mark.parametrize("stacks,phase,tree,depth,distribution,percent", [
    ([10, 20, 40, 5], "FT", "MTTGeneral", "20.125", "", None),
    ([30, 20, 10], "PCT10", "MTT1000PCT10", "30.125-20.125-10.125", "30.125-20.125-10.125", None),
    ([80, 46] + [None] * 6, "near bubble", "MTTGeneral_ICM8m1000PTBUBBLE152PT", "16.125", "64.125-46.125", 15.2),
])
def test_icm_resolution_keeps_stage_and_ordered_stacks(stacks, phase, tree, depth, distribution, percent):
    resolve = Mock(return_value=dict(gametype=tree, depth=depth, stacks=distribution, approximation_note="nearest"))
    result = HandAnalysisService(icm_resolver=resolve).resolve_icm(stacks, phase=phase)
    assert resolve.call_args.kwargs["player_stacks"] == stacks and resolve.call_args.kwargs["phase"] == phase
    if tree == "MTTGeneral":
        assert result["status"] == "no_icm_config" and result["solver_depth"] is None
    else:
        assert result["status"] == "ok" and result["solver_gametype"] == tree
        assert result["solver_depth"] == depth and result["solver_stacks"] == distribution
        assert result["approximation_note"] == "nearest"
    if percent is not None:
        assert result["icm_requested_percent"] == percent


@pytest.mark.parametrize("stacks,table_size", [
    ([20, math.nan], 2), ([20, math.inf], 2), ([20, -math.inf], 2),
    ([20, -1], 2), ([20, 30, 40], 2), ([20, 30], 10), ([None, None], 2),
])
def test_invalid_stacks_rejected_before_resolver(stacks, table_size):
    service = HandAnalysisService(icm_resolver=lambda **_: pytest.fail("resolver called"))
    assert service.resolve_icm(stacks, players_at_table=table_size)["status"] == "invalid_input"


def test_missing_stage_returns_unresolved_stacks():
    stacks = [None] * 4 + [80, 46, None, None]
    service = HandAnalysisService(icm_resolver=lambda **_: pytest.fail("resolver called"))
    result = service.resolve_icm(stacks)
    assert result["status"] == "needs_tournament_stage" and result["player_stacks"] == stacks


@pytest.mark.integration
@pytest.mark.parametrize("fail", [False, True])
def test_verified_session_restores_outer_request(monkeypatch, fail):
    import threading
    from src.gtow import api, credentials

    monkeypatch.delenv("GTOW_USER_ID", raising=False)
    monkeypatch.setattr(api, "_thread_local", threading.local())
    monkeypatch.setattr(credentials, "get_synced_credentials", lambda uid:
                        SimpleNamespace(access_token=f"access-{uid}", client_id="app"))
    api.set_user_token("outer", "client", 7)

    def inner():
        assert api._thread_local.access_token == "access-42"
        assert api._thread_local.user_id == 42
        if fail:
            raise TimeoutError
        return 123

    if fail:
        with pytest.raises(TimeoutError):
            _run_with_owner_session("42", inner)
    else:
        assert _run_with_owner_session("42", inner) == 123
    assert api._thread_local.access_token == "outer"
    assert api._thread_local.user_id == 7


@pytest.mark.integration
def test_owner_session_rejects_other_identity_before_credentials(monkeypatch):
    monkeypatch.setenv("GTOW_USER_ID", "88")
    with pytest.raises(PermissionError, match="GTOW_USER_ID"):
        _run_with_owner_session("42", lambda: pytest.fail("called"))


def test_postflop_evaluation_requires_exact_suits():
    service = HandAnalysisService(evaluator=lambda hand, board: {
        "full_label": f"{hand}@{board}",
    })
    assert service.evaluate("A7o", "AsKd2h")["status"] == "invalid_input"
    answer = service.evaluate("Ah7h", "AsKd2h")
    assert answer["status"] == "ok"
    assert answer["evaluation"]["full_label"] == "Ah7h@AsKd2h"


@pytest.mark.parametrize(("prefix", "expected"), [
    ("F-F-R2", 3),
    ("", None),  # no target specified
    ("F-F-R2-F-F-F-F-R6", None),  # later orbit
])
def test_icm_resolution_targets_first_orbit_actor_only(prefix, expected):
    resolve = Mock(return_value={"gametype": "MTTGeneral"})
    service = HandAnalysisService(icm_resolver=resolve)
    service.resolve_icm([None, None, 22, 14, 20, None, None, None], phase="stone bubble",
                        preflop_actions=prefix, average_stack_bb=17)
    assert resolve.call_args.kwargs["hero_index"] == expected


@pytest.mark.integration
@pytest.mark.parametrize("position,line,tree", [
    ("SB", "F-F-F-F-F-F-F-F", "MTTGeneral"),
    ("BB", "F-F-F-F-F-F-C-X", "MTTGeneral"),
    ("BB", "F-F-F-F-F-F-R3-F", "MTTGeneral"),
    ("SB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
])
def test_mcp_structured_and_followup_share_preflop_tree(monkeypatch, position, line, tree):
    from src.solver import analyze_hand
    from src.post_session.live_gtow import SpotQuery

    monkeypatch.setattr(analyze_hand, "get_next_actions", lambda **kw: {
        "next_actions": {"available_actions": []},
    })
    monkeypatch.setattr(analyze_hand, "get_spot_solution", lambda **kw: None)
    service = HandAnalysisService(session_runner=lambda _owner, call: call())
    hand = {
        "gametype": "MTTGeneral", "effective_bb": 14, "players_at_table": 8,
        "hero_hand": "AsKh", "hero_position": position, "preflop_actions": line,
        "streets": [],
    }
    result = service.analyze_structured("42", hand)
    assert result["status"] == "ok", result
    assert result["hero_spots"][0]["params"]["gametype"] == tree
    decision = service.query_decision("42", hand, "preflop")
    params, _ = SpotQuery.model_validate(decision["followup_spot"]).provider_params()
    assert params["gametype"] == tree


@pytest.mark.integration
def test_single_size_text_to_decision_and_explicit_multi_override(monkeypatch):

    from src.solver import analyze_hand
    from mcp.server.fastmcp import FastMCP
    from src.post_session.live_gtow import LiveGTOW, SpotQuery
    from src.post_session_mcp import register_tools

    def analyze_text(text, *, solution_size="multi", **kwargs):
        hand = {"hero_hand": "AsKh", "hero_position": "BTN", "effective_bb": 25,
                "players_at_table": 8, "preflop_actions": "F-F-R2-F-F-C-F-F",
                "streets": [], "solution_size": solution_size}
        params = {"gametype": "MTTGeneral_8m", "depth": 25.125,
                  "stacks": "-".join(["25.125"] * 8), "preflop_actions": "F-F-R2-F-F"}
        return {"hands": [{"ok": True, "hand_row": {"parsed_json": hand},
                           "dec_rows": [{"street": "preflop", "decision_idx": 0,
                                         "solver_params": params}]}]}

    monkeypatch.setattr(analyze_hand, "get_next_actions", lambda **kw: {
        "next_actions": {"available_actions": []},
    })
    monkeypatch.setattr(analyze_hand, "get_spot_solution", lambda **kw: None)
    service = HandAnalysisService(session_runner=lambda _owner, call: call(),
                                  text_analyzer=analyze_text, splitter=lambda text: [text])
    server = register_tools(FastMCP("Test"), LiveGTOW(), lambda: "42", service)

    def call(name, **args):
        return asyncio.run(server.call_tool(name, args))[1]

    result = call("analyze_text_hand", text="LJ open 2 BTN call", solution_size="single")
    parsed = result["parsed_hand"]
    assert parsed["solution_size"] == "single"
    assert result["solver_coverage"][0]["solver_spot"]["solution_size"] == "single"
    followup = call("query_hand_decision", parsed_hand=parsed, street="preflop")
    spot = followup["followup_spot"]
    assert spot["solution_size"] == "single"
    assert SpotQuery.model_validate(spot).provider_params()[0]["gametype"] == "MTTGeneral_8m"
    switched = call("query_hand_decision", parsed_hand=parsed, street="preflop", solution_size="multi")
    assert switched["followup_spot"]["gametype"] == "MTTMRonlyGeneral"
    assert call("analyze_structured_hand", hand=parsed, solution_size="multi")["gametype"] == "MTTMRonlyGeneral"


@pytest.mark.integration
def test_text_tool_preserves_auto_selection_and_reports_unequal_stack_proxy():
    from mcp.server.fastmcp import FastMCP
    from src.post_session.live_gtow import LiveGTOW
    from src.post_session_mcp import register_tools

    def analyze(text, *, solution_size, **kwargs):
        hand = {"solution_size": solution_size or "single"}
        rows = []
        if solution_size is None:
            hand["_single_stack_note"] = "13/50/65bb → 16/18/63bb"
            rows.append({"street": "preflop", "decision_idx": 0, "solver_params": {
                "gametype": "MTTGeneral_8m", "depth": 48.125,
                "stacks": "48.125-16.125-18.125-28.125-63.125-71.125-33.125-83.125",
            }})
        return {"hands": [{"ok": True, "hand_row": {"parsed_json": hand}, "dec_rows": rows}]}

    service = HandAnalysisService(session_runner=lambda _owner, call: call(),
                                  text_analyzer=analyze, splitter=lambda text: [text])
    server = register_tools(FastMCP("Test"), LiveGTOW(), lambda: "42", service)
    args = {"text": "+1 all in 13bb lj has 50bb call hero co has 65bb all in ako"}
    auto = asyncio.run(server.call_tool("analyze_text_hand", args))[1]
    assert auto["parsed_hand"]["solution_size"] == "single"
    assert auto["stack_context"]["approximation_note"] == "13/50/65bb → 16/18/63bb"
    assert auto["stack_context"]["solver_stacks_bb"] == [48, 16, 18, 28, 63, 71, 33, 83]
    forced = asyncio.run(server.call_tool("analyze_text_hand", {**args, "solution_size": "multi"}))[1]
    assert forced["parsed_hand"]["solution_size"] == "multi"
    assert forced["stack_context"]["approximation_note"] is None


@pytest.mark.integration
def test_parse_only_preserves_auto_size_for_later_decision_without_solver():
    result = HandAnalysisService().parse_text(
        "42", "+1 all in 13bb lj has 50bb call hero co has 65bb all in ako",
    )
    assert result["status"] == "ok"
    assert result["parsed_hand"]["solution_size"] == "single"


@pytest.mark.parametrize("error,status,hint", [
    ("grading_failed: private-token", "grading_failed", "retry"),
    ("missing_hero_stack", "missing_hero_stack", "bb"),
    ("parse_failed", "parse_failed", "position"),
])
def test_text_failures_explain_next_step_without_provider_details(error, status, hint):
    service = _offline(text_analyzer=lambda *a, **kw: {"hands": [{"ok": False, "error": error}]})
    result = service.analyze_text("42", "BTN 20bb A7o")
    assert result["status"] == status and "private-token" not in str(result)
    assert hint in result["reason"].lower()


def test_missing_hero_decision_explains_index_scope():
    service = _offline(validator=lambda _: Report(ok=True), structured_analyzer=lambda _: {})
    result = service.query_decision("42", {}, "river", 2)
    assert result["status"] == "node_not_found" and result["available_decisions"] == 0
    assert "decision_index" in result["reason"]
