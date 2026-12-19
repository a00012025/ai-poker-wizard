"""Account-scoped Worker runs the same ledger plan with no on-disk report."""
import asyncio
import json
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

from src import scheduled_jobs
from src.gtow.api import request_scope
from src.ledger import scorecard, worker_weekly
from src.training.drill_service import settings_from_trainer_url, settings_hash
from src.training.plan_scheduler import _BOUND_DRILLS_SQL
from src.training.trainer_url import build_drill_url


@pytest.mark.integration
@pytest.mark.parametrize("fail_document", [False, True])
def test_weekly_sends_committed_plan_once_even_after_ambiguous_send(monkeypatch, fail_document):
    stamp = datetime(2026, 12, 20, 13, tzinfo=timezone.utc)
    monkeypatch.setattr(scheduled_jobs, "_now", lambda: stamp)
    env = SimpleNamespace(OWNER_CHAT_ID="999")
    conn = AsyncMock()
    conn.fetchrow.side_effect = [
        {"eligible": 20, "ready": 20}, None, {"chipev_share": 1.0},
    ]
    url = build_drill_url("RFI", "preflop", 20, ["BTN"])

    def fetch(query, *args):
        if query == _BOUND_DRILLS_SQL:
            return [dict(id=7, gtow_drill_id="btn", gtow_training_started_at=stamp, drill_url=url,
                         gtow_settings_hash=settings_hash(settings_from_trainer_url(url)))]
        if query == scorecard.WEEKLY_SQL:
            return [{"week": "2026-W51", "n": 20, "hands": 17, "per100": 4.25, "total_bb": 0.85}]
        return []

    conn.fetch.side_effect = fetch
    conn.fetchval.return_value = 0.0425
    pool = AsyncMock()
    pool.fetch.return_value = []
    pool.fetchrow.side_effect = [{"job": "weekly_scorecard", "scheduled_at": stamp}, None]
    pool.acquire = MagicMock()
    pool.acquire.return_value.__aenter__.return_value = conn
    sent = []

    async def tg(method, body):
        sent.append((method, body))
        if method == "sendDocument" and fail_document:
            raise TimeoutError("ambiguous")

    class Provider:
        def solve(self, *args):
            pytest.fail("unexpected solver call")

        def practice(self, method, path, body):
            assert method == "GET" and path.startswith("/sessions/")
            return {"results": [dict(drill="btn", created_at=stamp.isoformat(),
                                     total_hands=35, gto_score_avg=.92)]}

    monkeypatch.setattr(asyncio, "to_thread", lambda *_: pytest.fail("Worker cannot start threads"))

    async def invoke():
        with request_scope(71, Provider().solve):
            await worker_weekly.run(pool, env, SimpleNamespace(tg=tg), int(stamp.timestamp() * 1000), uid=71)

    if fail_document:
        with pytest.raises(RuntimeError):
            asyncio.run(invoke())
    else:
        asyncio.run(invoke())
    asyncio.run(invoke())
    assert [m for m, _ in sent] == ["sendMessage", "sendDocument"]
    assert all(payload["chat_id"] == 71 for _, payload in sent)
    assert "4.25" in sent[0][1]["text"]
    assert sent[1][1]["filename"] == "training-plan-2026-W51.html"
    saved = next(call.args for call in conn.execute.await_args_list if "INSERT INTO scorecards" in call.args[0])
    assert sent[1][1]["document"] == saved[2].encode()
    assert json.loads(saved[3])["telegram_menu"] == {k: v for k, v in sent[0][1].items() if k != "chat_id"}
    assert any(call.args[1:] == (7,) and "drill_passed" in call.args[0]
               for call in conn.execute.await_args_list)
    marked = [call.args[1] for call in pool.execute.await_args_list if "pushed_at" in call.args[0]]
    assert marked == ([] if fail_document else ["2026-W51"])
    assert pool.execute.await_args.args[3] == ("failed" if fail_document else "done")


@pytest.mark.parametrize("scoped_user", [None, 88])
def test_weekly_rejects_unscoped_or_mismatched_owner_before_claim(scoped_user):
    from contextlib import nullcontext
    pool = AsyncMock()
    with request_scope(scoped_user, lambda: None) if scoped_user else nullcontext():
        with pytest.raises(PermissionError):
            asyncio.run(worker_weekly.run(pool, SimpleNamespace(OWNER_CHAT_ID="999"), None, 0, uid=71))
    pool.fetchrow.assert_not_awaited()
