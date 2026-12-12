from __future__ import annotations

import asyncio
import re

from telegram import InlineKeyboardButton, InlineKeyboardMarkup, Update
from telegram.ext import ContextTypes

from .queue_views import _gtow_drill_lifetime_html


def _build_review_training_url(hand: dict, option: dict):
    """Review preflop drills use the same solver-backed ranges as Queue."""
    if option.get("street") == "preflop":
        from src.training.queue_sources import depths_for_scope
        from src.training.queue_solver import queue_drill_url_for_decisions
        decision = {**option, "_hand": hand, "hero_hand": hand.get("hero_hand")}
        return queue_drill_url_for_decisions(
            [decision], depths_for_scope(option.get("depth_scope") or "all"),
            hand_loader=lambda _decision, **_kwargs: hand)
    from src.training.review_hand_drill import build_review_drill_url
    return build_review_drill_url(hand, option)


async def handle_review_drill_button(
    bot, update: Update, context: ContextTypes.DEFAULT_TYPE
):
    """Pick one decision from a reviewed hand and ensure its GTOW Drill."""
    query = update.callback_query
    if not bot._is_owner(update):
        await bot._answer_callback_safely(query, "僅限 owner。", show_alert=True)
        return
    if not (bot.db and bot.db.pool):
        await bot._answer_callback_safely(query, "資料庫未連線。", show_alert=True)
        return

    data = query.data or ""
    hand_id = data[4:] if data.startswith("hdm:") else data.split(":", 2)[1]
    from src.training.review_hand_drill import parse_shared_hand_id

    if not (re.fullmatch(r"[A-Za-z0-9_]+", hand_id)
            or parse_shared_hand_id(hand_id) == hand_id):
        await bot._answer_callback_safely(query, "無效的手牌代碼。", show_alert=True)
        return
    chat_id = update.effective_chat.id
    await bot._answer_callback_safely(
        query, "正在載入決策點…" if data.startswith("hdm:") else "正在建立 Drill…"
    )

    try:
        if parse_shared_hand_id(hand_id) == hand_id:
            hand = await bot._load_review_drill_hand(
                hand_id, update.effective_user.id
            )
        else:
            hand = await bot.db.find_hand(chat_id, hand_id)
    except Exception:
        bot.log.exception("Review Drill hand load failed for %s", hand_id)
        await context.bot.send_message(chat_id, "載入這手的 Analyzer 資料失敗，請稍後重試。")
        return
    if not hand or hand.get("hand_id") != hand_id:
        await context.bot.send_message(chat_id, "你的 GTOW Analyze 手牌紀錄中找不到這手牌的明細。")
        return

    from src.training.review_hand_drill import review_drill_spots

    options = review_drill_spots(hand, hand_id)
    if data.startswith("hdm:"):
        await _send_review_drill_menu(bot, lambda text, **kw: context.bot.send_message(chat_id, text, **kw),
            hand_id, options,
        )
        return

    option = next((item for item in options if item["callback_data"] == data), None)
    if option is None:
        await context.bot.send_message(chat_id, "找不到這個決策點，請重新開啟 Drill 清單。")
        return
    user_id = update.effective_user.id
    refresh_token = await bot._get_user_refresh_token(user_id)
    if not refresh_token:
        await context.bot.send_message(chat_id, "請先使用 /settoken 綁定 GTO Wizard 帳號。")
        return

    try:
        from src.training.drill_service import (
            GTOWDrillClient,
            settings_from_trainer_url,
            settings_hash,
        )
        from src.training.trainer_url import apply_trainer_defaults

        def build_url():
            bot._setup_user_token(user_id, refresh_token)
            try:
                return _build_review_training_url(hand, option)
            finally:
                bot._clear_user_token()

        url = await asyncio.to_thread(build_url)
        if not url:
            await context.bot.send_message(
                chat_id,
                "這條 action line 目前無法建立精確的 GTOW Drill，請選其他 spot。",
            )
            return
        url = apply_trainer_defaults(url)
        fingerprint = settings_hash(settings_from_trainer_url(url))
        client = GTOWDrillClient(user_id, refresh_token)
        async with bot.db.pool.acquire() as conn:
            async with conn.transaction():
                await conn.fetchval(
                    "SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",
                    fingerprint,
                )
                binding = await asyncio.to_thread(
                    client.ensure_drill, url, option["drill_name"]
                )
        try:
            lifetime = await asyncio.to_thread(
                client.drill_totals, binding.drill_id
            )
            lifetime_html = _gtow_drill_lifetime_html(binding, lifetime)
        except Exception:
            bot.log.warning(
                "Review Drill lifetime stats unavailable for %s",
                binding.drill_id, exc_info=True,
            )
            from html import escape

            link_state = "剛建立" if binding.created else "已連結既有"
            lifetime_html = (
                f"• {link_state}：{escape(binding.name)}\n"
                "• 歷史成績暫時無法讀取\n"
            )
        from html import escape

        await context.bot.send_message(
            chat_id,
            f"🎯 <b>{escape(option['label'])}</b>\n\n"
            f"<b>GTOW Drill</b>\n{lifetime_html}",
            parse_mode="HTML",
            disable_web_page_preview=True,
            reply_markup=InlineKeyboardMarkup([
                [InlineKeyboardButton("▶ 開始練習", url=url)],
                [InlineKeyboardButton(
                    "🔄 更新成績", callback_data=option["callback_data"]
                )],
            ]),
        )
    except Exception:
        bot.log.exception("Review hand Drill creation failed for %s %s", hand_id, data)
        await context.bot.send_message(
            chat_id, "建立 GTOW Drill 失敗，請稍後重試。"
        )


