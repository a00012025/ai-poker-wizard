# src/main.py
"""Telegram entry point for OpenAI parsing and coaching."""
import logging
import os
from pathlib import Path

from src.database import Database
from src.telegram_bot.commands import TRAINING_HELP

logger = logging.getLogger("poker_bot")

db = Database()


async def _run_script(*script_args) -> tuple[int, str]:
    """Run a repo script as a subprocess from the repo root; return (rc, tail)."""
    from src.ledger.ingest_runner import _run_script as _run
    env = dict(os.environ)
    env.pop("POKER_BOT_PROCESS", None)  # child is owner-run tooling, not a request
    return await _run(env, *script_args)


async def _daily_ledger_ingest_job(context):
    """Daily 05:00 Taipei: enqueue an ingest request for the owner.

    Daily and on-demand triggers use the same atomic DB claim.
    """
    from src.ledger.service import resolve_owner_chat_id
    from src.ledger.ingest_runner import enqueue_request
    try:
        owner = await resolve_owner_chat_id(db.pool) if db.pool else None
        if not owner:
            raise RuntimeError("no owner chat id (OWNER_CHAT_ID unset / multiple active users)")
        request_id = await enqueue_request(db.pool, owner)
        logger.info(f"Daily ingest enqueued for owner {owner} (reused_open_request={request_id is None})")
    except Exception as e:
        logger.error(f"Daily ledger ingest job failed: {e}")
        admin = os.getenv("ADMIN_CHAT_ID")
        if admin:
            try:
                await context.bot.send_message(int(admin), f"⚠️ 每日手牌攝取排程失敗\n{e}")
            except Exception as notify_err:
                logger.error(f"Daily ingest failure notify failed: {notify_err}")
        raise


async def _weekly_scorecard_job(context):
    """Sunday 21:00 Taipei: build training-plan scorecard + push to owner."""
    import json
    from src.ledger.service import resolve_owner_chat_id
    try:
        rc, _ = await _run_script("scripts/scorecard.py", "--weekly")
        if rc != 0:
            raise RuntimeError(f"Scorecard failed (exit {rc})")
        if not db.pool:
            raise RuntimeError("Scorecard: no DB pool")
        owner = await resolve_owner_chat_id(db.pool)
        if not owner:
            raise RuntimeError("Scorecard: no owner chat id")
        async with db.pool.acquire() as conn:
            row = await conn.fetchrow(
                "SELECT week, data_json FROM scorecards ORDER BY created_at DESC LIMIT 1")
        data = json.loads(row["data_json"]) if isinstance(row["data_json"], str) else row["data_json"]
        from src.ledger.scorecard_render import weekly_tg_payload
        from telegram import InlineKeyboardButton, InlineKeyboardMarkup
        payload = weekly_tg_payload(row["week"], data)
        markup = None
        if payload["buttons"]:
            # rows may carry url (drills / 復盤) OR callback_data (✔ 完成 / ➕ 加練)
            markup = InlineKeyboardMarkup(
                [[InlineKeyboardButton(b["text"], url=b.get("url"),
                                       callback_data=b.get("callback_data")) for b in r]
                 for r in payload["buttons"]])
        await context.bot.send_message(
            owner, payload["html"], parse_mode="HTML",
            disable_web_page_preview=True, reply_markup=markup)
        path = Path(__file__).resolve().parent.parent / "data/scorecards" / f"{row['week']}.html"
        if path.exists():
            with open(path, "rb") as fh:
                await context.bot.send_document(owner, document=fh,
                                                filename=f"training-plan-{row['week']}.html")
        async with db.pool.acquire() as conn:
            await conn.execute("UPDATE scorecards SET pushed_at=NOW() WHERE week=$1", row["week"])
    except Exception as e:
        logger.error(f"Weekly scorecard job failed: {e}")
        raise


async def _sync_training_job(context):
    from src.training import daily_session, daily_store
    from src.training.drill_service import GTOWDrillClient

    uid = int(os.getenv("ADMIN_CHAT_ID") or 0)
    if not uid:
        raise RuntimeError("Training sync: no admin")
    days = await daily_store.load_days(db.pool, uid)
    if days and not days[-1]["completed_at"]:
        token = await db.get_user_gto_token(uid)
        if not token or not await daily_session.sync(
                db.pool, uid, days[-1], GTOWDrillClient(uid, token)):
            raise RuntimeError("Training sync unavailable")


def _handlers():
    return {
        "daily_ledger_ingest": _daily_ledger_ingest_job,
        "weekly_scorecard": _weekly_scorecard_job,
        "daily_training_sync": _sync_training_job,
    }


async def process_event(application, payload: dict):
    """Consume an authenticated delivery. A duplicate daily trigger still wakes pending work."""
    from src.ledger.ingest_runner import process_next
    from src.scheduled_jobs import dispatch

    kind = payload.get("kind")
    if kind == "cron":
        job = payload.get("job")
        await dispatch(application, db.pool, _handlers(), job, payload.get("scheduled_at"))
        if job != "daily_ledger_ingest":
            return
    elif kind != "ingest":
        raise ValueError("Unknown event kind")
    while await process_next(db.pool, application.bot, db, application=application):
        pass


async def register_commands(application):
    """Publish the public and owner menus explicitly during setup."""
    from telegram import BotCommand, BotCommandScopeChat
    base = [
        BotCommand("help", "使用說明"),
        BotCommand("clear", "清除對話上下文"),
        BotCommand("pair", "配對 Chrome Extension"),
        BotCommand("devices", "查看同步裝置"),
        BotCommand("revoke", "撤銷同步裝置"),
        BotCommand("settoken", "手動設定 GTOW token（備援）"),
        BotCommand("logout", "解除 GTOW 綁定"),
    ]
    await application.bot.set_my_commands(base)
    owner = os.getenv("ADMIN_CHAT_ID")
    if owner:
        await application.bot.set_my_commands(
            base + [
                BotCommand("live", "導入現場手牌（批次評分入帳）"),
                BotCommand("lives", "最近線下 sessions／重傳復盤"),
                BotCommand("sessions", "最近線上 sessions／重傳復盤"),
                BotCommand("today", "每日兩組與進度同步"),
                BotCommand("training", TRAINING_HELP),
                BotCommand("queue", "練習佇列"),
                BotCommand("plan", "本週訓練計畫"),
                BotCommand("review", "這場復盤（最近一個 session）"),
                BotCommand("drill", "從 GTOW 手牌連結建立 Drill"),
                BotCommand("drills", "批次建立訓練 drills"),
                BotCommand("ingest", "手動攝取 GTOW Analyze"),
                BotCommand("report", "使用量報告"),
            ],
            scope=BotCommandScopeChat(chat_id=int(owner)))
    logger.info("Bot command menu registered")
