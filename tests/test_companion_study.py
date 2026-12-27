import asyncio

import pytest

from src.companion import study
from src.companion.errors import InputError
from src.solver.strategy import HAND_TO_169


@pytest.mark.parametrize("path, body", [
    ("/study/analyze", {"text": "BB AQs", "answer": " "}),
    ("/study/analyze", {"text": [], "answer": "call"}),
    ("/study/followup", {"text": "BB AQs", "answer": "call"}),
    ("/study/analyze", {"text": "x" * 12_001, "answer": "call"}),
])
def test_require_recall_before_any_provider_access(path, body):
    with pytest.raises(InputError):
        asyncio.run(study.handle(None, 41, path, body))


@pytest.mark.parametrize("field", ["text", "answer", "question"])
def test_stop_before_restoring_credentials_for_an_active_decision(field):
    body = dict(text="CO 25bb AhKh", answer="我會過牌", question="有什麼建議？")
    body[field] += " 現在輪到我"
    path = "/study/followup" if field == "question" else "/study/analyze"
    with pytest.raises(InputError, match="完成牌局"):
        asyncio.run(study.handle(None, 41, path, body))


def test_same_street_unavailable_node_does_not_shift_combo_evs_or_hide_icm_fallback():
    def values(n):
        rows = [0.] * 169
        rows[HAND_TO_169["AQs"]] = n
        return rows

    spot = {"street": "preflop", "solver_hero_pos": "BB",
            "params": {"gametype": "MTTGeneral", "depth": 25.125}}
    solution = {
        "players_info": [{"player": {"position": "BB"}, "range": values(1)}],
        "action_solutions": [
            {"action": {"code": "F"}, "evs": values(0), "strategy": values(.002)},
            {"action": {"code": "C"}, "evs": values(1.7), "strategy": values(.998)},
        ],
    }
    context = {
        "hand": {"hero_hand": "AsQs"}, "hero_spots": [spot, spot],
        "is_icm": True, "solutions": [None, solution],
    }
    first, second = study.decisions(context)
    assert not first["actions"] and first["note"]
    assert first["label"] != second["label"]
    assert "ICM" in second["note"]
    assert [(row["ev"], row["frequency"]) for row in second["actions"]] == [(0, .002), (1.7, .998)]
    solution["players_info"][0]["range"] = values(0)
    assert study.decisions(context)[1]["actions"] == []


def test_postflop_keeps_exact_combo_ev_with_missing_display_size():
    from src.solver.strategy import combo_index_for_hand
    from tests.regression.coach_fixtures import _action, _opponent, _player, _postflop, _single_node

    idx = combo_index_for_hand("AsJs")
    solution = _postflop(
        "Jd4dTh", "5.5", _player("CO", 0.55, combos=[(idx, 0.9, 0.75)]),
        _opponent("BB", 0.45, "Kc4s"),
        [_action(idx, "R1.1", 0.2, 0.6, 1.0, 4.0), _action(idx, "R3", 0.55, 0.1, 0.0, 3.99)],
    )
    context = _single_node("AsJs", "flop", "R3", solution, depth=20.125, board="Jd4dTh")
    card, = study.decisions(context)
    assert [row["ev"] for row in card["actions"]] == [4.0, 3.99]


@pytest.mark.e2e
@pytest.mark.parametrize("operation", ["analyze", "followup"])
def test_only_paired_account_solves_and_receives_recall_feedback(monkeypatch, operation):
    import json
    import sys
    from types import SimpleNamespace
    from src.worker_hands import dispatch
    from src.gtow import api
    from src.gtow.worker import Provider
    from src.worker_io import Services
    from tests.regression.coach_fixtures import _preflop_node

    hand = dict(gametype="MTTGeneral", players_at_table=8, hero_position="CO",
                hero_hand="AsQs", effective_bb=25, preflop_actions="F-F-F-F-F-F-F", streets=[])

    requests = []
    monkeypatch.setitem(sys.modules, "_tools", SimpleNamespace(TOOLS=[
        {"name": name, "description": name, "inputSchema": {"type": "object"}}
        for name in ("get_coaching_guide", "query_range_chart")
    ]))
    offered = set()

    async def provider(self, payload):
        if payload.get("text", {}).get("format"):
            text = json.dumps({"hand": hand})
        else:
            requests.append(str(payload["input"]))
            offered.update(tool["name"] for tool in payload.get("tools", []))
            text = "解讀\nFOLLOWUP: 另一個深度呢？"
        return dict(id="res", output=[dict(type="message", content=[
            dict(type="output_text", text=text)])], usage={"total_tokens": 7})

    def solve(self, url, params, timeout, post_json):
        assert self.access["token"] == "paired"
        assert api.current_identity()[2] == 42
        node = _preflop_node("CO", "AQs", 2.5, [("F", 0, 1, 0, 1)])
        node["game"]["current_street"] = {"type": "preflop"}
        node["game"]["bet_display_name"] = "Raise"
        node["action_solutions"][0]["total_combos"] = 1
        return SimpleNamespace(status_code=200, raise_for_status=lambda: None,
                               json=lambda: node if url.endswith("/spot-solution/") else [])

    monkeypatch.setattr(Services, "openai", provider)
    monkeypatch.setattr(Provider, "solve", solve)
    body = {"text": "25bb CO AsQs fold", "answer": "我看教學影片裡的範圍圖選擇棄牌", "question": "有什麼建議？"}
    event = {"uid": 42, "path": f"study/{operation}", "body": {**body, "user_id": 9},
             "access": {"token": "paired"}}
    status, data = asyncio.run(dispatch(event, None, SimpleNamespace(APW_ALLOWED_TELEGRAM_ID="999")))
    assert status == 200
    assert "get_coaching_guide" in offered
    assert "query_range_chart" not in offered
    response = data["result"]
    assert any(body["answer"] in request for request in requests)
    if operation == "followup":
        assert any("AsQs" in request and "followup_spot" in request for request in requests)
    assert any(body["question"] in request for request in requests) == (operation == "followup")
    assert data["usage"]["chat_id"] == 42
    assert "解讀" in response["summary"]
    assert response["questions"] == ["另一個深度呢？"]
    assert response["url"].startswith("https://app.gtowizard.com/solutions?")
    assert "preflop_actions=F-F-F-F" in response["url"]
    card, = response["decisions"]
    assert "CO" in card["label"] and "AsQs" in card["label"]
    assert card["actions"] == [{"label": "Fold", "frequency": 1., "ev": 0.}]


def test_missing_personal_account_never_falls_back_to_owner(monkeypatch):
    from unittest.mock import AsyncMock

    monkeypatch.setattr("src.database.Database.get_user_gto_token", AsyncMock(return_value=None))
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    with pytest.raises(InputError, match="GTO Wizard"):
        asyncio.run(study.handle(None, 42, "/study/analyze",
                                 {"text": "25bb CO AsQs", "answer": "Open"}))
