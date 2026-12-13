import asyncio
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest

from src.ledger.spot_leaderboard import _drill_url
from src.live import grading
from src.live.flow import LIVE_DEC_COLS, drill_url_for, write_hand
from src.live.parser import parse_block
from src.live.report import decode_parsed_hand
from src.training.trainer_url import drill_url_for_spot

from .examples import _LIVE_HAND1, ledger_rows

pytestmark = pytest.mark.telegram


@pytest.mark.chat_contract
@pytest.mark.integration
def test_live_detail_uses_persisted_parsed_json_not_raw_reparse(callback):
    """Hand 4 used to change from Js8h to AA when reparsed."""
    bot, _, telegram, click = callback
    hand_id = "live:2026-07-11:hand4"
    parsed = {"hero_hand": "Js8h", "hero_position": "BB", "effective_bb": 12,
              "preflop_actions": "F-F-F-F-F-F-C-X", "streets": []}
    bot.db.pool.fetchrow = AsyncMock(return_value={"parsed_json": json.dumps(parsed), "raw_text": "AA"})
    context = {"validation": {"user_warning": "partial"}}
    manager = bot.session_manager = SimpleNamespace(
        hand_contexts={}, pending_images={}, analyze_parsed_hand=AsyncMock(return_value=context),
        coach_parsed_hand=AsyncMock(return_value="analysis"),
    )
    click(f"lvd:{hand_id}")
    manager.analyze_parsed_hand.assert_awaited_once_with(
        99, parsed, user_id=556028753, refresh_token="owner-db-refresh")
    manager.coach_parsed_hand.assert_awaited_once()
    call = manager.coach_parsed_hand.await_args
    assert call.args == (99, context)
    assert "J♠️8♥️" in call.kwargs["hand_description"]
    response = telegram.bot.send_message.await_args.args[1]
    assert telegram.bot.send_message.return_value.edit_text.await_count and hand_id in response
    assert "analysis" in response and "partial" in response


def test_invalid_record_cannot_substitute_for_parsed_hand():
    assert decode_parsed_hand("not json") == {}


@pytest.mark.integration
def test_live_ledger_row_shapes():
    devmap = {
        ("preflop", 0): {"hero_action": "C", "gto_action": "C", "hero_freq": 0.9, "ev_loss": 0},
        ("turn", 0): {"hero_action": "R3.35", "gto_action": "R12.2", "hero_freq": 0.1, "ev_loss": 0.14},
        ("river", 0): {"ungraded": True, "reason": "offrange"},
    }
    hand_row, decs = ledger_rows(_LIVE_HAND1, devmap, raw="raw text")
    assert hand_row["source"] == "live"
    assert hand_row["intent_tag"] == "uncertain"
    assert hand_row["boards"] == "Jd5d5h2s9h"
    assert round(hand_row["total_ev_loss_bb"], 2) == 0.14
    by_key = {(d["street"], d["decision_idx"]): d for d in decs}
    t = by_key[("turn", 0)]
    assert (t["source"], t["grader"]) == ("live", "own_pipeline")
    assert t["spot_leaf"] == "turn:SRP:BBvEP:OOP:[x-x]:first_to_act"
    assert {"chipev_grading", "live_phase_unknown"} <= set(t["approx_flags"])
    assert not t["excluded"] and t["confidence"] == 1.0
    for index, reason in enumerate(["offrange", "not_graded"]):
        row = by_key["river", index]
        assert row["excluded"] and f"unsolved:{reason}" in row["approx_flags"]


@pytest.mark.integration
def test_live_45bb_squeeze_large_preflop_size_snap_is_excluded():
    raw = ("Eff 45bb btn r2 sb call Hero bb r7 Kh8s btn fold sb call\n"
           "5s8c2c x b8 call\n7s x b14 call\nTd x x")
    hand = parse_block(raw)
    assert hand.get("tournament_type") is None
    assert hand["preflop_actions"] == "F-F-F-F-F-R2-C-R7-F-C"
    assert [[a["action"] for a in st["actions"]] for st in hand["streets"]] == [
        ["X", "R8", "C"], ["X", "R14", "C"], ["X", "X"],
    ]
    params = {"gametype": "MTTGeneral", "depth": 50.125, "board": "5s8c2c",
              "preflop_actions": "F-F-F-F-F-R2.3-C-R10.3-F-C", "flop_actions": "X"}
    _, decisions = ledger_rows(hand, {
        ("preflop", 0): {"hero_action": "R10.3", "gto_action": "C",
                         "hero_freq": 0, "gto_freq": 1, "ev_loss": 0.071},
        ("flop", 0): {"ungraded": True, "reason": "offrange", "solver_params": params},
    }, raw=raw)
    preflop, flop = decisions[:2]
    assert "sizing_snap" in preflop["approx_flags"] and preflop["excluded"]
    assert (preflop["recorded_action"], preflop["recorded_size_bb"]) == ("R7", 7.0)
    assert flop["excluded"] and flop["recorded_size_bb"] == 8.0
    assert flop["solver_params"] == params


