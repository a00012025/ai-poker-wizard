"""Strategy questions require evidence and cancelled requests release the bot."""

import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest


def test_solver_grounding_intent_gate():
    """Follow-up gate: strategy/range/hypothetical questions must be detected
    so a solver tool call can be hard-forced (anti-hallucination, H2873).

    Regression for: bot answered 'which hands bet/check on this turn' from
    poker theory (claimed AA → check for pot control) with 0 tool calls.
    """
    from src.coach.prompts import _needs_solver_grounding as g
    must_fire = [
        "在這種雙花面 turn hero 如果拿梅花 or 方塊 suited "
        "如何決定整體範圍哪些牌要下注哪些要過牌？",   # the exact H2873 follow-up
        "BB 在 turn 的 check-raise 範圍是什麼？",
        "如果 flop 用 33% pot 下注會怎樣？",
        "對手 3-bet 的話 KQo 應該怎麼打？",
        "AA 在這個 turn 是 bet 還是 check？",
        "為什麼 AJo 要 check？",
    ]
    for q in must_fire:
        assert g(q), f"gate must fire for strategy/range question: {q!r}"
    must_not_fire = ["謝謝教練", "你好", "看一下我上週的漏洞",
                     "我的訓練計畫是什麼", "給我看 progress report"]
    for q in must_not_fire:
        assert not g(q), f"gate must NOT fire for: {q!r}"


@pytest.mark.integration
def test_solver_grounding_keeps_tools_available_but_requires_strategy():
    """Navigation and evaluation may help, but cannot substitute for solver evidence."""
    from src.coach.runtime import ChatWorkflow, WorkflowDeps
    from src.coach.tools import coach_tool_specs

    calls = []

    async def model_response(**kwargs):
        calls.append(kwargs)
        return SimpleNamespace(id=str(len(calls)), output_text="NO_TOOL", output=[])

    workflow = ChatWorkflow(WorkflowDeps(
        get_hand_context=lambda chat_id: {"hand": {"hero_hand": "AhKh"}},
        clear_followup_node_street=lambda chat_id: None,
        build_evidence_context=lambda chat_id: "Hero AhKh",
        history_for_evidence=lambda chat_id: "",
        evaluate_hand=lambda chat_id, args: "ace high",
        execute_tool=lambda *a, **k: "",
        model_response=model_response,
        accept_history=lambda *a, **k: None,
        tool_status=lambda result: "ok",
        model="gpt-test", max_tool_calls=4, max_evidence_rounds=2,
        reasoning="low", max_output_tokens=100, logger=__import__("logging").getLogger("test"),
    ))
    answer = asyncio.run(workflow.run(1, "HJ turn 應該用哪些牌下注？",
                                      tool_specs=coach_tool_specs(False)))
    assert "沒有取得可驗證的 solver 資料" in answer
    forced_names = {tool["name"] for tool in calls[1]["tools"]}
    assert forced_names == {tool["name"] for tool in calls[0]["tools"]}
    assert "evaluate_hand" in forced_names


@pytest.mark.chat_contract
def test_followup_timeout_cancels_work_and_allows_retry(monkeypatch):
    from src import poker_session

    manager = object.__new__(poker_session.PokerSession)
    cancelled = asyncio.Event()

    async def stuck_chat(*args, **kwargs):
        try:
            await asyncio.Event().wait()
        finally:
            cancelled.set()

    monkeypatch.setattr(poker_session, "_FOLLOWUP_TIMEOUT_SECONDS", 0.01)
    manager._chat = stuck_chat
    with pytest.raises(asyncio.TimeoutError):
        asyncio.run(manager._run_followup_chat(1, "range question"))
    assert cancelled.is_set()
    manager._chat = AsyncMock(return_value="next answer")
    assert asyncio.run(manager._run_followup_chat(1, "next question")) == "next answer"
