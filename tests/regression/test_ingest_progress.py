"""Progress reporting with a fake clock and Telegram client."""

import asyncio
import gzip
import json
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest

from src.ledger.ingest_runner import (
    format_eta, parse_list_scan_new_count, parse_progress, progress_stage_label,
    render_bar, render_status,
)


@pytest.mark.parametrize("line,progress,new", [
    ("  list scan: 1000/2701 (555 new)", (1000, 2701), 555),
    ("  detail write: 126/241", (126, 241), None),
    ("  list-only sweep: 500/1700", (500, 1700), None),
    ("  list sweep: 320 new...", None, None),
    ("  detail sweep: skipped 4 hands", None, None),
    ("攝取中…", None, None),
])
def test_scanned_fraction_is_distinct_from_new_count(line, progress, new):
    assert parse_progress(line) == progress
    assert parse_list_scan_new_count(line) == new


@pytest.mark.parametrize("done,total,filled", [(0, 10, 0), (5, 10, 5), (10, 10, 10),
                                               (999, 10, 10), (0, 0, 0)])
def test_progress_bar_clamps_to_width(done, total, filled):
    assert render_bar(done, total, width=10) == "▓" * filled + "░" * (10 - filled)


def test_eta_requires_a_rate_and_remaining_work():
    for done, elapsed in [(0, 5), (20, 0), (240, 60)]:
        assert format_eta(done, 240, elapsed) is None
    assert "50 秒" in format_eta(100, 200, 50)
    assert "11 分" in format_eta(20, 240, 60)


def test_progress_stages_distinguish_scan_write_and_prep_but_group_detail_batches():
    labels = [progress_stage_label("攝取中", f"  {stage}: 1/2")
              for stage in ("list scan", "list write", "detail prep", "detail sweep", "detail write")]
    assert len(set(labels[:4])) == 4 and "攝取中" not in labels
    assert labels[3] == labels[4]


def test_discovered_count_is_visible_with_or_without_total():
    running = render_status("攝取中", None, 3, {}, running_count=320)
    assert "攝取中" in running and "已發現" in running and "320" in running
    assert "▓" not in running and "░" not in running
    scan = render_status("比對", (1000, 2701), 30, {}, new_count=555)
    assert "1000/2701" in scan and "已發現 555" in scan


def test_render_status_detail_stage_has_bar_and_eta():
    text = render_status("攝取中", (120, 240), 60, {})
    assert all(part in text for part in ("▓", "░", "50%", "120/240", "剩約"))


def test_summary_only_lists_slow_stages():
    text = render_status("重建", None, 60, {"掃描": 57, "補分類": 9, "摘要": 168})
    assert "掃描 57s" in text and "摘要 2m48s" in text and "補分類" not in text


@pytest.mark.parametrize("stage,line,advance,edits", [
    ("攝取中", "detail sweep: 11/240", 0, 1),
    ("攝取中", "detail sweep: 60/240", 5, 2),
    ("攝取中", "detail write: 10/240", 0, 1),
    ("攝取中", "list scan: 100/1241 (12 new)", 0, 2),
    ("補 spot 分類", None, 0, 2),
])
def test_status_debounces_only_the_same_visible_stage(stage, line, advance, edits):
    from src.ledger.ingest_runner import _LiveStatus

    bot = AsyncMock()

    async def update():
        now = 1000
        live = _LiveStatus(bot, 1, 2, now=lambda: now)
        await live.update("攝取中", "detail sweep: 10/240")
        now += advance
        await live.update(stage, line)

    asyncio.run(update())
    assert bot.edit_message_text.await_count == edits


def test_unchanged_telegram_message_does_not_abort_sync():
    from telegram.error import BadRequest
    from src.ledger.ingest_runner import _LiveStatus

    bot = AsyncMock()
    bot.edit_message_text.side_effect = BadRequest("Message is not modified")
    live = _LiveStatus(bot, 1, 2)
    asyncio.run(live.update("攝取中", "detail sweep: 10/240"))
    asyncio.run(live.settle("完成"))
    assert bot.edit_message_text.await_count == 2


