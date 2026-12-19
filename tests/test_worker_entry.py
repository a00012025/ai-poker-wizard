"""The Python service binding authenticates dispatch before reading a payload."""
import asyncio
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest


@pytest.mark.integration
def test_private_worker_rejects_unsigned_requests_without_reading_them(monkeypatch):

    consumed = AsyncMock(return_value=(200, {"next": None}))
    monkeypatch.setitem(sys.modules, "_handler", SimpleNamespace(dispatch=consumed))
    monkeypatch.setitem(sys.modules, "workers", SimpleNamespace(
        WorkerEntrypoint=object, Response=lambda text, status, **kwargs: status, fetch=None))
    monkeypatch.setattr("logging.disable", lambda *_: None)
    path = Path(__file__).parents[1] / "cloudflare" / "entry.py"
    spec = spec_from_file_location("worker_entry", path)
    entry = module_from_spec(spec)
    spec.loader.exec_module(entry)
    runtime = entry.Default()
    runtime.env = SimpleNamespace(APW_HAND_KEY="private-key")
    request = SimpleNamespace(text=AsyncMock(return_value='{"path":"jobs/ingest"}'))
    for method, key in (("POST", ""), ("POST", "wrong"), ("GET", "private-key")):
        request.method = method
        request.headers = {"X-APW-Hands": key}
        assert asyncio.run(runtime.fetch(request)) == 403
    request.text.assert_not_awaited()
    consumed.assert_not_awaited()
    request.method = "POST"
    assert asyncio.run(runtime.fetch(request)) == 200
    consumed.assert_awaited_once_with({"path": "jobs/ingest"}, None, runtime.env)


@pytest.mark.integration
def test_scheduled_jobs_require_matching_delivery_identity_and_access():
    from src.worker_events import run

    for uid, access in ((21, {"token": "fixture"}), (42, None)):
        status, result = asyncio.run(run(
            {"path": "jobs/weekly", "body": {"uid": 42}, "uid": uid, "access": access},
            SimpleNamespace(OWNER_CHAT_ID="42"), None, None))
        assert status == 403 and result == {}


@pytest.mark.integration
def test_private_telegram_identity_checked_even_without_provider_access():
    from src.worker_events import run

    payload = {"update_id": 5, "message": {"from": {"id": 7}, "chat": {"id": 7, "type": "private"},
                                           "text": "/help"}}
    status, _ = asyncio.run(run({"uid": 8, "path": "telegram/update", "body": payload},
                                SimpleNamespace(OWNER_CHAT_ID="42"), None, None))
    assert status == 403


@pytest.mark.integration
@pytest.mark.parametrize("uid,source,linked,status", [
    (72, "telegram", True, 200), (72, "telegram", False, 200),
    (73, "telegram", True, 403), (72, None, True, 403),
])
def test_only_matching_bot_ingest_may_attempt_renewal(uid, source, linked, status):
    import json
    import time
    from tests.test_token_sync import _jwt
    from src.gtow.worker import Provider
    from src.worker_events import run

    now = int(time.time())
    refresh = _jwt({"iat": now, "exp": now + 7200})
    access = _jwt({"iat": now, "exp": now + 900})

    class RenewalSQL:
        async def openMember(self, key, member):
            assert key == "fixture" and member == 72
            return self

        async def finish(self, commit):
            assert commit

        async def memberQuery(self, key, member, sql, args):
            assert key == "fixture" and member == 72
            return await self.query(sql, args)

        async def query(self, sql, args):
            row = {}
            if linked and "FROM users" in sql:
                row = {"gto_backend_signing_keypair": None}
            elif linked and "private.gtow_renewal" in sql:
                row = {"refresh_token": refresh, "access_token": None}
            return json.dumps({"status": "OK", "fields": [[key, 25] for key in row],
                               "rows": [list(row.values())] if row else []})

    env = SimpleNamespace(SQL=RenewalSQL(), APW_DB_KEY="fixture")
    body = {"kind": "ingest", "uid": uid, "source": source}
    event = {"uid": 72, "path": "jobs/ingest", "body": body, "access": None}
    services = SimpleNamespace(exchange_gtow=AsyncMock(return_value=(access, {"fixture": True}, None)))
    actual, result = asyncio.run(run(event, env, services, Provider(None, None)))
    assert actual == status
    if linked and status == 200:
        services.exchange_gtow.assert_awaited_once_with(refresh, None)
        assert result == {"next": None}
    else:
        assert result == ({"deferred": True} if status == 200 else {})
        services.exchange_gtow.assert_not_awaited()
