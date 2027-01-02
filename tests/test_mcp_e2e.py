"""Public MCP journeys over HTTP with offline identity and solver providers."""

from base64 import b64decode
from itertools import count
import json
from unittest.mock import AsyncMock, Mock

import pytest

pytest.importorskip("mcp")
from mcp.server.auth.provider import AccessToken, TokenVerifier
from starlette.testclient import TestClient

from src.post_session.live_gtow import LiveGTOW
from src.post_session_mcp import build_server

pytestmark = pytest.mark.e2e


@pytest.fixture
def server(monkeypatch, request):
    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    actor = getattr(request, "param", "42")

    class Verifier(TokenVerifier):
        async def verify_token(self, token):
            if token == "verified":
                return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                                   subject=actor, resource="https://review.test/mcp")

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
    from scripts.mcp_catalog import catalog

    published = json.loads(json.dumps(catalog(), allow_nan=False))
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
        "query_aggregate_report", "normalize_preflop_node", "get_coaching_guide", "parse_hand_text",
        "search_solver_solutions", "query_icm_pressure", "query_range_breakdown",
        "compare_action_ev", "compare_solver_spots",
        "search_strategy_articles", "search_strategy_videos",
        "list_online_sessions", "list_online_hands", "get_online_hand", "analyze_online_hand",
    }
    assert all("GTOW" not in str(t) and "GTO Wizard" not in str(t) for t in tools)
    assert all("thought_process" not in t["inputSchema"]["properties"] for t in tools)
    guide = rpc("tools/call", name="get_coaching_guide", arguments={})["structuredContent"]
    assert published["protocolVersions"][0] == init["protocolVersion"]
    assert published["serverInfo"] == init["serverInfo"]
    assert published["instructions"] == init["instructions"]
    assert published["tools"] + [published["strategy"]["tool"], published["strategy"]["video"]] == tools
    guide_tool = next(t for t in tools if t["name"] == "get_coaching_guide")
    choices = guide_tool["inputSchema"]["properties"]["workflow"]["enum"]
    assert set(choices) == published["guide"].keys()
    search_schema = published["strategy"]["tool"]["inputSchema"]
    assert "query" not in search_schema.get("required", [])
    props = search_schema["properties"]
    tag_choices = next(s["items"]["enum"] for s in props["tags"]["anyOf"] if "items" in s)
    sites = next(s["enum"] for s in props["source"]["anyOf"] if "enum" in s)
    assert {"3bet-pot", "multiway", "probe-bet", "bubble", "icm"} <= set(tag_choices)
    assert {"gtowizard", "bbz", "hand2note"} <= set(sites)
    assert published["guide"]["overview"] == guide
    for name, expected in published["guide"].items():
        page = rpc("tools/call", name="get_coaching_guide", arguments={"workflow": name})
        assert page["structuredContent"] == expected
    resources = rpc("resources/list")["resources"]
    assert published["resources"] == resources
    assert published["contents"] == {
        r["uri"]: rpc("resources/read", uri=r["uri"])["contents"][0]["text"] for r in resources
    }
    flows = guide["workflows"]
    assert [step["tool"] for step in flows["strategy_articles"]] == ["search_strategy_articles"]
    assert [step["tool"] for step in flows["strategy_videos"]] == ["search_strategy_videos"]
    assert flows["board_comparison"][0]["tool"] == "query_aggregate_report"
    assert flows["completed_hand"][0]["tool"] == "analyze_text_hand"
    assert any(step["tool"] == "advance_solver_node" for step in flows["followup_bet_size"])
    assert {step["tool"] for flow in flows.values() for step in flow} == names - {"get_coaching_guide"}
    fetch.assert_not_called()


