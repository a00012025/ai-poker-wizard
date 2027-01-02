"""Run one authenticated private Telegram message inside the Python Worker."""
import base64
import logging

from src.gtow.api import current_identity, has_scoped_transport
from src.poker_session import PokerSession
from src.post_session.eligibility import FINISH_HAND, in_play
from src.strategy.learning_goal import standalone_topic
from src.provider_errors import LLM_API_ERROR_MESSAGE, is_llm_api_error
from src.telegram_bot import hand_buttons, state
from src.telegram_bot.delivery import _alongside_reply, _send_range_charts, _send_reply
from src.telegram_bot.receipts import send_once, tracked
from src.telegram_bot.transport import Chat, Telegram
from src.telegram_bot.worker_store import ChatStore


class _Replies:
    _build_followup_markup = hand_buttons._build_followup_markup
    _build_gto_solution_url = hand_buttons._build_gto_solution_url
    log = logging.getLogger("worker.telegram")

    def __init__(self, target, session, tg):
        self.chat = Chat(Telegram(tg), target)
        self.uid, self.session_manager, self.tg = self.chat.id, session, tg
        session.coach_charts = {}
        self.status_id = None
        self.sent_summary = False

    async def send(self, text, **options):
        if options.get("reply_markup") is None:
            options.pop("reply_markup", None)
        return await self.tg("sendMessage", dict(chat_id=self.uid, text=text, **options))

    async def status(self, text=None):
        try:
            if self.status_id:
                body = dict(chat_id=self.uid, message_id=self.status_id)
                if text:
                    await self.tg("editMessageText", dict(body, text=text))
                else:
                    await self.tg("deleteMessage", body)
                    self.status_id = None
            elif text and not self.sent_summary:
                self.status_id = (await send_once("status", self.send, text))["message_id"]
        except Exception:
            # An expired status card should not interrupt delivery.
            pass

    async def summary(self, text):
        markup = hand_buttons._build_gto_link_markup(self, self.uid)
        await _send_reply(self.send, text, self.log, "summary", markup, role="summary")
        self.sent_summary = True
        await self.status()

    async def final(self, response, photo, text):
        standalone = not photo and standalone_topic(text)
        if standalone:
            markup = None
        elif photo:
            markup = self._build_followup_markup(self.uid, include_gto_link=not self.sent_summary)
        else:
            response, markup = hand_buttons._finalize_followups(
                self, self.uid, response, include_gto_link=not self.sent_summary)
        await _send_reply(self.send, response, self.log, "coach", markup)
        await self.status()
        if self.uid in self.session_manager.coach_charts or self.uid in self.session_manager.pending_images:
            await _send_range_charts(
                self.session_manager, self.chat, self.log, "coach", requested_only=bool(standalone),
            )


async def chat(uid, body, client, tg, *, pool, coach=None):
    """Only hand off before performing I/O. The caller owns the delivery lease."""
    msg = body["message"]
    sender = msg.get("from") or {}
    target = msg.get("chat") or {}
    photo = msg.get("photo")
    text = msg.get("text") or ""
    if (type(uid) is not int or not has_scoped_transport() or current_identity()[2] != uid
            or sender.get("id") != uid or sender.get("is_bot") or target.get("id") != uid
            or target.get("type") != "private" or "message_thread_id" in msg
            or "media_group_id" in msg or text.startswith("/") or not (text or photo)):
        return {"fallback": True}

    if pool is None:
        return {"fallback": True}
    store = ChatStore(uid, pool=pool, telegram_update_id=body.get("update_id"))
    session = PokerSession(db=store, client=client, coach_mcp=coach)
    packed = base64.b64decode(body["state"]) if body.get("state") else None
    live, resend = state.decode(session, uid, packed)
    if live or resend or session.pending_images:
        return {"fallback": True}

    tg = tracked(tg, store, uid)
    replies = _Replies(target, session, tg)
    if in_play(msg.get("caption") if photo else text):
        await replies.send(FINISH_HAND)
        return {"state": body.get("state")}
    checkpoint = session.history_checkpoint(uid)
    try:
        log = store.log_message(uid, "photo" if photo else "text")
        async with _alongside_reply(log):
            common = dict(user_id=uid, send_gto_callback=replies.summary)
            if photo:
                await replies.status("🔍 正在下載圖片...")
                image = await tg("download", {"file_id": photo[-1]["file_id"]})
                answer = await session.send_image_message(
                    uid, image, user_text=msg.get("caption") or "", status_callback=replies.status, **common)
            else:
                answer = await session.send_message(uid, text, on_status=replies.status, **common)
            if not answer or not answer.strip():
                raise ValueError("No reply")
            await replies.final(answer, bool(photo), text)
    except Exception as exc:
        session.restore_history(uid, checkpoint)
        await replies.status()
        await replies.send(LLM_API_ERROR_MESSAGE if is_llm_api_error(exc)
                           else "❌ 無法完成這次分析，請稍後再試。")

    packed = state.encode(session, uid)
    return {"state": base64.b64encode(packed).decode() if packed else None}
