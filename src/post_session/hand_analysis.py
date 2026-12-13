"""Post-session MCP adapter for the existing live text and structured hand flows.

The live parser and solver remain the source of truth. This module only scopes
their calls to the verified Telegram user and projects a small, honest result
for MCP clients; it never persists a hand or exposes provider credentials.
"""

from __future__ import annotations

import json
import re
import copy
import math
from dataclasses import asdict, dataclass
from functools import partial
from typing import Any, Callable

from src.solver.tree_policy import CHIPEV_TREES, SINGLE_SIZE_GAMETYPE, UnsupportedSolutionSize, select_hand_size

from src.hands.eval import evaluate
from src.hands.validator import validate_hand
from src.live.flow import process_batch
from src.live.parser import parse_block
from src.live.shorthand import split_batch
from src.post_session.live_gtow import (
    _USER_ID, owner_session, _format_solution, _hand_outside_solver_range,
)
from src.solver.analyze_hand import analyze_hand_full
from src.solver.icm_modes import find_icm_params


def _run_with_owner_session(owner: str, call: Callable[[], Any]) -> Any:
    with owner_session(owner):
        return call()


def _icm_requested_percent(hand: dict) -> float | None:
    percent = hand.get("players_remaining_percent")
    if percent is not None:
        return float(percent)
    phase = hand.get("phase")
    if phase:
        from src.solver.icm_modes import _percent_from_phase
        return _percent_from_phase(
            str(phase).strip().upper().replace(" ", "").replace("_", "").replace("-", ""))
    return None


def solver_spot_from_params(params: dict, parsed_hand: dict) -> dict:
    """Keep the exact solved tree when a client navigates from a played hand."""
    spot = {key: params.get(key, "") for key in (
        "gametype", "stacks", "preflop_actions", "board",
        "flop_actions", "turn_actions", "river_actions")}
    depth = params.get("depth")
    spot["solver_depth"] = depth
    spot["effective_bb"] = parsed_hand.get("effective_bb")
    if spot["effective_bb"] is None and isinstance(depth, (float, int)):
        spot["effective_bb"] = float(depth) - 0.125
    if spot["gametype"] == SINGLE_SIZE_GAMETYPE:
        spot["solution_size"] = "single"
    elif "_ICM" in str(spot["gametype"]):
        spot["icm_requested_percent"] = _icm_requested_percent(parsed_hand)
    return spot


def _solver_coverage(rows: list[dict], parsed_hand: dict,
                     depth_escalation: dict | None = None,
                     evaluator: Callable[[str, str], dict] | None = None) -> list[dict]:
    """Turn grader evidence into an explicit status for every hero decision."""
    from src.ledger.spot_taxonomy import walk_spots_from_parsed

    try:
        recorded = {(spot["street"], spot["decision_idx"]): spot
                    for spot in walk_spots_from_parsed(parsed_hand)}
    except (KeyError, TypeError, ValueError):
        recorded = {}
    street_boards = {}
    board = ""
    for street, source in zip(("flop", "turn", "river"),
                              parsed_hand.get("streets") or []):
        board = ((source.get("board") or source.get("cards") or source.get("card") or "")
                 if street == "flop" else
                 board + (source.get("card") or source.get("cards") or ""))
        street_boards[street] = board
    evaluations = {}
    hero_hand = parsed_hand.get("hero_hand")
    if evaluator and hero_hand:
        for street, cards in street_boards.items():
            try:
                evaluations[street] = evaluator(hero_hand, cards)
            except (ValueError, KeyError, TypeError):
                evaluations[street] = None
    coverage = []
    for row in rows:
        street = row.get("street")
        index = row.get("decision_idx")
        spot = recorded.get((street, index), {})
        flags = row.get("approx_flags") or []
        reason = next((flag.split(":", 1)[1] for flag in flags
                       if flag.startswith("unsolved:")), None)
        status = (reason if reason else
                  "ungraded" if row.get("ev_loss_bb") is None else
                  "approximate" if row.get("excluded") else "solved")
        retry_flag = next((flag for flag in flags if flag.startswith((
            "depth_escalated:", "depth_escalation_offrange:",
            "depth_escalation_no_solution:"))), None)
        retry_depth = (float(retry_flag.split(":", 1)[1]) if retry_flag else
                       (depth_escalation or {}).get("depth_bb") if
                       "depth_escalation_failed" in flags else None)
        retry_result = ("solved" if retry_flag and retry_flag.startswith("depth_escalated:")
                        else "offrange" if retry_flag and retry_flag.startswith(
                            "depth_escalation_offrange:")
                        else "no_solution" if retry_flag and retry_flag.startswith(
                            "depth_escalation_no_solution:")
                        else "failed" if "depth_escalation_failed" in flags else None)
        params = row.get("solver_params") or {}
        solver_spot = solver_spot_from_params(params, parsed_hand) if params else None
        recorded_action = row.get("recorded_action") or spot.get("hero_action_raw")
        recorded_size = row.get("recorded_size_bb")
        if recorded_size is None:
            recorded_size = spot.get("hero_size")
        if recorded_size is None and isinstance(recorded_action, str) and recorded_action.startswith("R"):
            try:
                recorded_size = float(recorded_action[1:])
            except ValueError:
                pass
        solver_action = row.get("solver_action") or row.get("taken_code")
        try:
            solver_size = (float(solver_action[1:]) if isinstance(solver_action, str)
                           and solver_action.startswith("R") else None)
        except (TypeError, ValueError):
            solver_size = None
        coverage.append({
            "street": street, "decision_index": index,
            "board": street_boards.get(street),
            "hero_hand_eval": evaluations.get(street),
            "status": status, "reason": reason,
            "solver_gametype": row.get("gametype"),
            "solver_spot": solver_spot,
            "recorded_action": recorded_action,
            "recorded_size_bb": recorded_size,
            "solver_action": solver_action,
            "solver_size_bb": solver_size,
            "best_solver_action": row.get("best_code"),
            "ev_loss_bb": row.get("ev_loss_bb") if status == "solved" else None,
            "approximate_ev_loss_bb": (row.get("ev_loss_bb") if status == "approximate"
                                        else None),
            "approximation_flags": flags,
            "retry_depth_bb": retry_depth,
            "retry_result": retry_result,
            "depth_retry_trace": row.get("depth_retry_trace") or [],
        })
    return coverage


