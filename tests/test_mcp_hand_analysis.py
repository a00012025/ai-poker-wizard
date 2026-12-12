"""Offline contracts for the MCP hand-analysis adapter."""

import json
import math
import sys
from types import SimpleNamespace

import pytest

from src.post_session.hand_analysis import HandAnalysisService, _format_solution, _run_with_owner_session


@pytest.mark.integration
def test_text_analysis_reuses_live_pipeline_and_preserves_followup_context():
    seen = []
    parsed = {"hero_position": "BTN", "hero_hand": "A7o", "effective_bb": 20,
              "preflop_actions": "F-F-F-F-F", "_multiway_projection": {"note": "HU approximation"}}
    result = {"hands": [{"ok": True, "hand_id": "H1", "echo": "BTN A7o 20bb",
                         "decisions": [{"street": "preflop", "best": "RAI"}],
                         "dec_rows": [{"street": "preflop", "decision_idx": 0,
                                       "gametype": "MTTGeneral", "strategy_context": "chipev",
                                       "approx_flags": ["cold_callers_reduced_one"],
                                       "confidence": 0.8, "excluded": True}],
                         "hand_row": {"parsed_json": json.dumps(parsed),
                                      "raw_text": "private"},
                         "multiway_projection": {"note": "HU approximation"},
                         "validation_soft": ["approximate"], "repairs": ["replayed"]}]}
    service = HandAnalysisService(
        text_analyzer=lambda text, **kw: (seen.append(("analyze", text, kw)) or result),
        session_runner=lambda owner, call: (seen.append(("session", owner)) or call()),
        splitter=lambda text: text.split("\n\n"),
    )
    answer = service.analyze_text("42", "BTN 20bb A7o")
    assert answer["status"] == "ok"
    assert answer["parsed_hand"]["hero_hand"] == "A7o"
    assert answer["decisions"][0]["best"] == "RAI"
    assert answer["decision_nodes"][0]["approx_flags"] == ["cold_callers_reduced_one"]
    assert answer["multiway_projection"]["note"] == "HU approximation"
    assert "hand_row" not in answer and "private" not in str(answer)
    assert seen[0] == ("session", "42")
    assert seen[1][2]["_allow_parallel"] is False


@pytest.mark.integration
def test_text_analysis_refuses_multiple_hands_before_solver_call():
    service = HandAnalysisService(
        text_analyzer=lambda *_a, **_kw: (_ for _ in ()).throw(AssertionError("called")),
        session_runner=lambda _owner, call: call(),
        splitter=lambda text: text.split("\n\n"),
    )
    answer = service.analyze_text("42", "BTN 20bb A7o\n\nBTN 30bb KQo")
    assert answer["status"] == "invalid_input"


@pytest.mark.integration
def test_parse_text_hand_returns_legal_line_and_open_size_assumption_without_solver():
    from src.hands.validator import Report

    raw = ("有效籌碼 40bb 我在 btn 面對co open 拿 TT raise 到 6bb "
           "後 co raise 到 15bb 我 all in")
    parsed = {"hero_position": "BTN", "hero_hand": "TT", "effective_bb": 40,
              "preflop_actions": "F-F-F-F-R2-R6-F-F-R15-AI40",
              "_solver_assumptions": ["preflop:CO:open_size_assumed_2bb"]}
    calls = []
    service = HandAnalysisService(
        text_parser=lambda text: (calls.append(text) or parsed),
        validator=lambda hand: (calls.append(hand) or Report(ok=True)),
        text_analyzer=lambda *_a, **_kw: pytest.fail("solver called"),
        splitter=lambda text: [text],
    )
    result = service.parse_text("42", raw)
    assert result["status"] == "ok"
    assert result["parsed_hand"]["preflop_actions"] == parsed["preflop_actions"]
    assert result["assumptions"] == parsed["_solver_assumptions"]
    assert result["validation_hard"] == []
    assert calls == [raw, parsed]


