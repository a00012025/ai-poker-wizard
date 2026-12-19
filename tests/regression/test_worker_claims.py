"""Real PostgreSQL decisions, including a handoff before the first side effect."""

from pathlib import Path
import json

import pytest

MIGRATIONS = Path(__file__).resolve().parents[2] / "supabase/migrations"


@pytest.mark.integration
def test_ticket_handoff_and_revocation_preserve_the_right_to_execute_once(postgres):
    async def scenario(conn):
        tx = conn.transaction()
        await tx.start()
        try:
            await conn.execute("""
                CREATE ROLE anon;
                CREATE ROLE authenticated;
                CREATE ROLE service_role;
                CREATE TABLE users(user_id bigint PRIMARY KEY);
                CREATE TABLE gtow_sync_devices(id uuid PRIMARY KEY, user_id bigint, revoked_at timestamptz);
                INSERT INTO users VALUES(7),(8);
                INSERT INTO gtow_sync_devices VALUES('00000000-0000-0000-0000-000000000001',7,NULL);
            """)
            for name in (
                "20261219060500_companion_operations",
                "20261219080202_operations",
                "20261219080505_execute",
                "20261219120002_training_worker",
            ):
                await conn.execute((MIGRATIONS / f"{name}.sql").read_text())
            submit = """SELECT submit_companion_operation($1,
                '00000000-0000-0000-0000-000000000001',$2,'drills/create',$3)"""
            claim = "SELECT claim_companion_operation($1, ARRAY['drills/create'], $2)"
            assert await conn.fetchval(submit, 8, "foreign", "{}") == "revoked"
            payload = json.dumps({"id": "hds:abc:preflop:0"})
            assert (
                await conn.fetchval(
                    submit,
                    7,
                    "first",
                    json.dumps({**json.loads(payload), "_range": {"processed": 99}}),
                )
                == "accepted"
            )
            assert await conn.fetchval(submit, 7, "second", "{}") == "busy"
            assert (
                json.loads(
                    await conn.fetchval(claim.replace("drills/create", "other"), "first", [])
                )["state"]
                == "unsupported"
            )
            assert await conn.fetchval("SELECT attempts FROM companion_operations") == 0
            result = await conn.fetchval(claim, "first", ["drills/create"])
            assert json.loads(result) == {"state": "preflight", "owner": 7, "path": "drills/create"}
            first = json.loads(await conn.fetchval(claim, "first", []))
            assert first["state"] == "claimed" and first["payload"] == json.loads(payload)
            checkpoint = """SELECT checkpoint_training_range('first', $1, '{"processed":25}')"""
            assert not await conn.fetchval(checkpoint, 2)
            assert await conn.fetchval(checkpoint, 1)
            assert not await conn.fetchval(checkpoint, 1)
            resumed = json.loads(await conn.fetchval(claim, "first", []))
            assert resumed["attempt"] == 2 and resumed["payload"]["_range"]["processed"] == 25
            assert await conn.fetchval(checkpoint, 2)
            await conn.execute("UPDATE gtow_sync_devices SET revoked_at=now()")
            assert json.loads(await conn.fetchval(claim, "first", []))["state"] == "revoked"
            assert json.loads(await conn.fetchval(claim, "first", []))["state"] == "busy"
            finish = "SELECT finish_companion_operation('first',$1,401,'{}')"
            assert not await conn.fetchval(finish, 2)
            assert await conn.fetchval(finish, 3)
            assert json.loads(await conn.fetchval(claim, "first", []))["state"] == "done"
        finally:
            await tx.rollback()

    postgres(scenario)
