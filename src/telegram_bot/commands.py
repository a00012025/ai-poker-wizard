"""Telegram account guidance and admin usage reports."""
import json
from pathlib import Path


ONBOARDING = json.loads(Path(__file__).with_name("onboarding.json").read_text(encoding="utf8"))
TRAINING_HELP = ONBOARDING["training"]
BINDING_GUIDE = ONBOARDING["guide"]
SYNC_PROMPT = "請重新開啟 GTO Wizard 並同步 Chrome Extension，尚未配對請私訊 /pair。"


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
            f"思考 {_fmt_tokens(m['thinking_tokens_today'])}"
        )
        try:
            text += "\n\n" + _mcp_report(await bot.db.get_analytics_metrics(mcp=True))
        except Exception:
            bot.log.warning("MCP usage report unavailable")
            text += "\n\nMCP 統計暫時無法取得"
        await update.message.reply_text(text, parse_mode="Markdown")
    except Exception as e:
        bot.log.error(f"Failed to generate report: {e}", exc_info=True)
        await update.message.reply_text(f"❌ 報告產生失敗：{e}")


def _mcp_report(m):
    lines = [
        "*MCP 工具使用*（台北時間，依帳號去重）",
        f"今日 {m['users_today']} 人 / {m['calls_today']} 次",
        f"近 7 天 {m['users_week']} 人 / {m['calls_week']} 次，失敗 {m['errors_week']} 次",
        f"累計 {m['users_total']} 人 / {m['calls_total']} 次",
    ]
    for key, label in (("tools", "熱門工具"), ("topics", "查詢主題（可複選）")):
        rows = m[key]
        if isinstance(rows, str):
            rows = json.loads(rows)
        if rows:
            lines.append(f"*近 7 天{label}*")
            for row in rows:
                name = row["name"].replace("`", "")[:80]
                errors = f"，失敗 {row['errors']} 次" if row["errors"] else ""
                lines.append(f"`{name}` {row['users']} 人 / {row['calls']} 次{errors}")
    return "\n".join(lines)
