"""Provider-neutral, read-only MCP for post-session poker solver study."""
from __future__ import annotations

import json
import logging
import os
from functools import partial, wraps
from typing import Annotated, Any, Callable, Literal
from urllib.parse import urlsplit

import anyio
import asyncpg
import jwt
from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.auth.provider import AccessToken, TokenVerifier
from mcp.server.auth.settings import AuthSettings
from mcp.server.fastmcp import FastMCP
from mcp.server.fastmcp.exceptions import ToolError
from mcp.server.transport_security import TransportSecuritySettings
from mcp.types import ImageContent, TextContent, ToolAnnotations
from pydantic import Field

from src.post_session.argument_errors import UNKNOWN_TOOL_HINT, ToolHint, tool_hint
from src.post_session.access import is_telegram_id
from src.post_session.live_gtow import LiveGTOW, SpotQuery
from src.post_session.hand_analysis import HandAnalysisService
from src.post_session.worker_nodes import NodeTools, TOOLS
from src.post_session.guide import coaching_guide, guide_schema
from src.post_session.eligibility import POST_SESSION_ONLY, in_play
from src.post_session.study_tools import (
    VideoConcept, VideoExample, VideoFormat, VideoLimit, VideoQuery, video_results,
)
from src.post_session.range_ui import RANGE_UI_HTML, RANGE_UI_URI
from src.strategy.embeddings import embed_texts
from src.strategy.taxonomy import SITES, STUDY_TAGS

SCOPE = "review:read"
logger = logging.getLogger(__name__)


def _discovery_schema(schema, *, spot=False, fields=False):
    """Keep field constraints inline. Repeated node examples live on the spot_fields page."""
    if isinstance(schema, list):
        return [_discovery_schema(item, spot=spot) for item in schema]
    if not isinstance(schema, dict):
        return schema
    result = {}
    for name, value in schema.items():
        if not fields and (name == "title" or (spot and name == "description")):
            continue
        node = name in {"SpotQuery", "ReportSpot"}
        result[name] = _discovery_schema(value, spot=spot or node, fields=name in {"properties", "$defs"})
        if node:
            result[name]["description"] = (
                "Copy the node verbatim. Keep board and each street's actions separate. "
                "Omit first_in_position with actions. See get_coaching_guide(workflow='spot_fields')."
            )
    return result


class ReviewMCP(FastMCP):
    """FastMCP wraps raw exceptions, including input values, in ToolError."""

    async def list_tools(self):
        tools = await super().list_tools()
        public = any(tool.name == "search_strategy_videos" for tool in tools)
        for tool in tools:
            if tool.name == "get_coaching_guide":
                tool.inputSchema = guide_schema(include_resources=public)
            else:
                tool.inputSchema = _discovery_schema(tool.inputSchema)
            if tool.outputSchema:
                tool.outputSchema = _discovery_schema(tool.outputSchema)
            if tool.description:
                tool.description = " ".join(tool.description.split())
        return tools

    async def call_tool(self, name, arguments):
        if name in {"parse_hand_text", "analyze_text_hand", "search_strategy_articles", "search_strategy_videos"}:
            if any(in_play((arguments or {}).get(key)) for key in ("text", "query")):
                raise ToolHint(POST_SESSION_ONLY)
        try:
            return await super().call_tool(name, arguments)
        except ToolError as exc:
            if exc.__cause__ is None:
                raise ToolHint(UNKNOWN_TOOL_HINT) from None
            raise ToolHint(tool_hint(name, exc.__cause__)) from None


def _https_url(url: str):
    parsed = urlsplit(url)
    if (parsed.scheme != "https" or not parsed.hostname or parsed.username is not None
            or parsed.query or parsed.fragment):
        raise ValueError("OAuth URLs must be fixed HTTPS URLs without credentials, query, or fragment")
    return parsed