async def _load_review_drill_hand(bot, hand_id: str, user_id: int) -> dict | None:
    """Rebuild an Analyze hand, including hands not yet in the ledger."""
    row = await bot.db.pool.fetchrow(
        "SELECT h.gtow_hand_id, h.position, h.hero_hand, h.total_players, "
        "h.preflop_depth_bb, h.raw_path, "
        "(SELECT d.gametype FROM ledger_decisions d "
        " WHERE d.gtow_hand_id=h.gtow_hand_id AND d.source='online' "
        " AND d.street='preflop' AND d.gametype LIKE 'MTTGeneral_ICM%' "
        " ORDER BY d.decision_idx LIMIT 1) AS icm_gametype "
        "FROM ledger_hands h "
        "WHERE h.gtow_hand_id=$1 AND h.source='online'",
        hand_id,
    )
    from src.ledger.session_review import _load_detail

    detail = (await asyncio.to_thread(_load_detail, row["raw_path"])
              if row else None)
    if detail is None:
        refresh_token = await bot._get_user_refresh_token(user_id)
        if not refresh_token:
            return None
        from src.training.queue_solver import _user_detail_loader

        detail = await asyncio.to_thread(
            _user_detail_loader(user_id, refresh_token), hand_id
        )
    if not detail:
        return None
    if not row:
        from src.training.review_hand_drill import hand_row_from_analyze_detail

        row = hand_row_from_analyze_detail(hand_id, detail)
        if not row:
            return None
    from src.gtow.reconstruct import reconstruct_analyze_hand

    row_data = dict(row)
    hand = reconstruct_analyze_hand(row_data, detail)
    if row_data.get("icm_gametype"):
        hand["gametype"] = row_data["icm_gametype"]
    return hand


async def _send_review_drill_menu(bot, send, hand_id: str, options: list[dict]):
    if not options:
        await send("這手沒有可建立精確 Drill 的決策點。")
        return
    await send(
        f"🎯 {hand_id}｜選擇要練的 spot",
        reply_markup=bot._rows_to_markup([
            [{"text": option["label"], "callback_data": option["callback_data"]}]
            for option in options
        ]),
    )


