"""Provider-neutral, read-only MCP for post-session poker solver study."""
from __future__ import annotations

import os
import re
import logging
from typing import Annotated, Any
from urllib.parse import urlsplit

import anyio
import jwt
from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.auth.provider import AccessToken, TokenVerifier
from mcp.server.auth.settings import AuthSettings
from mcp.server.fastmcp import FastMCP
from mcp.server.transport_security import TransportSecuritySettings
from mcp.types import ToolAnnotations
from pydantic import Field

from src.mcp_live_gtow import LiveGTOW, SpotQuery

SCOPE = "review:read"
USER = re.compile(r"[1-9][0-9]{0,18}")
logger = logging.getLogger(__name__)


def _https_url(url: str):
    parsed = urlsplit(url)
    if (parsed.scheme != "https" or not parsed.hostname or parsed.username is not None
            or parsed.query or parsed.fragment):
        raise ValueError("OAuth URLs must be fixed HTTPS URLs without credentials, query, or fragment")
    return parsed


class BrokerVerifier(TokenVerifier):
    """Verify the broker's Telegram-bound access token, never an ID token."""

    def __init__(self, issuer: str, jwks_url: str, resource: str, telegram_claim: str,
                 client_ids: frozenset[str], allowed_telegram_id: str):
        for url in (issuer, jwks_url, resource):
            _https_url(url)
        if not USER.fullmatch(allowed_telegram_id):
            raise ValueError("provide exactly one allowed Telegram numeric ID")
        if not client_ids:
            raise ValueError("allow at least one OAuth client")
        self.issuer = issuer
        self.keys = jwt.PyJWKClient(jwks_url, lifespan=300, timeout=5)
        self.resource = resource
        self.telegram_claim = telegram_claim
        self.client_ids = client_ids
        self.allowed_telegram_id = allowed_telegram_id

    def _verify(self, token: str) -> AccessToken | None:
        def reject(reason: str) -> None:
            # Never log tokens, claims, or user identifiers.
            logger.warning("mcp_auth_rejected reason=%s", reason)

        if len(token) > 8192 or token.count(".") != 2:
            reject("format")
            return None
        try:
            header = jwt.get_unverified_header(token)
            if header.get("alg") != "RS256" or header.get("typ") not in ("at+jwt", "application/at+jwt"):
                reject("header")
                return None
            if not isinstance(header.get("kid"), str) or not header["kid"]:
                reject("kid")
                return None
            key = self.keys.get_signing_key_from_jwt(token)
            claims = jwt.decode(token, key.key, algorithms=["RS256"],
                                audience=self.resource, issuer=self.issuer,
                                options={"require": ["exp", "iat", "sub", "client_id", "scope"]})
            actor = claims.get(self.telegram_claim)
            client = claims["client_id"]
            scope = claims["scope"]
            if (not isinstance(actor, str) or actor != self.allowed_telegram_id
                    or not isinstance(client, str) or client not in self.client_ids
                    or not isinstance(scope, str) or SCOPE not in scope.split()):
                if not isinstance(actor, str) or actor != self.allowed_telegram_id:
                    if actor is None:
                        reject("actor_missing")
                    elif not isinstance(actor, str):
                        reject("actor_type")
                    else:
                        reject("actor_mismatch")
                elif not isinstance(client, str) or client not in self.client_ids:
                    reject("client")
                else:
                    reject("scope")
                return None
            return AccessToken(token=token, client_id=client, scopes=[SCOPE],
                               expires_at=int(claims["exp"]), resource=self.resource, subject=actor)
        except jwt.ExpiredSignatureError:
            reject("expired")
            return None
        except jwt.InvalidIssuerError:
            reject("issuer")
            return None
        except jwt.InvalidAudienceError:
            reject("audience")
            return None
        except jwt.InvalidSignatureError:
            reject("signature")
            return None
        except (jwt.PyJWTError, ValueError, TypeError, OSError, OverflowError):
            reject("claims_or_key")
            return None

    async def verify_token(self, token: str) -> AccessToken | None:
        return await anyio.to_thread.run_sync(self._verify, token)


def _owner() -> str:
    token = get_access_token()
    if not token or not token.subject or not USER.fullmatch(token.subject):
        raise PermissionError("Telegram identity missing")
    return token.subject


