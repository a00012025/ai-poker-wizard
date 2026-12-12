# src/telegram_bot/bot.py
from __future__ import annotations

import asyncio
import logging
import os
import re
import time
from pathlib import Path
from typing import TYPE_CHECKING

import telegram
from telegram import InlineKeyboardButton, InlineKeyboardMarkup, Update
from telegram.ext import (
    Application,
    CallbackQueryHandler,
    CommandHandler,
    ContextTypes,
    MessageHandler,
    filters,
)
from telegram.request import HTTPXRequest

if TYPE_CHECKING:
    from src.database import Database
    from src.poker_session import PokerSession

from functools import partial

from src.hands.card_display import cards_to_emoji
from src.hands.parsing import new_review_hand
from src.hands.description import describe_hand

from src.provider_errors import LLM_API_ERROR_MESSAGE, is_llm_api_error

from . import accounts, commands, hand_buttons, drills, live, queue, uploads
from .delivery import _ResilientStatus, _send_reply, _send_status, _TypingLoop

_LOG_DIR = Path(__file__).resolve().parent.parent.parent / "logs"


def _setup_logger() -> logging.Logger:
    _LOG_DIR.mkdir(exist_ok=True)
    logger = logging.getLogger("poker_bot")
    if not logger.handlers:
        formatter = logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")
        for handler in (logging.FileHandler(_LOG_DIR / "bot.log", encoding="utf-8"), logging.StreamHandler()):
            handler.setFormatter(formatter)
            logger.addHandler(handler)
        logger.setLevel(logging.DEBUG)
    return logger


