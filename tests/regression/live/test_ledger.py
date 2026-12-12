import asyncio
import copy
import json
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock

from src.live import flow as live_flow
import pytest
from src.live.parser import parse_block

from src.telegram_bot import live as bot_live

from .examples import _LIVE_HAND1

pytestmark = pytest.mark.telegram


@pytest.mark.chat_contract
@pytest.mark.integration
def test_live_detail_uses_persisted_parsed_json_not_raw_reparse(live_bot):
    """Hand 4 used to change from Js8h to AA when reparsed."""
    bot, _, _ = live_bot
    hand_id = "live:2026-07-11:hand4"
    parsed = {"hero_hand": "Js8h", "hero_position": "BB", "effective_bb": 12,
              "preflop_actions": "F-F-F-F-F-F-C-X", "streets": []}
    stored = bot_live._decode_live_parsed_json(json.dumps(parsed))
    assert bot_live._decode_live_parsed_json("not json") is None
    context = {"validation": {"user_warning": "partial"}}
    manager = bot.session_manager = SimpleNamespace(
        analyze_parsed_hand=AsyncMock(return_value=context),
        coach_parsed_hand=AsyncMock(return_value="analysis"),
    )
    status = AsyncMock()
    response = asyncio.run(bot_live._analyze_stored_hand(bot,
        42, 7, hand_id, stored, status, "refresh-token", source="live"))
    manager.analyze_parsed_hand.assert_awaited_once_with(
        42, parsed, user_id=7, refresh_token="refresh-token")
    manager.coach_parsed_hand.assert_awaited_once()
    call = manager.coach_parsed_hand.await_args
    assert call.args == (42, context)
    assert "J♠️8♥️" in call.kwargs["hand_description"]
    assert status.await_count and hand_id in response
    assert "analysis" in response and "partial" in response


@pytest.mark.integration
def test_live_ledger_row_shapes():
    """Live decision rows carry source/grader/honesty + the same taxonomy
    columns online rows have (cross-source leaf equality is the contract)."""
    from src.live.flow import build_hand_rows
    devmap = {("preflop", 0): {"street": "preflop", "hero_action": "C",
                               "gto_action": "C", "hero_freq": 0.9, "gto_freq": 0.9,
                               "hero_action_label": "Call", "gto_action_label": "Call",
                               "all_freqs": {"C": 0.9}, "ev_loss": 0.0},
              ("turn", 0): {"street": "turn", "hero_action": "R3.35",
                            "gto_action": "R12.2", "hero_freq": 0.1, "gto_freq": 0.5,
                            "hero_action_label": "Bet 3.35bb",
                            "gto_action_label": "Bet 12.2bb",
                            "all_freqs": {}, "ev_loss": 0.14},
              ("river", 0): {"street": "river", "ungraded": True, "reason": "offrange"}}
    ts = datetime(2026, 7, 10, 12, 0, tzinfo=timezone.utc)
    hand_row, decs = build_hand_rows(_LIVE_HAND1, "live:2026-07-10:abc", ts,
                                     "raw text", devmap)
    assert hand_row["source"] == "live"
    assert hand_row["intent_tag"] == "uncertain"
    assert hand_row["boards"] == "Jd5d5h2s9h"
    assert round(hand_row["total_ev_loss_bb"], 2) == 0.14
    by_key = {(d["street"], d["decision_idx"]): d for d in decs}
    t = by_key[("turn", 0)]
    assert t["source"] == "live"; assert t["grader"] == "own_pipeline"
    assert t["spot_leaf"] == "turn:SRP:BBvEP:OOP:[x-x]:first_to_act"
    assert "chipev_grading" in t["approx_flags"]
    assert "live_phase_unknown" in t["approx_flags"]
    assert not t["excluded"]
    r0 = by_key[("river", 0)]
    assert r0["excluded"]                       # ungraded -> out of stats
    assert "unsolved:offrange" in r0["approx_flags"]
    r1 = by_key[("river", 1)]                         # no dev at all
    assert r1["excluded"]
    assert "unsolved:not_graded" in r1["approx_flags"]
    # confidence is REAL (§7.2): unrepaired parse -> 1.0
    assert t["confidence"] == 1.0