@pytest.mark.integration
def test_parse_text_exposes_pending_preflop_spot_without_cards_or_solver():
    from src.hands.validator import Report

    raw = "我在 CO 有 40bb open，BTN 3bet 到 6bb，CO 整體防守範圍是什麼？"
    parsed = {"hero_position": "CO", "hero_hand": None, "effective_bb": 40,
              "players_at_table": 8,
              "preflop_actions": "F-F-F-F-R2-R6-F-F",
              "_pending_actors": ["CO"],
              "_solver_assumptions": ["preflop:CO:open_size_assumed_2bb"]}
    service = HandAnalysisService(
        text_parser=lambda _text: parsed,
        validator=lambda _hand: Report(ok=True),
        text_analyzer=lambda *_a, **_kw: pytest.fail("solver called"),
        splitter=lambda text: [text],
    )
    result = service.parse_text("42", raw)
    assert result["status"] == "spot_parsed"
    assert result["pending_decision"]["actor"] == "CO"
    assert result["pending_decision"]["hand"] is None
    assert result["pending_decision"]["raw_preflop_actions"] == "F-F-F-F-R2-R6-F-F"
    assert result["pending_decision"]["requires_solver_branch_normalization"] is True
    assert result["assumptions"] == ["preflop:CO:open_size_assumed_2bb"]


@pytest.mark.integration
def test_parse_text_exposes_icm_stage_before_solver_lookup():
    from src.hands.validator import Report

    parsed = {
        "tournament_type": "icm", "phase": "15.2%",
        "players_remaining_percent": 15.2, "tournament_size": 1000,
        "players_at_table": 8,
        "player_stacks": [None, None, None, None, 80, 46, None, None],
        "hero_position": "BTN", "effective_bb": 46,
        "preflop_actions": "F-F-F-F-R2.1", "_pending_actors": ["BTN"],
    }
    service = HandAnalysisService(
        text_parser=lambda _text: parsed,
        validator=lambda _hand: Report(ok=True),
        text_analyzer=lambda *_a, **_kw: pytest.fail("solver called"),
        splitter=lambda text: [text],
    )
    result = service.parse_text("42", "ICM near bubble CO 80bb opens BTN 46bb")
    assert result["tournament_context"]["players_remaining_percent"] == 15.2
    assert result["tournament_context"]["player_stacks"][4:6] == [80, 46]
    assert result["tournament_context"]["resolution_required_before_node_query"] is True


@pytest.mark.integration
def test_text_analysis_accepts_question_preamble_before_one_hand():
    from src.live.flow import split_batch

    full_message = ("那這手大盲 3b pot 打的如何？\n\n"
                    "Eff 45bb btn r2 sb call Hero bb r7 Kh8s btn fold sb call\n\n"
                    "5s8c2c x b8 call\n\n7s x b14 call\n\nTd x x")
    blocks = split_batch(full_message)
    assert len(blocks) == 1
    assert blocks[0].startswith("Eff 45bb")


@pytest.mark.integration
def test_text_analysis_marks_icm_to_chipev_fallback_explicitly():
    result = {"hands": [{
        "ok": True, "decisions": [], "dec_rows": [{"street": "preflop",
            "gametype": "MTTGeneral", "strategy_context": "icm"}],
        "hand_row": {"parsed_json": json.dumps({"tournament_type": "icm"})},
    }]}
    service = HandAnalysisService(
        text_analyzer=lambda *_a, **_kw: result,
        session_runner=lambda _owner, call: call(),
        splitter=lambda text: [text],
    )
    answer = service.analyze_text("42", "FT 20bb BTN A7o")
    assert answer["icm_fallback_to_chipev"] is True
    assert "ICM" in answer["solver_context_warning"]


@pytest.mark.integration
def test_text_analysis_exposes_icm_stack_mapping_and_approximation():
    result = {"hands": [{
        "ok": True, "decisions": [], "dec_rows": [{"street": "preflop",
            "decision_idx": 0, "gametype": "MTTGeneral_ICM_FT", "excluded": False,
            "ev_loss_bb": 0.02, "approx_flags": ["icm_stack_approximation"]}],
        "icm_resolution": {"gametype": "MTTGeneral_ICM_FT", "depth": "45.125",
            "stacks": "50.125-45.125-30.125", "user_stacks": [50, 45, 30],
            "solver_stacks": [50, 45, 30],
            "approximation_note": "Solver 籌碼: 50 / 45 / 30"},
        "hand_row": {"parsed_json": json.dumps({"tournament_type": "icm",
            "effective_bb": 45, "hero_position": "BB", "player_stacks": [50, 45, 30]})},
    }]}
    service = HandAnalysisService(
        text_analyzer=lambda *_a, **_kw: result,
        session_runner=lambda _owner, call: call(), splitter=lambda text: [text],
    )
    answer = service.analyze_text("42", "FT stacks ...")
    assert answer["solver_context"] == "icm"
    assert answer["stack_context"]["provided_stacks_bb"] == [50, 45, 30]
    assert answer["stack_context"]["solver_stacks_bb"] == [50, 45, 30]
    assert "Solver 籌碼" in answer["stack_context"]["approximation_note"]


