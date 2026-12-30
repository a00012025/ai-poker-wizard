import copy
import json
from unittest.mock import Mock

import pytest

from src.gtow import api as gto_api
from src.gtow.action_resolver import resolve_actions_for_deviation
from src.hands import hh_deviation_check as checker
from src.live import flow as live_flow
from src.live import grading
from src.live.grading import _resolve_live_icm_params, grade_hand
from src.live.parser import parse_block
from src.live.report import render_session_page
from src.solver import icm_modes
from src.solver.analyze_hand import analyze_hand_full
from src.solver.tree_policy import UnsupportedSolutionSize

from .examples import _street, ledger_rows, parsed_hand


@pytest.mark.integration
def test_live_hu_grading_uses_real_pot_fraction_like_review_link(monkeypatch):
    """Session 19 Hand 9: grader and GTOW review URL must snap the river bet
    from the same 2/7-pot signal instead of absolute bb on different trees."""
    hand = parsed_hand(
        25, "BB", "Ts9h", "F-F-F-F-F-F-R2-C",
        _street("Qc9cJs", ("SB", "R1"), ("BB", "C")),
        _street("6d", ("SB", "X"), ("BB", "X")),
        _street("9s", ("SB", "R2"), ("BB", "R5"), ("SB", "F")),
    )
    check = Mock(return_value=[])
    monkeypatch.setattr(checker, "check_hand", check)
    grade_hand(hand)
    river = check.call_args.args[0]["streets"][2]["actions"]
    assert abs(river[0]["pot_fraction"] - 2 / 7) < 1e-9
    assert abs(river[1]["pot_fraction"] - 3 / 11) < 1e-9


@pytest.mark.integration
def test_live_icm_grade_passes_partial_stacks_and_average_to_solver(monkeypatch):
    client = Mock()
    hand = parse_block("Icm 30% avg 25bb hero has 28bb hj open ATo btn has 14bb all in hero call",
                       client=client)
    client.responses.parse.assert_not_called()
    assert hand["phase"] == "30%" and hand["preflop_actions"] == "F-F-F-R2-F-AI14-F-F-C"
    find = Mock(return_value={
        "gametype": "MTTGeneral_ICM8m1000PTPCT25",
        "depth": "25.125", "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125",
        "solver_average_bb": 25, "approximation_note": "metadata avg 25",
    })
    check = Mock(return_value=[{"street": "preflop", "hero_action": "C"}])
    monkeypatch.setattr(icm_modes, "find_icm_params", find)
    monkeypatch.setattr(checker, "check_hand", check)
    devmap = grade_hand(hand)
    assert find.call_args.kwargs["average_stack_bb"] == 25
    assert find.call_args.kwargs["player_stacks"] == [None, None, None, 28, None, 14, None, None]
    assert find.call_args.kwargs["players_remaining_percent"] == 30
    assert check.call_args.kwargs["icm_params"]["solver_average_bb"] == 25
    assert devmap[("preflop", 0)]["hero_action"] == "C"
    assert hand["_icm_params"]["solver_average_bb"] == 25

    _hand_row, decisions = ledger_rows(hand)
    preflop = [decision for decision in decisions if decision["street"] == "preflop"]
    assert preflop
    assert "icm_grading" in preflop[0]["approx_flags"]
    assert "icm_partial_stack_distribution" in preflop[0]["approx_flags"]
    assert "live_phase_unknown" not in preflop[0]["approx_flags"]
    assert preflop[0]["gametype"] == "MTTGeneral_ICM8m1000PTPCT25"


