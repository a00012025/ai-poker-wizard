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
    final_reply = asyncio.Event()

    class Pool:
        uid = 42

        def acquire(self):
            from contextlib import nullcontext
            return nullcontext(self)

        async def fetch(self, sql, *args):
            assert "telegram_receipts" in sql and args == (42, 123)
            if replay_hand:
                return [dict(slot="status", message_id=1, hand_data=replay_hand)]
            return []

        async def fetchrow(self, sql, *args):
            if "analysis_snapshots" in sql and (snapshot := dict(database).get("analysis_snapshots")):
                assert args == (self.uid,)
                return dict(snapshot, expected_json=None)
            return None

        async def fetchval(self, sql, *args):
            assert "hand_histories" in sql and args[0] == self.uid
            return "H3515"

        async def execute(self, sql, *args):
            import re
            match = re.search(r"INSERT INTO (\w+)\s*\(([^)]+)\)", sql)
            table = match[1]
            if table == "message_logs":
                await final_reply.wait()
            row = dict(zip((col.strip() for col in match[2].split(",")), args, strict=True))
            assert row["chat_id"] == self.uid
            database.append((table, row))

    async def tg(method, payload):
        if method == "download":
            assert payload["file_id"] == "large"
            return b"jpeg"
        assert payload["chat_id"] == 42
        if method == "sendMessage":
            messages.append(payload)
            if "這手牌已完成" in payload["text"]:
                final_reply.set()
            return {"message_id": len(messages)}

    async def post(payload):
        calls.append(payload)
        if isinstance(payload["input"], list):
            answer = (dict(hand=dict(hand, player_stacks=[25]*8, dealt=False))
                      if len(calls) == 1 else dict(hero_hand="AsQs", hero_position="CO"))
            text = json.dumps(answer)
        elif payload.get("text", {}).get("format"):
            text = json.dumps(dict(hand=dict(hand, gametype="MTTGeneral", effective_bb=25)))
        elif "影片教材" in payload["input"]:
            text = "這手牌已完成。先比兩家打光後的後手。\n[原片]"
        else:
            text = "這手牌已完成。"
        return dict(id="r", usage={"total_tokens": 7}, output=[
            dict(type="message", content=[dict(type="output_text", text=text)])])

    def solve(url, params, timeout, post_json):
        return SimpleNamespace(status_code=200, raise_for_status=lambda: None,
                               json=lambda: node if url.endswith("/spot-solution/") else [])

    async def turn(content, state=None):
        with request_scope(42, solve):
            return await chat(42, {"update_id": 123, "message": {**msg, **content}, "state": state},
                              SimpleNamespace(responses=Responses(post)), tg, pool=Pool())

    replay_hand = None
    for message, source in [({"text": "25bb HJ open 2bb CO AsQs 3bet 5bb all fold"}, "text"),
                            ({"photo": [{"file_id": "small"}, {"file_id": "large"}]}, "image")]:
        calls.clear()
        database.clear()
        messages.clear()
        final_reply.clear()
        state = (await asyncio.wait_for(turn(message), 3))["state"]
        assert sum(path == "message_logs" for path, _ in database) == 1
        stored = json.loads(zlib.decompress(base64.b64decode(state)))
        assert stored["last"] == "H3515", stored.keys()
        assert stored["context"]["_followup_buttons"]
        assert "hdm:H3515" in json.dumps(messages)
        assert "這手牌已完成" in messages[-1]["text"]
        rows = dict(database)
        assert rows["message_logs"]["telegram_update_id"] == 123
        assert rows["deviations"]["hand_history_id"] == 3515
        assert rows["analysis_snapshots"]["source_type"] == source
        if source == "image":
            assert rows["analysis_snapshots"]["image_data"] == b"jpeg"
        assert rows["token_usage"]["api_calls"] == (3 if source == "image" else 2)
        replay_hand = rows["analysis_snapshots"]["parsed_json"]
        calls.clear()
        await turn(message)
        assert len(calls) == 1 and "preflop#1" in calls[0]["input"], "retry parsed the same hand again"
        replay_hand = None
        calls.clear()
        after = (await turn({"text": "為什麼？"}, state))["state"]
        assert len(calls) == 1 and "為什麼" in calls[0]["input"]
        assert len(json.loads(zlib.decompress(base64.b64decode(after)))["history"]) == 4
        names = {t["name"] for t in calls[0]["tools"]}
        assert "lookup_hand" in names and "query_ledger_summary" in names and "get_progress" in names

    # Without a saved session the translator still needs the last reviewed hand.
    calls.clear()
    await turn({"text": "請把上一手翻譯成英文。"})
    translation, = calls
    assert "H3515" in translation["input"] and "AsQs" in translation["input"]
    assert not translation.get("tools") and "reply_markup" not in messages[-1]

    # A matching post-session question should get one playable recommendation,
    # without feeding the resource back to the model on the next turn.
    clip = "https://app.gtowizard.com/coaching/previous?video_id=1e9a562b-7981-4fb0-93c9-735328cc0607"
    reviewed = (await turn({"text": "泡沫期 BB 防守"}, after))["state"]
    card = messages[-1]
    assert "48.6%" in calls[-1]["input"]
    assert "BB Defense Near the Bubble" in card["text"] and "[原片]" not in card["text"]
    assert [b.get("url") for row in card["reply_markup"]["inline_keyboard"] for b in row].count(clip) == 1
    await turn({"text": "為什麼？"}, reviewed)
    assert "BB Defense Near the Bubble" not in calls[-1]["input"]
    assert "影片教材" not in calls[-1]["input"]
    assert clip not in json.dumps(messages[-1])

    for pending in ({"text": "現在輪到我，用 single size"},
                    {"photo": [{"file_id": "large"}], "caption": "時間快到了，現在輪到我"}):
        calls.clear()
        messages.clear()
        await turn(pending, reviewed)
        assert not calls and len(messages) == 1, "pending action triggered analysis"
        assert "完成牌局" in messages[0]["text"] and "reply_markup" not in messages[0]

    calls.clear()
    database.clear()
    messages.clear()
    live = base64.b64encode(zlib.compress(b'{"live":true}')).decode()
    assert await turn({"text": "test"}, live) == {"fallback": True}
    assert await turn({"from": {"id": 7}, "text": "test"}) == {"fallback": True}
    assert await turn({"text": "/clear", "entities": [
        {"type": "bot_command", "offset": 0, "length": 6}]}, live) == {"fallback": True}
    assert not calls and not database and not messages


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    asyncio.run(replay())
else:
    import pytest

    @pytest.mark.integration
    @pytest.mark.chat_contract
    def test_private_text_photo_and_cold_followup(tmp_path):
        subprocess.run([sys.executable, "-B", "-S", str(Path(__file__).resolve())],
                       cwd=tmp_path, env={}, check=True)
        assert not list(tmp_path.iterdir())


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
