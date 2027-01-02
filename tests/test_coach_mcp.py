"""Offline contract for the Telegram coach's in-process MCP adapter."""

import pytest
import asyncio
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock

from src.post_session.live_gtow import LiveGTOW
from src.post_session_mcp import build_server


pytestmark = pytest.mark.integration


def test_manual_node_examples_validate_against_the_solver_schema(monkeypatch):
    import re

    from src.coach.mcp import coach_tools
    from src.coach.mcp_menu import CoachMenu
    from src.post_session.live_gtow import SpotQuery

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    menu = CoachMenu(asyncio.run(coach_tools(42)), "想核對翻牌可用動作")
    opening, flop = [
        SpotQuery.model_validate_json(item)
        for item in re.findall(r'\{[^{}]*"effective_bb"[^{}]*\}', menu.node_hint())
    ]
    assert opening.first_in_position and not opening.preflop_actions
    assert flop.preflop_actions and flop.board and flop.flop_actions == "X"


def test_bot_exposes_shared_http_tools_with_their_real_schema(monkeypatch):
    from src.coach.mcp import coach_tools

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    http = build_server(LiveGTOW(), object(), "https://issuer.test", "https://review.test/mcp")
    tools = asyncio.run(coach_tools(42))
    public = {
        t.name: t.inputSchema for t in asyncio.run(http.list_tools())
        if t.name not in {"search_strategy_articles", "search_strategy_videos"}
    }
    coach = {t["name"]: t["parameters"] for t in tools}
    routes = public.pop("get_coaching_guide")["properties"]["workflow"]
    allowed = coach.pop("get_coaching_guide")["properties"]["workflow"]
    assert set(allowed["enum"]) == set(routes["enum"]) - {"strategy_articles", "strategy_videos"}
    assert allowed["default"] == routes["default"] == "overview"
    assert coach == public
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


@pytest.mark.parametrize("flow", ["same_node", "string_depth", "other_depth", "worker_followup", "worker_retry"])
def test_chart_goes_once_to_telegram_and_only_metadata_reaches_coach(monkeypatch, flow):
    from src.coach import mcp
    from src.coach.worker_tools import Coach
    from src.gtow.api import request_scope
    from src.poker_session import PokerSession
    from src.post_session.live_gtow import SpotQuery
    from src.telegram_bot import state
    from src.telegram_bot.bot import PokerWizardBot
    from src.telegram_bot.transport import Chat, Telegram
    from src.telegram_bot.worker_chat import _Replies

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    monkeypatch.delenv("GTOW_USER_ID", raising=False)
    worker_followup = flow.startswith("worker")
    node = {"game": {"active_position": "CO", "current_street": {"type": "preflop"}},
            "players_info": [{"player": {"position": "CO"}}], "action_solutions": []}

    def solve(url, params, timeout, post_json):
        assert url.endswith("/spot-solution/") and params["preflop_actions"] == "F-F-F-F"
        return SimpleNamespace(status_code=200, raise_for_status=lambda: None, json=lambda: node)

    chart = {"name": "query_range_chart", "description": "chart", "inputSchema": {"type": "object"}}
    call = SimpleNamespace(type="function_call", name="query_range_chart", call_id="first",
                           arguments='{"spot": {"first_in_position": "CO", "effective_bb": 25}}')
    create = AsyncMock(side_effect=[
        SimpleNamespace(id="res", output=[call]), SimpleNamespace(output=[], output_text="解讀"),
    ])
    client = SimpleNamespace(responses=SimpleNamespace(create=create))
    adapter = Coach(42, client, [chart]) if worker_followup else mcp
    db = SimpleNamespace(save_tool_call=AsyncMock())
    session = PokerSession(db, client=client, coach_mcp=adapter)
    question = "請畫出這手的 13×13 方格"
    photos = []
    fail_once = flow == "worker_retry"

    async def send(method, payload):
        nonlocal fail_once
        if method == "sendPhoto":
            if fail_once:
                fail_once = False
                raise TimeoutError
            photos.append(payload)

    async def run():
        depth = 20 if flow == "other_depth" else 25
        params, _ = SpotQuery(first_in_position="CO", effective_bb=depth).provider_params()
        if flow == "string_depth":
            params["depth"] = "25.125"
        session.hand_contexts[42] = {
            "hand": {"hero_position": "CO"}, "solutions": [node],
            "hero_spots": [{"street": "preflop", "params": params}],
        }
        if worker_followup:
            replies = _Replies({"id": 42, "type": "private"}, session, send)
            answer = await session._chat(42, question, user_id=42)
            await replies.final(answer, False, question)
            assert bool(photos) == (flow != "worker_retry")
            restored = PokerSession(client=client, coach_mcp=adapter)
            state.decode(restored, 42, state.encode(session, 42))
            bot = PokerWizardBot(restored)
        else:
            bot = PokerWizardBot(session)
            await session.coach_parsed_hand(42, {}, hand_description="", user_text=question,
                                            source_instruction="", user_id=42)
        update = SimpleNamespace(effective_chat=Chat(Telegram(send), {"id": 42}))
        await bot._send_pending_range_images(update, 42, "test")
        await bot._send_pending_range_images(update, 42, "test")
        assert not bot.session_manager.pending_images

    with request_scope(42, solve):
        asyncio.run(run())
    assert [p["chat_id"] for p in photos] == ([42, 42] if flow == "other_depth" else [42])
    assert photos[-1]["photo"].startswith(b"\x89PNG\r\n\x1a\n")
    assert "CO" in photos[-1]["caption"] and "25bb" in photos[-1]["caption"]
    offered = {tool["name"]: tool for tool in create.await_args_list[0].kwargs["tools"]}
    description = offered["query_range_chart"]["description"]
    assert "Telegram" in description and "MCP Apps" not in description
    evidence = json.loads(create.await_args.kwargs["input"][0]["output"])
    if worker_followup:
        evidence = json.loads(evidence["facts"])
        assert json.loads(db.save_tool_call.await_args.kwargs["tool_result"]) == evidence
    assert evidence["position"] == "CO" and evidence["resolved_depth_bb"] == 25
    assert "png" not in evidence and "iVBORw0KGgo" not in str(create.await_args)