@pytest.mark.parametrize("hero,line,expected", [
    ("SB", "F-F-F-F-F-F-F-F", "MTTGeneral"),
    ("BB", "F-F-F-F-F-F-C-X", "MTTGeneral"),
    ("BB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
])
@pytest.mark.integration
def test_live_grading_and_ledger_agree_on_blind_tree(monkeypatch, hero, line, expected):
    calls = []
    monkeypatch.setattr(checker, "get_next_actions", Mock(return_value={"next_actions": {"available_actions": []}}))
    monkeypatch.setattr(checker, "get_spot_solution", lambda **params: calls.append(params))
    hand = parsed_hand(14, hero, "AsKh", line, gametype="MTTGeneral")
    _, decisions = ledger_rows(hand, grade_hand(hand))
    assert calls[0]["gametype"] == expected
    assert decisions[0]["gametype"] == expected


def test_live_decision_metadata_reports_selected_solution_family():
    hand = parsed_hand(
        20, "BB", "AsKh", "F-F-F-F-F-R2-F-C",
        _street("Ts8s2c", ("BB", "X")),
        gametype="MTTGeneral",
    )
    _row, decisions = ledger_rows(hand)
    assert decisions
    assert all(d["gametype"] == "MTTMRonlyGeneral" for d in decisions)

    hand["tournament_type"] = "icm"
    hand["_icm_params"] = {"gametype": "MTTGeneral", "depth": 20.125,
                           "stacks": ""}
    _row, fallback = ledger_rows(hand)
    assert all(d["gametype"] == "MTTMRonlyGeneral" for d in fallback)
    assert all(d["strategy_context"] == "chipev" for d in fallback)
    assert all("icm_unavailable_chipev" in d["approx_flags"] for d in fallback)


@pytest.mark.integration
def test_live_squeeze_fold_report_preserves_both_preflop_decisions(monkeypatch):
    """Reported 65dd hand: the offrange fold must not disappear behind the call."""
    raw = "Eff 27bb lj r2 hero co call 6d5d btn r7 lj fold hero fold"
    monkeypatch.setattr("src.gtow.solution_url.build_last_hero_hand_url", lambda *_: None)
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation", lambda _hand: ({
        ("preflop", 0): {"hero_action": "C", "gto_action": "F", "hero_freq": 0,
                           "gto_freq": 1, "ev_loss": 0.097,
                           "hero_action_label": "Call", "gto_action_label": "Fold"},
        ("preflop", 1): {"ungraded": True, "reason": "offrange"},
    }, {}))
    fresh = live_flow.process_batch(raw, "2026-10-03", progress=lambda _msg: None)
    assert fresh["hands"][0]["decisions"][1]["taken_label"] == "Fold"
    assert fresh["totals"]["decisions"] == 2
    assert fresh["totals"]["graded"] == 1
    entry = fresh["hands"][0]
    row = entry["hand_row"]
    assert (row["hero_hand"], row["position"], row["preflop_depth_bb"]) == ("6d5d", "CO", 27)
    assert [d["taken_code"] for d in entry["dec_rows"]] == ["C", "F"]
    fold = entry["dec_rows"][1]
    assert fold["excluded"] and fold["ev_loss_bb"] is None
    before = copy.deepcopy(fresh)
    html = render_session_page(fresh)[0]
    assert "Call → Fold" in html and "☑️ preflop Call" in html
    assert "preflop 起未評分" in html and "Fold（未評分）" in html
    assert fresh == before


@pytest.mark.parametrize("surface", ["live", "coach", "review_url"])
@pytest.mark.integration
def test_live_c15e5dccf5_matches_same_hj_decision_across_surfaces(monkeypatch, surface):
    """Reviewing the fold must preserve the actual 14bb actor facing LJ."""
    hand = parse_block(
        "Icm stone bubble avg 17bb, Lj has 22bb hero hj has 14bb co has 20bb "
        "Lj r2 hero hj fold AJo"
    )

    class Matched(Exception):
        pass

    def capture(**kwargs):
        assert kwargs["player_stacks"] == [None, None, 22, 14, 20, None, None, None]
        assert kwargs["average_stack_bb"] == 17
        assert kwargs["preflop_actions"] == "F-F-R2"
        assert kwargs["hero_index"] == 3
        raise Matched

    monkeypatch.setattr(icm_modes, "find_icm_params", capture)
    with pytest.raises(Matched):
        if surface == "live":
            _resolve_live_icm_params(hand)
        elif surface == "coach":
            analyze_hand_full(hand)
        else:
            resolve_actions_for_deviation(hand, "preflop", 0)