@dataclass(kw_only=True)
class HandAnalysisService:
    text_analyzer: Callable[..., dict] = process_batch
    text_parser: Callable[[str], dict | None] = partial(parse_block, allow_missing_hand=True)
    structured_analyzer: Callable[[dict], dict] = analyze_hand_full
    validator: Callable[[dict], Any] = validate_hand
    evaluator: Callable[[str, str], dict] = evaluate
    icm_resolver: Callable[..., dict] = find_icm_params
    session_runner: Callable = _run_with_owner_session
    splitter: Callable[[str], list[str]] = split_batch
    solution_formatter: Callable = _format_solution

    def _invalid_text(self, text):
        if not isinstance(text, str) or not text.strip() or len(text) > 12000:
            return {"status": "invalid_input", "reason": "provide one hand in at most 12000 characters"}
        if len(self.splitter(text)) != 1:
            return {"status": "invalid_input", "reason": "provide exactly one hand"}
        return None

    def parse_text(self, owner: str, text: str) -> dict:
        """Return the same live parser's legal action line before solver calls."""
        if not _USER_ID.fullmatch(str(owner)):
            return {"status": "access_denied"}
        if error := self._invalid_text(text):
            return error
        try:
            hand = self.text_parser(text)
        except Exception as exc:
            return {"status": "parse_failed", "error_type": type(exc).__name__}
        if not hand:
            return {"status": "parse_failed"}
        if hand.get("_refused"):
            return {"status": "refused", "refusal": hand["_refused"]}
        if select_hand_size(hand) == "single":
            hand = {**hand, "solution_size": "single"}
        report = self.validator(hand)
        pending = hand.get("_pending_actors") or []
        hero = hand.get("hero_position")
        pending_decision = None
        if report.ok and not hand.get("streets") and pending and pending[0] == hero:
            pending_decision = {
                "street": "preflop", "actor": hero,
                "hand": hand.get("hero_hand"),
                "effective_bb": hand.get("effective_bb"),
                "raw_preflop_actions": hand.get("preflop_actions"),
                "requires_solver_branch_normalization": True,
            }
        tournament_context = None
        if hand.get("tournament_type") == "icm":
            tournament_context = {
                "phase": hand.get("phase"),
                "players_remaining_percent": _icm_requested_percent(hand),
                "players_remaining": hand.get("players_remaining"),
                "tournament_size": hand.get("tournament_size") or 1000,
                "player_stacks": hand.get("player_stacks"),
                "average_stack_bb": hand.get("average_stack_bb"),
                "resolution_required_before_node_query": True,
            }
        return {
            "status": ("spot_parsed" if pending_decision and not hand.get("hero_hand")
                       else "ok" if report.ok else "invalid_hand"),
            "parsed_hand": hand,
            "pending_decision": pending_decision,
            "tournament_context": tournament_context,
            "validation_hard": [asdict(issue) for issue in report.hard],
            "validation_soft": [asdict(issue) for issue in report.soft],
            "assumptions": hand.get("_solver_assumptions") or [],
            "parse_flags": hand.get("_parse_flags") or [],
            "parse_trace": hand.get("_parse_trace") or [],
        }

    def analyze_text(self, owner: str, text: str, solution_size: str | None = None) -> dict:
        """Parse, validate, repair, and grade one shorthand hand using live_flow."""
        if error := self._invalid_text(text):
            return error
        try:
            result = self.session_runner(owner, lambda: self.text_analyzer(
                text, progress=lambda _message: None, _allow_parallel=False,
                solution_size=solution_size,
            ))
        except UnsupportedSolutionSize as exc:
            return {"status": "unsupported_solution", "reason": str(exc)}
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
            node = {key: decision.get(key) for key in (
                "street", "decision_idx", "gametype", "strategy_context",
                "confidence", "approx_flags", "excluded", "taken_code",
                "best_code", "ev_loss_bb", "solver_params", "solver_action",
                "recorded_action",
                "recorded_size_bb",
            )}
            if node["excluded"]:
                node["ev_loss_bb"] = None
            nodes.append(node)
        coverage = _solver_coverage(entry.get("dec_rows") or [], parsed_hand,
                                    entry.get("depth_escalation"), self.evaluator)
        coverage_by_key = {(item["street"], item["decision_index"]): item
                           for item in coverage}
        decisions = []
        for decision in entry.get("decisions") or []:
            displayed = dict(decision)
            covered = coverage_by_key.get((displayed.get("street"), displayed.get("idx")))
            if covered and covered["status"] != "solved":
                displayed["ev_loss"] = None
                displayed["solver_avatar_only"] = covered["status"] == "approximate"
            decisions.append(displayed)
        solved_count = sum(item["status"] == "solved" for item in coverage)
        grading_status = ("no_decisions" if not coverage else
                          "complete" if solved_count == len(coverage) else
                          "partial" if any(item["status"] in {"solved", "approximate"}
                                           for item in coverage) else "ungraded")
        icm_resolution = entry.get("icm_resolution") or {}
        icm_requested = parsed_hand.get("tournament_type") == "icm"
        icm_fallback = icm_requested and (
            icm_resolution.get("gametype") in CHIPEV_TREES or any(
                node.get("street") == "preflop"
                and node.get("gametype") in CHIPEV_TREES
                for node in nodes
            )
        )
        selected_icm_type = icm_resolution.get("gametype")
        icm_applied = (icm_requested and not icm_fallback
                       and selected_icm_type is not None
                       and selected_icm_type not in CHIPEV_TREES)
        first_solver_spot = next((item["solver_spot"] for item in coverage
                                  if item.get("solver_spot")), {})
        stack_note = parsed_hand.get("_single_stack_note")
        solver_stacks = icm_resolution.get("solver_stacks")
        if first_solver_spot.get("solution_size") == "single" and first_solver_spot.get("stacks"):
            from src.solver.icm_modes import _parse_stacks
            solver_stacks = _parse_stacks(first_solver_spot["stacks"].split("-"))
        stack_context = {
            "effective_bb": parsed_hand.get("effective_bb"),
            "provided_stacks_bb": (icm_resolution.get("user_stacks")
                                   or parsed_hand.get("player_stacks")),
            "solver_stacks_bb": solver_stacks,
            "solver_gametype": (icm_resolution.get("gametype")
                                or first_solver_spot.get("gametype")),
            "solver_depth": (icm_resolution.get("depth")
                             or first_solver_spot.get("solver_depth")),
            "approximation_note": icm_resolution.get("approximation_note") or stack_note,
            "icm_requested": icm_requested, "icm_applied": icm_applied,
        }
        warnings = [stack_note] if stack_note else []
        if icm_fallback:
            warnings.append("Requested ICM but no matching ICM solver configuration was available; "
                            "preflop result uses chip EV. Do not present it as ICM strategy.")
        if grading_status != "complete":
            warnings.append("A parsed hand does not imply solver coverage. Only status=solved "
                            "nodes support exact solver conclusions; approximate nodes "
                            "require their flags, and ungraded streets have no solver verdict.")
        return {
            "status": "ok", "persistence": "none", "echo": entry.get("echo"),
            "solution_size": parsed_hand.get("solution_size", "multi"),
            "parsed_hand": parsed_hand,
            "decisions": decisions,
            "decision_nodes": nodes,
            "solver_context": "icm" if icm_applied else "chip_ev",
            "grading_status": grading_status,
            "solver_coverage": coverage,
            "stack_context": stack_context,
            "depth_escalation": entry.get("depth_escalation"),
            "repairs": entry.get("repairs") or [],
            "validation_soft": entry.get("validation_soft") or [],
            "multiway_projection": entry.get("multiway_projection"),
            "icm_fallback_to_chipev": icm_fallback,
            "solver_context_warning": " ".join(warnings) if warnings else None,
            "review_url": entry.get("review_url"),
            "review_urls": entry.get("review_urls"),
        }

    def _solve(self, owner, hand):
        """Validate first and isolate solver mutations from the caller's hand."""
        report = self.validator(hand)
        validation = asdict(report)
        if not report.ok:
            return {"status": "validation_failed", "validation": validation}, None
        try:
            return self.session_runner(owner, lambda: self.structured_analyzer(copy.deepcopy(hand))), validation
        except UnsupportedSolutionSize as exc:
            return {"status": "unsupported_solution", "reason": str(exc)}, None
        except PermissionError:
            return {"status": "access_denied"}, None
        except Exception as exc:
            return {"status": "analysis_failed", "error_type": type(exc).__name__}, None

    def analyze_structured(self, owner: str, hand: dict) -> dict:
        """Run the shared multi-street analyzer after a hard rules gate."""
        result, validation = self._solve(owner, hand)
        if validation is None:
            return result
        icm_fallback = bool(result.get("is_icm") and result.get("gametype") in CHIPEV_TREES)
        return {
            "status": "ok" if result.get("depth") is not None else "ungraded",
            "validation": validation,
            "text": result.get("text_compact") or result.get("text"),
            "solution_size": result.get("solution_size", "multi"),
            "gametype": result.get("gametype"), "is_icm": result.get("is_icm"),
            "depth": result.get("depth"), "stacks": result.get("stacks"),
            "hero_spots": result.get("hero_spots") or [],
            "multiway_note": result.get("multiway_note"),
            "icm_fallback_to_chipev": icm_fallback,
            "solver_context_warning": (
                "No matching ICM configuration; preflop analysis uses chip EV."
                if icm_fallback else result.get("single_stack_note") or None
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
        result, validation = self._solve(owner, parsed_hand)
        if validation is None:
            return result
        return self.cached_decision(result, parsed_hand, street, decision_index, hand, validation)

    def cached_decision(
        self, result: dict, parsed_hand: dict, street: str,
        decision_index: int, hand: str | None, validation: dict,
    ) -> dict:
        """Read the same decision from an already analyzed, user-scoped hand."""
        if street not in {"preflop", "flop", "turn", "river"} or decision_index < 1:
            return {"status": "invalid_input"}
        spots = result.get("hero_spots") or []
        solutions = result.get("solutions") or []
        indexes = [i for i, spot in enumerate(spots) if spot.get("street") == street]
        if decision_index > len(indexes):
            return {"status": "node_not_found", "available_decisions": len(indexes),
                    "validation": validation}
        index = indexes[decision_index - 1]
        spot = spots[index]
        params = dict(spot.get("params") or {})
        position = spot.get("solver_hero_pos")
        answer = {
            "status": "no_solution", "street": street,
            "decision_index": decision_index,
            "position": position,
            "solver_params": params,
            "followup_spot": solver_spot_from_params(params, parsed_hand),
            "multiway_note": result.get("multiway_note"),
            "is_icm": result.get("is_icm"),
            "validation": validation,
        }
        if result.get("is_icm") and params.get("gametype") in CHIPEV_TREES:
            answer["icm_postflop_chipev"] = street != "preflop"
            answer["solver_context_warning"] = (
                "ICM modes are preflop-only; this postflop node uses chip EV."
                if street != "preflop" else
                "No matching ICM solver configuration; this preflop node uses chip EV."
            )
        elif params.get("gametype") == SINGLE_SIZE_GAMETYPE:
            answer["solver_context_warning"] = (
                result.get("single_stack_note") or parsed_hand.get("_single_stack_note")
            )
        solution = solutions[index] if index < len(solutions) else None
        if solution is None:
            return answer
        position = position or solution.get("game", {}).get("active_position")
        answer["position"] = position
        offrange = bool(hand and position and _hand_outside_solver_range(
            solution, position, hand))
        try:
            answer.update(self.solution_formatter(
                solution, position, None if offrange else hand))
        except Exception as exc:
            return {**answer, "status": "format_failed", "error_type": type(exc).__name__}
        answer["status"] = "offrange" if offrange else "ok"
        if offrange:
            answer["reason"] = "exact_hand_outside_node_range"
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
