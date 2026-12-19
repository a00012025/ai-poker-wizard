"""Bind only assigned drills, and sync their own sessions since assignment."""
import asyncio
import logging
from datetime import datetime

from src.gtow import api
from src.training import daily_plan as plan, daily_store
from src.training.daily_links import daily_link, preflop_link, variant_count
from src.training.drill_service import settings_from_trainer_url

log = logging.getLogger(__name__)


async def provider_call(fn, *args, **kwargs):
    if api.has_scoped_transport():
        return fn(*args, **kwargs)
    return await asyncio.to_thread(fn, *args, **kwargs)


async def sync(pool, uid, day, client, *, store=daily_store):
    pending = {s["drill_id"]: s["started_at"] for s in day["slots"]
               if s["started_at"] and s["hands"] < plan.TARGET}
    if not pending:
        return True
    try:
        stats = await provider_call(client.attempts_by_drill, pending)
    except Exception as exc:
        log.warning("Daily session sync failed (%s)", type(exc).__name__)
        return False
    for i, slot in enumerate(day["slots"]):
        result = stats.get(slot["drill_id"])
        if result and result.total_hands > slot["hands"] - slot["carried_hands"]:
            slot["hands"] = slot["carried_hands"] + result.total_hands
            await store.record_slot(pool, uid, day["number"], i, result.total_hands,
                                    result.gto_score, slot["started_at"])
    return True


def _prepare(client, uid, node, visit, inventory):
    url, scope = daily_link(node, visit, user_id=uid)
    binding = client.ensure_drill(url, f"{plan.NAMES[node]} · {scope}",
                                  preserve_name=True, inventory=inventory)
    return binding, url, scope


async def today(pool, uid, client, change=None, *, store=daily_store):
    days = await store.load_days(pool, uid)
    if days and not days[-1]["completed_at"]:
        current = days[-1]
        if not await sync(pool, uid, current, client, store=store):
            return days, "同步失敗，顯示上次進度。請確認 GTOW 登入後重試。"
        if all(slot["hands"] >= plan.TARGET for slot in current["slots"]):
            # Read persisted completion and final scores before selecting a retest.
            days = await store.load_days(pool, uid)
    number = plan.current_number(days, datetime.now(plan.TPE))
    notices = []
    if not days or number > days[-1]["number"]:
        losses = {}
        if plan.is_review(number):
            if store is daily_store:
                from src.training.daily_ev import review_losses
            else:
                review_losses = store.review_losses
            try:
                losses = await review_losses(pool, uid)
            except Exception as exc:
                log.warning("Daily review ledger unavailable (%s)", type(exc).__name__)
                notices.append("實戰資料暫時無法讀取，本次依練習紀錄安排複習。")
        nodes = plan.pair_for(number, days, losses=losses)
        await store.create_day(pool, uid, number, list(nodes))
        days = await store.load_days(pool, uid)
    if days[-1]["completed_at"]:
        return days, ""
    if change:
        day, slot, old, new = change
        if day != number or not await store.replace_slot(pool, uid, day, slot, old, new):
            notices.append("課表已更新或已有練習紀錄，保留原題。")
        days = await store.load_days(pool, uid)
    inventory = None
    for i, slot in enumerate(days[-1]["slots"]):
        node = slot["node"]
        if slot["drill_id"]:
            if node not in plan.PREFLOP or slot["hands"] >= plan.TARGET:
                continue
            current_url, _ = preflop_link(node)
            if settings_from_trainer_url(slot["url"]) == settings_from_trainer_url(current_url):
                continue
        try:
            if inventory is None:
                inventory = await provider_call(client.list_drills)
            binding, url, scope = await provider_call(
                _prepare, client, uid, node, plan.visit_for(number, node, days), inventory)
        except Exception as exc:
            log.warning("Daily drill unavailable (%s, %s)", node, type(exc).__name__)
            notices.append("部分題目無法建立，請確認 GTOW 登入後更新，或更換題目。")
            continue
        await store.bind_slot(pool, uid, number, i, binding.drill_id, url, scope, node,
                              previous_start=slot["started_at"])
    return await store.load_days(pool, uid), "\n".join(dict.fromkeys(notices))


def library(cycle=None):
    items = []
    for node in plan.NAMES:
        count = variant_count(node)
        if cycle is not None and count > 2:
            first = 2 * (cycle - 1) % count + 1
            items.extend(((node, first), (node, first + 1)))
        else:
            items.extend((node, visit) for visit in range(1, count + 1))
    return items


def provision(client, uid, cycle=None):
    inventory = client.list_drills()
    created = reused = 0
    failures = []
    for node, visit in library(cycle):
        try:
            binding, _, _ = _prepare(client, uid, node, visit, inventory)
        except Exception as exc:
            log.warning("Daily batch failed (%s, %s)", node, type(exc).__name__)
            failures.append(f"{plan.NAMES[node]} #{visit}")
            continue
        if binding.created:
            created += 1
        else:
            reused += 1
    return created, reused, failures
