"""Offline behavior checks for the Telegram-scoped live solver adapter."""

import json
import pytest
import sys
from types import SimpleNamespace

pytest.importorskip("mcp")

from src.mcp_live_gtow import LiveGTOW, SpotQuery


def test_live_queries_use_verified_user_for_each_call_without_shared_cache():
    calls = []

    def fetch(user_id, endpoint, params):
        calls.append((user_id, endpoint, dict(params)))
        if endpoint == "next-actions":
            return {"next_actions": {"available_actions": [
                {"action": {"code": "F"}}, {"action": {"code": "R2.1"}},
            ]}}
        return {"game": {"active_position": "BTN", "board": "",
                         "current_street": {"type": "preflop"}, "pot": 2.5,
                         "bet_display_name": "Raise"},
                "action_solutions": [{"action": {"code": "R2.1", "betsize": 2.1},
                                      "total_frequency": .6, "total_combos": 100}],
                "players_info": []}

    source = LiveGTOW(fetch=fetch)
    spot = SpotQuery(gametype="MTTGeneral", effective_bb=20,
                     preflop_actions="F-F-F-F-F")
    first = source.next_actions("42", spot)
    second = source.next_actions("88", spot)
    assert [a["code"] for a in first["actions"]] == ["F", "R2.1"]
    assert second["status"] == "ok"
    strategy = source.strategy("42", spot)
    assert strategy["status"] == "ok"
    assert strategy["actions"][0]["code"] == "R2.1"
    assert "60.0%" in strategy["summary"]
    assert [call[0] for call in calls] == [42, 88, 42]
    assert all(call[2]["depth"] == 20.125 for call in calls)
    assert strategy["spot"]["effective_bb"] == 20


def test_invalid_telegram_identity_never_calls_provider():
    source = LiveGTOW(fetch=lambda *_: pytest.fail("provider called"))
    assert source.next_actions("../../88", SpotQuery())["status"] == "invalid_identity"


def test_invalid_node_or_hand_never_calls_provider():
    source = LiveGTOW(fetch=lambda *_: pytest.fail("provider called"))
    with pytest.raises(ValueError):
        SpotQuery(board="AsKd")
    with pytest.raises(ValueError):
        SpotQuery(board="AsAs2d")
    with pytest.raises(ValueError):
        SpotQuery(first_in_position="BTN", preflop_actions="F")
    assert source.strategy("42", SpotQuery(), hand="QcQc")["status"] == "invalid_hand"


def test_btn_first_in_resolves_to_five_folds_and_queries_strategy():
    seen = []

    def fetch(user_id, endpoint, params):
        seen.append((user_id, endpoint, params))
        return {"game": {"active_position": "BTN", "board": "",
                         "current_street": {"type": "preflop"}, "pot": 2.5,
                         "bet_display_name": "Raise"},
                "action_solutions": [{"action": {"code": "RAI", "betsize": 20},
                                      "total_frequency": 1.0, "total_combos": 6}],
                "players_info": [{"player": {"position": "BTN"},
                                  "simple_hand_counters": {"22": {
                                      "total_combos": 6, "total_frequency": 1.0,
                                      "actions_total_frequencies": {"RAI": 1.0},
                                      "actions_total_combos": {"RAI": 6}}}}]}

    spot = SpotQuery(effective_bb=20, first_in_position="BTN")
    result = LiveGTOW(fetch=fetch).strategy("42", spot)
    assert result["status"] == "ok"
    assert result["position"] == "BTN"
    assert result["action_ranges"]["RAI"] == [
        {"hand": "22", "frequency": 1.0, "combos": 6}
    ]
    assert seen[0][0:2] == (42, "spot-solution")
    assert seen[0][2]["preflop_actions"] == "F-F-F-F-F"
    assert seen[0][2]["depth"] == 20.125
    assert seen[0][2]["gametype"] == "MTTMRonlyGeneral"
    assert result["spot"]["gametype"] == "MTTMRonlyGeneral"


