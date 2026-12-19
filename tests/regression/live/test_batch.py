import asyncio
import json
import threading
from contextlib import nullcontext
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import ANY, AsyncMock, Mock

import pytest

from src.gtow import credentials as gto_credentials
from src.live import flow as live_flow
from src.live.report import render_session_page

from .examples import _LIVE_HAND1, _mk_result

pytestmark = pytest.mark.telegram


@pytest.mark.parametrize("success", [True, False])
@pytest.mark.integration
def test_live_batch_owner_credentials_and_persistence(live_bot, monkeypatch, success):
    bot, update, status = live_bot
    conn = SimpleNamespace(transaction=nullcontext)
    bot.db.pool.acquire = lambda: nullcontext(conn)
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
        conn, live_flow.hand_id_for(block, result["date"]), 556028753, result)
    assert update.message.reply_text.await_args.args[0] == render_session_page(result, 0)[0]
    live_flow.set_session_message.assert_awaited_once_with(ANY, 77, 102)


@pytest.mark.integration
def test_only_preflop_accepts_a_size_proxy_but_both_hands_stay_out_of_stats(monkeypatch):
    trace = [{"source": "b3", "actor": "BB"}]
    missing = ["street1:BTN:size_missing", "preflop:BTN:size_missing"]
    hands = [dict(_LIVE_HAND1, _parse_trace=trace, _parse_flags=[flag]) for flag in missing]
    monkeypatch.setattr(live_flow, "parse_block", Mock(side_effect=hands))
    grade = Mock(return_value=({}, {}))
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation", grade)
    result = live_flow.process_batch("Eff 50bb hero bb Qd7d call\nEff 50bb hero bb Qd7d", _allow_parallel=False)
    grade.assert_called_once_with(hands[1])
    for entry in result["hands"]:
        assert entry["ok"] and entry["dec_rows"] and all(row["excluded"] for row in entry["dec_rows"])
        stored = json.loads(entry["hand_row"]["parsed_json"])
        assert stored["_parse_trace"] == trace and stored["preflop_actions"] == _LIVE_HAND1["preflop_actions"]
    assert all(d["ungraded_reason"] == "parse_uncertain" for d in result["hands"][0]["decisions"])
    assert "❓" in render_session_page(result)[0]


@pytest.mark.integration
def test_live_process_batch_grades_independent_hands_in_parallel(monkeypatch):
    ready = threading.Barrier(3, timeout=5)

    def fake_grade(_hand):
        ready.wait()
        return {}, {}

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
    assert result == live_flow.process_batch(text, "2026-08-21")


@pytest.mark.integration
def test_local_report_cannot_publish_a_session_if_button_storage_fails(postgres, live_bot, monkeypatch):
    async def scenario(conn):
        bot, update, status = live_bot
        uid = update.effective_chat.id
        await conn.execute(f"""CREATE TEMP TABLE live_sessions(
            id bigserial PRIMARY KEY, user_id bigint DEFAULT {uid}, chat_id bigint,
            session_key text, result_json jsonb CHECK (NOT (result_json ? 'telegram_menu')),
            UNIQUE(user_id, session_key))""")
        bot.db.pool = SimpleNamespace(acquire=lambda: nullcontext(conn),
                                      fetchval=conn.fetchval, execute=conn.execute)

        async def spawn(*args, **kwargs):
            Path(args[args.index("--json-out") + 1]).write_text(json.dumps(_mk_result(1)))
            return SimpleNamespace(returncode=0, wait=AsyncMock(),
                                   stdout=SimpleNamespace(readline=AsyncMock(return_value=b"")))

        monkeypatch.setattr(asyncio, "create_subprocess_exec", spawn)
        await bot._process_live_batch(update, "Eff 20bb hero btn open AsKd")
        assert "匯入失敗" in status.edit_text.await_args.args[0]
        assert not await conn.fetchval("SELECT EXISTS(SELECT FROM live_sessions)")

    postgres(scenario)
