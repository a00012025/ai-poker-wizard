"""Online replay must preserve two distinct decisions and the short stack."""
import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.post_session.hand_analysis import HandAnalysisService
from src.hands import hh_deviation_check as checker
from src.solver import icm_modes


@pytest.mark.integration
def test_open_then_call_uses_one_unequal_chipev_tree(monkeypatch):
    from src.post_session.online import grade_online

    stacks = [30, 30, 30, 30, 16, 10, 25, 35]
    config = [f"{s}.125" for s in stacks]
    monkeypatch.setattr(icm_modes, "_game_modes_cache", [
        {"name": "MTTGeneral_8m", "game_modes": [
            {"depth": "10.125", "stacks": ["10.125"] * 8},
            {"depth": "30.125", "stacks": config},
        ]},
    ])
    def actions(**params):
        jam = params["preflop_actions"].endswith("R2")
        action = {"code": "RAI" if jam else "R2", "allin": jam, "betsize": "10" if jam else "2"}
        return {"next_actions": {"available_actions": [{"action": action}]}}

    def solve(**params):
        second = "RAI" in params["preflop_actions"]
        return {
            "game": {"active_position": "CO"},
            "players_info": [{"player": {"position": "CO"}, "range": [1.] * 169}],
            "action_solutions": [
                {"action": {"code": "F"}, "strategy": [float(second)] * 169, "evs": [0.] * 169},
                {"action": {"code": "C" if second else "R2", "betsize": "2"},
                 "strategy": [float(not second)] * 169, "evs": [-.3 if second else 1.] * 169},
            ],
        }
    monkeypatch.setattr(checker, "get_next_actions", actions)
    monkeypatch.setattr(checker, "get_spot_solution", solve)
    parsed = dict(hand_id="h1", gametype="MTTGeneral_ICM8m1000PTPCT25", game_format="mtt",
                  players_at_table=8, hero_position="CO", hero_hand="AhQs", effective_bb=10,
                  player_stacks=stacks, hero_starting_stack=16,
                  preflop_actions="F-F-F-F-R2-AI10-F-F-C", streets=[])
    result = grade_online({"parsed_hand": parsed, "hand": {"played_at": "2027-01-02T00:00:00Z"}})
    first, reply = result["solver_coverage"]
    assert [i["recorded_action"] for i in (first, reply)] == ["R2", "C"]
    assert first["solver_frequencies"]["R2"] == 1.0
    assert [i["approximate_ev_loss_bb"] for i in (first, reply)] == [0, .3]
    for node in (first, reply):
        assert node["solver_spot"]["stacks"] == "-".join(config)
        assert node["solver_gametype"] == "MTTGeneral_8m"
        assert node["ev_loss_bb"] is None and node["spot_leaf"]
    assert reply["solver_spot"]["preflop_actions"] == "F-F-F-F-R2-RAI-F-F"


def test_unknown_or_foreign_id_never_queries_provider():
    from src.post_session.online import call_online

    conn = SimpleNamespace(fetchrow=AsyncMock(return_value=None))
    result = asyncio.run(call_online(conn, "analyze_online_hand", {"hand_id":"foreign"},
                                     "42", HandAnalysisService(session_runner=lambda *_: pytest.fail())))
    assert result["status"] == "not_found"


@pytest.mark.integration
def test_74c0debb_preserves_cover_even_when_uninvolved_seats_change_order(monkeypatch):
    from src.post_session.online import grade_online
    from src.hands import hh_deviation_check

    def config(values):
        return {"depth": f"{values[0]}.125", "stacks": [f"{s}.125" for s in values]}

    close = config([34, 17, 16, 30, 29, 9, 21, 44])
    pair = config([9, 19, 17, 7, 13, 11, 30, 14])
    inverted = config([17, 15, 11, 36, 24, 16, 14, 18])
    far = config([50, 30, 40, 80, 60, 25, 35, 50])
    monkeypatch.setattr(icm_modes, "_game_modes_cache", [
        {"name": "MTTGeneral_8m", "game_modes": [config([10]*8), inverted, far, close, pair]},
    ])
    monkeypatch.setattr(hh_deviation_check, "get_spot_solution", lambda **kw: None)
    monkeypatch.setattr(hh_deviation_check, "get_next_actions", lambda **kw: None)
    hand = dict(hand_id="74c0debb", players_at_table=6, hero_position="LJ",
                hero_hand="AsKh", effective_bb=11.014, hero_starting_stack=15.72,
                player_stacks=[15.72, 35.814, 23.746, 11.014, 13.82, 17.72],
                preflop_actions="R2-F-F-AI10.914-F-F-C", streets=[])
    result = grade_online({"parsed_hand": hand, "hand": {"played_at": "2026-12-31T00:00:00Z"}})
    first, reply = result["solver_coverage"]
    assert first["solver_spot"]["stacks"] == "-".join(pair["stacks"])
    assert reply["ev_loss_bb"] is None and result["status"] == "ungraded"


@pytest.mark.integration
def test_list_only_recovery_validates_real_first_orbit_after_hero_fold(monkeypatch):
    from src.post_session.online import grade_online

    seats = ["CO", "BTN", "SB", "BB"]
    players = [{"position": pos, "stack": 20} for pos in seats]
    gps = [{"real_game": {"current_street": {"type": "PREFLOP"}, "players": players},
            "real_game_action": {"position": pos, "code": code}}
           for pos, code in zip(seats, ["F", "R2", "F", "C"])]
    data = {"id": "h2", "game_analysis": {"game_points": gps}}
    monkeypatch.setattr("src.post_session.online._get_with_retry",
                        lambda *_: SimpleNamespace(status_code=200, json=lambda: data))
    monkeypatch.setattr(checker, "get_spot_solution", lambda **kw: None)
    record = {"status": "detail_unavailable", "reason": "missing_detail",
              "hand": {"hand_id": "h2", "position": "CO", "total_players": 4,
                       "hero_hand": "AsKh", "preflop_depth_bb": 20,
                       "played_at": "2027-01-02T00:00:00Z"}}
    from src.post_session.online import OnlineTools
    tools = OnlineTools(AsyncMock(return_value=record), lambda: "42",
                        HandAnalysisService(session_runner=lambda owner, fn: fn()))
    detail = asyncio.run(tools.get_online_hand("h2", fetch_missing=True))
    assert len(detail["actions"]) == 4 and "solver_coverage" not in detail
    result = grade_online(record)
    decision, = result["solver_coverage"]
    assert decision["recorded_action"] == "F" and decision["ev_loss_bb"] is None
    data["id"] = "other"
    assert grade_online(record) == record
