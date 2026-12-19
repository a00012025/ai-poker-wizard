"""Dispatch a validated Telegram Update with durable per-chat exclusion and deduplication."""

import asyncio
import base64
from contextvars import ContextVar
import json
import uuid
import zlib

from telegram import Update


class WebhookBusy(Exception):
    """The caller should retry when the preceding turn has finished."""


_errors = ContextVar("telegram_errors")
_PRIVATE = {"access_token", "refresh_token", "token", "authorization", "api_key",
            "keypair", "private_key", "_followup_inflight"}


def _clean(value):
    if isinstance(value, dict):
        return {k: _clean(v) for k, v in value.items() if str(k).lower() not in _PRIVATE}
    if isinstance(value, (tuple, list, set)):
        return [_clean(v) for v in value]
    return value


def pack_state(wizard, chat):
    """Store the latest solved hand for button callbacks. HH uploads already live in DB."""
    session = wizard.session_manager
    pending = session.pending_images.get(chat)
    state = {
        "history": session.histories.get(chat),
        "range": [base64.b64encode(pending[-1][0]).decode(), pending[-1][1]] if pending else None,
        "context": session.hand_contexts.get(chat),
        "last": session.last_hand_ids.get(chat),
        "live": chat in wizard._live_pending,
        "resend": wizard._live_resend_pending.get(chat),
    }
    if not any(state.values()):
        return None
    return zlib.compress(json.dumps(_clean(state), ensure_ascii=False, separators=(",", ":")).encode(), 1)


def _forget(wizard, chat):
    wizard.session_manager.clear_session(chat)
    wizard._live_pending.discard(chat)
    wizard._live_resend_pending.pop(chat, None)
    wizard.hh_hands.pop(chat, None)
    wizard._user_locks.pop(chat, None)


def restore_state(wizard, chat, packed):
    _forget(wizard, chat)
    if not packed:
        return
    state = json.loads(zlib.decompress(packed))
    session = wizard.session_manager
    if chart := state.get("range"):
        session.pending_images[chat] = [(base64.b64decode(chart[0]), chart[1])]
    if history := state.get("history"):
        session.histories[chat] = [tuple(pair) for pair in history]
    if context := state.get("context"):
        if "_followup_answered" in context:
            context["_followup_answered"] = set(context["_followup_answered"])
        session.hand_contexts[chat] = context
    if last := state.get("last"):
        session.last_hand_ids[chat] = last
    if state.get("live"):
        wizard._live_pending.add(chat)
    if resend := state.get("resend"):
        wizard._live_resend_pending[chat] = tuple(resend)


async def _capture_error(update, context):
    # PTB normally logs and swallows handler errors. Surface them to queue retries.
    _errors.get().append(context.error)


async def _claim(pool, number, chat, lease):
    async with pool.acquire() as conn, conn.transaction():
        await conn.execute(
            """DELETE FROM telegram_updates WHERE chat_id=$1 AND lease IS NOT NULL
               AND touched_at < now() - interval '2 minutes'""", chat)
        claimed = await conn.fetchval(
            """INSERT INTO telegram_updates (update_id,chat_id,lease)
               VALUES ($1,$2,$3) ON CONFLICT DO NOTHING RETURNING true""", number, chat, lease)
        if claimed:
            return True
        done = await conn.fetchval(
            "SELECT lease IS NULL FROM telegram_updates WHERE update_id=$1", number)
        if not done:
            raise WebhookBusy
        return False


async def _dispatch(pool, app, update, lease):
    # Renew only while this delivery runs. Don't pin a connection during external I/O.
    if _capture_error not in app.error_handlers:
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
    update = Update.de_json(payload, application.bot)
    if not update or not update.effective_chat or not update.effective_user:
        return
    chat, user = update.effective_chat.id, update.effective_user.id
    number, lease = update.update_id, uuid.uuid4()
    if not await _claim(pool, number, chat, lease):
        return
    try:
        packed = await pool.fetchval(
            "SELECT state FROM telegram_sessions WHERE chat_id=$1 AND user_id=$2", chat, user)
        try:
            restore_state(wizard, chat, packed)
            await _dispatch(pool, application, update, lease)
            result = pack_state(wizard, chat)
        finally:
            # Clear memory before releasing the chat to another delivery.
            _forget(wizard, chat)
        async with pool.acquire() as conn, conn.transaction():
            done = await conn.fetchval(
                """UPDATE telegram_updates SET lease=NULL,touched_at=now()
                   WHERE update_id=$1 AND lease=$2 RETURNING true""", number, lease)
            if not done:
                raise WebhookBusy
            if result is None:
                await conn.execute(
                    "DELETE FROM telegram_sessions WHERE chat_id=$1 AND user_id=$2", chat, user)
            elif result != packed:
                await conn.execute(
                    """INSERT INTO telegram_sessions(chat_id,user_id,state) VALUES ($1,$2,$3)
                       ON CONFLICT (chat_id,user_id) DO UPDATE SET state=excluded.state,
                       updated_at=now()""", chat, user, result)
            await conn.execute(
                """DELETE FROM telegram_updates WHERE lease IS NULL
                   AND touched_at < now() - interval '7 days'""")
    except BaseException:
        await pool.execute(
            "DELETE FROM telegram_updates WHERE update_id=$1 AND lease=$2", number, lease)
        raise
