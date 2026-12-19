"""Administrative refresh of derived Telegram messages from persisted, private reports."""
import json

from src.member_scope import validate_user_id


# Only these fixed database identifiers can appear in the maintenance queries.
_REPORTS = {
    "live": ("live_sessions", "result_json", "chat_id", 10),
    "plan": ("scorecards", "data_json", "week", 100),
}


async def backfill_menus(conn, kind, render, *, apply=False) -> dict[str, int]:
    """Rebuild in bounded batches. Never replace changes made since each read."""
    table, payload, scope, limit = _REPORTS[kind]
    counts = dict(scanned=0, current=0, pending=0, updated=0, invalid=0, conflict=0)
    last_id = 0
    while rows := await conn.fetch(
        f"""SELECT id, user_id, {scope}, {payload} AS payload, xmin::text AS version
            FROM {table} WHERE id > $1 ORDER BY id LIMIT $2""", last_id, limit,
    ):
        last_id = rows[-1]["id"]
        counts["scanned"] += len(rows)
        changes = []
        for row in rows:
            try:
                validate_user_id(row["user_id"])
                data = json.loads(row["payload"])
                if not isinstance(data, dict):
                    raise ValueError("Expected a report object")
                menu = render(data, row)
            except (ValueError, TypeError, KeyError, AttributeError, IndexError, OverflowError):
                counts["invalid"] += 1
                continue
            if data.get("telegram_menu") == menu:
                counts["current"] += 1
            elif not apply:
                counts["pending"] += 1
            else:
                changes.append(dict(id=row["id"], user_id=row["user_id"], scope=str(row[scope]),
                                    version=row["version"], menu=menu))
        if changes:
            updated = await conn.fetchval(f"""
                WITH saved AS (
                    UPDATE {table} AS s
                    SET {payload} = jsonb_set(s.{payload}, '{{telegram_menu}}', c.menu)
                    FROM jsonb_to_recordset($1::jsonb) AS c(
                        id bigint, user_id bigint, scope text, version text, menu jsonb)
                    WHERE s.id=c.id AND s.user_id=c.user_id AND s.{scope}::text=c.scope
                      AND s.xmin::text=c.version
                    RETURNING 1
                )
                SELECT count(*) FROM saved
            """, json.dumps(changes, ensure_ascii=False))
            counts["updated"] += updated
            counts["conflict"] += len(changes) - updated
    return counts
