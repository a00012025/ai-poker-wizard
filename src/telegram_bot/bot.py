# src/telegram_bot/bot.py
from __future__ import annotations

import asyncio
import logging
import os
import re
import time
import uuid
from datetime import datetime, timezone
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

from card_display import cards_to_emoji
from solver_tree_policy import supports_single_size
from src.hand_parsing import new_review_hand

from src.provider_errors import LLM_API_ERROR_MESSAGE, is_llm_api_error

from . import drills, live, queue, uploads
from .delivery import _ResilientStatus, _send_reply, _send_status, _TypingLoop

_LOG_DIR = Path(__file__).resolve().parent.parent.parent / "logs"


def _setup_logger() -> logging.Logger:
    _LOG_DIR.mkdir(exist_ok=True)
    logger = logging.getLogger("poker_bot")
    if not logger.handlers:
        handler = logging.FileHandler(_LOG_DIR / "bot.log", encoding="utf-8")
        handler.setFormatter(
            logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")
        )
        logger.addHandler(handler)
        # Also log to console
        console = logging.StreamHandler()
        console.setFormatter(
            logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")
        )
        logger.addHandler(console)
        logger.setLevel(logging.DEBUG)
    return logger


class PokerWizardBot:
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
        """Check if user has a GTO Wizard token stored."""
        if not self.db:
            return False
        token = await self.db.get_user_gto_token(user_id)
        return token is not None

    async def _send_token_gate(self, update: Update):
        """Reply with setup instructions when user has no GTO token."""
        msg = (
            "請先綁定 GTO Wizard 帳號才能使用。\n\n"
            "推薦：安裝 Chrome Extension 自動同步。\n"
            "1. 下載最新版：github.com/a00012025/ai-poker-wizard/releases\n"
            "2. 回到 Telegram 輸入 /pair 取得五分鐘配對碼\n"
            "3. 在 Extension popup 輸入配對碼並登入 GTOW\n\n"
            "手動備援：登入 app.gtowizard.com → F12 Console → "
            "copy(localStorage.getItem('user_refresh')) → /settoken <貼上>"
        )
        await (update.message or update.callback_query.message).reply_text(msg)

    async def start_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /start command"""
        await self._touch_user(update)
        self.log.info(f"[{self._user_label(update)}] /start")
        welcome_msg = (
            "🃏 歡迎使用 AI Poker Wizard！\n\n"
            "GTO 撲克教練，可以幫你分析手牌、比對 GTO 策略。\n\n"
            "⚡ 開始前，請先綁定 GTO Wizard 帳號：\n\n"
            "方法一：安裝 Chrome Extension（推薦）\n"
            "→ github.com/a00012025/ai-poker-wizard/releases\n"
            "安裝後輸入 /pair，把配對碼貼到 Extension popup。\n"
            "之後每次登入 GTO Wizard 都會自動同步，不必再貼 token。\n\n"
            "方法二：手動取得\n"
            "1. 登入 app.gtowizard.com\n"
            "2. F12 開啟 Console\n"
            "3. 貼上: copy(localStorage.getItem('user_refresh'))\n"
            "4. 回到這裡輸入: /settoken <貼上>\n\n"
            "📝 使用方式：\n"
            "• 發送手牌描述或截圖，自動 GTO 分析\n"
            "• 上傳 GGPoker .txt/.zip，批次比對偏差\n\n"
            "🎯 遊戲格式判斷：\n"
            "• 預設 = MTT（錦標賽）\n"
            "• 提到「cash」「現金桌」「ring game」= 現金桌分析\n"
            "• 例：cash 6max 100bb, CO raise 2.5bb, BTN 3bet 8bb AKs\n\n"
            "/pair — 配對 Chrome Extension\n"
            "/devices — 查看已配對裝置\n"
            "/revoke — 撤銷指定裝置\n"
            "/settoken — 手動綁定 token（備援）\n"
            "/logout — 解除 token 並撤銷所有裝置\n"
            "/clear — 清除對話紀錄"
        )
        await update.message.reply_text(welcome_msg)

    async def help_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /help command"""
        self.log.info(f"[{self._user_label(update)}] /help")
        help_msg = """🆘 **使用說明**

**指令：**
/start - 開始使用
/help - 顯示說明
/pair - 產生 Chrome Extension 配對碼
/devices - 查看已配對裝置
/revoke 裝置ID - 撤銷裝置
/settoken - 手動 token 備援
/logout - 解除 token 並撤銷同步裝置
/clear - 清除對話紀錄
/drill GTOW連結 - 選擇決策點並建立練習 Drill
/drills - 批次建立訓練 drills

**手牌分析：**
直接描述手牌情況，自動 GTO 分析。支援多輪追問。

**MTT（預設）：**
`Hero 17bb, UTG raise, Hero SB all-in A9s`

**現金桌：**
`cash 6max 100bb, CO raise 2.5bb, BTN 3bet 8bb AKs`
提到「cash」「現金桌」「ring game」會自動切換

有問題隨時問我！"""

        await update.message.reply_text(help_msg, parse_mode="Markdown")

    async def clear_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /clear command — reset the chat session."""
        chat_id = update.effective_chat.id
        self.log.info(f"[{self._user_label(update)}] /clear")
        self.session_manager.clear_session(chat_id)
        await update.message.reply_text("🔄 對話紀錄已清除，開始新的對話！")

    async def pair_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Create a short-lived code that pairs the Chrome Extension."""
        from datetime import timedelta

        from src.token_sync import (
            PAIR_TTL_MINUTES,
            generate_pair_code,
            hash_pair_code,
        )

        if update.effective_chat.type != "private":
            await update.message.reply_text("為保護配對碼，請私訊 Bot 後再輸入 /pair。")
            return
        await self._touch_user(update)
        if not self.db:
            await update.message.reply_text("配對服務目前不可用，請稍後再試。")
            return
        try:
            code = generate_pair_code()
            expires_at = datetime.now(timezone.utc) + timedelta(
                minutes=PAIR_TTL_MINUTES
            )
            await self.db.create_gtow_device_pairing(
                update.effective_user.id,
                hash_pair_code(code),
                expires_at,
            )
        except Exception:
            self.log.exception("Failed to create GTOW device pairing")
            await update.message.reply_text("配對服務設定尚未完成，請聯絡管理員。")
            return
        await update.message.reply_text(
            "🔗 Chrome Extension 配對碼\n\n"
            f"`{code}`\n\n"
            f"請在 {PAIR_TTL_MINUTES} 分鐘內貼到 Extension popup。"
            "配對碼只能使用一次；之後 GTOW token 會自動同步。",
            parse_mode="Markdown",
        )

    async def devices_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """List active Chrome Extension pairings."""
        from telegram.helpers import escape_markdown

        from src.token_sync import short_device_id

        if update.effective_chat.type != "private":
            await update.message.reply_text("裝置管理僅限私訊 Bot 使用。")
            return

        if not self.db:
            await update.message.reply_text("裝置服務目前不可用。")
            return
        rows = await self.db.list_gtow_sync_devices(update.effective_user.id)
        if not rows:
            await update.message.reply_text(
                "目前沒有已配對的 Chrome Extension。輸入 /pair 開始配對。"
            )
            return
        lines = ["🧩 已配對裝置", ""]
        for row in rows:
            last_sync = row["last_sync_at"]
            sync_text = (
                last_sync.strftime("%Y-%m-%d %H:%M UTC") if last_sync else "尚未同步"
            )
            lines.append(
                f"• {escape_markdown(row['name'], version=1)}\n"
                f"  ID: `{short_device_id(row['id'])}` · {sync_text}"
            )
        lines.append("\n撤銷：`/revoke 裝置ID`")
        await update.message.reply_text("\n".join(lines), parse_mode="Markdown")

    async def revoke_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Revoke one Chrome Extension device by its displayed UUID prefix."""
        if update.effective_chat.type != "private":
            await update.message.reply_text("裝置管理僅限私訊 Bot 使用。")
            return
        if not self.db:
            await update.message.reply_text("裝置服務目前不可用。")
            return
        prefix = "".join(context.args).strip().lower()
        if not re.fullmatch(r"[0-9a-f]{8,32}", prefix):
            await update.message.reply_text(
                "請使用 `/revoke 裝置ID`。裝置 ID 可從 /devices 查看。",
                parse_mode="Markdown",
            )
            return
        row = await self.db.revoke_gtow_sync_device(update.effective_user.id, prefix)
        if not row:
            await update.message.reply_text(
                "找不到唯一對應的有效裝置，請重新查看 /devices。"
            )
            return
        await update.message.reply_text(f"已撤銷裝置：{row['name']}")

    async def settoken_command(
        self, update: Update, context: ContextTypes.DEFAULT_TYPE
    ):
        """Handle /settoken <token> — validate and store user's GTO Wizard token."""
        if update.effective_chat.type != "private":
            await update.message.reply_text(
                "Token 綁定僅限私訊 Bot 使用，請勿在群組貼上 token。"
            )
            return
        label = self._user_label(update)
        user_id = update.effective_user.id
        self.log.info(f"[{label}] /settoken")

        # Extract token from command args
        raw_text = update.message.text or ""
        token = " ".join(context.args) if context.args else ""
        self.log.info(
            f"[{label}] /settoken raw len={len(raw_text)}, token len={len(token)}"
        )
        if not token or not token.startswith("eyJ"):
            self.log.warning(
                f"[{label}] /settoken bad format: token_empty={not token}, raw='{raw_text[:60]}'"
            )
            await update.message.reply_text(
                "格式錯誤。請使用書籤工具複製指令，或手動輸入：\n"
                "`/settoken eyJhbG...`",
                parse_mode="Markdown",
            )
            return

        # Validate: try refreshing the token
        from gto_signing import generate_keypair_jwk
        from gto_token import _jwt_exp, _refresh_access

        try:
            exp = _jwt_exp(token)
            remaining = exp - time.time()
            self.log.info(f"[{label}] /settoken JWT exp in {remaining:.0f}s")
            if exp < time.time():
                self.log.warning(
                    f"[{label}] /settoken token expired {-remaining:.0f}s ago"
                )
                await update.message.reply_text(
                    "Token 已過期，請重新登入 GTO Wizard 後再試。"
                )
                return
        except Exception as e:
            self.log.warning(f"[{label}] /settoken JWT decode failed: {e}")
            await update.message.reply_text("Token 格式無效。")
            return

        signing_keypair = generate_keypair_jwk()
        access = _refresh_access(token, signing_keypair)
        if not access:
            # Fetch error detail for user-facing message
            reason = ""
            code = ""
            try:
                import requests as _req
                from gto_token import API_BASE, ORIGIN

                r = _req.post(
                    f"{API_BASE}/v1/token/refresh/",
                    json={"refresh": token},
                    headers={"origin": ORIGIN, "content-type": "application/json"},
                    timeout=10,
                )
                if r.headers.get("content-type", "").startswith("application/json"):
                    body = r.json()
                    reason = body.get("error", "")
                    code = body.get("code", "")
            except Exception:
                pass
            self.log.warning(
                f"[{label}] /settoken refresh failed code={code} reason={reason}"
            )

            ERROR_HINTS = {
                "FORCED_LOGOUT": (
                    "GTO Wizard 回報「同時登入裝置過多」，你的 token 已被強制登出。\n\n"
                    "請在 GTO Wizard 網站重新登入，取得新的 token 後再試一次。"
                ),
            }
            hint = ERROR_HINTS.get(code)
            if hint:
                await update.message.reply_text(hint)
            else:
                msg = "Token 無法刷新，請確認你已登入 GTO Wizard 且 token 有效。"
                if reason:
                    msg += f"\n\n原因：{reason}"
                await update.message.reply_text(msg)
            return

        # Store in DB (manual /settoken force-overrides any stored token —
        # it was just validated against GTOW above)
        if self.db:
            await self.db.save_user_gto_token(
                user_id,
                token,
                access_token=access,
                signing_keypair=signing_keypair,
            )

        self.log.info(f"[{label}] GTO token bound successfully")
        await update.message.reply_text(
            "GTO Wizard 帳號綁定成功！之後的查詢會使用你的帳號。"
        )

    async def logout_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /logout — remove user's GTO Wizard token."""
        label = self._user_label(update)
        user_id = update.effective_user.id
        self.log.info(f"[{label}] /logout")

        if self.db:
            await self.db.logout_gtow_user(user_id)

        from gto_credentials import invalidate_synced_credentials
        from gto_token import invalidate_user_token

        invalidate_user_token(user_id)
        invalidate_synced_credentials(user_id)

        await update.message.reply_text(
            "已解除 GTO Wizard token，並撤銷所有 Extension 同步裝置。"
        )

    async def _get_user_refresh_token(self, user_id: int) -> str | None:
        """Look up user's GTO Wizard refresh token from DB."""
        if not self.db:
            return None
        return await self.db.get_user_gto_token(user_id)

    @staticmethod
    def _setup_user_token(user_id: int, refresh_token: str):
        """Set thread-local GTO token for the current thread."""
        from gto_api import set_user_token
        from gto_credentials import get_user_credentials

        credentials = get_user_credentials(user_id, fallback_refresh=refresh_token)
        set_user_token(
            credentials.access_token,
            credentials.client_id,
            user_id,
        )

    @staticmethod
    def _clear_user_token():
        """Clear thread-local GTO token."""
        from gto_api import clear_user_token

        clear_user_token()

    async def _find_hh_hand(self, chat_id: int, text: str) -> dict | None:
        """Try to find a referenced hand from uploaded HH by hand_id suffix."""
        import re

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
        from review_hand_drill import parse_shared_hand_id

        if parse_shared_hand_id(update.message.text or ""):
            await self.drill_command(update, context)
            return
        await self._handle_authenticated(update, context, self._handle_message_inner)

    async def _handle_authenticated(self, update, context, handle):
        await self._touch_user(update)
        if not await self._has_gto_token(update.effective_user.id):
            await self._send_token_gate(update)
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
        from gto_token import TokenExpiredError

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
            range_only = hand.get("no_hero_hand")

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

            # Coach with LLM
            players = hand.get("players_at_table") or hand.get("num_players") or 8
            cards = "範圍" if range_only else cards_to_emoji(hand["hero_hand"])
            hand_desc = (
                f"Hand ID: {hand_id}\n"
                f"Hero {hand['hero_position']} {cards} "
                f"({hand['effective_bb']:.0f}bb, {players}人)\n"
                f"Preflop: {hand['preflop_actions']}"
            )
            if hand.get("streets"):
                for s in hand["streets"]:
                    board = s.get("board", s.get("card", ""))
                    acts = " ".join(
                        f"{a['position']}:{a['action']}" for a in s["actions"]
                    )
                    hand_desc += f"\n{cards_to_emoji(board)} → {acts}"

            response = await self.session_manager.coach_parsed_hand(
                chat_id,
                context,
                hand_description=hand_desc,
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
            from gto_token import TokenExpiredError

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
                    from range_image import generate_range_grid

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

    def _finalize_followups(
        self, chat_id: int, response: str, include_gto_link: bool = False
    ) -> tuple[str, InlineKeyboardMarkup | None]:
        """Strip any leaked FOLLOWUP lines from a reply and turn them into buttons.

        Safety net for the plain-chat follow-up path (_chat), which never ran
        extract_followups — so the LLM's FOLLOWUP: lines surfaced as raw text
        instead of inline buttons. Re-extract here right before sending: strip
        the lines from the visible text and, when fresh questions are found,
        register them and rebuild the button set (clearing _followup_sent so the
        new questions render even after an earlier batch was already shown).

        On the initial-analysis paths the response is already clean (extraction
        happened upstream), so this is a no-op that just builds the markup.
        """
        clean, recovered = self.session_manager.extract_followups(response)
        if recovered:
            ctx = self.session_manager.hand_contexts.get(chat_id)
            if ctx is not None:
                ctx["followup_questions"] = recovered
                ctx["_followup_sent"] = False
        markup = self._build_followup_markup(chat_id, include_gto_link=include_gto_link)
        return clean, markup

    def _build_followup_markup(
        self, chat_id: int, include_gto_link: bool = False,
        include_drill: bool = False,
    ) -> InlineKeyboardMarkup | None:
        """Build follow-up question buttons from hand analysis context.

        When include_gto_link is True (image/text analysis flow only — not HH
        batch follow-ups), append a URL button deep-linking to hero's last
        decision node in GTO Wizard's /solutions strategy view.
        HH hand reviews use include_drill to expose the same Drill picker on
        their coaching reply, which has no separate compact summary card.
        """
        try:
            ctx = self.session_manager.hand_contexts.get(chat_id)
            if not ctx or ctx.get("_followup_sent"):
                return None
            hand = ctx.get("hand", {})
            hero_hand = hand.get("hero_hand", "")
            hero_pos = hand.get("hero_position", "")
            if not hero_pos:
                return None

            # Use LLM-generated follow-up questions if available
            followups = ctx.get("followup_questions")
            if followups and isinstance(followups, list):
                questions = [q for q in followups if isinstance(q, str)][:3]
            else:
                # Fallback: build from context
                streets = hand.get("streets", [])
                is_icm = ctx.get("is_icm", False)
                questions = []

                opp_pos = None
                for s in streets:
                    for a in s.get("actions", []):
                        if a["position"] != hero_pos:
                            opp_pos = a["position"]
                if opp_pos:
                    if len(streets) > 0:
                        last_street = ["flop", "turn", "river"][
                            min(len(streets) - 1, 2)
                        ]
                        questions.append(f"{opp_pos} 在 {last_street} 的範圍是什麼？")
                    else:
                        questions.append(f"{opp_pos} 的範圍是什麼？")

                if hand.get("no_hero_hand"):
                    questions.append(f"{hero_pos} 這個 range 面對 3-bet 要怎麼防守？")
                elif len(streets) > 1:
                    questions.append(
                        f"{cards_to_emoji(hero_hand)} 在這裡應該用什麼 size？"
                    )
                elif is_icm:
                    questions.append("這個位置的 push 範圍有多寬？")
                else:
                    questions.append(
                        f"{cards_to_emoji(hero_hand)} 的 EV 跟其他手牌比如何？"
                    )

                if is_icm:
                    questions.append("如果對手更短碼，策略會怎麼變？")
                elif len(streets) >= 2:
                    questions.append("對手 raise 的話應該怎麼打？")
                else:
                    questions.append("這手牌有哪些常見的錯誤打法？")

            questions = questions[:3]

            # Store full questions in context and use short callback IDs.
            # callback_data has a 64-byte limit; Chinese strategy questions
            # often exceed it and used to be truncated before execution.
            button_map = {str(i): q for i, q in enumerate(questions)}
            ctx["_followup_buttons"] = button_map
            ctx["_followup_answered"] = set()

            keyboard = [
                [InlineKeyboardButton(q, callback_data=f"fq:{i}")]
                for i, q in button_map.items()
            ]
            if ctx.get("solution_size") and supports_single_size(ctx.get("original_hand") or hand):
                target = "Multi" if ctx["solution_size"] == "single" else "Single"
                key = "size-" + uuid.uuid4().hex
                button_map[key] = f"切換到 {target} Size"
                keyboard.append([InlineKeyboardButton(button_map[key], callback_data=f"fq:{key}")])

            if include_gto_link:
                gto_url = self._build_gto_solution_url(ctx)
                if gto_url:
                    keyboard.append(
                        [InlineKeyboardButton("🧙 在 GTO Wizard 開啟", url=gto_url)]
                    )
            if include_gto_link or include_drill:
                drill_button = self._review_drill_button(ctx)
                if drill_button:
                    keyboard.append([drill_button])

            if not keyboard:
                return None

            ctx["_followup_sent"] = True
            return InlineKeyboardMarkup(keyboard)

        except Exception:
            return None

    def _review_drill_button(self, ctx: dict):
        """Return a persistent hand-ID callback for the reviewed hand."""
        hand_id = ctx.get("hand_id")
        if (not ctx.get("hand") or not isinstance(hand_id, str)
                or not re.fullmatch(r"[A-Za-z0-9_]+", hand_id)
                or len(f"hdm:{hand_id}".encode("utf-8")) > 64):
            return None
        return InlineKeyboardButton("🎯 建立 Drill", callback_data=f"hdm:{hand_id}")

    def _build_gto_link_markup(self, chat_id: int) -> InlineKeyboardMarkup | None:
        """Build the summary-card Study link and per-hand Drill picker.

        Attached to the compact GTO summary (📋) message in the image flow so
        the link sits on the analysis card, not the coaching reply.
        """
        try:
            ctx = self.session_manager.hand_contexts.get(chat_id)
            if not ctx:
                return None
            gto_url = self._build_gto_solution_url(ctx)
            rows = []
            if gto_url:
                rows.append([InlineKeyboardButton("🧙 在 GTO Wizard 開啟", url=gto_url)])
            drill_button = self._review_drill_button(ctx)
            if drill_button:
                rows.append([drill_button])
            return InlineKeyboardMarkup(rows) if rows else None
        except Exception:
            return None

    def _build_gto_solution_url(self, ctx: dict) -> str | None:
        """Deep-link to the GTOW /solutions node behind the current reply.

        When a follow-up answer was grounded on a specific street's hero
        decision (``_followup_node_street``), link to that exact node so the
        button's frequencies match the prose (turn 89% vs river 23%, H3515).
        Otherwise fall back to hero's last decision node (the played line).

        Never raises — a failed build just means no button.
        """
        try:
            from gtow_solution_url import build_last_node_url, build_node_url_for_street

            node_street = ctx.get("_followup_node_street")
            if node_street:
                url = build_node_url_for_street(ctx, node_street)
                if url:
                    return url
            return build_last_node_url(ctx)
        except Exception:
            self.log.debug("GTOW solution URL build failed", exc_info=True)
            return None

    async def handle_followup_button(
        self, update: Update, context: ContextTypes.DEFAULT_TYPE
    ):
        """Handle inline keyboard button press.

        1. Remove buttons from the original message
        2. Send the question as a visible user message (for history)
        3. Process the question and send the response
        """
        query = update.callback_query
        await query.answer()
        data = query.data or ""
        if not data.startswith("fq:"):
            return
        chat_id = update.effective_chat.id
        key_or_question = data[3:]
        ctx = self.session_manager.hand_contexts.get(chat_id, {})
        if key_or_question.startswith("size-") and key_or_question not in ctx.get("_followup_buttons", {}):
            await context.bot.send_message(chat_id, "這個按鈕已過期，請在目前手牌下切換解。")
            return
        question = (ctx.get("_followup_buttons", {}) or {}).get(
            key_or_question, key_or_question
        )
        inflight = ctx.setdefault("_followup_inflight", set())
        answered = ctx.setdefault("_followup_answered", set())
        if key_or_question in inflight or key_or_question in answered:
            return
        inflight.add(key_or_question)
        user_id = update.effective_user.id
        label = f"followup-{chat_id}"
        self.log.info(f"[{label}] Button: {question}")
        history_checkpoint = self._history_checkpoint(chat_id)
        delivered = False
        status_msg = None
        try:
            try:
                await query.edit_message_reply_markup(reply_markup=None)
            except Exception:
                pass

            await context.bot.send_message(
                chat_id,
                f"💬 {question}",
                read_timeout=10,
                write_timeout=10,
                connect_timeout=10,
            )
            raw_status = await context.bot.send_message(
                chat_id,
                "⏳ 查詢中...",
                read_timeout=10,
                write_timeout=10,
                connect_timeout=10,
            )
            status_msg = _ResilientStatus(raw_status, log=self.log, label=label)

            async def _on_status(msg: str):
                await status_msg.edit_text(f"⏳ {msg}")

            refresh_token = await self._get_user_refresh_token(user_id)
            response = await self.session_manager.send_message(
                chat_id,
                question,
                on_status=_on_status,
                user_id=user_id,
                refresh_token=refresh_token,
                force_followup=True,
            )
            await status_msg.delete()
            if response and response.strip():
                # Follow-up answers can carry their own fresh FOLLOWUP: lines;
                # strip them from the text and re-render them as buttons so a
                # button press leads to more buttons, never raw FOLLOWUP text.
                if key_or_question.startswith("size-"):
                    response, markup = self._finalize_followups(chat_id, response, include_gto_link=True)
                else:
                    response, markup = self._finalize_followups(chat_id, response)
                await _send_reply(partial(context.bot.send_message, chat_id), response, self.log, label, markup)
                delivered = True
                answered.add(key_or_question)
            else:
                self._restore_history(chat_id, history_checkpoint)

            # Flush any range images queued by tool calls during this turn.
            # Without this, images get stranded and bleed into the next message.
            await self._send_pending_range_images(update, chat_id, label)
        except Exception as e:
            if not delivered:
                self._restore_history(chat_id, history_checkpoint)
            self.log.error(f"[{label}] Error: {e}", exc_info=True)
            try:
                if status_msg:
                    await status_msg.delete()
            except Exception:
                pass
            try:
                await context.bot.send_message(chat_id, "抱歉，處理問題時出錯了。")
            except Exception:
                pass
        finally:
            inflight.discard(key_or_question)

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

    async def report_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE):
        """Handle /report — admin-only analytics report."""
        user_id = update.effective_user.id
        if not self.admin_chat_id or user_id != self.admin_chat_id:
            return
        self.log.info(f"[{self._user_label(update)}] /report")
        if not self.db:
            await update.message.reply_text("Database not connected.")
            return
        try:
            m = await self.db.get_analytics_metrics()
            from gto_cache import entry_count as gto_cache_entry_count

            m["cache_total"] = gto_cache_entry_count()

            def _fmt_tokens(n):
                """Format token count: 1234567 → 1.2M, 12345 → 12.3K."""
                if n >= 1_000_000:
                    return f"{n / 1_000_000:.1f}M"
                if n >= 1_000:
                    return f"{n / 1_000:.1f}K"
                return str(n)

            text = (
                "📊 *數據報告*\n"
                "\n"
                f"*用戶*：共 {m['users_total']} 人，"
                f"{m['users_with_token']} 人已綁定 token\n"
                f"  新增：今日 {m['users_new_today']}，"
                f"本週 {m['users_new_week']}\n"
                "\n"
                f"*活躍*：今日 {m['active_today']}，"
                f"本週 {m['active_week']}\n"
                "\n"
                f"*對話*：今日 {m['messages_today']}，"
                f"本週 {m['messages_week']}，"
                f"累計 {m['messages_total']}\n"
                "\n"
                f"*手牌*：今日 {m['hands_today']}，"
                f"本週 {m['hands_week']}，"
                f"累計 {m['hands_total']}\n"
                "\n"
                f"*LLM Token*：今日 {_fmt_tokens(m['tokens_today'])}，"
                f"本週 {_fmt_tokens(m['tokens_week'])}\n"
                f"  API 呼叫：今日 {m['api_calls_today']}，"
                f"本週 {m['api_calls_week']}\n"
                f"  輸入 {_fmt_tokens(m['prompt_tokens_today'])} / "
                f"輸出 {_fmt_tokens(m['completion_tokens_today'])} / "
                f"快取 {_fmt_tokens(m['cached_tokens_today'])} / "
                f"思考 {_fmt_tokens(m['thinking_tokens_today'])}\n"
                "\n"
                f"*GTO 快取*：{m['cache_total']} 筆"
            )
            await update.message.reply_text(text, parse_mode="Markdown")
        except Exception as e:
            self.log.error(f"Failed to generate report: {e}", exc_info=True)
            await update.message.reply_text(f"❌ 報告產生失敗：{e}")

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

        commands = [
            ("start", self.start_command),
            ("help", self.help_command),
            ("clear", self.clear_command),
            ("pair", self.pair_command),
            ("devices", self.devices_command),
            ("revoke", self.revoke_command),
            ("settoken", self.settoken_command),
            ("logout", self.logout_command),
            ("report", self.report_command),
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
        for command, handler in commands:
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
            "Bot starting — parser=%s, coach=%s, max_turns=%s",
            self.session_manager.parse_model,
            self.session_manager.coach_narrator_model,
            self.session_manager.max_turns,
        )
        app.run_polling(drop_pending_updates=False)
