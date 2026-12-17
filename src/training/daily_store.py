"""Persist immutable training history and resume unfinished pairs across rest days."""
from itertools import groupby

from src.training.daily_plan import TARGET, TPE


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
    days = []
    for number, group in groupby(rows, key=lambda row: row["number"]):
        slots = [dict(row) for row in group]
        assigned_on = max(slot.pop("assigned_on") for slot in slots)
        finished = [slot.pop("finished_at") for slot in slots]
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
    first, second = nodes
    await pool.execute(
        """
        INSERT INTO daily_training (user_id, number, slot, node)
        SELECT $1, $2, slot, node
        FROM (VALUES (0, $3::text), (1, $4::text)) AS pair(slot, node)
        WHERE $2::integer = 1 OR (
            SELECT count(finished_at) = 2
               AND max(assigned_on) < (now() AT TIME ZONE $5::text)::date
            FROM daily_training WHERE user_id = $1 AND number = $2 - 1
        )
        ON CONFLICT DO NOTHING
        """, user_id, number, first, second, TPE.key,
    )


async def bind_slot(pool, user_id, number, slot, drill_id, url, scope, node, *, previous_start=None) -> None:
    await pool.execute(
        """
        UPDATE daily_training
        SET drill_id = $4, url = $5, scope = $6, started_at = clock_timestamp(),
            carried_hands = hands, carried_points = hands * coalesce(score, 0)
        WHERE user_id = $1 AND number = $2 AND slot = $3
          AND started_at IS NOT DISTINCT FROM $8 AND node = $7 AND finished_at IS NULL
        """, user_id, number, slot, drill_id, url, scope, node, previous_start,
    )


async def replace_slot(pool, user_id, number, slot, old_node, new_node) -> bool:
    return bool(await pool.fetchval(
        """
        UPDATE daily_training
        SET node = $5, drill_id = NULL, url = NULL, scope = NULL, started_at = NULL
        WHERE user_id = $1 AND number = $2 AND slot = $3
          AND node = $4 AND hands = 0
        RETURNING true
        """, user_id, number, slot, old_node, new_node,
    ))


async def record_slot(pool, user_id, number, slot, hands, score, started_at) -> None:
    """Ignore stale GTOW responses, including ones from a replaced assignment."""
    await pool.execute(
        """
        UPDATE daily_training
        SET hands = carried_hands + $4::integer,
            score = (carried_points + $4::integer * $5::double precision) / (carried_hands + $4::integer),
            finished_at = CASE WHEN carried_hands + $4::integer >= $7 THEN now() END
        WHERE user_id = $1 AND number = $2 AND slot = $3
          AND started_at = $6 AND finished_at IS NULL AND hands < carried_hands + $4::integer
        """, user_id, number, slot, hands, score, started_at, TARGET,
    )
