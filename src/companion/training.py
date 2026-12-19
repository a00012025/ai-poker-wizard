"""Personal training and on-demand drills for paired browsers."""
import asyncio
from datetime import datetime
from weakref import WeakValueDictionary

from src.companion.errors import InputError
from src.gtow.api import run_with_user_token
from src.gtow.reconstruct import reconstruct_analyze_hand
from src.training import daily_plan as plan, daily_session, daily_store, queue_solver
from src.training.daily_links import daily_link
from src.training.drill_service import GTOWDrillClient
from src.training.review_hand_drill import (
    build_review_training_url, hand_row_from_analyze_detail, parse_shared_hand_id,
    review_drill_spots,
)
from src.training.trainer_url import apply_trainer_defaults

_locks = WeakValueDictionary()


def _slots(day):
    return [
        dict(node=s["node"], label=plan.NAMES[s["node"]], hands=s["hands"],
             score=float(s["score"]) if s["score"] is not None else None,
             url=s["url"], scope=s["scope"])
        for s in day["slots"]
    ]


def _progress(days, notice=""):
    number = plan.current_number(days, datetime.now(plan.TPE))
    completed = {d["number"] for d in days if d["completed_at"]}
    slots = _slots(days[-1]) if days and days[-1]["number"] == number else []
    return dict(
        number=number, target=plan.TARGET, slots=slots, notice=notice,
        history=[dict(number=d["number"], slots=_slots(d)) for d in days],
        templates=[dict(node=node, label=label, slot=i)
                   for i, topics in enumerate((plan.PREFLOP, plan.POSTFLOP))
                   for node, label in topics.items()],
        schedule=[dict(number=n, done=n in completed, review=plan.is_review(n),
                       labels=[plan.NAMES[k] for k in pair] if pair else [])
                  for n, pair in plan.schedule(number, days).items()],
    )


def _change(body):
    number, slot = body.get("number"), body.get("slot")
    old, node = body.get("old"), body.get("node")
    if type(number) is not int or number < 1 or type(slot) is not int or slot not in (0, 1):
        raise InputError("無效課表")
    topics = (plan.PREFLOP, plan.POSTFLOP)[slot]
    if (not isinstance(old, str) or not isinstance(node, str) or node not in topics
            or old == node or (old not in topics and not (slot == 1 and old == plan.MIXED))):
        raise InputError("請選擇同一街道的其他主題")
    return number, slot, old, node


async def _drill(client, path, body):
    uid = client.user_id
    if path == "/drills/template":
        node = body.get("node")
        if not isinstance(node, str) or node not in plan.PREFLOP | plan.POSTFLOP:
            raise InputError("找不到練習主題")
        url, scope = await asyncio.to_thread(daily_link, node, 1, user_id=uid)
        label = f"{plan.NAMES[node]} · {scope}"
    else:
        raw = body.get("hand")
        hand_id = parse_shared_hand_id(raw) if isinstance(raw, str) else None
        if not hand_id:
            raise InputError("請使用 GTOW shared-hand 連結或 UUID")
        # Always re-fetch as this user. The owner's archived hands are off limits.
        loader = queue_solver._user_detail_loader(uid, client.refresh_token)
        detail = await asyncio.to_thread(loader, hand_id)
        row = hand_row_from_analyze_detail(hand_id, detail)
        if not row:
            raise InputError("無法從你的 GTOW Analyze 讀取這手牌")
        hand = reconstruct_analyze_hand(row, detail)
        options = {o["callback_data"]: o for o in review_drill_spots(hand, hand_id)}
        if path == "/drills/preview":
            return {"options": [dict(id=k, label=o["label"]) for k, o in options.items()]}
        selected = body.get("id")
        if not isinstance(selected, str) or selected not in options:
            raise InputError("請重新選擇這手牌的決策點")
        option = options[selected]
        url = await run_with_user_token(uid, client.refresh_token, build_review_training_url,
                                        hand, option)
        if not url:
            raise InputError("這條行動線目前無法建立精確練習")
        url, label = apply_trainer_defaults(url), option["label"]
    await asyncio.to_thread(client.ensure_drill, url, label, preserve_name=True)
    return {"url": url, "label": label}


async def handle(pool, uid, path, body):
    if path == "/training":
        return _progress(await daily_store.load_days(pool, uid))
    if path not in ("/training/start", "/training/change", "/training/sync",
                    "/drills/template", "/drills/preview", "/drills/create"):
        raise InputError("無效訓練操作")
    change = _change(body) if path == "/training/change" else None
    async with _locks.setdefault(uid, asyncio.Lock()):
        token = await pool.fetchval("SELECT gto_refresh_token FROM users WHERE user_id=$1", uid)
        if not token:
            raise InputError("請先連結自己的 GTO Wizard 帳號")
        client = GTOWDrillClient(uid, token)
        if path.startswith("/drills/"):
            return await _drill(client, path, body)
        if path == "/training/sync":
            days = await daily_store.load_days(pool, uid)
            if days and not days[-1]["completed_at"]:
                synced = await daily_session.sync(pool, uid, days[-1], client)
                days = await daily_store.load_days(pool, uid)
                if not synced:
                    return _progress(days, "同步失敗，顯示上次進度。請確認 GTOW 登入後重試。")
            return _progress(days)
        if change:
            days = await daily_store.load_days(pool, uid)
            number, slot, old, _ = change
            if (not days or days[-1]["number"] != number or days[-1]["completed_at"]
                    or days[-1]["slots"][slot]["node"] != old):
                raise InputError("課表已更新，請重新載入")
        days, notice = await daily_session.today(pool, uid, client, change)
        return _progress(days, notice)
