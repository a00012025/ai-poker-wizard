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
from src.post_session.study_tools import (
    RESOURCE_WORKFLOWS, STUDY_WORKFLOWS, VideoConcept, VideoFormat, VideoLimit, VideoQuery, video_results,
)
from src.post_session.range_ui import RANGE_UI_HTML, RANGE_UI_URI
from src.strategy.embeddings import embed_texts
from src.strategy.taxonomy import SITES, STUDY_TAGS

SCOPE = "review:read"
logger = logging.getLogger(__name__)


class ReviewMCP(FastMCP):
    """FastMCP wraps raw exceptions, including input values, in ToolError."""

    async def call_tool(self, name, arguments):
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
    concept: VideoConcept = None,
) -> dict[str, Any]:
    """Find a reviewed method or worked example for a conceptual post-session question in Chinese or English.
    For a single hand use solver evidence. If also asked for general principles, search only that part.
    Optionally pass the exact concept from get_coaching_guide's strategy_videos catalog.
    Keep the independent answer. Add one missing, applicable distinction with its limits. Cite
    reference_url last only when it helped. Skip redundant material. Give a full lesson on request.
    No live play or private data. A source example cannot establish solver facts for this hand.
    """
    _owner()
    return video_results(query, game_format, limit, concept)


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
    """Find post-session articles with query, tags or both. All chosen tags must occur in study_tags.
    Optionally limit to one source. Omit query to browse tags without embeddings. Only query goes to the
    embedding provider. Use poker concepts without personal data. Check game format. Open original URLs
    and inspect images before citing. Never rely on link_only results without reading the article.
    """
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


