"""Replay the whole migration history and exercise Telegram with pooled PostgreSQL."""
import base64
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
        def decode(value):
            return base64.b64decode(value["$bytes"]) if "$bytes" in value else value

        rows = await statement.fetch(*json.loads(args, object_hook=decode))
        return json.dumps(dict(status=statement.get_statusmsg(), rows=[list(r) for r in rows],
                               fields=[[a.name, a.type.oid] for a in statement.get_attributes()]),
                          default=lambda value: (base64.b64encode(value).decode()
                                                 if isinstance(value, bytes) else str(value)))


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
def test_worker_renews_only_own_expired_access_once(fresh_postgres):
    import asyncio
    import time
    from tests.test_token_sync import _jwt
    from src.gtow.worker_binding import renew_access

    async def scenario(conn):
        await migrate(conn)
        member = Pool(SQL(conn), "fixture", 7)
        now = int(time.time())
        refresh = _jwt({"iat": now, "exp": now + 7200})
        access = _jwt({"iat": now, "exp": now + 900})
        keypair = {"privateJwk": {"kid": "fixture"}}
        await conn.execute("""
            INSERT INTO users(user_id, gto_refresh_token, gto_access_token,
                              gto_access_token_exp, gto_backend_signing_keypair, gto_client_id)
            VALUES (7, $1, 'browser', now()+interval '1 hour', $2, 'client-7')
        """, refresh, json.dumps(keypair))
        calls = []

        async def fail(token, key):
            calls.append((token, key))
            return None, key, "FORCED_LOGOUT"

        with pytest.raises(PermissionError):
            await renew_access(member, 42, fail)
        assert await renew_access(Pool(SQL(conn), "fixture", 42), 42, fail) is None
        assert not await member.fetchval("SELECT refresh_token FROM private.gtow_renewal()")
        active = await renew_access(member, 7, fail)
        assert active["token"] == "browser" and active["client"] == "client-7"
        assert active["expiry"] > now * 1000 and not calls
        with pytest.raises(asyncpg.InsufficientPrivilegeError):
            await member.fetchval("SELECT gto_access_token FROM users")
        await conn.execute("UPDATE users SET gto_access_token_exp=now() WHERE user_id=7")
        assert not await member.fetchval("SELECT access_token FROM private.gtow_renewal()")
        # Simulate an account bound before automatic schedule enrollment.
        await conn.execute("UPDATE users SET schedule_enabled=false WHERE user_id=7")
        assert await renew_access(member, 7, fail) is None
        assert calls == [(refresh, keypair)]
        assert await conn.fetchval("SELECT gto_access_token FROM users WHERE user_id=7") == "browser"

        host, port = conn._addr
        other = await asyncpg.connect(host=host, port=port, user="postgres")
        try:
            waiting = Pool(SQL(other), "fixture", 7)
            started = asyncio.Event()

            async def exchange(token, key):
                calls.append((token, key))
                started.set()
                while not await conn.fetchval(
                    "SELECT pg_backend_pid()=ANY(pg_blocking_pids($1))", other.get_server_pid()
                ):
                    await asyncio.sleep(0)
                return access, key, None

            async def second():
                await started.wait()
                return await renew_access(waiting, 7, fail)

            async with asyncio.timeout(10):
                results = await asyncio.gather(renew_access(member, 7, exchange), second())
            assert calls == [(refresh, keypair)] * 2
            assert not await member.fetchval("SELECT schedule_enabled FROM users")
            assert results == [{"token": access, "client": None, "expiry": (now + 900) * 1000}] * 2
        finally:
            await other.close()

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


@pytest.mark.integration
def test_expired_telegram_turn_continues_with_the_same_identity(fresh_postgres):
    import time
    from types import SimpleNamespace
    from unittest.mock import AsyncMock

    from src.coach.worker_openai import Responses
    from src.gtow.api import current_identity, has_scoped_transport, scoped_provider
    from src.gtow.worker import Provider
    from src.worker_events import run as deliver
    from tests.test_token_sync import _jwt

    async def scenario(conn):
        await migrate(conn)
        now = int(time.time())
        refresh = _jwt({"iat": now, "exp": now + 7200})
        access = _jwt({"iat": now, "exp": now + 900})
        await conn.execute("INSERT INTO users(user_id,gto_refresh_token) VALUES(7,$1)", refresh)

        async def post(payload):
            assert current_identity()[2] == 7
            assert scoped_provider().access["token"] == access
            assert refresh not in str(payload)
            return dict(id="r", usage={"total_tokens": 7}, output=[
                dict(type="message", content=[dict(type="output_text", text="復盤回覆")])])

        service = Service()
        service.client = SimpleNamespace(responses=Responses(post))
        service.exchange_gtow = AsyncMock(return_value=(access, {"test": True}, None))
        settings = SimpleNamespace(**vars(env), SQL=SQL(conn), APW_DB_KEY="fixture")
        update = event("如何評估位置優勢？", 7)
        update["message"]["entities"] = []
        for _ in range(2):
            status, _ = await deliver(dict(path="telegram/update", uid=7, body=update, access=None),
                                      settings, service, Provider(None, None))
            assert status == 200
        assert sum("復盤回覆" in body.get("text", "") for _, body in service.calls) == 1
        assert refresh not in str(service.calls) and access not in str(service.calls)
        service.exchange_gtow.assert_awaited_once_with(refresh, None)
        assert not has_scoped_transport()

    fresh_postgres(scenario)