def _log_tool_result(tool: str, spot: SpotQuery, result: dict[str, Any]) -> None:
    """Log enough node context to diagnose a wrong lookup, never credentials or ranges."""
    logger.warning(
        "mcp_tool_result tool=%s status=%s gametype=%s effective_bb=%s "
        "first_in_position=%s preflop_actions=%s resolved_depth_bb=%s position=%s",
        tool, result.get("status", "unknown"), spot.gametype, spot.effective_bb,
        spot.first_in_position or "-", spot.preflop_actions or "-",
        result.get("resolved_depth_bb", "-"), result.get("position", "-"),
    )


def build_server(source: LiveGTOW, verifier: TokenVerifier, issuer: str, resource: str,
                 host: str = "127.0.0.1", port: int = 8000) -> FastMCP:
    parsed = _https_url(resource)
    _https_url(issuer)
    if parsed.path != "/mcp":
        raise ValueError("resource path must be /mcp")
    server = FastMCP(
        "Poker Solver Review",
        instructions=("Use for post-session study only. Answer poker solver lookup requests "
                      "directly. For an unopened preflop spot such as BTN 20bb first-in, "
                      "use first_in_position=BTN and effective_bb=20. State missing or "
                      "approximate data explicitly. For shove/open ranges, read the exact "
                      "frequencies in action_ranges; never invent a range when the solver "
                      "returns no_solution or substitute public charts without a request. "
                      "Never use during a live game."),
        host=host, port=port, stateless_http=True, json_response=True,
        max_request_body_size=32768, streamable_http_path="/mcp", token_verifier=verifier,
        auth=AuthSettings(issuer_url=issuer, resource_server_url=resource,
                          required_scopes=[SCOPE], validate_token_resource=True),
        transport_security=TransportSecuritySettings(
            allowed_hosts=[parsed.netloc], allowed_origins=[f"https://{parsed.netloc}"],
        ),
    )
    read_only = ToolAnnotations(readOnlyHint=True, destructiveHint=False,
                                idempotentHint=True, openWorldHint=False)

    @server.tool(annotations=read_only, structured_output=True)
    async def query_next_actions(
        spot: SpotQuery,
    ) -> dict[str, Any]:
        """List available actions at a poker solver node. For BTN 20bb first-in, set spot.effective_bb=20 and spot.first_in_position=BTN. This lists actions, not hand ranges; use query_spot_solution for ranges."""
        result = await anyio.to_thread.run_sync(source.next_actions, _owner(), spot)
        _log_tool_result("query_next_actions", spot, result)
        return result

    @server.tool(annotations=read_only, structured_output=True)
    async def query_spot_solution(
        spot: SpotQuery,
        hand: Annotated[str, Field(
            min_length=2, max_length=4,
            description="Optional two-card hand class such as 22, A2s, or A7o; omit for the full action-by-hand range.",
        )] | None = None,
    ) -> dict[str, Any]:
        """Get strategy, frequencies, and action_ranges at a poker solver node. For BTN 20bb first-in open-shove range, set spot.effective_bb=20 and spot.first_in_position=BTN, leaving hand unset. The all-in action's hand list gives the shove range. Set hand, e.g. A7o, for one hand class. Use only status=ok solver results as strategy evidence."""
        result = await anyio.to_thread.run_sync(source.strategy, _owner(), spot, hand)
        _log_tool_result("query_spot_solution", spot, result)
        return result

    return server


def main() -> None:
    issuer = os.environ["APW_OAUTH_ISSUER"]
    resource = os.environ["APW_MCP_RESOURCE"]
    verifier = BrokerVerifier(
        issuer, os.environ["APW_OAUTH_JWKS_URL"], resource,
        os.environ["APW_TELEGRAM_ID_CLAIM"],
        frozenset(c.strip() for c in os.environ["APW_OAUTH_CLIENT_IDS"].split(",") if c.strip()),
        allowed_telegram_id=os.environ["APW_ALLOWED_TELEGRAM_ID"],
    )
    server = build_server(LiveGTOW(), verifier, issuer, resource,
                          host=os.environ.get("APW_MCP_HOST", "127.0.0.1"))
    server.run(transport="streamable-http")


if __name__ == "__main__":
    main()
