"""Stateless post-session review. Rebuild follow-ups from the supplied hand only."""
from functools import partial
import time

from src.coach.context import _numbered_spots
from src.coach.followups import extract_followups, suggested_questions
from src.companion.errors import InputError
from src.gtow.api import current_identity, has_scoped_transport, run_with_user_token
from src.gtow.solution_url import build_last_node_url
from src.hands.parsing import new_review_hand
from src.poker_session import PokerSession
from src.post_session.eligibility import FINISH_HAND, in_play
from src.solver.decision import DecisionReader
from src.solver.gto_formatter import _action_label
from src.solver.strategy import (
    _get_action_strategy_frequencies, action_values, combo_index_for_hand, normalize_hand_name,
)
from src.solver.tree_policy import validate_solution_size


def _actions(solution, position, hand, *, preflop):
    if not hand or not position:
        return {}
    combo = combo_index_for_hand(hand)
    evs = action_values(solution, normalize_hand_name(hand), position, "evs",
                        preflop=preflop, combo_idx=combo)
    if not evs:
        return {}
    frequencies = _get_action_strategy_frequencies(solution, hand, position, preflop, combo) or {}
    missing_size = {row["action"]["code"] for row in solution["action_solutions"]
                    if row["action"]["code"].startswith("R") and "betsize" not in row["action"]}
    return {"actions": [
        {"label": code if code in missing_size else _action_label(code, solution),
         "ev": ev, "frequency": frequencies.get(code)}
        for code, ev in evs.items()
    ]}


def decisions(context):
    """Use the coach's exact decision indices, off-range checks and fallback warnings."""

    hand = context["hand"]
    combo = None if context.get("no_hero_hand") else hand.get("hero_hand")
    cards = []
    for street, index, spot in _numbered_spots(context):
        service = DecisionReader(solution_formatter=partial(_actions, preflop=street == "preflop"))
        node = service.cached_decision(context, hand, street, index, combo, {})
        actions = node.get("actions", []) if node["status"] == "ok" else []
        notes = [node.get("solver_context_warning"), node.get("multiway_note")]
        if not actions:
            notes.append("這手牌不在此節點範圍內" if node["status"] == "offrange" else "無可核對的手牌 EV")
        else:
            notes.append("低頻動作的原始 EV 可能有雜訊，請勿直接用來判錯。")
        label = " · ".join(filter(None, (f"{street} #{index}", node.get("position"), combo,
                                        (spot.get("params") or {}).get("board"))))
        cards.append({"label": label, "actions": actions, "note": "\n".join(filter(None, notes))})
    return cards


def _field(body, name, limit):
    value = body.get(name)
    if not isinstance(value, str) or not value.strip() or len(value) > limit:
        raise InputError("請填寫手牌、自己的判斷與所需的追問，並確認字數。")
    return value.strip()


async def handle(pool, uid, path, body, *, client=None, db=None, coach_mcp=None):
    if path not in ("/study/analyze", "/study/followup"):
        raise InputError("不支援這項查詢。")
    text = _field(body, "text", 12000)
    answer = _field(body, "answer", 1000)
    question = _field(body, "question", 2000) if path == "/study/followup" else None
    if any(in_play(field) for field in (text, answer, question)):
        raise InputError(FINISH_HAND)
    if client is None:
        from src.database import Database
        db = Database(pool)
        token = await db.get_user_gto_token(uid)
        if not token:
            raise InputError("請先同步自己的 GTO Wizard 帳號。")
    else:
        if type(uid) is not int or not has_scoped_transport() or current_identity()[2] != uid:
            raise InputError("請先同步自己的 GTO Wizard 帳號。")
        token = None

    # No access to the Telegram chat history or its saved-hand tools.
    session = PokerSession(client=client, coach_mcp=coach_mcp)
    usage = {}
    started = time.monotonic()
    try:
        parsed = await session._parse_hand(uid, text, usage_acc=usage)
        if not parsed:
            raise InputError("無法辨識手牌，請補充桌型、位置、籌碼與行動。")
        parsed = await session._reparse_if_rules_invalid(uid, text, parsed, usage)
        hand = new_review_hand(parsed, text, auto=True)
        validate_solution_size(hand, hand.get("solution_size", "multi"))
        context = await session.analyze_parsed_hand(uid, hand, user_id=uid, refresh_token=token)
        if stop := session._hard_validation_stop_message(context):
            return {"summary": stop, "decisions": [], "questions": []}
        cards = decisions(context)
        summary = [context.get("text_compact") or context.get("text"),
                   (context.get("validation") or {}).get("user_warning")]
        # Cash fallback to MTT is only recorded on the full report.
        if hand.get("game_format") == "cash" and context["hand"].get("game_format") == "mtt":
            summary[0] = context["text"]
        questions = []
        if any(card["actions"] for card in cards):
            prompt = f"我當時的判斷是 {answer}"
            if question:
                # Recall is evidence from this exercise. Only the follow-up selects tools.
                session.histories[uid] = [("user", prompt)]
                reply = await session._run_followup_chat(
                    uid, question, user_id=uid, refresh_token=token, usage_acc=usage)
            else:
                reply = await session.coach_parsed_hand(
                    uid, context, hand_description=text, user_text=prompt,
                    source_instruction="", user_id=uid, usage_acc=usage)
            explanation, followups = extract_followups(reply)
            summary.append(explanation)
            questions = followups[:3] or suggested_questions(context)
        url = await run_with_user_token(uid, token, build_last_node_url, context)
        return {"summary": "\n\n".join(filter(None, summary)) or "此手牌沒有可用解。",
                "decisions": cards, "questions": questions, "url": url}
    finally:
        await session.aclose()
        if db is not None and usage.get("api_calls"):
            await session._record(db.log_token_usage, chat_id=uid, request_type="extension_study",
                                  model="openai", latency_ms=int((time.monotonic() - started) * 1000),
                                  **usage)
