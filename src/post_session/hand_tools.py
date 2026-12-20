"""Deterministic post-session MCP tools with no live provider dependencies."""
from dataclasses import asdict, dataclass
import math
import re
from typing import Any, Callable

from src.hands.eval import evaluate
from src.hands.validator import validate_hand
from src.post_session.argument_errors import ToolHint, UNKNOWN_TOOL_HINT
from src.solver.decision import _icm_requested_percent
from src.solver.icm_modes import find_icm_params
from src.solver.tree_policy import CHIPEV_TREES


@dataclass(kw_only=True)
class HandTools:
    validator: Callable[[dict], Any] = validate_hand
    evaluator: Callable[[str, str], dict] = evaluate
    icm_resolver: Callable[..., dict] = find_icm_params

    def validate(self, hand: dict) -> dict:
        validation = asdict(self.validator(hand))
        result = {"status": "ok", "validation": validation}
        if validation.get("hard"):
            result["hint"] = "Correct validation.hard issues before requesting a grade."
        return result

    def evaluate(self, hand: str, board: str = "") -> dict:
        if board and not re.fullmatch(r"(?:[2-9TJQKA][cdhs]){2}", hand):
            return {"status": "invalid_input", "reason": "With a board, provide two exact cards in hand, e.g. AsQh."}
        return {"status": "ok", "hand": hand, "board": board,
                "evaluation": self.evaluator(hand, board)}

    def resolve_icm(
        self,
        player_stacks: list[float | None],
        *,
        phase: str | None = None,
        pko: bool = False,
        tournament_size: int = 1000,
        players_remaining: int | None = None,
        players_remaining_percent: float | None = None,
        players_at_table: int | None = None,
        preflop_actions: str = "",
        average_stack_bb: float | None = None,
    ) -> dict:
        table_size = players_at_table if players_at_table is not None else len(player_stacks)
        if (not 2 <= len(player_stacks) <= 9
                or not len(player_stacks) <= table_size <= 9
                or not any(stack is not None and stack > 0 for stack in player_stacks)
                or any(stack is not None and (
                    isinstance(stack, bool) or not isinstance(stack, (float, int))
                    or not math.isfinite(stack) or stack < 0
                ) for stack in player_stacks)):
            return {"status": "invalid_input", "reason": (
                "Supply 2-9 ordered nonnegative player_stacks in bb with at least one positive stack. "
                "Use null for unknown seats. players_at_table must cover the stacks and be at most 9."
            )}
        if not phase and players_remaining is None and players_remaining_percent is None:
            return {
                "status": "needs_tournament_stage",
                "reason": "Provide the tournament phase, players remaining, or percent remaining before matching stack distribution.",
                "player_stacks": player_stacks,
            }
        try:
            # The MCP action prefix ends immediately before the requested seat.
            # A missing prefix or a later orbit cannot identify it by length.
            actions = preflop_actions.split("-") if preflop_actions else []
            hero_index = (len(actions) if actions and all(actions)
                          and len(actions) < len(player_stacks) == table_size else None)
            params = self.icm_resolver(
                hero_index=hero_index,
                player_stacks=player_stacks, phase=phase, pko=pko,
                tournament_size=tournament_size, players_remaining=players_remaining,
                players_remaining_percent=players_remaining_percent,
                players_at_table=players_at_table, preflop_actions=preflop_actions,
                average_stack_bb=average_stack_bb,
            )
        except Exception as exc:
            return {"status": "resolution_failed", "error_type": type(exc).__name__,
                    "reason": "ICM lookup failed. Retry later and withhold ICM conclusions."}
        available = params.get("gametype") not in CHIPEV_TREES
        requested_percent = players_remaining_percent
        if requested_percent is None and phase:
            requested_percent = _icm_requested_percent({"phase": phase})
        if requested_percent is None and players_remaining is not None and tournament_size > 0:
            requested_percent = players_remaining / tournament_size * 100
        return {
            "status": "ok" if available else "no_icm_config",
            **({} if available else {"reason": "No ICM match. Verify stage and table size. Do not use chip EV as ICM."}),
            "player_stacks": player_stacks,
            "requested_phase": phase,
            "icm_requested_percent": requested_percent,
            **params,
            "solver_gametype": params.get("gametype") if available else None,
            "solver_depth": params.get("depth") if available else None,
            "solver_stacks": params.get("stacks") if available else None,
        }


def local_tool(name, args):
    """Check MCP JSON types before invoking the same methods as the FastMCP server."""
    tools = HandTools()
    if not isinstance(args, dict):
        raise ToolHint("Supply arguments as a JSON object matching the tool schema.")
    try:
        if name == "validate_hand":
            if not isinstance(args.get("hand"), dict):
                raise ToolHint("Use the parsed_hand object from parse_hand_text as hand.")
            return tools.validate(**args)
        if name == "evaluate_hand":
            board = args.get("board", "")
            if not isinstance(args.get("hand"), str):
                raise ToolHint("Supply hand as a string, e.g. AsQh.")
            if not isinstance(board, str) or board and not re.fullmatch(r"(?:(?:10|[2-9TJQKA])[cdhs]){3,5}", board, re.I):
                raise ToolHint("Omit board preflop or supply 3-5 cards with suits, e.g. JsTs2c.")
            return tools.evaluate(**args)
        if name == "resolve_icm_spot":
            stacks = args.get("player_stacks")
            if not isinstance(stacks, list) or not 2 <= len(stacks) <= 9:
                raise ToolHint("Supply player_stacks as an ordered array of 2-9 stacks in bb.")
            if type(args.get("pko", False)) is not bool:
                raise ToolHint("Use a JSON boolean for pko (true or false).")
            if not isinstance(args.get("preflop_actions", ""), str):
                raise ToolHint("Use a dash-separated preflop_actions string, e.g. F-R2-C.")
            if not isinstance(args.get("phase"), (str, type(None))):
                raise ToolHint("Supply phase as a string, e.g. FT or near_bubble.")
            if type(args.get("tournament_size", 1000)) is not int:
                raise ToolHint("Use an integer for tournament_size.")
            for field in ("players_remaining", "players_at_table"):
                if args.get(field) is not None and type(args[field]) is not int:
                    raise ToolHint(f"Use an integer for {field}.")
            for field, values in (("player_stacks", stacks),
                                  ("players_remaining_percent", [args.get("players_remaining_percent")]),
                                  ("average_stack_bb", [args.get("average_stack_bb")])):
                if any(v is not None and (type(v) not in (float, int) or not math.isfinite(v)) for v in values):
                    raise ToolHint(f"Use finite numbers or null for {field}.")
            return tools.resolve_icm(**args)
    except (TypeError, AttributeError, KeyError, IndexError, OverflowError):
        raise ToolHint("Check the tool schema in tools/list. Remove extra fields and verify field types.") from None
    raise ToolHint(UNKNOWN_TOOL_HINT)