def test_guide_only_expands_the_requested_workflow_and_rejects_invalid_pages(server):
    rpc, fetch = server
    def ask(**args):
        return rpc("tools/call", name="get_coaching_guide", arguments=args)

    overview = ask()["structuredContent"]
    assert {"strategy_videos", "strategy_articles", "completed_hand"} <= overview["workflows"].keys()
    assert "evidence_rules" not in overview and "parse_contract" not in overview
    assert not any("input" in step or "catalog" in step for steps in overview["workflows"].values()
                   for step in steps)
    selected = ask(workflow="completed_hand")["structuredContent"]
    assert set(selected["workflows"]) == {"completed_hand"}
    assert selected["workflows"]["completed_hand"][0]["input"]
    assert "no_solution" in ask(workflow="evidence")["structuredContent"]["evidence_rules"]
    step, = ask(workflow="strategy_videos")["structuredContent"]["workflows"]["strategy_videos"]
    assert "catalog" not in step
    assert {"concept", "mixed", "cite"} <= step.keys()
    assert {"takeaway", "application", "boundary"} <= set(step["concept"]["fields"])
    invalid = ask(workflow="private-value")
    assert invalid["isError"] and "private-value" not in str(invalid)
    fetch.assert_not_called()


def test_search_returns_bounded_choices_before_evidence_and_checks_the_selection(server):
    rpc, fetch = server
    q = "泡沫期 BB 防守"
    def lookup(query=q, **args):
        return rpc("tools/call", name="search_strategy_videos",
                   arguments=dict(query=query, **args))["structuredContent"]

    preview = lookup(game_format="mtt", limit=1)
    item, = preview["results"]
    assert item["concept"] and item["id"] and item["scope"]
    assert not {"example", "reference_url", "exercise", "application", "terms", "tags"} & item.keys()
    hit, = lookup(concept=item["id"], game_format="mtt")["results"]
    assert hit["id"] == item["id"] and hit["at_sec"] == 1222 and hit["application"]
    assert hit["takeaway"] and hit["boundary"] and hit["reference_url"]
    assert not {"example", "exercise", "url"} & hit.keys()
    expanded, = lookup(concept=item["id"], game_format="mtt", include_example=True)["results"]
    assert expanded["example"] and expanded.items() >= hit.items()
    assert not lookup("怎麼量化保護下注？", concept=item["id"], include_example=True)["results"]
    assert lookup(game_format="mtt", limit=1, include_example=True) == preview
    assert not lookup(concept=item["id"], game_format="cash")["results"]
    assert not lookup("這手我應該跟嗎？", concept=item["id"])["results"]
    assert not lookup(concept=item["id"] + "x")["results"]
    assert not lookup("怎麼量化保護下注？", concept=item["id"])["results"]
    assert not lookup("怎麼量化保護下注？", concept=item["concept"])["results"]
    fetch.assert_not_called()


def test_owner_can_broaden_article_search_after_no_format_match_without_solver_access(server, monkeypatch):
    rpc, fetch = server
    hit = {"article_id": 91, "url": "https://blog.gtowizard.com/example/",
           "title": "Blind defense", "author": "Emma", "source": "gtowizard", "excerpt": "Study",
           "indexed_at": "2026-12-20T12:00:00Z", "match_type": "semantic",
           "published_at": "2025-02-01", "study_tags": ["oop"], "classifier": "rules", "link_only": False,
           "derived_tags": ["blind defense", "preflop"],
           "tags": ["Multi-Table Tournaments", "Preflop"], "formats": ["mtt"], "format_basis": "tags"}
    db = AsyncMock()
    db.fetchval.side_effect = [
        json.dumps({"status": "no_results", "results": [], "semantic_available": False}),
        json.dumps({"status": "ok", "results": [hit], "semantic_available": True}),
    ]
    vector = [1.0] + [0.0] * 511
    response = Mock()
    response.json.return_value = {"data": [{"index": 0, "embedding": vector}]}
    embed = Mock(side_effect=[TimeoutError("provider unavailable"), response])
    monkeypatch.setenv("OPENAI_API_KEY", "test-only")
    monkeypatch.setattr("requests.post", embed)
    monkeypatch.setenv("SUPABASE_CONN", "postgresql://fixture")
    monkeypatch.setattr("asyncpg.connect", AsyncMock(return_value=db))
    filtered = rpc("tools/call", name="search_strategy_articles", arguments={
        "query": "blind defense", "game_format": "cash", "tags": ["oop"], "source": "gtowizard",
    })
    assert filtered["structuredContent"]["status"] == "no_results"
    assert filtered["structuredContent"]["semantic_available"] is False
    search = rpc("tools/call", name="search_strategy_articles", arguments={"query": "blind defense"})
    assert search["structuredContent"]["semantic_available"] is True
    result, = search["structuredContent"]["results"]
    assert result == hit
    assert [call.args[1:] for call in db.fetchval.await_args_list] == [
        ("blind defense", 5, "cash", None, ["oop"], "gtowizard"),
        ("blind defense", 5, None, vector, None, None),
    ]
    assert [call.kwargs["json"]["input"] for call in embed.call_args_list] == [["blind defense"]] * 2
    fetch.assert_not_called()


