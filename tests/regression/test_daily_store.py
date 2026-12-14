"""Daily progress invariants against disposable local PostgreSQL."""
from pathlib import Path

import pytest

from src.training.daily_store import bind_slot, create_day, load_days, record_slot, replace_slot

MIGRATION = Path(__file__).resolve().parents[2] / "supabase/migrations/20261213154851_daily_training.sql"


@pytest.mark.integration
def test_day_freezes_each_slot_and_unlocks_next_day_only_after_both(postgres):
    async def exercise(conn):
        tx = conn.transaction()
        await tx.start()
        try:
            await scenario(conn)
        finally:
            await tx.rollback()

    async def scenario(conn):
        await conn.execute("CREATE TABLE users (user_id bigint PRIMARY KEY)")
        await conn.execute("INSERT INTO users VALUES (1), (2)")
        await conn.execute(MIGRATION.read_text())
        await conn.execute(MIGRATION.with_name("20261214052927_daily_training_carry.sql").read_text())
        await create_day(conn, 1, 1, ["rfi", "ip_blinds"])
        await create_day(conn, 1, 1, ["bb", "turn_xx"])
        assert await load_days(conn, 2) == []
        await bind_slot(conn, 1, 1, 0, "first", "url-a", "EP", "rfi")
        await bind_slot(conn, 1, 1, 0, "duplicate", "url-b", "LP", "rfi")
        a = (await load_days(conn, 1))[0]["slots"][0]["started_at"]
        await record_slot(conn, 1, 1, 0, 49, 0.8, a)
        await record_slot(conn, 1, 1, 0, 32, 0.7, a)
        await record_slot(conn, 1, 1, 1, 50, 0.9, None)
        day, = await load_days(conn, 1)
        first, second = day["slots"]
        assert first["node"] == "rfi" and first["drill_id"] == "first"
        assert first["started_at"].tzinfo and first["url"] == "url-a"
        assert (first["hands"], first["score"]) == (49, 0.8)
        assert second["node"] == "ip_blinds" and second["hands"] == 0

        await bind_slot(conn, 1, 1, 1, "second", "url-b", "BTN", "ip_blinds")
        b = (await load_days(conn, 1))[0]["slots"][1]["started_at"]
        assert not await replace_slot(conn, 1, 1, 0, "rfi", "bb")
        await record_slot(conn, 1, 1, 1, 55, 0.5, b)
        await create_day(conn, 1, 2, ["bb", "turn_xx"])
        day, = await load_days(conn, 1)
        assert day["completed_at"] is None
        await record_slot(conn, 1, 1, 0, 50, 0.6, a)
        await record_slot(conn, 1, 1, 1, 110, 0.95, b)
        await create_day(conn, 1, 2, ["bb", "turn_xx"])
        day, = await load_days(conn, 1)
        assert day["completed_at"].tzinfo
        assert day["slots"][1]["hands"] == 55

        await conn.execute("UPDATE daily_training SET finished_at = now() - interval '1 day'")
        await create_day(conn, 1, 3, ["bb", "turn_xx"])
        await create_day(conn, 1, 2, ["bb", "turn_xx"])
        history = await load_days(conn, 1)
        assert [d["number"] for d in history] == [1, 2]
        previous = history[0]["slots"][0]
        assert previous["url"] is None and previous["hands"] == 50
        await bind_slot(conn, 1, 2, 0, "old", "url-b", "BB", "bb")
        old = (await load_days(conn, 1))[1]["slots"][0]["started_at"]
        assert await replace_slot(conn, 1, 2, 0, "bb", "open")
        assert not await replace_slot(conn, 1, 2, 0, "bb", "rfi")
        await bind_slot(conn, 1, 2, 0, "stale", "url-b", "BB", "bb")
        await bind_slot(conn, 1, 2, 0, "new", "url-c", "MP", "open")
        await record_slot(conn, 1, 2, 0, 50, 0.9, old)
        changed = (await load_days(conn, 1))[1]["slots"][0]
        assert changed["drill_id"] == "new" and changed["hands"] == 0

    postgres(exercise)
