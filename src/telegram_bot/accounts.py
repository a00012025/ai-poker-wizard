"""Private Telegram credential binding and logout."""

from src.gtow.worker_binding import bind_refresh


_BOUND = "GTO Wizard 帳號綁定成功！預設開啟每日匯入、訓練同步與週報，先前停用者維持停用。用 /schedule off 關閉。"


async def settoken_command(bot, update, context):
    """Bind the sender's GTOW refresh token in their scoped Worker transaction."""
    if update.effective_chat.type != "private":
        await update.message.reply_text("Token 綁定僅限私訊 Bot 使用，請勿在群組貼上 token。")
        return
    if not bot.db:
        await update.message.reply_text("帳號服務目前不可用，請稍後再試。")
        return
    label = bot._user_label(update)
    user_id = update.effective_user.id
    bot.log.info(f"[{label}] /settoken")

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

    status = await bind_refresh(bot.db.pool, user_id, args[0], bot.services.exchange_gtow)
    await update.message.reply_text({
        "saved": _BOUND,
        "unchanged": "這組 refresh token 已綁定，目前授權仍有效。",
        "active": "目前授權仍有效，尚未切換。請等授權到期後再試。",
        "FORCED_LOGOUT": "GTOW 已強制登出，請重新登入後再試。",
        "rejected": "無法綁定，請確認 refresh token 有效，或使用 /pair 同步。",
    }[status])


async def logout_command(bot, update, context):
    """Handle /logout — remove user's GTO Wizard token."""
    label = bot._user_label(update)
    user_id = update.effective_user.id
    bot.log.info(f"[{label}] /logout")

    if bot.db:
        await bot.db.logout_gtow_user(user_id)

    await update.message.reply_text(
        "已解除 GTO Wizard token，並撤銷所有 Extension 同步裝置。"
    )