def test_tag_only_search_skips_embedding_and_rejects_unknown_filters_before_lookup(server, monkeypatch):
    rpc, fetch = server
    db = AsyncMock()
    hit = {"url": "https://www.pokercode.com/blog/mtt-bubble-icm", "match_type": "tags",
           "link_only": True, "published_at": None, "study_tags": ["bubble", "icm"]}
    db.fetchval.return_value = json.dumps({"status": "ok", "results": [hit], "semantic_available": False})
    embed = Mock()
    monkeypatch.setenv("OPENAI_API_KEY", "test-only")
    monkeypatch.setenv("SUPABASE_CONN", "postgresql://fixture")
    monkeypatch.setattr("requests.post", embed)
    monkeypatch.setattr("asyncpg.connect", AsyncMock(return_value=db))
    for args in ({"source": "gtowizard"}, {"query": "bubble", "tags": []}, {"tags": ["icm"] * 7},
                 {"query": "bubble", "tags": ["unknown-tag"]}, {"query": "bubble", "source": "unlisted"}):
        rejected = rpc("tools/call", name="search_strategy_articles", arguments=args)
        assert rejected["isError"]
        hint = rejected["content"][0]["text"]
        assert "unknown-tag" not in hint and "unlisted" not in hint
        assert any(field in hint for field in ("query", "tags", "source"))
    result = rpc("tools/call", name="search_strategy_articles", arguments={
        "tags": ["icm", "bubble"], "source": "pokercode", "game_format": "mtt", "limit": 3,
    })
    assert result["structuredContent"]["results"] == [hit]
    assert [call.args[1:] for call in db.fetchval.await_args_list] == [
        ("", 3, "mtt", None, ["icm", "bubble"], "pokercode"),
    ]
    embed.assert_not_called()
    fetch.assert_not_called()


@pytest.mark.parametrize("server", ["53"], indirect=True)
def test_non_owner_mcp_user_can_discover_and_call_article_search_without_solver_access(server, monkeypatch):
    from scripts.mcp_catalog import catalog

    published = catalog()
    rpc, fetch = server
    hit = {"article_id": 12, "url": "https://blog.gtowizard.com/icm/", "title": "ICM",
           "source": "gtowizard", "match_type": "hybrid", "study_tags": ["icm"], "link_only": False}
    db = AsyncMock()
    db.fetchval.return_value = json.dumps({"status": "ok", "results": [hit], "semantic_available": True})
    vector = [1.0] + [0.0] * 511
    response = Mock()
    response.json.return_value = {"data": [{"index": 0, "embedding": vector}]}
    embed = Mock(return_value=response)
    monkeypatch.setenv("OPENAI_API_KEY", "test-only")
    monkeypatch.setenv("SUPABASE_CONN", "postgresql://fixture")
    monkeypatch.setattr("requests.post", embed)
    monkeypatch.setattr("asyncpg.connect", AsyncMock(return_value=db))
    assert rpc("tools/list")["tools"] == published["tools"] + [published["strategy"]["tool"], published["strategy"]["video"]]
    assert rpc("tools/call", name="get_coaching_guide")["structuredContent"] == published["guide"]["overview"]
    result = rpc("tools/call", name="search_strategy_articles", arguments={"query": "ICM"})
    assert result["isError"] is False
    assert result["structuredContent"]["results"] == [hit]
    assert result["structuredContent"]["semantic_available"] is True
    assert [call.args[1:] for call in db.fetchval.await_args_list] == [
        ("ICM", 5, None, vector, None, None),
    ]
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
    assert "preflop" in result["structuredContent"]["reason"]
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
    # The HTTP Worker returns only content. Its published schema must accept that response.
    assert "outputSchema" not in tool
    assert "structuredContent" not in response
    metadata = next(item["text"] for item in response["content"] if item["type"] == "text")
    assert json.loads(metadata)["position"] == "BTN"
    png = next(item for item in response["content"] if item["type"] == "image")
    assert png["mimeType"] == "image/png" and b64decode(png["data"]).startswith(b"\x89PNG\r\n\x1a\n")


