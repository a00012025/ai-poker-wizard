"""Regression coverage for browser-first GTOW credential handling."""

from __future__ import annotations

import base64
import json
import threading
from unittest.mock import Mock

import pytest




def _jwt(*, exp: int, iat: int | None = None, marker: str = "token") -> str:
    payload = {"exp": exp, "marker": marker}
    if iat is not None:
        payload["iat"] = iat
    encoded = base64.urlsafe_b64encode(
        json.dumps(payload, separators=(",", ":")).encode()
    ).rstrip(b"=").decode()
    return f"eyJhbGciOiJub25lIn0.{encoded}.signature"


class _FakeStore:
    def __init__(self, bundle):
        self.bundle = bundle
        self.lock = threading.Lock()
        self.refresh_calls = 0
        self.generated_keypairs = 0

    def load(self, user_id):
        assert user_id == 42
        return self.bundle

    def refresh_if_expired(self, user_id, *, now, refresh_fn, keypair_factory):
        with self.lock:
            if self.bundle.access_token and self.bundle.access_exp > now:
                return self.bundle
            self.refresh_calls += 1
            keypair = self.bundle.signing_keypair
            if keypair is None:
                self.generated_keypairs += 1
                keypair = keypair_factory()
            access = refresh_fn(self.bundle.refresh_token, keypair)
            self.bundle = self.bundle.with_backend_access(
                access_token=access,
                access_exp=float(json.loads(base64.urlsafe_b64decode(
                    access.split(".")[1] + "=="))["exp"]),
                signing_keypair=keypair,
            )
            return self.bundle


def test_browser_access_is_used_until_actual_expiry_without_refreshing():
    """A browser access token remains authoritative until its real JWT exp."""
    from src.gtow.credentials import CredentialProvider, SessionBundle

    now = 1_000.0
    access = _jwt(exp=1001, iat=900, marker="browser")
    store = _FakeStore(SessionBundle(
        user_id=42,
        refresh_token="refresh",
        access_token=access,
        access_exp=1001,
        client_id="browser-client",
        signing_keypair=None,
        access_source="extension",
    ))
    refreshed = []
    provider = CredentialProvider(
        store=store,
        now=lambda: now,
        refresh_fn=lambda *_args: refreshed.append(True),
        keypair_factory=lambda: {"privateJwk": {}, "publicJwk": {}},
    )

    credentials = provider.get(42)

    assert credentials.access_token == access
    assert credentials.client_id == "browser-client"
    assert refreshed == []
    assert store.refresh_calls == 0


def test_expired_access_refreshes_once_with_one_stable_keypair():
    """Concurrent expired readers single-flight and persist one backend keypair."""
    from src.gtow.credentials import CredentialProvider, SessionBundle

    now = 2_000.0
    expired = _jwt(exp=1999, marker="expired")
    minted = _jwt(exp=2600, iat=2000, marker="backend")
    store = _FakeStore(SessionBundle(
        user_id=42,
        refresh_token="refresh",
        access_token=expired,
        access_exp=1999,
        client_id="browser-client",
        signing_keypair=None,
        access_source="extension",
    ))
    provider = CredentialProvider(
        store=store,
        now=lambda: now,
        refresh_fn=lambda refresh, keypair: minted,
        keypair_factory=lambda: {
            "privateJwk": {"d": "stable"},
            "publicJwk": {"x": "stable"},
        },
    )
    results = []
    threads = [
        threading.Thread(target=lambda: results.append(provider.get(42)))
        for _ in range(8)
    ]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()

    assert {result.access_token for result in results} == {minted}
    assert store.refresh_calls == 1
    assert store.generated_keypairs == 1
    assert store.bundle.signing_keypair["privateJwk"]["d"] == "stable"
    assert store.bundle.access_source == "backend_refresh"


def test_unexpired_401_is_not_allowed_to_force_refresh():
    """A 401 cannot manufacture a second session while JWT exp is still valid."""
    from src.gtow.credentials import access_is_expired

    token = _jwt(exp=5000, marker="revoked")
    assert not access_is_expired(token, access_exp=5000, now=4999.9)
    assert access_is_expired(token, access_exp=5000, now=5000.0)


def test_unexpired_401_can_reload_new_browser_access_without_refresh():
    """A replacement browser bundle recovers 401 without creating a session."""
    from src.gtow.credentials import CredentialProvider, SessionBundle

    old = _jwt(exp=5000, iat=4000, marker="old")
    new = _jwt(exp=5100, iat=4100, marker="new")
    store = _FakeStore(SessionBundle(
        user_id=42,
        refresh_token="refresh",
        access_token=new,
        access_exp=5100,
        client_id="new-browser-client",
        signing_keypair=None,
        access_source="extension",
    ))
    provider = CredentialProvider(store=store, now=lambda: 4500)

    replacement = provider.reload_if_changed(42, previous_access=old)

    assert replacement.access_token == new
    assert replacement.client_id == "new-browser-client"
    assert store.refresh_calls == 0


