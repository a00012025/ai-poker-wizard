"""PostgREST adapter for paired daily training in the Python Worker."""
from datetime import date, datetime

from src.training.daily_plan import TARGET
from src.training.daily_store import group_days
from src.training.trainer_url import SHORT_MAX


async def load_days(rest, uid):
    rows = await rest("POST", "/rpc/daily_training_history", {"p_user": uid})
    for row in rows:
        row["assigned_on"] = date.fromisoformat(row["assigned_on"])
        for key in ("finished_at", "started_at"):
            if row[key]:
                row[key] = datetime.fromisoformat(row[key])
    return group_days(rows)


async def create_day(rest, uid, number, nodes):
    await rest("POST", "/rpc/create_training_day", {
        "p_user": uid, "p_number": number, "p_nodes": nodes,
    })


async def replace_slot(rest, uid, number, slot, old, new):
    return await rest("POST", "/rpc/replace_training_slot", {
        "p_user": uid, "p_number": number, "p_slot": slot, "p_old": old, "p_new": new,
    })


async def bind_slot(rest, uid, number, slot, drill_id, url, scope, node, *, previous_start=None):
    await rest("POST", "/rpc/bind_training_slot", {
        "p_user": uid, "p_number": number, "p_slot": slot, "p_drill": drill_id,
        "p_url": url, "p_scope": scope, "p_node": node,
        "p_started": previous_start.isoformat() if previous_start else None,
    })


async def record_slot(rest, uid, number, slot, hands, score, started_at):
    await rest("POST", "/rpc/record_training_attempt", {
        "p_user": uid, "p_number": number, "p_slot": slot, "p_hands": hands,
        "p_score": score, "p_started": started_at.isoformat(), "p_target": TARGET,
    })


async def review_losses(rest, uid):
    rows = await rest("POST", "/rpc/daily_review_losses", {"p_user": uid, "p_short": SHORT_MAX})
    return {r["node"]: (float(r["per100"]), r["n"]) for r in rows}
