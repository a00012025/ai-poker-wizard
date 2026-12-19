"""Telegram training sessions, GTOW library and static Worker menu copy."""
from __future__ import annotations
from contextlib import nullcontext
from .delivery import _alongside_reply
from src.gtow.api import provider_call
from datetime import datetime, timedelta

from .markup import inline_keyboard
from .markup import BadRequest

from src.training import daily_plan as plan, daily_session as session, daily_store as store
from src.training.drill_service import GTOWDrillClient


def _button(text, data):
    return dict(text=text, callback_data="daily:" + data)


def _heading(number):
    rows = plan.schedule(number, [])
    label = " · 弱項複習" if plan.is_review(number) else ""
    return f"第 {plan.cycle_number(number)} 輪 · Day {number - min(rows) + 1}/{len(rows)}{label}"


def card(days):
    day = days[-1]
    number = day["number"]
    target = plan.TARGET
    history = plan.results(days[:-1]) if plan.is_review(number) else {}
    done = sum(min(s["hands"], target) for s in day["slots"])
    lines = [f"🎯 {_heading(number)}　{done}/{target * 2} 手"]
    buttons = []
    for i, slot in enumerate(day["slots"]):
        node, n = slot["node"], slot["hands"]
        label = plan.NAMES[node]
        mark = "✅" if n >= target else "AB"[i]
        score = f" · GTO Score {slot['score']:.1%}" if n else ""
        lines.extend(["", f"{mark}  {label}   {n}/{target}{score}",
                      slot["scope"] or "尚未取得練習連結"])
        if node in history and history[node][-1][0]:
            date, last = history[node][-1]
            due = date + timedelta(days=plan.interval(last))
            lines.append(f"上次 {date:%m/%d} · {last:.1%} · 建議複習 {due:%m/%d}")
        if slot.get("carried_hands"):
            lines.append(f"含舊設定 {slot['carried_hands']} 手，還需 {max(0, target - n)} 手")
        if n >= target:
            continue
        row = []
        if slot["url"]:
            row.append(dict(text=f"{'繼續' if n else '開始'} {label}", url=slot["url"]))
        if not n:
            row.append(_button(f"換題 {'AB'[i]}", f"pick:{number}:{i}:{node}"))
        buttons.append(row)
    if day["completed_at"]:
        lines.append("\n今日完成。台北時間明天再開 /today。")
    else:
        lines.append("\n從按鈕開新場，練完按更新。休息後可接續。")
    buttons.append([_button("更新進度", "today"), _button("課表、計畫與統計", "map")])
    return "\n".join(lines), buttons


def training_plan():
    lower, bands = 0, []
    for upper, gap in plan.REVIEW_BANDS:
        span = f"{lower:.0%}–<{upper:.0%}" if upper <= 1 else f"≥{lower:.0%}"
        bands.append(f"{span}　{gap} 天")
        lower = upper
    intervals = "\n".join(bands)
    text = (
        "🗓 訓練計畫 · 每日翻前、翻後各 50 手\n\n"
        "每輪 21 個主課日，翻前 7 個 spot 各練等碼 ChipEV、非對稱 ChipEV 和非對稱 ICM。"
        "非對稱題混抽多種分布，ICM 採千人賽泡沫期。\n\n"
        "翻後 10 題各練兩次。翻牌第二次聚焦 30–50bb，轉牌更換碼深和決策，最後加一次綜合翻牌。\n\n"
        "每 7 個訓練日插入一次複習，跨輪接續，每輪共 24 或 25 天。休息不消耗課表，複習間隔按日曆日計算。\n\n"
        "上次達標 GTO Score → 建議間隔\n"
        f"{intervals}\n\n"
        "翻前、翻後分開選題，優先選至少隔兩天且逾期最久的項目，再比較分數退步、最近和歷史成績。"
        "同分時參考近 90 天線上 ChipEV 同類實戰損失（至少 50 次決策）。建議日不保證當天排入。")
    return text, [[_button("返回課表", "map"), _button("歷輪統計", "stats")]]


def preview():
    from src.training.daily_links import is_custom, preflop_link
    items = session.library()
    current = len(session.library(1))
    custom = sum(is_custom(node) for node, _ in items)
    presets = "\n".join(f"{plan.NAMES[key]} · {preflop_link(key)[1]}"
                        for key in ("rfi", "short_rfi", "bvb_preflop"))
    text = (f"本輪預建 {current} 組，每組 {plan.TARGET} 手。\n"
            f"完整題庫共 {len(items)} 組，含 {len(items)-custom} 組預設、{custom} 組轉牌 Custom Spot。\n"
            "翻前 7 種情境 × 3 種設定，每輪完整走一遍。非對稱題混合多種籌碼分布。等碼範例\n"
            f"{presets}\n"
            "翻牌混合位置和碼深，轉牌三條行動線每輪更換情境。\n"
            "相同設定沿用原題，變更的設定另建新題，保留舊紀錄。重建後請重新開啟 /today。")
    return text, [[_button(f"本輪題庫 {current} 組", "cycle")],
                  [_button(f"確認重建整套 {len(items)} 組", "build")],
                  [_button("返回課表", "map")]]


async def _view(bot, uid, data):
    pool = bot.db.pool
    token = await bot._get_user_refresh_token(uid)
    if not token:
        return "請先用 /pair 綁定 GTOW 帳號，再開 /today。", []
    client = GTOWDrillClient(uid, token)
    if data in ("build", "cycle"):
        cycle = None
        if data == "cycle":
            days = await store.load_days(pool, uid)
            cycle = plan.cycle_number(plan.current_number(days, datetime.now(plan.TPE)))
        created, reused, failed = await provider_call(session.provision, client, uid, cycle)
        text = f"新增 {created} 組，沿用 {reused} 組，失敗 {len(failed)} 組。\n請按「今日訓練」同步先前進度，改用新卡片開場。"
        if failed:
            text += "\n可重試建立，已建立的會沿用。\n" + "、".join(failed)
        return text, [[_button("今日訓練", "today"), _button("查看整套", "preview")]]
    change = None
    if data.startswith("set:"):
        _, number, idx, old, new = data.split(":")
        if idx not in ("0", "1") or new not in (plan.PREFLOP, plan.POSTFLOP)[int(idx)]:
            return "無效題目，請重新開啟 /today。", []
        change = int(number), int(idx), old, new
    days, notice = await session.today(pool, uid, client, change)
    text, buttons = card(days)
    return (text + "\n" + notice if notice else text), buttons


async def show(bot, update, context):
    query = update.callback_query
    uid = update.effective_user.id
    if update.effective_chat.id != uid:
        if query:
            await bot._answer_callback_safely(query, "僅限本人私訊使用。", show_alert=True)
        else:
            await update.message.reply_text("僅限本人私訊使用。")
        return
    view = query.data.removeprefix("daily:") if query else "today"
    if query:
        ack = bot._answer_callback_safely(query, "建立中，請稍候…" if view in ("build", "cycle") else None)
    async with _alongside_reply(ack) if query else nullcontext():
        try:
            text, rows = await _view(bot, uid, view)
        except Exception as exc:
            bot.log.warning("Daily training unavailable (%s)", type(exc).__name__)
            text, rows = "暫時無法讀取訓練資料，請稍後重試。", [[_button("重試", view)]]
        markup = inline_keyboard(rows)
        if not query:
            await update.message.reply_text(text, reply_markup=markup)
            return
        try:
            await query.edit_message_text(text, reply_markup=markup)
        except BadRequest as exc:
            if "Message is not modified" not in str(exc):
                raise
