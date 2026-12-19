from unittest.mock import MagicMock, patch
from pathlib import Path
import base64
import json
import time

import pytest

from src.gtow.token_sync import (
    PAIR_CODE_LENGTH,
    generate_pair_code,
    get_sync_pepper,
    hash_pair_code,
    normalize_pair_code,
    short_device_id,
)


def test_pair_code_is_grouped_and_normalizable():
    code = generate_pair_code()
    assert len(normalize_pair_code(code)) == PAIR_CODE_LENGTH
    assert code.count("-") == 2
    assert normalize_pair_code(code) == normalize_pair_code(code.lower())


def test_pair_code_hash_normalizes_input_but_depends_on_secret():
    code = "ABCD-EFGH-JKLM"
    expected = hash_pair_code(code, "x" * 32)
    assert hash_pair_code("abcd efgh jklm", "x" * 32) == expected
    assert hash_pair_code(code, "y" * 32) != expected


def test_sync_pepper_rejects_weak_configuration(monkeypatch):
    monkeypatch.setenv("GTOW_SYNC_PEPPER", "short")
    with pytest.raises(RuntimeError):
        get_sync_pepper()


def test_short_device_id():
    assert short_device_id("12345678-abcd-efab-cdef-1234567890ab") == "12345678"


def _jwt(payload: dict) -> str:
    encoded = (
        base64.urlsafe_b64encode(json.dumps(payload).encode()).rstrip(b"=").decode()
    )
    return f"eyJhbGciOiJub25lIn0.{encoded}.signature"


def test_user_access_cache_is_invalidated_when_refresh_token_rotates(monkeypatch):
    from src.gtow import token as gto_token

    refresh_a = _jwt({"iat": 1, "exp": int(time.time()) + 3600, "jti": "a"})
    refresh_b = _jwt({"iat": 2, "exp": int(time.time()) + 3600, "jti": "b"})
    access_a = _jwt({"exp": int(time.time()) + 1800, "jti": "access-a"})
    access_b = _jwt({"exp": int(time.time()) + 1800, "jti": "access-b"})
    monkeypatch.setattr(gto_token, "_user_token_cache", {})
    monkeypatch.setattr(gto_token, "_user_keypair_cache", {})
    with patch.object(
        gto_token, "_get_or_create_keypair", return_value={}
    ), patch.object(
        gto_token, "_refresh_access", side_effect=[access_a, access_b]
    ) as refresh:
        assert gto_token.get_user_access_token(42, refresh_a) == access_a
        assert gto_token.get_user_access_token(42, refresh_a) == access_a
        assert gto_token.get_user_access_token(42, refresh_b) == access_b
        assert refresh.call_count == 2


@pytest.mark.parametrize("command_tag,expected", [("INSERT 0 1", True), ("INSERT 0 0", False)])
def test_manual_token_save_reports_whether_candidate_was_accepted(command_tag, expected):
    import asyncio
    from src.database import Database

    token = _jwt({"iat": int(time.time()), "exp": int(time.time()) + 3600})
    database = Database()
    database.pool = MagicMock()
    connection = database.pool.acquire.return_value.__aenter__.return_value
    connection.execute.return_value = command_tag
    assert asyncio.run(database.save_user_gto_token(42, token)) is expected


@pytest.mark.integration
def test_session_bundle_edge_and_database_contract():
    """The extension and Edge function must agree with the privileged RPC contract."""
    import re

    extension = Path("chrome-extension")
    background = (extension / "background.js").read_text()
    assert "REMOTE_STATUS" in (extension / "popup.js").read_text() and "REMOTE_STATUS" in background
    unpair = background.split("async function unpairDevice", 1)[1].split("async function", 1)[0]
    assert "DELETE" in unpair and not re.search(r"\.catch\(\s*\(\)\s*=>\s*\{\s*\}\s*\)", unpair)

    edge = Path("supabase/functions/gtow-sync/handler.ts").read_text()
    assert re.search(r"parseAccessToken\(\s*body.access_token,\s*body.access_exp", edge)
    assert re.search(r"parseClientId\(\s*body.gwclientid", edge)
    sql = Path("supabase/migrations/20260731000000_gtow_session_bundle.sql").read_text()
    assert "sync_gtow_session_bundle" in edge and "validateWithGtow" not in edge
    for error in ("DEVICE_LOOKUP_FAILED", "GTOW_SESSION_BUNDLE_REQUIRED", "ACCESS_TOKEN_INVALID", "GWCLIENTID_INVALID"):
        assert error in edge
    for error in ("STALE_ACCESS_TOKEN", "CONFLICTING_ACCESS_TOKEN"):
        assert error in edge and error in sql
    columns = dict(re.findall(r"ADD COLUMN IF NOT EXISTS\s+(gto_\w+)\s+(\w+)", sql, re.I))
    assert columns.items() >= {
        "gto_access_token": "text", "gto_access_token_fingerprint": "text",
        "gto_access_token_iat": "timestamptz", "gto_access_token_exp": "timestamptz",
        "gto_client_id": "text", "gto_session_observed_at": "timestamptz",
        "gto_access_token_source": "text", "gto_backend_signing_keypair": "jsonb",
    }.items()
    assert re.search(r"pg_advisory_xact_lock\s*\(\s*hashtextextended\s*\(\s*'gtow-session:'", sql)
    rpc = r"ON\s+FUNCTION\s+public\.sync_gtow_session_bundle\s*\([^)]*\)"
    assert re.search(r"REVOKE\s+ALL\s+" + rpc + r"\s+FROM\s+PUBLIC,\s*anon,\s*authenticated", sql, re.I)
    assert re.search(r"GRANT\s+EXECUTE\s+" + rpc + r"\s+TO\s+service_role,\s*postgres", sql, re.I)
    events = re.findall(r"INSERT\s+INTO\s+public\.gtow_token_sync_events\b[^;]+", sql, re.I)
    assert events and not re.search(r"\bp_(access|refresh)_token\b", " ".join(events))