@pytest.mark.parametrize("spot,expected", [
    (SpotQuery(effective_bb=20, first_in_position="SB"), "MTTGeneral"),
    (SpotQuery(effective_bb=14, preflop_actions="F-F-F-F-F-F-C"), "MTTGeneral"),
    (SpotQuery(effective_bb=14, preflop_actions="F-F-F-F-F-F-R3"), "MTTGeneral"),
    (SpotQuery(effective_bb=14, preflop_actions="F-F-F-F-F-R2-F"), "MTTMRonlyGeneral"),
    (SpotQuery(effective_bb=20, preflop_actions="F-F-F-F-F-F"), "MTTGeneral"),
    (SpotQuery(effective_bb=20, preflop_actions="F-F-F-F-F-R2-F-C", board="AsKd2h"),
     "MTTMRonlyGeneral"),
    (SpotQuery(effective_bb=30, first_in_position="BTN"), "MTTGeneral"),
    (SpotQuery(gametype="MTTGeneral_ICM8m1000PTFT", effective_bb=20),
     "MTTGeneral_ICM8m1000PTFT"),
    (SpotQuery(gametype="Cash6mGeneral_6mNL100R2", effective_bb=20),
     "Cash6mGeneral_6mNL100R2"),
])
def test_mcp_selects_analysis_solution_family_for_entire_hand(spot, expected):
    calls = []
    source = LiveGTOW(fetch=lambda _uid, _endpoint, params: (
        calls.append(params) or {"next_actions": {"available_actions": []}}))
    result = source.next_actions("42", spot)
    assert result["status"] == "ok"
    assert calls[0]["gametype"] == expected
    assert result["spot"]["gametype"] == expected


def test_no_solution_reports_resolved_family_for_debugging():
    result = LiveGTOW(fetch=lambda *_: None).next_actions(
        "42", SpotQuery(effective_bb=20, first_in_position="BTN"))
    assert result["status"] == "no_solution"
    assert result["spot"]["gametype"] == "MTTMRonlyGeneral"


def test_strategy_marks_exact_postflop_combo_outside_solver_range(monkeypatch):
    import gto_formatter

    monkeypatch.setattr(gto_formatter, "format_action_summary", lambda _s: "node summary")
    monkeypatch.setattr(gto_formatter, "format_hand_detail", lambda *_a: "K8o strategy")
    data = {"game": {"active_position": "BB", "board": "5s8c2c",
                     "current_street": {"type": "flop"}},
            "action_solutions": [],
            "players_info": [{"player": {"position": "BB"},
                              "range": [0.0] * 1326,
                              "simple_hand_counters": {}}]}
    spot = SpotQuery(effective_bb=45,
                     preflop_actions="F-F-F-F-F-R2.3-C-R10.3-F-C",
                     board="5s8c2c", flop_actions="X")
    result = LiveGTOW(fetch=lambda *_: data).strategy("42", spot, hand="Kh8s")
    assert result["status"] == "offrange"
    assert result["reason"] == "exact_hand_outside_node_range"
    assert "hand_strategy" not in result


def test_hand_strategy_also_returns_full_action_ranges_and_sizes(monkeypatch):
    import gto_formatter

    monkeypatch.setattr(gto_formatter, "format_action_summary", lambda _s: "BB strategy")
    monkeypatch.setattr(gto_formatter, "format_hand_detail", lambda *_a: "22: call 100%")
    monkeypatch.setattr(gto_formatter, "format_range_by_action", lambda *_a: "compressed BB range")
    data = {"game": {"active_position": "BB", "board": "",
                     "current_street": {"type": "preflop"}},
            "action_solutions": [{"action": {"code": "R10.3", "betsize": "10.3",
                                               "betsize_by_pot": "1.56",
                                               "display_name": "RAISE"},
                                  "total_frequency": 0.1, "total_combos": 13}],
            "players_info": [{"player": {"position": "BB"},
                              "simple_hand_counters": {"22": {
                                  "total_frequency": 1, "total_combos": 6,
                                  "actions_total_frequencies": {"R10.3": 0.2},
                                  "actions_total_combos": {"R10.3": 1.2}}}}]}
    result = LiveGTOW(fetch=lambda *_: data).strategy(
        "42", SpotQuery(effective_bb=45, preflop_actions="F-F-F-F-F-R2.3-C"),
        hand="22")
    assert result["status"] == "ok"
    assert result["hand_strategy"] == "22: call 100%"
    assert result["range"] == "compressed BB range"
    assert result["action_ranges"]["R10.3"][0]["hand"] == "22"
    assert result["actions"][0]["betsize_bb"] == 10.3
    assert result["actions"][0]["pot_fraction"] == 1.56


