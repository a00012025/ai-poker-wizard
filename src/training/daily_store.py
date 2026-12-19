"""Persist immutable training history and resume unfinished pairs across rest days."""
from itertools import groupby

from src.training.daily_plan import TARGET


async def load_days(pool, user_id) -> list[dict]:
    rows = await pool.fetch(
        """
        SELECT number, assigned_on, node, drill_id, started_at, hands, score, finished_at, carried_hands,
               CASE WHEN number = latest THEN url END AS url,
               CASE WHEN number = latest THEN scope END AS scope
        FROM daily_training
        CROSS JOIN (SELECT max(number) AS latest FROM daily_training WHERE user_id = $1) AS last_day
        WHERE user_id = $1 ORDER BY number, slot
        """, user_id,
    )
    return group_days(rows)


def group_days(rows):
    days = []
    for number, group in groupby(rows, key=lambda row: row["number"]):
        slots = [dict(row) for row in group]
        assigned_on = max(slot.pop("assigned_on") for slot in slots)
        finished = [slot["finished_at"] for slot in slots]
        for slot in slots:
            del slot["number"]
        days.append({
            "number": number,
            "assigned_on": assigned_on,
            "completed_at": max(finished) if all(finished) else None,
            "slots": slots,
        })
    return days


async def create_day(pool, user_id, number, nodes: list[str]) -> None:
    """Require a completed pair assigned before today in Taipei."""
    await pool.execute("SELECT create_training_day($1,$2,$3)", user_id, number, nodes)


async def bind_slot(pool, user_id, number, slot, drill_id, url, scope, node, *, previous_start=None) -> None:
    await pool.execute("SELECT bind_training_slot($1,$2,$3,$4,$5,$6,$7,$8)",
                       user_id, number, slot, drill_id, url, scope, node, previous_start)


async def replace_slot(pool, user_id, number, slot, old_node, new_node) -> bool:
    return await pool.fetchval("SELECT replace_training_slot($1,$2,$3,$4,$5)",
                               user_id, number, slot, old_node, new_node)


async def record_slot(pool, user_id, number, slot, hands, score, started_at) -> None:
    await pool.execute("SELECT record_training_attempt($1,$2,$3,$4,$5,$6,$7)",
                       user_id, number, slot, started_at, hands, score, TARGET)
