from __future__ import annotations
from .commands import sync_prompt
from src.gtow.api import provider_call

import asyncio
import re
import time
import zipfile
from io import BytesIO
from pathlib import Path

from .markup import TimedOut, InlineKeyboardButton, InlineKeyboardMarkup

from src.gtow.api import run_with_user_token
from .delivery import _alongside_reply, _ResilientStatus, _send_reply, _send_status, _tg_retry

# Upload analysis timeout (seconds)
ANALYSIS_TIMEOUT = 1800

_IMAGE_DOC_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif")


def _is_image_document(mime_type: str | None, fname_lower: str) -> bool:
    if mime_type:
        mime_type = mime_type.lower()
        return mime_type.startswith("image/") and not mime_type.endswith("/gif")
    return fname_lower.endswith(_IMAGE_DOC_EXTS)


async def _download(source, bot, label):
    if getattr(bot, "request_scoped", False):
        return await _tg_retry(source.download, label=label, log=bot.log)
    timeouts = dict(read_timeout=30, write_timeout=30, connect_timeout=30)

    async def fetch():
        tg_file = await source.get_file(**timeouts)
        return bytes(await tg_file.download_as_bytearray(**timeouts))

    return await _tg_retry(fetch, label=label, log=bot.log)


def _parse_upload(data, filename):
    """Parse in memory. Archive entry names are labels only."""
    from src.hands.hh_parser import parse_text

    def parse(content, name):
        return parse_text(content.decode("utf-8").replace("\r\n", "\n").replace("\r", "\n"),
                          Path(name).name, include_folds=True)

    if not filename.lower().endswith(".zip"):
        return parse(data, filename)
    with zipfile.ZipFile(BytesIO(data)) as archive:
        files = sorted(name for name in archive.namelist()
                       if name.lower().endswith(".txt") and not name.startswith("__"))
        if not files:
            return None
        if sum(archive.getinfo(name).file_size for name in files) > 20 * 1024 * 1024:
            raise ValueError("解壓後手牌超過 20MB，請分批上傳")
        return [hand for name in files for hand in parse(archive.read(name), name)]


async def _analyze_history(bot, hands, caption, user_id, refresh_token, status, started):
    from src.hands.hh_deviation_report import analyze_hands

    numbers = [int(n) for n in re.findall(r"\d+", caption)]
    stack = numbers[0] if numbers else 0
    size = numbers[1] if len(numbers) > 1 and numbers[1] in (200, 1000) else 1000
    loop = asyncio.get_running_loop()
    progress = asyncio.Queue()
    last_update = time.monotonic()

    def notify(current, total, info):
        nonlocal last_update
        now = time.monotonic()
        if current == total or current % 10 == 0 or now - last_update > 5:
            last_update = now
            if getattr(bot, "request_scoped", False):
                progress.put_nowait((current, total, info))
            else:
                loop.call_soon_threadsafe(progress.put_nowait, (current, total, info))

    async with asyncio.timeout(ANALYSIS_TIMEOUT):
        task = asyncio.create_task(run_with_user_token(
            user_id, refresh_token, analyze_hands, hands, delay=0 if getattr(bot, "request_scoped", False) else 0.3, on_progress=notify,
            starting_stack=stack, tournament_size=size,
        ))
        task.add_done_callback(lambda _: progress.put_nowait(None))
        try:
            while update := await progress.get():
                current, total, info = update
                await status.edit_text(
                    f"🔍 分析中 {current}/{total}... ({time.time() - started:.0f}s)\n目前: {info}"
                )
            return await task
        finally:
            task.cancel()


async def handle_upload(bot, update, context, *, refresh_token):
    message = update.message
    photo = message.photo[-1] if message.photo else None
    doc = message.document
    if not photo and not doc:
        return
    async with _alongside_reply(bot._record_message(update, "photo" if photo else "document")):
        return await _process_upload(bot, update, photo, doc, refresh_token)