@pytest.mark.parametrize("depth, outcomes", [
    (45, [(60, "no_solution"), (80, "solved")]),
    (45, [(60, "no_solution"), (80, "no_solution")]),
    (15, [(17, "failed")]),
    (100, []),
])
def test_escalation_replaces_only_solved_nodes(monkeypatch, depth, outcomes):
    key = ("flop", 0)
    base = {"ungraded": True, "reason": "offrange"}
    answers = [{key: base}]
    for _, status in outcomes:
        if status == "failed":
            answers.append(RuntimeError("provider down"))
        else:
            answers.append({key: {"ungraded": status != "solved", "reason": status}})
    grade = Mock(side_effect=answers)
    monkeypatch.setattr(grading, "grade_hand", grade)
    devmap, history = grading.grade_hand_with_escalation({"effective_bb": depth})
    assert [call.args[0]["effective_bb"] for call in grade.call_args_list] == [depth, *[d for d, _ in outcomes]]
    assert history.get(key, []) == [{"depth_bb": d, "status": s} for d, s in outcomes]
    if outcomes and outcomes[-1][1] == "solved":
        assert not devmap[key]["ungraded"]
    else:
        assert devmap[key] == base


@pytest.mark.integration
def test_45bb_hand_graded_at_80bb_is_labeled_approximate_and_excluded():
    hand = dict(_LIVE_HAND1, effective_bb=45)
    history = {("flop", 0): [{"depth_bb": 60, "status": "no_solution"},
                              {"depth_bb": 80, "status": "solved"}]}
    dev = {"hero_action": "R8", "gto_action": "X", "hero_freq": 0.2, "gto_freq": 0.8, "ev_loss": 0.5}
    row, decisions = ledger_rows(hand, {("flop", 0): dev}, history=history)
    flop = next(d for d in decisions if d["street"] == "flop")
    assert "depth_escalated:80" in flop["approx_flags"]
    assert "depth_escalation_large_gap" in flop["approx_flags"]
    assert flop["excluded"] is True
    assert flop["depth_retry_trace"][-1]["status"] == "solved"
    assert row["total_ev_loss_bb"] == 0


@pytest.mark.parametrize("repairs,expected", [(2, 0.8), (9, 0.6)])
def test_repair_confidence_has_a_floor(repairs, expected):
    _, decs = ledger_rows(dict(_LIVE_HAND1, _repairs=["r"] * repairs))
    assert {row["confidence"] for row in decs} == {expected}


def test_missing_token_size_excludes_live_decisions_from_stats():
    hand = dict(_LIVE_HAND1, _parse_flags=["preflop:UTG+1:size_missing"])
    _, decs = ledger_rows(hand)
    assert {row["confidence"] for row in decs} == {0.5}
    assert all(d["excluded"] and "parse_uncertain" in d["approx_flags"] for d in decs)


@pytest.mark.integration
def test_shared_drill_url_policy():
    """Standard preflop families share GTOW enum shortcuts."""
    spot = dict(spot_category="RFI", spot_leaf="BTN_RFI", hero_cat="LP")
    url = drill_url_for(dict(spot, position="BTN"))
    assert url == _drill_url(dict(spot, hero_pos="BTN"), None)
    assert "fh_hero=BTN" in url


@pytest.mark.parametrize("category,supported", [("flop", False), ("vs3bet", True), ("discarded", False)])
def test_trainer_shortcuts_require_supported_preflop_category(category, supported):
    assert bool(drill_url_for_spot(category, hero_cat="BB")) is supported


def test_decision_batch_preserves_order_and_json():
    conn = AsyncMock()
    rows = [
        {"decision_idx": i, "approx_flags": ["offrange"], "spot_keys": [f"hand-{i}"]}
        for i in (2, 0, 1)
    ]
    asyncio.run(write_hand(conn, {"gtow_hand_id": "live:1"}, rows))
    conn.executemany.assert_awaited_once()
    values = conn.executemany.await_args.args[1]
    stored = [dict(zip(LIVE_DEC_COLS, row)) for row in values]
    assert [r["decision_idx"] for r in stored] == [2, 0, 1]
    for original, record in zip(rows, stored, strict=True):
        for field in ("approx_flags", "spot_keys"):
            assert json.loads(record[field]) == original[field]
