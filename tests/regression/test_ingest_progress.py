"""Durable ingest progress, private Telegram delivery, and archive access."""

import asyncio
import gzip
import json
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest

from src.gtow.api import request_scope
from src.ledger.worker_ingest import run


async def _deliver(cursor, *, mode="incremental", progress=None, total=0, tg=None, message_id=321):
    """One cold Worker delivery, with the DB and remote APIs at their boundaries."""
    from contextlib import nullcontext
    from uuid import uuid4

    request_id = uuid4()
    row = dict(id=request_id, mode=mode, status_chat_id=42, status_message_id=message_id,
               progress=progress, ingest_cursor=cursor)
    now = datetime(2026, 7, 22, tzinfo=timezone.utc)
    session = dict(id=7, started_at=now, ended_at=now, hands_count=1)
    stats = dict(n=1, n_lossy=1, per100=150, total_bb=1.5, discarded_n=0, low_conf_n=0)
    conn = SimpleNamespace(
        transaction=nullcontext, execute=AsyncMock(), fetchrow=AsyncMock(side_effect=[row, session, stats]),
        fetchval=AsyncMock(return_value=0), fetch=AsyncMock(return_value=[]),
    )
    pool = SimpleNamespace(acquire=lambda: nullcontext(conn), fetchval=AsyncMock(return_value=False))
    remote = AsyncMock(return_value=SimpleNamespace(status_code=200, json=lambda: {"total": total}))
    if total is None:
        remote.side_effect = TimeoutError()
    services = SimpleNamespace(tg=tg or AsyncMock(return_value=None), analyze=remote)
    with request_scope(42, lambda *_: pytest.fail("unexpected solver call")):
        event = await run(pool, None, services, {"request_id": str(request_id)}, uid=42)
    _, rid, state, progress, packed, result, finished = conn.execute.await_args.args
    assert rid == request_id
    assert event == (None if finished else {"kind": "ingest", "request_id": str(request_id)})
    calls = [call.args for call in services.tg.await_args_list]
    assert all(payload["chat_id"] == 42 for _, payload in calls)
    return state, progress, json.loads(packed) if packed else None, result, calls


def _verify(count, *, full=False, guard=False):
    return dict(stage="verify", full=full, guard=guard,
                counts=dict(list=count, detail=count, decisions=count))


@pytest.mark.integration
@pytest.mark.parametrize("mode,count", [("incremental", 0), ("full", 413), ("full", 0)])
def test_sync_notifies_and_reviews_only_new_hands(mode, count):
    full = mode == "full"
    state, _, _, text, calls = asyncio.run(_deliver(_verify(count, full=full), mode=mode))
    assert state == "done" and f"新增手牌：{count}" in text
    assert ("全量匯入" in text) == full
    assert ("歷史手牌都已在資料庫" in text) == (full and not count)
    assert ("稍後再點一次" in text) == (not full and not count)
    assert ("deleteMessage", {"chat_id": 42, "message_id": 321}) in calls
    sent = [body for method, body in calls if method == "sendMessage"]
    if count:
        assert len(sent) == 2 and any(text in body["text"] for body in sent)
        assert any(body.get("parse_mode") == "HTML" for body in sent)
    else:
        assert not sent


@pytest.mark.integration
@pytest.mark.parametrize("guard,remaining", [(True, 2), (False, 0), (False, 2)])
def test_verify_escalates_once_unless_a_recent_sweep_already_failed(guard, remaining):
    from src.ledger.ingest import EPOCH_SINCE

    state, _, cursor, result, _ = asyncio.run(_deliver(_verify(0, guard=guard), total=2))
    if not guard:
        assert state == "running" and cursor["stage"] == "list" and cursor["full"]
        assert cursor["since"] == EPOCH_SINCE and cursor["offset"] == 0
        cursor.update(stage="verify", counts=dict(list=2, detail=2, decisions=5))
        state, _, _, result, _ = asyncio.run(_deliver(cursor, total=remaining))
        assert "新增手牌：2" in result and "完整分析：2" in result and "決策紀錄：5" in result
    assert state == "done"
    assert ("對數仍不符" in result) == bool(remaining)
    assert ("略過全量" in result) == guard
    assert ("已執行全量補齊" in result) == (not guard)