def test_single_size_navigation_preserves_tree_without_changing_next_hand(server):
    rpc, fetch = server
    fetch.return_value = {"next_actions": {"available_actions": [
        {"action": {"code": "R2", "betsize": 2}},
    ]}}
    node = rpc("tools/call", name="normalize_preflop_node", arguments={
        "effective_bb": 25, "players_at_table": 8, "acting_position": "LJ",
        "first_in": True, "solution_size": "single",
    })["structuredContent"]["spot"]
    assert node["gametype"] == "MTTGeneral_8m"
    advanced = rpc("tools/call", name="advance_solver_node", arguments={
        "spot": node, "street": "preflop", "action_code": "R2",
    })["structuredContent"]["spot"]
    assert advanced["solution_size"] == "single"
    assert advanced["preflop_actions"] == "F-F-R2"
    turn = dict(advanced, preflop_actions="F-F-R2-F-F-C-F-F", board="Qc7s5s7d",
                flop_actions="X-X", turn_actions="R1.6")
    rpc("tools/call", name="query_next_actions", arguments={"spot": turn})
    assert fetch.call_args.args == (42, "next-actions", {
        "gametype": "MTTGeneral_8m", "depth": 25.125, "stacks": "-".join(["25.125"] * 8),
        "preflop_actions": "F-F-R2-F-F-C-F-F", "board": "Qc7s5s7d",
        "flop_actions": "X-X", "turn_actions": "R1.6", "river_actions": "",
    })
    rpc("tools/call", name="query_next_actions", arguments={
        "spot": {"effective_bb": 25, "first_in_position": "LJ"},
    })
    assert fetch.call_args.args[2]["gametype"] == "MTTMRonlyGeneral"
    assert fetch.call_args.args[2]["stacks"] == ""


def test_single_size_hu_normalization_cannot_hide_physical_table_size(server):
    rpc, fetch = server
    result = rpc("tools/call", name="normalize_preflop_node", arguments={
        "effective_bb": 25, "players_at_table": 2, "acting_position": "SB",
        "first_in": True, "solution_size": "single",
    })["structuredContent"]
    assert result["status"] == "unsupported_solution"
    fetch.assert_not_called()


def test_turn_report_preserves_fixed_flop_and_full_totals_when_paging(server):
    rpc, fetch = server
    fetch.return_value = {
        "status": "done", "game_point": {"game": {"active_position": "BB"}},
        "action_totals": [{"action_code": "X", "frequency": .65, "solved_action_count": 2}],
        "player_totals": [{"position": "BB", "eq": .46, "ev": 3.5, "eqr": .85}],
        "solutions": [
            {"name": card, "action_solutions": [{"action_code": "X", "frequency": freq}],
             "player_solutions": [{"position": "BB", "eq": .45, "ev": 3.6, "eqr": .88}]}
            for card, freq in [("2c", .5), ("Ah", .8)]
        ],
    }
    result = rpc("tools/call", name="query_aggregate_report", arguments={
        "spot": {"effective_bb": 20, "preflop_actions": "F-F-F-F-R2-F-F-C",
                 "board": "Jd7h4d", "flop_actions": "X-R1.8-C"},
        "sort_action": "X", "limit": 1,
    })["structuredContent"]
    fetch.assert_called_once_with(42, "aggregated-report", {
        "gametype": "MTTMRonlyGeneral", "depth": 20.125, "stacks": "",
        "preflop_actions": "F-F-F-F-R2-F-F-C", "board": "Jd7h4d",
        "flop_actions": "X-R1.8-C", "turn_actions": "", "river_actions": "",
        "limit": 99999, "offset": 0,
    })
    assert result["street"] == "turn" and result["position"] == "BB"
    assert result["board_count"] == 2 and result["next_offset"] == 1
    assert result["action_totals"][0]["frequency"] == .65
    assert [row["board"] for row in result["rows"]] == ["Jd7h4dAh"]
    assert result["rows"][0]["frequencies"] == {"X": .8}
    assert result["rows"][0]["players"][0]["eq"] == .45


