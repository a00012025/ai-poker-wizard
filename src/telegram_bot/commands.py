"""Telegram onboarding, session control and usage reports."""
from telegram import Update
from telegram.ext import ContextTypes


TRAINING_HELP = "本輪課表、訓練計畫與歷輪統計"

BINDING_GUIDE = (
    "請先綁定 GTO Wizard 帳號才能使用。\n\n"
    "推薦：安裝 Chrome Extension 自動同步。\n"
    "1. 下載最新版：github.com/a00012025/ai-poker-wizard/releases\n"
    "2. 回到 Telegram 輸入 /pair 取得五分鐘配對碼\n"
    "3. 在 Extension popup 輸入配對碼並登入 GTOW\n\n"
    "手動備援：登入 app.gtowizard.com → F12 Console → "
    "copy(localStorage.getItem('user_refresh')) → /settoken <貼上>"
)


async def start_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /start command"""
    await bot._touch_user(update)
    bot.log.info(f"[{bot._user_label(update)}] /start")
    welcome_msg = (
        "🃏 歡迎使用 AI Poker Wizard！\n\n"
        "GTO 撲克教練，可以幫你分析手牌、比對 GTO 策略。\n\n"
        f"⚡ {BINDING_GUIDE}\n\n"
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


async def help_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /help command"""
    bot.log.info(f"[{bot._user_label(update)}] /help")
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

    if bot._is_owner(update):
        help_msg += f"\n\n/today - 今日兩組與進度同步\n/training - {TRAINING_HELP}"
    await update.message.reply_text(help_msg, parse_mode="Markdown")


async def clear_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /clear command — reset the chat session."""
    chat_id = update.effective_chat.id
    bot.log.info(f"[{bot._user_label(update)}] /clear")
    bot.session_manager.clear_session(chat_id)
    await update.message.reply_text("🔄 對話紀錄已清除，開始新的對話！")


async def report_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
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
        bot.log.error(f"Failed to generate report: {e}", exc_info=True)
        await update.message.reply_text(f"❌ 報告產生失敗：{e}")
