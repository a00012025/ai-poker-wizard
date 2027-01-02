"""Keep acknowledged Telegram sends across queue retries, independent of the lease."""
from contextvars import ContextVar

from .markup import BadRequest

_slot = ContextVar("telegram_slot", default=None)


async def send_once(slot, send, *args, **kwargs):
    token = _slot.set(slot)
    try:
        return await send(*args, **kwargs)
    finally:
        _slot.reset(token)


def tracked(tg, db, uid):
    """Reuse only explicitly named messages within this authenticated update."""
    previous = None
    update_id = db.telegram_update_id

    async def call(method, body):
        nonlocal previous
        slot = _slot.get()
        if (not slot or not update_id or body.get("chat_id") != uid
                or method not in ("sendMessage", "sendPhoto", "sendMediaGroup")):
            return await tg(method, body)
        if previous is None:
            previous = await db.telegram_receipts(uid)
        if slot in previous:
            message_id = previous[slot]
            if slot.startswith(("summary:", "answer:")):
                # A replay can generate new follow-up keys. Match the buttons
                # to the session that will be committed by this delivery.
                edit = {key: value for key, value in body.items() if key != "message_thread_id"}
                try:
                    await tg("editMessageText", dict(edit, message_id=message_id))
                except BadRequest as exc:
                    if "message is not modified" not in str(exc).lower():
                        raise
            return {"message_id": message_id}
        result = await tg(method, body)
        previous[slot] = (result[0] if method == "sendMediaGroup" else result)["message_id"]
        await db.save_telegram_receipt(uid, slot, previous[slot])
        return result

    return call
