from datetime import datetime, timezone

import pytest

from src.companion.errors import InputError
from src.companion.training import worker_training
from src.gtow.api import request_scope
from src.worker_pool import Pool
from tests.regression.test_member_webhook import SQL, migrate


@pytest.mark.integration
def test_worker_start_sync_change_guard_and_idempotence(fresh_postgres):
    inventory = []

    def practice(method, path, body):
        if path.startswith("/sessions/"):
            return {"results": [dict(drill="1", created_at=datetime.now(timezone.utc).isoformat(),
                                     total_hands=7, gto_score_avg=0.6)]}
        if method == "GET":
            return list(inventory)
        inventory.append({**body, "id": str(len(inventory)+1)})
        return inventory[-1]

    async def run(conn):
        await migrate(conn)
        await conn.execute("INSERT INTO users(user_id) VALUES(84),(85)")
        # The JS PostgreSQL adapter receives timestamp arguments as ISO text.
        await conn.set_type_codec("timestamptz", schema="pg_catalog", encoder=str, decoder=str)
        db = SQL(conn)
        pool = Pool(db, "fixture", 84)

        async def change(slot, old, node):
            return await worker_training(84, "training/change", dict(number=1, slot=slot, old=old, node=node),
                                         practice, pool)

        with request_scope(84, lambda *args: pytest.fail("unexpected solver request")):
            result = await worker_training(84, "training/start", {}, practice, pool)
            assert [s["node"] for s in result["slots"]] == ["rfi", "ip_blinds"]
            result = await change(0, "rfi", "bb")
            assert result["slots"][0]["hands"] == 7 and result["slots"][0]["node"] == "rfi"
            assert "保留原題" in result["notice"]
            result = await change(1, "ip_blinds", "blinds_ip")
            assert result["slots"][1]["node"] == "blinds_ip"
            with pytest.raises(InputError):
                await change(1, "ip_blinds", "three_ip")
            assert len(inventory) == 3
        assert await pool.fetchval("SELECT count(*) FROM daily_training") == 2
        assert await Pool(db, "fixture", 85).fetchval("SELECT count(*) FROM daily_training") == 0

    fresh_postgres(run)