@pytest.mark.integration
def test_live_45bb_squeeze_large_preflop_size_snap_is_excluded():
    from src.live.flow import build_hand_rows

    raw = ("Eff 45bb btn r2 sb call Hero bb r7 Kh8s btn fold sb call\n"
           "5s8c2c x b8 call\n7s x b14 call\nTd x x")
    hand = parse_block(raw)
    assert hand.get("tournament_type") is None
    assert hand["preflop_actions"] == "F-F-F-F-F-R2-C-R7-F-C"
    assert [a["action"] for a in hand["streets"][0]["actions"]] == ["X", "R8", "C"]
    assert [a["action"] for a in hand["streets"][1]["actions"]] == ["X", "R14", "C"]
    assert [a["action"] for a in hand["streets"][2]["actions"]] == ["X", "X"]
    _row, decisions = build_hand_rows(
        hand, "live:45bb-squeeze", datetime(2026, 12, 6, tzinfo=timezone.utc),
        raw, {("preflop", 0): {"hero_action": "R10.3", "gto_action": "C",
                               "hero_freq": 0, "gto_freq": 1, "ev_loss": 0.071}})
    preflop = next(d for d in decisions if d["street"] == "preflop")
    assert "sizing_snap" in preflop["approx_flags"]
    assert preflop["excluded"] is True
    assert preflop["recorded_action"] == "R7"
    assert preflop["recorded_size_bb"] == 7.0


@pytest.mark.integration
def test_ungraded_live_node_preserves_queryable_solver_path():
    from src.live.flow import build_hand_rows

    raw = ("Eff 45bb btn r2 sb call Hero bb r7 Kh8s btn fold sb call\n"
           "5s8c2c x b8 call")
    hand = parse_block(raw)
    params = {"gametype": "MTTGeneral", "depth": 50.125,
              "preflop_actions": "F-F-F-F-F-R2.3-C-R10.3-F-C",
              "board": "5s8c2c", "flop_actions": "X"}
    _row, decisions = build_hand_rows(
        hand, "live:45bb-offrange", datetime(2026, 12, 6, tzinfo=timezone.utc),
        raw, {("flop", 0): {"ungraded": True, "reason": "offrange",
                             "solver_params": params}})
    flop = next(d for d in decisions if d["street"] == "flop")
    assert flop["excluded"] is True
    assert flop["solver_params"] == params
    assert flop["recorded_size_bb"] == 8.0


def test_depth_escalation_reports_retry_no_solution(monkeypatch):
    calls = []
    def fake_grade(hand):
        calls.append(hand["effective_bb"])
        return {("flop", 0): {"street": "flop", "ungraded": True,
                              "reason": "offrange" if len(calls) == 1 else "no_solution"}}

    monkeypatch.setattr(live_flow, "grade_hand", fake_grade)
    devmap, rescued, state = live_flow.grade_hand_with_escalation({"effective_bb": 45})
    assert calls == [45, 60.0, 80.0]
    assert rescued == set()
    assert devmap[("flop", 0)]["reason"] == "offrange"
    assert ("flop", 0) in state["no_solution_after_attempt_keys"]
    assert state["retry_trace"][("flop", 0)] == [
        {"depth_bb": 60.0, "status": "no_solution"},
        {"depth_bb": 80.0, "status": "no_solution"},
    ]


def test_depth_escalation_rescues_at_second_higher_depth(monkeypatch):
    calls = []
    def fake_grade(hand):
        depth = hand["effective_bb"]
        calls.append(depth)
        if depth == 45:
            return {("flop", 0): {"street": "flop", "ungraded": True,
                                  "reason": "offrange"}}
        if depth == 60:
            return {("flop", 0): {"street": "flop", "ungraded": True,
                                  "reason": "no_solution"}}
        return {("flop", 0): {"street": "flop", "hero_action": "X",
                              "gto_action": "X", "hero_freq": 1,
                              "gto_freq": 1, "ev_loss": 0}}

    monkeypatch.setattr(live_flow, "grade_hand", fake_grade)
    devmap, rescued, state = live_flow.grade_hand_with_escalation({"effective_bb": 45})
    assert calls == [45, 60.0, 80.0]
    assert rescued == {("flop", 0)}
    assert not devmap[("flop", 0)].get("ungraded", False)
    assert state["rescued_depths"][("flop", 0)] == 80.0
    assert state["retry_trace"][("flop", 0)][-1] == {
        "depth_bb": 80.0, "status": "solved"}


