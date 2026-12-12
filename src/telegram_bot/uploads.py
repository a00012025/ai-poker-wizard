from __future__ import annotations

import asyncio
import re
import tempfile
import time
import zipfile
from pathlib import Path

import telegram
from telegram import InlineKeyboardButton, InlineKeyboardMarkup, Update
from telegram.ext import ContextTypes

from .delivery import _ResilientStatus, _send_reply, _send_status, _tg_retry

# Upload analysis timeout (seconds)
ANALYSIS_TIMEOUT = 1800

_IMAGE_DOC_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif")


def _is_image_document(mime_type: str | None, fname_lower: str) -> bool:
    """True when a Telegram Document is actually an image.

    Telegram delivers images as Document (not Photo) when the user sends
    "as file" or when the client uploads an unsupported-for-compression
    format (HEIC, large PNG, etc.). Animated GIFs are excluded — they
    arrive via ANIMATION and aren't poker screenshots.
    """
    if mime_type:
        mt = mime_type.lower()
        if mt.startswith("image/") and not mt.endswith("/gif"):
            return True
    return fname_lower.endswith(_IMAGE_DOC_EXTS)


async def handle_upload(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    message = update.message
    photo = message.photo[-1] if message.photo else None
    doc = message.document
    if not photo and not doc:
        return
    label = bot._user_label(update)
    user_id = update.effective_user.id
    caption = message.caption or ""
    kind = "photo" if photo else "document"
    if bot.db:
        try:
            await bot.db.log_message(update.effective_chat.id, kind)
        except Exception:
            bot.log.warning("Failed to record %s upload", kind, exc_info=True)

    fname = doc.file_name or "" if doc else ""
    fname_lower = fname.lower()
    if photo or _is_image_document(doc.mime_type, fname_lower):
        source = photo or doc
        mime_type = "image/jpeg" if photo else doc.mime_type or "image/jpeg"
        status = await _send_status(message, "🔍 正在下載圖片...")
        status_msg = _ResilientStatus(status, log=bot.log, label=label)
        refresh_token = await bot._get_user_refresh_token(user_id)
        t0 = time.time()
        timeouts = dict(read_timeout=30, write_timeout=30, connect_timeout=30)

        async def download():
            tg_file = await source.get_file(**timeouts)
            return bytes(await tg_file.download_as_bytearray(**timeouts))

        try:
            image_bytes = await _tg_retry(download, label=label, log=bot.log)
        except telegram.error.TimedOut:
            await status_msg.edit_text("❌ 圖片下載失敗（Telegram 超時），請稍後再試。")
            return
        await bot._run_analysis_reply(
            update, label=label, user_id=user_id, user_text=caption,
            image_bytes=image_bytes, mime_type=mime_type, status_msg=status_msg,
            refresh_token=refresh_token, t0=t0,
        )
        return

    fsize = doc.file_size or 0
    # Parse optional ICM override from caption (e.g., "10000" or "10000 200")
    # When starting_stack=0, analyze_hands auto-detects from first hand's hero chips
    starting_stack = 0
    tournament_size = 1000
    caption_numbers = re.findall(r"\d+", caption)
    if caption_numbers:
        starting_stack = int(caption_numbers[0])
        if len(caption_numbers) >= 2:
            ts = int(caption_numbers[1])
            if ts in (200, 1000):
                tournament_size = ts

    # Validate file type
    if not (fname_lower.endswith(".txt") or fname_lower.endswith(".zip")):
        await update.message.reply_text("請上傳手牌歷史檔案（.txt 或 .zip）")
        return

    # Validate file size (5MB max)
    if fsize > 5 * 1024 * 1024:
        await update.message.reply_text("檔案太大（上限 5MB）")
        return

    # Send initial processing message
    raw_status = await _send_status(update.message, "📥 下載檔案中...")
    status_msg = _ResilientStatus(raw_status, log=bot.log, label=label)

    refresh_token = None  # set later inside try block
    t0 = time.time()
    try:
        # Download file (retry on Telegram timeout)
        tg_file = await _tg_retry(
            lambda: doc.get_file(
                read_timeout=30,
                write_timeout=30,
                connect_timeout=30,
            ),
            label=label,
            log=bot.log,
        )
        with tempfile.TemporaryDirectory() as tmpdir:
            tmpdir_path = Path(tmpdir)
            download_path = tmpdir_path / fname
            await _tg_retry(
                lambda: tg_file.download_to_drive(
                    str(download_path),
                    read_timeout=30,
                    write_timeout=30,
                    connect_timeout=30,
                ),
                label=label,
                log=bot.log,
            )

            # Extract txt files
            txt_files = []
            if fname_lower.endswith(".zip"):
                with zipfile.ZipFile(download_path) as zf:
                    for name in zf.namelist():
                        if name.lower().endswith(".txt") and not name.startswith(
                            "__"
                        ):
                            zf.extract(name, tmpdir_path)
                            txt_files.append(tmpdir_path / name)
            else:
                txt_files = [download_path]

            if not txt_files:
                await status_msg.edit_text("ZIP 中沒有找到 .txt 檔案")
                return

            # Parse hands
            await status_msg.edit_text(f"📂 解析 {len(txt_files)} 個檔案...")

            from src.hands.hh_parser import parse_file

            all_hands = []
            for tf in sorted(txt_files):
                hands = parse_file(tf, include_folds=True)
                all_hands.extend(hands)

            if not all_hands:
                await status_msg.edit_text(
                    "沒有解析到 hero 的手牌。請確認檔案是 GGPoker 手牌歷史格式，且包含 Hero。"
                )
                return

            await status_msg.edit_text(
                f"🔍 解析到 {len(all_hands)} 手，開始 GTO 分析（含 ICM）..."
            )

            # Require user's GTO token
            refresh_token = await bot._get_user_refresh_token(user_id)
            if not refresh_token:
                await status_msg.edit_text(
                    "請先使用 /settoken 綁定你的 GTO Wizard 帳號。"
                )
                return

            # Run deviation analysis in thread to not block event loop
            last_update_time = [time.time()]

            async def progress_callback(current, total, hand_info):
                now = time.time()
                # Update every 10 hands or every 5 seconds
                if (
                    current == total
                    or current % 10 == 0
                    or now - last_update_time[0] > 5
                ):
                    last_update_time[0] = now
                    elapsed = now - t0
                    try:
                        await status_msg.edit_text(
                            f"🔍 分析中 {current}/{total}... ({elapsed:.0f}s)\n"
                            f"目前: {hand_info}"
                        )
                    except Exception:
                        pass  # Telegram rate limit

            from src.hands.hh_deviation_report import analyze_hands, format_deviation_report

            # Run blocking analysis in executor with async progress
            loop = asyncio.get_event_loop()
            progress_queue = asyncio.Queue()

            def sync_progress(current, total, info):
                loop.call_soon_threadsafe(
                    progress_queue.put_nowait, (current, total, info)
                )

            async def drain_progress():
                while True:
                    try:
                        item = progress_queue.get_nowait()
                        await progress_callback(*item)
                    except asyncio.QueueEmpty:
                        break

            # Capture token setup for executor thread
            _user_id = user_id
            _refresh_token = refresh_token
            _setup = bot._setup_user_token
            _clear = bot._clear_user_token

            _starting_stack = starting_stack
            _tournament_size = tournament_size

            def _run_in_thread():
                _setup(_user_id, _refresh_token)
                try:
                    return analyze_hands(
                        all_hands,
                        delay=0.3,
                        on_progress=sync_progress,
                        starting_stack=_starting_stack,
                        tournament_size=_tournament_size,
                    )
                finally:
                    _clear()

            async def run_analysis():
                return await loop.run_in_executor(None, _run_in_thread)

            # Run analysis with periodic progress drain + overall timeout
            analysis_task = asyncio.create_task(run_analysis())
            try:
                deadline = time.time() + ANALYSIS_TIMEOUT
                while not analysis_task.done():
                    remaining = deadline - time.time()
                    if remaining <= 0:
                        analysis_task.cancel()
                        raise asyncio.TimeoutError()
                    await asyncio.sleep(min(2, remaining))
                    await drain_progress()
                await drain_progress()
                results = await analysis_task
            except asyncio.TimeoutError:
                await drain_progress()
                bot.log.warning(
                    f"[{label}] HH analysis timed out after {ANALYSIS_TIMEOUT}s"
                )
                await status_msg.edit_text(
                    f"分析超時（{ANALYSIS_TIMEOUT // 60} 分鐘），請減少手牌數量後重試。"
                )
                return

            elapsed = time.time() - t0
            bot.log.info(
                f"[{label}] HH analysis done: {len(all_hands)} hands in {elapsed:.1f}s"
            )

            # Store hands for follow-up queries
            chat_id = update.effective_chat.id
            bot.hh_hands[chat_id] = all_hands
            if bot.db:
                try:
                    await bot.db.save_hands(chat_id, all_hands)
                except Exception as e:
                    bot.log.error(f"[{label}] Failed to save hands to DB: {e}")

            # Format report
            report = format_deviation_report(results)
            report += (
                "\n\n💬 回覆 hand ID（如 `TM5600279272`）可查看該手詳細 GTO 分析"
            )
            report += f"\n⏱ 分析耗時 {elapsed:.0f} 秒"

            # Send report
            await status_msg.delete()
            await _send_reply(update.message.reply_text, report, bot.log, label)

    except Exception as e:
        elapsed = time.time() - t0
        # Handle token expiry gracefully
        from src.gtow.token import TokenExpiredError

        if isinstance(e, TokenExpiredError):
            bot.log.warning(f"[{label}] Token expired during HH upload")
            await status_msg.edit_text(
                "你的 GTO Wizard token 已過期，請重新點擊書籤工具並貼上 /settoken 指令。"
            )
            return
        bot.log.error(
            f"[{label}] HH upload error after {elapsed:.1f}s: {e}", exc_info=True
        )
        await status_msg.edit_text(f"❌ 分析時發生錯誤：{e}")


async def ingest_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /ingest — owner-only: queue an *incremental* GTOW Analyze pull.

    Enqueues a gtow_ingest_requests row (mode='incremental'); the 5s poller
    runs the same pipeline as the extension button (per-user DB token) and
    edits the reply in place with live progress. For a full-history import
    use /fullingest.
    """
    user_id = update.effective_user.id
    if not bot.admin_chat_id or user_id != bot.admin_chat_id:
        return
    bot.log.info(f"[{bot._user_label(update)}] /ingest")
    if not bot.db or not bot.db.pool:
        await update.message.reply_text("⚠️ 資料庫未連線，無法排入攝取佇列")
        return
    from src.ledger.ingest_runner import enqueue_request, register_status_message

    reused = await enqueue_request(bot.db.pool, user_id)
    msg = await update.message.reply_text(
        "⏳ 已有一件同步在跑，完成後會通知你"
        if reused
        else "⏳ 已排入增量同步佇列，開始後會即時更新進度…"
    )
    # Hand this reply to the poller so it edits progress in place on claim.
    # On a reused request the in-flight run already owns its own message, so
    # only register when we actually enqueued a fresh one.
    if not reused:
        register_status_message(user_id, msg.chat_id, msg.message_id)


async def fullingest_command(
    bot, update: Update, context: ContextTypes.DEFAULT_TYPE
):
    """/fullingest — owner-only: full-history import, behind a confirm menu.

    A full backfill re-sweeps every hand since the ledger epoch and can take
    many minutes, so it is gated by an explicit inline confirmation. Enqueue
    happens only on ✅; the same one-open-per-user rule blocks it while any
    other ingest (incremental or full) is already running.
    """
    if not bot._is_owner(update):
        return
    bot.log.info(f"[{bot._user_label(update)}] /fullingest")
    if not bot.db or not bot.db.pool:
        await update.message.reply_text("⚠️ 資料庫未連線，無法排入攝取佇列")
        return
    kb = InlineKeyboardMarkup(
        [
            [
                InlineKeyboardButton(
                    "✅ 確定全量匯入", callback_data="fullingest:confirm"
                ),
                InlineKeyboardButton("❌ 取消", callback_data="fullingest:cancel"),
            ]
        ]
    )
    await update.message.reply_text(
        "⚠️ <b>全量匯入</b>會重抓 GTOW 上所有歷史手牌（自 ledger epoch 2026-03 起），"
        "可能需要數分鐘～十幾分鐘，期間無法同時跑其他同步。\n\n確定要全量匯入嗎？",
        parse_mode="HTML",
        reply_markup=kb,
    )


async def handle_fullingest_button(
    bot, update: Update, context: ContextTypes.DEFAULT_TYPE
):
    """Confirm/cancel for /fullingest. On ✅ enqueue mode='full' and hand the
    (now-edited) confirmation message to the poller for live progress."""
    query = update.callback_query
    if not bot._is_owner(update):
        await query.answer("僅限 owner。", show_alert=True)
        return
    action = query.data.split(":", 1)[1]
    if action == "cancel":
        await query.answer("已取消")
        await query.edit_message_text("已取消全量匯入。")
        return
    await query.answer()
    if not bot.db or not bot.db.pool:
        await query.edit_message_text("⚠️ 資料庫未連線，無法排入攝取佇列")
        return
    from src.ledger.ingest_runner import enqueue_request, register_status_message

    user_id = query.from_user.id
    reused = await enqueue_request(bot.db.pool, user_id, mode="full")
    if reused:
        await query.edit_message_text(
            "⏳ 已有一件同步在跑，完成後會通知你（全量匯入未排入，請稍後再試）"
        )
        return
    await query.edit_message_text("⏳ 已排入全量匯入佇列，開始後會即時更新進度…")
    # query.message is the just-edited confirmation message; the poller edits
    # this same message in place with the live progress bar.
    register_status_message(
        user_id, query.message.chat_id, query.message.message_id
    )
