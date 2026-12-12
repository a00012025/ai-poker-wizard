import asyncio
import json
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import ANY, AsyncMock, Mock

from src.live import flow as live_flow
import pytest
from src.live.report import render_session_page

from .examples import _LIVE_HAND1, _mk_result

pytestmark = pytest.mark.telegram


@pytest.mark.parametrize("success", [True, False])
@pytest.mark.integration
def test_live_batch_owner_credentials_and_persistence(live_bot, monkeypatch, success):
    bot, update, status = live_bot
    block = "Eff 20bb hero btn open AsKd"
    result = dict(_mk_result(1), date="2026-07-24")
    monkeypatch.setenv("GTOW_REFRESH_TOKEN", "must-not-leak")
    monkeypatch.setattr(live_flow, "save_session", AsyncMock(return_value=77))

    async def spawn(*args, env, **kwargs):
        assert env["GTOW_USER_ID"] == "556028753"
        assert "GTOW_REFRESH_TOKEN" not in env and "POKER_BOT_PROCESS" not in env
        if success:
            Path(args[args.index("--json-out") + 1]).write_text(json.dumps(result))
        line = (b"[1/1] completed\n" if success else
                b"provider_errors.LLMAPIUnavailableError: quota exceeded")
        return SimpleNamespace(returncode=int(not success), wait=AsyncMock(),
                               stdout=SimpleNamespace(readline=AsyncMock(side_effect=[line, b""])))

    monkeypatch.setattr(asyncio, "create_subprocess_exec", spawn)
    asyncio.run(bot._process_live_batch(update, block))
    if not success:
        status.edit_text.assert_awaited_once_with("❌ LLM API 暫時無法使用，請稍後再試。")
        live_flow.save_session.assert_not_awaited()
        return
    assert "第 1/1 手" in status.edit_text.await_args.args[0]
    live_flow.save_session.assert_awaited_once_with(
        ANY, live_flow.hand_id_for(block, result["date"]), 556028753, result)
    assert update.message.reply_text.await_args.args[0] == render_session_page(result, 0)[0]
    live_flow.set_session_message.assert_awaited_once_with(ANY, 77, 102)


@pytest.mark.parametrize("flag,should_grade", [
    (None, True), ("street1:BTN:size_missing", False), ("preflop:BTN:size_missing", True),
])
@pytest.mark.integration
def test_batch_preserves_replay_and_gates_unresolved_sizes(monkeypatch, flag, should_grade):
    hand = dict(_LIVE_HAND1, _parse_trace=[{"source": "b3", "actor": "BB"}],
                _parse_flags=[flag] if flag else [])
    monkeypatch.setattr(live_flow, "parse_block", lambda _: hand)
    grade = Mock(return_value=({}, set(), {"attempted": False}))
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation", grade)
    result = live_flow.process_batch("Eff 50bb hero bb Qd7d call")
    entry, = result["hands"]
    assert entry["ok"]
    stored = json.loads(entry["hand_row"]["parsed_json"])
    assert stored["_parse_trace"] == hand["_parse_trace"]
    assert stored["preflop_actions"] == _LIVE_HAND1["preflop_actions"]
    assert grade.call_count == int(should_grade)
    if flag:
        assert entry["dec_rows"] and all(row["excluded"] for row in entry["dec_rows"])
    if not should_grade:
        assert all(d["ungraded_reason"] == "parse_uncertain" for d in entry["decisions"])
        assert "❓" in render_session_page(result)[0]


@pytest.mark.integration
def test_live_process_batch_grades_independent_hands_in_parallel(monkeypatch):
    import threading

    from src.gtow import credentials as gto_credentials

    ready = threading.Barrier(3, timeout=5)

    def fake_grade(_hand):
        ready.wait()
        return {}, set(), {"attempted": False}

    monkeypatch.setenv("GTOW_USER_ID", "42")
    monkeypatch.setenv("LIVE_GRADE_WORKERS", "3")
    monkeypatch.setattr(
        gto_credentials, "request_credentials",
        lambda **_kwargs: SimpleNamespace(
            access_token="access", client_id="client", user_id=42))
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation", fake_grade)

    text = "\n".join([
        "Eff 8bb btn r2 hero sb fold Q9s",
        "Eff 5bb hero hj all in JTo",
        "Eff 10bb hero co raise AKo bb fold",
    ])
    select_queue = Mock(return_value=[])
    monkeypatch.setattr(live_flow, "select_queue_items", select_queue)
    result = live_flow.process_batch(text, "2026-08-21", progress=lambda _msg: None)
    select_queue.assert_called_once_with([row for h in result["hands"] for row in h["dec_rows"]])

    assert not ready.broken
    assert [hand["idx"] for hand in result["hands"]] == [1, 2, 3]
    assert [hand["raw"] for hand in result["hands"]] == text.splitlines()
    monkeypatch.setenv("LIVE_GRADE_WORKERS", "1")
    ready = threading.Barrier(1)
    sequential = live_flow.process_batch(
        text, "2026-08-21", progress=lambda _msg: None)
    assert result == sequential
    assert [hand["hand_id"] for hand in result["hands"]] == [hand["hand_id"] for hand in sequential["hands"]]
