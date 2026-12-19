"""Use PTB's types locally. Worker payloads are plain Bot API dictionaries."""

try:
    from telegram import InlineKeyboardButton, InlineKeyboardMarkup
    from telegram.error import BadRequest, NetworkError, TimedOut
    from telegram.helpers import escape_markdown
except ModuleNotFoundError:
    import re

    class BadRequest(Exception):
        pass

    TimedOut = TimeoutError
    NetworkError = ConnectionError

    class InlineKeyboardButton(dict):
        def __init__(self, text, *, url=None, callback_data=None):
            super().__init__(text=text)
            if url:
                self["url"] = url
            if callback_data:
                self["callback_data"] = callback_data
            self.callback_data = callback_data

    class InlineKeyboardMarkup(dict):
        def __init__(self, rows):
            super().__init__(inline_keyboard=rows)
            self.inline_keyboard = rows

    def escape_markdown(text, version=1):
        return re.sub(r"([_*\x60\[])", r"\\\1", text)


def expired_callback(exc):
    reason = str(exc).lower()
    return "query is too old" in reason or "query id is invalid" in reason