class BrokerVerifier(TokenVerifier):
    """Verify the broker's Telegram-bound access token, never an ID token."""

    def __init__(self, issuer: str, jwks_url: str, resource: str, telegram_claim: str,
                 client_ids: frozenset[str]):
        for url in (issuer, jwks_url, resource):
            _https_url(url)
        if not client_ids:
            raise ValueError("allow at least one OAuth client")
        self.issuer = issuer
        self.keys = jwt.PyJWKClient(jwks_url, lifespan=300, timeout=5)
        self.resource = resource
        self.telegram_claim = telegram_claim
        self.client_ids = client_ids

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
            if not isinstance(actor, str):
                reject("actor_missing" if actor is None else "actor_type")
                return None
            if not is_telegram_id(actor):
                reject("actor_mismatch")
                return None
            if not isinstance(client, str) or client not in self.client_ids:
                reject("client")
                return None
            if not isinstance(scope, str) or SCOPE not in scope.split():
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
    if not token or not token.subject or not is_telegram_id(token.subject):
        raise PermissionError("Telegram identity missing")
    return token.subject


async def _read_online(owner, query, *args):
    from src.member_scope import bind_member

    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0,
                                 timeout=10, command_timeout=15)
    try:
        async with conn.transaction(readonly=True):
            await bind_member(conn, int(owner))
            return await query(conn, *args)
    finally:
        await conn.close()


async def _article_embedding(query: str) -> list[float] | None:
    try:
        with anyio.fail_after(10):
            vectors = await anyio.to_thread.run_sync(embed_texts, [query], abandon_on_cancel=True)
        return vectors[0]
    except Exception as exc:
        logger.warning("Using keyword-only article search (%s)", type(exc).__name__)
        return None


async def search_strategy_videos(
    query: VideoQuery, game_format: VideoFormat = None, limit: VideoLimit = 3,
    concept: VideoConcept = None, include_example: VideoExample = False,
) -> dict[str, Any]:
    """Conceptual post-session study.
    Ask one short question in standard Chinese or English poker terms.
    Preserve format, actors, street, prior actions and alternatives. Never add assumptions.
    Copy the stated game_format, otherwise omit it. Omit limit (1–3).
    For one hand use solver evidence.
    Compare short scopes and repeat the same query and format with concept set to one returned id for details.
    Preserve the answer to every part, including the user's numbers. Skip a redundant lesson.
    If it fills a gap, add one practical check and its limit without changing the answer.
    Cite reference_url last if used. Set include_example only for a requested demo or drill.
    No live play, private data or inferring hand-specific solver facts from examples."""
    _owner()
    return video_results(query, game_format, limit, concept, include_example)


async def search_strategy_articles(
    query: Annotated[str, Field(max_length=160)] = "",
    limit: Annotated[int, Field(strict=True, ge=1, le=8)] = 5,
    game_format: Annotated[Literal["cash", "mtt"] | None, Field(description=(
        "Use the current session's cash game or multi-table tournament format first. "
        "Filters by membership in formats and excludes unclassified articles. Omit to search all."
    ))] = None,
    tags: Annotated[list[Literal[*STUDY_TAGS]], Field(min_length=1, max_length=6)] | None = None,
    source: Literal[*SITES] | None = None,
) -> dict[str, Any]:
    """Find post-session articles.
    Prefer a short English query without personal data. Omit limit (1–8) unless requested.
    Only query goes to the embedding provider.
    Use tags only for explicit metadata filters, copying hyphenated enum values exactly.
    All must occur in study_tags.
    Omit query to browse tags without embeddings.
    Confirm game format and open the original with its images before citing."""
    _owner()
    query = query.strip()
    if not query and not tags:
        raise ToolHint("Provide a query or at least one article tag")
    try:
        dsn = os.environ["SUPABASE_CONN"]
        embedding = await _article_embedding(query) if query else None
        conn = await asyncpg.connect(dsn, statement_cache_size=0, timeout=5, command_timeout=10)
        try:
            result = await conn.fetchval(
                "SELECT public.search_strategy_articles($1, $2, $3, $4::real[], $5::text[], $6)",
                query, limit, game_format, embedding, tags, source,
            )
            return json.loads(result)
        finally:
            await conn.close()
    except Exception as exc:
        logger.warning("Article lookup failed (%s)", type(exc).__name__)
        raise ToolHint("Article index unavailable. Retry later before citing any results.") from None