@pytest.mark.integration
def test_single_size_text_grading_keeps_tree_through_turn_and_retries(monkeypatch):
    hand = parsed_hand(
        25, "BTN", "AsKh", "F-F-R2-F-F-C-F-F",
        _street("Qc7s5s", ("LJ", "X"), ("BTN", "X")),
        _street("7d", ("LJ", "R1.6"), ("BTN", "C")),
    )
    calls = []

    def branches(**params):
        calls.append(params)
        return {"next_actions": {"available_actions": []}}

    monkeypatch.setattr(live_flow, "parse_block", lambda _: hand)
    monkeypatch.setattr(checker, "get_next_actions", branches)
    monkeypatch.setattr(checker, "get_spot_solution", lambda **params: calls.append(params))
    entry, = live_flow.process_batch("25bb LJ open BTN call", solution_size="single")["hands"]
    assert entry["ok"]
    assert json.loads(entry["hand_row"]["parsed_json"])["solution_size"] == "single"
    assert {row["gametype"] for row in entry["dec_rows"]} == {"MTTGeneral_8m"}
    assert any(p.get("board") == "Qc7s5s7d" and p["flop_actions"] == "X-X"
               and p["turn_actions"] == "R1.6" for p in calls)
    assert min(p["depth"] for p in calls) == 25.125 < max(p["depth"] for p in calls)
    for params in calls:
        assert params["gametype"] == "MTTGeneral_8m"
        assert params["stacks"] == "-".join([str(params["depth"])] * 8)


@pytest.mark.integration
def test_text_grading_rejects_unknown_solution_before_solver(monkeypatch):
    hand = parsed_hand(25, "BTN", "AsKh", "F-F-R2-F-F-C-F-F")
    monkeypatch.setattr(live_flow, "parse_block", lambda _: hand)
    monkeypatch.setattr(grading, "grade_hand", lambda _: pytest.fail("queried a different tree"))
    with pytest.raises(UnsupportedSolutionSize):
        live_flow.process_batch("25bb LJ open BTN call", solution_size="unknown")


@pytest.mark.integration
@pytest.mark.parametrize("in_range", [True, False])
def test_text_auto_selects_single_and_never_escalates_asymmetric_tree(monkeypatch, in_range):
    stacks = [f"{v}.125" for v in (48, 16, 18, 28, 63, 71, 33, 83)]
    monkeypatch.setattr(icm_modes, "_game_modes_cache", [
        {"name": "MTTGeneral_8m", "game_modes": [{"depth": stacks[0], "stacks": stacks}]},
    ])
    action = {"code": "RAI", "allin": True, "betsize": "63"}
    solution = {
        "game": {"active_position": "CO"},
        "players_info": [{"player": {"position": "CO"}, "range": [float(in_range)] * 169}],
        "action_solutions": [
            {"action": action, "strategy": [0.0] * 169, "evs": [1.0] * 169},
            {"action": {"code": "C"}, "strategy": [1.0] * 169, "evs": [2.0] * 169},
        ],
    }
    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **kw: solution)
    monkeypatch.setattr(checker, "get_spot_solution", lambda **kw: solution)
    def next_actions(**params):
        choices = [{"action": action}]
        if params["preflop_actions"] == "F":
            choices = [{"action": dict(action, betsize="16")},
                       {"action": {"code": "R12", "allin": False, "betsize": "12"}}]
        return {"next_actions": {"available_actions": choices}}

    monkeypatch.setattr(checker, "get_next_actions", next_actions)
    batch = live_flow.process_batch("+1 all in 13bb lj has 50bb call hero co has 65bb all in ako")
    entry, = batch["hands"]
    assert entry["ok"]
    parsed = json.loads(entry["hand_row"]["parsed_json"])
    assert parsed["solution_size"] == "single" and parsed["_single_stack_note"]
    row, = entry["dec_rows"]
    assert row["solver_params"] == {
        "gametype": "MTTGeneral_8m", "depth": 48.125, "stacks": "-".join(stacks),
        "preflop_actions": "F-RAI-C-F",
    }
    assert not entry["depth_escalation"]["attempted"]
    assert row["excluded"] and "single_stack_approximation" in row["approx_flags"]
    assert row["ev_loss_bb"] == (1.0 if in_range else None)
    report = render_session_page(batch)[0]
    assert parsed["_single_stack_note"] in report
    assert ("❌ preflop" in report) == in_range
    assert "❌ 錯誤 1" not in report
    assert not batch["totals"]["graded"] and not batch["queue"]
    assert not batch["totals"]["mistakes"]
    assert entry["decisions"][0]["ev_loss"] is None


