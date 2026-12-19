import asyncio
import json
import threading
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from src.gtow import credentials as gto_credentials
from src.live import flow as live_flow
from src.live.report import render_session_page

from .examples import _LIVE_HAND1

pytestmark = pytest.mark.telegram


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
def test_live_command_stages_topic_batch_before_solver_access(live_bot):
    from src.telegram_bot.live import live_command

    bot, update, _ = live_bot
    bot._get_user_refresh_token.return_value = None
    update.message.thread = 19
    blocks = ["Eff 20bb hero btn open AsKd", "Eff 30bb hero co open QsJs"]
    update.message.text = "/live " + "\n".join(blocks)
    asyncio.run(live_command(bot, update, None))
    update.message.reply_text.assert_not_awaited()
    assert bot.live_job["thread"] == 19 and bot.live_job["blocks"] == blocks
    assert bot.live_job["key"] == live_flow.hand_id_for("\n".join(blocks), bot.live_job["date"])
