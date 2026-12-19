"""Private Telegram training card, cycle overview and GTOW library."""
import asyncio
from datetime import datetime

from telegram import InlineKeyboardButton as Button, InlineKeyboardMarkup as Markup
from telegram.error import BadRequest

from src.training import daily_plan as plan, daily_session as session, daily_store as store
from src.training.drill_service import GTOWDrillClient


def _button(text, data):
    return Button(text, callback_data="daily:" + data)


def _heading(number):
    index = (number - 1) % plan.LENGTH
    return f"第 {plan.cycle_number(number)} 輪 · Day {index + 1}/{plan.LENGTH}"


def card(days):
    day = days[-1]
    number = day["number"]
    target = plan.TARGET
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
        if slot.get("carried_hands"):
            lines.append(f"含舊設定 {slot['carried_hands']} 手，還需 {max(0, target - n)} 手")
        if n >= target:
            continue
        row = []
        if slot["url"]:
            row.append(Button(f"{'繼續' if n else '開始'} {label}", url=slot["url"]))
        if not n:
            row.append(_button(f"換題 {'AB'[i]}", f"pick:{number}:{i}:{node}"))
        buttons.append(row)
    if day["completed_at"]:
        lines.append("\n今日完成。台北時間明天再開 /today。")
    else:
        lines.append("\n從按鈕開新場，練完按更新。休息後可接續。")
    buttons.append([_button("更新進度", "today"), _button("課表與訓練地圖", "map")])
    return "\n".join(lines), buttons


def overview(days):
    number = plan.current_number(days, datetime.now(plan.TPE))
    start = number - (number - 1) % plan.LENGTH
    cycle = {day["number"]: day for day in days if day["number"] >= start}
    stats = plan.scores(days)
    covered = sum(stats.get(key, (0, 0))[0] >= plan.TARGET for key in plan.PREFLOP)
    lines = [f"📅 {_heading(number)} · 每組 {plan.TARGET} 手",
             "翻前每輪練 7 種情境，按課表練滿 3 輪涵蓋 21 組。",
             f"歷輪累計滿 {plan.TARGET} 手的翻前主題　{covered}/{len(plan.PREFLOP)}"]
    for n in range(start, start + plan.LENGTH):
        day = cycle.get(n)
        if day:
            pair = [s["node"] for s in day["slots"]]
        elif n == start + plan.LENGTH - 1 and n > number:
            lines.append(f"{plan.LENGTH}　翻前、翻後各重測本輪平均分最低的主題")
            continue
        else:
            pair = plan.pair_for(n, days)
        mark = "✅" if day and day["completed_at"] else "▶" if n == number else "·"
        labels = [plan.NAMES[key] for key in pair]
        lines.append(f"{mark} {n-start+1:02}　{' ／ '.join(labels)}")
    lines.append("\n訓練地圖 · 歷輪已同步手數與 GTO Score")
    for key, name in plan.NAMES.items():
        hands, score = stats.get(key, (0, 0))
        lines.append(f"{name}　{hands} 手 · {score:.1%}" if hands else f"{name}　—")
    return "\n".join(lines), [[_button("今日訓練", "today"), _button("重建整套", "preview")]]


def preview():
    from src.training.daily_links import is_custom, preflop_link
    items = session.library()
    custom = sum(is_custom(node) for node, _ in items)
    presets = "\n".join(f"{plan.NAMES[key]} · {preflop_link(key)[1]}"
                        for key in ("rfi", "short_rfi", "bvb_preflop"))
    text = (f"共 {len(plan.NAMES)} 個主題，每組 {plan.TARGET} 手。\n"
            f"完整題庫共 {len(items)} 組，含 {len(items)-custom} 組預設、{custom} 組轉牌 Custom Spot。\n"
            "翻前 7 種情境 × 3 種設定，每輪輪替。非對稱題混合多種籌碼分布。等碼範例\n"
            f"{presets}\n"
            "翻牌混合位置和碼深，轉牌三條行動線每輪更換情境。\n"
            "相同設定沿用原題，變更的設定另建新題，保留舊紀錄。重建後請重新開啟 /today。")
    return text, [[_button(f"全部主題＋本輪轉牌 {len(plan.NAMES)} 組", "cycle")],
                  [_button(f"確認重建整套 {len(items)} 組", "build")],
                  [_button("返回課表", "map")]]


def _picker(data):
    _, number, idx, old = data.split(":")
    options = (plan.PREFLOP, plan.POSTFLOP)[int(idx)]
    return "選擇替代主題，已有同步手數就會保留原題。", [
        [_button(name, f"set:{number}:{idx}:{old}:{node}")]
        for node, name in options.items() if node != old
    ] + [[_button("取消", "today")]]


async def _view(bot, uid, data):
    pool = bot.db.pool
    if data == "map":
        return overview(await store.load_days(pool, uid))
    if data == "preview":
        return preview()
    if data.startswith("pick:"):
        return _picker(data)
    token = await bot._get_user_refresh_token(uid)
    if not token:
        return "請先用 /pair 綁定 GTOW 帳號，再開 /today。", []
    client = GTOWDrillClient(uid, token)
    async with bot._user_lock(uid):
        if data in ("build", "cycle"):
            cycle = None
            if data == "cycle":
                days = await store.load_days(pool, uid)
                cycle = plan.cycle_number(plan.current_number(days, datetime.now(plan.TPE)))
            created, reused, failed = await asyncio.to_thread(session.provision, client, uid, cycle)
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


async def show(bot, update, context, *, view="today"):
    query = update.callback_query
    uid = update.effective_user.id
    if not bot._is_owner(update) or update.effective_chat.id != uid:
        if query:
            await bot._answer_callback_safely(query, "僅限本人私訊使用。", show_alert=True)
        else:
            await update.message.reply_text("僅限本人私訊使用。")
        return
    if query:
        view = query.data.removeprefix("daily:")
        await bot._answer_callback_safely(query, "建立中，請稍候…" if view in ("build", "cycle") else None)
    try:
        text, rows = await _view(bot, uid, view)
    except Exception as exc:
        bot.log.warning("Daily training unavailable (%s)", type(exc).__name__)
        text, rows = "暫時無法讀取訓練資料，請稍後重試。", [[_button("重試", view)]]
    markup = Markup(rows) if rows else None
    if not query:
        await update.message.reply_text(text, reply_markup=markup)
        return
    try:
        await query.edit_message_text(text, reply_markup=markup)
    except BadRequest as exc:
        if "Message is not modified" not in str(exc):
            raise
