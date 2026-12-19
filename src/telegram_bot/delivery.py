from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager, suppress
import re


# Telegram message limit
MAX_MESSAGE_LENGTH = 4096


def _format_for_telegram(text: str) -> str:
    """Convert LLM output to Telegram-compatible Markdown.

    Telegram Markdown supports: *bold*, _italic_, `code`, ```pre```, [link](url)
    Does NOT support: **bold**, # headers, tables, * bullets.
    """

    # * bullet points → • (must do BEFORE bold processing)
    # Matches: "* text" or "*   text" at start of line
    text = re.sub(r"^\*\s+", "• ", text, flags=re.MULTILINE)
    # **bold** → *bold*
    text = re.sub(r"\*\*(.+?)\*\*", r"*\1*", text)
    # # headers → *bold*
    text = re.sub(r"^#{1,6}\s+(.+)$", r"*\1*", text, flags=re.MULTILINE)
    # Sanitize unmatched markdown markers that Telegram would reject.
    # For each marker char, if count is odd, escape the last occurrence.
    for ch in ("*", "_", "`"):
        # Count occurrences outside of paired markers
        count = text.count(ch)
        if count % 2 == 1:
            # Escape the last lone occurrence
            idx = text.rfind(ch)
            text = text[:idx] + "\\" + text[idx:]
    return text


def _split_message(text: str) -> list[str]:
    """Split text into chunks that fit Telegram's message limit."""
    if len(text) <= MAX_MESSAGE_LENGTH:
        return [text]

    chunks = []
    while text:
        if len(text) <= MAX_MESSAGE_LENGTH:
            chunks.append(text)
            break
        # Try to split at last newline within limit
        split_at = text.rfind("\n", 0, MAX_MESSAGE_LENGTH)
        if split_at == -1:
            split_at = MAX_MESSAGE_LENGTH
        chunks.append(text[:split_at])
        text = text[split_at:].lstrip("\n")
    return chunks


async def _tg_retry(coro_fn, retries=3, label="tg_retry", log=None):
    """Retry a Telegram API call on TimedOut/NetworkError.

    coro_fn: zero-arg callable returning an awaitable (called fresh each attempt).
    """
    from .markup import TimedOut, NetworkError
    last_exc = None
    for attempt in range(retries):
        try:
            return await coro_fn()
        except (TimedOut, NetworkError) as e:
            last_exc = e
            delay = 3 * (attempt + 1)
            if log:
                log.warning(
                    f"[{label}] Telegram call failed (attempt {attempt+1}/{retries}): {e}, retry in {delay}s"
                )
            if attempt < retries - 1:
                await asyncio.sleep(delay)
    raise last_exc


@asynccontextmanager
async def _alongside_reply(optional):
    """Overlap nonessential I/O with delivery, but never outlive the request."""
    task = asyncio.create_task(optional)
    try:
        yield
    finally:
        with suppress(Exception):
            await task


class _TypingLoop:
    """Send 'typing' action every 4s until stopped. Use as async context manager."""

    def __init__(self, chat):
        self._chat = chat
        self._task = None

    async def __aenter__(self):
        self._task = asyncio.create_task(self._loop())
        return self

    async def __aexit__(self, *exc):
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass

    async def _loop(self):
        while True:
            try:
                await self._chat.send_action(action="typing")
            except Exception:
                pass
            await asyncio.sleep(4)


class _ResilientStatus:
    """Wraps a Telegram status message so edit_text never kills the caller."""

    def __init__(self, msg, log=None, label="status"):
        self._msg = msg
        self._log = log
        self._label = label
        self._text = None

    async def edit_text(self, text, **kwargs):
        if text == self._text:
            return
        try:
            await _tg_retry(
                lambda: self._msg.edit_text(
                    text,
                    read_timeout=15,
                    write_timeout=15,
                    connect_timeout=15,
                    **kwargs,
                ),
                retries=2,
                label=self._label,
                log=self._log,
            )
            self._text = text
        except Exception:
            if self._log:
                self._log.debug(
                    f"[{self._label}] Status edit failed (non-fatal): {text[:60]}"
                )

    async def delete(self):
        try:
            await self._msg.delete()
        except Exception:
            pass


async def _send_status(message, text: str):
    """Send a status message with retry on timeout."""
    for attempt in range(3):
        try:
            return await message.reply_text(
                text, read_timeout=15, write_timeout=15, connect_timeout=15
            )
        except Exception:
            if attempt < 2:
                await asyncio.sleep(2)
    # Last resort — try once more, let exception propagate if it fails
    return await message.reply_text(
        text, read_timeout=30, write_timeout=30, connect_timeout=30
    )


async def _send_reply(send, text, log, label, reply_markup=None, *, timeout=30, timed_out=None):
    """Keep actions on the final nonempty chunk even after Markdown fallback."""
    if timed_out is None:
        from .markup import TimedOut
        timed_out = TimedOut
    options = dict(read_timeout=timeout, write_timeout=timeout, connect_timeout=timeout) if timeout else {}
    chunks = [c for c in _split_message(_format_for_telegram(text)) if c.strip()]
    for index, chunk in enumerate(chunks):
        options["reply_markup"] = reply_markup if index == len(chunks) - 1 else None
        try:
            await send(chunk, parse_mode="Markdown", **options)
        except Exception:
            log.warning("[%s] Markdown send failed, retrying plain text", label)
            plain = _strip_markdown(chunk)
            for attempt in range(3):
                try:
                    await send(plain, **options)
                    break
                except timed_out:
                    if attempt == 2:
                        raise
                    await asyncio.sleep(2 * (attempt + 1))


def _strip_markdown(text: str) -> str:
    """Remove Markdown formatting characters for plain-text fallback."""

    text = re.sub(r"\\([*_`])", r"\1", text)  # unescape first
    text = text.replace("*", "").replace("_", "").replace("`", "")
    return text
