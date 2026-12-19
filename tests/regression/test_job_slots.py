"""Job claims are per account, including stale claims and redeliveries."""
from datetime import datetime, timedelta, timezone

import pytest

from src import scheduled_jobs


@pytest.mark.integration
def test_same_slot_independent_per_account(postgres, monkeypatch):
    stamp = datetime(2026, 12, 20, 13, tzinfo=timezone.utc)
    monkeypatch.setattr(scheduled_jobs, "_now", lambda: stamp + timedelta(minutes=1))
    name = "weekly_scorecard"
    delivered = []

    async def publish(uid):
        delivered.append(uid)
        if uid == 71:
            raise TimeoutError("ambiguous")

    async def scenario(conn):
        await conn.execute("""
            CREATE TEMP TABLE scheduled_jobs (
              user_id bigint, job text, scheduled_at timestamptz, status text,
              started_at timestamptz, finished_at timestamptz, failure text,
              PRIMARY KEY(user_id,job,scheduled_at));
            INSERT INTO scheduled_jobs VALUES (99,'weekly_scorecard',now()-interval '1 week','pending');
        """)
        for uid in (71, 72, 71, 72):
            attempt = scheduled_jobs.dispatch(
                uid, conn, {name: publish}, name, int(stamp.timestamp() * 1000) + 245, uid=uid
            )
            if not delivered:
                with pytest.raises(RuntimeError):
                    await attempt
            else:
                await attempt
        assert delivered == [71, 72]
        records = await conn.fetch("SELECT user_id, status, failure FROM scheduled_jobs ORDER BY user_id")
        assert [tuple(row) for row in records] == [
            (71, "failed", "TimeoutError"), (72, "done", None), (99, "pending", None)
        ]

    postgres(scenario)


@pytest.mark.integration
def test_cli_ledger_uses_transaction_local_member(postgres, monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock

    from scripts import cli_runtime

    monkeypatch.setenv("GTOW_USER_ID", "72")
    monkeypatch.setenv("OWNER_CHAT_ID", "71")
    monkeypatch.setenv("SUPABASE_CONN", "local")
    monkeypatch.setenv("APW_STATELESS", "0")

    async def scenario(conn):
        adapter = SimpleNamespace(transaction=conn.transaction, execute=conn.execute,
                                  fetchval=conn.fetchval, close=AsyncMock())
        monkeypatch.setattr(cli_runtime.asyncpg, "connect", AsyncMock(return_value=adapter))
        await conn.execute("CREATE ROLE apw_member")
        try:
            async with cli_runtime.connection() as scoped:
                assert await scoped.fetchval("SELECT current_user") == "apw_member"
                assert await scoped.fetchval("SELECT current_setting('apw.user_id')") == "72"
            assert not await conn.fetchval("SELECT current_setting('apw.user_id',true)")
        finally:
            await conn.execute("DROP ROLE apw_member")

    postgres(scenario)
