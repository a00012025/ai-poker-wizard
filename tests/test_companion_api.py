import hashlib
import hmac
from unittest.mock import AsyncMock

import pytest
from starlette.testclient import TestClient

from tests.companion_fixtures import create_app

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
        assert client.post("/v1/training", headers=headers, json={}).status_code == 401
    pool.fetch.assert_not_awaited()
    assert client.post("/v1/training", json={"user_id": 99}).json()["slots"] == []
    assert pool.fetch.await_args.args[1:] == (17,)


def test_compose_only_binds_browser_services_to_loopback():
    import yaml
    from pathlib import Path
    services = yaml.safe_load((Path(__file__).parents[1] / "docker-compose.yml").read_text())["services"]
    for host, port in ((8079, 8001), (8080, 8002)):
        assert [p for p in services["bot"]["ports"] if p.endswith(f":{port}")] == [f"127.0.0.1:{host}:{port}"]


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