@pytest.mark.integration
def test_text_analysis_marks_no_limp_chipev_as_icm_fallback():
    result = {"hands": [{
        "ok": True, "decisions": [], "dec_rows": [{"street": "preflop",
            "gametype": "MTTMRonlyGeneral", "strategy_context": "icm"}],
        "hand_row": {"parsed_json": json.dumps({"tournament_type": "icm"})},
    }]}
    service = HandAnalysisService(
        text_analyzer=lambda *_a, **_kw: result,
        session_runner=lambda _owner, call: call(), splitter=lambda text: [text],
    )
    answer = service.analyze_text("42", "FT 20bb BTN A7o")
    assert answer["icm_fallback_to_chipev"] is True
    assert "chip EV" in answer["solver_context_warning"]


@pytest.mark.integration
def test_text_analysis_distinguishes_parsed_hand_from_street_solver_coverage():
    parsed = {
        "effective_bb": 45, "hero_position": "BB", "hero_hand": "Kh8s",
        "preflop_actions": "F-F-F-F-F-R2-C-R7-F-C",
        "streets": [
            {"board": "5s8c2c", "actions": [{"position": "SB", "action": "X"},
                                           {"position": "BB", "action": "R8", "size": 8},
                                           {"position": "SB", "action": "C"}]},
            {"card": "7s", "actions": [{"position": "SB", "action": "X"},
                                         {"position": "BB", "action": "R14", "size": 14},
                                         {"position": "SB", "action": "C"}]},
            {"card": "Td", "actions": [{"position": "SB", "action": "X"},
                                         {"position": "BB", "action": "X"}]},
        ],
    }
    rows = [
        {"street": "preflop", "decision_idx": 0, "gametype": "MTTGeneral",
         "taken_code": "R10.3", "best_code": "C", "ev_loss_bb": 0.071,
         "excluded": True, "approx_flags": ["sizing_snap"],
         "solver_params": {"gametype": "MTTGeneral", "depth": 50.125,
                           "preflop_actions": "F-F-F-F-F-R2.3-C", "stacks": ""}},
        {"street": "flop", "decision_idx": 0, "gametype": "MTTGeneral",
         "excluded": True, "approx_flags": ["unsolved:offrange"]},
        {"street": "turn", "decision_idx": 0, "gametype": "MTTGeneral",
         "excluded": True, "approx_flags": ["unsolved:offrange", "depth_escalation_no_solution:60"]},
        {"street": "river", "decision_idx": 0, "gametype": "MTTGeneral",
         "excluded": True, "approx_flags": ["unsolved:no_solution"]},
    ]
    service = HandAnalysisService(
        text_analyzer=lambda *_a, **_kw: {"hands": [{"ok": True,
            "hand_row": {"parsed_json": json.dumps(parsed)}, "dec_rows": rows,
            "decisions": [{"street": row["street"], "idx": 0,
                           "ev_loss": row.get("ev_loss_bb")}
                          for row in rows]}]},
        session_runner=lambda _owner, call: call(), splitter=lambda text: [text],
    )
    answer = service.analyze_text("42", "Eff 45bb ...")
    assert answer["status"] == "ok"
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