def test_flop_filters_apply_before_grouping_and_preserve_both_totals(server):
    rpc, fetch = server
    filters = {"flop_suits": ["rainbow"], "flop_paired": ["paired"],
               "flop_connectedness": ["disconnected"], "flop_high_card": ["K"]}
    fetch.return_value = {
        "status": "done", "game_point": {"game": {"active_position": "CO"}},
        "action_totals": [{"action_code": "X", "frequency": .195434, "solved_action_count": 1755}],
        "filtered_action_totals": [{"action_code": "X", "frequency": .223615, "solved_action_count": 16}],
        "filtered_ratio": .008687782805429865, "player_totals": [], "filtered_player_totals": [],
        "solutions": [{"name": "K", "ratio": 1.0, "player_solutions": [],
                       "action_solutions": [{"action_code": "X", "frequency": .223615}]}],
    }
    result = rpc("tools/call", name="query_aggregate_report", arguments={
        "spot": {"effective_bb": 20, "preflop_actions": "F-F-F-F-R2-F-F-C", "flop_actions": "X"},
        "filters": filters, "group": "HIGH_CARD",
    })["structuredContent"]
    assert (filters | {"group": "HIGH_CARD"}).items() <= fetch.call_args.args[2].items()
    assert result["filtered_action_totals"][0]["solved_action_count"] == 16
    assert result["filtered_ratio"] == .008687782805429865
    assert result["action_totals"][0]["solved_action_count"] == 1755
    assert result["rows"][0]["ratio"] == 1


def test_turn_hand_report_scopes_frequencies_and_player_stats_to_actor(server):
    rpc, fetch = server
    actor = {"position": "CO", "eq": .346369, "ev": 2.77139, "eqr": .776718}
    fetch.return_value = {
        "status": "done", "game_point": {"game": {"active_position": "CO"}},
        "action_totals": [{"action_code": "X", "frequency": .6, "solved_action_count": 47}],
        "player_totals": [actor, {"position": "BB", "eq": 0, "ev": 0, "eqr": 0}],
        "solutions": [{"name": "2c", "action_solutions": [{"action_code": "X", "frequency": .993}],
                       "player_solutions": [actor]}],
    }
    arguments = {"spot": {"effective_bb": 20, "preflop_actions": "F-F-F-F-R2-F-F-C",
                          "board": "Jd7h4d", "flop_actions": "X-R1.8-C", "turn_actions": "X"},
                 "hand": "KsQh"}
    result = rpc("tools/call", name="query_aggregate_report", arguments=arguments)["structuredContent"]
    assert fetch.call_args.args[2]["hand"] == result["hand"] == "KsQh"
    assert result["position"] == "CO" and result["player_totals"] == [actor]
    assert result["rows"][0]["frequencies"]["X"] == .993
    fetch.return_value["action_totals"][0]["solved_action_count"] = 49
    result = rpc("tools/call", name="query_aggregate_report", arguments=arguments)["structuredContent"]
    assert result["status"] == "hand_unavailable" and "rows" not in result


