"""Origin accepts only authenticated queue and browser events."""
from unittest.mock import AsyncMock
import pytest
from starlette.testclient import TestClient

from src import event_origin as origin

pytestmark = pytest.mark.integration


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("APW_ORIGIN_KEY", "o"*48)
    app = origin.create_app()
    app.state.pool = object()
    app.state.application = object()
    app.state.wizard = object()
    return TestClient(app)


def test_events_require_private_origin_and_valid_kind(client, monkeypatch):
    consume = AsyncMock()
    monkeypatch.setattr(origin.main, "process_event", consume)
    assert client.post("/v1/events", json={"kind":"ingest"}).status_code == 401
    client.headers["X-APW-Origin"] = "o"*48
    assert client.post("/v1/events", json={"kind":"anything"}).status_code == 400
    consume.assert_not_awaited()
    assert client.post("/v1/events", json={"kind":"ingest"}).text.strip() == "OK"
    consume.assert_awaited_once_with(client.app.state.application, {"kind":"ingest"})


@pytest.mark.parametrize("fail", [True, False])
def test_ticket_acknowledges_only_finished_work(client, monkeypatch, fail):
    consume = AsyncMock(side_effect=RuntimeError("private") if fail else None)
    monkeypatch.setattr(origin.api, "execute_operation", consume)
    client.headers["X-APW-Origin"] = "o"*48
    response = client.post("/v1/events", json={"kind":"operation","ticket":"ticket"})
    assert (response.text.strip() == "OK") is (not fail)
    assert "private" not in response.text
    consume.assert_awaited_once_with(client.app.state.pool, "ticket")


def test_queue_consumer_has_no_public_browser_routes(client):
    for path in ("/v1/training", "/v1/study/analyze", "/v1/drills/preview"):
        assert client.post(path, json={}).status_code == 404