@pytest.mark.parametrize("players,hero,actions,expected", [
    (7, "UTG", "R2-F-F-F-F-F-F", "F"),
    (9, "UTG+2", "F-R2-C-F-F-F-F-F-F", "R2"),
])
def test_single_live_seat_mapping_uses_same_actor_as_distribution(monkeypatch, players, hero, actions, expected):
    calls = []
    monkeypatch.setattr(checker, "get_spot_solution", lambda **kw: calls.append(kw))
    monkeypatch.setattr(checker, "get_next_actions",
                        lambda **kw: {"next_actions": {"available_actions": []}})
    checker.check_hand({
        "num_players": players, "hero_position": hero, "hero_hand": "AsKh",
        "preflop_actions": actions, "solution_size": "single", "effective_bb": 30,
    })
    assert calls[0]["preflop_actions"] == expected


_HAND_14 = """Hero co has 30bb r2 AsKc Bb has 10bb call
9s8c6h x x
5c x x
4d x x"""


@pytest.mark.integration
def test_hand_14_single_size_correction_replaces_equal_stack_grade(monkeypatch):
    stacks = [f"{v}.125" for v in (17, 8, 29, 26, 32, 14, 23, 11)]
    monkeypatch.setattr(icm_modes, "_game_modes_cache", [
        {"name": "MTTGeneral_8m", "game_modes": [
            {"depth": "10.125", "stacks": ["10.125"] * 8},
            {"depth": stacks[0], "stacks": stacks},
        ]},
    ])
    action = {"code": "R2", "allin": False, "betsize": "2"}
    solution = {
        "game": {"active_position": "CO"},
        "players_info": [{"player": {"position": "CO"}, "range": [1.] * 169}],
        "action_solutions": [
            {"action": action, "strategy": [1.] * 169, "evs": [1.] * 169},
            {"action": {"code": "RAI"}, "strategy": [0.] * 169, "evs": [0.] * 169},
        ],
    }
    monkeypatch.setattr(checker, "get_next_actions", lambda **kw: {
        "next_actions": {"available_actions": [{"action": action}]}})
    monkeypatch.setattr(checker, "get_spot_solution", lambda **kw: None if kw.get("board") else solution)
    entry = live_flow.process_resend_block(_HAND_14)
    parsed = json.loads(entry["hand_row"]["parsed_json"])
    assert parsed["players_at_table"] == 8
    assert parsed["hero_position"] == "CO" and parsed["hero_hand"] == "AsKc"
    assert parsed["player_stacks"] == [None] * 4 + [30, None, None, 10]
    assert parsed["preflop_actions"] == "F-F-F-F-R2-F-F-C"
    assert entry["hand_row"]["boards"] == "9s8c6h5c4d"
    assert [[(a["position"], a["action"]) for a in s["actions"]]
            for s in parsed["streets"]] == [[("BB", "X"), ("CO", "X")]] * 3
    assert not parsed.get("_solver_assumptions")
    rows = entry["dec_rows"]
    assert [r["street"] for r in rows] == ["preflop", "flop", "turn", "river"]
    assert all(r["excluded"] and r["solver_params"]["stacks"] == "-".join(stacks) for r in rows)
    assert rows[0]["best_code"] == rows[0]["taken_code"] == "R2"
    report = render_session_page({"hands": [entry], "totals": {"hands": 1, "decisions": 4}})[0]
    assert "翻前近似解" not in report and parsed["_single_stack_note"] in report
    old = {"ok": True, "dec_rows": [{"ev_loss_bb": 1.0}]}
    assert live_flow.resend_entry_can_replace(old, entry)
    assert not live_flow.resend_entry_can_replace(entry, {"ok": True, "dec_rows": rows[1:]})
    assert not live_flow.resend_entry_can_replace(old, live_flow.process_resend_block(
        _HAND_14.replace("r2", "open")))