def _log_tool_result(tool: str, spot: SpotQuery, result: dict[str, Any]) -> None:
    """Log enough node context to diagnose a wrong lookup, never credentials or ranges."""
    logger.warning(
        "mcp_tool_result tool=%s status=%s gametype=%s effective_bb=%s "
        "first_in_position=%s preflop_actions=%s resolved_depth_bb=%s position=%s",
        tool, result.get("status", "unknown"),
        result.get("spot", {}).get("gametype", spot.gametype), spot.effective_bb,
        spot.first_in_position or "-", spot.preflop_actions or "-",
        result.get("resolved_depth_bb", "-"), result.get("position", "-"),
    )


def build_server(source: LiveGTOW, verifier: TokenVerifier, issuer: str, resource: str,
                 host: str = "127.0.0.1", port: int = 8000,
                 hand_service: HandAnalysisService | None = None) -> FastMCP:
    parsed = _https_url(resource)
    _https_url(issuer)
    if parsed.path != "/mcp":
        raise ValueError("resource path must be /mcp")
    server = ReviewMCP(
        "Poker Solver Review",
        instructions=(
            "Post-session poker only. Use no tools for live decisions, personal records or unrelated requests. "
            "If the player is waiting to act, stop. For help request one get_coaching_guide workflow. "
            "Use minimal arguments. Omit unspecified values rather than filling defaults or zeros. "
            "Use solver evidence for a specific hand or range. After analyze_text_hand check "
            "grading_status and each solver_coverage node. Keep actor, exact suits, stack and size proxies visible. "
            "No verdict for offrange, missing or unsolved data. Never invent frequencies or EV. "
            "Resolve ICM stage before stacks. Ask if missing. Never replace it with chip EV. "
            "Preserve returned spot and mode_id. Copy preflop_actions, board and flop_actions separately. "
            "Advance only along advertised branches. "
            "For transferable methods search_strategy_videos with only the learning question. "
            "Never send private data to study tools. Cite only evidence used."
        ),
        host=host, port=port, stateless_http=True, json_response=True,
        max_request_body_size=32768, streamable_http_path="/mcp", token_verifier=verifier,
        auth=AuthSettings(issuer_url=issuer, resource_server_url=resource,
                          required_scopes=[SCOPE], validate_token_resource=True),
        transport_security=TransportSecuritySettings(
            allowed_hosts=[parsed.netloc], allowed_origins=[f"https://{parsed.netloc}"],
        ),
    )
    return register_tools(server, source, _owner, hand_service, include_resources=True)


