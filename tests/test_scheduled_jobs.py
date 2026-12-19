"""Cloudflare event validation and idempotent job delivery."""
import asyncio
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src import scheduled_jobs as jobs


@pytest.mark.parametrize("name,hour,minute,local_day", [
    ("daily_ledger_ingest", 21, 0, 21),
    ("weekly_scorecard", 13, 0, 20),
    ("daily_training_sync", 15, 55, 20),
])
def test_cloudflare_slots_normalize_to_taipei_minute(monkeypatch, name, hour, minute, local_day):
    stamp = datetime(2026, 12, 20, hour, minute, tzinfo=timezone.utc)
    monkeypatch.setattr(jobs, "_now", lambda: stamp + timedelta(minutes=3))
    slot = jobs._slot(name, int(stamp.timestamp() * 1000) + 375)
    assert slot == stamp and slot.day == local_day


@pytest.mark.parametrize("name,stamp,age", [
    ("weekly_scorecard", "2026-12-21T13:00:00", 1),
    ("daily_training_sync", "2026-12-20T15:56:00", 1),
    ("daily_ledger_ingest", "2026-12-20T21:00:00", 16),
    ("weekly_scorecard", "2026-12-20T13:00:00", -1),
    ("unknown", "2026-12-20T13:00:00", 1),
])
def test_invalid_trigger_cannot_start_jobs(monkeypatch, name, stamp, age):
    stamp = datetime.fromisoformat(stamp).replace(tzinfo=timezone.utc)
    monkeypatch.setattr(jobs, "_now", lambda: stamp + timedelta(minutes=age))
    with pytest.raises(ValueError):
        jobs._slot(name, int(stamp.timestamp() * 1000))


@pytest.mark.integration
def test_cron_delivery_claims_only_canonical_slot_and_deduplicates(monkeypatch):
    from src import main

    stamp = datetime(2026, 12, 20, 13, tzinfo=timezone.utc)
    monkeypatch.setattr(jobs, "_now", lambda: stamp + timedelta(minutes=1))
    name = "weekly_scorecard"
    pool = AsyncMock()
    pool.fetch.return_value = []
    pool.fetchrow.side_effect = [{"job": name, "scheduled_at": stamp}, None]
    monkeypatch.setattr(main, "db", SimpleNamespace(pool=pool))
    monkeypatch.setattr(main, "_run_script", AsyncMock(return_value=(1, "private output")))
    payload = dict(kind="cron", job=name, scheduled_at=int(stamp.timestamp() * 1000) + 245)
    with pytest.raises(RuntimeError):
        asyncio.run(main.process_event(None, payload))
    asyncio.run(main.process_event(None, payload))
    assert pool.fetchrow.await_args.args[1:] == (name, stamp)
    assert pool.execute.await_args.args[1:] == (name, stamp, "failed", "RuntimeError")
    main._run_script.assert_awaited_once()


@pytest.mark.integration
def test_daily_delivery_drains_existing_ingest_after_interrupted_dispatch(monkeypatch):
    from src import main
    from src.ledger import ingest_runner

    stamp = datetime(2026, 12, 20, 21, tzinfo=timezone.utc)
    monkeypatch.setattr(jobs, "_now", lambda: stamp)
    pool = AsyncMock()
    pool.fetch.return_value = []
    pool.fetchrow.return_value = None  # duplicate after daily enqueue
    monkeypatch.setattr(main, "db", SimpleNamespace(pool=pool))
    monkeypatch.setattr(ingest_runner, "process_next", AsyncMock(side_effect=[True, False]))
    payload = dict(kind="cron", job="daily_ledger_ingest", scheduled_at=int(stamp.timestamp() * 1000))
    asyncio.run(main.process_event(SimpleNamespace(bot=AsyncMock()), payload))
    assert ingest_runner.process_next.await_count == 2


@pytest.mark.integration
def test_daily_delivery_enqueues_owner_once_before_draining(monkeypatch):
    from src import main
    from src.ledger import ingest_runner

    stamp = datetime(2026, 12, 20, 21, tzinfo=timezone.utc)
    monkeypatch.setattr(jobs, "_now", lambda: stamp)
    monkeypatch.setenv("OWNER_CHAT_ID", "43")
    pool = AsyncMock()
    pool.fetch.return_value = []
    pool.fetchrow.return_value = {"job": "daily_ledger_ingest", "scheduled_at": stamp}
    monkeypatch.setattr(main, "db", SimpleNamespace(pool=pool))
    queued = []

    async def enqueue(query, owner, mode):
        queued.append((owner, mode))
        return "request-id"

    async def claim(*args, **kwargs):
        return queued.pop() if queued else None

    pool.fetchval.side_effect = enqueue
    monkeypatch.setattr(ingest_runner, "process_next", claim)
    payload = dict(kind="cron", job="daily_ledger_ingest", scheduled_at=int(stamp.timestamp() * 1000))
    asyncio.run(main.process_event(SimpleNamespace(bot=AsyncMock()), payload))
    assert pool.fetchval.await_args.args[1:] == (43, "incremental")
    assert not queued
    assert pool.execute.await_args.args[1:] == ("daily_ledger_ingest", stamp, "done", None)