@pytest.mark.integration
def test_hand_14_opponent_stack_alone_requests_hero_before_grading(monkeypatch):
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation",
                        lambda _: pytest.fail("BB stack used as Hero depth"))
    batch = live_flow.process_batch(_HAND_14.replace("has 30bb ", ""))
    entry, = batch["hands"]
    assert not entry["ok"] and not batch["queue"]
    assert "Hero" in render_session_page(batch)[0]
    assert "Hero" in live_flow.resend_failure_message(13, entry)


def test_compact_hero_stack_precedes_later_opponent_amount():
    parsed = parse_block(_HAND_14.replace("has 30bb", "30bb"))
    assert parsed["effective_bb"] == 30
    assert parsed["player_stacks"][4:] == [30, None, None, 10]


@pytest.mark.integration
def test_bubble_four_bet_fold_grades_shove_and_reports_played_size(monkeypatch):
    raw = ("icm near bubble hero +1 has 37bb btn has 45bb. "
           "hero +1 r2 AQo btn r6.5 hero r14 btn all in hero fold")
    mode = "MTTGeneral_ICM8m1000PTBUBBLE152PT"
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [{
        "name": mode, "players": 8,
        "info": {"tournament_phase": "BUBBLELATE", "tournament_players": 1000, "players_remaining": 152},
        "game_modes": [{"depth": "30.125", "info": {"avg_stack": 30},
                        "stacks": [f"{v}.125" for v in (30, 37, 30, 30, 30, 45, 30, 30)]}],
    }])
    prefix = "F-R2-F-F-F-R6-F-F"
    final = prefix + "-R12-RAI"

    def raise_action(size):
        return {"code": f"R{size}", "betsize": size, "allin": False, "display_name": "RAISE"}

    def next_actions(preflop_actions, **kw):
        menu = {
            "F": raise_action(2), "F-R2-F-F-F": raise_action(6), prefix: raise_action(13),
            prefix + "-R12": {"code": "RAI", "betsize": 45, "allin": True},
        }
        return {"next_actions": {"available_actions": [{"action": menu[preflop_actions]}]}}

    def solution(preflop_actions, gametype, **kw):
        if gametype != mode:
            return None
        action = {"F": raise_action(2), prefix: raise_action(12), final: {"code": "F"}}[preflop_actions]
        return {
            "players_info": [{"player": {"position": "UTG+1"}, "range": [1.] * 169}],
            "action_solutions": [
                {"action": action, "strategy": [1.] * 169, "evs": [1.] * 169},
                {"action": {"code": "C"}, "strategy": [0.] * 169, "evs": [0.] * 169},
            ],
        }

    monkeypatch.setattr(checker, "get_next_actions", next_actions)
    monkeypatch.setattr(checker, "get_spot_solution", solution)
    monkeypatch.setattr("src.gtow.solution_url.build_last_hero_hand_url", lambda *_: None)
    batch = live_flow.process_batch(raw)
    entry, = batch["hands"]
    parsed = json.loads(entry["hand_row"]["parsed_json"])
    assert (parsed["players_at_table"], parsed["hero_position"], parsed["hero_hand"]) == (8, "UTG+1", "AQo")
    assert parsed["player_stacks"] == [None, 37, None, None, None, 45, None, None]
    assert parsed["preflop_actions"] == "F-R2-F-F-F-R6.5-F-F-R14-AI45-F"
    rows = entry["dec_rows"]
    assert [row["solver_action"] for row in rows] == ["R2", "R12", "F"]
    assert rows[-1]["solver_params"]["preflop_actions"] == final
    assert batch["totals"]["graded"] == 3
    report = render_session_page(batch)[0]
    assert "RAISE 2bb → RAISE 14bb → Fold" in report
    assert "現場賽段未知" not in report
