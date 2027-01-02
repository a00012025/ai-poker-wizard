"""Coach a solved hand with optional MCP queries."""

import json
import re
from functools import partial

from src.coach import context as coach_context, video
from src.coach.followups import extract_followups
from src.coach.evidence import bounded_context, display_exact_cards
from src.coach.prompts import _normalize_terms, COACH_SYSTEM, INITIAL_COACH_SYSTEM, FOLLOWUP_REQUEST
from src.coach.runtime import hand_tool_args, mcp_evidence
from src.coach.mcp_menu import CoachMenu
from src.post_session.eligibility import FINISH_HAND, in_play


def _solved_icm_note(context, question):
    """A plain preflop note needs no second catalogue search in the Worker."""
    from src.live.shorthand import parse_simple_preflop_block

    hand = context.get("original_hand") or context.get("hand") or {}
    spots = context.get("hero_spots") or []
    solutions = context.get("solutions") or []
    if (not context.get("is_icm") or not spots or hand.get("streets")
            or len(solutions) != len(spots) or not all(solutions)):
        return False
    # The shorthand parser tolerates trailing annotations. Keep explicit
    # questions, research and personal lookups on the tool-enabled path.
    if re.search(r"[?？\u4e00-\u9fff]|\b(?:compare|pressure|premium|risk|factor|range|ev|why|what|how|"
                 r"show|find|check|chart|lookup|search|history|ledger|stats)\b", question, re.I):
        return False
    note = parse_simple_preflop_block(question)
    return bool(note and note["hero_hand"] == hand.get("hero_hand")
                and note["preflop_actions"] == hand.get("preflop_actions"))


async def _generate_answer(
    session, prompt: str, system: str, usage_acc: dict | None = None,
    *, user_id: int | None, hand_context: dict, question: str = "", chat_id: int | None = None,
    use_tools: bool = True,
) -> str:
    """Let the coach choose solver and requested personal evidence for this hand."""
    from src.coach.session_tools import coach_mcp, execute_coach_tool, initial_record_tools

    mcp = coach_mcp(session, chat_id=chat_id)
    tools = await mcp.coach_tools(user_id) if use_tools and user_id and mcp else []
    records = []
    if use_tools and hand_context.get("hand") and not hand_context.get("no_hero_hand"):
        records = initial_record_tools(session, chat_id, user_id, question)
    menu = CoachMenu(tools, question, session=records)
    request = {"input": prompt}
    remaining = session.coach_max_tool_calls
    rounds = session.coach_max_evidence_rounds
    for step in range(rounds + 1):
        available = menu.visible() if step < rounds and remaining > 0 else []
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
            result = json.dumps({
                "status": "unavailable", "reason": "Use existing evidence. This tool is unavailable in this round.",
            })
            if remaining > 0 and any(t["name"] == call.name for t in available):
                remaining -= 1
                try:
                    args = json.loads(call.arguments)
                except (ValueError, TypeError):
                    args = None
                if not isinstance(args, dict):
                    result = json.dumps({"status": "unavailable", "reason": "Supply arguments as a JSON object."})
                elif call.name in menu.allowed:
                    args = hand_tool_args(call.name, args, hand_context, question)
                    raw = await mcp.call_tool(user_id, call.name, args)
                    result, status = mcp_evidence(call.name, raw, question)
                    menu.after(call.name, args, status)
                else:
                    try:
                        result = bounded_context(await execute_coach_tool(
                            session, chat_id, question, menu.aliases.get(call.name, call.name), args, user_id=user_id,
                        ))
                    except Exception:
                        result = json.dumps({"status": "unavailable", "reason": "Personal records unavailable."})
            outputs.append({"type": "function_call_output", "call_id": call.call_id,
                            "output": result})
        request = {"input": outputs, "previous_response_id": response.id}
    raise RuntimeError("Coach did not return a final answer")


async def coach_hand(
    session, chat_id: int, context: dict, *, hand_description: str,
    user_text: str, source_instruction: str, user_id=None, usage_acc=None, default_review=False,
) -> str:
    prompt = "\n".join(filter(None, (
        source_instruction, hand_description if hand_description != user_text else "",
        f"用戶要求：{user_text}", FOLLOWUP_REQUEST,
    )))
    return await narrate(session, chat_id, prompt, context, user_text, user_id=user_id,
                         usage_acc=usage_acc, default_review=default_review)


async def narrate(session, chat_id, coaching_prompt, context, user_text, *, user_id=None,
                  usage_acc=None, default_review=False):
    from src.coach.session_tools import study_response

    if in_play(user_text):
        return FINISH_HAND
    nodes = coach_context.decision_evidence(context, question=user_text)
    played = bool(nodes) and not context.get("no_hero_hand")
    narrator_system = INITIAL_COACH_SYSTEM if played else COACH_SYSTEM
    if played:
        coaching_prompt += "\nparsed_hand=" + json.dumps(context.get("hand") or {}, ensure_ascii=False)
    elif nodes and context.get("text_compact"):
        coaching_prompt += "\n" + context["text_compact"]
    elif context.get("text"):
        coaching_prompt += "\n" + context["text"]
    if nodes:
        coaching_prompt += "\n" + "\n".join(nodes)
    for key in ("single_stack_note", "multiway_note"):
        if note := context.get(key):
            coaching_prompt += "\n" + note

    lesson = video.lesson_for_turn(user_text, context)
    mode = video.response_mode(lesson, user_text, initial=True)
    if mode == "example":
        narrator_system += video.GUIDANCE
        coaching_prompt += video.lesson_evidence(lesson, user_text, comparison=True)
    # A bare screenshot asks for the played line. A second tool search can
    # consume the requests needed to save and deliver a multi-street result.
    solutions = context.get("solutions") or []
    solved_photo = default_review and len(solutions) == len(nodes) and all(solutions)
    cached = played and not lesson and (solved_photo or _solved_icm_note(context, user_text))
    if cached:
        narrator_system += "\n本手決策已查齊。依現有解說明實戰與近似尺寸，未查證的風險溢價或其他解樹不要推測。"
        coaching_prompt += "\n" + (context.get("text_compact") or "")
    raw = await _generate_answer(
        session, coaching_prompt, narrator_system, usage_acc,
        user_id=user_id, hand_context=context, question=user_text, chat_id=chat_id, use_tools=not cached,
    )
    answer, questions = extract_followups(display_exact_cards(_normalize_terms(raw)))
    answer, reference = await video.finish_reply(
        answer, lesson, mode, user_text, partial(study_response, session), usage_acc,
    )
    if not answer.strip():
        raise RuntimeError("Coach returned an empty answer")
    context["followup_questions"] = questions
    session._append_accepted_history(chat_id, user_text, answer)
    return answer + reference
