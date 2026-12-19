"""Telegram Bot API operations used by the webhook handlers."""

from types import SimpleNamespace

from .markup import BadRequest, InlineKeyboardButton, InlineKeyboardMarkup, expired_callback


class Telegram:
    def __init__(self, tg):
        self.tg = tg

    async def call(self, method, **options):
        body = {}
        for key, value in options.items():
            if value is None or key.endswith("_timeout"):
                continue
            body[key] = value.to_dict() if hasattr(value, "to_dict") else value
        return await self.tg(method, body)

    async def send_message(self, chat_id, text, **options):
        result = await self.call("sendMessage", chat_id=chat_id, text=text, **options)
        return Message(self, result, Chat(self, result.get("chat", {"id": chat_id})))

    async def edit_message_text(self, text, **options):
        return await self.call("editMessageText", text=text, **options)


class Chat:
    def __init__(self, api, raw):
        self.api = api
        self.id = raw["id"]
        self.type = raw.get("type")

    async def send_action(self, action):
        return await self.api.call("sendChatAction", chat_id=self.id, action=action)

    async def send_photo(self, photo, **options):
        return await self.api.call("sendPhoto", chat_id=self.id, photo=photo, **options)


class File:
    def __init__(self, api, raw):
        self.api = api
        self.file_id = raw["file_id"]
        self.file_name = raw.get("file_name")
        self.mime_type = raw.get("mime_type")
        self.file_size = raw.get("file_size")

    async def download(self):
        return await self.api.call("download", file_id=self.file_id)


class Message:
    def __init__(self, api, raw, chat):
        self.api = api
        self.message_id = raw["message_id"]
        self.chat_id = chat.id
        self.chat = chat
        self.text = raw.get("text")
        self.caption = raw.get("caption")
        self.photo = [File(api, item) for item in raw.get("photo", [])]
        self.document = File(api, raw["document"]) if raw.get("document") else None
        self.thread = raw.get("message_thread_id") if raw.get("is_topic_message") else None
        rows = raw.get("reply_markup", {}).get("inline_keyboard")
        self.reply_markup = (
            InlineKeyboardMarkup(
                [
                    [
                        InlineKeyboardButton(
                            b["text"], url=b.get("url"), callback_data=b.get("callback_data")
                        )
                        for b in row
                    ]
                    for row in rows
                ]
            )
            if rows
            else None
        )

    async def reply_text(self, text, **options):
        if self.chat.type in {"group", "supergroup"}:
            options["reply_parameters"] = {"message_id": self.message_id}
        return await self.api.send_message(
            self.chat_id, text, message_thread_id=self.thread, **options
        )

    async def edit_text(self, text, **options):
        return await self.api.edit_message_text(
            text, chat_id=self.chat_id, message_id=self.message_id, **options
        )

    async def delete(self):
        return await self.api.call(
            "deleteMessage", chat_id=self.chat_id, message_id=self.message_id
        )


class Callback:
    def __init__(self, raw, message, user):
        self.message = message
        self.data = raw.get("data") or ""
        self.id = raw["id"]
        self.from_user = user
        self.answered = raw.get("answered") is True

    async def answer(self, text=None, **options):
        if not self.answered:
            try:
                return await self.message.api.call(
                    "answerCallbackQuery", callback_query_id=self.id, text=text, **options
                )
            except BadRequest as exc:
                if not expired_callback(exc):
                    raise
        if text and (options.get("show_alert") or not self.answered):
            return await self.message.reply_text(text)
        return True

    async def edit_message_text(self, text, **options):
        return await self.message.edit_text(text, **options)

    async def edit_message_reply_markup(self, reply_markup=None):
        return await self.message.api.call(
            "editMessageReplyMarkup",
            chat_id=self.message.chat_id,
            message_id=self.message.message_id,
            reply_markup=reply_markup,
        )


def parse_update(api, payload):
    callback = payload.get("callback_query")
    raw = (callback or payload).get("message") or {}
    actor = (callback or raw).get("from") or {}
    if not raw.get("chat") or not actor.get("id") or actor.get("is_bot"):
        return None
    chat = Chat(api, raw["chat"])
    if chat.type != "private" or chat.id != actor["id"]:
        return None
    user = SimpleNamespace(
        id=actor["id"], username=actor.get("username"), first_name=actor.get("first_name")
    )
    message = Message(api, raw, chat)
    return SimpleNamespace(
        update_id=payload["update_id"],
        effective_chat=chat,
        effective_user=user,
        message=None if callback else message,
        entities=raw.get("entities", []),
        callback_query=Callback(callback, message, user) if callback else None,
    )