def test_effective_depth_mapping_is_explicit_in_result():
    seen = []
    source = LiveGTOW(fetch=lambda uid, endpoint, params: (
        seen.append(params["depth"]) or {"next_actions": {"available_actions": []}}))
    result = source.next_actions("42", SpotQuery(effective_bb=31))
    assert seen == [30.125]
    assert result["resolved_depth_bb"] == 30
    assert result["depth_approximation"] is True


def test_icm_solver_depth_override_preserves_resolved_configuration():
    seen = []
    source = LiveGTOW(fetch=lambda uid, endpoint, params: (
        seen.append(params) or {"next_actions": {"available_actions": []}}))
    spot = SpotQuery(gametype="MTT1000PCT10", effective_bb=21,
                     solver_depth=25.125, stacks="30.125-25.125-20.125")
    result = source.next_actions("42", spot)
    assert result["status"] == "ok"
    assert seen[0]["depth"] == 25.125
    assert seen[0]["stacks"] == "30.125-25.125-20.125"
    assert result["depth_approximation"] is True


def test_icm_node_requires_requested_stage_and_rejects_wrong_phase(monkeypatch):
    import icm_modes
    monkeypatch.setattr(icm_modes, "find_gametype", lambda **kwargs:
                        "MTTGeneral_ICM8m1000PTBUBBLE152PT")
    with pytest.raises(ValueError, match="icm_requested_percent"):
        SpotQuery(gametype="MTTGeneral_ICM8m1000PTPCT25", effective_bb=46)
    wrong = SpotQuery(gametype="MTTGeneral_ICM8m1000PTPCT25", effective_bb=46,
                      icm_requested_percent=15.2)
    with pytest.raises(ValueError, match="ICM stage mismatch"):
        wrong.provider_params()
    source = LiveGTOW(fetch=lambda *_args: pytest.fail("provider called"))
    rejected = source.next_actions("42", wrong)
    assert rejected["status"] == "invalid_icm_stage"
    right = SpotQuery(gametype="MTTGeneral_ICM8m1000PTBUBBLE152PT", effective_bb=46,
                      icm_requested_percent=15.2)
    params, _depth = right.provider_params()
    assert params["gametype"] == right.gametype
    assert "icm_requested_percent" not in params


def test_provider_boundary_uses_user_session_and_clears_it(monkeypatch):
    from src.mcp_live_gtow import _fetch_for_user

    calls = []
    response = SimpleNamespace(status_code=200, raise_for_status=lambda: None,
                               json=lambda: {"next_actions": {"available_actions": []}})
    monkeypatch.setitem(sys.modules, "gto_credentials", SimpleNamespace(
        get_synced_credentials=lambda uid: (calls.append(("credentials", uid)) or
                                             SimpleNamespace(access_token="private", client_id="client"))))
    monkeypatch.setitem(sys.modules, "gto_api", SimpleNamespace(
        API_BASE="https://provider.test",
        set_user_token=lambda *args: calls.append(("set", *args)),
        _get_with_retry=lambda url, params: (calls.append(("get", url)) or response),
        clear_user_token=lambda: calls.append(("clear",)),
    ))
    assert _fetch_for_user(42, "next-actions", SpotQuery().model_dump()) == response.json()
    assert calls[0] == ("credentials", 42)
    assert calls[1] == ("set", "private", "client", 42)
    assert calls[-1] == ("clear",)


def test_mismatched_process_user_cannot_override_verified_user(monkeypatch):
    from src.mcp_live_gtow import _fetch_for_user

    monkeypatch.setenv("GTOW_USER_ID", "88")
    monkeypatch.setitem(sys.modules, "gto_credentials", SimpleNamespace(
        get_synced_credentials=lambda *_: pytest.fail("credential read")))
    monkeypatch.setitem(sys.modules, "gto_api", SimpleNamespace(
        API_BASE="https://provider.test",
        set_user_token=lambda *_: pytest.fail("token set"),
        _get_with_retry=lambda *_: pytest.fail("network request"),
        clear_user_token=lambda: None,
    ))
    with pytest.raises(PermissionError, match="GTOW_USER_ID"):
        _fetch_for_user(42, "next-actions", SpotQuery().model_dump())


