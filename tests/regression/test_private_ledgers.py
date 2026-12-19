"""Apply the migration to disposable PostgreSQL and exercise the actual member role."""
from pathlib import Path

import asyncpg
import pytest

SQL = Path(__file__).resolve().parents[2] / "supabase/migrations"


@pytest.mark.integration
@pytest.mark.parametrize("legacy", ["empty", "single", "ambiguous"])
def test_private_ledger_migration(postgres, legacy):
    async def scenario(conn):
        tx = conn.transaction()
        await tx.start()
        try:
            await conn.execute("""
                CREATE ROLE anon;
                CREATE ROLE authenticated;
                CREATE TABLE users(user_id bigint PRIMARY KEY);
                INSERT INTO users VALUES (7),(42);
                CREATE TABLE gtow_ingest_requests(user_id bigint, status text);
            """)
            for name in ("add_ledger_tables", "add_live_flow", "unified_drill_queue",
                         "live_sessions", "drill_depth_scope", "daily_training", "archive"):
                await conn.execute(next(SQL.glob(f"*_{name}.sql")).read_text())
            if legacy != "empty":
                await conn.execute("""
                    INSERT INTO ledger_sessions(id,started_at,ended_at) VALUES (9,now(),now());
                    INSERT INTO gtow_ingest_requests VALUES (42,'done'), (7,'error');
                    INSERT INTO ledger_hands(gtow_hand_id,played_at) VALUES ('shared',now()),('old',now());
                    INSERT INTO ledger_archive VALUES ('detail','shared','legacy');
                    INSERT INTO drill_queue(spot_leaf) VALUES ('bb');
                """)
            migration = (SQL / "20261220120001_private_ledgers.sql").read_text()
            if legacy == "ambiguous":
                await conn.execute("INSERT INTO gtow_ingest_requests VALUES (7,'done')")
                with pytest.raises(asyncpg.RaiseError):
                    await conn.execute(migration)
                return
            await conn.execute(migration)
            await conn.execute("SET LOCAL ROLE apw_member")
            assert not await conn.fetchval("SELECT count(*) FROM ledger_hands")
            await conn.execute("SET LOCAL apw.user_id = '7'")
            if legacy == "single":
                with pytest.raises(asyncpg.ForeignKeyViolationError):
                    async with conn.transaction():
                        await conn.execute("""INSERT INTO ledger_hands(gtow_hand_id,played_at,session_id)
                                              VALUES ('foreign',now(),9)""")
            with pytest.raises(asyncpg.CheckViolationError):
                async with conn.transaction():
                    await conn.execute("""INSERT INTO live_sessions(session_key,chat_id,result_json)
                                          VALUES ('wrong',42,'{}')""")
            assert not await conn.fetchval("SELECT count(*) FROM ledger_hands")
            await conn.execute("""
                INSERT INTO ledger_hands(gtow_hand_id,played_at) VALUES ('shared',now());
                INSERT INTO ledger_archive(kind,hand_id,payload) VALUES ('detail','shared','fresh');
                INSERT INTO drill_queue(spot_leaf) VALUES ('bb');
                DELETE FROM ledger_hands;
                SET LOCAL apw.user_id = '42';
            """)
            assert await conn.fetchval("SELECT count(*) FROM ledger_hands") == (2 if legacy == "single" else 0)
            assert await conn.fetchval("SELECT payload FROM ledger_archive") == (b"legacy" if legacy == "single" else None)
            with pytest.raises(asyncpg.InsufficientPrivilegeError):
                await conn.execute("INSERT INTO drill_queue(user_id,spot_leaf) VALUES (7,'x')")
        finally:
            await tx.rollback()

    postgres(scenario)
