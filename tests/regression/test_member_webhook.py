"""Replay the whole migration history and exercise Telegram with pooled PostgreSQL."""
import json
from pathlib import Path

import asyncpg
import pytest

from src.worker_pool import Pool
from src.worker_telegram import run
from tests.test_worker_telegram import Service, env, event


class SQL:
    """The Cloudflare service boundary, reusing one physical connection."""
    def __init__(self, conn):
        self.conn = conn

    async def open(self, key):
        return self

    async def close(self):
        assert await self.conn.fetchval("SELECT current_user = session_user")
        assert not await self.conn.fetchval("SELECT current_setting('apw.user_id',true)")

    async def query(self, sql, args):
        statement = await self.conn.prepare(sql)
        rows = await statement.fetch(*json.loads(args))
        return json.dumps(dict(status=statement.get_statusmsg(), rows=[list(r) for r in rows],
                               fields=[[a.name, a.type.oid] for a in statement.get_attributes()]),
                          default=str)


@pytest.mark.integration
def test_private_pool_and_admin_aggregate(fresh_postgres):
    async def scenario(conn):
        await conn.execute("""
            CREATE ROLE anon;
            CREATE ROLE authenticated;
            CREATE ROLE service_role;
            CREATE EXTENSION IF NOT EXISTS pgcrypto;
        """)
        for path in sorted((Path(__file__).parents[2] / "supabase/migrations").glob("*.sql")):
            await conn.execute(path.read_text())
        sql = SQL(conn)
        for uid in (42, 7):
            pool = Pool(sql, "fixture", uid)
            await pool.execute("INSERT INTO users(user_id) VALUES ($1)", uid)
            await pool.execute("INSERT INTO hand_histories(chat_id,hand_id,hand_data) VALUES ($1,'same','{}')", uid)
            assert await pool.fetchval("SELECT count(*) FROM hand_histories") == 1
            with pytest.raises(asyncpg.InsufficientPrivilegeError):
                await pool.fetchval("SELECT * FROM private.usage_report")
            service = Service()
            await run(pool, env, service, event("/report", uid, uid))
            if uid == 7:
                assert not service.calls
        service = Service()
        await run(Pool(sql, "fixture", 42), env, service, event("/report", 42, 99))
        assert "共 2 人" in service.calls[-1][1]["text"]
        member = Pool(sql, "fixture", 7)
        for number, command, expected in [(101, "/schedule", False), (102, "/schedule on", True),
                                          (103, "/schedule off", False)]:
            service = Service()
            await run(member, env, service, event(command, 7, number))
            assert service.calls and service.calls[-1][1]["chat_id"] == 7
            assert await member.fetchval("SELECT schedule_enabled FROM users") is expected
            assert not await conn.fetchval("SELECT schedule_enabled FROM users WHERE user_id=42")

    fresh_postgres(scenario)