def test_http_surface_exposes_only_provider_neutral_solver_tools(caplog):
    from mcp.server.auth.provider import AccessToken, TokenVerifier
    from starlette.testclient import TestClient
    from src.post_session_mcp import build_server

    class FakeVerifier(TokenVerifier):
        async def verify_token(self, token):
            if token == "verified":
                return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                                   subject="42", resource="https://review.test/mcp")

    seen = []

    def fetch(uid, endpoint, params):
        seen.append(uid)
        return {
        "next_actions": {"available_actions": [{"action": {"code": "F"}}]}
        }

    source = LiveGTOW(fetch=fetch)
    app = build_server(source, FakeVerifier(), "https://issuer.test", "https://review.test/mcp")
    with TestClient(app.streamable_http_app(), base_url="https://review.test") as client:
        response = client.post("/mcp", headers={
            "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
            "Content-Type": "application/json",
        }, json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
        result = client.post("/mcp", headers={
            "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
            "Content-Type": "application/json",
        }, json={"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {
            "name": "query_next_actions", "arguments": {
                "spot": {"effective_bb": 20, "first_in_position": "BTN"}}}}).json()
    tools = response.json()["result"]["tools"]
    assert {tool["name"] for tool in tools} == {
        "query_next_actions", "query_spot_solution", "query_range_chart",
        "advance_solver_node", "analyze_text_hand", "analyze_structured_hand",
        "evaluate_hand", "validate_hand", "resolve_icm_spot", "query_hand_decision",
        "normalize_preflop_node", "get_coaching_guide", "parse_hand_text",
    }
    assert all("GTOW" not in str(tool) and "GTO Wizard" not in str(tool) for tool in tools)
    assert all("thought_process" not in tool["inputSchema"]["properties"] for tool in tools)
    assert all("first_in_position" in str(tool["inputSchema"]) for tool in tools
               if tool["name"] in {"query_next_actions", "query_spot_solution",
                                   "query_range_chart", "advance_solver_node"})
    assert result["result"]["structuredContent"]["actions"] == [{"code": "F"}]
    assert seen == [42]
    assert ("mcp_tool_result tool=query_next_actions status=ok gametype=MTTGeneral "
            "effective_bb=20.0 first_in_position=BTN preflop_actions=-" in caplog.text)
    assert "verified" not in caplog.text


def test_coaching_guide_routes_completed_hand_and_range_followup_without_provider_calls():
    from mcp.server.auth.provider import AccessToken, TokenVerifier
    from starlette.testclient import TestClient
    from src.post_session_mcp import build_server

    class FakeVerifier(TokenVerifier):
        async def verify_token(self, token):
            return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                               subject="42", resource="https://review.test/mcp")

    app = build_server(LiveGTOW(fetch=lambda *_: pytest.fail("provider called")),
                       FakeVerifier(), "https://issuer.test", "https://review.test/mcp")
    with TestClient(app.streamable_http_app(), base_url="https://review.test") as client:
        response = client.post("/mcp", headers={
            "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
            "Content-Type": "application/json",
        }, json={"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {
            "name": "get_coaching_guide", "arguments": {}}}).json()
    guide = response["result"]["structuredContent"]
    assert guide["status"] == "ok"
    assert guide["workflows"]["completed_hand"][0]["tool"] == "analyze_text_hand"
    assert any(step["tool"] == "query_spot_solution"
               for step in guide["workflows"]["completed_hand"])
    assert any(step["tool"] == "advance_solver_node"
               for step in guide["workflows"]["followup_bet_size"])
    assert "hero_hand_eval" in str(guide)
    assert "offrange" in str(guide["evidence_rules"])
    assert "GTOW" not in str(guide)
    assert guide["workflows"]["natural_language_debug"][0]["tool"] == "parse_hand_text"
    spot_steps = guide["workflows"]["preflop_spot_or_range_question"]
    assert [step["tool"] for step in spot_steps] == [
        "parse_hand_text", "resolve_icm_spot", "query_next_actions", "advance_solver_node",
        "query_spot_solution"]
    assert "phase" in spot_steps[1]["input"]
    assert "before" in spot_steps[1]["read"]
    assert "needs_tournament_stage" in guide["evidence_rules"]
    assert "omit hand" in spot_steps[-1]["input"]
    assert "pending_preflop_decision" in guide["evidence_rules"]
    assert "open_size_assumed_2bb" in str(guide)
    assert [stage["name"] for stage in guide["parse_contract"]] == [
        "extract_facts", "replay_rules", "validate", "match_solver"]


