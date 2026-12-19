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


@pytest.mark.integration
def test_session_menus_fetch_only_the_owners_index_at_admission(fresh_postgres):
    async def scenario(conn):
        await migrate(conn)
        db = SQL(conn)
        for uid in (7, 8):
            pool = Pool(db, "fixture", uid)
            await pool.execute("INSERT INTO users(user_id) VALUES($1)", uid)
            await pool.execute("""INSERT INTO live_sessions(chat_id,session_key,result_json)
                                  VALUES($1,'a',$2)""", uid, '{"totals":{"hands":' + str(uid) + '}}')

        class Replies(Service):
            async def tg(self, method, body):
                assert not conn.is_in_transaction()
                assert db.open.await_count == 1
                return await super().tg(method, body)

        for i, command in enumerate(("/lives", "/live_sessions", "/sessions", "/online_sessions"), 10):
            service = Replies()
            update = event(command, 7, i)
            pool = Pool(db, "fixture", 7)
            with patch.object(db, "open", wraps=db.open):
                await run(pool, env, service, update)
                await run(pool, env, service, update)
            assert len(service.calls) == 1
            body = service.calls[0][1]
            if command.startswith("/live"):
                assert "7 手" in body["text"] and "8 手" not in body["text"]
                assert body["reply_markup"]["inline_keyboard"][0][0]["callback_data"] == "lvs:1"
            else:
                assert "線上" in body["text"]

    fresh_postgres(scenario)
