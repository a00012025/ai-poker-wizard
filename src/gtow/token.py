"""Per-user GTO Wizard access-token minting and in-memory caching."""
import hashlib
import json
import logging
import time

try:
    import requests
except ImportError:  # Browser-synchronized Workers never use the local exchange.
    requests = None

log = logging.getLogger(__name__)

API_BASE = "https://api.gtowizard.com"


class TokenExpiredError(Exception):
    """Raised when GTO Wizard tokens are expired and cannot be refreshed automatically."""
    pass


def _jwt_exp(token: str) -> int:
    """Extract exp from JWT without verification."""
    import base64
    payload = token.split(".")[1]
    payload += "=" * (-len(payload) % 4)
    return json.loads(base64.urlsafe_b64decode(payload))["exp"]


# ── Per-user token management ──
def _get_or_create_keypair() -> dict:
    from src.gtow.signing import generate_keypair_jwk
    return generate_keypair_jwk()


def exchange_access(refresh_token: str, signing_keypair: dict) -> tuple[str | None, str | None]:
    """Return the signed exchange result and error code without exposing the response body."""
    from src.gtow.signing import sign_refresh_request

    try:
        response = requests.post(
            f"{API_BASE}/v1/token/refresh/",
            data=json.dumps({"refresh": refresh_token}, separators=(",", ":")),
            headers=sign_refresh_request(refresh_token, signing_keypair),
            timeout=15,
        )
        if response.ok:
            return response.json()["access"], None
        log.warning("Token refresh failed: HTTP %s", response.status_code)
        return None, response.json().get("code")
    except Exception as exc:
        log.warning("Token refresh error: %s", type(exc).__name__)
        return None, None


def _refresh_access(refresh_token: str, signing_keypair: dict) -> str | None:
    """Credential stores accept only the minted access token."""
    return exchange_access(refresh_token, signing_keypair)[0]



_user_token_cache: dict[int, tuple[str, float, str]] = {}


_user_keypair_cache: dict[int, dict] = {}  # user_id -> signing_keypair


def get_user_access_token(user_id: int, refresh_token: str) -> str:
    """Get a valid access token for a specific user, refreshing if needed.

    Raises TokenExpiredError if the refresh token is invalid/expired.
    """
    refresh_fingerprint = hashlib.sha256(refresh_token.encode()).hexdigest()
    cached = _user_token_cache.get(user_id)
    # Use browser/session access until its real expiry. Refreshing early creates
    # an avoidable GTOW session.
    if cached and cached[1] > time.time() and cached[2] == refresh_fingerprint:
        return cached[0]

    keypair = _user_keypair_cache.get(user_id)
    if keypair is None:
        keypair = _get_or_create_keypair()
        _user_keypair_cache[user_id] = keypair

    access = _refresh_access(refresh_token, keypair)
    if not access:
        # Evict stale cache entry
        _user_token_cache.pop(user_id, None)
        raise TokenExpiredError(
            "GTO Wizard token 已過期，請重新點擊書籤工具並貼上 /settoken 指令。"
        )

    _user_token_cache[user_id] = (access, _jwt_exp(access), refresh_fingerprint)
    return access


def invalidate_user_token(user_id: int):
    """Remove cached access token for a user (e.g. on logout)."""
    _user_token_cache.pop(user_id, None)