def register_tools(server: FastMCP, source: LiveGTOW, owner: Callable[[], str],
                   hand_service: HandAnalysisService | None = None,
                   include_resources: bool = False) -> FastMCP:
    """Register the shared tools with a transport-specific identity resolver."""
    read_only = ToolAnnotations(readOnlyHint=True, destructiveHint=False,
                                idempotentHint=True, openWorldHint=False)
    hand_service = hand_service or HandAnalysisService()

    def threaded(tool):
        @wraps(tool)
        async def invoke(**args):
            return await anyio.to_thread.run_sync(partial(tool, **args))
        return invoke

    nodes = NodeTools(source, owner, _log_tool_result, hand_service)
    for name in TOOLS:
        if name == "query_range_chart":
            continue
        server.tool(annotations=read_only, structured_output=True)(threaded(getattr(nodes, name)))

    @server.resource(RANGE_UI_URI, name="Poker solver range",
                     mime_type="text/html;profile=mcp-app")
    def range_ui() -> str:
        """Compact 13x13 solver range view for clients supporting MCP Apps."""
        return RANGE_UI_HTML

    @server.tool(annotations=read_only, structured_output=True)
    async def get_coaching_guide(workflow: str = "overview") -> dict[str, Any]:
        """Optional help. Omit workflow for routes. For grading limits choose evidence, for manual solver nodes spot_fields."""
        owner()
        return coaching_guide(workflow, include_resources=include_resources)

    @server.tool(annotations=read_only, structured_output=False,
                 meta={"ui": {"resourceUri": RANGE_UI_URI},
                       "openai/outputTemplate": RANGE_UI_URI})
    async def query_range_chart(spot: SpotQuery) -> list[TextContent | ImageContent]:
        """Render a compact 13x13 solver range grid for any preflop, flop, turn, or river node. The attached MCP Apps view displays the grid; summarize only key frequencies in text and do not redraw it as one bar per hand. For BTN 20bb first-in set spot.first_in_position=BTN and effective_bb=20. Postflop cells aggregate suits, so query an exact combo for suit-specific strategy."""
        result = await anyio.to_thread.run_sync(nodes.query_range_chart, spot)
        return [ImageContent(**item) if item["type"] == "image" else TextContent(**item)
                for item in result["content"]]

    @server.tool(annotations=read_only, structured_output=True)
    async def evaluate_hand(hand: str, board: str = "") -> dict[str, Any]:
        """Deterministically classify a two-card hand's made hand and draws on a board. This is hand classification, not win probability or solver equity. For equity use query_spot_solution at a specified node."""
        owner()
        return await anyio.to_thread.run_sync(hand_service.evaluate, hand, board)

    @server.tool(annotations=read_only, structured_output=True)
    async def validate_hand(hand: dict[str, Any]) -> dict[str, Any]:
        """Replay a parsed hand against poker rules and report hard contradictions and soft uncertainty before solver analysis."""
        owner()
        return await anyio.to_thread.run_sync(hand_service.validate, hand)

    @server.tool(annotations=read_only, structured_output=True)
    async def resolve_icm_spot(
        player_stacks: Annotated[list[float | None], Field(min_length=2, max_length=9,
            description="Numeric bb from UTG through BB, e.g. [30,25,40,37,20,8]. Use null for unknown seats.")],
        phase: Annotated[str | None, Field(description=(
            "Tournament stage, e.g. near bubble, stone bubble, PCT25, 15.2%, FT. "
            "Stage is selected before stack matching; near bubble maps to 15.2% unless an exact percent is supplied."))] = None,
        pko: bool = False,
        tournament_size: int = 1000,
        players_remaining: int | None = None,
        players_remaining_percent: float | None = None,
        players_at_table: int | None = None,
        preflop_actions: str = "",
        average_stack_bb: float | None = None,
    ) -> dict[str, Any]:
        """Match stage first, then stacks.
        Give phase as stated and player_stacks as numbers, not strings.
        Return solver_gametype, solver_depth, solver_stacks, icm_requested_percent and approximation note.
        Missing stage returns needs_tournament_stage, unavailable stage returns no_icm_config."""
        owner()
        return await anyio.to_thread.run_sync(
            lambda: hand_service.resolve_icm(
                player_stacks, phase=phase, pko=pko, tournament_size=tournament_size,
                players_remaining=players_remaining,
                players_remaining_percent=players_remaining_percent,
                players_at_table=players_at_table, preflop_actions=preflop_actions,
                average_stack_bb=average_stack_bb))

    if include_resources:
        from src.post_session.online import OnlineTools, ONLINE_TOOLS
        history = OnlineTools(_read_online, owner, hand_service)
        for name in ONLINE_TOOLS:
            server.tool(annotations=read_only, structured_output=True)(getattr(history, name))

        server.tool(annotations=read_only, structured_output=True)(search_strategy_articles)
        server.tool(annotations=read_only, structured_output=True)(search_strategy_videos)

    return server


def main() -> None:
    issuer = os.environ["APW_OAUTH_ISSUER"]
    resource = os.environ["APW_MCP_RESOURCE"]
    verifier = BrokerVerifier(
        issuer, os.environ["APW_OAUTH_JWKS_URL"], resource,
        os.environ["APW_TELEGRAM_ID_CLAIM"],
        frozenset(c.strip() for c in os.environ["APW_OAUTH_CLIENT_IDS"].split(",") if c.strip()),
    )
    server = build_server(LiveGTOW(), verifier, issuer, resource,
                          host=os.environ.get("APW_MCP_HOST", "127.0.0.1"),
                          port=int(os.environ.get("APW_MCP_PORT", "8000")))
    server.run(transport="streamable-http")


if __name__ == "__main__":
    main()
