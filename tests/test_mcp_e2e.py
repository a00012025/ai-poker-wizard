"""Public MCP journeys over HTTP with offline identity and solver providers."""

from base64 import b64decode
from itertools import count
from unittest.mock import Mock

import pytest

pytest.importorskip("mcp")
from mcp.server.auth.provider import AccessToken, TokenVerifier
from starlette.testclient import TestClient

from src.mcp_live_gtow import LiveGTOW
from src.post_session_mcp import build_server

pytestmark = pytest.mark.e2e


@pytest.fixture
def server():
    class Verifier(TokenVerifier):
        async def verify_token(self, token):
            if token == "verified":
                return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                                   subject="42", resource="https://review.test/mcp")

    fetch = Mock()
    app = build_server(LiveGTOW(fetch=fetch), Verifier(), "https://issuer.test", "https://review.test/mcp")
    ids = count(1)
    with TestClient(app.streamable_http_app(), base_url="https://review.test", headers={
        "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
    }) as client:
        def rpc(method, **params):
            response = client.post("/mcp", json={"jsonrpc": "2.0", "id": next(ids),
                                                "method": method, "params": params})
            response.raise_for_status()
            return response.json()["result"]

        yield rpc, fetch


def test_discovered_guide_routes_to_callable_tools_without_spending_solver_queries(server):
    rpc, fetch = server
    init = rpc("initialize", protocolVersion="2025-11-25", capabilities={},
               clientInfo={"name": "test", "version": "1.0"})
    assert "get_coaching_guide" in init["instructions"]
    tools = rpc("tools/list")["tools"]
    names = {t["name"] for t in tools}
    assert names == {
        "query_next_actions", "query_spot_solution", "query_range_chart",
        "advance_solver_node", "analyze_text_hand", "analyze_structured_hand",
        "evaluate_hand", "validate_hand", "resolve_icm_spot", "query_hand_decision",
        "normalize_preflop_node", "get_coaching_guide", "parse_hand_text",
    }
    assert all("GTOW" not in str(t) and "GTO Wizard" not in str(t) for t in tools)
    assert all("thought_process" not in t["inputSchema"]["properties"] for t in tools)
    guide = rpc("tools/call", name="get_coaching_guide", arguments={})["structuredContent"]
    flows = guide["workflows"]
    assert flows["completed_hand"][0]["tool"] == "analyze_text_hand"
    assert any(step["tool"] == "advance_solver_node" for step in flows["followup_bet_size"])
    assert {step["tool"] for flow in flows.values() for step in flow} <= names
    fetch.assert_not_called()


def test_short_table_raise_can_be_queried_by_the_same_verified_player(server, caplog):
    rpc, fetch = server
    fetch.return_value = {"next_actions": {"available_actions": [
        {"action": {"code": "F"}}, {"action": {"code": "R2", "betsize": 2.0}},
        {"action": {"code": "RAI", "betsize": 20.0, "allin": True}},
    ]}}
    node = rpc("tools/call", name="normalize_preflop_node", arguments={
        "effective_bb": 20, "players_at_table": 6, "acting_position": "BTN", "first_in": True,
    })["structuredContent"]
    advanced = rpc("tools/call", name="advance_solver_node", arguments={
        "spot": node["spot"], "street": "preflop", "bet_size_bb": 2.1,
    })["structuredContent"]
    assert advanced["sizing_approximation"]
    result = rpc("tools/call", name="query_next_actions",
                 arguments={"spot": advanced["spot"]})["structuredContent"]
    assert result["actions"][0]["code"] == "F"
    assert [(uid, endpoint, params["preflop_actions"]) for uid, endpoint, params in
            (call.args for call in fetch.call_args_list)] == [
        (42, "next-actions", "F-F-F-F-F"), (42, "next-actions", "F-F-F-F-F-R2"),
    ]
    assert "query_next_actions" in caplog.text and "verified" not in caplog.text


def test_wrong_street_rejected_before_solver_billing(server):
    rpc, fetch = server
    result = rpc("tools/call", name="advance_solver_node", arguments={
        "spot": {"effective_bb": 20, "first_in_position": "BTN"}, "street": "flop", "action_code": "X",
    })
    assert result["structuredContent"]["status"] == "invalid_request"
    fetch.assert_not_called()


def test_range_chart_delivers_discoverable_widget_and_png(server):
    rpc, fetch = server
    fetch.return_value = {"game": {"active_position": "BTN", "current_street": {"type": "preflop"}},
                          "players_info": [{"player": {"position": "BTN"}, "simple_hand_counters": {}}],
                          "action_solutions": []}
    tool = next(t for t in rpc("tools/list")["tools"] if t["name"] == "query_range_chart")
    widget = rpc("resources/read", uri=tool["_meta"]["ui"]["resourceUri"])["contents"][0]
    assert widget["mimeType"] == "text/html;profile=mcp-app"
    assert "ui/notifications/tool-result" in widget["text"]
    response = rpc("tools/call", name="query_range_chart",
                   arguments={"spot": {"effective_bb": 20, "first_in_position": "BTN"}})
    png = next(item for item in response["content"] if item["type"] == "image")
    assert png["mimeType"] == "image/png" and b64decode(png["data"]).startswith(b"\x89PNG\r\n\x1a\n")
