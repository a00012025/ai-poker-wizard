"""Cloudflare event validation and idempotent job delivery."""
import asyncio
from datetime import datetime, timedelta, timezone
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
    stamp = datetime(2026, 12, 20, 13, tzinfo=timezone.utc)
    monkeypatch.setattr(jobs, "_now", lambda: stamp + timedelta(minutes=1))
    name = "weekly_scorecard"
    pool = AsyncMock()
    pool.fetch.return_value = []
    pool.fetchrow.side_effect = [{"job": name, "scheduled_at": stamp}, None]
    handler = AsyncMock(side_effect=RuntimeError("private output"))
    scheduled = int(stamp.timestamp() * 1000) + 245
    with pytest.raises(RuntimeError):
        asyncio.run(jobs.dispatch(None, pool, {name: handler}, name, scheduled))
    asyncio.run(jobs.dispatch(None, pool, {name: handler}, name, scheduled))
    assert pool.fetchrow.await_args.args[1:] == (name, stamp)
    assert pool.execute.await_args.args[1:] == (name, stamp, "failed", "RuntimeError")
    handler.assert_awaited_once()


def test_weekly_resumption_cannot_include_new_iso_week(monkeypatch):
    stamp = datetime(2026, 12, 20, 13, tzinfo=timezone.utc)
    ms = int(stamp.timestamp()*1000)
    monkeypatch.setattr(jobs, "_now", lambda: stamp + timedelta(hours=2,minutes=59))
    assert jobs._slot("weekly_scorecard", ms, resumed=True) == stamp
    with pytest.raises(ValueError):
        jobs._slot("weekly_scorecard", ms)
    monkeypatch.setattr(jobs, "_now", lambda: stamp + timedelta(hours=3))
    with pytest.raises(ValueError):
        jobs._slot("weekly_scorecard", ms, resumed=True)
