"""Coaching session integration with offline provider responses."""

import asyncio
import json
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.coach import teaching as ct
from src.coach import context as coach_context
from tests.regression.harness import FIXTURES_DIR
from tests.regression.coach_fixtures import (
    _h3818_like_context,
    _h3835_multi_decision_context,
)


def _narrator():
    from src.poker_session import PokerSession

    manager = PokerSession.__new__(PokerSession)
    manager._logger = logging.getLogger("test")
    manager._openai_coach_client = object()
    manager.coach_narrator_model = "test-model"
    manager.coach_narrator_reasoning = "low"
    manager.coach_narrator_max_output_tokens = 900
    manager.histories = {}
    return manager


@pytest.mark.integration
def test_session_initial_coaching_accepts_grounded_repair():
    """Coach session: one constrained rewrite preserves the LLM narrator role."""
    context = _h3818_like_context()
    manager = _narrator()
    context["multiway_note"] = "多人底池簡化為單挑"
    assert "River" in coach_context.initial_teaching_block(context)
    assert context.get("_teaching_digest")
    manager.histories = {2: ["base-history"]}
    observed_histories = []
    observed_prompts = []
    followup = "FOLLOWUP: River 為什麼能下注？"
    repair = "River 的 bet 58% pot 正確。blocker 對這個 bluff 不利。"
    drafts = iter([f"QdJs blocks JT nuts。\n{followup}", repair])

    async def fake_chat(prompt, system, usage_acc=None):
        observed_prompts.append(prompt)
        observed_histories.append(list(manager.histories[2]))
        manager.histories[2].append(f"internal-draft-{len(observed_histories)}")
        return next(drafts)

    manager._call_openai_narrator = fake_chat
    original_question = "面對對手全下，我應該跟注還是棄牌？對方範圍有哪些牌？"
    answer = asyncio.run(manager._verified_initial_coaching(
        2, "prompt", context, original_question, disable_tools=True,
    ))
    assert answer.count(context["multiway_note"]) == 1
    assert answer.endswith(f"{repair}\n\n{followup}")
    assert observed_histories == [["base-history"], ["base-history"]], (
        "repair must not see the rejected draft in conversation history"
    )
    history = manager.histories[2]
    assert len(history) == 3
    assert history[-1].parts[0].text == answer
    assert original_question in observed_prompts[1]


@pytest.mark.integration
def test_session_grounded_initial_narrator_uses_openai():
    """OpenAI narrates the distilled card without loading extra coach context."""
    manager = _narrator()
    response = SimpleNamespace(
        output_text="grounded narrator",
        usage=SimpleNamespace(input_tokens=100, output_tokens=25, total_tokens=125,
                              output_tokens_details=SimpleNamespace(reasoning_tokens=7)),
    )
    create = AsyncMock(return_value=response)
    manager._openai_coach_client = SimpleNamespace(responses=SimpleNamespace(create=create))
    usage = {}
    answer = asyncio.run(manager._verified_initial_coaching(
        7, "card", {"no_hero_hand": True}, "question", usage_acc=usage,
    ))
    request = create.await_args.kwargs
    assert request["model"] == manager.coach_narrator_model
    assert request["input"] == "card"
    assert answer == "grounded narrator"
    assert usage["prompt_tokens"] == 100
    assert usage["thinking_tokens"] == 7


@pytest.mark.integration
def test_session_grounded_initial_narrator_does_not_fall_back_to_another_llm():
    """An OpenAI outage degrades honestly instead of unaudited prose."""
    manager = _narrator()
    manager._call_openai_narrator = AsyncMock(side_effect=RuntimeError("provider failure"))
    answer = asyncio.run(manager._verified_initial_coaching(
        7, "card", {"_teaching_digest": {"decisions": [{}]}}, "question", disable_tools=True,
    ))
    assert "solver 事實卡" in answer
    manager._call_openai_narrator.assert_awaited_once()


@pytest.mark.integration
def test_openai_followup_without_client_fails_closed():
    """A missing GPT client fails closed instead of switching providers."""
    manager = _narrator()
    manager._openai_coach_client = None
    answer = asyncio.run(manager._chat(7, "turn 怎麼打？"))
    assert "未設定 GPT 教練模型" in answer
    assert "不會改用另一個模型" in answer


