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


async def migrate(conn):
    await conn.execute("""
        CREATE ROLE anon;
        CREATE ROLE authenticated;
        CREATE ROLE service_role;
        CREATE EXTENSION IF NOT EXISTS pgcrypto;
    """)
    for path in sorted((Path(__file__).parents[2] / "supabase/migrations").glob("*.sql")):
        await conn.execute(path.read_text())


@pytest.mark.integration
def test_private_pool_and_admin_aggregate(fresh_postgres):
    async def scenario(conn):
        await migrate(conn)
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


@pytest.mark.integration
def test_manual_refresh_is_member_scoped_and_preserves_active_access(fresh_postgres):
    import time
    from tests.test_token_sync import _jwt
    from src.gtow.worker_binding import bind_refresh

    async def scenario(conn):
        await migrate(conn)
        member = Pool(SQL(conn), "fixture", 7)
        now = int(time.time())
        refresh = _jwt({"iat": now, "exp": now + 7200})
        replacement = _jwt({"iat": now - 1, "exp": now + 7200})
        access = _jwt({"iat": now, "exp": now + 900})
        keypair = {"privateJwk": {"kid": "fixture"}}
        calls = []

        async def exchange(token, key):
            assert await conn.fetchval("""
                SELECT EXISTS (
                    SELECT FROM pg_locks WHERE pid=pg_backend_pid() AND locktype='advisory'
                      AND granted AND mode='ExclusiveLock'
                      AND (classid::bigint << 32 | objid::bigint) = hashtextextended('gtow-session:7', 0)
                )
            """)
            calls.append((token, key))
            if token == replacement:
                return None, key, "FORCED_LOGOUT"
            return access, keypair, None

        with pytest.raises(PermissionError):
            await bind_refresh(member, 42, refresh, exchange)
        assert await bind_refresh(member, 7, refresh, exchange) == "saved"
        assert await member.fetchval("SELECT schedule_enabled FROM users")
        assert await bind_refresh(member, 7, refresh, exchange) == "unchanged"
        assert await bind_refresh(member, 7, replacement, exchange) == "active"
        assert calls == [(refresh, None)]
        assert not await Pool(SQL(conn), "fixture", 42).fetchval("SELECT gto_backend_signing_keypair FROM users")
        with pytest.raises(asyncpg.InsufficientPrivilegeError):
            await member.fetchval("SELECT gto_refresh_token FROM users")

        await conn.execute("UPDATE users SET gto_access_token_exp=now() WHERE user_id=7")
        assert await bind_refresh(member, 7, replacement, exchange) == "FORCED_LOGOUT"
        assert calls[-1] == (replacement, keypair)
        row = await conn.fetchrow("SELECT * FROM users WHERE user_id=7")
        assert row["gto_refresh_token"] == refresh and row["gto_access_token"] == access
        assert row["gto_access_token_source"] == "backend_refresh"

    fresh_postgres(scenario)


@pytest.mark.integration
def test_sync_enables_schedule_once_and_respects_opt_out(fresh_postgres):
    async def scenario(conn):
        await migrate(conn)
        await conn.execute("INSERT INTO users(user_id) VALUES (7),(42)")
        member = Pool(SQL(conn), "fixture", 7)

        await conn.execute("""
            INSERT INTO gtow_sync_devices(user_id,name,credential_hash)
            VALUES (7,'browser',repeat('a',64))
        """)
        assert not await member.fetchval("SELECT schedule_enabled FROM users")

        async def sync():
            await conn.execute("""
                SELECT * FROM sync_gtow_session_bundle(
                    repeat('a',64),'refresh',repeat('b',64),now(),now()+interval '1 day',
                    'access',repeat('c',64),now(),now()+interval '15 minutes',NULL,now())
            """)
            return await conn.fetchrow("""
                SELECT schedule_enabled, schedule_enabled_since FROM users WHERE user_id=7
            """)

        before = await conn.fetchval("SELECT now()")
        enabled, since = await sync()
        assert enabled and since >= before
        assert tuple(await sync()) == (True, since)
        assert not await conn.fetchval("SELECT schedule_enabled FROM users WHERE user_id=42")
        await run(member, env, Service(), event("/schedule off", 7, 101))
        assert not (await sync())["schedule_enabled"]
        await run(member, env, Service(), event("/schedule on", 7, 102))
        assert (await sync())["schedule_enabled"]

    fresh_postgres(scenario)