def test_format_solution_returns_range_and_exact_hand_together(monkeypatch):
    from src.solver import gto_formatter

    monkeypatch.setattr(gto_formatter, "format_action_summary", lambda _s: "Raise 10.3bb")
    monkeypatch.setattr(gto_formatter, "format_hand_detail", lambda _s, _h, _p: "K8o: Call 100%")
    monkeypatch.setattr(gto_formatter, "format_range_by_action", lambda _s, _p: "10.3bb range")
    answer = _format_solution({"action_solutions": [{
        "action": {"code": "R10.3", "betsize": "10.3",
                   "betsize_by_pot": "1.56", "display_name": "RAISE"},
        "total_frequency": 0.1, "total_combos": 13}]}, "BB", "Kh8s")
    assert answer == {"summary": "Raise 10.3bb", "hand_strategy": "K8o: Call 100%",
                      "range": "10.3bb range", "actions": [{
                          "code": "R10.3", "betsize_bb": 10.3,
                          "pot_fraction": 1.56, "frequency": 0.1,
                          "combos": 13, "display_name": "RAISE"}]}


@pytest.mark.integration
def test_text_analysis_does_not_expose_provider_exception_text():
    service = HandAnalysisService(
        text_analyzer=lambda *_a, **_kw: (_ for _ in ()).throw(RuntimeError("private-token")),
        session_runner=lambda _owner, call: call(),
        splitter=lambda text: [text],
    )
    answer = service.analyze_text("42", "BTN 20bb A7o")
    assert answer["status"] == "analysis_failed"
    assert "private-token" not in str(answer)


@pytest.mark.integration
def test_structured_analysis_hard_validation_stops_solver():
    from src.hands.validator import Issue, Report

    service = HandAnalysisService(
        validator=lambda hand: Report(ok=False, hard=[Issue("bad", "hard", message="invalid")]),
        structured_analyzer=lambda _hand: (_ for _ in ()).throw(AssertionError("solver called")),
        session_runner=lambda _owner, call: call(),
    )
    result = service.analyze_structured("42", {"hero_hand": "AsAs"})
    assert result["status"] == "validation_failed"
    assert result["validation"]["hard"][0]["message"] == "invalid"


@pytest.mark.integration
def test_structured_analysis_keeps_node_params_but_not_raw_solution():
    from src.hands.validator import Report

    seen = []
    service = HandAnalysisService(
        validator=lambda _hand: Report(ok=True),
        structured_analyzer=lambda hand: {
            "text_compact": "solver summary", "gametype": "MTTGeneral",
            "depth": 20.125, "hero_spots": [{"street": "flop", "params": {"board": "AsKd2h"}}],
            "multiway_note": "HU approximation", "solutions": [{"token": "large"}],
        },
        session_runner=lambda owner, call: (seen.append(owner) or call()),
    )
    result = service.analyze_structured("42", {"hero_hand": "AhKh"})
    assert result["status"] == "ok"
    assert result["hero_spots"][0]["params"]["board"] == "AsKd2h"
    assert result["multiway_note"] == "HU approximation"
    assert "solutions" not in result
    assert seen == ["42"]


@pytest.mark.integration
def test_structured_analysis_unknown_depth_is_not_reported_as_solved():
    from src.hands.validator import Report

    service = HandAnalysisService(
        validator=lambda _hand: Report(ok=True),
        structured_analyzer=lambda _hand: {
            "text_compact": "effective stack unknown", "depth": None,
            "hero_spots": [], "solutions": [],
        },
        session_runner=lambda _owner, call: call(),
    )
    result = service.analyze_structured("42", {"effective_bb": None})
    assert result["status"] == "ungraded"


@pytest.mark.integration
def test_query_decision_selects_exact_played_node_for_followup():
    from src.hands.validator import Report

    spots = [
        {"street": "flop", "params": {"gametype": "MTTGeneral", "depth": 20.125,
                                        "preflop_actions": "F-F-F-F-F-R2-F-C",
                                        "board": "AsKd2h", "flop_actions": "X"},
         "solver_hero_pos": "BTN"},
        {"street": "flop", "params": {"gametype": "MTTGeneral", "depth": 20.125,
                                        "preflop_actions": "F-F-F-F-F-R2-F-C",
                                        "board": "AsKd2h", "flop_actions": "X-R0.33"},
         "solver_hero_pos": "BTN"},
    ]
    seen = []
    service = HandAnalysisService(
        validator=lambda _hand: Report(ok=True),
        structured_analyzer=lambda _hand: {
            "depth": 20.125, "hero_spots": spots,
            "solutions": [{"id": "first"}, {"id": "second"}],
            "multiway_note": "HU approximation",
        },
        solution_formatter=lambda sol, pos, hand: (
            seen.append((sol["id"], pos, hand)) or {"summary": "real solver summary"}),
        session_runner=lambda owner, call: (seen.append(owner) or call()),
    )
    answer = service.query_decision("42", {"hero_hand": "AhKh"}, "flop", 2, "AhKh")
    assert answer["status"] == "ok"
    assert answer["solver_params"]["flop_actions"] == "X-R0.33"
    assert answer["followup_spot"]["solver_depth"] == 20.125
    assert answer["position"] == "BTN"
    assert answer["multiway_note"] == "HU approximation"
    assert answer["summary"] == "real solver summary"
    assert "solutions" not in answer
    assert seen == ["42", ("second", "BTN", "AhKh")]


