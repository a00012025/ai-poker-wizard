"""Telegram turns run without a local disk, site packages or provider credentials."""
import asyncio
import base64
import json
from pathlib import Path
import subprocess
import sys
from types import SimpleNamespace
import zlib


async def replay():
    from src.coach.worker_openai import Responses
    from src.gtow.api import request_scope
    from src.telegram_bot.worker_chat import chat
    from tests.regression.coach_fixtures import _preflop_node

    node = _preflop_node("CO", "AQs", 2.5, [("R5", 0, 1, 0, 1)])
    node["game"].update(current_street={"type": "preflop"}, bet_display_name="Raise")
    node["action_solutions"][0]["total_combos"] = 1
    node["action_solutions"][0]["action"]["betsize"] = 5
    hand = dict(players_at_table=8, hero_position="CO", hero_hand="AsQs",
                preflop_actions="F-F-F-R2-R5-F-F-F-F", streets=[])
    msg = {"chat": {"id": 42, "type": "private"}, "from": {"id": 42}}
    calls, database, messages = [], [], []
    first_reply = asyncio.Event()

    async def rest(method, path, payload):
        if path == "/message_logs":
            await first_reply.wait()
        database.append((path, payload))
        if path == "/rpc/save_chat_hand":
            return "H3515"
        if method == "GET":
            return []

    async def tg(method, payload):
        if method == "download":
            assert payload["file_id"] == "large"
            return b"jpeg"
        assert payload["chat_id"] == 42
        if method == "sendMessage":
            messages.append(payload)
            first_reply.set()
            return {"message_id": len(messages)}

    async def post(payload):
        calls.append(payload)
        if isinstance(payload["input"], list):
            answer = (dict(hand=dict(hand, player_stacks=[25]*8, dealt=False))
                      if len(calls) == 1 else dict(hero_hand="AsQs", hero_position="CO"))
            text = json.dumps(answer)
        elif payload.get("text", {}).get("format"):
            text = json.dumps(dict(hand=dict(hand, gametype="MTTGeneral", effective_bb=25)))
        else:
            text = "這手牌已完成。"
        return dict(id="r", usage={"total_tokens": 7}, output=[
            dict(type="message", content=[dict(type="output_text", text=text)])])

    def solve(url, params, timeout, post_json):
        return SimpleNamespace(status_code=200, raise_for_status=lambda: None,
                               json=lambda: node if url.endswith("/spot-solution/") else [])

    async def turn(content, state=None):
        with request_scope(42, solve):
            return await chat(42, {"message": {**msg, **content}, "state": state},
                              SimpleNamespace(responses=Responses(post)), rest, tg, pool=SimpleNamespace(uid=42))

    for message, source in [({"text": "25bb HJ open 2bb CO AsQs 3bet 5bb all fold"}, "text"),
                            ({"photo": [{"file_id": "small"}, {"file_id": "large"}]}, "image")]:
        calls.clear()
        database.clear()
        messages.clear()
        first_reply.clear()
        state = (await asyncio.wait_for(turn(message), 3))["state"]
        assert sum(path == "/message_logs" for path, _ in database) == 1
        stored = json.loads(zlib.decompress(base64.b64decode(state)))
        assert stored["last"] == "H3515", stored.keys()
        assert stored["context"]["_followup_buttons"]
        assert "hdm:H3515" in json.dumps(messages)
        assert "這手牌已完成" in messages[-1]["text"]
        rows = dict(database)
        assert rows["/deviations"]["hand_history_id"] == 3515
        assert rows["/analysis_snapshots"]["source_type"] == source
        if source == "image":
            assert rows["/analysis_snapshots"]["image_data"] == "\\x6a706567"
        assert rows["/token_usage"]["api_calls"] == (3 if source == "image" else 2)
        calls.clear()
        after = (await turn({"text": "為什麼？"}, state))["state"]
        assert len(calls) == 1 and "為什麼" in calls[0]["input"]
        assert len(json.loads(zlib.decompress(base64.b64decode(after)))["history"]) == 4
        names = {t["name"] for t in calls[0]["tools"]}
        assert "lookup_hand" in names and "query_ledger_summary" in names and "get_progress" in names

    calls.clear()
    database.clear()
    messages.clear()
    live = base64.b64encode(zlib.compress(b'{"live":true}')).decode()
    assert await turn({"text": "test"}, live) == {"fallback": True}
    assert await turn({"from": {"id": 7}, "text": "test"}) == {"fallback": True}
    assert not calls and not database and not messages


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    asyncio.run(replay())
else:
    import pytest

    @pytest.mark.integration
    def test_private_text_photo_and_cold_followup(tmp_path):
        subprocess.run([sys.executable, "-B", "-S", str(Path(__file__).resolve())],
                       cwd=tmp_path, env={}, check=True)
        assert not list(tmp_path.iterdir())

    def test_worker_hand_lookup_is_scoped_and_cannot_inject_rest_filters():
        from src.telegram_bot.worker_store import ChatStore

        calls = []

        async def rest(method, path, data):
            calls.append(path)
            return []

        async def run():
            store = ChatStore(42, rest)
            with pytest.raises(ValueError):
                await store.find_hand(7, "H3515")
            assert not await store.get_last_hand(42, "1&chat_id=eq.7")
            assert not calls
            assert not await store.find_hand(42, "H3515")
            assert len(calls) == 2
            for path in calls:
                assert "chat_id=eq.42" in path and "hand_id=like.*H3515" in path

        asyncio.run(run())

    def test_worker_provider_failures_do_not_log_messages_or_service_urls(caplog):
        import logging
        from src.poker_session import PokerSession

        async def fail(**kwargs):
            raise RuntimeError("private-provider-url")

        client = SimpleNamespace(responses=SimpleNamespace(create=fail))
        session = PokerSession(client=client)
        with caplog.at_level(logging.DEBUG), pytest.raises(RuntimeError):
            asyncio.run(session.send_message(42, "private-hand-description"))
        assert "private-provider-url" not in caplog.text
        assert "private-hand-description" not in caplog.text

    @pytest.mark.parametrize("live,resend", [(True, ["TM1", "15"]), (False, None)])
    def test_clear_retains_only_live_flags(live, resend):
        from src.worker_hands import dispatch

        replies = []
        async def fetch(url, **opts):
            assert url.endswith("/sendMessage")
            replies.append(json.loads(opts["body"]))
            async def text():
                return '{"ok":true,"result":{"message_id":1}}'
            return SimpleNamespace(status=200, text=text)

        snapshot = dict(history=[["a","b"]], context={"hand":"AhAs"}, last="H123",
                        range=["eA==","hand"], live=live, resend=resend)
        packed = base64.b64encode(zlib.compress(json.dumps(snapshot).encode())).decode()
        msg = {"from":{"id":42}, "chat":{"type":"private","id":42}, "text":"/clear",
               "entities":[{"type":"bot_command","offset":0,"length":6}]}
        event = dict(path="telegram/chat", uid=42, access=None, body=dict(message=msg, state=packed))
        status, data = asyncio.run(dispatch(event, fetch, SimpleNamespace(BOT_TOKEN="fixture")))
        assert status == 200 and [x["chat_id"] for x in replies] == [42]
        saved = data["result"]["state"]
        if live:
            state = json.loads(zlib.decompress(base64.b64decode(saved)))
            assert {k:v for k,v in state.items() if v} == {"live":live,"resend":resend}
        else:
            assert saved is None