@pytest.fixture(params=["solver", "analyze"])
def api_request(request, monkeypatch):
    """Exercise real authorization at each HTTP boundary with no live transport."""
    from src.gtow import api as gto_api
    from src.gtow import analyze_api as analyze

    transport = Mock(return_value=Mock(status_code=200, content=b"{}"))
    monkeypatch.setattr(gto_api, "_thread_local", threading.local())
    monkeypatch.setattr(gto_api._session(), "get", transport)
    monkeypatch.setattr("requests.request", transport)
    monkeypatch.setattr(analyze, "get_client_id", lambda: "cli")
    if request.param == "solver":
        return lambda: gto_api._get_with_retry("https://example.org", {}), transport
    return lambda: analyze.hand_detail("hand", throttle=False), transport


@pytest.mark.integration
def test_bot_without_request_identity_never_sends_owner_credentials(api_request, monkeypatch):
    from src.gtow.credentials import CredentialUnavailable

    call, transport = api_request
    monkeypatch.setenv("POKER_BOT_PROCESS", "1")
    monkeypatch.setenv("GTOW_ACCESS_TOKEN", _jwt(exp=4102444800))
    monkeypatch.setenv("GTOW_USER_ID", "99")
    monkeypatch.setattr("src.gtow.credentials.get_synced_credentials", Mock())
    with pytest.raises(CredentialUnavailable):
        call()
    transport.assert_not_called()


@pytest.mark.integration
def test_unexpired_401_uses_only_new_synced_browser_session(api_request, monkeypatch):
    from src.gtow import credentials as auth

    call, transport = api_request
    monkeypatch.delenv("POKER_BOT_PROCESS", raising=False)
    monkeypatch.setenv("GTOW_USER_ID", "42")
    old = _jwt(exp=4102444800, marker="old")
    new = _jwt(exp=4102444800, marker="new")
    store = _FakeStore(auth.SessionBundle(42, "refresh", old, 4102444800, "a", None, "extension"))
    monkeypatch.setattr(auth, "_provider", auth.CredentialProvider(store=store))

    def respond(*args, headers, **kwargs):
        if headers["authorization"] == f"Bearer {old}":
            store.bundle = auth.SessionBundle(42, "refresh", new, 4102444800, "b", None, "extension")
            return Mock(status_code=401)
        assert headers["authorization"] == f"Bearer {new}"
        assert headers["gwclientid"] == "b"
        return Mock(status_code=200)

    transport.side_effect = respond
    call()
    assert transport.call_count == 2 and store.refresh_calls == 0


def test_solver_worker_isolates_credentials_even_when_lookup_fails(monkeypatch):
    import asyncio
    from types import SimpleNamespace
    from src.gtow import api

    async def inline(fn):
        return fn()

    monkeypatch.setattr(asyncio, "to_thread", inline)
    lookup = Mock(side_effect=[SimpleNamespace(access_token="test", client_id="device"), ValueError()])
    monkeypatch.setattr("src.gtow.credentials.get_user_credentials", lookup)
    with api.token_scope("outer", "existing", 1):
        assert asyncio.run(api.run_with_user_token(7, "r", api.current_identity)) == ("test", "device", 7)
        assert asyncio.run(api.run_with_user_token(None, None, api.current_identity)) == (None, None, None)
        with pytest.raises(ValueError):
            asyncio.run(api.run_with_user_token(7, "r", api.current_identity))
        assert api.current_identity() == ("outer", "existing", 1)


@pytest.mark.integration
@pytest.mark.parametrize("expired", [False, True])
def test_owner_refresh_command_rechecks_persistence_without_printing_credentials(monkeypatch, capsys, expired):
    from scripts import refresh_owner_access
    from src.gtow import credentials

    original = _jwt(exp=10 if expired else 9999999999)
    renewed = _jwt(exp=9999999999, marker="private-access")
    store = _FakeStore(credentials.SessionBundle(
        42, "private-refresh", original, 10 if expired else 9999999999,
        "private-client", {"private": "private-key"}, "extension"))
    provider = credentials.CredentialProvider(store=store, refresh_fn=lambda *_: renewed)
    monkeypatch.setattr(credentials, "_provider", provider)
    monkeypatch.setattr(credentials, "PostgresCredentialStore", lambda _: store)
    monkeypatch.setenv("SUPABASE_CONN", "private-dsn")
    monkeypatch.setenv("OWNER_CHAT_ID", "42")
    monkeypatch.setenv("GTOW_USER_ID", "99")
    assert refresh_owner_access.main([]) == 0
    assert store.refresh_calls == int(expired)
    assert store.bundle.access_token == (renewed if expired else original)
    output = capsys.readouterr()
    assert store.bundle.access_source in output.out
    for value in ("private", renewed, original):
        assert value not in output.out + output.err


def test_owner_refresh_command_redacts_database_errors(monkeypatch, capsys):
    from scripts import refresh_owner_access
    from src.gtow import credentials
    monkeypatch.setenv("OWNER_CHAT_ID", "42")
    monkeypatch.setenv("SUPABASE_CONN", "not-a-connection")
    monkeypatch.setattr(credentials, "PostgresCredentialStore", Mock(side_effect=RuntimeError("sensitive")))
    assert refresh_owner_access.main([]) != 0
    assert "sensitive" not in capsys.readouterr().err
