"""Member-scoped online history and on-demand ChipEV review."""
from datetime import datetime
from typing import Annotated, Any

from pydantic import Field, ValidationError, validate_call

from src.gtow.api import API_BASE, _get_with_retry, provider_call
from src.gtow.cache import operation_cache
from src.hands.validator import validate_hand
from src.ledger import online_review
from src.live.decisions import build_hand_rows
from src.live.grading import grade_hand_with_escalation
from src.post_session.argument_errors import ToolHint, UNKNOWN_TOOL_HINT, argument_error
from src.post_session.hand_analysis import _solver_coverage
from src.solver.tree_policy import UnsupportedSolutionSize, supports_single_size

Cursor = Annotated[str, Field(min_length=1, max_length=96)] | None
HandId = Annotated[str, Field(pattern=r"^[a-zA-Z0-9_-]{1,80}$")]


class OnlineTools:
    def __init__(self, read, owner, hand_service):
        self.read = read
        self.owner = owner
        self.hands = hand_service

    async def list_online_sessions(
        self, limit: Annotated[int, Field(strict=True, ge=1, le=20)] = 5, cursor: Cursor = None,
    ) -> dict[str, Any]:
        """List my latest synced online sessions, newest first. Pass next_cursor to continue."""
        return await self.read(self.owner(), online_review.list_sessions, limit, cursor)

    async def list_online_hands(
        self, session_id: Annotated[int, Field(strict=True, gt=0, lt=2**53)],
        limit: Annotated[int, Field(strict=True, ge=1, le=50)] = 15, cursor: Cursor = None,
    ) -> dict[str, Any]:
        """Page through one online session by session_id. Reuse next_cursor with the same session."""
        return await self.read(self.owner(), online_review.list_hands, session_id, limit, cursor)

    async def get_online_hand(
        self, hand_id: HandId, fetch_missing: Annotated[bool, Field(strict=True)] = False,
    ) -> dict[str, Any]:
        """Recall stacks and actions. For missing_detail retry with fetch_missing=true using my provider access."""
        owner = self.owner()
        record = await self.read(owner, online_review.get_hand, hand_id)
        if fetch_missing and record.get("reason") == "missing_detail":
            return await provider_call(self.hands.session_runner, owner, lambda: _recover(record))
        return record

    async def analyze_online_hand(self, hand_id: HandId) -> dict[str, Any]:
        """After discussing the play, regrade one completed MTT hand in ChipEV. Keep approximate losses out of statistics."""
        owner = self.owner()
        record = await self.read(owner, online_review.get_hand, hand_id)
        if record["status"] != "ok" and record.get("reason") != "missing_detail":
            return record
        return await provider_call(self.hands.session_runner, owner, lambda: grade_online(record))


ONLINE_TOOLS = {method.__name__: validate_call(method) for method in (
    OnlineTools.list_online_sessions, OnlineTools.list_online_hands,
    OnlineTools.get_online_hand, OnlineTools.analyze_online_hand,
)}


async def call_online(conn, name, args, owner, hand_service):
    async def read(uid, query, *params):
        return await query(conn, *params)

    if name not in ONLINE_TOOLS:
        raise ToolHint(UNKNOWN_TOOL_HINT)
    try:
        return await ONLINE_TOOLS[name](OnlineTools(read, lambda: owner, hand_service), **args)
    except ValidationError as exc:
        raise ToolHint(argument_error(exc)) from None


def _recover(record):
    """Only recover a missing archive after a successful member-scoped lookup."""
    hand_id = record["hand"]["hand_id"]
    response = _get_with_retry(f"{API_BASE}/v4/hand-history/hands/{hand_id}/", {})
    if response.status_code != 200:
        return record
    detail = response.json()
    if not isinstance(detail, dict) or detail.get("id") != hand_id:
        return record
    return online_review.replay_detail(record["hand"], detail)


def grade_online(record):
    if record.get("reason") == "missing_detail":
        record = _recover(record)
        if record["status"] != "ok":
            return record
    hand = dict(record["parsed_hand"], gametype="MTTGeneral", solution_size="single")
    stacks = hand.get("player_stacks") or []
    if not supports_single_size(hand):
        return {"status": "unsupported_solution", "reason": "Requires a 3–9 seat MTT hand."}
    if len(stacks) != hand["players_at_table"] or not all(s and s > 0 for s in stacks):
        return {"status": "ungraded", "reason": "Missing physical stacks."}
    validation = validate_hand(hand)
    if not validation.ok:
        return {"status": "validation_failed", "validation_hard": [i.message for i in validation.hard]}
    try:
        with operation_cache():
            devs, traces = grade_hand_with_escalation(hand)
    except UnsupportedSolutionSize as exc:
        return {"status": "unsupported_solution", "reason": str(exc)}
    played = datetime.fromisoformat(record["hand"]["played_at"])
    _, rows = build_hand_rows(hand, hand["hand_id"], played, "", devs, traces)
    coverage = _solver_coverage(rows, hand)
    for node, row in zip(coverage, rows, strict=True):
        node.update(spot_leaf=row["spot_leaf"], spot_category=row["spot_category"],
                    parse_confidence=row["confidence"], excluded=row["excluded"] or row["discarded"],
                    solver_frequencies=(row["_dev"] or {}).get("all_freqs"))
    return {
        "status": "ok" if any(n["status"] in ("solved", "approximate") for n in coverage) else "ungraded",
        "hand_id": hand["hand_id"], "strategy_context": "chipev", "solution_size": "single",
        "parsed_hand": {k: v for k, v in hand.items() if not k.startswith("_")},
        "solver_coverage": coverage,
        "approximation_note": hand.get("_single_stack_note"),
    }
