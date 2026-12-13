"""Shared Study workflows and read-only tools for HTTP MCP and the Telegram coach."""

from functools import partial
from typing import Annotated, Any, Callable

import anyio
from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations
from pydantic import Field

from src.post_session import action_ev
from src.post_session.breakdown import BreakdownFilters, BreakdownGroup, range_breakdown
from src.post_session.live_gtow import LiveGTOW, SpotQuery
from src.post_session.solution_search import SolutionSearch
from src.post_session.spot_comparison import compare_spots


STUDY_WORKFLOWS = {
    "native_table_and_tournament": [
        {"tool": "search_solver_solutions",
         "when": "Use first for native HU or 3–9 handed tables, alternative stack distributions, sizing trees, events and ICM/PKO research.",
         "input": "For HU use query={players:2,effective_bb:20}. For nine seats use players:9. For PKO set format:pko, phase:near_bubble, tournament_players:1000, and target_stacks by position. Confirm the actual stage before using a candidate for a hand.",
         "read": "Choose solutions[].spot with its mode_id. Report stack_delta_bb, depth_delta_bb, bounty and cover differences. Respect coverage. Do not replace a missing solution with a padded eight-handed or chip-EV node."},
        {"tool": "query_next_actions",
         "input": "Pass the returned spot unchanged at the root. Count only native seats in positions. HU opens from SB. Never run normalize_preflop_node or first_in_position on a mode_id."},
        {"tool": "advance_solver_node",
         "input": "Follow each advertised action, preserving the returned spot. Add the exact board before postflop actions. Keep any size proxy visible."},
        {"tool": "query_spot_solution",
         "input": "Use the resulting spot and optional hand for strategy. Confirm position, actual depth and coverage."},
        {"tool": "query_icm_pressure",
         "when": "Explain tournament pressure in a selected ICM or PKO configuration.",
         "input": "Pass that spot with hero and villain for both directions, hero alone for one row or neither for the table. Report coverage, missing_pairs and negative premiums. These are all-in reference values, not universal call thresholds."},
    ],
    "partial_icm_stacks": [
        {"tool": "search_solver_solutions",
         "when": "ICM or PKO with some known stacks. Confirm table size and stage. Match field size when known.",
         "input": "For example query={players:8,format:icm,phase:near_bubble,tournament_players:1000,target_stacks:{CO:31,BTN:24,SB:19,BB:46},limit:5}. Leave unknown seats out.",
         "read": "Prefer matching coverage between key players. Report stack_delta_bb (solver minus input), stack_fit known seat count, mean/max absolute bb error, mean_absolute_fraction and unknown_positions. Unknown stacks do not contribute to error. Never call a partial fit exact."},
        {"tool": "compare_solver_spots",
         "input": "Use 2–3 closest plausible solutions[].spot with the same native action line, board and optional hand. Inspect sizing changes and failures separately.",
         "read": "Report the spread of hand frequencies or whether the preferred action changes. A close stack fit does not guarantee strategy agreement. Do not average away conflicting results."},
        {"tool": "query_icm_pressure",
         "when": "Coverage or strategy changes among candidates. Compare the same hero/villain pair in each configuration."},
    ],
    "decision_research": [
        {"tool": "compare_action_ev",
         "when": "Compare specific moves, measure the cost of simplifying a range or find close decisions.",
         "input": "Use exact action codes from query_spot_solution, e.g. action=R1.8, compare_to=X, hand=KsQh. Omit hand to weight all reachable combos.",
         "read": "delta_ev = action minus reference. best is the raw maximum even for zero-frequency sizes. Rare branches can be noisy. Use grading for played-hand verdicts."},
        {"tool": "query_range_breakdown",
         "when": "Explain a postflop range advantage or the composition of a size.",
         "input": "Group by hand_category, draw_category or equity buckets. Query unfiltered first for names. Pass an action to isolate one size. Repeat for the opponent without action.",
         "read": "action_given_group is the decision mix within a category. group_given_action describes the chosen action's composition. Both condition on filters. Report matched_combos and keep full player totals separate."},
        {"tool": "compare_solver_spots",
         "when": "Study sensitivity to stacks, sizing trees, format or stage.",
         "input": "Supply 2–6 spots, one per scenario. Copy each selected root and add that table's line and board. Numeric raises are requested in bb. Use RAI for all-in.",
         "read": "Rows follow input order. Check row and hand statuses, same_actor, sizing_changes, depth and pot. Compare strategies and composition. Different ranges and stacks can change together. Never subtract EV across formats or infer a causal effect."},
    ],
}