class PokerWizardBot:
    pair_command = accounts.pair_command
    devices_command = accounts.devices_command
    revoke_command = accounts.revoke_command
    settoken_command = accounts.settoken_command
    logout_command = accounts.logout_command

    _finalize_followups = hand_buttons._finalize_followups
    _build_followup_markup = hand_buttons._build_followup_markup
    _build_gto_link_markup = hand_buttons._build_gto_link_markup
    _build_gto_solution_url = hand_buttons._build_gto_solution_url
    handle_followup_button = hand_buttons.handle_followup_button

    handle_live_button = live.handle_live_button
    live_sessions_command = live.live_sessions_command
    online_sessions_command = live.online_sessions_command
    _process_live_batch = live._process_live_batch
    _apply_live_resend = live._apply_live_resend

    drill_command = drills.drill_command
    drills_command = drills.drills_command
    handle_drills_button = drills.handle_drills_button
    handle_review_drill_button = drills.handle_review_drill_button
    _load_review_drill_hand = drills._load_review_drill_hand

    _queue_add_manual = queue._queue_add_manual

    def __init__(
        self,
        token: str | None = None,
        session_manager: PokerSession | None = None,
        db: Database | None = None,
    ):
        if session_manager is None:
            raise ValueError("session_manager is required")
        self.token = token or os.getenv("BOT_TOKEN")
        self.session_manager = session_manager
        self.db = db
        self.application = None
        self.log = _setup_logger()
        # Store uploaded HH hands per chat for follow-up queries
        self.hh_hands: dict[int, list[dict]] = {}  # chat_id -> parsed hands
        self.admin_chat_id = int(os.getenv("ADMIN_CHAT_ID", "0")) or None
        # Per-user lock to serialize messages from the same user
        self._user_locks: dict[int, asyncio.Lock] = {}
        # chats whose NEXT text message is a /live hand batch
        self._live_pending: set[int] = set()
        # chats whose NEXT text message replaces one hand in a live session:
        # chat_id -> (owner_user_id, session_id, hand_idx)
        self._live_resend_pending: dict[int, tuple[int, int, int]] = {}

    def _user_lock(self, chat_id: int) -> asyncio.Lock:
        """Get or create a per-user lock to serialize message handling."""
        if chat_id not in self._user_locks:
            self._user_locks[chat_id] = asyncio.Lock()
        return self._user_locks[chat_id]

    def _history_checkpoint(self, chat_id: int):
        checkpoint = getattr(self.session_manager, "history_checkpoint", None)
        return checkpoint(chat_id) if callable(checkpoint) else None

    def _restore_history(self, chat_id: int, checkpoint) -> None:
        restore = getattr(self.session_manager, "restore_history", None)
        if checkpoint is not None and callable(restore):
            restore(chat_id, checkpoint)

    def _user_label(self, update: Update) -> str:
        u = update.effective_user
        chat = update.effective_chat
        name = u.username or u.first_name or str(u.id) if u else "?"
        return f"user=@{name} chat={chat.id}"

    async def _touch_user(self, update: Update):
        """Upsert user row with latest username/name from Telegram."""
        if not self.db:
            return
        u = update.effective_user
        if not u:
            return
        try:
            await self.db.upsert_user(u.id, u.username, u.first_name)
        except Exception:
            pass

    async def _has_gto_token(self, user_id: int) -> bool:
        return await self._get_user_refresh_token(user_id) is not None

    async def _get_user_refresh_token(self, user_id: int) -> str | None:
        """Look up user's GTO Wizard refresh token from DB."""
        if not self.db:
            return None
        return await self.db.get_user_gto_token(user_id)

    @staticmethod
    def _setup_user_token(user_id: int, refresh_token: str):
        """Set thread-local GTO token for the current thread."""
        from src.gtow.api import set_user_token
        from src.gtow.credentials import get_user_credentials

        credentials = get_user_credentials(user_id, fallback_refresh=refresh_token)
        set_user_token(
            credentials.access_token,
            credentials.client_id,
            user_id,
        )

    @staticmethod
    def _clear_user_token():
        """Clear thread-local GTO token."""
        from src.gtow.api import clear_user_token

        clear_user_token()

    async def _find_hh_hand(self, chat_id: int, text: str) -> dict | None:
        """Try to find a referenced hand from uploaded HH by hand_id suffix."""

        # Explicit IDs take priority over numeric HH suffixes, even next to Chinese.
        match = re.search(r"(?<![A-Za-z0-9])(?:TM\d+|H\d{4,})(?![A-Za-z0-9])", text, re.I)
        if not match:
            match = re.search(r"(?<![A-Za-z0-9])\d{4,}\b", text)
        if not match:
            return None
        key = match.group().upper()
        for hand in self.hh_hands.get(chat_id, []):
            hand_id = hand.get("hand_id", "")
            if hand_id == key or (key.isdigit() and hand_id.endswith(key)):
                return hand
        return await self.db.find_hand(chat_id, key) if self.db else None

    async def handle_message(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle text messages through the injected chat workflow."""
        from src.training.review_hand_drill import parse_shared_hand_id

        if parse_shared_hand_id(update.message.text or ""):
            await self.drill_command(update, context)
            return
        await self._handle_authenticated(update, context, self._handle_message_inner)

    async def _handle_authenticated(self, update, context, handle):
        await self._touch_user(update)
        if not await self._has_gto_token(update.effective_user.id):
            message = update.message or update.callback_query.message
            await message.reply_text(commands.BINDING_GUIDE)
            return
        async with self._user_lock(update.effective_chat.id):
            await handle(update, context)

    async def _handle_message_inner(
        self, update: Update, context: ContextTypes.DEFAULT_TYPE
    ):
        chat_id = update.effective_chat.id
        user_id = update.effective_user.id
        user_text = update.message.text
        label = self._user_label(update)

        self.log.info(f"[{label}] Message: {user_text[:300]}")

        # /live resend mode: only the owner who tapped 🔁 may satisfy the
        # pending correction. In shared chats, other users must not consume it.
        resend_pending = self._live_resend_pending.get(chat_id)
        if resend_pending and resend_pending[0] == user_id:
            _owner_id, sid, hand_idx = self._live_resend_pending.pop(chat_id)
            await self._apply_live_resend(
                update, context, sid, hand_idx, user_text or ""
            )
            return

        # /live capture mode: this message is the live-hand batch
        if chat_id in self._live_pending:
            self._live_pending.discard(chat_id)
            await self._process_live_batch(update, user_text)
            return

        if self.db:
            try:
                await self.db.log_message(chat_id, "text")
            except Exception:
                pass

        # Check if user is referencing a hand from uploaded HH
        hh_hand = await self._find_hh_hand(chat_id, user_text)
        if hh_hand:
            self.log.info(
                f"[{label}] HH follow-up: {hh_hand['hand_id']} "
                f"{hh_hand['hero_position']} {hh_hand.get('hero_hand')}"
            )
            await self._analyze_hh_hand(update, hh_hand, user_text)
            return

        raw_status = await _send_status(update.message, "🔍 分析中...")
        status_msg = _ResilientStatus(raw_status, log=self.log, label=label)

        await self._run_analysis_reply(
            update, label, status_msg, await self._get_user_refresh_token(user_id),
            time.time(), user_text, user_id,
        )

    async def _run_analysis_reply(
        self, update, label, status_msg, refresh_token, t0, user_text, user_id,
        *, image_bytes=None, mime_type=None,
    ):
        """Send the early solver card and commit chat history only after delivery."""
        from src.gtow.token import TokenExpiredError

        chat_id = update.effective_chat.id
        image = image_bytes is not None
        checkpoint = self._history_checkpoint(chat_id)
        gto_sent = delivered = False

        async def send_gto_summary(text):
            nonlocal gto_sent
            await status_msg.delete()
            await _send_reply(
                update.message.reply_text, text, self.log, label,
                reply_markup=self._build_gto_link_markup(chat_id),
            )
            gto_sent = True

        async def on_status(message):
            await status_msg.edit_text(f"⏳ {message}")

        common = dict(user_id=user_id, refresh_token=refresh_token, send_gto_callback=send_gto_summary)
        try:
            async with _TypingLoop(update.message.chat):
                if image:
                    response = await self.session_manager.send_image_message(
                        chat_id=chat_id, image_bytes=image_bytes, mime_type=mime_type,
                        user_text=user_text, status_callback=status_msg.edit_text, **common,
                    )
                else:
                    response = await self.session_manager.send_message(
                        chat_id, user_text, on_status=on_status, **common,
                    )
            self.log.info("[%s] Response OK (%.1fs)", label, time.time() - t0)
            if not gto_sent:
                await status_msg.delete()
            if not response or not response.strip():
                self._restore_history(chat_id, checkpoint)
                if not gto_sent:
                    await update.message.reply_text(
                        "抱歉，無法分析截圖，請重新發送。" if image else
                        "抱歉，分析過程中出現問題，請重新傳送手牌。"
                    )
                return
            if image:
                markup = self._build_followup_markup(chat_id, include_gto_link=not gto_sent)
            else:
                response, markup = self._finalize_followups(chat_id, response, include_gto_link=not gto_sent)
            await _send_reply(update.message.reply_text, response, self.log, label, reply_markup=markup)
            delivered = True
            await self._send_pending_range_images(update, chat_id, label)
        except Exception as exc:
            if not delivered:
                self._restore_history(chat_id, checkpoint)
            self.log.exception("[%s] Analysis failed after %.1fs", label, time.time() - t0)
            if isinstance(exc, TokenExpiredError):
                error = "你的 GTO Wizard token 已過期，請重新點擊書籤工具並貼上 /settoken 指令。"
            elif is_llm_api_error(exc):
                error = LLM_API_ERROR_MESSAGE
            else:
                error = f"❌ 分析截圖時發生錯誤：{exc}" if image else f"❌ {exc}"
            send = update.message.reply_text if gto_sent else status_msg.edit_text
            await send(error)

    async def _analyze_hh_hand(self, update: Update, hand: dict, user_text: str):
        """Run full GTO analysis on a specific HH hand and coach via LLM."""
        chat_id = update.effective_chat.id
        user_id = update.effective_user.id
        label = self._user_label(update)
        hand_id = hand["hand_id"]

        # Require user's GTO token
        refresh_token = await self._get_user_refresh_token(user_id)
        if not refresh_token:
            await update.message.reply_text(
                "請先使用 /settoken 綁定你的 GTO Wizard 帳號。"
            )
            return

        t0 = time.time()
        history_checkpoint = self._history_checkpoint(chat_id)
        delivered = False
        _typing = _TypingLoop(update.message.chat)
        await _typing.__aenter__()
        try:
            analysis_input = new_review_hand(hand, user_text)

            context = await self.session_manager.analyze_parsed_hand(
                chat_id, analysis_input, user_id=user_id, refresh_token=refresh_token
            )
            context["hand_id"] = hand_id
            self.session_manager.last_hand_ids[chat_id] = hand_id

            # Extract deviations for leak detection (fire-and-forget)
            if self.session_manager.db and self.session_manager.db.pool:
                asyncio.create_task(
                    self.session_manager.extract_deviations(
                        chat_id, hand_id, analysis_input, context
                    )
                )

            t_analyze = time.time()
            self.log.info(
                f"[{label}] HH hand {hand_id} analyzed in {t_analyze - t0:.1f}s"
            )

            response = await self.session_manager.coach_parsed_hand(
                chat_id,
                context,
                hand_description=describe_hand(hand, hand_id=hand_id),
                user_text=user_text or f"請分析 {hand_id}",
                source_instruction="請使用已解析的穩定手牌資料。",
                user_id=user_id,
                refresh_token=refresh_token,
            )

            elapsed = time.time() - t0
            self.log.info(f"[{label}] HH follow-up done ({elapsed:.1f}s)")

            markup = self._build_followup_markup(chat_id, include_drill=True)
            if response and response.strip():
                await _send_reply(update.message.reply_text, response, self.log, label, reply_markup=markup)
                delivered = True

            if not delivered:
                self._restore_history(chat_id, history_checkpoint)

            # Flush any range images queued by tool calls during this turn.
            await self._send_pending_range_images(update, chat_id, label)

        except Exception as e:
            if not delivered:
                self._restore_history(chat_id, history_checkpoint)
            elapsed = time.time() - t0
            from src.gtow.token import TokenExpiredError

            if isinstance(e, TokenExpiredError):
                self.log.warning(f"[{label}] Token expired during HH follow-up")
                await update.message.reply_text(
                    "你的 GTO Wizard token 已過期，請重新點擊書籤工具並貼上 /settoken 指令。"
                )
                return
            self.log.error(f"[{label}] HH follow-up error: {e}", exc_info=True)
            await update.message.reply_text(f"❌ 分析 {hand_id} 時發生錯誤：{e}")
        finally:
            await _typing.__aexit__(None, None, None)

    async def _send_pending_range_images(
        self, update: Update, chat_id: int, label: str
    ):
        """Send initial range grids and the latest explicitly queried grid.

        Uses update.effective_chat so it works for both messages and
        callback queries (where update.message is None).
        """
        chat = update.effective_chat
        try:
            ctx = self.session_manager.hand_contexts.get(chat_id)
            if ctx and not ctx.get("_range_img_sent"):
                hand = ctx.get("hand", {})
                spots = ctx.get("hero_spots", [])
                solved = [
                    (spot, sol)
                    for spot, sol in zip(spots, ctx.get("solutions", []))
                    if sol
                ]
                preflop_only = not hand.get("streets") and all(
                    spot.get("street") == "preflop" for spot in spots
                )
                if hand.get("no_hero_hand") or (ctx.get("is_icm") and not preflop_only):
                    solved = solved[-1:]
                elif not preflop_only:
                    solved = []
                if solved:
                    from src.solver.range_image import generate_range_grid

                    hero_pos = hand.get("hero_position", "")
                    sent_count = ctx.get("_range_imgs_sent_count", 0)
                    for index, (spot, sol) in enumerate(solved[sent_count:], sent_count + 1):
                        street = spot.get("street", "")
                        label_text = (
                            spot["header"].removeprefix("【").removesuffix("】")
                            if preflop_only and spot.get("header")
                            else street.capitalize()
                        )
                        board = spot.get("params", {}).get("board", "")
                        title = f"{hero_pos} {label_text}"
                        if board:
                            title += f" | {cards_to_emoji(board)}"
                        solver_pos = spot.get("solver_hero_pos", hero_pos)
                        img = generate_range_grid(sol, solver_pos, title=title)
                        if img:
                            await chat.send_photo(photo=img, caption=f"📊 {title}")
                        ctx["_range_imgs_sent_count"] = index
                    ctx["_range_img_sent"] = True

            # Send queued images from tool calls (query_gto with position, no hand)
            pending = self.session_manager.pending_images.get(chat_id, [])
            if pending:
                # Only send the last one
                img_bytes, caption = pending[-1]
                await chat.send_photo(photo=img_bytes, caption=caption)
                self.session_manager.pending_images.pop(chat_id, None)
        except Exception as e:
            self.log.warning(f"[{label}] Range image failed: {e}")

    async def handle_upload(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        await self._handle_authenticated(update, context, partial(uploads.handle_upload, self))

    @staticmethod
    def _rows_to_markup(rows: list[list[dict]]) -> InlineKeyboardMarkup | None:
        """[[{"text", "url"|"callback_data"}]] -> InlineKeyboardMarkup."""
        kb = [
            [
                InlineKeyboardButton(
                    b["text"], url=b.get("url"), callback_data=b.get("callback_data")
                )
                for b in row
            ]
            for row in rows
        ]
        return InlineKeyboardMarkup(kb) if kb else None

    @staticmethod
    def _mark_button_done(markup, tapped_data: str, done_text: str = "✅ 已排入"):
        """Copy `markup`, relabel the tapped button ✅. Its callback_data is kept
        so a re-tap is an idempotent enqueue no-op (enqueue_one dedupes)."""
        if not markup:
            return None
        kb = [
            [
                (
                    InlineKeyboardButton(done_text, callback_data=b.callback_data)
                    if b.callback_data == tapped_data
                    else b
                )
                for b in row
            ]
            for row in markup.inline_keyboard
        ]
        return InlineKeyboardMarkup(kb)

    def _is_owner(self, update: Update) -> bool:
        return bool(
            self.admin_chat_id and update.effective_user.id == self.admin_chat_id
        )

    async def _answer_callback_safely(
        self, query, text: str | None = None, **kwargs
    ) -> bool:
        """ACK a callback without letting an expired Telegram ID kill work.

        Slow cold-cache paths must ACK before doing their work, but an update
        delayed by a restart can already be expired when it reaches us.  The
        later chat messages are still valid and should continue normally.
        """
        try:
            await query.answer(text, **kwargs)
            return True
        except telegram.error.BadRequest as exc:
            message = str(exc).lower()
            if "query is too old" in message or "query id is invalid" in message:
                self.log.warning(
                    "Telegram callback ACK expired; continuing message flow: %s", exc
                )
                return False
            raise

    def setup_handlers(self, post_init=None, post_shutdown=None):
        """Setup bot handlers"""
        if not self.application:
            request = HTTPXRequest(
                read_timeout=30, write_timeout=30, connect_timeout=30
            )
            get_updates_request = HTTPXRequest(
                read_timeout=60, write_timeout=30, connect_timeout=30
            )
            builder = (
                Application.builder()
                .token(self.token)
                .request(request)
                .get_updates_request(get_updates_request)
            )
            if post_init:
                builder = builder.post_init(post_init)
            if post_shutdown:
                builder = builder.post_shutdown(post_shutdown)
            self.application = builder.build()

        registrations = [
            ("start", partial(commands.start_command, self)),
            ("help", partial(commands.help_command, self)),
            ("clear", partial(commands.clear_command, self)),
            ("pair", self.pair_command),
            ("devices", self.devices_command),
            ("revoke", self.revoke_command),
            ("settoken", self.settoken_command),
            ("logout", self.logout_command),
            ("report", partial(commands.report_command, self)),
            ("ingest", partial(uploads.ingest_command, self)),
            ("fullingest", partial(uploads.fullingest_command, self)),
            ("live", partial(live.live_command, self)),
            (["lives", "live_sessions"], self.live_sessions_command),
            (["sessions", "online_sessions"], self.online_sessions_command),
            ("queue", partial(queue.queue_command, self)),
            ("plan", partial(queue.plan_command, self)),
            ("review", partial(live.review_command, self)),
            ("drill", self.drill_command),
            ("drills", self.drills_command),
        ]
        add = self.application.add_handler
        for command, handler in registrations:
            add(CommandHandler(command, handler))
        add(MessageHandler(filters.TEXT & ~filters.COMMAND, self.handle_message))
        add(MessageHandler(filters.PHOTO | filters.Document.ALL, self.handle_upload))
        # Specific callbacks must precede the catch-all follow-up handler.
        callbacks = [
            (r"^(lvd|lvs|ors|lvpg|lvadd|lvr|qcl|qpg|qex|qad|qad2|qsrc|qraw|qdet|qdst|srd|srv|srd2|srv2|src2):",
             self.handle_live_button),
            (r"^(hdm|hds):", self.handle_review_drill_button),
            (r"^fullingest:", partial(uploads.handle_fullingest_button, self)),
            (r"^drills:", self.handle_drills_button),
            (r"^fq:size-", partial(self._handle_authenticated, handle=self.handle_followup_button)),
            (None, self.handle_followup_button),
        ]
        for pattern, handler in callbacks:
            add(CallbackQueryHandler(handler, pattern=pattern))
        return self.application

    def run(self, post_init=None, post_shutdown=None):
        """Run the bot (blocking — manages its own event loop)."""
        app = self.setup_handlers(post_init=post_init, post_shutdown=post_shutdown)
        self.log.info(
            "Bot starting — parser=%s, coach=%s",
            self.session_manager.parse_model,
            self.session_manager.coach_narrator_model,
        )
        app.run_polling(drop_pending_updates=False)
