"""Telegram onboarding, session control and usage reports."""
import json
from pathlib import Path

from .delivery import _alongside_reply


_COPY = json.loads(Path(__file__).with_name("onboarding.json").read_text(encoding="utf8"))
TRAINING_HELP = _COPY["training"]
BINDING_GUIDE = _COPY["guide"]


def sync_prompt(bot):
    if getattr(bot, "request_scoped", False):
        return "請重新開啟 GTO Wizard 並同步 Chrome Extension，尚未配對請私訊 /pair。"
    return "請先使用 /settoken 綁定你的 GTO Wizard 帳號。"


async def start_command(bot, update, context):
    """Handle /start command"""
    bot.log.info(f"[{bot._user_label(update)}] /start")
    welcome_msg = _COPY["start"].format(BINDING_GUIDE=BINDING_GUIDE)
    async with _alongside_reply(bot._touch_user(update)):
        await update.message.reply_text(welcome_msg)


async def help_command(bot, update, context):
    """Handle /help command"""
    bot.log.info(f"[{bot._user_label(update)}] /help")
    help_msg = _COPY["help"].format(TRAINING_HELP=TRAINING_HELP)
    await update.message.reply_text(help_msg, parse_mode="Markdown")


async def clear_command(bot, update, context):
    """Handle /clear command — reset the chat session."""
    chat_id = update.effective_chat.id
    bot.log.info(f"[{bot._user_label(update)}] /clear")
    bot.session_manager.clear_session(chat_id)
    await update.message.reply_text("🔄 對話紀錄已清除，開始新的對話！")


async def report_command(bot, update, context):
    """Handle /report — admin-only analytics report."""
    if not bot._is_owner(update):
        return
    bot.log.info(f"[{bot._user_label(update)}] /report")
    if not bot.db:
        await update.message.reply_text("Database not connected.")
        return
    try:
        m = await bot.db.get_analytics_metrics()
        from src.gtow.cache import entry_count as gto_cache_entry_count

        m["cache_total"] = 0 if getattr(bot, "request_scoped", False) else gto_cache_entry_count()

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
        bot.log.error(f"Failed to generate report: {e}", exc_info=True)
        await update.message.reply_text(f"❌ 報告產生失敗：{e}")


async def schedule_command(bot, update, context):
    """Manage scheduled imports, progress sync and personal weekly reports."""
    uid = update.effective_user.id
    if update.effective_chat.id != uid:
        return
    option = " ".join(context.args).lower()
    if option not in ("", "on", "off"):
        await update.message.reply_text("用 /schedule 查看狀態，/schedule on 開啟，/schedule off 關閉。")
        return
    enabled = await bot.db.schedule_preference(uid, None if not option else option == "on")
    state = "已開啟" if enabled else "已關閉"
    await update.message.reply_text(
        f"個人排程{state}（台北時間）\n"
        "每日 05:00 匯入 GTOW Analyze 歷史手牌，23:55 同步訓練進度。\n"
        "週日 21:00 傳送個人週報與練習計畫。\n\n"
        "首次同步授權後自動開啟，手動關閉後不會自動重啟。\n/schedule on 開啟全部排程\n/schedule off 關閉排程，保留已匯入資料\n"
        "需要本人有效的 GTOW 授權。尚未配對請用 /pair，授權過期請重新開啟 GTOW 同步。"
    )
