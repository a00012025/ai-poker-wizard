import hashlib
import hmac
from unittest.mock import AsyncMock

import pytest
from starlette.testclient import TestClient

from src.companion.api import create_app

KEY = "a" * 48
DEVICE = "d" * 48


@pytest.fixture
def api(monkeypatch):
    monkeypatch.setenv("GTOW_SYNC_PEPPER", KEY)
    monkeypatch.setenv("APW_ORIGIN_KEY", KEY)
    pool = AsyncMock()
    digest = hmac.new(KEY.encode(), ("device:v1:" + DEVICE).encode(), hashlib.sha256).hexdigest()
    pool.fetchval.side_effect = lambda query, credential: 17 if credential == digest else None
    pool.fetch.return_value = []
    with TestClient(create_app(pool)) as client:
        client.headers.update({"X-APW-Origin": KEY, "Authorization": "Device " + DEVICE})
        yield client, pool


def test_authenticates_both_hops_and_ignores_supplied_identity(api):
    client, pool = api
    for headers in ({"Authorization": ""}, {"Authorization": "Device " + "x" * 40},
                    {"X-APW-Origin": "bad"}):
        assert client.post("/v1/library", headers=headers, json={}).status_code == 401
    pool.fetch.assert_not_awaited()
    assert client.post("/v1/library", json={"user_id": 99}).json() == {"items": []}
    assert pool.fetch.await_args.args[1:] == (17,)


@pytest.mark.parametrize("body", [[], {"label": "x", "kind": "drill", "url": "https://app.gtowizard.com@evil.test"},
                                  {"label": "x", "kind": "study", "text": "  "}])
def test_bad_bookmarks_never_write(api, body):
    client, pool = api
    assert client.post("/v1/library/save", json=body).status_code == 400
    pool.fetchrow.assert_not_awaited()


def test_unknown_item_cannot_be_claimed_or_removed(api):
    client, pool = api
    pool.fetchrow.return_value = None
    item = {"id": "91cb3017-4297-4646-a73e-49aa7ceb9bc1", "kind": "study", "label": "BB", "text": "BB"}
    for action in ("save", "delete"):
        assert client.post("/v1/library/" + action, json=item).status_code == 404
        assert pool.fetchrow.await_args.args[1] == 17


def test_compose_only_binds_browser_services_to_loopback():
    import yaml
    from pathlib import Path
    services = yaml.safe_load((Path(__file__).parents[1] / "docker-compose.yml").read_text())["services"]
    for name, port in (("companion", 8079), ("review", 8080)):
        assert services[name]["ports"] == [f"127.0.0.1:{port}:8000"]


def test_companion_solves_are_local_to_one_operation(monkeypatch, tmp_path):
    from src.gtow import cache
    monkeypatch.setattr(cache, "_CACHE_DIR", tmp_path)
    monkeypatch.setattr(cache, "_mem", {})
    params = {"depth": 20}
    cache.put("spot_solution", params, {"answer": "owner"})
    with cache.operation_cache():
        assert cache.get("spot_solution", params) is cache.SENTINEL
        cache.put("spot_solution", params, {"answer": "private"})
        assert cache.get("spot_solution", params) == {"answer": "private"}
    with cache.operation_cache():
        assert cache.get("spot_solution", params) is cache.SENTINEL
    assert cache.get("spot_solution", params) == {"answer": "owner"}


@pytest.mark.integration
def test_slow_request_private_ticket_does_not_repeat_work(api, monkeypatch):
    from src.companion import api as service
    client, pool = api
    monkeypatch.setattr(service, "WAIT_SECONDS", 0)
    pool.fetch.return_value = []
    import threading
    import asyncio
    ready = threading.Event()
    release = threading.Event()

    async def slow(query, uid):
        ready.set()
        assert await asyncio.to_thread(release.wait, 5)
        return []

    pool.fetch.side_effect = slow
    try:
        response = client.post("/v1/training", json={})
        assert response.status_code == 202
        assert ready.wait(3)
        ticket = response.json()
        pool.fetchval.side_effect = None
        pool.fetchval.return_value = 999
        assert client.post("/v1/operations/result", json=ticket).status_code == 404
        pool.fetchval.return_value = 17
        release.set()
        monkeypatch.setattr(service, "WAIT_SECONDS", 3)
        assert client.post("/v1/operations/result", json=ticket).json()["slots"] == []
        assert client.post("/v1/operations/result", json=ticket).status_code == 404
        pool.fetch.assert_awaited_once()
    finally:
        release.set()
