"""A shared cron tick must claim and wake work independently for each account."""
from pathlib import Path

import pytest


@pytest.mark.integration
def test_scoped_claims_and_recovery(postgres):
    async def scenario(conn):
        tx = conn.transaction()
        await tx.start()
        try:
            await conn.execute("""
                CREATE ROLE anon;
                CREATE ROLE authenticated;
                CREATE ROLE service_role;
                CREATE ROLE apw_member;
                CREATE FUNCTION public.apw_legacy_owner() RETURNS bigint LANGUAGE sql AS 'SELECT 71::bigint';
                CREATE FUNCTION public.apw_user_id() RETURNS bigint LANGUAGE sql AS 'SELECT 72::bigint';
                CREATE TABLE users(user_id bigint PRIMARY KEY, is_active boolean DEFAULT true,
                   gto_access_token_source text DEFAULT 'extension',
                   gto_access_token_exp timestamptz DEFAULT now()+interval '1 hour',
                   gto_access_token text DEFAULT 'fixture', gto_refresh_token text DEFAULT 'fixture');
                INSERT INTO users(user_id) VALUES(71),(72);
                CREATE TABLE gtow_ingest_requests(id uuid, user_id bigint UNIQUE,
                   mode text, status text DEFAULT 'pending', finished_at timestamptz, result text);
                GRANT SELECT,UPDATE,INSERT ON gtow_ingest_requests TO apw_member;
            """)
            sql = Path(__file__).resolve().parents[2] / 'supabase/migrations'
            for name in ('20261219033533_scheduled_jobs', '20261219080404_cron', '20261219120003_deferred'):
                await conn.execute((sql / f'{name}.sql').read_text())
            await conn.execute("""
                CREATE FUNCTION claim_daily_training_sync(timestamptz) RETURNS boolean LANGUAGE sql AS 'SELECT true';
                INSERT INTO scheduled_jobs(job,scheduled_at,status) VALUES('daily_training_sync',now(),'done');
            """)
            await conn.execute((sql / '20261220120002_scheduled_accounts.sql').read_text())
            assert not await conn.fetchval('SELECT claim_daily_training_sync(71,now())')
            assert await conn.fetchval('SELECT array_agg(user_id) FROM users WHERE schedule_enabled') == [71]
            assert not await conn.fetchval('SELECT claim_daily_training_sync(72,now())')
            assert not await conn.fetchval('SELECT enqueue_daily_ledger_ingest(72,now())')
            await conn.execute('UPDATE users SET schedule_enabled=true WHERE user_id=72')
            assert not await conn.fetchval("SELECT enqueue_daily_ledger_ingest(72,now()-interval '1 hour')")
            assert await conn.fetchval('SELECT claim_daily_training_sync(72,now())')
            for uid in (71, 72):
                assert await conn.fetchval('SELECT enqueue_daily_ledger_ingest($1,now())', uid)
                assert not await conn.fetchval('SELECT enqueue_daily_ledger_ingest($1,now())', uid)
            assert await conn.fetchval('SELECT count(*) FROM gtow_ingest_requests') == 2
            await conn.execute("""
                INSERT INTO deferred_owner_work(id,user_id,job,scheduled_at)
                SELECT md5(user_id::text)::uuid,user_id,'weekly_scorecard',ceil(extract(epoch from now())*1000) FROM users;
            """)
            assert await conn.fetchval('SELECT array_agg(user_id) FROM ready_owner_work(72)') == [72]
            await conn.execute("""
                GRANT SELECT(user_id),UPDATE(schedule_enabled) ON users TO apw_member;
                SET LOCAL ROLE apw_member;
                UPDATE users SET schedule_enabled=false WHERE user_id=72;
            """)
            assert await conn.fetchval('SELECT status FROM gtow_ingest_requests WHERE user_id=72') == 'error'
            assert not await conn.fetchval('SELECT count(*) FROM deferred_owner_work WHERE user_id=72')
            await conn.execute("""
                RESET ROLE;
                DELETE FROM gtow_ingest_requests WHERE user_id=72;
                INSERT INTO gtow_ingest_requests(id,user_id,mode) VALUES(md5('x')::uuid,72,'incremental');
                INSERT INTO deferred_owner_work(id,user_id,job) VALUES(md5('z')::uuid,72,'ingest');
                UPDATE users SET schedule_enabled=true WHERE user_id=72;
                UPDATE users SET schedule_enabled=false WHERE user_id=72;
            """)
            assert await conn.fetchval("SELECT job FROM ready_owner_work(72)") == 'ingest'
            assert await conn.fetchval("SELECT status FROM gtow_ingest_requests WHERE user_id=71") == 'pending'
            await conn.execute("""
                INSERT INTO gtow_ingest_requests(user_id,mode) VALUES(71,'incremental') ON CONFLICT DO NOTHING;
                UPDATE users SET schedule_enabled=false WHERE user_id=71;
                SET LOCAL ROLE apw_member;
            """)
            assert await conn.fetchval("SELECT status FROM gtow_ingest_requests WHERE user_id=71") == 'pending'
            assert await conn.fetchval('SELECT array_agg(user_id) FROM scheduled_jobs') == [72, 72]
        finally:
            await tx.rollback()

    postgres(scenario)