@pytest.mark.integration
@pytest.mark.parametrize("mode,count", [("incremental", 0), ("full", 413)])
def test_sync_notifies_and_reviews_only_new_hands(monkeypatch, mode, count):
    from src.ledger import ingest_runner as runner

    async def script(env, *args, on_line=None):
        if on_line:
            assert ("--backfill" if mode == "full" else "--incremental") in args
            await on_line("detail sweep: 120/240")
            await on_line("detail write: 180/240")
            return 0, f"INGEST list={count} detail={count} decisions={count}"
        return 0, "OK"

    bot, db = AsyncMock(), AsyncMock()
    bot.send_message.return_value = SimpleNamespace(chat_id=42, message_id=999)
    job = {"id": "req", "user_id": 42, "mode": mode}
    monkeypatch.setenv("OWNER_CHAT_ID", "42")
    monkeypatch.setattr(runner, "_EDIT_DEBOUNCE_S", 0)
    monkeypatch.setattr(runner, "_claim_next", AsyncMock(return_value=job))
    monkeypatch.setattr(runner, "_run_script", script)
    for name in ("_set", "_expire_stale", "_recent_permanent_mismatch", "_send_session_review"):
        monkeypatch.setattr(runner, name, AsyncMock(return_value=True))

    assert asyncio.run(runner.process_next(object(), bot, db))
    assert runner._set.await_args.kwargs["status"] == "done"
    assert runner._recent_permanent_mismatch.await_count == (mode == "incremental")
    assert runner._send_session_review.await_count == bool(count)
    edits = [call.kwargs["text"] for call in bot.edit_message_text.await_args_list]
    assert any("50%" in edit for edit in edits) and any("75%" in edit for edit in edits)
    if count:
        assert bot.send_message.await_count == 2
        assert str(count) in bot.send_message.await_args.args[1]
        assert "%" not in edits[-1]
        bot.delete_message.assert_not_awaited()
    else:
        bot.send_message.assert_awaited_once()
        bot.delete_message.assert_awaited_once_with(chat_id=42, message_id=999)


@pytest.mark.integration
def test_monthly_archive_is_scanned_once_for_all_pending_hands(tmp_path, monkeypatch):
    from src.ledger import ingest as ledger

    path = tmp_path / "2026-07.jsonl.gz"
    records = [{"hand_id": "h1", "v": 1}, {"hand_id": "h2", "v": 2}]
    with gzip.open(path, "wt") as archive:
        archive.writelines(json.dumps(row) + "\n" for row in records)
    monkeypatch.setattr(ledger, "raw_paths", lambda *_: (path, None))
    opened = Mock(wraps=gzip.open)
    monkeypatch.setattr(gzip, "open", opened)
    found = ledger._load_list_rows([
        {"gtow_hand_id": row["hand_id"], "played_at": datetime(2026, 7, 22, tzinfo=timezone.utc)}
        for row in records
    ])
    opened.assert_called_once()
    assert found == {row["hand_id"]: row for row in records}


def test_ingest_worker_can_resume_telegram_status_from_claimed_row():
    from src.ledger.ingest_runner import _init_live_status
    bot = AsyncMock()
    live = asyncio.run(_init_live_status(bot, 42, chat_id=72, message_id=321))
    asyncio.run(live.settle("完成"))
    bot.edit_message_text.assert_awaited_once_with(chat_id=72, message_id=321, text="完成")
    bot.send_message.assert_not_awaited()


@pytest.mark.integration
def test_ingest_confirmation_binds_to_specific_request():
    from src.telegram_bot.uploads import _enqueue

    pool = AsyncMock()
    pool.fetchval.return_value = "request-id"
    bot = SimpleNamespace(db=SimpleNamespace(pool=pool))
    message = AsyncMock()
    message.reply_text.return_value = SimpleNamespace(chat_id=42, message_id=7)
    asyncio.run(_enqueue(bot, 42, message, full=False))
    assert pool.execute.await_args.args[1:] == ("request-id", 42, 7)
    pool.fetchval.return_value = None
    asyncio.run(_enqueue(bot, 42, message, full=False))
    pool.execute.assert_awaited_once()