@pytest.mark.integration
def test_initial_coach_reads_every_node_and_can_query_another_combo(monkeypatch):

    context = _h3835_multi_decision_context()
    context["solution_size"] = "single"
    from src.coach import mcp as coach_mcp
    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")

    async def lookup(user_id, name, args):
        assert user_id == 42 and name == "query_hand_decision"
        assert args["decision_index"] == 2 and args["hand"] == "Ks8h"
        assert args["solution_size"] == "single"
        return '{"status":"offrange"}'

    monkeypatch.setattr(coach_mcp, "call_tool", lookup)
    # Real archived node payload for the second decision after a missing first node.
    archive = json.loads((FIXTURES_DIR / "coach_facts/ctx.json").read_text())
    context["solutions"][1] = None
    context["solutions"][2] = archive["solutions"][1]
    context["hero_spots"][2]["solver_hero_pos"] = "CO"
    requests = []

    async def respond(**kwargs):
        requests.append(kwargs)
        if len(requests) == 1:
            call = SimpleNamespace(type="function_call", name="query_hand_decision",
                arguments='{"parsed_hand":{},"street":"flop","decision_index":2,"hand":"Ks8h"}',
                call_id="second")
            return SimpleNamespace(id="r1", output=[call], output_text="")
        return SimpleNamespace(output=[], output_text="第二次決策可混合。")

    manager = _narrator()
    manager.hand_contexts = {1: {"solution_size": "multi"}}  # Use the hand being narrated even if the chat has advanced.
    manager._openai_response = respond
    asyncio.run(manager._verified_initial_coaching(1, "分析", context, "復盤", user_id=42))
    assert len(requests) >= 2
    assert "query_hand_decision" in {tool["name"] for tool in requests[0]["tools"]}
    prompt = requests[0]["input"]
    for label in ("preflop#1", "flop#1", "flop#2", "turn#1", "river#1"):
        assert label in prompt
    assert "no_solution" in prompt and "9c3c" in prompt
    assert "R5" in prompt and "range" in prompt and "56.5%" in prompt
    output = requests[1]["input"][-1]
    assert output["call_id"] == "second"
    assert "offrange" in output["output"]


@pytest.mark.chat_contract
def test_asymmetric_stack_warning_reaches_coach_and_followups():
    context = _h3818_like_context()
    note = "⚠ Single Size 不等籌碼近似（實際→解）CO 65→60bb"
    context.update(solution_size="single", single_stack_note=note)
    digest = ct.build_teaching_digest(context)
    assert note in digest["caveats"]
    assert all(row["ev_loss_bb"] is None and row["ev_loss_pot"] is None for row in digest["all_decisions"])
    assert note in coach_context.compact_evidence(context, "H25")
    answer = ct.render_fallback(digest)
    assert note in answer and "EV 損失" not in answer
    assert ct.audit_draft(answer, digest).ok
    assert not ct.audit_draft("沒有實質 EV 損失。", digest).ok
    assert not ct.audit_draft("實戰 EV 損失 0bb。", digest).ok
    assert ct.audit_draft("近似解無法判定 EV 損失。", digest).ok


@pytest.mark.integration
def test_initial_range_frequencies_verified_against_full_archived_node():

    context = json.loads((FIXTURES_DIR / "coach_facts/ctx.json").read_text())
    digest = ct.build_teaching_digest(context)
    nodes = coach_context.decision_evidence(context)
    assert digest["decisions"][0]["hero_hand"] == "KdJh"
    assert "56.5%" in nodes[1] and "17.8%" in nodes[1]
    answer = "Flop 整體策略：小注 56.5%，check 17.8%。"
    assert ct.audit_draft(answer, digest, nodes).ok
    assert not ct.audit_draft(answer.replace("56.5%", "123.4%"), digest, nodes).ok


@pytest.mark.chat_contract
@pytest.mark.integration
def test_h4062_range_overview_omits_placeholder_and_duplicate_solver_table():

    manager = _narrator()
    manager._openai_response = AsyncMock(return_value=SimpleNamespace(output=[], output_text="SB 以 Limp 為主。"))
    context = {
        "no_hero_hand": True, "hand": {"hero_hand": "AA", "no_hero_hand": True},
        "hero_spots": [{"street": "preflop"}], "text": "SB Limp: 48.1%",
    }
    question = "有效14bb sb 入池範圍策略"
    asyncio.run(manager.coach_parsed_hand(
        1, context, hand_description=question, user_text=question,
        source_instruction="",
    ))
    prompt = manager._openai_response.await_args.kwargs["input"]
    assert "parsed_hand=" not in prompt and "實戰行動" not in prompt
    assert prompt.count(question) == prompt.count("SB Limp: 48.1%") == 1
