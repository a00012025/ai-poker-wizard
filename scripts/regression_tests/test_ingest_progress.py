"""Live ingest progress-bar rendering + debounce tests.

Pure formatting helpers and the _LiveStatus debounce/no-op/error handling are
tested without a bot or network (fake clock + fake bot recording edits).
"""

import pytest
import asyncio
import gzip
import json
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

from regression_tests.harness import assert_eq, assert_in, assert_true


# ── Pure formatters ────────────────────────────────────────────────────────

def test_parse_progress_extracts_done_total():
    from src.ingest_runner import parse_progress
    assert_eq(parse_progress("  list scan: 100/1241 (12 new)"), (100, 1241),
              "list scan x/total")
    assert_eq(parse_progress("  detail sweep: 126/241"), (126, 241),
              "detail sweep x/total")
    assert_eq(parse_progress("  detail write: 126/241"), (126, 241),
              "detail DB write x/total")
    assert_eq(parse_progress("  list-only sweep: 500/1700"), (500, 1700),
              "list-only sweep x/total")


def test_parse_list_scan_new_count():
    from src.ingest_runner import parse_list_scan_new_count
    assert_eq(parse_list_scan_new_count("  list scan: 1000/2701 (555 new)"), 555,
              "list scan exposes actual new-hand count")
    assert_eq(parse_list_scan_new_count("  detail sweep: 100/200"), None,
              "non-list-scan lines have no new-hand count")


def test_parse_progress_none_without_denominator():
    from src.ingest_runner import parse_progress
    assert_eq(parse_progress("  list sweep: 320 new..."), None,
              "list sweep has no denominator")
    assert_eq(parse_progress("攝取中…"), None, "stage label is not progress")
    assert_eq(parse_progress("  detail sweep: skipped 4 hands"), None,
              "non-fraction sweep line")


def test_render_bar_boundaries():
    from src.ingest_runner import render_bar
    assert_eq(render_bar(0, 10, width=10), "░" * 10, "0%")
    assert_eq(render_bar(10, 10, width=10), "▓" * 10, "100%")
    assert_eq(render_bar(5, 10, width=10), "▓" * 5 + "░" * 5, "50%")
    # never overflow / underflow the width
    assert_eq(len(render_bar(999, 10, width=8)), 8, "clamped high")
    assert_eq(len(render_bar(0, 0, width=8)), 8, "zero total is safe")


def test_format_eta_none_until_data():
    from src.ingest_runner import format_eta
    assert_eq(format_eta(0, 241, 0.0), None, "no elapsed, no rate")
    assert_eq(format_eta(0, 241, 5.0), None, "nothing done yet")


def test_format_eta_seconds_and_minutes():
    from src.ingest_runner import format_eta
    # 100 done in 50s -> 2/s; 100 remaining -> ~50s
    eta = format_eta(100, 200, 50.0)
    assert_true(eta is not None and "秒" in eta, f"seconds bucket: {eta}")
    # 20 done in 60s -> 1/3 per s; 220 remaining -> ~660s -> ~11 分
    eta = format_eta(20, 240, 60.0)
    assert_true(eta is not None and "分" in eta, f"minutes bucket: {eta}")


def test_render_status_denominatorless_stage_has_no_bar():
    from src.ingest_runner import render_status
    text = render_status("攝取中", None, 3.0, {}, running_count=320)
    assert_in("攝取中", text, "stage label present")
    assert_true("▓" not in text and "░" not in text, "no bar without denominator")
    assert_in("320", text, "running count shown")
    assert_in("已發現", text, "count wording says discovered, not fully ingested")


def test_progress_stage_label_translates_machine_lines():
    from src.ingest_runner import progress_stage_label
    assert_eq(progress_stage_label("攝取中", "  list scan: 100/1241 (12 new)"),
              "比對 GTOW 新手牌清單", "list scan label")
    assert_eq(progress_stage_label("攝取中", "  list write: 500 new..."),
              "寫入新手牌清單", "list write label")
    assert_eq(progress_stage_label("攝取中", "  detail prep: 100/1241"),
              "準備完整分析清單", "detail prep label")
    assert_eq(progress_stage_label("攝取中", "  detail sweep: 120/240"),
              "下載/寫入完整分析", "detail fetch label")
    assert_eq(progress_stage_label("攝取中", "  detail write: 40/240"),
              "下載/寫入完整分析", "detail write label")


def test_render_status_detail_stage_has_bar_and_eta():
    from src.ingest_runner import render_status
    text = render_status("攝取中", (120, 240), 60.0, {})
    assert_true("▓" in text and "░" in text, "bar present")
    assert_in("50%", text, "percentage")
    assert_in("120/240", text, "fraction")
    assert_true("剩約" in text, "eta present")


def test_render_status_list_scan_shows_new_count_separately():
    from src.ingest_runner import render_status
    text = render_status("比對 GTOW 新手牌清單", (1000, 2701), 30.0, {},
                         new_count=555)
    assert_in("1000/2701", text, "scanned/total still visible")
    assert_in("已發現 555 筆新手牌", text, "new-hand count is separate")


def test_render_status_summary_hides_tiny_stages():
    from src.ingest_runner import render_status
    text = render_status("重建 sessions", None, 60.0, {
        "攝取中": 4.0,
        "比對 GTOW 新手牌清單": 57.0,
        "寫入新手牌清單": 1.0,
        "建立零損失摘要": 168.0,
        "補 spot 分類": 7.0,
    })
    assert_in("比對 GTOW 新手牌清單 57s", text, "slow scan shown")
    assert_in("建立零損失摘要 2m48s", text, "slow zero-loss stage shown")
    assert_true("攝取中 4s" not in text, "tiny setup hidden")
    assert_true("寫入新手牌清單 1s" not in text, "tiny write hidden")
    assert_true("補 spot 分類 7s" not in text, "sub-10s stage hidden")


@pytest.mark.parametrize("stage,line,advance,edits", [
    ("攝取中", "detail sweep: 11/240", 0, 1),
    ("攝取中", "detail sweep: 60/240", 5, 2),
    ("攝取中", "detail write: 10/240", 0, 1),
    ("攝取中", "list scan: 100/1241 (12 new)", 0, 2),
    ("補 spot 分類", None, 0, 2),
])
def test_status_debounces_only_the_same_visible_stage(stage, line, advance, edits):
    from src.ingest_runner import _LiveStatus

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
    from src.ingest_runner import _LiveStatus

    bot = AsyncMock()
    bot.edit_message_text.side_effect = BadRequest("Message is not modified")
    live = _LiveStatus(bot, 1, 2)
    asyncio.run(live.update("攝取中", "detail sweep: 10/240"))
    asyncio.run(live.settle("完成"))
    assert bot.edit_message_text.await_count == 2


@pytest.mark.integration
@pytest.mark.parametrize("mode,count", [("full", 0), ("incremental", 0), ("full", 413)])
def test_sync_notifies_and_reviews_only_new_hands(monkeypatch, mode, count):
    from src import ingest_runner as runner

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
    monkeypatch.setattr(runner, "_PENDING_STATUS", {})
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
    import ledger_ingest as ledger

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