@pytest.mark.integration
@pytest.mark.parametrize("message_id", [None, 321])
def test_zero_new_hands_keeps_spot_progress_private(message_id):
    cursor = dict(stage="detail", after="", counts=dict(list=0, detail=2, decisions=4))
    state, progress, cursor, _, calls = asyncio.run(_deliver(cursor, message_id=message_id))
    assert state == "running" and cursor["stage"] == "spots" and progress
    assert not calls


@pytest.mark.integration
@pytest.mark.parametrize("count", [0, 1])
def test_failed_sync_reuses_progress_then_notifies_after_retry_budget(count):
    from src.telegram_bot.markup import BadRequest

    tg = AsyncMock(side_effect=BadRequest("Message is not modified"))
    state, progress, cursor, _, calls = asyncio.run(_deliver(_verify(count), total=None, tg=tg))
    assert state == "running" and cursor["failures"] == 1
    if count:
        assert len(calls) == 1 and calls[0][0] == "editMessageText"
        assert calls[0][1]["message_id"] == 321 and progress in calls[0][1]["text"]
    else:
        assert not calls
    state, _, cursor, _, calls = asyncio.run(_deliver(cursor, progress=progress, total=None))
    assert state == "running" and cursor["failures"] == 2 and not calls
    state, _, _, result, calls = asyncio.run(_deliver(cursor, progress=progress, total=None))
    assert state == "error" and "對數" in result
    assert ("deleteMessage", {"chat_id": 42, "message_id": 321}) in calls
    sent, = [body for method, body in calls if method == "sendMessage"]
    assert result in sent["text"]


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


@pytest.mark.integration
@pytest.mark.parametrize("full", [False, True])
def test_ingest_enqueues_silently_and_reuses_full_confirmation(full):
    from src.telegram_bot.uploads import handle_fullingest_button, ingest_command

    pool = AsyncMock()
    pool.fetchval.side_effect = ["request-id", None]
    token = AsyncMock(return_value=None)
    bot = SimpleNamespace(db=SimpleNamespace(pool=pool), _get_user_refresh_token=token)
    user = SimpleNamespace(id=42)
    message = AsyncMock(chat_id=42, message_id=6)
    query = SimpleNamespace(from_user=user, data="fullingest:confirm", message=message, answer=AsyncMock())
    update = SimpleNamespace(effective_user=user, effective_chat=user, message=message, callback_query=query)
    handler = handle_fullingest_button if full else ingest_command
    asyncio.run(handler(bot, update, None))
    pool.fetchval.assert_not_awaited()
    send = message.edit_text if full else message.reply_text
    assert "/pair" in send.await_args.args[0]

    token.return_value = "ok"
    send.reset_mock()
    assert asyncio.run(handler(bot, update, None))
    assert pool.fetchval.await_args.args[1:] == (42, "full" if full else "incremental")
    send.assert_not_awaited()
    assert asyncio.run(handler(bot, update, None))
    if full:
        pool.execute.assert_awaited_once()
        assert pool.execute.await_args.args[1:] == ("request-id", 42, 6)
        assert "未排入" in send.await_args.args[0]
    else:
        send.assert_not_awaited()
        pool.execute.assert_not_awaited()


def test_worker_ingest_queue_import_does_not_require_a_local_scripts_directory(monkeypatch):
    from importlib import reload
    from pathlib import Path
    from src.ledger import ingest_runner

    monkeypatch.setattr(Path, "resolve", Mock(side_effect=OSError("no local filesystem")))
    reload(ingest_runner)
