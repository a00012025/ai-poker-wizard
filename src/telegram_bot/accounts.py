"""Telegram commands for GTO Wizard pairing and credential management."""
from __future__ import annotations
import asyncio
import re
import time
from datetime import datetime, timedelta, timezone


_BOUND = "GTO Wizard 帳號綁定成功！預設開啟每日匯入、訓練同步與週報，先前停用者維持停用。用 /schedule off 關閉。"


async def _private_account(bot, update, warning="裝置管理僅限私訊 Bot 使用。"):
    if update.effective_chat.type != "private":
        await update.message.reply_text(warning)
        return False
    if not bot.db:
        await update.message.reply_text("帳號服務目前不可用，請稍後再試。")
        return False
    return True


async def pair_command(bot, update, context):
    """Create a short-lived code that pairs the Chrome Extension."""
    from src.gtow.token_sync import (
        PAIR_TTL_MINUTES,
        generate_pair_code,
        hash_pair_code,
    )

    if not await _private_account(bot, update, "為保護配對碼，請私訊 Bot 後再輸入 /pair。"):
        return
    await bot._touch_user(update)
    try:
        code = generate_pair_code()
        expires_at = datetime.now(timezone.utc) + timedelta(
            minutes=PAIR_TTL_MINUTES
        )
        await bot.db.create_gtow_device_pairing(
            update.effective_user.id,
            hash_pair_code(code, getattr(bot, "sync_pepper", None)),
            expires_at,
        )
    except Exception:
        bot.log.exception("Failed to create GTOW device pairing")
        await update.message.reply_text("配對服務設定尚未完成，請聯絡管理員。")
        return
    await update.message.reply_text(
        "🔗 Chrome Extension 配對碼\n\n"
        f"`{code}`\n\n"
        f"請在 {PAIR_TTL_MINUTES} 分鐘內貼到 Extension popup。"
        "配對碼只能使用一次。首次同步 GTOW 授權後會自動開啟每日匯入、訓練同步與週報，可用 /schedule off 停用。",
        parse_mode="Markdown",
    )


async def devices_command(bot, update, context):
    """List active Chrome Extension pairings."""
    from .markup import escape_markdown

    from src.gtow.token_sync import short_device_id

    if not await _private_account(bot, update):
        return
    rows = await bot.db.list_gtow_sync_devices(update.effective_user.id)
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


async def revoke_command(bot, update, context):
    """Revoke one Chrome Extension device by its displayed UUID prefix."""
    if not await _private_account(bot, update):
        return
    prefix = "".join(context.args).strip().lower()
    if not re.fullmatch(r"[0-9a-f]{8,32}", prefix):
        await update.message.reply_text(
            "請使用 `/revoke 裝置ID`。裝置 ID 可從 /devices 查看。",
            parse_mode="Markdown",
        )
        return
    row = await bot.db.revoke_gtow_sync_device(update.effective_user.id, prefix)
    if not row:
        await update.message.reply_text(
            "找不到唯一對應的有效裝置，請重新查看 /devices。"
        )
        return
    await update.message.reply_text(f"已撤銷裝置：{row['name']}")


async def settoken_command(
    bot, update, context
):
    """Handle /settoken <token> — validate and store user's GTO Wizard token."""
    if not await _private_account(bot, update, "Token 綁定僅限私訊 Bot 使用，請勿在群組貼上 token。"):
        return
    label = bot._user_label(update)
    user_id = update.effective_user.id
    bot.log.info(f"[{label}] /settoken")

    if getattr(bot, "request_scoped", False):
        args = context.args or []
        if args:
            try:
                await update.message.delete()
            except Exception:
                bot.log.warning("Could not delete private /settoken message")
        if len(args) != 1:
            await update.message.reply_text(
                "請私訊輸入 /settoken 加上本人的 GTOW refresh token，或使用 /pair 配對。"
            )
            return
        from src.gtow.worker_binding import bind_refresh

        status = await bind_refresh(bot.db.pool, user_id, args[0], bot.services.exchange_gtow)
        await update.message.reply_text({
            "saved": _BOUND,
            "unchanged": "這組 refresh token 已綁定，目前授權仍有效。",
            "active": "目前授權仍有效，尚未切換。請等授權到期後再試。",
            "FORCED_LOGOUT": "GTOW 已強制登出，請重新登入後再試。",
            "rejected": "無法綁定，請確認 refresh token 有效，或使用 /pair 同步。",
        }[status])
        return

    token = " ".join(context.args or [])
    if not token.startswith("eyJ"):
        await update.message.reply_text(
            "格式錯誤。請使用書籤工具複製指令，或手動輸入：\n"
            "`/settoken eyJhbG...`",
            parse_mode="Markdown",
        )
        return

    # Validate: try refreshing the token
    from src.gtow.signing import generate_keypair_jwk
    from src.gtow.token import _jwt_exp, exchange_access

    try:
        expired = _jwt_exp(token) < time.time()
    except Exception as e:
        bot.log.warning(f"[{label}] /settoken JWT decode failed: {type(e).__name__}")
        await update.message.reply_text("Token 格式無效。")
        return

    if expired:
        await update.message.reply_text("Token 已過期，請重新登入 GTO Wizard 後再試。")
        return

    signing_keypair = generate_keypair_jwk()
    access, code = await asyncio.to_thread(exchange_access, token, signing_keypair)
    if not access:
        message = "Token 無法刷新，請確認你已登入 GTO Wizard 且 token 有效。"
        if code == "FORCED_LOGOUT":
            message = (
                "GTO Wizard 回報「同時登入裝置過多」，你的 token 已被強制登出。\n\n"
                "請在 GTO Wizard 網站重新登入，取得新的 token 後再試一次。"
            )
        await update.message.reply_text(message)
        return

    await bot.db.save_user_gto_token(
        user_id, token, access_token=access, signing_keypair=signing_keypair,
    )

    bot.log.info(f"[{label}] GTO token bound successfully")
    await update.message.reply_text(_BOUND)


async def logout_command(bot, update, context):
    """Handle /logout — remove user's GTO Wizard token."""
    label = bot._user_label(update)
    user_id = update.effective_user.id
    bot.log.info(f"[{label}] /logout")

    if bot.db:
        await bot.db.logout_gtow_user(user_id)

    if not getattr(bot, "request_scoped", False):
        from src.gtow.credentials import invalidate_synced_credentials
        from src.gtow.token import invalidate_user_token

        invalidate_user_token(user_id)
        invalidate_synced_credentials(user_id)

    await update.message.reply_text(
        "已解除 GTO Wizard token，並撤銷所有 Extension 同步裝置。"
    )