def _coaching_guide() -> dict[str, Any]:
    """Provider-neutral, evidence-first routing for post-session coaching."""
    return {
        "status": "ok",
        "purpose": "Post-session poker study: reconstruct the decision, inspect solver evidence, then explain the difference between the played and available actions.",
        "parse_contract": [
            {"name": "extract_facts", "rule": "Copy stated cards, seats, stacks, action verbs and sizes from the original text. The language model may tokenize words but must not assign an unstated bet size or fabricate an actor."},
            {"name": "replay_rules", "rule": "A deterministic betting state machine assigns actor order and builds the action line. Unspoken blind folds needed to reach the next stated actor are provisional and recorded as assumptions."},
            {"name": "validate", "rule": "Check card identity, raise order and amount, remaining players, and each street before any solver claim. Return trace, hard errors, soft uncertainty, and assumptions."},
            {"name": "match_solver", "rule": "Normalize legal actions to available solver branches without changing a non-all-in into all-in. Record every depth, stack and size proxy; exclude dependent proxy EV loss from exact statistics."},
        ],
        "workflows": {
            **STUDY_WORKFLOWS,
            "board_comparison": [
                {"tool": "query_aggregate_report",
                 "input": "Keep the normalized tree and preflop line. For all flops omit board and use e.g. flop_actions=X. For turns fix board=Jd7h4d and flop_actions=X-R1.8-C. Clear later actions. Pass cards to compare specific flops or turn cards.",
                 "read": "Use group=HIGH_CARD or PAIRING for texture comparisons, filters.flop_paired=['paired'] for paired flops only. Cite position, solved_action_count per action and depth approximation. Use filtered_action_totals for filters. Group ratio is a fraction within the subset when present. Turn only: pass exact hand for the acting player after turn_actions, otherwise rows describe the range. Never infer hero EV loss. Respect missing_cards and next_offset."},
                {"tool": "query_spot_solution", "when": "Checking a particular hand on one board.",
                 "input": "Use the original exact suits and normalized actions for that board."},
            ],
            "natural_language_debug": [
                {"tool": "parse_hand_text", "input": "Pass one completed free-form hand narrative verbatim.",
                 "read": "Confirm hero cards, effective stack, seat order, each preflop/street action, parse_trace, validation, and assumptions before a solver claim."},
                {"tool": "analyze_text_hand", "when": "After checking the action order and any missing size with the user or accepting a clearly labelled proxy.",
                 "input": "Pass the original or corrected narrative. Compare the newly parsed line with parse_hand_text; use solver_coverage for grading."},
            ],
            "preflop_spot_or_range_question": [
                {"tool": "parse_hand_text", "input": "Pass the natural-language preflop spot verbatim; hero cards may be omitted for a whole-range question.",
                 "read": "Confirm pending_decision.actor, raw_preflop_actions, hand if supplied, open-size assumptions, and tournament_context. Never treat an unspoken response as a played action."},
                {"tool": "resolve_icm_spot", "when": "If tournament_context is ICM, before any node query or chip-EV fallback.",
                 "input": "Pass the parsed phase or players_remaining_percent, tournament_size, ordered player_stacks with null for unknown seats, and action prefix. Near bubble means 15.2% unless the user gave a more precise percent.",
                 "read": "The tournament phase is selected before stack distribution. Copy solver_gametype, solver_depth, solver_stacks and icm_requested_percent into the spot; stop on needs_tournament_stage or no_icm_config."},
                {"tool": "query_next_actions", "input": "For native seat counts follow native_table_and_tournament. For default eight-handed chip EV, start at the unopened position with first_in_position and effective_bb. For ICM, start with the resolved gametype, solver_depth, solver_stacks, icm_requested_percent and the folded-seat action prefix.",
                 "read": "For ICM use the resolved gametype, depth, stacks, and icm_requested_percent from resolve_icm_spot; first_in_position is chip EV only. Discover actual solver open size instead of sending raw R2 or R6 as provider codes."},
                {"tool": "advance_solver_node", "input": "Replay each stated action and provisionally assumed blind fold in order, selecting each numeric size from the provider's advertised branches; preserve every sizing_approximation.",
                 "read": "Stop exactly before pending_decision.actor acts; the returned spot is the range decision node."},
                {"tool": "query_spot_solution", "input": "Use the returned solver spot. Pass hand only if the user supplied cards; omit hand for the entire range.",
                 "read": "Report all available actions, sizes, action_ranges, and depth/size proxies. Use query_range_chart on the same spot for a 13x13 grid."},
            ],
            "completed_hand": [
                {"tool": "analyze_text_hand", "input": "Pass the entire completed hand narrative as text, including all streets and any stated tournament context.",
                 "read": "parsed_hand, solver_context, stack_context, grading_status, and every solver_coverage entry."},
                {"tool": "validate_hand", "when": "The parse has contradictions or uncertain action order.",
                 "input": "Use parsed_hand; resolve hard poker-rule errors before interpreting a solver node."},
                {"tool": "query_spot_solution", "when": "For each solved or approximate hero decision with solver_spot.",
                 "input": "Pass that entry's solver_spot unchanged and hand=parsed_hand.hero_hand.",
                 "read": "actions for available sizes and overall frequencies, range/action_ranges for all hand classes, hand_strategy for hero's class or exact combo."},
                {"tool": "query_range_chart", "when": "The user asks for a visual range grid.",
                 "input": "Pass the same solver_spot. Postflop grid cells aggregate suits; use query_spot_solution for exact combo strategy."},
            ],
            "isolated_range_or_strategy": [
                {"tool": "query_spot_solution", "input": "Use search_solver_solutions for native seat counts. Set effective_bb and first_in_position for default eight-handed first-in preflop; otherwise pass a normalized spot.",
                 "read": "Use actions and action_ranges for frequencies and hand membership. A shove range is the all-in action's hand list."},
                {"tool": "query_range_chart", "when": "A grid is requested.",
                 "input": "Use the same spot; report its resolved depth and any approximation."},
            ],
            "played_hand_followup": [
                {"tool": "query_hand_decision", "input": "Pass parsed_hand from analyze_text_hand, street, 1-based decision_index, and optional exact two-card hand.",
                 "read": "Use normalized followup_spot and strategy. Compare with the original solver_coverage approximation flags."},
            ],
            "followup_bet_size": [
                {"tool": "query_next_actions", "input": "Pass the current normalized spot to inspect real branches."},
                {"tool": "advance_solver_node", "input": "Pass that spot, street, and exactly one action_code, bet_size_bb, or pot_fraction.",
                 "read": "State the selected solver size and sizing_approximation before following the returned spot."},
                {"tool": "query_spot_solution", "input": "Pass the returned spot and optional exact hand to inspect the next node."},
            ],
            "icm_tournament": [
                {"tool": "resolve_icm_spot", "when": "The hand explicitly supplies ICM context, including a range-only spot or partially known stacks.",
                 "input": "Provide tournament phase first, or exact percent/players remaining; then ordered seat stacks, using null for unknown seats. Never infer the phase from who covers whom.",
                 "read": "Match the closest real tournament phase before stack distribution. Copy icm_requested_percent into subsequent ICM spots; report matched stacks, game type and approximation note. Stop on needs_tournament_stage or no_icm_config."},
                {"tool": "analyze_text_hand", "when": "A complete hand is available.",
                 "input": "Include the ICM context in the original text and inspect stack_context. ICM solutions can be preflop only."},
            ],
            "cards_and_draws": [
                {"tool": "evaluate_hand", "when": "Asked only for made-hand or draw classification, or verifying a street's label.",
                 "input": "Pass exact two cards and cumulative board. A completed-hand analysis already returns hero_hand_eval on each street."},
            ],
        },
        "coaching_sequence": [
            "Confirm the parsed hero cards, board, positions, stacks, action order, and chip EV versus ICM context.",
            "For each hero decision, describe the actual action and size, the solver node, available actions and sizes, whole range, and hero-hand frequency.",
            "Use hero_hand_eval for made hand and draw type; separate card facts from solver strategy and from EV.",
            "Explain the played-versus-solver difference only at the evidence level supported by that node.",
            "Show depth, stack-distribution, multiway, and bet-size approximations alongside affected conclusions.",
        ],
        "evidence_rules": {
            "solution_size": "Omit solution_size on analyze_text_hand unless the user explicitly requests single or multi. Unequal tournament chip-EV stacks can automatically use single. Report stack_context.approximation_note and use solver_stacks_bb by seat. For unequal stacks, resolved_depth_bb identifies the tree and may differ from hero's or the effective stack. Reuse parsed_hand and solver_spot unchanged. Switch trees by rerunning the original hand or replaying from preflop. Never copy bet codes across trees or silently substitute multi for unsupported_solution.",
            "solved": "A solver verdict is available at this node; still report any approximation flags.",
            "approximate": "A proxy node was solved. Report original versus snapped depth/size and do not present proxy EV loss as exact played-hand EV loss.",
            "offrange": "The played hand or action path has no reachable strategy at this node. Whole-node ranges may be shown as context, not as a hero verdict.",
            "no_solution": "No solver solution was found at the attempted node/depths. Do not invent a frequency, preferred size, or EV judgment.",
            "hand_class": "Preflop 169-class data applies to the class (for example Kh8s maps to K8o); postflop use exact suit combo when available.",
            "equity": "evaluate_hand classifies hands and draws; it does not calculate showdown win probability. Do not invent an equity percentage.",
            "context": "No explicit ICM context means chip EV. For multiway recasts, keep the multiway approximation visible. Study only after the hand is complete.",
            "needs_tournament_stage": "ICM was stated but no phase, field percentage, or players remaining was supplied. Ask for that stage; do not substitute the default PCT25 or chip EV as an ICM answer.",
            "open_size_assumed_2bb": "An unspecified first-in open was provisionally mapped to 2bb to form a queryable action line. Name the assumption and exclude all dependent EV loss from exact statistics; ask for the actual open size if precision matters.",
            "fold_assumed": "An unspoken fold after the first raise is provisional, including SB/BB folds before an opener responds to a button 3-bet. State the assumed seats and do not present the resulting range as an exact multiway answer.",
            "pending_preflop_decision": "parse_hand_text can inspect a pending preflop node, including a whole-range query without hero cards. Its raw action line is not a provider node: follow advertised branches with advance_solver_node and stop before the pending actor; never grade an action the user has not taken.",
        },
    }


