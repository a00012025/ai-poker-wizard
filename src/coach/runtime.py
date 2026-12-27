"""Run the coach with optional session and MCP tools."""

from __future__ import annotations

import inspect
import json
import logging
import re
import time
from dataclasses import dataclass
from typing import Any, Callable

from src.coach import video
from src.coach.context import RangeDetail, keep_range_view, requested_ranges
from src.coach.mcp_menu import CoachMenu
from src.post_session.eligibility import FINISH_HAND, in_play
from src.coach.evidence import (
    FINAL_COACH_SYSTEM,
    MCP_STRATEGY_TOOLS,
    bounded_context,
    display_exact_cards,
)
from src.coach.prompts import _normalize_terms
from src.solver.tree_policy import CHIPEV_TREES, unequal_stacks
from src.strategy.learning_goal import standalone_topic, video_followup


@dataclass(frozen=True)
class WorkflowDeps:
    get_hand_context: Callable[[int], dict | None]
    build_evidence_context: Callable[[int], str]
    history_for_evidence: Callable[[int], str]
    execute_tool: Callable[..., Any]
    model_response: Callable[..., Any]
    accept_history: Callable[[int, str, str], None]
    tool_status: Callable[[str], str]
    model: str
    max_tool_calls: int
    max_evidence_rounds: int
    reasoning: str
    max_output_tokens: int
    logger: logging.Logger
    mcp_tools: Callable[..., Any] | None = None
    mcp_call: Callable[..., Any] | None = None
    record_tool_call: Callable[..., Any] | None = None
    study_response: Callable[..., Any] | None = None
    previous_turn: Callable[[int], tuple[str, str]] | None = None


async def _record_tool_call(deps: WorkflowDeps, **payload) -> None:
    if deps.record_tool_call is None:
        return
    try:
        result = deps.record_tool_call(**payload)
        if inspect.isawaitable(result):
            await result
    except Exception as exc:
        deps.logger.debug(
            "[chat=%s] save_tool_call dispatch failed: %s",
            payload.get("chat_id"),
            exc,
        )


def _range_requested(node: dict, question: str) -> RangeDetail | None:
    streets = requested_ranges(question)
    street = node.get("street")
    spot = node.get("spot")
    if isinstance(spot, dict) and isinstance(board := spot.get("board", ""), str):
        street = {0: "preflop", 6: "flop", 8: "turn", 10: "river"}.get(len(board))
    if street is None:
        return max(streets.values(), default=None)
    return streets.get(street) if isinstance(street, str) else None


def hand_tool_args(name: str, args: dict, context: dict | None, question: str = "") -> dict:
    """Pin coach navigation to the reviewed tree, leaving new hand analyses independent."""
    spot = args.get("spot")
    if name in MCP_STRATEGY_TOOLS and args.get("hand") and _range_requested(args, question):
        args = dict(args, include_ranges=True)
    solution_size = (context or {}).get("solution_size")
    if solution_size not in ("single", "multi"):
        return args
    if isinstance(spot, dict) and spot.get("mode_id") is not None:
        return args
    if isinstance(spot, dict) and spot.get("gametype", "MTTGeneral") in CHIPEV_TREES:
        spot = dict(spot, solution_size=solution_size)
        if solution_size == "single" and unequal_stacks(context.get("stacks", "")):
            spot.update(stacks=context["stacks"], solver_depth=context["depth"])
        return dict(args, spot=spot)
    if name in ("query_hand_decision", "normalize_preflop_node"):
        return dict(args, solution_size=solution_size)
    return args


