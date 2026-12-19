"""Provider-neutral, read-only MCP for post-session poker solver study."""
from __future__ import annotations

import os
import re
import logging
import base64
import json
from functools import partial
from typing import Annotated, Any, Callable, Literal
from urllib.parse import urlsplit

import anyio
import jwt
from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.auth.provider import AccessToken, TokenVerifier
from mcp.server.auth.settings import AuthSettings
from mcp.server.fastmcp import FastMCP
from mcp.server.transport_security import TransportSecuritySettings
from mcp.types import ImageContent, TextContent, ToolAnnotations
from pydantic import Field

from src.solver.tree_policy import supports_single_size
from src.post_session.aggregate_report import FlopFilters, Group
from src.post_session.live_gtow import LiveGTOW, ReportSpot, SpotQuery
from src.post_session.hand_analysis import HandAnalysisService
from src.post_session.node_navigation import advance_node, normalize_preflop_prefix
from src.post_session.study_tools import STUDY_WORKFLOWS, register_study_tools
from src.post_session.range_ui import RANGE_UI_HTML, RANGE_UI_URI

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
    server = FastMCP(
        "Poker Solver Review",
        instructions=("Before any other tool in each new conversation, call get_coaching_guide "
                      "once and follow its workflow for hands, ranges, ICM spots, and followup nodes. "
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
    return register_tools(server, source, _owner, hand_service)


def register_tools(server: FastMCP, source: LiveGTOW, owner: Callable[[], str],
                   hand_service: HandAnalysisService | None = None) -> FastMCP:
    """Register the shared tools with a transport-specific identity resolver."""
    read_only = ToolAnnotations(readOnlyHint=True, destructiveHint=False,
                                idempotentHint=True, openWorldHint=False)
    hand_service = hand_service or HandAnalysisService()
    register_study_tools(server, source, owner, read_only)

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
        logger.warning("mcp_tool_result tool=get_coaching_guide status=%s", result["status"])
        return result

    @server.tool(annotations=read_only, structured_output=True)
    async def query_next_actions(
        spot: SpotQuery,
    ) -> dict[str, Any]:
        """List available actions at a poker solver node. For an exact native table pass search_solver_solutions spot unchanged. For played ICM hands call resolve_icm_spot and copy its selected gametype, depth, stacks and icm_requested_percent. For chip-EV BTN 20bb first-in, set effective_bb=20 and first_in_position=BTN. This lists actions, not hand ranges; use query_spot_solution for ranges."""
        result = await anyio.to_thread.run_sync(source.next_actions, owner(), spot)
        _log_tool_result("query_next_actions", spot, result)
        return result

    @server.tool(annotations=read_only, structured_output=True)
    async def query_aggregate_report(
        spot: ReportSpot,
        hand: Annotated[str, Field(pattern=r"^(?:[2-9TJQKA][cdhs]){2}$")] | None = None,
        group: Group | None = None,
        filters: FlopFilters | None = None,
        group_values: Annotated[list[str], Field(min_length=1, max_length=13)] | None = None,
        cards: Annotated[list[str], Field(min_length=1, max_length=50)] | None = None,
        sort_action: Annotated[str, Field(min_length=1, max_length=32)] | None = None,
        descending: bool = True,
        offset: Annotated[int, Field(ge=0)] = 0,
        limit: Annotated[int, Field(ge=1, le=50)] = 50,
    ) -> dict[str, Any]:
        """Compare range strategies across flops or turns after a normalized preflop line. For flops omit spot.board, set flop_actions to the prefix (e.g. X), optional cards=["Jd7h4d","AsKsQs"] match suit-equivalent representatives. For turns set spot.board="Jd7h4d", flop_actions="X-R1.8-C", optional turn_actions prefix and cards=["2c","Ah"]. Omit cards for all.
        Flop group: HIGH_CARD, MID_CARD, LOW_CARD, SUITS, PAIRING or CONNECTEDNESS. Optional filters (e.g. {"flop_paired":["paired"],"flop_high_card":["A","K"]}) apply before grouping. Omit fields for Any. flop_subset selects a native 25/49/85/184 board set.
        For turns only, pass hand="KsQh" for the acting player's exact combo across legal turns (up to 47), e.g. turn_actions="X" after a check. Omit hand for range frequencies (up to 49). Verify position.
        Turn group: SUITS (clubs/diamonds/hearts/spades), PAIRING or CARD_RANKS. With group use group_values instead of cards to display named groups.
        action_totals and player_totals cover all boards. Use filtered_* for the filtered subset. Display selections never change totals. Frequencies and eq are fractions. Sort by sort_action (e.g. X) before paging via next_offset. Missing sizes are last. Never infer individual hand EV loss."""
        result = await anyio.to_thread.run_sync(
            partial(source.aggregate_report, owner(), spot, hand=hand, cards=cards, group=group,
                    filters=filters, group_values=group_values, sort_action=sort_action,
                    descending=descending, offset=offset, limit=limit),
        )
        _log_tool_result("query_aggregate_report", spot, result)
        return result

    @server.tool(annotations=read_only, structured_output=True)
    async def query_spot_solution(
        spot: SpotQuery,
        hand: Annotated[str, Field(
            min_length=2, max_length=4,
            description="Optional hand class (22, A2s, A7o) or exact two cards (Kh8s). Full action-by-hand range is returned either way; exact cards select combo strategy when available.",
        )] | None = None,
    ) -> dict[str, Any]:
        """Get native HU to 9-handed strategy using search_solver_solutions spot unchanged. Get all action sizes, overall frequencies, compressed ranges, action_ranges, and optional hand strategy at a solver node. For a played hand, pass solver_coverage.solver_spot and hand: raw bet sizes differ from provider codes and cause false no_solution. Keep the coverage node's depth and sizing approximation when explaining this result. For BTN 20bb first-in open-shove range, set spot.effective_bb=20 and spot.first_in_position=BTN. status=offrange means this exact combo has no strategy at this node; the overall range remains available."""
        result = await anyio.to_thread.run_sync(source.strategy, owner(), spot, hand)
        _log_tool_result("query_spot_solution", spot, result)
        return result

    @server.tool(annotations=read_only,
                 meta={"ui": {"resourceUri": RANGE_UI_URI},
                       "openai/outputTemplate": RANGE_UI_URI})
    async def query_range_chart(spot: SpotQuery) -> list[TextContent | ImageContent]:
        """Render a compact 13x13 solver range grid for any preflop, flop, turn, or river node. The attached MCP Apps view displays the grid; summarize only key frequencies in text and do not redraw it as one bar per hand. For BTN 20bb first-in set spot.first_in_position=BTN and effective_bb=20. Postflop cells aggregate suits, so query an exact combo for suit-specific strategy."""
        result = await anyio.to_thread.run_sync(source.range_chart, owner(), spot)
        _log_tool_result("query_range_chart", spot, result)
        metadata = {key: value for key, value in result.items() if key != "png"}
        content: list[TextContent | ImageContent] = [
            TextContent(type="text", text=json.dumps(metadata, ensure_ascii=False)),
        ]
        if result["status"] == "ok":
            content.append(ImageContent(type="image", mimeType="image/png",
                                        data=base64.b64encode(result["png"]).decode("ascii")))
        return content

    @server.tool(annotations=read_only, structured_output=True)
    async def advance_solver_node(
        spot: SpotQuery,
        street: Literal["preflop", "flop", "turn", "river"],
        action_code: str | None = None,
        bet_size_bb: float | None = None,
        pot_fraction: float | None = None,
    ) -> dict[str, Any]:
        """Follow a real solver branch. First lists available actions at spot, then returns the next queryable spot using exactly one of action_code, bet_size_bb, or pot_fraction. Use this before asking about a hypothetical bet size; it snaps to the closest available size and reports the approximation. The returned spot can be sent to query_spot_solution, query_next_actions, or query_range_chart."""
        board_street = {0: "preflop", 3: "flop", 4: "turn", 5: "river"}[len(spot.board) // 2]
        if street != board_street:
            return {"status": "invalid_request", "reason": "street does not match board"}
        current = await anyio.to_thread.run_sync(source.next_actions, owner(), spot)
        _log_tool_result("advance_solver_node", spot, current)
        if current["status"] != "ok":
            return current
        result = advance_node(current["spot"], current["actions"], street=street,
                              action_code=action_code, bet_size_bb=bet_size_bb,
                              pot_fraction=pot_fraction)
        if result["status"] == "ok":
            result["spot"] = SpotQuery.model_validate(result["spot"]).navigation_spot()
        return result

    @server.tool(annotations=read_only, structured_output=True)
    async def normalize_preflop_node(
        effective_bb: float,
        players_at_table: Annotated[int, Field(ge=2, le=8,
            description="Physical table size, 2 to 8. For 9-handed hands use analyze_text_hand or query_hand_decision so the existing 9-to-8 mapping can validate the whole hand.")],
        acting_position: str,
        preflop_actions: str = "",
        first_in: bool = False,
        solution_size: Literal["multi", "single"] = "multi",
    ) -> dict[str, Any]:
        """Map a 2-8 player tournament preflop decision to the 8-seat solver tree. For an unopened position set first_in=true; otherwise give the physical-table preflop action prefix. Returns a queryable spot and explicit seat-padding notes. Use the full-hand analyzer for 9-handed or multiway postflop spots."""
        owner()
        if solution_size == "single" and not supports_single_size({"players_at_table": players_at_table}):
            return {"status": "unsupported_solution", "reason": "Single size requires a non-HU tournament chip-EV hand."}
        if first_in and preflop_actions:
            return {"status": "invalid_input", "reason": "first_in and preflop_actions conflict"}
        try:
            from src.hands.position_constants import POSITION_ORDERS
            if first_in:
                prefix_len = POSITION_ORDERS[players_at_table].index(acting_position)
                preflop_actions = "-".join("F" for _ in range(prefix_len))
            mapped = normalize_preflop_prefix(
                preflop_actions, players_at_table=players_at_table,
                acting_position=acting_position)
            spot = SpotQuery(effective_bb=effective_bb, solution_size=solution_size,
                             preflop_actions=mapped["preflop_actions"])
        except (KeyError, ValueError) as exc:
            return {"status": "invalid_input", "reason": str(exc)}
        return {"status": "ok", "spot": spot.navigation_spot(), **mapped}

    @server.tool(annotations=read_only, structured_output=True)
    async def parse_hand_text(
        text: Annotated[str, Field(max_length=12000, description=(
            "One free-form or shorthand poker hand, or a pending preflop range question. "
            "Hero cards may be omitted for a whole-range question. Returns a legal action line, "
            "pending actor, validation issues, parse trace, and assumptions without querying a solver."))],
    ) -> dict[str, Any]:
        """Parse and validate a natural-language hand or preflop range spot before solver lookup. A pending_decision means the hero has not acted yet; replay advertised solver branches up to that actor and omit hand for a whole-range query. Check actor order and any assumed 2bb open size before interpreting strategy."""
        result = await anyio.to_thread.run_sync(hand_service.parse_text, owner(), text)
        logger.warning("mcp_tool_result tool=parse_hand_text status=%s assumptions=%s",
                       result.get("status"), len(result.get("assumptions") or []))
        return result

    @server.tool(annotations=read_only, structured_output=True)
    async def analyze_text_hand(
        text: Annotated[str, Field(max_length=12000, description=(
            "One completed free-form or shorthand poker hand accepted by the Telegram text flow. "
            "Returns parsed hand, per-decision grading, parse confidence, ICM and multiway approximation notes. "
            "Use for a user's hand narrative; never for in-progress play."))],
        solution_size: Annotated[Literal["multi", "single"] | None, Field(
            description="Omit for automatic single sizing on unequal tournament chip-EV stacks. Set only on explicit request.",
        )] = None,
    ) -> dict[str, Any]:
        """Parse one completed hand and grade each hero decision. Returns parsed_hand, grading_status, solver_coverage with normalized solver_spot, original and snapped sizes, depth retry outcome, and stack_context. For natural language, inspect parsed_hand action order and any open-size assumption before strategy claims. status=ok means parse success only; query_hand_decision for detailed range data."""
        result = await anyio.to_thread.run_sync(hand_service.analyze_text, owner(), text, solution_size)
        logger.warning("mcp_tool_result tool=analyze_text_hand status=%s grading_status=%s "
                       "coverage=%s solver_context=%s", result.get("status"),
                       result.get("grading_status"),
                       ",".join(f"{node.get('street')}:{node.get('status')}"
                                for node in result.get("solver_coverage") or []),
                       result.get("solver_context"))
        return result

    @server.tool(annotations=read_only, structured_output=True)
    async def analyze_structured_hand(
        hand: dict[str, Any],
        solution_size: Literal["multi", "single"] | None = None,
    ) -> dict[str, Any]:
        """Run the existing full multi-street solver analyzer on a parsed hand object. It includes ICM stack matching and marked multiway heads-up approximations; hard rules errors stop analysis. Use analyze_text_hand first for raw text."""
        if solution_size is not None:
            hand = {**hand, "solution_size": solution_size}
        result = await anyio.to_thread.run_sync(hand_service.analyze_structured, owner(), hand)
        logger.warning("mcp_tool_result tool=analyze_structured_hand status=%s", result.get("status"))
        return result

    @server.tool(annotations=read_only, structured_output=True)
    async def query_hand_decision(
        parsed_hand: dict[str, Any],
        street: Literal["preflop", "flop", "turn", "river"],
        decision_index: Annotated[int, Field(ge=1, description=(
            "1-based index of the hero's decision on this street; use 2 for a later "
            "decision after a raise or check-raise."))] = 1,
        hand: str | None = None,
        solution_size: Literal["multi", "single"] | None = None,
    ) -> dict[str, Any]:
        """Revisit one exact decision in a completed parsed hand using the bot's ICM, multiway, depth and sizing recovery. Pass parsed_hand from analyze_text_hand and select street plus 1-based decision_index. If solved, returns available sizes, the compressed range grouped by action, optional exact-hand strategy, and normalized followup_spot for other tools. Report no_solution literally; do not infer solver preferences."""
        if solution_size is not None:
            parsed_hand = {**parsed_hand, "solution_size": solution_size}
        result = await anyio.to_thread.run_sync(
            hand_service.query_decision, owner(), parsed_hand, street, decision_index, hand)
        logger.warning("mcp_tool_result tool=query_hand_decision status=%s street=%s decision_index=%s",
                       result.get("status"), street, decision_index)
        return result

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
                          host=os.environ.get("APW_MCP_HOST", "127.0.0.1"),
                          port=int(os.environ.get("APW_MCP_PORT", "8000")))
    server.run(transport="streamable-http")


if __name__ == "__main__":
    main()
