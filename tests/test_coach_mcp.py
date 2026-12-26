"""Offline contract for the Telegram coach's in-process MCP adapter."""

import pytest
import asyncio
import json

from src.post_session.live_gtow import LiveGTOW
from src.post_session_mcp import build_server


pytestmark = pytest.mark.integration


def test_bot_exposes_shared_http_tools_with_their_real_schema(monkeypatch):
    from src.coach.mcp import coach_tools

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    http = build_server(LiveGTOW(), object(), "https://issuer.test", "https://review.test/mcp")
    tools = asyncio.run(coach_tools(42))
    assert {t["name"]: t["parameters"] for t in tools} == {
        t.name: t.inputSchema for t in asyncio.run(http.list_tools())
        if t.name not in {"search_strategy_articles", "search_strategy_videos"}
    }
    assert any(t["name"] == "query_aggregate_report" for t in tools)
    guide = next(t for t in tools if t["name"] == "get_coaching_guide")
    assert "Call this first" not in guide["description"]
    assert all(t["type"] == "function" and not t["strict"] for t in tools)


def test_telegram_identity_is_bound_per_call(monkeypatch):
    from src.coach.mcp import call_tool, coach_tools

    monkeypatch.delenv("APW_ALLOWED_TELEGRAM_ID", raising=False)

    def next_actions(self, owner, spot):
        return {"status": "ok", "actions": [owner]}

    monkeypatch.setattr(LiveGTOW, "next_actions", next_actions)

    async def parallel():
        return await asyncio.gather(*(
            call_tool(user, "query_next_actions", {"spot": {}}) for user in (42, 73)
        ))

    assert [json.loads(r)["actions"] for r in asyncio.run(parallel())] == [["42"], ["73"]]
    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    for user in (73, None, 0, True):
        assert asyncio.run(coach_tools(user)) == []
        result = asyncio.run(call_tool(user, "query_next_actions", {"spot": {}}))
        assert json.loads(result)["status"] == "access_denied"
        assert "Telegram" in json.loads(result)["reason"]


def test_chart_returns_metadata_and_tool_failures_hide_secrets(monkeypatch):
    from src.coach.mcp import call_tool

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    monkeypatch.setattr(LiveGTOW, "range_chart", lambda *_: {
        "status": "ok", "png": b"chart bytes", "grid": [1, 2],
    })
    data = asyncio.run(call_tool(42, "query_range_chart", {"spot": {}}))
    assert json.loads(data) == {"status": "ok", "grid": [1, 2]}

    def fail(*args):
        raise RuntimeError("secret")

    monkeypatch.setattr(LiveGTOW, "strategy", fail)
    data = asyncio.run(call_tool(42, "query_spot_solution", {"spot": {}}))
    assert json.loads(data)["status"] == "tool_error"
    assert "secret" not in data and "retry" in json.loads(data)["reason"].lower()


def test_coach_can_repair_invalid_solver_input(monkeypatch):
    from src.coach.mcp import call_tool

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    reply = asyncio.run(call_tool(42, "search_solver_solutions", {"query": {"phase": "private-input"}}))
    assert "private-input" not in reply
    assert "phase" in json.loads(reply)["reason"]
