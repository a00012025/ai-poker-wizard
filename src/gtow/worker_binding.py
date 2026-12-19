"""Manual and automatic GTOW renewal in a member-scoped Worker transaction."""

from contextlib import asynccontextmanager
from datetime import datetime, timezone
import hashlib
import json

from src.gtow.token import valid_token_times


@asynccontextmanager
async def _locked_session(pool, uid):
    if pool.uid != uid:
        raise PermissionError("Wrong Telegram user scope")
    async with pool.acquire() as conn:
        # Serialize with extension sync and the local credential provider.
        await conn.execute(
            "SELECT pg_advisory_xact_lock(hashtextextended('gtow-session:' || $1::text, 0))",
            str(uid),
        )
        row = await conn.fetchrow(
            """SELECT gto_refresh_token_fingerprint, gto_access_token_exp,
                      gto_backend_signing_keypair
               FROM users WHERE user_id=$1 FOR UPDATE""",
            uid,
        )
        yield conn, row


def _access(token, client, expiry):
    return {"token": token, "client": client, "expiry": int(expiry.timestamp() * 1000)}


def _refresh_iat(refresh):
    try:
        return valid_token_times(refresh, "refresh")[0]
    except ValueError:
        return None


async def renew_access(pool, uid, exchange) -> dict | None:
    async with _locked_session(pool, uid) as (conn, row):
        if not row:
            return None
        session = await conn.fetchrow("SELECT * FROM private.gtow_renewal()")
        if not session:
            return None
        if session["access_token"]:
            return _access(session["access_token"], session["client_id"], row["gto_access_token_exp"])
        refresh = session["refresh_token"]
        if not _refresh_iat(refresh):
            return None
        _, access = await _exchange(conn, uid, row, refresh, exchange)
        return access


async def bind_refresh(pool, uid, refresh, exchange) -> str:
    refresh_iat = _refresh_iat(refresh)
    if not refresh_iat:
        return "rejected"
    async with _locked_session(pool, uid) as (conn, row):
        if row:
            expiry = row["gto_access_token_exp"]
            if expiry and expiry > datetime.now(timezone.utc):
                fingerprint = hashlib.sha256(refresh.encode()).hexdigest()
                return "unchanged" if row["gto_refresh_token_fingerprint"] == fingerprint else "active"
        status, _ = await _exchange(conn, uid, row, refresh, exchange, binding_iat=refresh_iat)
        return status


async def _exchange(conn, uid, row, refresh, exchange, *, binding_iat=None):
    stored = row and row["gto_backend_signing_keypair"]
    access, keypair, code = await exchange(refresh, json.loads(stored) if stored else None)
    if not access or not keypair:
        return ("FORCED_LOGOUT" if code == "FORCED_LOGOUT" else "rejected"), None
    try:
        access_iat, access_exp = valid_token_times(access, "access")
    except ValueError:
        return "rejected", None

    # Only explicit binding may fire the schedule-enrollment trigger.
    binding = ""
    args = ()
    if binding_iat:
        if not row:
            await conn.execute("INSERT INTO users(user_id) VALUES ($1) ON CONFLICT DO NOTHING", uid)
        binding = """gto_refresh_token=$7, gto_refresh_token_fingerprint=$8,
                     gto_refresh_token_iat=to_timestamp($9), gto_token_synced_at=NOW(),"""
        args = (refresh, hashlib.sha256(refresh.encode()).hexdigest(), binding_iat.timestamp())
    await conn.execute(
        f"""UPDATE users SET {binding}
               gto_access_token=$2, gto_access_token_fingerprint=$3,
               gto_access_token_iat=to_timestamp($4), gto_access_token_exp=to_timestamp($5),
               gto_backend_signing_keypair=$6::jsonb, gto_client_id=NULL,
               gto_access_token_source='backend_refresh', gto_session_observed_at=NOW()
           WHERE user_id=$1""",
        uid, access, hashlib.sha256(access.encode()).hexdigest(),
        access_iat.timestamp(), access_exp.timestamp(), json.dumps(keypair), *args,
    )
    return "saved", _access(access, None, access_exp)
