"""A legacy plan is cached only if it still belongs to the same report."""
import json
from types import SimpleNamespace

import pytest

from src.telegram_bot.queue import plan_command
from src.worker_pool import Pool
from tests.regression.test_member_webhook import SQL, migrate


@pytest.mark.integration
def test_plan_backfill_does_not_overwrite_republished_week(fresh_postgres):
    async def scenario(conn):
        await migrate(conn)
        pool = Pool(SQL(conn), "fixture", 42)
        await pool.execute("INSERT INTO users (user_id) VALUES (42)")
        await pool.execute("INSERT INTO scorecards (week, data_json) VALUES ('2026-W51', '{}')")
        revised = {"drill_queue": [{"id": 17, "kind": "review", "label": "Revised"}]}
        replies = []

        async def reply(text, **kwargs):
            replies.append(dict(text=text, **kwargs))
            if len(replies) == 1:
                await pool.execute("UPDATE scorecards SET data_json=$1", json.dumps(revised))

        bot = SimpleNamespace(db=SimpleNamespace(pool=pool),
                              _rows_to_markup=lambda rows: {"inline_keyboard": rows})
        update = SimpleNamespace(message=SimpleNamespace(reply_text=reply))
        await plan_command(bot, update, None)
        assert json.loads(await pool.fetchval("SELECT data_json FROM scorecards")) == revised
        await plan_command(bot, update, None)
        cached = json.loads(await pool.fetchval("SELECT data_json FROM scorecards"))["telegram_menu"]
        assert cached == replies[1]
        assert "Revised" in cached["text"]
        assert cached["reply_markup"]["inline_keyboard"][0][0]["callback_data"] == "qsrc:17"
    fresh_postgres(scenario)
