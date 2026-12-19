"""Dispatch a validated Telegram Update with durable per-chat exclusion and deduplication."""

import asyncio
from contextlib import nullcontext
from contextvars import ContextVar
import json
import uuid

from src.telegram_bot.state import encode, decode
from src.worker_pool import Connection as WorkerConnection
from src.worker_timings import measured, span


class WebhookBusy(Exception):
    """The caller should retry when the preceding turn has finished."""


_errors = ContextVar("telegram_errors")


def pack_state(wizard, chat, *, external_live=False):
    return encode(wizard.session_manager, chat, live=not external_live and chat in wizard._live_pending,
                  resend=wizard._live_resend_pending.get(chat))


def _forget(wizard, chat):
    wizard.session_manager.clear_session(chat)
    wizard._live_pending.discard(chat)
    wizard._live_resend_pending.pop(chat, None)
    wizard.hh_hands.pop(chat, None)
    wizard._user_locks.pop(chat, None)


def restore_state(wizard, chat, packed):
    _forget(wizard, chat)
    live, resend = decode(wizard.session_manager, chat, packed)
    if live:
        wizard._live_pending.add(chat)
    if resend:
        wizard._live_resend_pending[chat] = tuple(resend)


async def _capture_error(update, context):
    # PTB normally logs and swallows handler errors. Surface them to queue retries.
    _errors.get().append(context.error)


def _transaction(conn):
    # WorkerPool.acquire already starts a member-scoped transaction. asyncpg
    # needs an explicit one to roll back admission and completion failures.
    return nullcontext() if isinstance(conn, WorkerConnection) else conn.transaction()


_CLAIM = """INSERT INTO telegram_updates (update_id,chat_id,lease)
            VALUES ($1,$2,$3) ON CONFLICT DO NOTHING RETURNING true"""


async def _claim(pool, number, chat, user, lease, stateful, prepare):
    # Standalone menu actions need no chat history or multi-query transaction.
    standalone = not stateful and not prepare
    if standalone and await pool.fetchval(_CLAIM, number, chat, lease):
        return True, None
    async with pool.acquire() as conn, _transaction(conn):
        claimed = not standalone and await conn.fetchval(_CLAIM, number, chat, lease)
        if not claimed:
            await conn.execute(
                """DELETE FROM telegram_updates WHERE chat_id=$1 AND lease IS NOT NULL
                   AND touched_at < now() - interval '2 minutes'""", chat)
            claimed = await conn.fetchval(_CLAIM, number, chat, lease)
        if claimed:
            if prepare:
                await prepare(conn, chat)
            # Use a new statement snapshot after INSERT waited for a competing turn.
            snapshot = await conn.fetchrow(
                "SELECT state, live_pending FROM telegram_sessions WHERE chat_id=$1 AND user_id=$2",
                chat, user) if stateful else None
            return True, snapshot
        done = await conn.fetchval(
            "SELECT lease IS NULL FROM telegram_updates WHERE update_id=$1", number)
        if not done:
            raise WebhookBusy
        return False, None


async def _dispatch(pool, app, update, lease):
    # Renew only while this delivery runs. Don't pin a connection during external I/O.
    if hasattr(app, "error_handlers") and _capture_error not in app.error_handlers:
        app.add_error_handler(_capture_error)
    errors = []
    token = _errors.set(errors)
    task = asyncio.create_task(app.process_update(update))
    try:
        while not task.done():
            done, _ = await asyncio.wait([task], timeout=30)
            if done:
                break
            alive = await pool.fetchval(
                """UPDATE telegram_updates SET touched_at=now()
                   WHERE update_id=$1 AND lease=$2 RETURNING true""", update.update_id, lease)
            if not alive:
                raise WebhookBusy
        await task
        if errors:
            raise errors[0]
    finally:
        _errors.reset(token)
        if not task.done():
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)


async def handle_update(pool, application, wizard, payload: dict):
    from telegram import Update
    await dispatch_update(pool, application, wizard, Update.de_json(payload, application.bot))


async def dispatch_update(pool, application, wizard, update, *, stateful=True, prepare=None):
    if not update or not update.effective_chat or not update.effective_user:
        return
    chat, user = update.effective_chat.id, update.effective_user.id
    number, lease = update.update_id, uuid.uuid4()
    claimed, snapshot = await measured("claim", _claim(pool, number, chat, user, lease, stateful, prepare))
    if not claimed:
        return
    packed = snapshot["state"] if snapshot else None
    pending = snapshot["live_pending"] if snapshot else False
    try:
        try:
            if stateful:
                restore_state(wizard, chat, packed)
                if pending:
                    wizard._live_pending.add(chat)
            await measured("handler", _dispatch(pool, application, update, lease))
            # Older snapshots store live inside zlib. Keep edge prompts separate.
            still_pending = pending and chat in wizard._live_pending
            result = pack_state(wizard, chat, external_live=pending) if stateful else None
            if still_pending and result is None:
                result = b""
        finally:
            # Clear memory before releasing the chat to another delivery.
            _forget(wizard, chat)
        job = getattr(wizard, "live_job", None)
        changed = result != packed or pending != still_pending
        writing = job or changed
        with span("complete"):
            async with (pool.acquire() if writing else nullcontext(pool)) as conn, (
                _transaction(conn) if writing else nullcontext()
            ):
                done = await conn.fetchval(
                    """WITH expired AS (
                           DELETE FROM telegram_updates WHERE lease IS NULL
                           AND touched_at < now() - interval '7 days'
                       )
                       UPDATE telegram_updates SET lease=NULL,touched_at=now()
                       WHERE update_id=$1 AND lease=$2 RETURNING true""", number, lease)
                if not done:
                    raise WebhookBusy
                if job:
                    await conn.execute(
                        """UPDATE telegram_updates SET live_job=$3,live_until=now()+interval '5 minutes'
                           WHERE update_id=$1 AND chat_id=$2""",
                        number, chat, json.dumps(job, ensure_ascii=False))
                if result is None and packed is not None:
                    await conn.execute(
                        "DELETE FROM telegram_sessions WHERE chat_id=$1 AND user_id=$2", chat, user)
                elif result != packed:
                    await conn.execute(
                        """INSERT INTO telegram_sessions(chat_id,user_id,state,live_pending) VALUES ($1,$2,$3,$4)
                           ON CONFLICT (chat_id,user_id) DO UPDATE SET state=excluded.state,
                           live_pending=excluded.live_pending,updated_at=now()""",
                        chat, user, result, still_pending)
                elif pending and not still_pending:
                    # Avoid sending an unchanged compressed conversation back to Postgres.
                    await conn.execute(
                        """UPDATE telegram_sessions SET live_pending=false,updated_at=now()
                           WHERE chat_id=$1 AND user_id=$2""", chat, user)
    except BaseException:
        await pool.execute(
            "DELETE FROM telegram_updates WHERE update_id=$1 AND lease=$2", number, lease)
        raise
