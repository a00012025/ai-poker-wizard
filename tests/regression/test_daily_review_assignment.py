"""Exercise an actual review assignment when the ledger is unavailable."""
from pathlib import Path
from types import SimpleNamespace

import pytest

from src.training.daily_session import today


@pytest.mark.integration
def test_ledger_unavailable_still_assigns_review_and_warns(postgres, monkeypatch):
    async def unavailable(pool, uid):
        raise ConnectionError

    monkeypatch.setattr("src.training.daily_ev.review_losses", unavailable)

    async def exercise(conn):
        tx = conn.transaction()
        await tx.start()
        try:
            await conn.execute("CREATE TABLE users (user_id bigint PRIMARY KEY); INSERT INTO users VALUES (7)")
            for path in sorted(Path("supabase/migrations").glob("*_daily_training*.sql")):
                await conn.execute(path.read_text())
            await conn.execute("""
                INSERT INTO daily_training(user_id, number, slot, node, hands, score, assigned_on, finished_at)
                SELECT 7, n, slot, node, 50, 0.7, current_date - (8 - n), now() - (8 - n) * interval '1 day'
                FROM generate_series(1, 6) AS n
                CROSS JOIN (VALUES (0, 'bb'), (1, 'bvb')) t(slot, node)
            """)

            client = SimpleNamespace(list_drills=lambda: [],
                                     ensure_drill=lambda *a, **kw: SimpleNamespace(drill_id="fake"))
            days, notice = await today(conn, 7, client)
            assert "實戰" in notice
            assert [s["node"] for s in days[-1]["slots"]] == ["bb", "bvb"]
            assert all(s["url"] for s in days[-1]["slots"])
        finally:
            await tx.rollback()

    postgres(exercise)
