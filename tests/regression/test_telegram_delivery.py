"""Count Worker SQL calls on both sides of a Telegram reply."""

from unittest.mock import patch

import pytest

from src.worker_pool import Pool
from src.worker_telegram import run
from tests.regression.test_member_webhook import SQL, migrate
from tests.test_worker_telegram import Service, env, event


@pytest.mark.integration
def test_live_prompt_needs_one_connection_before_reply(fresh_postgres):
    async def scenario(conn):
        await migrate(conn)
        db = SQL(conn)

        class Replies(Service):
            async def tg(self, method, body):
                assert not conn.is_in_transaction()
                self.before_reply = db.open.await_count, db.query.await_count
                return await super().tg(method, body)

        service = Replies()
        with (patch.object(db, "open", wraps=db.open),
              patch.object(db, "query", wraps=db.query)):
            await run(Pool(db, "fixture", 7), env, service, event("/live", uid=7))
            assert len(service.calls) == 1
            assert await conn.fetchval("SELECT state FROM telegram_sessions WHERE chat_id=7")
            opens, queries = service.before_reply
            assert opens == 1 and queries <= 6
            assert db.open.await_count == 2 and db.query.await_count <= 11

    fresh_postgres(scenario)
