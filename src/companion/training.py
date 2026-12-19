"""Personal training and on-demand drills for paired browsers."""
import asyncio
from datetime import datetime
from weakref import WeakValueDictionary

from src.companion.errors import InputError
from src.gtow import api
from src.training import daily_plan as plan, daily_session, daily_store, queue_solver
from src.training.daily_links import daily_link
from src.training.drill_service import GTOWDrillClient
from src.training.review_hand_drill import (
    build_review_training_url, parse_shared_hand_id, preview, shared_hand_options,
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


def _worker_detail(hand_id):
    response = api._get_with_retry(
        f"{api.API_BASE}/v4/hand-history/hands/{hand_id}/", {}, 30)
    if response.status_code in (204, 403, 404, 500):
        return None
    return response.json()


async def worker_drill(uid, path, body, request):
    """Use a private per-user provider, without threads or credential lookups."""
    if not api.has_scoped_transport() or api.current_identity()[2] != uid:
        raise ValueError("Mismatched solver identity")
    path = path.removeprefix("/")
    if path not in ("drills/template", "drills/preview", "drills/create"):
        raise InputError("無效訓練操作")
    client = GTOWDrillClient(uid, "", scoped_request=request)
    return await _drill(client, "/" + path, body)


async def _drill(client, path, body):
    uid = client.user_id
    if path == "/drills/template":
        node = body.get("node")
        if not isinstance(node, str) or node not in plan.PREFLOP | plan.POSTFLOP:
            raise InputError("找不到練習主題")
        url, scope = await daily_session.provider_call(daily_link, node, 1, user_id=uid)
        label = f"{plan.NAMES[node]} · {scope}"
    else:
        raw = body.get("hand")
        hand_id = parse_shared_hand_id(raw) if isinstance(raw, str) else None
        if not hand_id:
            raise InputError("請使用 GTOW shared-hand 連結或 UUID")
        # Always re-fetch as this user. The owner's archived hands are off limits.
        loader = (_worker_detail if client.scoped_request is not None else
                  queue_solver._user_detail_loader(uid, client.refresh_token))
        detail = await daily_session.provider_call(loader, hand_id)
        if path == "/drills/preview":
            return preview(hand_id, detail)
        hand, options = shared_hand_options(hand_id, detail)
        selected = body.get("id")
        if not isinstance(selected, str) or selected not in options:
            raise InputError("請重新選擇這手牌的決策點")
        option = options[selected]
        url = await api.run_with_user_token(uid, client.refresh_token, build_review_training_url,
                                            hand, option)
        if not url:
            raise InputError("這條行動線目前無法建立精確練習")
        url, label = apply_trainer_defaults(url), option["label"]
    await daily_session.provider_call(client.ensure_drill, url, label, preserve_name=True)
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
        return await _today(pool, uid, client, change, daily_store)


async def _today(pool, uid, client, change, store):
    if change:
        days = await store.load_days(pool, uid)
        number, slot, old, _ = change
        if (not days or days[-1]["number"] != number or days[-1]["completed_at"]
                or days[-1]["slots"][slot]["node"] != old):
            raise InputError("課表已更新，請重新載入")
    days, notice = await daily_session.today(pool, uid, client, change, store=store)
    return _progress(days, notice)


async def worker_training(uid, path, body, practice, rest, *, owner=None):
    from src.training import daily_rest

    if not api.has_scoped_transport() or api.current_identity()[2] != uid:
        raise ValueError("Mismatched solver identity")
    path = path.removeprefix("/")
    if path not in ("training/start", "training/change"):
        raise InputError("無效訓練操作")
    change = _change(body) if path == "training/change" else None

    async def scoped_rest(method, endpoint, payload):
        if endpoint == "/rpc/daily_review_losses":
            if owner is not None and uid != int(owner):
                return []
            payload = {**payload, "p_owner": owner}
        return await rest(method, endpoint, payload)

    client = GTOWDrillClient(uid, "", scoped_request=practice)
    return await _today(scoped_rest, uid, client, change, daily_rest)
