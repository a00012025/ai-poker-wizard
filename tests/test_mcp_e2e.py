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
    }
    assert all("GTOW" not in str(t) and "GTO Wizard" not in str(t) for t in tools)
    assert all("thought_process" not in t["inputSchema"]["properties"] for t in tools)
    guide = rpc("tools/call", name="get_coaching_guide", arguments={})["structuredContent"]
    assert published["protocolVersions"][0] == init["protocolVersion"]
    assert published["serverInfo"] == init["serverInfo"]
    assert published["instructions"] == init["instructions"]
    assert published["tools"] + [published["strategy"]["tool"], published["strategy"]["video"]] == tools
    search_schema = published["strategy"]["tool"]["inputSchema"]
    assert "query" not in search_schema.get("required", [])
    props = search_schema["properties"]
    tag_choices = next(s["items"]["enum"] for s in props["tags"]["anyOf"] if "items" in s)
    sites = next(s["enum"] for s in props["source"]["anyOf"] if "enum" in s)
    assert {"3bet-pot", "multiway", "probe-bet", "bubble", "icm"} <= set(tag_choices)
    assert {"gtowizard", "bbz", "hand2note"} <= set(sites)
    assert published["guide"] | {"workflows": {
        **published["guide"]["workflows"], **published["strategy"]["workflows"],
    }} == guide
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
    assert {step["tool"] for flow in flows.values() for step in flow} <= names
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
    assert rpc("tools/call", name="get_coaching_guide")["structuredContent"] == published["guide"] | {
        "workflows": {**published["guide"]["workflows"], **published["strategy"]["workflows"]},
    }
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


def test_video_lookup_discloses_clip_without_solver_or_credentials(server):
    rpc, fetch = server
    answer = rpc("tools/call", name="search_strategy_videos", arguments={
        "query": "泡沫期 BB 防守", "game_format": "mtt", "limit": 1,
    })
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

    concept, = lookup(query="要如何量化保護下注的效果？", limit=1)["results"]
    assert "86.78%" in concept["example"]
    assert concept["kind"] == "method"
    assert concept["exercise"] and concept["application"] and concept["boundary"]
    specific = lookup(query="這手 99 小注的 EV 是多少？", concept=concept["concept"])
    assert specific["status"] == "no_results" and not specific["results"]
    fetch.assert_not_called()


def test_client_can_resolve_a_concept_from_the_guide_despite_a_vague_query(server):
    rpc, fetch = server
    guide = rpc("tools/call", name="get_coaching_guide", arguments={})["structuredContent"]
    entry, = guide["workflows"]["strategy_videos"]
    (concept,) = [name for section in entry["catalog"] for name in section["concepts"]
                  if "接近的決策" in name]
    hit, = rpc("tools/call", name=entry["tool"], arguments={
        "query": "怎麼把一看就知道答案的題目篩掉？", "concept": concept,
    })["structuredContent"]["results"]
    assert "Close decisions" in hit["application"]
    assert hit["reference_url"].endswith("&t=418s")
    fetch.assert_not_called()
