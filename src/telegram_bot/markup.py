"""Telegram Bot API payloads and errors."""

MAX_ALBUM_SIZE = 10


class TelegramRateLimitError(RuntimeError):
    pass


class BadRequest(Exception):
    pass


def inline_keyboard(rows):
    return {"inline_keyboard": rows} if rows else None


def expired_callback(exc):
    reason = str(exc).lower()
    return "query is too old" in reason or "query id is invalid" in reason
