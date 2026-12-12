import asyncio
from contextlib import nullcontext
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.training import queue_feed as qf
from src.training import queue_sources


@pytest.mark.integration
@pytest.mark.parametrize("collision", [False, True], ids=["unavailable", "scope-collision"])
def test_refresh_preserves_sources_and_existing_drill(monkeypatch, collision):
    first = {"hand_id": "h1", "street": "preflop", "decision_idx": 1,
             "ev_loss_bb": 1.0, "src": "online"}
    other = dict(first, hand_id="h2", ev_loss_bb=2.0)
    pending = {
        "id": 144, "spot_leaf": "MP_vs3bet_vMP_OOP", "status": "pending",
        "depth_scope": "all", "drill_url": "https://working",
        "source_hands": [first] if collision else [{"hand_id": "h1"}],
    }
    conn = SimpleNamespace(
        fetch=AsyncMock(return_value=[pending]),
        fetchrow=AsyncMock(return_value={"id": 137, "source_hands": [first, other]}),
        execute=AsyncMock(), transaction=nullcontext,
    )
    url = "https://trainer?depth_list=10.125,12.125,14.125,17.125,20.125,25.125"
    rebuild = AsyncMock(return_value=url if collision else None)
    monkeypatch.setattr(qf, "resolve_queue_rows", AsyncMock(return_value=[[(first, {})]]))
    monkeypatch.setattr(qf, "scoped_drill_url", rebuild)
    tally = asyncio.run(qf.refresh_trainer_links(conn))
    assert tally == {"checked": 1, "updated": 1, "unresolved": int(not collision)}
    assert rebuild.await_args.kwargs["depths"] == list(queue_sources.depths_for_scope("all"))
    if collision:
        retire, update = conn.execute.await_args_list
        assert retire.args[1:] == (144,) and "scope_dedupe" in retire.args[0]
        sql, target, _, count, loss, *_ = update.args
        assert (target, count, loss) == (137, 2, 3.0)
        assert "gtow_drill_id=NULL" not in sql
        assert "gtow_training_started_at=NULL" in sql and "gtow_baseline_totals=NULL" in sql
    else:
        conn.execute.assert_awaited_once()
        sql, target, *_ = conn.execute.await_args.args
        assert target == 144 and "source_hands" in sql
        assert "drill_url" not in sql and "gtow_training_started_at" not in sql
