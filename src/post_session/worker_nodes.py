"""Typed solver queries shared between FastMCP and a private Python Worker."""
import base64
import json
from functools import partial
from typing import Annotated, Any, Callable, Literal

from pydantic import Field, ValidationError, validate_call

from src.live.flow import process_batch
from src.live.parser import parse_block, worker_responses
from src.post_session.argument_errors import UNKNOWN_TOOL_HINT, ToolHint, argument_error
from src.post_session.eligibility import POST_SESSION_ONLY, in_play
from src.post_session.solver_hints import guided
from src.post_session.hand_analysis import HandAnalysisService
from src.post_session.aggregate_report import FlopFilters, Group
from src.post_session.solution_search import SolutionSearch
from src.post_session import action_ev
from src.post_session.breakdown import BreakdownFilters, BreakdownGroup, range_breakdown
from src.post_session.live_gtow import LiveGTOW, ReportSpot, SpotQuery
from src.post_session.node_navigation import advance_node, normalize_preflop_prefix
from src.post_session.spot_comparison import compare_spots
from src.solver.tree_policy import supports_single_size


class NodeTools:
    def __init__(self, source: LiveGTOW, owner: Callable[[], str], log: Callable | None = None,
                 hands: HandAnalysisService | None = None):
        self.source = source
        self.owner = owner
        self.log = log
        self.hands = hands or HandAnalysisService()

    def query_next_actions(
        self, spot: SpotQuery,
    ) -> dict[str, Any]:
        """List available actions at a poker solver node. For an exact native table pass search_solver_solutions spot unchanged. For played ICM hands call resolve_icm_spot and copy its selected gametype, depth, stacks and icm_requested_percent. For chip-EV BTN 20bb first-in, set effective_bb=20 and first_in_position=BTN. This lists actions, not hand ranges; use query_spot_solution for ranges."""
        result = self.source.next_actions(self.owner(), spot)
        if self.log:
            self.log("query_next_actions", spot, result)
        return guided(result)

    def query_spot_solution(
        self, spot: SpotQuery,
        hand: Annotated[str, Field(
            min_length=2, max_length=4,
            description="Hand class (22, A2s, A7o) or exact two cards (Kh8s).",
        )] | None = None,
        include_ranges: bool = False,
    ) -> dict[str, Any]:
        """Look up one action mix or text range. Copy solver_spot unchanged.
        For unopened chip EV use spot={"first_in_position":"BTN","effective_bb":20}.
        Pass hand for one combo with suit comparisons. Omit hand or use include_ranges=true for all classes.
        For ICM read range_ev, hand_ev and hand_action_evs. Label CSTE and Pot % as estimates
        when cste_source is estimated_table_chip_share. Table Equity changes are percentage points.
        Retain coverage and size proxies. Offrange has no combo verdict."""
        result = self.source.strategy(self.owner(), spot, hand, include_ranges=hand is None or include_ranges)
        if self.log:
            self.log("query_spot_solution", spot, result)
        return guided(result)

    def advance_solver_node(
        self, spot: SpotQuery,
        street: Literal["preflop", "flop", "turn", "river"],
        action_code: str | None = None,
        bet_size_bb: float | None = None,
        pot_fraction: float | None = None,
    ) -> dict[str, Any]:
        """Advance a real branch on the named street. Choose exactly one of action_code, bet_size_bb or
        pot_fraction (a proportion, so half pot is 0.5). Returns the closest size, the approximation
        and the next spot for query_spot_solution, query_next_actions or query_range_chart."""
        board_street = {0: "preflop", 3: "flop", 4: "turn", 5: "river"}[len(spot.board) // 2]
        if street != board_street:
            return {"status": "invalid_request", "reason": f"Board implies street={board_street}. Check street or correct spot.board."}
        current = self.source.next_actions(self.owner(), spot)
        if self.log:
            self.log("advance_solver_node", spot, current)
        if current["status"] != "ok":
            return guided(current)
        result = advance_node(current["spot"], current["actions"], street=street,
                              action_code=action_code, bet_size_bb=bet_size_bb,
                              pot_fraction=pot_fraction)
        if result["status"] == "ok":
            result["spot"] = SpotQuery.model_validate(result["spot"]).navigation_spot()
        return guided(result)

    def normalize_preflop_node(
        self, effective_bb: float,
        players_at_table: Annotated[int, Field(ge=2, le=8,
            description="Physical table size, 2 to 8. For 9-handed hands use analyze_text_hand or query_hand_decision so the existing 9-to-8 mapping can validate the whole hand.")],
        acting_position: str,
        preflop_actions: str = "",
        first_in: bool = False,
        solution_size: Literal["multi", "single"] = "multi",
    ) -> dict[str, Any]:
        """Map physical preflop seats or actions to an eight-seat tournament tree with padding notes.
        For 2–8 players supply first_in=true or a physical action prefix. For ordinary eight-handed
        strategy, charts or comparisons use the respective tool directly with spot.first_in_position."""
        self.owner()
        if solution_size == "single" and not supports_single_size({"players_at_table": players_at_table}):
            return {"status": "unsupported_solution", "reason": "Single size requires a non-HU tournament chip-EV hand."}
        if first_in and preflop_actions:
            return {"status": "invalid_input", "reason": "first_in and preflop_actions conflict"}
        try:
            from src.hands.position_constants import POSITION_ORDERS
            positions = POSITION_ORDERS[players_at_table]
            if first_in:
                prefix_len = positions.index(acting_position)
                preflop_actions = "-".join("F" for _ in range(prefix_len))
            mapped = normalize_preflop_prefix(
                preflop_actions, players_at_table=players_at_table,
                acting_position=acting_position)
            spot = SpotQuery(effective_bb=effective_bb, solution_size=solution_size,
                             preflop_actions=mapped["preflop_actions"])
        except ValidationError as exc:
            return {"status": "invalid_input", "reason": argument_error(exc)}
        except (KeyError, ValueError):
            return {"status": "invalid_input", "reason": "Choose acting_position from available_positions.",
                    "available_positions": POSITION_ORDERS.get(players_at_table, [])}
        return {"status": "ok", "spot": spot.navigation_spot(), **mapped}

    def compare_action_ev(
        self, spot: SpotQuery, action: str, compare_to: str = "best", hand: str | None = None,
        limit: Annotated[int, Field(ge=1, le=20)] = 12,
    ) -> dict[str, Any]:
        """For two named actions set action to the first code and compare_to to the second.
        Use best only when requested. Supply a class or exact combo, or omit hand for the range.
        delta_ev = action minus reference. simplification_cost is reach-weighted raw best minus
        action before limiting rows. Raw best includes noisy zero-frequency actions.
        Read ev_unit. ICM includes Table Equity percentage points, CSTE and CSTE/Pot %.
        When cste_source is estimated_table_chip_share, label CSTE and Pot % as estimates. Fixed-strategy research only. Never grade a played hand from this."""
        result = self.source.study(
            self.owner(), spot, action_ev.compare_action_ev, action=action,
            compare_to=compare_to, hand=hand, limit=limit)
        return guided(result)

    def query_range_breakdown(
        self, spot: SpotQuery, position: str | None = None, group_by: BreakdownGroup = "hand_category",
        action: str | None = None, filters: BreakdownFilters | None = None,
    ) -> dict[str, Any]:
        """Explain postflop ranges by made hand, draw or equity bucket. Omit position for the actor. Other positions have no action mix. Use returned names in filters, e.g. hand_category=['top_pair'], min_equity=0.5. Optional action is a solver code. Within the filtered range, action_given_group is P(action|group), group_given_action is P(group|action). players totals are unfiltered. EQ is a fraction, EQR is equity realization."""
        result = self.source.study(
            self.owner(), spot, range_breakdown, position=position,
            group_by=group_by, action=action, filters=filters)
        return guided(result, invalid_group="Choose group_by from the tool schema.")

    def compare_solver_spots(
        self, spots: Annotated[list[SpotQuery], Field(min_length=2, max_length=6)],
        hand: str | None = None,
    ) -> dict[str, Any]:
        """Compare 2–6 scenarios, e.g. {"spots":[{"effective_bb":15,"first_in_position":"CO"},{"effective_bb":40,"first_in_position":"CO"}],"hand":"A7s"}.
        Omit unknown fields.
        For native tables or tournament comparisons use separate search_solver_solutions roots.
        Keep RAI all-in.
        Check ordered rows, missing hands, snapped sizes, positions and remaining_spr.
        Avoid cross-format EV subtraction and causal claims."""
        result = compare_spots(self.source, self.owner(), spots, hand)
        result["rows"] = [guided(row) for row in result["rows"]]
        for row in result["rows"]:
            if "hand" in row:
                row["hand"] = guided(row["hand"])
        return guided(result, partial="Check each row before comparing. Use only solved rows.",
                      unavailable="No spot was solved. Check the hint on each row.")

    def search_solver_solutions(self, query: SolutionSearch) -> dict[str, Any]:
        """Find subscribed native tournament roots for HU or 3–9 players.
        All fields go inside query, e.g. {"query":{"players":2,"effective_bb":20}}.
        For ICM/PKO include format, phase and tournament_players. Rank by target_stacks in bb and
        effective_bb (average for unequal tables). Check stack_fit, coverage and cover_mismatches.
        Reuse solutions[].spot including mode_id without padding or first_in_position."""
        return guided(self.source.search(self.owner(), query),
                      no_solution="Check the table size and format. Relax optional filters within the requested format.")

    def query_icm_pressure(self,
        spot: SpotQuery, hero: str | None = None, villain: str | None = None,
    ) -> dict[str, Any]:
        """Set hero and villain to the two named seats to compare their risk premiums.
        Supply just hero for one row or neither for all pairs.
        Copy the ICM/PKO spot unchanged.
        Bubble factor and risk_premium (fraction vs chip EV, possibly negative in PKO) provide context only.
        Check missing pairs and bounties."""
        return guided(
            self.source.pressure(self.owner(), spot, hero, villain),
            invalid_position="Use distinct seats from positions. Supply hero when selecting villain.",
            no_solution="Check ICM or PKO coverage. Do not infer pressure for missing pairs.",
            partial="Use only the returned matrix entries. See missing_pairs for unavailable comparisons.",
        )

    def query_aggregate_report(self,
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
        result = self.source.aggregate_report(
            self.owner(), spot, hand=hand, cards=cards, group=group,
                    filters=filters, group_values=group_values, sort_action=sort_action,
                    descending=descending, offset=offset, limit=limit)
        if self.log:
            self.log("query_aggregate_report", spot, result)
        return guided(
            result,
            invalid_hand="Use hand only for turn reports with two distinct cards outside the fixed flop.",
            no_solution="Check the preflop line and whether the tree covers this report street.",
        )

    def query_range_chart(self, spot: SpotQuery) -> dict[str, Any]:
        """Render a compact 13x13 solver range grid for any preflop, flop, turn, or river node. The attached MCP Apps view displays the grid; summarize only key frequencies in text and do not redraw it as one bar per hand. For BTN 20bb first-in set spot.first_in_position=BTN and effective_bb=20. Postflop cells aggregate suits, so query an exact combo for suit-specific strategy."""
        result = self.source.range_chart(self.owner(), spot)
        if self.log:
            self.log("query_range_chart", spot, result)
        metadata = {key: value for key, value in result.items() if key != "png"}
        content = [{"type": "text", "text": json.dumps(guided(metadata), ensure_ascii=False)}]
        if result["status"] == "ok":
            content.append({"type": "image", "mimeType": "image/png",
                            "data": base64.b64encode(result["png"]).decode("ascii")})
        return {"content": content}

    def parse_hand_text(self,
        text: Annotated[str, Field(max_length=12000, description=(
            "One free-form or shorthand poker hand, or a pending preflop range question. "
            "Hero cards may be omitted for a whole-range question. Returns a legal action line, "
            "pending actor, validation issues, parse trace, and assumptions without querying a solver."))],
    ) -> dict[str, Any]:
        """Parse and validate a natural-language hand or preflop range spot before solver lookup. A pending_decision means the hero has not acted yet; replay advertised solver branches up to that actor and omit hand for a whole-range query. Check actor order and any assumed 2bb open size before interpreting strategy."""
        return self.hands.parse_text(self.owner(), text)

    def analyze_text_hand(self,
        text: Annotated[str, Field(max_length=12000, description=(
            "One completed free-form or shorthand poker hand accepted by the Telegram text flow. "
            "Returns parsed hand, per-decision grading, parse confidence, ICM and multiway approximation notes. "
            "Use for a user's hand narrative; never for in-progress play."))],
        solution_size: Annotated[Literal["multi", "single"] | None, Field(
            description="Omit for automatic single sizing on unequal tournament chip-EV stacks. Set only on explicit request.",
        )] = None,
    ) -> dict[str, Any]:
        """Parse one completed hand and grade each hero decision. Pass the original text.
        Omit solution_size for automatic selection. Inspect parsed_hand for action order and assumed opens.
        Check grading_status, solver_coverage, original and snapped sizes, depth retries and stack_context.
        status=ok means parse success only. Use query_hand_decision for detailed strategies."""
        return self.hands.analyze_text(self.owner(), text, solution_size)

    def analyze_structured_hand(self,
        hand: dict[str, Any],
        solution_size: Literal["multi", "single"] | None = None,
    ) -> dict[str, Any]:
        """Run the existing full multi-street solver analyzer on a parsed hand object. It includes ICM stack matching and marked multiway heads-up approximations; hard rules errors stop analysis. Use analyze_text_hand first for raw text."""
        if solution_size is not None:
            hand = {**hand, "solution_size": solution_size}
        return self.hands.analyze_structured(self.owner(), hand)

    def query_hand_decision(self,
        parsed_hand: dict[str, Any],
        street: Literal["preflop", "flop", "turn", "river"],
        decision_index: Annotated[int, Field(ge=1, description=(
            "1-based index of the hero's decision on this street; use 2 for a later "
            "decision after a raise or check-raise."))] = 1,
        hand: str | None = None,
        solution_size: Literal["multi", "single"] | None = None,
        include_ranges: bool = False,
    ) -> dict[str, Any]:
        """Revisit a completed decision by street and 1-based Hero index. Use parsed_hand from analyze_text_hand.
        Preserve followup_spot and ICM, multiway, depth and sizing warnings. Specify hand to get exact strategy.
        Omit hand or set include_ranges=true for all classes. Never infer preferences from no_solution."""
        if solution_size is not None:
            parsed_hand = {**parsed_hand, "solution_size": solution_size}
        return self.hands.query_decision(self.owner(), parsed_hand, street, decision_index, hand,
                                         include_ranges=include_ranges)


TOOLS = {method.__name__: validate_call(method) for method in (
    NodeTools.query_next_actions, NodeTools.query_spot_solution, NodeTools.advance_solver_node,
    NodeTools.normalize_preflop_node, NodeTools.compare_action_ev,
    NodeTools.query_range_breakdown, NodeTools.compare_solver_spots,
    NodeTools.search_solver_solutions, NodeTools.query_icm_pressure, NodeTools.query_aggregate_report,
    NodeTools.query_range_chart, NodeTools.parse_hand_text, NodeTools.analyze_text_hand,
    NodeTools.analyze_structured_hand, NodeTools.query_hand_decision,
)}


def call(name: str, uid: int, args: dict, *, client=None) -> dict:
    if name not in TOOLS:
        raise ToolHint(UNKNOWN_TOOL_HINT)
    if type(uid) is not int or uid <= 0 or not isinstance(args, dict):
        raise ValueError("Invalid solver tool request")
    if in_play(args.get("text")):
        raise ToolHint(POST_SESSION_ONLY)
    create = worker_responses(client) if client else None
    hands = HandAnalysisService(
        text_parser=partial(parse_block, allow_missing_hand=True, create_response=create),
        text_analyzer=partial(process_batch, create_response=create),
    )
    return TOOLS[name](NodeTools(LiveGTOW(), lambda: str(uid), hands=hands), **args)