@pytest.mark.integration
def test_45bb_hand_graded_at_80bb_is_labeled_approximate_and_excluded():
    from src.live.flow import build_hand_rows

    raw = ("Eff 45bb btn r2 sb call Hero bb r7 Kh8s btn fold sb call\n"
           "5s8c2c x b8 call")
    hand = parse_block(raw)
    row, decisions = build_hand_rows(
        hand, "live:depth80", datetime(2026, 12, 6, tzinfo=timezone.utc), raw,
        {("flop", 0): {"hero_action": "R8", "gto_action": "X",
                        "hero_freq": 0.2, "gto_freq": 0.8, "ev_loss": 0.5}},
        {("flop", 0)},
        {"depth": 80, "rescued_depths": {("flop", 0): 80.0},
         "retry_trace": {("flop", 0): [
             {"depth_bb": 60, "status": "no_solution"},
             {"depth_bb": 80, "status": "solved"}]}})
    flop = next(d for d in decisions if d["street"] == "flop")
    assert "depth_escalated:80" in flop["approx_flags"]
    assert "depth_escalation_large_gap" in flop["approx_flags"]
    assert flop["excluded"] is True
    assert flop["depth_retry_trace"][-1]["status"] == "solved"
    assert row["total_ev_loss_bb"] == 0


def test_live_confidence_reflects_repairs():
    """§5.2/§7.2 誠實層: a repaired live parse is a less certain judgment —
    confidence drops 0.1 per visible repair (floor 0.6), never a nominal 1.0."""
    from src.live.flow import build_hand_rows
    ts = datetime(2026, 7, 10, 12, 0, tzinfo=timezone.utc)
    hand = copy.deepcopy(_LIVE_HAND1)
    hand["_repairs"] = ["HU pot 動作歸屬修補", "花色補全（rainbow）"]
    _, decs = build_hand_rows(hand, "live:x", ts, "raw", {})
    assert decs, "expected decision rows"
    assert all(d["confidence"] == 0.8 for d in decs), f"2 repairs -> 0.8, got {decs[0]['confidence']}"
    hand["_repairs"] = ["r"] * 9
    _, decs = build_hand_rows(hand, "live:x", ts, "raw", {})
    assert all(d["confidence"] == 0.6 for d in decs), "floor at 0.6"


@pytest.mark.integration
def test_missing_token_size_excludes_live_decisions_from_stats():
    """An attributable but unsized action stays reviewable while §5.2
    excludes every dependent decision from EV statistics."""
    from src.live.flow import build_hand_rows

    hand = copy.deepcopy(_LIVE_HAND1)
    hand["_parse_flags"] = ["preflop:UTG+1:size_missing"]
    _, decs = build_hand_rows(
        hand, "live:unsized", datetime(2026, 7, 10, tzinfo=timezone.utc),
        "raw", {})
    assert decs
    assert all(d["excluded"] for d in decs)
    assert all(d["confidence"] == 0.5 for d in decs)
    assert all("parse_uncertain" in d["approx_flags"] for d in decs)


@pytest.mark.integration
def test_shared_drill_url_policy():
    """Standard preflop families share GTOW enum shortcuts."""
    from src.training.trainer_url import drill_url_for_spot
    from src.live.flow import drill_url_for
    from src.ledger.spot_leaderboard import _drill_url
    # a leaderboard row and a live decision describing the SAME spot
    row = {"spot_category": "RFI", "spot_leaf": "BTN_RFI", "hero_pos": "BTN",
           "hero_cat": "LP", "villain_cat": None, "ip_oop": None}
    dec = {"spot_category": "RFI", "position": "BTN", "hero_cat": "LP",
           "villain_cat": None, "ip_oop": None, "pot_type": None, "eff_stack": None}
    u_row = _drill_url(row, None)
    u_dec = drill_url_for(dec)
    assert u_row and u_dec
    assert u_row == u_dec
    assert "fh_hero=BTN" in u_row
    assert "fh_actions=vsSRP" in drill_url_for({**dec, "spot_category": "vsOpen"})
    # postflop/cold spots require a source hand; unsupported category -> None
    u_pf = drill_url_for_spot("flop", hero_cat="BB", villain_cat="LP",
                              ip_oop="OOP", pot_type="SRP")
    assert u_pf == None
    assert drill_url_for_spot("vs3bet", hero_cat="BB")
    assert drill_url_for_spot("discarded") == None