def test_mcp_advertises_guide_as_first_tool_and_logs_its_use(caplog):
    from mcp.server.auth.provider import AccessToken, TokenVerifier
    from starlette.testclient import TestClient
    from src.post_session_mcp import build_server

    class FakeVerifier(TokenVerifier):
        async def verify_token(self, token):
            return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                               subject="42", resource="https://review.test/mcp")

    app = build_server(LiveGTOW(fetch=lambda *_: pytest.fail("provider called")),
                       FakeVerifier(), "https://issuer.test", "https://review.test/mcp")
    headers = {
        "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
        "Content-Type": "application/json",
    }
    with TestClient(app.streamable_http_app(), base_url="https://review.test") as client:
        initialized = client.post("/mcp", headers=headers, json={
            "jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {
                "protocolVersion": "2025-11-25", "capabilities": {},
                "clientInfo": {"name": "test", "version": "1.0"},
            }}).json()
        listed = client.post("/mcp", headers=headers, json={
            "jsonrpc": "2.0", "id": 2, "method": "tools/list"}).json()
        guide = client.post("/mcp", headers=headers, json={
            "jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {
                "name": "get_coaching_guide", "arguments": {},
            }}).json()

    instructions = initialized["result"]["instructions"]
    assert "get_coaching_guide" in instructions[:512]
    assert "before any other tool" in instructions[:512].lower()
    tool = next(item for item in listed["result"]["tools"]
                if item["name"] == "get_coaching_guide")
    assert "first" in tool["description"].lower()
    assert guide["result"]["structuredContent"]["status"] == "ok"
    assert "mcp_tool_result tool=get_coaching_guide status=ok" in caplog.text
    assert "verified" not in caplog.text


def test_range_chart_returns_solver_grid_as_mcp_image(monkeypatch):
    from mcp.server.auth.provider import AccessToken, TokenVerifier
    from starlette.testclient import TestClient
    from src.post_session_mcp import build_server

    class FakeVerifier(TokenVerifier):
        async def verify_token(self, token):
            return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                               subject="42", resource="https://review.test/mcp")

    seen = []
    solution = {"game": {"active_position": "BTN", "current_street": {"type": "preflop"}},
                "players_info": [{"player": {"position": "BTN"},
                                  "simple_hand_counters": {}}], "action_solutions": []}
    def fetch(uid, endpoint, params):
        seen.append((uid, endpoint, params["preflop_actions"], params["gametype"]))
        return solution

    monkeypatch.setattr("range_image.generate_range_grid", lambda data, pos, title="":
                        (seen.append((data, pos, title)) or b"\x89PNG\r\n\x1a\n"))
    app = build_server(LiveGTOW(fetch=fetch), FakeVerifier(),
                       "https://issuer.test", "https://review.test/mcp")
    with TestClient(app.streamable_http_app(), base_url="https://review.test") as client:
        listed = client.post("/mcp", headers={
            "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
            "Content-Type": "application/json",
        }, json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"}).json()
        resource = client.post("/mcp", headers={
            "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
            "Content-Type": "application/json",
        }, json={"jsonrpc": "2.0", "id": 3, "method": "resources/read", "params": {
            "uri": "ui://poker/range/v1.html"}}).json()
        response = client.post("/mcp", headers={
            "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
            "Content-Type": "application/json",
        }, json={"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {
            "name": "query_range_chart", "arguments": {
                "spot": {"effective_bb": 20, "first_in_position": "BTN"}}}}).json()
    content = response["result"]["content"]
    chart_tool = next(tool for tool in listed["result"]["tools"]
                      if tool["name"] == "query_range_chart")
    assert chart_tool["_meta"]["ui"]["resourceUri"] == "ui://poker/range/v1.html"
    html = resource["result"]["contents"][0]
    assert html["mimeType"] == "text/html;profile=mcp-app"
    assert "ui/notifications/tool-result" in html["text"]
    assert any(item["type"] == "image" and item["mimeType"] == "image/png" for item in content)
    assert seen[0] == (42, "spot-solution", "F-F-F-F-F", "MTTMRonlyGeneral")
    assert json.loads(content[0]["text"])["spot"]["gametype"] == "MTTMRonlyGeneral"
    assert seen[1][1] == "BTN"


