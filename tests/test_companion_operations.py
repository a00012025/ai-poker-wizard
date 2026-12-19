"""Every worker invocation can start with a fresh process and DB connection."""
import asyncio
import json
from unittest.mock import AsyncMock, MagicMock

import pytest
from starlette.testclient import TestClient

from src.companion import api
from tests.companion_fixtures import create_app

pytestmark = pytest.mark.integration


def test_stateless_submission_persists_only_permitted_fields(monkeypatch):
    monkeypatch.setenv("GTOW_SYNC_PEPPER", "k" * 48)
    monkeypatch.setenv("APW_ORIGIN_KEY", "o" * 48)
    headers = {"X-APW-Origin": "o" * 48, "Authorization": "Device " + "d" * 48}
    pool = MagicMock()
    pool.fetchval = AsyncMock(return_value=17)
    conn = pool.acquire.return_value.__aenter__.return_value
    conn.transaction = MagicMock()
    conn.fetchval = AsyncMock(return_value=False)
    conn.execute = AsyncMock(return_value="INSERT 0 1")
    with TestClient(create_app(pool), headers=headers) as client:
        r = client.post("/v1/study/analyze", json={"text": "abc", "user_id": 999, "token": "x"})
        assert r.status_code == 202 and r.headers["X-APW-Enqueue"] == "1"
        ticket = r.json()
        assert json.loads(conn.execute.await_args.args[3]) == {"text": "abc"}
        assert ticket["ticket"] == conn.execute.await_args.args[1]


@pytest.mark.parametrize("busy,attempts,path,expected", [
    (True, 1, "training/start", None),
    (False, 1, "training/start", 503),
    (False, 2, "study/analyze", 503),
    (False, 1, "study/analyze", 400),
])
def test_lost_lease_retries_reads_only_and_never_replays_mutations(busy, attempts, path, expected):
    pool = MagicMock()
    conn = pool.acquire.return_value.__aenter__.return_value
    conn.transaction = MagicMock()
    conn.fetchrow = AsyncMock(return_value={
        "busy": busy, "attempts": attempts, "path": path, "user_id": 17,
        "payload": "{}", "authorized": True,
    })
    conn.execute = AsyncMock()
    pool.execute = AsyncMock()
    if busy:
        with pytest.raises(RuntimeError):
            asyncio.run(api.execute_operation(pool, "t" * 32))
        pool.execute.assert_not_awaited()
    else:
        asyncio.run(api.execute_operation(pool, "t" * 32))
        assert expected in pool.execute.await_args.args
        assert json.loads(pool.execute.await_args.args[-1])["error"]


def test_expired_or_duplicate_delivery_never_dispatches():
    pool = MagicMock()
    conn = pool.acquire.return_value.__aenter__.return_value
    conn.transaction = MagicMock()
    conn.fetchrow = AsyncMock(return_value=None)
    pool.execute = AsyncMock()
    asyncio.run(api.execute_operation(pool, "t" * 32))
    pool.execute.assert_not_awaited()
    conn.execute.assert_not_awaited()


def test_revoked_device_cannot_execute_an_already_accepted_ticket():
    pool = MagicMock()
    conn = pool.acquire.return_value.__aenter__.return_value
    conn.transaction = MagicMock()
    conn.fetchrow = AsyncMock(return_value={
        "busy": False, "attempts": 0, "path": "study/analyze", "user_id": 17,
        "payload": "{}", "authorized": False,
    })
    pool.execute = AsyncMock()
    asyncio.run(api.execute_operation(pool, "t" * 32))
    assert 401 in pool.execute.await_args.args