def register_study_tools(server: FastMCP, source: LiveGTOW, owner: Callable[[], str],
                         read_only: ToolAnnotations) -> None:
    @server.tool(annotations=read_only, structured_output=True)
    async def search_solver_solutions(query: SolutionSearch) -> dict[str, Any]:
        """Find subscribed native MTT roots for HU (players=2, SB opens) or 3–9 seats. Use before short-table strategy or stack/format comparisons. For ICM/PKO specify format, phase and field size. Rank by target_stacks in bb and effective_bb (average for unequal tables). Pass solutions[].spot including mode_id directly to query_spot_solution, query_next_actions or advance_solver_node. Use only returned positions in order. Never pad folds or use first_in_position. Check stack_fit, coverage and cover_mismatches. Compare the closest plausible candidates with compare_solver_spots."""
        return await anyio.to_thread.run_sync(source.search, owner(), query)

    @server.tool(annotations=read_only, structured_output=True)
    async def compare_action_ev(
        spot: SpotQuery, action: str, compare_to: str = "best", hand: str | None = None,
        limit: Annotated[int, Field(ge=1, le=20)] = 12,
    ) -> dict[str, Any]:
        """Compare solver action codes at one decision (e.g. R1.8 vs X). Use a class, exact combo or omit hand for the range. delta_ev = action minus reference. simplification_cost = reach-weighted raw best minus action before limiting rows. EV is in solver-native units. Raw best includes noisy zero-frequency actions. Fixed-strategy research only, never grade a played hand from this."""
        return await anyio.to_thread.run_sync(partial(
            source.study, owner(), spot, action_ev.compare_action_ev, action=action,
            compare_to=compare_to, hand=hand, limit=limit))

    @server.tool(annotations=read_only, structured_output=True)
    async def query_range_breakdown(
        spot: SpotQuery, position: str | None = None, group_by: BreakdownGroup = "hand_category",
        action: str | None = None, filters: BreakdownFilters | None = None,
    ) -> dict[str, Any]:
        """Explain postflop ranges by made hand, draw or equity bucket. Omit position for the actor. Other positions have no action mix. Use returned names in filters, e.g. hand_category=['top_pair'], min_equity=0.5. Optional action is a solver code. Within the filtered range, action_given_group is P(action|group), group_given_action is P(group|action). players totals are unfiltered. EQ is a fraction, EQR is equity realization."""
        return await anyio.to_thread.run_sync(partial(
            source.study, owner(), spot, range_breakdown, position=position,
            group_by=group_by, action=action, filters=filters))

    @server.tool(annotations=read_only, structured_output=True)
    async def query_icm_pressure(
        spot: SpotQuery, hero: str | None = None, villain: str | None = None,
    ) -> dict[str, Any]:
        """For an ICM/PKO spot from search_solver_solutions or resolve_icm_spot, inspect bubble factor and extra all-in equity required vs chip EV. Pass hero and villain for both directions, hero alone for one row, neither for all pairs. risk_premium is a fraction, possibly negative in PKO. Use as stack context only. Check missing pairs and bounties."""
        return await anyio.to_thread.run_sync(source.pressure, owner(), spot, hero, villain)

    @server.tool(annotations=read_only, structured_output=True)
    async def compare_solver_spots(
        spots: Annotated[list[SpotQuery], Field(min_length=2, max_length=6)],
        hand: str | None = None,
    ) -> dict[str, Any]:
        """Compare 2–6 scenarios, optionally for one hand. For depth sweeps repeat the line with different effective_bb. For native tables, ICM or different trees use separate search_solver_solutions roots and native lines. Numeric raises snap in bb at each branch. Compare players hand_categories shares and optional hand.status separately. RAI stays all-in. Read ordered rows, failures, actual sizes, positions, pot and remaining_spr. Avoid cross-format EV subtraction and causal claims."""
        return await anyio.to_thread.run_sync(compare_spots, source, owner(), spots, hand)
