import asyncio
from datetime import datetime, timezone

import pytest

from src.companion.errors import InputError
from src.gtow.api import request_scope


@pytest.mark.integration
def test_worker_start_sync_change_guard_and_idempotence():
    from src.companion.training import worker_training
    slots, inventory = [], []

    def practice(method, path, body):
        if path.startswith("/sessions/"):
            return {"results": [dict(drill="1", created_at=slots[0]["started_at"],
                                     total_hands=7, gto_score_avg=0.6)]}
        if method == "GET":
            return list(inventory)
        inventory.append({**body, "id": str(len(inventory)+1)})
        return inventory[-1]

    async def rest(method, path, body):
        assert method == "POST" and body["p_user"] == 84
        if path == "/rpc/daily_training_history":
            return [dict(s) for s in slots]
        if path == "/rpc/create_training_day":
            for i,node in enumerate(body["p_nodes"]):
                slots.append(dict(number=body["p_number"],assigned_on="2026-01-01",node=node,
                                  hands=0,score=None,finished_at=None,carried_hands=0,
                                  url=None,scope=None,started_at=None,drill_id=None))
            return
        slot = slots[body["p_slot"]]
        if path == "/rpc/record_training_attempt":
            assert body["p_started"] == slot["started_at"]
            slot.update(hands=body["p_hands"],score=body["p_score"])
        elif path == "/rpc/bind_training_slot":
            slot.update(started_at=datetime.now(timezone.utc).isoformat(),drill_id=body["p_drill"],
                        url=body["p_url"],scope=body["p_scope"])
        elif path == "/rpc/replace_training_slot":
            if slot["hands"]:
                return False
            slot.update(node=body["p_new"],drill_id=None,url=None,scope=None,started_at=None)
            return True
        else:
            pytest.fail(path)

    async def run():
        async def change(slot,old,node):
            return await worker_training(84,"training/change",dict(number=1,slot=slot,old=old,node=node),
                                         practice,rest)
        with request_scope(84, lambda *args: pytest.fail("unexpected solver request")):
            result = await worker_training(84,"training/start",{},practice,rest)
            assert [s["node"] for s in result["slots"]] == ["rfi","ip_blinds"]
            result = await change(0,"rfi","bb")
            assert result["slots"][0]["hands"] == 7 and result["slots"][0]["node"] == "rfi"
            assert "保留原題" in result["notice"]
            result = await change(1,"ip_blinds","blinds_ip")
            assert result["slots"][1]["node"] == "blinds_ip"
            with pytest.raises(InputError):
                await change(1,"ip_blinds","three_ip")
            assert len(inventory) == 3

    asyncio.run(run())