def test_postflop_chart_labels_suit_aggregation_and_missing_node(monkeypatch):
    monkeypatch.setattr("range_image.generate_range_grid", lambda *_args, **_kwargs: b"png")
    spot = SpotQuery(effective_bb=30, preflop_actions="F-F-F-F-R2-F-F-C",
                     board="AsKd2h")
    data = {"game": {"active_position": "BB", "current_street": {"type": "flop"}},
            "players_info": [{"player": {"position": "BB"}, "simple_hand_counters": {}}],
            "action_solutions": []}
    result = LiveGTOW(fetch=lambda *_: data).range_chart("42", spot)
    assert result["status"] == "ok"
    assert result["street"] == "flop"
    assert "aggregate suit-specific combos" in result["note"]
    assert result["png"] == b"png"
    absent = LiveGTOW(fetch=lambda *_: None).range_chart("42", spot)
    assert absent["status"] == "no_solution"


@pytest.mark.parametrize("choice,line,tree,approximate", [
    ({"bet_size_bb": 2.1}, "F-F-F-F-F-R2", "MTTMRonlyGeneral", True),
    ({"action_code": "F"}, "F-F-F-F-F-F", "MTTGeneral", False),
])
def test_advance_solver_node_uses_advertised_size_and_returns_queryable_spot(
    choice, line, tree, approximate,
):
    from mcp.server.auth.provider import AccessToken, TokenVerifier
    from starlette.testclient import TestClient
    from src.post_session_mcp import build_server

    class FakeVerifier(TokenVerifier):
        async def verify_token(self, token):
            return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                               subject="42", resource="https://review.test/mcp")

    def fetch(uid, endpoint, params):
        assert (uid, endpoint, params["preflop_actions"]) == (42, "next-actions", "F-F-F-F-F")
        return {"next_actions": {"available_actions": [
            {"action": {"code": "F"}},
            {"action": {"code": "R2", "betsize": 2.0}},
            {"action": {"code": "RAI", "betsize": 20.0, "allin": True}},
        ]}}

    app = build_server(LiveGTOW(fetch=fetch), FakeVerifier(),
                       "https://issuer.test", "https://review.test/mcp")
    with TestClient(app.streamable_http_app(), base_url="https://review.test") as client:
        response = client.post("/mcp", headers={
            "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
            "Content-Type": "application/json",
        }, json={"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {
            "name": "advance_solver_node", "arguments": {
                "spot": {"effective_bb": 20, "first_in_position": "BTN"},
                "street": "preflop", **choice}}}).json()
    result = response["result"]["structuredContent"]
    assert result["status"] == "ok"
    assert result["spot"]["preflop_actions"] == line
    assert result["spot"]["gametype"] == tree
    assert result["spot"]["first_in_position"] is None
    assert result["sizing_approximation"] is approximate


def test_advance_solver_node_rejects_street_mismatch_before_provider_call():
    from mcp.server.auth.provider import AccessToken, TokenVerifier
    from starlette.testclient import TestClient
    from src.post_session_mcp import build_server

    class FakeVerifier(TokenVerifier):
        async def verify_token(self, token):
            return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                               subject="42", resource="https://review.test/mcp")

    source = LiveGTOW(fetch=lambda *_: pytest.fail("provider called"))
    app = build_server(source, FakeVerifier(), "https://issuer.test", "https://review.test/mcp")
    with TestClient(app.streamable_http_app(), base_url="https://review.test") as client:
        response = client.post("/mcp", headers={
            "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
            "Content-Type": "application/json",
        }, json={"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {
            "name": "advance_solver_node", "arguments": {
                "spot": {"effective_bb": 20, "first_in_position": "BTN"},
                "street": "flop", "action_code": "X"}}}).json()
    assert response["result"]["structuredContent"]["status"] == "invalid_request"