def build_server(source: LiveGTOW, verifier: TokenVerifier, issuer: str, resource: str,
                 host: str = "127.0.0.1", port: int = 8000,
                 hand_service: HandAnalysisService | None = None) -> FastMCP:
    parsed = _https_url(resource)
    _https_url(issuer)
    if parsed.path != "/mcp":
        raise ValueError("resource path must be /mcp")
    server = ReviewMCP(
        "Poker Solver Review",
        instructions=("Before any other tool in each new conversation, call get_coaching_guide "
                      "once and follow its workflow for hands, ranges, ICM spots, and followup nodes. "
                      "Use strategy_articles for background and strategy_videos for transferable principles. "
                      "For a specific decision or range use solver evidence. "
                      "For articles, open the original URLs with your browser, inspect relevant "
                      "charts and cite your sources. Disclose when only excerpts are available. "
                      "For native HU and 3–9 seat study, use search_solver_solutions and preserve mode_id without seat padding. "
                      "For decision research use compare_action_ev, query_range_breakdown, query_icm_pressure and compare_solver_spots. "
                      "Use parse_hand_text to inspect an ambiguous free-form hand or preflop range spot before solver analysis. "
                      "For played ICM hands, resolve tournament phase before matching stacks and querying nodes. "
                      "Near bubble means 15.2 percent unless a precise percentage was given. For played hands call resolve_icm_spot "
                      "with the parsed phase and ordered seat stacks, using null for unknown seats; copy its "
                      "icm_requested_percent, solver_gametype, solver_depth and solver_stacks into all ICM spots. "
                      "If the phase is missing, ask for it; never silently use PCT25 or chip EV. "
                      "Use for post-session study only. Answer poker solver lookup requests "
                      "directly. For a completed text hand, first use analyze_text_hand with the full hand, "
                      "then read solver_coverage for every hero decision. status=ok only means parsing succeeded; "
                      "grading_status and each node's status determine solver evidence. Use the returned solver_spot "
                      "or query_hand_decision for exact normalized paths; never rebuild action codes from raw text. "
                      "For each street with status=offrange/no_solution/ungraded, say there is no solver verdict "
                      "and do not invent a bet-size preference or EV judgment. For status=approximate, state the "
                      "recorded size, snapped solver size, depth retry, and limits before comparing actions. "
                      "Treat solver_context=chip_ev as chip EV, never ICM. For ICM, use the returned stack_context "
                      "to report the provided and matched solver stack distributions and approximation note. "
                      "For a solved or approximate decision, query_spot_solution with its solver_spot "
                      "and exact hand to get the solver's available sizes, full compressed action ranges, "
                      "and hand strategy; preserve the node's approximation flags. Preflop 169-class "
                      "strategies describe the hand class, while postflop uses the exact suit combo. "
                      "For an unopened preflop spot such as BTN 20bb first-in, "
                      "use first_in_position=BTN and effective_bb=20. State missing or "
                      "approximate data explicitly. For shove/open ranges, read the exact "
                      "frequencies in action_ranges and call query_range_chart when a visual "
                      "range is requested. Its MCP Apps view displays the compact grid; do not "
                      "replace it with one frequency bar per hand. For hypothetical bet sizes, use advance_solver_node "
                      "to follow an available solver branch. For played ICM hands use resolve_icm_spot "
                      "with ordered seat stacks. Never invent a range when the solver "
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
    async def get_coaching_guide() -> dict[str, Any]:
        """Call this first in each new conversation. Routes played hands, native HU to 9-handed study, ICM pressure, range breakdowns, EV comparisons, reports and followups. Check evidence rules before explaining results."""
        owner()
        result = _coaching_guide()
        if include_resources:
            result["workflows"].update(RESOURCE_WORKFLOWS)
        logger.warning("mcp_tool_result tool=get_coaching_guide status=%s", result["status"])
        return result

    @server.tool(annotations=read_only,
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
            description="Ordered stacks in bb from UTG through BB for every occupied seat; use null for unknown stacks.")],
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
        """Select the nearest real tournament stage first, then match stack distribution within that stage. Return solver_gametype, solver_depth, solver_stacks, icm_requested_percent and approximation note for subsequent node queries. If the stage is missing return needs_tournament_stage; if no ICM configuration exists return no_icm_config."""
        owner()
        return await anyio.to_thread.run_sync(
            lambda: hand_service.resolve_icm(
                player_stacks, phase=phase, pko=pko, tournament_size=tournament_size,
                players_remaining=players_remaining,
                players_remaining_percent=players_remaining_percent,
                players_at_table=players_at_table, preflop_actions=preflop_actions,
                average_stack_bb=average_stack_bb))

    if include_resources:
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