def test_subscribed_hu_solution_reaches_sb_strategy_without_padding(server):
    rpc, fetch = server
    catalog = [{"name": "MTTHUGeneral", "format": "MTT", "variant": "NLHOLDEM", "players": 2,
                "info": {"format": "hu", "ante": .125},
                "game_modes": [{"id": 684, "depth": "14.625", "stacks": None,
                                "is_subscribed": True, "info": {}}]}]
    def provider(uid, endpoint, params):
        assert uid == 42
        if endpoint == "game-modes":
            return catalog
        assert endpoint == "spot-solution" and params["gametype"] == "MTTHUGeneral"
        assert params["preflop_actions"] == params["stacks"] == ""
        assert params["depth"] == 14.625 and "mode_id" not in params
        return {"game": {"active_position": "SB", "current_street": {"type": "PREFLOP"},
                         "pot": 1.75, "bet_display_name": "Raise", "board": ""},
                "players_info": [], "action_solutions": [
                    {"action": {"code": "C"}, "total_frequency": 1, "total_combos": 1326}]}
    fetch.side_effect = provider
    search = rpc("tools/call", name="search_solver_solutions", arguments={
        "query": {"players": 2, "effective_bb": 14.5}})["structuredContent"]
    spot = search["solutions"][0]["spot"]
    def strategy():
        return rpc("tools/call", name="query_spot_solution", arguments={"spot": spot})["structuredContent"]
    result = strategy()
    assert result["position"] == "SB" and result["actions"][0]["code"] == "C"
    spot["solver_depth"] = 40.125
    assert strategy()["status"] == "mode_mismatch"
    assert sum(c.args[1] == "spot-solution" for c in fetch.call_args_list) == 1


def test_tool_errors_keep_recovery_steps_and_hide_private_data(server):
    rpc, fetch = server
    invalid = rpc("tools/call", name="search_solver_solutions",
                  arguments={"query": {"phase": "private-input"}})
    assert invalid["isError"]
    hint = invalid["content"][0]["text"]
    assert "query" in hint and "chipev" in hint and "phase" in hint
    assert "private-input" not in hint
    fetch.assert_not_called()
    fetch.side_effect = RuntimeError("private-provider-details")
    failed = rpc("tools/call", name="query_next_actions", arguments={"spot": {}})
    assert failed["isError"]
    hint = failed["content"][0]["text"]
    assert "private-provider-details" not in hint and "retry" in hint.lower()


@pytest.mark.parametrize("name,body", [
    ("analyze_text_hand", {"text": "我正在打牌，現在輪到我。按鈕 20bb AsKs 先行。"}),
    ("parse_hand_text", {"text": "Live hand. Clock is on me, BTN 20bb with AsKs."}),
    ("parse_hand_text", {"text": "這手還沒結束，我該跟嗎？"}),
    ("analyze_text_hand", {"text": "牌局正在進行，我該跟嗎？"}),
    ("analyze_text_hand", {"text": "輪到我了，該推嗎？"}),
    ("search_strategy_articles", {"query": "Hand in progress. It's my turn now. AA against a 3bet"}),
    ("search_strategy_articles", {"query": "Time bank running, my action now. BB versus SB."}),
    ("search_strategy_videos", {"query": "輪我了，泡沫期大盲防守", "concept": "bubble-cover@1222"}),
    ("search_strategy_videos", {"query": "我還在這場的休息時間，等等回去坐小盲。找盲打盲教學，下一手就要用。"}),
    ("analyze_text_hand", {"text": "I'm on break in this tournament, back in 2 minutes. SB AsKd."}),
    ("search_strategy_videos", {"query": "我还在对局中，怎么应对这里的加注？"}),
    ("search_strategy_videos", {"query": "I've got five seconds left. Should I call or fold?"}),
    ("search_strategy_videos", {"query": "It's my turn to act. Should I call?"}),
    ("search_strategy_videos", {"query": "輪到我，我該跟嗎？"}),
    ("search_strategy_videos", {"query": "轮到我，AQ 要跟吗？"}),
    ("search_strategy_videos", {"query": "I am in a live hand. Should I call?"}),
    ("search_strategy_videos", {"query": "I am playing live right now. Should I call?"}),
    ("search_strategy_videos", {"query": "Live hand. My turn, should I call?"}),
])
def test_ongoing_play_stops_text_tools_before_provider_access(server, name, body):
    rpc, fetch = server
    response = rpc("tools/call", name=name, arguments=body)
    assert response["isError"] and "post-session" in response["content"][0]["text"].lower()
    fetch.assert_not_called()


@pytest.mark.parametrize("query", [
    "昨天輪到我，我該跟嗎？最後我棄牌了，請複盤。",
    "當時輪到我，AQ 要跟嗎？賽後想看這手。",
    "I was in a live hand yesterday. When it was my turn, should I have called?",
    "I was playing live last night. Please review my hand.",
])
def test_past_decisions_still_reach_study_search(server, query):
    rpc, fetch = server
    response = rpc("tools/call", name="search_strategy_videos", arguments={"query": query})
    assert not response["isError"] and response["structuredContent"]["status"] in {"ok", "no_results"}
    fetch.assert_not_called()


