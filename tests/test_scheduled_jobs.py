"""A scheduled worker invocation and a local fallback share one Taipei slot."""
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
def test_worker_and_delayed_local_trigger_share_key(monkeypatch, name, hour, minute, local_day):
    stamp = datetime(2026, 12, 20, hour, minute, tzinfo=timezone.utc)
    monkeypatch.setattr(jobs, "_now", lambda: stamp + timedelta(minutes=3))
    keys = set()

    async def add(query, job, scheduled):
        if (job, scheduled) not in keys:
            keys.add((job, scheduled))
            return True

    pool = SimpleNamespace(fetchval=add)
    assert asyncio.run(jobs.enqueue(pool, name, int(stamp.timestamp() * 1000) + 375))
    assert not asyncio.run(jobs.fallback(pool, name))
    assert keys == {(name, stamp)}
    assert next(iter(keys))[1].day == local_day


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
        asyncio.run(jobs.enqueue(None, name, int(stamp.timestamp() * 1000)))


@pytest.mark.integration
def test_worker_mode_keeps_ingest_and_delays_local_execution(monkeypatch):
    from telegram.ext import JobQueue
    from src import main

    monkeypatch.delenv("SUPABASE_CONN", raising=False)
    monkeypatch.setenv("APW_CRON_ENABLED", "1")
    monkeypatch.setenv("OCR_ENABLED", "false")
    monkeypatch.setattr(main, "db", SimpleNamespace(pool=object()))
    queue = JobQueue()
    asyncio.run(main.post_init(SimpleNamespace(job_queue=queue, bot=AsyncMock())))
    tasks = {j.name: j for j in queue.jobs()}
    assert tasks["ingest_request_poller"].trigger.interval.total_seconds() == 5
    assert tasks["scheduled_job_poller"].trigger.interval.total_seconds() == 60
    assert "weekly_scorecard" not in tasks
    now = datetime(2026, 12, 20, 21, tzinfo=jobs.TAIPEI)
    trigger = tasks["fallback_weekly_scorecard"].trigger
    assert trigger.get_next_fire_time(None, now) == now + timedelta(minutes=3)


@pytest.mark.integration
@pytest.mark.parametrize("rc,status", [(1, "failed"), (0, "done")])
def test_claimed_job_records_result_and_does_not_expose_failure_details(monkeypatch, rc, status):
    from src import main

    stamp = datetime(2026, 12, 20, 21, tzinfo=jobs.TAIPEI)
    name = "weekly_scorecard"
    pool = SimpleNamespace(
        fetch=AsyncMock(return_value=[]),
        fetchrow=AsyncMock(return_value={"job": name, "scheduled_at": stamp}),
        execute=AsyncMock(),
    )
    monkeypatch.setattr(main, "_run_script", AsyncMock(return_value=(rc, "private output")))
    handler = main._weekly_scorecard_job if rc else AsyncMock()
    asyncio.run(jobs.poll(None, pool=pool, handlers={name: handler}))
    _, job, time, outcome, reason = pool.execute.await_args.args
    assert (job, time, outcome) == (name, stamp, status)
    assert reason == ("RuntimeError" if rc else None)
