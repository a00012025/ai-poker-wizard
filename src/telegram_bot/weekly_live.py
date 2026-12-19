"""Owner-only live detail cards opened from the immutable weekly message."""
import json
from html import escape

from .markup import inline_keyboard
from src.gtow.api import run_with_user_token
from src.hands.position_constants import POSITION_ORDERS
from src.solver.icm_modes import _parse_stacks
from src.training.live_weekly import live_drills, load_live_decision


async def show_live_line(bot, update, context):
    query = update.callback_query
    pool = bot.db.pool
    try:
        _, week, rank, page = query.data.split(":")
        rank, page = int(rank), int(page)
        if min(rank, page) < 0:
            raise ValueError
        data = await pool.fetchval("SELECT data_json FROM scorecards WHERE week=$1", week)
        if isinstance(data, str):
            data = json.loads(data)
        topic = data["live_topics"][rank]
        lines = topic["lines"]
        line = lines[page]
    except (KeyError, IndexError, TypeError, ValueError):
        return await query.answer("找不到這條行動線，請重新開啟 /plan。")
    await query.answer("正在核對 GTOW 練習節點…")
    sources = line["sources"]
    dec = await load_live_decision(pool, sources[0])
    links = []
    if dec:
        user = update.effective_user.id
        try:
            token = await bot._get_user_refresh_token(user)
            if token:
                links = await run_with_user_token(user, token, live_drills, dec)
        except Exception:
            bot.log.warning("Weekly live drill unavailable for %s", sources[0]["hand_id"], exc_info=True)

    text = [f"<b>{escape(topic['label'])}</b> · {page + 1}/{len(lines)}",
            escape(line["label"]), f"{len(sources)} 次 · 損失 {line['total_ev_loss_bb']:.2f} bb"]
    if line.get("approx"):
        text.append("多人底池近似為單挑，練習沿用評分時的行動線。")
    if not links:
        text.append("無法確認對應的 GTOW 節點，僅復盤。")
    elif sources[0]["street"] != "preflop":
        text.append("Trainer 固定行動線，牌面會變動。")
    buttons = []
    for i, link in enumerate(links):
        if link["stacks"]:
            label = f"ICM 配置 {i + 1}" if link["gametype"].startswith("MTTGeneral_ICM") else "chipEV 非對稱"
            stacks = _parse_stacks(link["stacks"].split("-"))
            seats = POSITION_ORDERS[len(stacks)]
            text.append(f"{label}（近似，bb）\n" + " · ".join(
                f"{pos} {bb:g}" for pos, bb in zip(seats, stacks, strict=True)))
        else:
            label = f"🎯 chipEV · {int(float(link['depth']))} bb"
        text.append(f"解庫翻前 {escape(link['actions'])}")
        buttons.append([{"text": label, "url": link["url"]}])
    for i, source in enumerate(sources, 1):
        buttons.append([{"text": f"🃏 原手 {i} · {source['ev_loss_bb']:.2f} bb",
                         "callback_data": f"qraw:{source['hand_id']}"}])
    nav = [{"text": label, "callback_data": f"wlive:{week}:{rank}:{index}"}
           for label, index in (("← 上一條", page - 1), ("下一條 →", page + 1))
           if 0 <= index < len(lines)]
    if nav:
        buttons.append(nav)
    await context.bot.send_message(update.effective_chat.id, "\n".join(text), parse_mode="HTML",
                                   reply_markup=inline_keyboard(buttons), disable_web_page_preview=True)