def mcp_evidence(name: str, result: str, question: str) -> tuple[str, str]:
    """Keep the formatted strategy, not a second copy of every range cell."""
    data = json.loads(result)
    status = data.get("status", "error")
    if name not in MCP_STRATEGY_TOOLS or status not in {"ok", "offrange"}:
        return result, status
    if not any(data.get(key) for key in ("summary", "hand_strategy", "range")):
        return result, "missing"
    lines = []
    if status == "offrange":
        lines.append("Exact combo 在這個節點沒有可用策略，只能參考整體範圍。")
    if "action_ranges" in data:
        keep_range_view(data, _range_requested(data, question))
    for key, label in (("summary", "整體策略"), ("hand_strategy", "手牌策略"), ("range", "範圍")):
        value = data.pop(key, None)
        if value:
            lines.append(f"{label}：{value}")
    lines.append(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
    return "\n".join(lines), "ok"


async def run_evidence_chat(
    deps: WorkflowDeps,
    chat_id: int,
    user_text: str,
    *,
    on_status=None,
    user_id: int | None = None,
    refresh_token: str | None = None,
    usage_acc: dict | None = None,
    request_id: str = "-",
    tool_specs: list[Any] | None = None,
) -> str:
    """Keep the first completed coach reply and omit intermediate tool traffic from history."""
    if in_play(user_text):
        return FINISH_HAND
    local = standalone_topic(user_text)
    ctx = deps.get_hand_context(chat_id) if local in (None, "current_hand") else None
    if ctx is not None:
        ctx.pop("_followup_node_street", None)

    lesson = None
    if local == "history" and deps.previous_turn and video_followup(user_text):
        previous, answer = deps.previous_turn(chat_id)
        if previous and not in_play(previous):
            lesson = video.previous_lesson(previous, answer)
            if lesson:
                reply = video.source_reply(lesson)
                deps.accept_history(chat_id, user_text, lesson["takeaway"])
                return reply
    if local in (None, "study"):
        lesson = await video.select_lesson(user_text, ctx, deps.study_response, usage_acc)
    mode = video.response_mode(lesson, user_text)
    if mode == "method" and (ctx is None or video.wants_lesson(user_text, deps.study_response)):
        reply = video.teaching_reply(lesson, user_text)
        deps.accept_history(chat_id, user_text, lesson["takeaway"])
        return reply

    if local and local != "current_hand":
        hand_context = ""
        history_text = deps.history_for_evidence(chat_id) if local == "history" else ""
    elif mode == "method":
        # A fresh study question needs neither the last player's hand nor access to it.
        hand_context, history_text = "", ""
        ctx, user_id, tool_specs = None, None, None
    else:
        hand_context = deps.build_evidence_context(chat_id)
        history_text = deps.history_for_evidence(chat_id)
    raw_hand = (ctx or {}).get("hand") or {}
    raw_hero = raw_hand.get("hero_hand") or (ctx or {}).get("hero_hand", "")
    hero_position = (
        (ctx or {}).get("hero_position") or raw_hand.get("hero_position") or ""
    )

    specs = tool_specs or []
    if local:
        specs = [spec for spec in specs if (local == "records" and spec.requires_db)
                 or (local == "lookup" and spec.name == "lookup_hand")]
    mcp_tools = (
        await deps.mcp_tools(user_id)
        if local in (None, "lookup") and user_id is not None and deps.mcp_tools and deps.mcp_call else []
    )
    menu = CoachMenu(mcp_tools, user_text, session=specs, has_hand=bool(ctx), history=history_text)
    mcp_names = menu.allowed
    question = f"對話歷史：\n{history_text}\n\n使用者問題：\n{user_text}\n\n"
    seen_calls: set[str] = set()
    tools_called = 0
    answer_options = dict(
        model=deps.model,
        instructions=FINAL_COACH_SYSTEM + menu.node_hint(),
        reasoning={"effort": deps.reasoning},
        text={"verbosity": "low"},
        max_output_tokens=deps.max_output_tokens,
        usage_acc=usage_acc,
    )

    async def lookup(name, args):
        nonlocal tools_called
        if name in mcp_names:
            args = hand_tool_args(name, args, ctx, user_text)
        signature = (
            f"{name}:{json.dumps(args, ensure_ascii=False, sort_keys=True)}"
        )
        if signature in seen_calls:
            result = "相同工具與參數已執行，本次重複呼叫未執行。"
            status = "duplicate"
        else:
            seen_calls.add(signature)
            started = time.time()
            try:
                if name in mcp_names:
                    raw = await deps.mcp_call(user_id, name, args)
                    result, status = mcp_evidence(name, raw, user_text)
                    menu.after(name, args, status)
                else:
                    result = await deps.execute_tool(
                        chat_id,
                        user_text,
                        menu.aliases.get(name, name),
                        args,
                        on_status=on_status,
                        user_id=user_id,
                        refresh_token=refresh_token,
                    )
                    status = deps.tool_status(result)
            except Exception as exc:
                detail = type(exc).__name__ if name in mcp_names else str(exc)
                deps.logger.warning("[chat=%s] Evidence tool %s failed: %s", chat_id, name, detail)
                result = ("MCP unavailable. Retry later and do not infer a result."
                          if name in mcp_names else f"工具查詢失敗：{detail}")
                status = "error"
            elapsed = time.time() - started
            tools_called += 1
            await _record_tool_call(
                deps,
                chat_id=chat_id,
                request_id=request_id,
                tool_name=name,
                tool_args=args,
                tool_result=result,
                latency_ms=int(elapsed * 1000),
            )
        return result, status

    # One coach can answer directly or ask for more evidence. Continue with
    # only the new tool results instead of sending the whole hand again.
    request = {"input": question + bounded_context(hand_context)}
    if mode == "example":
        answer_options["instructions"] += video.GUIDANCE
        request["input"] += video.lesson_evidence(lesson, user_text, comparison=bool(ctx))
    rounds_left = deps.max_evidence_rounds
    while True:
        remaining = deps.max_tool_calls - tools_called
        openai_tools = menu.visible()
        if rounds_left > 0 and remaining > 0 and openai_tools:
            request.update(tools=openai_tools, max_tool_calls=remaining, parallel_tool_calls=True)
        response = await deps.model_response(**answer_options, **request)
        calls = [
            item
            for item in (getattr(response, "output", None) or [])
            if getattr(item, "type", None) == "function_call"
        ]
        if not calls:
            answer = display_exact_cards(_normalize_terms((response.output_text or "").strip()))
            answer, reference = await video.finish_reply(
                answer, lesson, mode, user_text, deps.study_response, usage_acc,
            )
            if mode == "example" and not ctx and not tools_called:
                answer, reference = await video.check_application(
                    answer, reference, lesson, user_text, deps.study_response, usage_acc,
                )
            if not answer:
                raise RuntimeError("Coach returned an empty answer")
            deps.accept_history(chat_id, user_text, answer)
            return answer + reference

        if "tools" not in request:
            raise RuntimeError("Coach did not finish after the last tool round")
        rounds_left -= 1
        function_outputs = []
        for call in calls:
            if tools_called >= deps.max_tool_calls:
                function_outputs.append({
                    "type": "function_call_output", "call_id": call.call_id,
                    "output": '{"status":"tool_limit","reason":"Use existing evidence. The tool budget is exhausted."}',
                })
                continue
            name = call.name
            if name not in {tool["name"] for tool in openai_tools}:
                function_outputs.append({
                    "type": "function_call_output", "call_id": call.call_id,
                    "output": '{"status":"unavailable","reason":"Choose a listed tool or open the workflow first."}',
                })
                continue
            try:
                args = json.loads(call.arguments or "{}")
                if not isinstance(args, dict):
                    raise ValueError("arguments must be an object")
            except (TypeError, ValueError):
                result = "工具參數無法解析，請傳入 JSON 物件。"
                status = "error"
            else:
                if (
                    name == "query_gto"
                    and args.get("position")
                    and isinstance(args.get("street"), str)
                    and args.get("street") in requested_ranges(user_text)
                ):
                    # Preserve the user's range intent even when the coach
                    # also attaches ``hand`` for exact-combo grounding.  The
                    # formatter and image queue need an explicit signal to
                    # return both artifacts instead of choosing one branch.
                    args["include_range"] = True
                # A Hero range query can include ``hand`` without losing the
                # whole-range breakdown. Enrich it deterministically so the
                # narrator never applies a 169-class average to the exact suit
                # combo merely because the coach omitted one optional arg.
                if (
                    name == "query_gto"
                    and not args.get("hand")
                    and re.fullmatch(
                        r"[2-9TJQKA][cdhs][2-9TJQKA][cdhs]",
                        raw_hero,
                        re.I,
                    )
                    and str(args.get("position") or "").upper()
                    == str(hero_position).upper()
                    and re.search(
                        r"(?:\bHero\b|我的|我在|我方|這手|这手)",
                        user_text,
                        re.I,
                    )
                ):
                    args["hand"] = raw_hero
                result, status = await lookup(name, args)
            function_outputs.append({
                "type": "function_call_output",
                "call_id": call.call_id,
                "output": json.dumps({
                    "status": status,
                    "facts": bounded_context(result),
                }, ensure_ascii=False),
            })
        request = {"input": function_outputs, "previous_response_id": response.id}
