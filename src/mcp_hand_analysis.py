"""Post-session MCP adapter for the existing live text and structured hand flows.

The live parser and solver remain the source of truth. This module only scopes
their calls to the verified Telegram user and projects a small, honest result
for MCP clients; it never persists a hand or exposes provider credentials.
"""

from __future__ import annotations

import json
import os
import re
import copy
import math
from dataclasses import asdict
from typing import Any, Callable


_USER_ID = re.compile(r"[1-9][0-9]{0,18}")
_CHIPEV_MTT = frozenset({"MTTGeneral", "MTTMRonlyGeneral"})


def _run_with_owner_session(owner: str, call: Callable[[], Any]) -> Any:
    """Bind the verified user's synchronized provider session to this thread."""
    if not _USER_ID.fullmatch(owner):
        raise PermissionError("verified Telegram identity required")
    inherited = os.environ.get("GTOW_USER_ID")
    if inherited is not None and inherited != owner:
        raise PermissionError("GTOW_USER_ID conflicts with verified identity")
    from gto_api import clear_user_token, set_user_token
    from gto_credentials import get_synced_credentials

    user_id = int(owner)
    credentials = get_synced_credentials(user_id)
    set_user_token(credentials.access_token, credentials.client_id, user_id)
    try:
        return call()
    finally:
        clear_user_token()


def _process_text(text: str, **kwargs) -> dict:
    from live_flow import process_batch

    return process_batch(text, **kwargs)


def _analyze_structured(hand: dict) -> dict:
    from analyze_hand import analyze_hand_full

    return analyze_hand_full(hand)


def _validate(hand: dict):
    from hand_validator import validate_hand

    return validate_hand(hand)


def _evaluate(hand: str, board: str) -> dict:
    from hand_eval import evaluate

    return evaluate(hand, board)


def _resolve_icm(**kwargs) -> dict:
    from icm_modes import find_icm_params

    return find_icm_params(**kwargs)


def _split_text(text: str) -> list[str]:
    from live_flow import split_batch

    return split_batch(text)


def _format_solution(solution: dict, position: str, hand: str | None) -> dict:
    from gto_formatter import format_action_summary, format_hand_detail, format_range_overview

    answer = {"summary": format_action_summary(solution)}
    if hand:
        answer["hand_strategy"] = format_hand_detail(solution, hand, position)
    else:
        answer["range"] = format_range_overview(solution, position)
    return answer