@pytest.mark.integration
def test_live_redelivery_resumes_13_hands_and_edits_one_message(fresh_postgres, monkeypatch):
    import time
    from types import SimpleNamespace
    from unittest.mock import Mock

    from src.gtow.worker import Provider
    from src.live import flow
    from src.worker_events import run as deliver
    from tests.regression.live.examples import _LIVE_HAND1

    grade = Mock(return_value=({}, {}))
    monkeypatch.setattr(flow, "parse_block", lambda *_a, **_kw: dict(_LIVE_HAND1))
    monkeypatch.setattr(flow, "grade_hand_with_escalation", grade)

    class Telegram(Service):
        fail_report = True

        async def tg(self, method, body):
            if body.get("reply_markup") and self.fail_report:
                self.fail_report = False
                raise RuntimeError("Telegram offline")
            return await super().tg(method, body)

    async def scenario(conn):
        await migrate(conn)
        # A burst of simultaneous completions should coalesce into one progress edit.
        now = 1234567890
        monkeypatch.setattr("src.live.worker.time", SimpleNamespace(time=lambda: now))
        await conn.execute("INSERT INTO users(user_id) VALUES(7),(42)")
        settings = SimpleNamespace(**vars(env), SQL=SQL(conn), APW_DB_KEY="fixture")
        service = Telegram()
        access = {"token": "fixture", "expiry": (time.time() + 900) * 1000}
        update = event("/live " + "Eff 50bb hero bb Qd7d call\n" * 13, 7, 9)
        import asyncio
        from contextlib import AsyncExitStack
        ready, release = asyncio.Event(), asyncio.Event()
        started = set()

        async def post(index=None, uid=7, db=conn, pause=False):
            path = "telegram/update" if index is None else "jobs/live"
            body = update if index is None else {"update_id": 9, "index": index}
            provider = Provider(None, access)
            if pause:
                async def wait_for_peers():
                    started.add(index)
                    if len(started) == 5:
                        ready.set()
                    await release.wait()
                    return True
                provider.ensure_access = wait_for_peers
            config = SimpleNamespace(**vars(settings))
            config.SQL = SQL(db)
            status, result = await deliver(dict(path=path, uid=uid, body=body, access=access),
                                           config, service, provider)
            assert status == 200
            return result["next"]

        assert await post() == {"kind": "live", "update_id": 9, "indices": list(range(5))}
        assert [method for method, _ in service.calls] == ["sendMessage"]
        assert await post(0, uid=42) is None
        async with AsyncExitStack() as stack, asyncio.timeout(15):
            tasks = []
            host, port = conn._addr
            for index in range(5):
                db = await asyncpg.connect(host=host, port=port, user="postgres")
                stack.push_async_callback(db.close)
                tasks.append(asyncio.create_task(post(index, db=db, pause=True)))
            try:
                await ready.wait()
                assert await post(5) is None  # Cannot exceed the five-hand window.
                with pytest.raises(RuntimeError, match="busy"):
                    await post(0)
            finally:
                release.set()
                wakes = await asyncio.gather(*tasks)
        assert sorted(w["indices"][0] for w in wakes) == list(range(5, 10))
        assert (await post())["indices"] == list(range(5, 10))
        now += 2
        for index in (9, 8, 7, 6, 5, 12, 11):
            await post(index)
        with pytest.raises(RuntimeError, match="Telegram offline"):
            await post(10)
        assert await post(10) is None
        assert await post(10) is None
        assert await post() is None
        assert grade.call_count == 13
        assert sum(method == "sendMessage" for method, _ in service.calls) == 1
        edits = [b for method, b in service.calls if method == "editMessageText"]
        assert all(b["chat_id"] == 7 and b["message_id"] == 71 for b in edits)
        assert edits[-1]["reply_markup"]["inline_keyboard"]
        counts = [int(e["text"].split("/13")[0].split()[-1]) for e in edits[:-1]]
        assert counts == [1, 6]
        saved = json.loads(await conn.fetchval("SELECT result_json FROM live_sessions WHERE chat_id=7"))
        assert [h["idx"] for h in saved["hands"]] == list(range(1, 14))
        assert await conn.fetchval("SELECT count(*) FROM live_sessions WHERE chat_id=7 AND message_id=71") == 1

    fresh_postgres(scenario)