@pytest.mark.chat_contract
@pytest.mark.parametrize("last", ["CO", "BTN"])
def test_last_requested_grid_wins_across_cached_and_mcp_queries(monkeypatch, last):
    from src.coach import mcp
    from src.gtow.api import request_scope
    from src.poker_session import PokerSession
    from src.telegram_bot.worker_chat import _Replies

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    monkeypatch.setattr(LiveGTOW, "range_chart", lambda *_: {
        "status": "ok", "position": "CO", "resolved_depth_bb": 25, "street": "preflop", "png": b"CO",
    })
    calls = [
        SimpleNamespace(type="function_call", name="query_range_chart", call_id="CO",
                        arguments='{"spot":{"first_in_position":"CO","effective_bb":25}}'),
        SimpleNamespace(type="function_call", name="query_gto", call_id="BTN",
                        arguments='{"street":"preflop","position":"BTN","include_range":true}'),
    ]
    if last == "CO":
        calls.reverse()
    create = AsyncMock(side_effect=[
        SimpleNamespace(id="r", output=calls), SimpleNamespace(output=[], output_text="解讀"),
    ])
    session = PokerSession(client=SimpleNamespace(responses=SimpleNamespace(create=create)), coach_mcp=mcp)
    session.hand_contexts[42] = {
        "_range_img_sent": True, "hand": {"hero_position": "BTN"}, "hero_spots": [{"street": "preflop"}],
        "solutions": [{"game": {"active_position": "BTN", "current_street": {"type": "preflop"},
                                "board": "", "pot": 2.5, "bet_display_name": "Raise"},
                       "players_info": [{"player": {"position": "BTN"}}], "action_solutions": []}],
    }
    send = AsyncMock()
    replies = _Replies({"id": 42, "type": "private"}, session, send)
    question = "對照 CO 和這手 BTN 的翻前範圍圖。"

    async def run():
        answer = await session._chat(42, question, user_id=42)
        await replies.final(answer, False, question)

    with request_scope(42, lambda *args, **kwargs: pytest.fail("cached node was re-solved")):
        asyncio.run(run())
    assert all(json.loads(item["output"])["status"] == "ok" for item in create.await_args.kwargs["input"])
    photo, = [payload for (method, payload), _ in send.await_args_list if method == "sendPhoto"]
    assert last in photo["caption"]
    assert (photo["photo"] == b"CO") is (last == "CO")


