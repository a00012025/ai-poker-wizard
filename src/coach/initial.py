"""Verify one initial coaching answer against the hand and any new tool evidence."""

from collections.abc import Awaitable, Callable
import logging
import json

from src.coach import context as coach_context
from src.coach.followups import extract_followups
from src.coach.runtime import hand_tool_args

from src.coach.evidence import display_exact_cards
from src.coach.prompts import _normalize_terms, COACH_SYSTEM, INITIAL_COACH_SYSTEM, FOLLOWUP_REQUEST
from src.coach.teaching import audit_draft, render_fallback


def _with_caveats(answer: str, digest: dict | None) -> str:
    missing = [
        caveat if caveat.lstrip().startswith("⚠") else f"⚠ {caveat}"
        for caveat in (digest or {}).get("caveats", [])
        if caveat and caveat not in answer
    ]
    return "\n".join(missing) + "\n\n" + answer if missing else answer


def _fallback(digest: dict | None, configured: bool) -> str:
    if digest:
        try:
            return render_fallback(digest)
        except Exception:
            reason = "暫時無法完成解釋" if configured else "目前未設定"
            return f"已有 solver 事實卡，但教練模型{reason}。"
    if not configured:
        return "目前未設定 GPT 教練模型，無法產生教練解釋。"
    return (
        "目前教練模型暫時無法完成解釋；已有 solver 數據仍會保留，"
        "但我不會改用另一個模型猜測策略。"
    )


async def verified_answer(
    prompt: str, user_text: str, digest: dict | None, nodes: list[str],
    generate: Callable[[str, list[str]], Awaitable[str]] | None, logger: logging.Logger,
) -> str:
    """Allow one factual repair. A failed provider goes directly to local facts."""
    tool_evidence = []
    followups = []
    request = prompt
    for attempt in range(2):
        if generate is None:
            break
        try:
            raw = await generate(request, tool_evidence)
            if not raw.strip():
                break
            answer = display_exact_cards(_normalize_terms(raw))
        except Exception as exc:
            logger.warning("Initial narrator unavailable: %s", exc)
            break
        if not digest:
            return answer
        audit = audit_draft(answer, digest, source_texts=[user_text, *nodes, *tool_evidence])
        questions = [line for line in answer.splitlines()
                     if line.strip().startswith("FOLLOWUP:")][:3]
        if audit.ok:
            if followups and not questions:
                answer += "\n\n" + "\n".join(followups)
            return _with_caveats(answer, digest)
        followups = questions or followups
        violations = ", ".join(audit.violations)
        logger.warning("Initial coaching fact audit failed: %s", violations)
        if not attempt:
            request = (
                f"{prompt}\n使用者原問題：{user_text}\n"
                f"請重新解釋，修正缺乏證據的主張：{violations}。\n"
                + "\n".join(tool_evidence)
            )

    answer = _fallback(digest, configured=generate is not None)
    if followups:
        answer += "\n\n" + "\n".join(followups)
    return _with_caveats(answer, digest)


async def _generate_draft(
    session, prompt: str, system: str, usage_acc: dict | None = None,
    *, user_id: int | None, evidence: list[str], hand_context: dict,
) -> str:
    """Let the coach choose additional MCP evidence within this user's session."""
    from src.coach import mcp

    tools = await mcp.coach_tools(user_id) if user_id else []
    request = {"input": prompt}
    remaining = session.coach_max_tool_calls
    rounds = session.coach_max_evidence_rounds
    for step in range(rounds + 1):
        available = tools if step < rounds and remaining > 0 else []
        response = await session._openai_response(
            model=session.coach_narrator_model, instructions=system,
            text={"verbosity": "low"},
            reasoning={"effort": session.coach_narrator_reasoning},
            max_output_tokens=session.coach_narrator_max_output_tokens,
            usage_acc=usage_acc, **request,
            **({"tools": available} if available else {}),
        )
        calls = [item for item in getattr(response, "output", [])
                 if item.type == "function_call"]
        if not calls:
            return response.output_text or ""
        outputs = []
        for call in calls:
            result = '{"status":"unavailable"}'
            if remaining > 0 and any(t["name"] == call.name for t in available):
                remaining -= 1
                try:
                    args = json.loads(call.arguments)
                except ValueError:
                    args = None
                if isinstance(args, dict):
                    args = hand_tool_args(call.name, args, hand_context)
                    result = await mcp.call_tool(user_id, call.name, args)
                    evidence.append(result)
            outputs.append({"type": "function_call_output", "call_id": call.call_id,
                            "output": result})
        request = {"input": outputs, "previous_response_id": response.id}
    return ""


async def coach_hand(
    session, chat_id: int, context: dict, *, hand_description: str,
    user_text: str, source_instruction: str, user_id=None, usage_acc=None,
    on_status=None, refresh_token=None,
) -> str:
    facts = coach_context.initial_teaching_block(context) or context.get("text", "")
    prompt = "\n".join(filter(None, (
        source_instruction, hand_description if hand_description != user_text else "",
        f"用戶要求：{user_text}", facts, FOLLOWUP_REQUEST,
    )))
    answer = await narrate(session, chat_id, prompt, context, user_text, user_id=user_id, usage_acc=usage_acc)
    answer, context["followup_questions"] = extract_followups(answer)
    return answer


async def narrate(session, chat_id, coaching_prompt, context, user_text, *, user_id=None, usage_acc=None):
    """Verify the coach against preloaded nodes and requested tool results."""
    digest = coach_context.teaching_digest(context)
    # Range queries already include solver data and have no played decision.
    nodes = [] if context.get("no_hero_hand") else coach_context.decision_evidence(context)
    narrator_system = INITIAL_COACH_SYSTEM if nodes or digest else COACH_SYSTEM
    if nodes:
        coaching_prompt += "\nparsed_hand=" + json.dumps(context.get("hand") or {}, ensure_ascii=False)
        coaching_prompt += "\n" + "\n".join(nodes)

    async def generate(prompt: str, evidence: list[str]) -> str:
        return await _generate_draft(
            session, prompt, narrator_system, usage_acc, user_id=user_id,
            evidence=evidence, hand_context=context,
        )

    configured = session._openai_coach_client is not None
    answer = await verified_answer(
        coaching_prompt, user_text, digest, nodes, generate if configured else None, session._logger,
    )
    session._append_accepted_history(chat_id, user_text, answer)
    return answer
