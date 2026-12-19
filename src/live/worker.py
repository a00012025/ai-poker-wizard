"""Bounded, independently retryable live grading with one Telegram status."""
from contextlib import suppress
import json
import time

from src.gtow.api import scoped_provider
from src.provider_errors import LLM_API_ERROR_MESSAGE, LLMAPIUnavailableError
from src.telegram_bot.bot import PokerWizardBot
from src.telegram_bot.commands import BINDING_GUIDE
from src.telegram_bot.live import _live_page
from src.telegram_bot.markup import BadRequest
from src.telegram_bot.transport import Telegram
from .flow import process_live_hand, report_json, save_session, set_session_message, summarize_live_batch
from .parser import worker_responses

PARALLEL = 5


def _wake(number, indices):
    if indices:
        return {"kind": "live", "update_id": number, "indices": indices}


async def _locked(conn, number, uid):
    row = await conn.fetchrow(
        """SELECT live_job, live_until > now() AS publishing FROM telegram_updates
           WHERE update_id=$1 AND chat_id=$2 AND lease IS NULL AND live_job IS NOT NULL
           FOR UPDATE""", number, uid)
    return (json.loads(row["live_job"]), row["publishing"]) if row else (None, False)


async def _save(conn, number, uid, job, publishing=False):
    await conn.execute(
        """UPDATE telegram_updates SET live_job=$3, touched_at=now(),
           live_until=CASE WHEN $4 THEN now()+interval '5 minutes' END
           WHERE update_id=$1 AND chat_id=$2""",
        number, uid, report_json(job) if job else None, bool(publishing))


async def _release(pool, number):
    await pool.execute(
        "UPDATE telegram_updates SET live_until=NULL WHERE update_id=$1 AND chat_id=$2",
        number, pool.uid)


async def start(pool, api, number, job=None):
    """Initial admission already holds the status lease. Recover a failed queue publish."""
    if not job:
        async with pool.acquire() as conn:
            job, publishing = await _locked(conn, number, pool.uid)
            if not job:
                return None
            if "message_id" not in job:
                if publishing:
                    raise RuntimeError("Live notice busy")
                await _save(conn, number, pool.uid, job, True)
    if "message_id" not in job:
        try:
            sent = await api.send_message(pool.uid, job.pop("notice"), message_thread_id=job.pop("thread"))
            job["message_id"] = sent.message_id
            await _save(pool, number, pool.uid, job)
        except BaseException:
            await _release(pool, number)
            raise
    done = {h["idx"] - 1 for h in job["hands"]}
    if len(done) == len(job["blocks"]) or job.get("error"):
        return _wake(number, [0])
    return _wake(number, [i for i in range(len(job["blocks"])) if i not in done][:PARALLEL])


async def advance(pool, services, number, index):
    api = Telegram(services.tg)
    if index is None:  # A delivery queued before parallel grading was enabled.
        return await start(pool, api, number)
    uid = pool.uid
    async with pool.acquire() as conn:
        job, publishing = await _locked(conn, number, uid)
        if not job or not 0 <= index < min(len(job["blocks"]), len(job["hands"]) + PARALLEL):
            return None
        complete = len(job["hands"]) == len(job["blocks"]) or job.get("error")
        if complete:
            if publishing:
                raise RuntimeError("Live report busy")
            await _save(conn, number, uid, job, True)
        else:
            for position, hand in enumerate(job["hands"]):
                if hand["idx"] == index + 1:
                    return _replacement(job, number, position + 1)
            # Worker deadline is 240 seconds. Never hold a DB connection while solving.
            claims = job.setdefault("claims", {})
            if claims.get(str(index), 0) > time.time():
                raise RuntimeError("Live hand busy")
            claims[str(index)] = time.time() + 300
            await _save(conn, number, uid, job, publishing)
    if complete:
        return await _publish(pool, api, number, job)

    try:
        entry, error = await _grade(job, index, services.client)
    except BaseException:
        await pool.execute(
            """UPDATE telegram_updates SET live_job=live_job #- ARRAY['claims',$3::text]
               WHERE update_id=$1 AND chat_id=$2""", number, uid, str(index))
        raise
    async with pool.acquire() as conn:
        job, publishing = await _locked(conn, number, uid)
        if not job or job.get("error"):
            return None
        del job["claims"][str(index)]
        if error:
            job["error"] = error
        else:
            job["hands"].append(entry)
        count = len(job["hands"])
        complete = error or count == len(job["blocks"])
        notify = not publishing and time.time() >= job.get("next_edit", 0)
        if notify:
            job["next_edit"] = time.time() + 1
        await _save(conn, number, uid, job, publishing or complete or notify)
    if complete:
        if publishing:
            # An older edit must finish before the report can replace it.
            return _wake(number, [index])
        return await _publish(pool, api, number, job)
    if notify:
        try:
            with suppress(Exception):
                await api.edit_message_text(
                    f"🃏 評分中：已完成 {count}/{len(job['blocks'])} 手…",
                    chat_id=uid, message_id=job["message_id"])
        finally:
            await _release(pool, number)
    return _replacement(job, number, count)


def _replacement(job, number, count):
    # Completion order determines the one new slot, even after queue publication fails.
    index = count + PARALLEL - 1
    if index < len(job["blocks"]) and not any(h["idx"] == index + 1 for h in job["hands"]):
        return _wake(number, [index])


async def _grade(job, index, client):
    provider = scoped_provider()
    if not provider or not await provider.ensure_access():
        return None, BINDING_GUIDE
    try:
        return process_live_hand(job, index, create_response=worker_responses(client)), None
    except LLMAPIUnavailableError:
        return None, LLM_API_ERROR_MESSAGE


async def _publish(pool, api, number, job):
    target = {"chat_id": pool.uid, "message_id": job["message_id"]}
    try:
        html, options = job.get("error"), {}
        if not html:
            result = summarize_live_batch(job)
            if "session_id" not in job:
                async with pool.acquire() as conn:
                    sid = await save_session(conn, job["key"], pool.uid, result)
                    await set_session_message(conn, sid, job["message_id"])
                    job["session_id"] = sid
                    await _save(conn, number, pool.uid, job, True)
            html, options = _live_page(PokerWizardBot, job["session_id"], result)
        try:
            await api.edit_message_text(html, **target, **options)
        except BadRequest as exc:
            if "message is not modified" not in str(exc).lower():
                raise
        await _save(pool, number, pool.uid, None)
    except BaseException:
        await _release(pool, number)
        raise