@pytest.mark.parametrize("worker", [False, True])
@pytest.mark.parametrize("request_chart", [False, True])
def test_standalone_lookup_only_delivers_its_new_chart(monkeypatch, worker, request_chart):
    from src.coach import mcp
    from src.poker_session import PokerSession
    from src.telegram_bot.bot import PokerWizardBot
    from src.telegram_bot.transport import Chat, Telegram
    from src.telegram_bot.worker_chat import _Replies

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    spot = {"first_in_position": "CO", "effective_bb": 25}
    monkeypatch.setattr(LiveGTOW, "range_chart", lambda *_: {
        "status": "ok", "spot": spot, "position": "CO", "resolved_depth_bb": 25,
        "street": "preflop", "png": b"CO 25bb",
    })
    call = SimpleNamespace(type="function_call", name="query_range_chart", call_id="chart",
                           arguments=json.dumps({"spot": spot}))
    responses = [SimpleNamespace(output=[], output_text="解讀")]
    if request_chart:
        responses.insert(0, SimpleNamespace(id="res", output=[call]))
    client = SimpleNamespace(responses=SimpleNamespace(create=AsyncMock(side_effect=responses)))
    session = PokerSession(client=client, coach_mcp=mcp)
    session.hand_contexts[42] = {
        "hand": {"hero_position": "BTN"}, "hero_spots": [{"street": "preflop"}],
        "solutions": [{"game": {"active_position": "BTN", "current_street": {"type": "preflop"}},
                       "players_info": [{"player": {"position": "BTN"}}], "action_solutions": []}],
    }
    session.pending_images[42] = [(b"old retry", "BTN")]
    question = "不談上一手，請用 solver 查 CO 25bb 的開池範圍" + ("圖" if request_chart else "")
    send = AsyncMock()
    target = {"id": 42, "type": "private"}

    async def run():
        if worker:
            replies = _Replies(target, session, send)
            answer = await session.send_message(42, question, user_id=42)
            await replies.final(answer, False, question)
        else:
            chat = Chat(Telegram(send), target)
            message = SimpleNamespace(chat=chat, reply_text=AsyncMock())
            update = SimpleNamespace(effective_chat=chat, message=message)
            await PokerWizardBot(session)._run_analysis_reply(
                update, "test", AsyncMock(), "token", 0, question, 42,
            )
            message.reply_text.assert_awaited_once()

    asyncio.run(run())
    photos = [payload["photo"] for (method, payload), _ in send.await_args_list if method == "sendPhoto"]
    assert photos == ([b"CO 25bb"] if request_chart else [])
    assert not session.hand_contexts[42].get("_range_img_sent")
    if not request_chart:
        assert session.pending_images[42] == [(b"old retry", "BTN")]


def test_private_chart_is_hidden_in_group_even_for_authorized_sender(monkeypatch):
    from src.coach import mcp
    from src.poker_session import PokerSession
    from src.telegram_bot.bot import PokerWizardBot

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    create = AsyncMock(return_value=SimpleNamespace(output=[], output_text="解讀"))
    client = SimpleNamespace(responses=SimpleNamespace(create=create))
    session = PokerSession(client=client, coach_mcp=mcp)
    PokerWizardBot(session)
    asyncio.run(session._chat(-99, "請畫出範圍圖", user_id=42))
    tools = {t["name"] for t in create.await_args.kwargs["tools"]}
    assert "query_range_chart" not in tools


@pytest.mark.chat_contract
def test_worker_reserves_io_for_delivery_after_a_long_solver_search():
    from src.coach.worker_tools import Coach
    from src.gtow.worker import Provider

    provider = Provider(None, None)
    tools = [dict(name="search_solver_solutions", description="", inputSchema={})]
    coach = Coach(42, None, tools, telegram_provider=provider)
    for _ in range(23):
        provider.count_request()
    assert asyncio.run(coach.coach_tools(42))
    provider.count_request()
    assert not asyncio.run(coach.coach_tools(42))
    with pytest.raises(RuntimeError, match="budget"):
        provider.count_request()