@pytest.mark.integration
def test_query_decision_missing_solution_is_not_invented():
    from src.hands.validator import Report

    service = HandAnalysisService(
        validator=lambda _hand: Report(ok=True),
        structured_analyzer=lambda _hand: {
            "depth": 20.125,
            "hero_spots": [{"street": "turn", "params": {"depth": 20.125},
                            "solver_hero_pos": "BB"}],
            "solutions": [None],
        },
        session_runner=lambda _owner, call: call(),
    )
    answer = service.query_decision("42", {}, "turn")
    assert answer["status"] == "no_solution"
    assert answer["followup_spot"]["solver_depth"] == 20.125


@pytest.mark.integration
def test_query_decision_marks_exact_combo_offrange_even_when_node_exists():
    from src.hands.validator import Report

    solution = {"players_info": [{"player": {"position": "BB"},
                                  "range": [0.0] * 1326}],
                "game": {"board": "5s8c2c"}}
    service = HandAnalysisService(
        validator=lambda _hand: Report(ok=True),
        structured_analyzer=lambda _hand: {
            "depth": 50.125,
            "hero_spots": [{"street": "flop", "params": {
                "gametype": "MTTGeneral", "depth": 50.125,
                "preflop_actions": "F-F-F-F-F-R2.3-C-R10.3-F-C",
                "board": "5s8c2c", "flop_actions": "X"},
                "solver_hero_pos": "BB"}],
            "solutions": [solution],
        },
        solution_formatter=lambda *_a: {"summary": "node summary", "range": "BB range"},
        session_runner=lambda _owner, call: call(),
    )
    answer = service.query_decision("42", {"effective_bb": 45}, "flop", 1, "Kh8s")
    assert answer["status"] == "offrange"
    assert answer["range"] == "BB range"
    assert "hand_strategy" not in answer


@pytest.mark.integration
def test_query_decision_labels_icm_postflop_chip_ev_context():
    from src.hands.validator import Report

    service = HandAnalysisService(
        validator=lambda _hand: Report(ok=True),
        structured_analyzer=lambda _hand: {
            "is_icm": True, "depth": 20.125,
            "hero_spots": [{"street": "flop", "params": {
                "gametype": "MTTGeneral", "depth": 20.125, "board": "AsKd2h"},
                "solver_hero_pos": "BTN"}],
            "solutions": [None],
        },
        session_runner=lambda _owner, call: call(),
    )
    answer = service.query_decision("42", {}, "flop")
    assert answer["status"] == "no_solution"
    assert answer["icm_postflop_chipev"] is True
    assert "chip EV" in answer["solver_context_warning"]


@pytest.mark.integration
def test_icm_resolution_marks_chipev_fallback_and_keeps_stack_order():
    seen = []
    def resolve(**kwargs):
        seen.append(kwargs)
        return {"gametype": "MTTGeneral", "depth": "20.125", "stacks": "",
                "approximation_note": "No ICM config"}
    service = HandAnalysisService(icm_resolver=resolve)
    result = service.resolve_icm([10, 20, 40, 5], phase="FT", players_at_table=4)
    assert result["status"] == "no_icm_config"
    assert result["solver_depth"] is None
    assert seen[0]["player_stacks"] == [10, 20, 40, 5]
    assert seen[0]["phase"] == "FT"