def test_video_lookup_discloses_clip_without_solver_or_credentials(server):
    rpc, fetch = server
    args = {"query": "泡沫期 BB 防守", "game_format": "mtt", "limit": 1}
    choice, = rpc("tools/call", name="search_strategy_videos", arguments=args)["structuredContent"]["results"]
    answer = rpc("tools/call", name="search_strategy_videos", arguments=dict(args, concept=choice["id"], include_example=True))
    clip, = answer["structuredContent"]["results"]
    assert clip["title"] == "BB Defense Near the Bubble"
    assert clip["url"].startswith("https://app.gtowizard.com/coaching/")
    assert clip["seek_supported"] is False
    assert 0 <= clip["start_sec"] < clip["end_sec"]
    assert clip["verification"] and clip["concept"] and clip["context"]
    assert "question" not in clip and "summary" not in clip
    assert "48.6%" in clip["example"] and clip["boundary"]
    assert clip["takeaway"] and clip["application"] and "terms" not in clip
    assert clip["at_sec"] == 1222
    fetch.assert_not_called()


def test_method_search_keeps_the_reference_separate_from_a_solver_lookup(server):
    rpc, fetch = server

    def lookup(**args):
        return rpc("tools/call", name="search_strategy_videos", arguments=args)["structuredContent"]

    q = "要如何量化保護下注的效果？"
    choice, = lookup(query=q, limit=1)["results"]
    concept, = lookup(query=q, concept=choice["id"], include_example=True)["results"]
    assert "86.78%" in concept["example"]
    assert concept["kind"] == "method"
    assert concept["exercise"] and concept["application"] and concept["boundary"]
    specific = lookup(query="這手 99 小注的 EV 是多少？", concept=concept["concept"])
    assert specific["status"] == "no_results" and not specific["results"]
    fetch.assert_not_called()


def test_client_can_resolve_a_concept_from_the_guide_despite_a_vague_query(server):
    rpc, fetch = server
    guide = rpc("tools/call", name="get_coaching_guide", arguments={})["structuredContent"]
    step, = guide["workflows"]["strategy_videos"]
    tool = step["tool"]
    query = "怎麼把一看就知道答案的題目篩掉？"
    options = rpc("tools/call", name=tool, arguments={"query": query})["structuredContent"]["results"]
    concept, = [opt["id"] for opt in options if "接近的決策" in opt["concept"]]
    hit, = rpc("tools/call", name=tool, arguments={
        "query": query, "concept": concept,
    })["structuredContent"]["results"]
    assert "Close decisions" in hit["application"]
    assert hit["reference_url"].endswith("&t=418s")
    fetch.assert_not_called()


def test_history_reads_use_authenticated_subject_and_reject_oversized_pages(server, monkeypatch):
    from contextlib import asynccontextmanager
    from datetime import datetime, timezone

    rpc, solver = server
    member_ids = []

    class Connection:
        @asynccontextmanager
        async def transaction(self, *, readonly):
            assert readonly
            yield

        async def execute(self, sql, uid):
            member_ids.append(uid)

        async def fetch(self, sql, *params):
            assert member_ids == ["42"]
            stamp = datetime(2027, 1, 2, tzinfo=timezone.utc)
            return [dict(page_id=i, session_id=i, started_at=stamp, ended_at=stamp) for i in (3, 2)]

        close = AsyncMock()

    monkeypatch.setenv("SUPABASE_CONN", "test")
    monkeypatch.setattr("asyncpg.connect", AsyncMock(return_value=Connection()))
    result = rpc("tools/call", name="list_online_sessions", arguments={"limit": 1})
    page = result["structuredContent"]
    assert [s["session_id"] for s in page["sessions"]] == [3] and page["next_cursor"]
    invalid = rpc("tools/call", name="list_online_hands", arguments={"limit": 51, "session_id": 3})
    assert invalid["isError"] and member_ids == ["42"]
    solver.assert_not_called()
