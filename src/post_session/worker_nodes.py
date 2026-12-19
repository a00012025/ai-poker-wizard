"""Typed solver queries shared between FastMCP and a private Python Worker."""
from typing import Annotated, Any, Callable, Literal

from pydantic import Field, validate_call

from src.post_session import action_ev
from src.post_session.breakdown import BreakdownFilters, BreakdownGroup, range_breakdown
from src.post_session.live_gtow import LiveGTOW, SpotQuery
from src.post_session.node_navigation import advance_node, normalize_preflop_prefix
from src.post_session.spot_comparison import compare_spots
from src.solver.tree_policy import supports_single_size


class NodeTools:
    def __init__(self, source: LiveGTOW, owner: Callable[[], str], log: Callable | None = None):
        self.source = source
        self.owner = owner
        self.log = log

    def query_next_actions(
        self, spot: SpotQuery,
    ) -> dict[str, Any]:
        """List available actions at a poker solver node. For an exact native table pass search_solver_solutions spot unchanged. For played ICM hands call resolve_icm_spot and copy its selected gametype, depth, stacks and icm_requested_percent. For chip-EV BTN 20bb first-in, set effective_bb=20 and first_in_position=BTN. This lists actions, not hand ranges; use query_spot_solution for ranges."""
        result = self.source.next_actions(self.owner(), spot)
        if self.log:
            self.log("query_next_actions", spot, result)
        return result

    def query_spot_solution(
        self, spot: SpotQuery,
        hand: Annotated[str, Field(
            min_length=2, max_length=4,
            description="Optional hand class (22, A2s, A7o) or exact two cards (Kh8s). Full action-by-hand range is returned either way; exact cards select combo strategy when available.",
        )] | None = None,
    ) -> dict[str, Any]:
        """Get native HU to 9-handed strategy using search_solver_solutions spot unchanged. Get all action sizes, overall frequencies, compressed ranges, action_ranges, and optional hand strategy at a solver node. For a played hand, pass solver_coverage.solver_spot and hand: raw bet sizes differ from provider codes and cause false no_solution. Keep the coverage node's depth and sizing approximation when explaining this result. For BTN 20bb first-in open-shove range, set spot.effective_bb=20 and spot.first_in_position=BTN. status=offrange means this exact combo has no strategy at this node; the overall range remains available."""
        result = self.source.strategy(self.owner(), spot, hand)
        if self.log:
            self.log("query_spot_solution", spot, result)
        return result

    def advance_solver_node(
        self, spot: SpotQuery,
        street: Literal["preflop", "flop", "turn", "river"],
        action_code: str | None = None,
        bet_size_bb: float | None = None,
        pot_fraction: float | None = None,
    ) -> dict[str, Any]:
        """Follow a real solver branch. First lists available actions at spot, then returns the next queryable spot using exactly one of action_code, bet_size_bb, or pot_fraction. Use this before asking about a hypothetical bet size; it snaps to the closest available size and reports the approximation. The returned spot can be sent to query_spot_solution, query_next_actions, or query_range_chart."""
        board_street = {0: "preflop", 3: "flop", 4: "turn", 5: "river"}[len(spot.board) // 2]
        if street != board_street:
            return {"status": "invalid_request", "reason": "street does not match board"}
        current = self.source.next_actions(self.owner(), spot)
        if self.log:
            self.log("advance_solver_node", spot, current)
        if current["status"] != "ok":
            return current
        result = advance_node(current["spot"], current["actions"], street=street,
                              action_code=action_code, bet_size_bb=bet_size_bb,
                              pot_fraction=pot_fraction)
        if result["status"] == "ok":
            result["spot"] = SpotQuery.model_validate(result["spot"]).navigation_spot()
        return result

    def normalize_preflop_node(
        self, effective_bb: float,
        players_at_table: Annotated[int, Field(ge=2, le=8,
            description="Physical table size, 2 to 8. For 9-handed hands use analyze_text_hand or query_hand_decision so the existing 9-to-8 mapping can validate the whole hand.")],
        acting_position: str,
        preflop_actions: str = "",
        first_in: bool = False,
        solution_size: Literal["multi", "single"] = "multi",
    ) -> dict[str, Any]:
        """Map a 2-8 player tournament preflop decision to the 8-seat solver tree. For an unopened position set first_in=true; otherwise give the physical-table preflop action prefix. Returns a queryable spot and explicit seat-padding notes. Use the full-hand analyzer for 9-handed or multiway postflop spots."""
        self.owner()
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

    def compare_action_ev(
        self, spot: SpotQuery, action: str, compare_to: str = "best", hand: str | None = None,
        limit: Annotated[int, Field(ge=1, le=20)] = 12,
    ) -> dict[str, Any]:
        """Compare solver action codes at one decision (e.g. R1.8 vs X). Use a class, exact combo or omit hand for the range. delta_ev = action minus reference. simplification_cost = reach-weighted raw best minus action before limiting rows. EV is in solver-native units. Raw best includes noisy zero-frequency actions. Fixed-strategy research only, never grade a played hand from this."""
        return self.source.study(
            self.owner(), spot, action_ev.compare_action_ev, action=action,
            compare_to=compare_to, hand=hand, limit=limit)

    def query_range_breakdown(
        self, spot: SpotQuery, position: str | None = None, group_by: BreakdownGroup = "hand_category",
        action: str | None = None, filters: BreakdownFilters | None = None,
    ) -> dict[str, Any]:
        """Explain postflop ranges by made hand, draw or equity bucket. Omit position for the actor. Other positions have no action mix. Use returned names in filters, e.g. hand_category=['top_pair'], min_equity=0.5. Optional action is a solver code. Within the filtered range, action_given_group is P(action|group), group_given_action is P(group|action). players totals are unfiltered. EQ is a fraction, EQR is equity realization."""
        return self.source.study(
            self.owner(), spot, range_breakdown, position=position,
            group_by=group_by, action=action, filters=filters)

    def compare_solver_spots(
        self, spots: Annotated[list[SpotQuery], Field(min_length=2, max_length=6)],
        hand: str | None = None,
    ) -> dict[str, Any]:
        """Compare 2–6 scenarios, optionally for one hand. For depth sweeps repeat the line with different effective_bb. For native tables, ICM or different trees use separate search_solver_solutions roots and native lines. Numeric raises snap in bb at each branch. Compare players hand_categories shares and optional hand.status separately. RAI stays all-in. Read ordered rows, failures, actual sizes, positions, pot and remaining_spr. Avoid cross-format EV subtraction and causal claims."""
        return compare_spots(self.source, self.owner(), spots, hand)


TOOLS = {method.__name__: validate_call(method) for method in (
    NodeTools.query_next_actions, NodeTools.query_spot_solution, NodeTools.advance_solver_node,
    NodeTools.normalize_preflop_node, NodeTools.compare_action_ev,
    NodeTools.query_range_breakdown, NodeTools.compare_solver_spots,
)}


def call(name: str, uid: int, args: dict) -> dict:
    if name not in TOOLS or type(uid) is not int or uid <= 0 or not isinstance(args, dict):
        raise ValueError("Invalid solver tool request")
    return TOOLS[name](NodeTools(LiveGTOW(), lambda: str(uid)), **args)