@pytest.mark.integration
def test_icm_resolution_exposes_exact_solver_configuration():
    service = HandAnalysisService(icm_resolver=lambda **_kw: {
        "gametype": "MTT1000PCT10", "depth": "30.125-20.125-10.125",
        "stacks": "30.125-20.125-10.125", "approximation_note": "nearest stack config",
    })
    result = service.resolve_icm([30, 20, 10], phase="PCT10")
    assert result["status"] == "ok"
    assert result["solver_gametype"] == "MTT1000PCT10"
    assert result["solver_depth"] == "30.125-20.125-10.125"
    assert result["solver_stacks"] == "30.125-20.125-10.125"
    assert result["approximation_note"] == "nearest stack config"


@pytest.mark.integration
def test_icm_resolution_reports_requested_near_bubble_stage():
    seen = []
    service = HandAnalysisService(icm_resolver=lambda **kwargs: (
        seen.append(kwargs) or {
            "gametype": "MTTGeneral_ICM8m1000PTBUBBLE152PT",
            "depth": "16.125", "stacks": "64.125-46.125",
            "approximation_note": "CO 80bb mapped to 64bb",
        }))
    result = service.resolve_icm([80, 46] + [None] * 6, phase="near bubble")
    assert seen[0]["phase"] == "near bubble"
    assert result["icm_requested_percent"] == 15.2
    assert result["solver_gametype"].endswith("BUBBLE152PT")


@pytest.mark.integration
def test_icm_resolution_requires_tournament_stage_before_matching_stacks():
    service = HandAnalysisService(icm_resolver=lambda **_kw: pytest.fail("resolver called"))
    result = service.resolve_icm([None, None, None, None, 80, 46, None, None])
    assert result["status"] == "needs_tournament_stage"
    assert result["player_stacks"] == [None, None, None, None, 80, 46, None, None]


@pytest.mark.integration
@pytest.mark.parametrize("stacks,table_size", [
    ([20, math.nan], 2), ([20, math.inf], 2), ([20, -math.inf], 2),
    ([20, -1], 2), ([20, 30, 40], 2), ([20, 30], 10),
    ([None, None], 2),
])
def test_icm_rejects_invalid_stacks_and_table_size_before_resolver(stacks, table_size):
    service = HandAnalysisService(icm_resolver=lambda **_kw: pytest.fail("resolver called"))
    assert service.resolve_icm(stacks, players_at_table=table_size)["status"] == "invalid_input"


@pytest.mark.integration
def test_icm_resolver_error_is_structured_without_leaking_message():
    service = HandAnalysisService(icm_resolver=lambda **_kw: (_ for _ in ()).throw(
        RuntimeError("private-credential")))
    result = service.resolve_icm([20, 30], phase="FT", players_at_table=2)
    assert result["status"] == "resolution_failed"
    assert "private-credential" not in str(result)


@pytest.mark.integration
def test_owner_session_uses_verified_id_and_always_clears(monkeypatch):
    calls = []
    monkeypatch.setitem(sys.modules, "src.gtow.credentials", SimpleNamespace(
        get_synced_credentials=lambda uid: (calls.append(("credentials", uid)) or
                                             SimpleNamespace(access_token="secret",
                                                             client_id="provider"))))
    monkeypatch.setitem(sys.modules, "src.gtow.api", SimpleNamespace(
        set_user_token=lambda *args: calls.append(("set", *args)),
        clear_user_token=lambda: calls.append(("clear",)),
    ))
    result = _run_with_owner_session("42", lambda: {"status": "ok"})
    assert result == {"status": "ok"}
    assert calls == [("credentials", 42), ("set", "secret", "provider", 42), ("clear",)]
    with pytest.raises(RuntimeError):
        _run_with_owner_session("42", lambda: (_ for _ in ()).throw(RuntimeError()))
    assert calls[-1] == ("clear",)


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


@pytest.mark.integration
@pytest.mark.parametrize(("prefix", "expected"), [
    ("F-F-R2", 3),
    ("", None),  # no target specified
    ("F-F-R2-F-F-F-F-R6", None),  # later orbit
])
def test_icm_resolution_targets_first_orbit_actor_only(prefix, expected):
    seen = {}
    service = HandAnalysisService(icm_resolver=lambda **kwargs: (
        seen.update(kwargs) or {"gametype": "MTTGeneral"}
    ))
    service.resolve_icm([None, None, 22, 14, 20, None, None, None], phase="stone bubble",
                        preflop_actions=prefix, average_stack_bb=17)
    assert seen.get("hero_index") == expected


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
    import asyncio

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
    import asyncio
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
