"""Deterministic post-session MCP tools with no live provider dependencies."""
from dataclasses import asdict, dataclass
import math
import re
from typing import Any, Callable

from src.hands.eval import evaluate
from src.hands.validator import validate_hand
from src.solver.decision import _icm_requested_percent
from src.solver.icm_modes import find_icm_params
from src.solver.tree_policy import CHIPEV_TREES


@dataclass(kw_only=True)
class HandTools:
    validator: Callable[[dict], Any] = validate_hand
    evaluator: Callable[[str, str], dict] = evaluate
    icm_resolver: Callable[..., dict] = find_icm_params

    def validate(self, hand: dict) -> dict:
        return {"status": "ok", "validation": asdict(self.validator(hand))}

    def evaluate(self, hand: str, board: str = "") -> dict:
        if board and not re.fullmatch(r"(?:[2-9TJQKA][cdhs]){2}", hand):
            return {"status": "invalid_input", "reason": "postflop hand needs exact cards and suits"}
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
            return {"status": "invalid_input", "reason": "2-9 ordered nonnegative stacks required"}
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
            return {"status": "resolution_failed", "error_type": type(exc).__name__}
        available = params.get("gametype") not in CHIPEV_TREES
        requested_percent = players_remaining_percent
        if requested_percent is None and phase:
            requested_percent = _icm_requested_percent({"phase": phase})
        if requested_percent is None and players_remaining is not None and tournament_size > 0:
            requested_percent = players_remaining / tournament_size * 100
        return {
            "status": "ok" if available else "no_icm_config",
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
        raise ValueError
    try:
        if name == "validate_hand" and isinstance(args.get("hand"), dict):
            return tools.validate(**args)
        if name == "evaluate_hand":
            board = args.get("board", "")
            if (not isinstance(args.get("hand"), str) or not isinstance(board, str)
                    or board and not re.fullmatch(r"(?:(?:10|[2-9TJQKA])[cdhs]){3,5}", board, re.I)):
                raise ValueError
            return tools.evaluate(**args)
        if name == "resolve_icm_spot":
            stacks = args.get("player_stacks")
            if (not isinstance(stacks, list) or not 2 <= len(stacks) <= 9
                    or type(args.get("pko", False)) is not bool
                    or not isinstance(args.get("preflop_actions", ""), str)
                    or not isinstance(args.get("phase"), (str, type(None)))
                    or type(args.get("tournament_size", 1000)) is not int):
                raise ValueError
            for field in ("players_remaining", "players_at_table"):
                if args.get(field) is not None and type(args[field]) is not int:
                    raise ValueError
            for value in [*stacks, args.get("players_remaining_percent"), args.get("average_stack_bb")]:
                if value is not None and (type(value) not in (float, int) or not math.isfinite(value)):
                    raise ValueError
            return tools.resolve_icm(**args)
    except (TypeError, AttributeError, KeyError, IndexError, OverflowError):
        raise ValueError from None
    raise ValueError
