from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager, suppress
import re

from src.telegram_bot.markup import MAX_ALBUM_SIZE, TelegramRateLimitError


# Telegram message limit
MAX_MESSAGE_LENGTH = 4096


def _same_chart_node(location, params):
    # Native ICM configurations store depth as text, while SpotQuery returns a number.
    try:
        depth = float(location.get("depth"))
    except (TypeError, ValueError):
        return False
    return depth == params["depth"] and all(
        location.get(key, "") == value for key, value in params.items() if key != "depth"
    )


async def _initial_range_charts(ctx, chat, requested):
    """Resume automatic grids, skipping any node already supplied by the coach."""
    hand = ctx.get("hand", {})
    spots = ctx.get("hero_spots", [])
    solved = [(spot, sol) for spot, sol in zip(spots, ctx.get("solutions", [])) if sol]
    preflop_only = not hand.get("streets") and all(s.get("street") == "preflop" for s in spots)
    if hand.get("no_hero_hand") or (ctx.get("is_icm") and not preflop_only):
        solved = solved[-1:]
    elif not preflop_only:
        return
    if not solved:
        return

    from src.hands.card_display import cards_to_emoji
    from src.solver.range_image import generate_range_grid

    if requested:
        from src.post_session.live_gtow import SpotQuery

        params, _ = SpotQuery.model_validate(requested["spot"]).provider_params()

    hero_pos = hand.get("hero_position", "")
    sent_count = ctx.get("_range_imgs_sent_count", 0)
    photos = []
    for index, (spot, sol) in enumerate(solved[sent_count:], sent_count + 1):
        solver_pos = spot.get("solver_hero_pos", hero_pos)
        location = spot.get("params") or {}
        if (requested and requested["position"] == solver_pos
                and _same_chart_node(location, params)):
            continue
        label = spot.get("street", "").capitalize()
        if preflop_only and spot.get("header"):
            label = spot["header"].removeprefix("【").removesuffix("】")
        title = f"{hero_pos} {label}"
        if board := location.get("board"):
            title += f" | {cards_to_emoji(board)}"
        img = generate_range_grid(sol, solver_pos, title=title)
        if img:
            photos.append((img, f"📊 {title}"))
        if len(photos) == MAX_ALBUM_SIZE:
            await chat.send_album(photos)
            ctx["_range_imgs_sent_count"] = index
            photos = []
    if len(photos) == 1:
        await chat.send_photo(photo=photos[0][0], caption=photos[0][1])
    elif photos:
        await chat.send_album(photos)
    ctx["_range_imgs_sent_count"] = len(solved)
    ctx["_range_img_sent"] = True


async def _send_range_charts(session, chat, log, label, *, requested_only=False):
    """After text delivery, persist only the latest requested image until it is sent."""
    try:
        requested = None
        charts = getattr(session, "coach_charts", {})
        if chat.id in charts and charts[chat.id] is None:
            return  # Never substitute an automatic grid for a failed lookup, even on retry.
        chart = charts.pop(chat.id, None)
        if requested_only and not chart:
            return
        if chart:
            requested, png = chart
            title = f"{requested['position']} {requested['resolved_depth_bb']:g}bb {requested['street'].capitalize()}"
            session.pending_images[chat.id] = [(png, f"📊 {title}")]
        ctx = None if requested_only else session.hand_contexts.get(chat.id)
        if ctx and not ctx.get("_range_img_sent"):
            await _initial_range_charts(ctx, chat, requested)
        if pending := session.pending_images.get(chat.id):
            png, caption = pending[-1]
            await chat.send_photo(photo=png, caption=caption)
            session.pending_images.pop(chat.id, None)
    except Exception as exc:
        log.warning("[%s] Range image failed (%s)", label, type(exc).__name__)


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
    """Retry a Telegram API call on timeouts and connection errors.

    coro_fn: zero-arg callable returning an awaitable (called fresh each attempt).
    """
    last_exc = None
    for attempt in range(retries):
        try:
            return await coro_fn()
        except (TimeoutError, ConnectionError) as e:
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
                lambda: self._msg.edit_text(text, **kwargs),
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
            return await message.reply_text(text)
        except Exception:
            if attempt < 2:
                await asyncio.sleep(2)
    # Last resort — try once more, let exception propagate if it fails
    return await message.reply_text(text)


async def _send_reply(send, text, log, label, reply_markup=None):
    """Keep actions on the final nonempty chunk even after Markdown fallback."""
    if "\n\n原片 · " in text:
        from src.strategy.videos import is_video_reference
        from src.telegram_bot.markup import inline_keyboard

        body, _, url = text.rpartition("\n")
        if is_video_reference(url):
            rows = (reply_markup or {}).get("inline_keyboard", [])
            reply_markup = inline_keyboard([*rows, [{"text": "原片備查", "url": url}]])
            text = body
    options = {}
    chunks = [c for c in _split_message(_format_for_telegram(text)) if c.strip()]
    for index, chunk in enumerate(chunks):
        options["reply_markup"] = reply_markup if index == len(chunks) - 1 else None
        try:
            await send(chunk, parse_mode="Markdown", **options)
        except TelegramRateLimitError:
            raise
        except Exception:
            log.warning("[%s] Markdown send failed, retrying plain text", label)
            plain = _strip_markdown(chunk)
            for attempt in range(3):
                try:
                    await send(plain, **options)
                    break
                except TimeoutError:
                    if attempt == 2:
                        raise
                    await asyncio.sleep(2 * (attempt + 1))


def _strip_markdown(text: str) -> str:
    """Remove Markdown formatting characters for plain-text fallback."""

    text = re.sub(r"\\([*_`])", r"\1", text)  # unescape first
    text = text.replace("*", "").replace("_", "").replace("`", "")
    return text
