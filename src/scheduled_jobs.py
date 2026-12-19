"""Claim each scheduled owner job once, even when Telegram delivery is ambiguous."""
import logging
from datetime import datetime, time
from src.taipei import TPE as TAIPEI

log = logging.getLogger("poker_bot")
_TIMES = {
    "daily_ledger_ingest": time(5, tzinfo=TAIPEI),
    "weekly_scorecard": time(21, tzinfo=TAIPEI),
    "daily_training_sync": time(23, 55, tzinfo=TAIPEI),
}


def _now():
    return datetime.now(TAIPEI)


def _slot(job, scheduled_at_ms, *, resumed=False):
    """Accept only a fresh, canonical Cloudflare scheduledTime."""
    if not isinstance(job, str) or job not in _TIMES or type(scheduled_at_ms) is not int:
        raise ValueError("無效排程")
    now = _now().astimezone(TAIPEI)
    age = now.timestamp() * 1000 - scheduled_at_ms
    late_weekly = resumed is True and job == "weekly_scorecard"
    if age < 0 or age > (10_800_000 if late_weekly else 900_000):
        raise ValueError("超出排程時間")
    stamp = datetime.fromtimestamp(scheduled_at_ms // 60_000 * 60, TAIPEI)
    if late_weekly and stamp.date() != now.date():
        raise ValueError("週報已跨週")
    if stamp.timetz() != _TIMES[job] or (job == "weekly_scorecard" and stamp.weekday() != 6):
        raise ValueError("排程時間不符")
    return stamp


async def _expire(pool):
    # If the process stopped after sending a message, replaying could duplicate it.
    # Flag stale claims for inspection instead of retrying ambiguous side effects.
    expired = await pool.fetch(
        """UPDATE scheduled_jobs SET status='failed', finished_at=now(), failure='expired'
           WHERE (status='running' AND started_at < now() - interval '2 hours')
              OR (status='pending' AND scheduled_at < now() - interval '2 hours')
           RETURNING job, scheduled_at""")
    for item in expired:
        log.error("Expired scheduled job %s at %s", item["job"], item["scheduled_at"])


async def dispatch(context, pool, handlers, job, scheduled_at_ms, *, resumed=False):
    """Claim this delivery only. A redelivery can recover a pending legacy row."""
    stamp = _slot(job, scheduled_at_ms, resumed=resumed)
    await _expire(pool)
    row = await pool.fetchrow(
        """INSERT INTO scheduled_jobs (job, scheduled_at, status, started_at)
           VALUES ($1, $2, 'running', now())
           ON CONFLICT (job, scheduled_at) DO UPDATE
           SET status='running', started_at=now() WHERE scheduled_jobs.status='pending'
           RETURNING job, scheduled_at""", job, stamp)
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
    if failure:
        raise RuntimeError(f"Scheduled job {job} failed ({failure})")
