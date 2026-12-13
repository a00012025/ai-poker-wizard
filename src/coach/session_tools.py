"""Connect a poker session's authenticated tools and history to the coach."""
import asyncio
import logging
from functools import partial

from src.solver import queries
from . import context as coach_context, data_tools, mcp
from src.hands.card_display import cards_to_emoji
from .runtime import ChatWorkflow, WorkflowDeps


async def _notify(callback, message):
    if callback:
        result = callback(message)
        if asyncio.iscoroutine(result):
            await result


async def _execute_coach_tool(
    session,
    chat_id: int,
    user_text: str,
    name: str,
    args: dict,
    *,
    on_status=None,
    user_id: int | None = None,
    refresh_token: str | None = None,
) -> str:
    """Central execution boundary shared by every GPT coaching tool."""

    if name == "lookup_hand":
        await _notify(on_status, "查詢手牌歷史...")
        return await data_tools.lookup_hand(session.db, chat_id, args)
    if name == "evaluate_hand":
        await _notify(on_status, "判斷牌型...")
        return await asyncio.to_thread(
            data_tools.evaluate_hand, session.hand_contexts.get(chat_id), args,
        )
    if name in ("get_training_plan", "get_progress"):
        await _notify(on_status, "查詢訓練數據...")
        return await data_tools.query_training(session.db, chat_id, name, args)
    if name in ("query_ledger_summary", "query_ledger_hands"):
        await _notify(on_status, "查詢帳本...")
        return await data_tools.query_ledger(session.db, name, args)

    street = args.get("street", "")
    position = args.get("position", "")
    desc = f"查詢 {position} {street}".strip() or "查詢 solver"
    await _notify(on_status, desc + "...")

    def _run_solver_tool():
        session._setup_user_token(user_id, refresh_token)
        try:
            if name == "query_coach_facts":
                return query_coach_facts(session, chat_id, user_text, args)
            if name == "query_next_actions":
                return queries.query_next_actions(session.hand_contexts.get(chat_id), args)
            if name == "query_gto":
                return queries.query_gto(
                    session.hand_contexts.get(chat_id), args,
                    queue_chart=partial(queue_range_chart, session, chat_id),
                )
            return f"未知工具：{name}"
        finally:
            session._clear_user_token()

    return await asyncio.to_thread(_run_solver_tool)


def query_coach_facts(
    session, chat_id: int, user_text: str, args: dict
) -> str:
    ctx = session.hand_contexts.get(chat_id)
    if not ctx:
        return "此對話沒有已分析手牌，無法定位 solver node。"
    from src.coach import facts as coach_facts

    facts = coach_facts.fetch_followup_facts(
        coach_facts.Ctx(
            question=user_text,
            hand_context=ctx,
            decision_index=args.get("decision_index"),
        ),
        str(args.get("intent") or ""),
        street=args.get("street"),
    )
    if not facts:
        return "這個問題在目前 action line 找不到可驗證的 solver 事實。"
    if facts.chart:
        queue_range_chart(session, chat_id, *facts.chart, raw_board=True)
    node_street = facts.node_street
    if node_street:
        ctx["_followup_node_street"] = node_street
    return facts.render()


def queue_range_chart(
    session, chat_id: int, solution: dict, position: str, *, raw_board=False
) -> None:
    """Queue the query_gto range grid for cached and freshly fetched nodes."""
    try:
        from src.solver.range_image import generate_range_grid

        game = solution.get("game", {})
        st = game.get("current_street", {}).get("type", "").capitalize()
        board = game.get("board", "")
        title = f"{position} {st}"
        if raw_board:
            title = title.strip()
        if board:
            title += f" | {board if raw_board else cards_to_emoji(board)}"
        caption = f"📊 {title}"
        if any(
            existing_caption == caption
            for _, existing_caption in session.pending_images.get(chat_id, [])
        ):
            return
        img = generate_range_grid(solution, position, title=title)
        session.pending_images.setdefault(chat_id, []).append((img, caption))
    except Exception as exc:
        session._logger.warning(
            f"[chat={chat_id}] Failed to render {position} range chart: {exc}"
        )


def build_workflow(session):
    def clear_street(chat_id):
        session.hand_contexts.get(chat_id, {}).pop("_followup_node_street", None)

    def record(*, chat_id, **payload):
        if db := getattr(session, "db", None):
            asyncio.create_task(db.save_tool_call(
                chat_id=chat_id, hand_id=getattr(session, "last_hand_ids", {}).get(chat_id), **payload,
            ))

    return ChatWorkflow(WorkflowDeps(
        get_hand_context=lambda chat_id: session.hand_contexts.get(chat_id),
        clear_followup_node_street=clear_street,
        build_evidence_context=lambda chat_id: coach_context.compact_evidence(
            session.hand_contexts.get(chat_id), getattr(session, "last_hand_ids", {}).get(chat_id, "unknown"),
        ),
        history_for_evidence=session._history_for_evidence,
        evaluate_hand=lambda chat_id, args: data_tools.evaluate_hand(
            session.hand_contexts.get(chat_id), args,
        ),
        execute_tool=partial(_execute_coach_tool, session),
        model_response=session._openai_response,
        mcp_tools=mcp.coach_tools,
        mcp_call=mcp.call_tool,
        accept_history=session._append_accepted_history,
        record_tool_call=record,
        tool_status=data_tools.tool_status,
        model=getattr(session, "coach_narrator_model", "gpt-6.3-astra"),
        max_tool_calls=getattr(session, "coach_max_tool_calls", 4),
        max_evidence_rounds=getattr(session, "coach_max_evidence_rounds", 2),
        reasoning=getattr(session, "coach_narrator_reasoning", "medium"),
        max_output_tokens=getattr(
            session, "coach_narrator_max_output_tokens", 6000
        ),
        logger=getattr(session, "_logger", logging.getLogger(__name__)),
    ))