class HandAnalysisService:
    def __init__(
        self,
        *,
        text_analyzer: Callable[..., dict] = _process_text,
        structured_analyzer: Callable[[dict], dict] = _analyze_structured,
        validator: Callable[[dict], Any] = _validate,
        evaluator: Callable[[str, str], dict] = _evaluate,
        icm_resolver: Callable[..., dict] = _resolve_icm,
        session_runner: Callable[[str, Callable[[], Any]], Any] = _run_with_owner_session,
        splitter: Callable[[str], list[str]] = _split_text,
        solution_formatter: Callable[[dict, str, str | None], dict] = _format_solution,
    ):
        self.text_analyzer = text_analyzer
        self.structured_analyzer = structured_analyzer
        self.validator = validator
        self.evaluator = evaluator
        self.icm_resolver = icm_resolver
        self.session_runner = session_runner
        self.splitter = splitter
        self.solution_formatter = solution_formatter

    def analyze_text(self, owner: str, text: str) -> dict:
        """Parse, validate, repair, and grade one shorthand hand using live_flow."""
        if not isinstance(text, str) or not text.strip() or len(text) > 12000:
            return {"status": "invalid_input", "reason": "provide one hand in at most 12000 characters"}
        if len(self.splitter(text)) != 1:
            return {"status": "invalid_input", "reason": "provide exactly one hand"}
        try:
            result = self.session_runner(owner, lambda: self.text_analyzer(
                text, progress=lambda _message: None, _allow_parallel=False,
            ))
        except PermissionError:
            return {"status": "access_denied"}
        except Exception as exc:
            return {"status": "analysis_failed", "error_type": type(exc).__name__}
        entries = result.get("hands") or []
        if len(entries) != 1:
            return {"status": "analysis_failed", "reason": "unexpected hand count"}
        entry = entries[0]
        if not entry.get("ok"):
            return {
                "status": entry.get("error") or "analysis_failed",
                "refusal": entry.get("refusal") or [],
                "validation_hard": entry.get("validation_hard") or [],
            }
        row = entry.get("hand_row") or {}
        parsed = row.get("parsed_json") or "{}"
        parsed_hand = json.loads(parsed) if isinstance(parsed, str) else parsed
        nodes = []
        for decision in entry.get("dec_rows") or []:
            nodes.append({key: decision.get(key) for key in (
                "street", "decision_idx", "gametype", "strategy_context",
                "confidence", "approx_flags", "excluded", "taken_code",
                "best_code", "ev_loss_bb",
            )})
        icm_fallback = parsed_hand.get("tournament_type") == "icm" and any(
            node.get("street") == "preflop" and node.get("gametype") in _CHIPEV_MTT
            for node in nodes
        )
        return {
            "status": "ok", "persistence": "none", "echo": entry.get("echo"),
            "parsed_hand": parsed_hand,
            "decisions": entry.get("decisions") or [],
            "decision_nodes": nodes,
            "repairs": entry.get("repairs") or [],
            "validation_soft": entry.get("validation_soft") or [],
            "multiway_projection": entry.get("multiway_projection"),
            "icm_fallback_to_chipev": icm_fallback,
            "solver_context_warning": (
                "Requested ICM but no matching ICM solver configuration was available; "
                "preflop result uses chip EV. Do not present it as ICM strategy."
                if icm_fallback else None
            ),
            "review_url": entry.get("review_url"),
            "review_urls": entry.get("review_urls"),
        }

    def analyze_structured(self, owner: str, hand: dict) -> dict:
        """Run the shared multi-street analyzer after a hard rules gate."""
        report = self.validator(hand)
        validation = asdict(report)
        if not report.ok:
            return {"status": "validation_failed", "validation": validation}
        try:
            result = self.session_runner(owner, lambda: self.structured_analyzer(hand))
        except PermissionError:
            return {"status": "access_denied"}
        except Exception as exc:
            return {"status": "analysis_failed", "error_type": type(exc).__name__}
        icm_fallback = bool(result.get("is_icm") and result.get("gametype") in _CHIPEV_MTT)
        return {
            "status": "ok" if result.get("depth") is not None else "ungraded",
            "validation": validation,
            "text": result.get("text_compact") or result.get("text"),
            "gametype": result.get("gametype"), "is_icm": result.get("is_icm"),
            "depth": result.get("depth"), "stacks": result.get("stacks"),
            "hero_spots": result.get("hero_spots") or [],
            "multiway_note": result.get("multiway_note"),
            "icm_fallback_to_chipev": icm_fallback,
            "solver_context_warning": (
                "No matching ICM configuration; preflop analysis uses chip EV."
                if icm_fallback else None
            ),
        }

    def validate(self, hand: dict) -> dict:
        return {"status": "ok", "validation": asdict(self.validator(hand))}

    def query_decision(
        self,
        owner: str,
        parsed_hand: dict,
        street: str,
        decision_index: int = 1,
        hand: str | None = None,
    ) -> dict:
        """Locate one played hero decision using the shared multi-street analyzer.

        The returned followup_spot can be passed to the low-level MCP strategy,
        next-actions, or range-chart tools. It preserves the exact solver depth
        and the analyzer's ICM/multiway approximation notes.
        """
        if street not in {"preflop", "flop", "turn", "river"} or decision_index < 1:
            return {"status": "invalid_input"}
        report = self.validator(parsed_hand)
        validation = asdict(report)
        if not report.ok:
            return {"status": "validation_failed", "validation": validation}
        try:
            result = self.session_runner(
                owner, lambda: self.structured_analyzer(copy.deepcopy(parsed_hand)),
            )
        except PermissionError:
            return {"status": "access_denied"}
        except Exception as exc:
            return {"status": "analysis_failed", "error_type": type(exc).__name__}
        spots = result.get("hero_spots") or []
        solutions = result.get("solutions") or []
        indexes = [i for i, spot in enumerate(spots) if spot.get("street") == street]
        if decision_index > len(indexes):
            return {"status": "node_not_found", "available_decisions": len(indexes),
                    "validation": validation}
        index = indexes[decision_index - 1]
        spot = spots[index]
        params = dict(spot.get("params") or {})
        depth = params.get("depth")
        requested_depth = parsed_hand.get("effective_bb")
        if requested_depth is None and isinstance(depth, (float, int)):
            requested_depth = float(depth) - 0.125
        followup_spot = {
            key: params.get(key, "") for key in (
                "gametype", "stacks", "preflop_actions", "board",
                "flop_actions", "turn_actions", "river_actions",
            )
        }
        followup_spot["effective_bb"] = requested_depth
        followup_spot["solver_depth"] = depth
        position = spot.get("solver_hero_pos")
        answer = {
            "status": "no_solution", "street": street,
            "decision_index": decision_index,
            "position": position,
            "solver_params": params,
            "followup_spot": followup_spot,
            "multiway_note": result.get("multiway_note"),
            "is_icm": result.get("is_icm"),
            "validation": validation,
        }
        if result.get("is_icm") and params.get("gametype") in _CHIPEV_MTT:
            answer["icm_postflop_chipev"] = street != "preflop"
            answer["solver_context_warning"] = (
                "ICM modes are preflop-only; this postflop node uses chip EV."
                if street != "preflop" else
                "No matching ICM solver configuration; this preflop node uses chip EV."
            )
        solution = solutions[index] if index < len(solutions) else None
        if solution is None:
            return answer
        position = position or solution.get("game", {}).get("active_position")
        answer["position"] = position
        try:
            answer.update(self.solution_formatter(solution, position, hand))
        except Exception as exc:
            return {**answer, "status": "format_failed", "error_type": type(exc).__name__}
        answer["status"] = "ok"
        return answer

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
        try:
            params = self.icm_resolver(
                player_stacks=player_stacks, phase=phase, pko=pko,
                tournament_size=tournament_size, players_remaining=players_remaining,
                players_remaining_percent=players_remaining_percent,
                players_at_table=players_at_table, preflop_actions=preflop_actions,
                average_stack_bb=average_stack_bb,
            )
        except Exception as exc:
            return {"status": "resolution_failed", "error_type": type(exc).__name__}
        available = params.get("gametype") not in _CHIPEV_MTT
        return {
            "status": "ok" if available else "no_icm_config",
            "player_stacks": player_stacks,
            **params,
            "solver_gametype": params.get("gametype") if available else None,
            "solver_depth": params.get("depth") if available else None,
            "solver_stacks": params.get("stacks") if available else None,
        }