async def _process_upload(bot, update, photo, doc, refresh_token):
    from src.gtow.token import TokenExpiredError

    message = update.message
    label = bot._user_label(update)
    user_id = update.effective_user.id
    chat_id = update.effective_chat.id
    caption = message.caption or ""

    filename = (doc.file_name or "") if doc else ""
    image = bool(photo) or _is_image_document(doc.mime_type, filename.lower())
    if not image:
        if not filename.lower().endswith((".txt", ".zip")):
            return await message.reply_text("請上傳手牌歷史檔案（.txt 或 .zip）")
        if (doc.file_size or 0) > 5 * 1024 * 1024:
            return await message.reply_text("檔案太大（上限 5MB）")

    prompt = "🔍 正在下載圖片..." if image else "📥 下載檔案中..."
    status = _ResilientStatus(await _send_status(message, prompt), log=bot.log, label=label)
    started = time.time()
    try:
        data = await _download(photo or doc, bot, label)
        if image:
            mime_type = "image/jpeg" if photo else doc.mime_type or "image/jpeg"
            return await bot._run_analysis_reply(
                update, label=label, user_id=user_id, user_text=caption,
                image_bytes=data, mime_type=mime_type, status_msg=status,
                refresh_token=refresh_token, t0=started,
            )

        from src.hands.hh_deviation_report import format_deviation_report

        await status.edit_text("📂 解析手牌歷史...")
        hands = await provider_call(_parse_upload, data, filename)
        if hands is None:
            return await status.edit_text("ZIP 中沒有找到 .txt 檔案")
        if not hands:
            return await status.edit_text("沒有解析到 hero 的手牌。請確認檔案是 GGPoker 手牌歷史格式，且包含 Hero。")
        await status.edit_text(f"🔍 解析到 {len(hands)} 手，開始 GTO 分析（含 ICM）...")
        results = await _analyze_history(bot, hands, caption, user_id, refresh_token, status, started)
        bot.hh_hands[chat_id] = hands
        if bot.db:
            try:
                await bot.db.save_hands(chat_id, hands)
            except Exception:
                bot.log.exception("[%s] Failed to save hands", label)
        report = (
            format_deviation_report(results)
            + "\n\n💬 回覆 hand ID（如 `TM5600279272`）可查看該手詳細 GTO 分析"
            + f"\n⏱ 分析耗時 {time.time() - started:.0f} 秒"
        )
        await _send_reply(message.reply_text, report, bot.log, label)
        await status.delete()
    except TimedOut:
        await status.edit_text("❌ 下載失敗（Telegram 超時），請稍後再試。")
    except asyncio.TimeoutError:
        await status.edit_text(f"分析超時（{ANALYSIS_TIMEOUT // 60} 分鐘），請減少手牌數量後重試。")
    except TokenExpiredError:
        await status.edit_text(sync_prompt(bot))
    except Exception as exc:
        bot.log.exception("[%s] Upload error", label)
        await status.edit_text(f"❌ 分析時發生錯誤：{exc}")


_INGEST_UNAVAILABLE = "⚠️ 資料庫未連線，無法排入攝取佇列"


async def _enqueue(bot, user_id, message, *, full):
    from src.ledger.ingest_runner import enqueue_request, register_status_message

    send = message.edit_text if full else message.reply_text
    if not bot.db or not bot.db.pool:
        await send(_INGEST_UNAVAILABLE)
        return False
    if getattr(bot, "request_scoped", False) and not await bot._get_user_refresh_token(user_id):
        await send(sync_prompt(bot))
        return False
    request_id = await enqueue_request(bot.db.pool, user_id, mode="full" if full else "incremental")
    if request_id is None:
        note = "（全量匯入未排入，請稍後再試）" if full else ""
        await send("⏳ 已有一件同步在跑，完成後會通知你" + note)
        # A previously deferred import can resume with the renewed access.
        return True
    mode = "全量匯入" if full else "增量同步"
    sent = await send(f"⏳ 已排入{mode}佇列，開始後會即時更新進度…")
    target = message if full else sent
    await register_status_message(bot.db.pool, request_id, target.chat_id, target.message_id)
    return True


async def ingest_command(bot, update, context):
    if update.effective_user.id == update.effective_chat.id:
        return await _enqueue(bot, update.effective_user.id, update.message, full=False)


async def fullingest_command(bot, update, context):
    if update.effective_user.id != update.effective_chat.id:
        return
    if not bot.db or not bot.db.pool:
        return await update.message.reply_text(_INGEST_UNAVAILABLE)
    kb = InlineKeyboardMarkup([[
        InlineKeyboardButton("✅ 確定全量匯入", callback_data="fullingest:confirm"),
        InlineKeyboardButton("❌ 取消", callback_data="fullingest:cancel"),
    ]])
    await update.message.reply_text(
        "⚠️ <b>全量匯入</b>會重抓 GTOW 上所有歷史手牌（自 ledger epoch 2026-03 起），"
        "可能需要數分鐘～十幾分鐘，期間無法同時跑其他同步。\n\n確定要全量匯入嗎？",
        parse_mode="HTML",
        reply_markup=kb,
    )


async def handle_fullingest_button(
    bot, update, context
):
    """Confirm/cancel for /fullingest. On ✅ enqueue mode='full' and hand the
    (now-edited) confirmation message to the poller for live progress."""
    query = update.callback_query
    if update.effective_user.id != update.effective_chat.id:
        await query.answer("僅限本人私訊使用。", show_alert=True)
        return
    if query.data != "fullingest:confirm":
        await query.answer("已取消")
        return await query.edit_message_text("已取消全量匯入。")
    await query.answer()
    return await _enqueue(bot, query.from_user.id, query.message, full=True)
