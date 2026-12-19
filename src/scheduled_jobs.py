"""Claim each scheduled owner job once, even when Telegram delivery is ambiguous."""
import logging
from datetime import datetime, time, timedelta
from functools import partial
from zoneinfo import ZoneInfo

log = logging.getLogger("poker_bot")
TAIPEI = ZoneInfo("Asia/Taipei")
_TIMES = {
    "daily_ledger_ingest": time(5, tzinfo=TAIPEI),
    "weekly_scorecard": time(21, tzinfo=TAIPEI),
    "daily_training_sync": time(23, 55, tzinfo=TAIPEI),
}
_GRACE = timedelta(minutes=3)


def _now():
    return datetime.now(TAIPEI)


async def enqueue(pool, job, scheduled_at_ms):
    """Accept only a fresh, canonical Cloudflare scheduledTime. False means duplicate."""
    if not isinstance(job, str) or job not in _TIMES or type(scheduled_at_ms) is not int:
        raise ValueError("無效排程")
    now = _now().astimezone(TAIPEI)
    if not 0 <= now.timestamp() * 1000 - scheduled_at_ms <= 900_000:
        raise ValueError("超出排程時間")
    stamp = datetime.fromtimestamp(scheduled_at_ms // 60_000 * 60, TAIPEI)
    if stamp.timetz() != _TIMES[job] or (job == "weekly_scorecard" and stamp.weekday() != 6):
        raise ValueError("排程時間不符")
    return bool(await pool.fetchval(
        """INSERT INTO scheduled_jobs (job, scheduled_at) VALUES ($1, $2)
           ON CONFLICT DO NOTHING RETURNING true""", job, stamp))


async def fallback(pool, job):
    today = _now().astimezone(TAIPEI).date()
    stamp = datetime.combine(today, _TIMES[job])
    if await enqueue(pool, job, int(stamp.timestamp() * 1000)):
        log.warning("Missing Cloudflare trigger for %s, queued local fallback", job)
        return True
    return False


async def poll(context, *, pool, handlers):
    # If the process stopped after sending a message, replaying could duplicate it.
    # Flag stale claims for inspection instead of retrying ambiguous side effects.
    expired = await pool.fetch(
        """UPDATE scheduled_jobs SET status='failed', finished_at=now(), failure='expired'
           WHERE (status='running' AND started_at < now() - interval '2 hours')
              OR (status='pending' AND scheduled_at < now() - interval '2 hours')
           RETURNING job, scheduled_at""")
    for item in expired:
        log.error("Expired scheduled job %s at %s", item["job"], item["scheduled_at"])
    row = await pool.fetchrow(
        """UPDATE scheduled_jobs SET status='running', started_at=now()
           WHERE (job, scheduled_at) IN (
               SELECT job, scheduled_at FROM scheduled_jobs
               WHERE status='pending' AND scheduled_at <= now()
               ORDER BY scheduled_at LIMIT 1 FOR UPDATE SKIP LOCKED)
           RETURNING job, scheduled_at""")
    if row is None:
        return
    job, stamp = row["job"], row["scheduled_at"]
    failure = None
    try:
        await handlers[job](context)
    except Exception as exc:
        failure = type(exc).__name__
        log.error("Scheduled job %s at %s failed (%s)", job, stamp, failure)
    await pool.execute(
        """UPDATE scheduled_jobs SET status=$3, finished_at=now(), failure=$4
           WHERE job=$1 AND scheduled_at=$2 AND status='running'""",
        job, stamp, "failed" if failure else "done", failure)


def register(queue, pool, handlers, *, enabled):
    async def backup(context):
        await fallback(pool, context.job.data)

    if enabled:
        queue.run_repeating(partial(poll, pool=pool, handlers=handlers),
                            interval=60, first=5, name="scheduled_job_poller")
    for job, when in _TIMES.items():
        # PTB maps Sunday to 0.
        days = (0,) if job == "weekly_scorecard" else tuple(range(7))
        if enabled:
            delayed = (datetime.combine(_now().date(), when) + _GRACE).timetz()
            queue.run_daily(backup, time=delayed, days=days, name=f"fallback_{job}", data=job)
        else:
            queue.run_daily(handlers[job], time=when, days=days, name=job)
