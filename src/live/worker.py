"""Resume one private live hand per delivery, keeping Telegram edits on one message."""
from contextlib import suppress
import json

from src.gtow.api import scoped_provider
from src.provider_errors import LLM_API_ERROR_MESSAGE, LLMAPIUnavailableError
from src.telegram_bot.bot import PokerWizardBot
from src.telegram_bot.commands import BINDING_GUIDE
from src.telegram_bot.live import _live_page, live_progress
from src.telegram_bot.markup import BadRequest
from src.telegram_bot.transport import Telegram
from .flow import process_next_hand, report_json, save_session, set_session_message
from .parser import worker_responses


async def advance(pool, services, number):
    uid = pool.uid
    # Outlast the 240s Worker deadline, without holding a connection during grading.
    raw = await pool.fetchval(
        """UPDATE telegram_updates SET live_until=now()+interval '5 minutes'
           WHERE update_id=$1 AND chat_id=$2 AND lease IS NULL AND live_job IS NOT NULL
           AND (live_until IS NULL OR live_until<now()) RETURNING live_job""", number, uid)
    if not raw:
        if await pool.fetchval(
            "SELECT live_job IS NOT NULL FROM telegram_updates WHERE update_id=$1 AND chat_id=$2",
            number, uid):
            raise RuntimeError("Live batch busy")
        return None
    job = json.loads(raw)
    api = Telegram(services.tg)
    try:
        if "message_id" not in job:
            sent = await api.send_message(uid, job.pop("notice"), message_thread_id=job.pop("thread"))
            job["message_id"] = sent.message_id
            await pool.execute(
                "UPDATE telegram_updates SET live_job=$3 WHERE update_id=$1 AND chat_id=$2",
                number, uid, report_json(job))
        more = await _grade(pool, api, services.client, number, job)
        await pool.execute(
            """UPDATE telegram_updates SET live_job=$3, live_until=NULL, touched_at=now()
               WHERE update_id=$1 AND chat_id=$2""", number, uid, report_json(job) if more else None)
        return {"kind": "live", "update_id": number} if more else None
    except BaseException:
        await pool.execute(
            "UPDATE telegram_updates SET live_until=NULL WHERE update_id=$1 AND chat_id=$2",
            number, uid)
        raise


async def _grade(pool, api, client, number, job):
    target = {"chat_id": pool.uid, "message_id": job["message_id"]}
    session_id = job.get("session_id")
    if session_id is None:
        provider = scoped_provider()
        if not provider or not await provider.ensure_access():
            await api.edit_message_text(BINDING_GUIDE, **target)
            return False
        with suppress(Exception):
            await api.edit_message_text(live_progress(len(job["hands"]) + 1, len(job["blocks"])), **target)
    try:
        result = process_next_hand(job, create_response=worker_responses(client))
    except LLMAPIUnavailableError:
        await api.edit_message_text(LLM_API_ERROR_MESSAGE, **target)
        return False
    if result is None:
        return True
    if session_id is None:
        async with pool.acquire() as conn:
            session_id = await save_session(conn, job["key"], pool.uid, result)
            await set_session_message(conn, session_id, job["message_id"])
            job["session_id"] = session_id
            await conn.execute(
                "UPDATE telegram_updates SET live_job=$3 WHERE update_id=$1 AND chat_id=$2",
                number, pool.uid, report_json(job))
    html, options = _live_page(PokerWizardBot, session_id, result)
    try:
        await api.edit_message_text(html, **target, **options)
    except BadRequest as exc:
        if "message is not modified" not in str(exc).lower():
            raise
    return False
