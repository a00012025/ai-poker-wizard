"""Manual GTOW binding within one member-scoped Worker transaction."""

import hashlib
import json
from datetime import datetime, timezone

from src.gtow.token import valid_token_times


async def bind_refresh(pool, uid, refresh, exchange) -> str:
    try:
        refresh_iat, _ = valid_token_times(refresh, "refresh")
    except ValueError:
        return "rejected"
    if pool.uid != uid:
        raise PermissionError("Wrong Telegram user scope")
    fingerprint = hashlib.sha256(refresh.encode()).hexdigest()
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
        if row:
            expiry = row["gto_access_token_exp"]
            if expiry and expiry > datetime.now(timezone.utc):
                return "unchanged" if row["gto_refresh_token_fingerprint"] == fingerprint else "active"

        stored = row and row["gto_backend_signing_keypair"]
        access, keypair, code = await exchange(refresh, json.loads(stored) if stored else None)
        if not access or not keypair:
            return "FORCED_LOGOUT" if code == "FORCED_LOGOUT" else "rejected"
        try:
            access_iat, access_exp = valid_token_times(access, "access")
        except ValueError:
            return "rejected"

        if not row:
            await conn.execute("INSERT INTO users(user_id) VALUES ($1) ON CONFLICT DO NOTHING", uid)
        await conn.execute(
            """UPDATE users SET
                   gto_refresh_token=$2, gto_refresh_token_fingerprint=$3,
                   gto_refresh_token_iat=to_timestamp($4),
                   gto_access_token=$5, gto_access_token_fingerprint=$6,
                   gto_access_token_iat=to_timestamp($7), gto_access_token_exp=to_timestamp($8),
                   gto_backend_signing_keypair=$9::jsonb, gto_client_id=NULL,
                   gto_access_token_source='backend_refresh',
                   gto_session_observed_at=NOW(), gto_token_synced_at=NOW()
               WHERE user_id=$1""",
            uid, refresh, fingerprint, refresh_iat.timestamp(),
            access, hashlib.sha256(access.encode()).hexdigest(),
            access_iat.timestamp(), access_exp.timestamp(), json.dumps(keypair),
        )
        return "saved"