def test_normalize_preflop_node_maps_short_table_first_in_to_solver_tree():
    from mcp.server.auth.provider import AccessToken, TokenVerifier
    from starlette.testclient import TestClient
    from src.post_session_mcp import build_server

    class FakeVerifier(TokenVerifier):
        async def verify_token(self, token):
            return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                               subject="42", resource="https://review.test/mcp")

    app = build_server(LiveGTOW(fetch=lambda *_: pytest.fail("provider called")),
                       FakeVerifier(), "https://issuer.test", "https://review.test/mcp")
    with TestClient(app.streamable_http_app(), base_url="https://review.test") as client:
        response = client.post("/mcp", headers={
            "Authorization": "Bearer verified", "Accept": "application/json, text/event-stream",
            "Content-Type": "application/json",
        }, json={"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {
            "name": "normalize_preflop_node", "arguments": {
                "effective_bb": 20, "players_at_table": 6,
                "acting_position": "BTN", "first_in": True}}}).json()
    result = response["result"]["structuredContent"]
    assert result["status"] == "ok"
    assert result["spot"]["preflop_actions"] == "F-F-F-F-F"
    assert result["solver_position"] == "BTN"
    assert result["spot"]["gametype"] == "MTTMRonlyGeneral"
    assert result["padded_leading_folds"] == 2


@pytest.mark.parametrize("scenario", ("valid", "second_client", "expired", "issuer", "audience", "scope",
                                      "id_token", "bad_signature", "client", "bad_actor", "other_user",
                                      "missing_actor"))
def test_broker_verifies_signature_and_claims(scenario, monkeypatch, caplog):
    from datetime import datetime, timezone
    from types import SimpleNamespace

    import jwt
    from cryptography.hazmat.primitives.asymmetric import rsa

    from src.post_session_mcp import BrokerVerifier

    issuer = "https://issuer.test"
    resource = "https://review.test/mcp"
    claim = "https://review.test/telegram_user_id"
    verifier = BrokerVerifier(issuer, issuer + "/jwks", resource, claim,
                              frozenset({"chatgpt", "claude"}), allowed_telegram_id="42")
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    monkeypatch.setattr(verifier.keys, "get_signing_key_from_jwt",
                        lambda _, public=key.public_key(): SimpleNamespace(key=public))
    now = int(datetime.now(timezone.utc).timestamp())
    claims = {"iss": issuer, "aud": resource, "sub": "idp|42", "client_id": "chatgpt",
              claim: "42", "scope": "review:read", "iat": now - 100, "exp": now + 30}
    headers = {"typ": "at+jwt", "kid": "key-1"}
    if scenario == "expired":
        claims["exp"] = now - 1
    elif scenario == "second_client":
        claims["client_id"] = "claude"
    elif scenario == "issuer":
        claims["iss"] = "https://other.test"
    elif scenario == "audience":
        claims["aud"] = "https://other.test/mcp"
    elif scenario == "scope":
        claims["scope"] = "openid"
    elif scenario == "id_token":
        headers["typ"] = "JWT"
    elif scenario == "bad_signature":
        key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    elif scenario == "client":
        claims["client_id"] = "unapproved"
    elif scenario == "other_user":
        claims[claim] = "88"
    elif scenario == "bad_actor":
        claims[claim] = "../../88"
    elif scenario == "missing_actor":
        del claims[claim]
    token = jwt.encode(claims, key, "RS256", headers=headers)
    result = verifier._verify(token)
    if scenario in ("valid", "second_client"):
        assert result.subject == "42"
    else:
        assert result is None
        assert "mcp_auth_rejected reason=" in caplog.text
        assert token not in caplog.text
        if scenario == "missing_actor":
            assert "mcp_auth_rejected reason=actor_missing" in caplog.text
        elif scenario == "other_user":
            assert "mcp_auth_rejected reason=actor_mismatch" in caplog.text