async def drills_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Choose a batch of saved GTOW drills."""
    if not bot._is_owner(update):
        return
    await update.message.reply_text(
        "🎯 批次建立 drills\nRFI：EP／MP／LP／SB × ≤25bb／30~50bb／≥60bb。"
        "\nBB Defend：vs EP／MP／LP／SB × 相同深度。"
        "每個 drill 涵蓋該組所有位置 × 深度的 solver 範圍聯集，保留可繼續範圍與邊界手牌。",
        reply_markup=InlineKeyboardMarkup([
            [InlineKeyboardButton("建立 RFI drills", callback_data="drills:rfi")],
            [InlineKeyboardButton("建立 BB Defend drills", callback_data="drills:bb_defend")],
        ]),
    )


async def handle_drills_button(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Provision a retryable, owner-scoped batch with serialized writes."""
    query = update.callback_query
    if not bot._is_owner(update):
        await bot._answer_callback_safely(query, "僅限 owner。", show_alert=True)
        return
    batch = {
        "drills:rfi": ("RFI", "RFI"),
        "drills:bb_defend": ("BB Defend", "BB Defend"),
    }.get(query.data)
    if batch is None:
        await bot._answer_callback_safely(query, "不支援的 drill 類型。", show_alert=True)
        return
    label, tag = batch
    if not (bot.db and bot.db.pool):
        await bot._answer_callback_safely(query, "資料庫未連線。", show_alert=True)
        return
    await bot._answer_callback_safely(query, f"正在建立 {label} drills…")
    chat_id = update.effective_chat.id
    user_id = update.effective_user.id
    try:
        refresh_token = await bot._get_user_refresh_token(user_id)
        if not refresh_token:
            await context.bot.send_message(chat_id, "請先使用 /settoken 綁定 GTO Wizard 帳號。")
            return
        if query.data == "drills:rfi":
            from src.training.rfi_drills import provision_rfi_drills
        else:
            from src.training.bb_defend_drills import provision_bb_defend_drills
        from src.gtow.api import get_next_actions, get_spot_solution
        from src.training.drill_service import GTOWDrillClient
        client = GTOWDrillClient(user_id, refresh_token)

        def provision():
            bot._setup_user_token(user_id, refresh_token)
            try:
                ensure = lambda url, name: client.ensure_drill(url, name, tags=(tag,))
                if query.data == "drills:rfi":
                    return provision_rfi_drills(
                        solution_loader=get_spot_solution,
                        ensure_drill=ensure,
                    )
                return provision_bb_defend_drills(
                    solution_loader=get_spot_solution,
                    next_actions_loader=get_next_actions,
                    ensure_drill=ensure,
                )
            finally:
                bot._clear_user_token()

        async with bot.db.pool.acquire() as conn:
            async with conn.transaction():
                acquired = await conn.fetchval(
                    "SELECT pg_try_advisory_xact_lock(hashtextextended($1, 0))",
                    f"batch-drills:{user_id}",
                )
                if not acquired:
                    await context.bot.send_message(chat_id, f"{label} drills 正在建立中，完成後會通知你。")
                    return
                await context.bot.send_message(chat_id, "正在取得各位置與深度的 solver 範圍並建立 drills，可能需要幾分鐘。")
                result = await asyncio.to_thread(provision)
        text = (f"🎯 {label} drills：新建 {result.created}，沿用 {result.reused}，"
                f"失敗 {result.failed}。")
        if result.failed:
            failed_names = [item.name for item in result.items if item.error]
            text += "\n未完成：" + "、".join(failed_names)
            text += "\n可再次建立；已完成的 drills 會沿用。"
        await context.bot.send_message(
            chat_id, text,
            reply_markup=InlineKeyboardMarkup([
                [InlineKeyboardButton("開啟 GTOW Drills", url="https://app.gtowizard.com/practice/drills")],
                [InlineKeyboardButton("重新建立／補齊", callback_data=query.data)],
            ]),
        )
    except Exception:
        bot.log.exception("%s drill batch failed for user %s", label, user_id)
        await context.bot.send_message(
            chat_id, f"建立 {label} drills 失敗。請使用 /drills 重試，已建立的 drills 會沿用。"
        )


async def drill_command(bot, update: Update, context: ContextTypes.DEFAULT_TYPE):
    """/drill <GTOW shared-hand URL or UUID> — choose a decision to train."""
    if not bot._is_owner(update):
        return
    if not (bot.db and bot.db.pool):
        await update.message.reply_text("資料庫未連線。")
        return
    from src.training.review_hand_drill import parse_shared_hand_id, review_drill_spots

    raw = (update.message.text or "").strip()
    value = raw.split(maxsplit=1)[1].strip() if raw.startswith("/drill ") else raw
    hand_id = parse_shared_hand_id(value)
    if not hand_id:
        await update.message.reply_text(
            "請傳 /drill 加 GTOW shared-hand 連結或 hand ID。"
        )
        return
    try:
        hand = await bot._load_review_drill_hand(
            hand_id, update.effective_user.id
        )
    except Exception:
        bot.log.exception("GTOW shared hand load failed for %s", hand_id)
        await update.message.reply_text("載入這手的 Analyzer 資料失敗，請稍後重試。")
        return
    if not hand:
        await update.message.reply_text(
            "你的 GTOW Analyze 手牌紀錄中找不到這手牌的明細。"
        )
        return
    await _send_review_drill_menu(bot, update.message.reply_text, hand_id, review_drill_spots(hand, hand_id)
    )
