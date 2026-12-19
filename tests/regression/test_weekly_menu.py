"""Historical weekly plans remain readable while the maintenance task fills the cache."""
import asyncio
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.ledger import scorecard
from src.telegram_bot.queue import plan_command


@pytest.mark.integration
def test_plan_legacy_read_renders_buttons_without_writing():
    pool = AsyncMock()
    pool.fetchrow.return_value = dict(id=1, version="1", week="2026-W51", data_json=json.dumps(
        {"drill_queue": [{"id": 17, "kind": "review", "label": "Revised"}]}))
    bot = SimpleNamespace(db=SimpleNamespace(pool=pool), _rows_to_markup=lambda rows: rows)
    update = SimpleNamespace(message=SimpleNamespace(reply_text=AsyncMock()))
    asyncio.run(plan_command(bot, update, None))
    reply = update.message.reply_text.await_args
    assert "Revised" in reply.args[0]
    assert reply.kwargs["reply_markup"][0][0]["callback_data"] == "qsrc:17"
    pool.execute.assert_not_awaited()


@pytest.mark.integration
def test_legacy_plans_backfill_preserves_members_publications_and_existing_menus(postgres):
    async def scenario(conn):
        await conn.execute("""
            CREATE TEMP TABLE scorecards (
                id BIGSERIAL PRIMARY KEY, user_id BIGINT, week TEXT, data_json JSONB
            )
        """)
        published = {"telegram_menu": {"text": "Published", "parse_mode": "HTML",
                                       "disable_web_page_preview": True}}
        first = {"drill_queue": [{"id": 8, "kind": "review", "label": "Review A"}]}
        second = {"per100": 1.25, "telegram_menu": {"text": "Old"}}
        rows = [(42, "2026-W47", first), (55, "2026-W47", second),
                (42, "2026-W48", published), (42, "2026-W49", {"per100": "bad"}),
                (0, "2026-W50", first), (42, "2026-W51", []), (42, "2026-W54", first)]
        await conn.executemany(
            "INSERT INTO scorecards(user_id,week,data_json) VALUES($1,$2,$3)",
            [(uid, week, json.dumps(data)) for uid, week, data in rows],
        )

        async def saved():
            return [json.loads(r[0]) for r in await conn.fetch("SELECT data_json FROM scorecards ORDER BY id")]

        initial = await saved()
        assert await scorecard.backfill_plan_menus(conn) == dict(
            scanned=7, current=0, pending=3, updated=0, invalid=4, conflict=0)
        assert await saved() == initial
        stats = await scorecard.backfill_plan_menus(conn, apply=True)
        assert stats["updated"] == 3 and stats["pending"] == 0
        data = await saved()
        assert data[3:] == initial[3:]
        assert "2026-W48" in data[2]["telegram_menu"]["text"]
        assert data[0]["drill_queue"] == first["drill_queue"]
        menu = data[0]["telegram_menu"]
        assert "Review A" in menu["text"] and "chat_id" not in menu
        assert menu["reply_markup"]["inline_keyboard"][0][0]["callback_data"] == "qsrc:8"
        assert "1.25" in data[1]["telegram_menu"]["text"] and "Review A" not in data[1]["telegram_menu"]["text"]
        repeat = await scorecard.backfill_plan_menus(conn, apply=True)
        assert repeat["current"] == 3 and repeat["updated"] == 0
        assert await saved() == data
    postgres(scenario)


@pytest.mark.integration
def test_plan_maintenance_does_not_write_stale_menu_after_republication(postgres):
    async def scenario(conn):
        await conn.execute("""
            CREATE TEMP TABLE scorecards AS
            SELECT 1::bigint AS id, 42::bigint AS user_id, '2026-W51'::text AS week, '{}'::jsonb AS data_json
        """)

        class Republish:
            def __getattr__(self, name):
                return getattr(conn, name)

            async def fetch(self, *args):
                rows = await conn.fetch(*args)
                if rows:
                    await conn.execute("""UPDATE scorecards SET data_json='{"per100": 2}'""")
                return rows

        stats = await scorecard.backfill_plan_menus(Republish(), apply=True)
        assert stats["conflict"] == 1 and stats["updated"] == 0
        assert json.loads(await conn.fetchval("SELECT data_json FROM scorecards")) == {"per100": 2}
    postgres(scenario)
