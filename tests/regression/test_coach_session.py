"""Coaching session integration with offline provider responses."""

import asyncio
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.coach import initial
from src.solver.strategy import combo_index_for_hand
from src.coach import context as coach_context
from tests.regression.harness import FIXTURES_DIR
from tests.regression.coach_fixtures import (
    _action, _opponent, _player, _postflop, _single_node,
    _h3818_like_context,
    _h3835_multi_decision_context,
)


@pytest.mark.integration
@pytest.mark.chat_contract
@pytest.mark.parametrize("depth", ["20.125bb", "20bb"])
def test_live_coach_delivers_first_response_and_updates_questions(offline_session, depth):
    question = "請深入分析 live hand live:2026-12-12:8e28f61100"
    idx = combo_index_for_hand("AsJs")
    solution = _postflop(
        "Jd4dTh", "5.5", _player("CO", 0.55, combos=[(idx, 0.9, 0.75)]),
        _opponent("BB", 0.45, "Kc4s"),
        [_action(idx, "R1.1", 0.2, 0.6, 1.0, 4.0), _action(idx, "R3", 0.55, 0.1, 0.0, 3.99)],
    )
    context = _single_node("AsJs", "flop", "R3", solution, depth=20.125, board="Jd4dTh")
    context["hand"].update(hero_position="CO", effective_bb=22, hero_hand="AsJs")
    context["followup_questions"] = ["stale"]
    reply = f"實戰 22bb，參考 {depth} 的解。"
    offline_session._openai_response = AsyncMock(return_value=SimpleNamespace(
        output_text=reply + "\nFOLLOWUP: 小注能留下哪些牌？",
    ))
    answer = asyncio.run(offline_session.coach_parsed_hand(
        2, context, hand_description="Eff 22bb Hero co r2 AsJs bb call Jd4dTh x b3 fold",
        user_text=question, source_instruction="",
    ))
    assert answer == reply
    offline_session._openai_response.assert_awaited_once()
    assert context["followup_questions"] == ["小注能留下哪些牌？"]
    assert offline_session.histories[2] == [("user", question), ("model", reply)]


@pytest.mark.integration
def test_session_grounded_initial_narrator_uses_openai(offline_session):
    """OpenAI narrates the distilled card without loading extra coach context."""
    response = SimpleNamespace(
        output_text="grounded narrator",
        usage=SimpleNamespace(input_tokens=100, output_tokens=25, total_tokens=125,
                              output_tokens_details=SimpleNamespace(reasoning_tokens=7)),
    )
    create = AsyncMock(return_value=response)
    offline_session._openai_coach_client = SimpleNamespace(responses=SimpleNamespace(create=create))
    usage = {}
    answer = asyncio.run(initial.narrate(offline_session,
        7, "card", {"no_hero_hand": True}, "question", usage_acc=usage,
    ))
    request = create.await_args.kwargs
    assert request["model"] == offline_session.coach_narrator_model
    assert request["input"] == "card"
    assert answer == "grounded narrator"
    assert usage["prompt_tokens"] == 100
    assert usage["thinking_tokens"] == 7


@pytest.mark.integration
@pytest.mark.parametrize("response", [RuntimeError("provider failure"), SimpleNamespace(output_text="  ")])
def test_initial_failure_leaves_history_untouched(offline_session, response):
    offline_session._openai_response = AsyncMock(side_effect=[response])
    with pytest.raises(RuntimeError):
        asyncio.run(initial.narrate(offline_session, 7, "card", {}, "question"))
    offline_session._openai_response.assert_awaited_once()
    assert not offline_session.histories.get(7)


@pytest.mark.integration
def test_openai_followup_without_client_fails_closed(offline_session):
    """A missing GPT client fails closed instead of switching providers."""
    offline_session._openai_coach_client = None
    with pytest.raises(RuntimeError, match="not configured"):
        asyncio.run(offline_session._chat(7, "turn 怎麼打？"))
    assert not offline_session.histories.get(7)


@pytest.mark.integration
def test_initial_coach_reads_every_node_and_can_query_another_combo(offline_session, monkeypatch):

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

    offline_session.hand_contexts = {1: {"solution_size": "multi"}}  # Use the hand being narrated even if the chat has advanced.
    offline_session._openai_response = respond
    asyncio.run(initial.narrate(offline_session, 1, "分析", context, "復盤", user_id=42))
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
    assert note in coach_context.compact_evidence(context, "H25")


@pytest.mark.integration
def test_initial_range_frequencies_in_full_archived_node():

    context = json.loads((FIXTURES_DIR / "coach_facts/ctx.json").read_text())
    nodes = coach_context.decision_evidence(context)
    assert "56.5%" in nodes[1] and "17.8%" in nodes[1]


@pytest.mark.chat_contract
@pytest.mark.integration
def test_h4062_range_overview_omits_placeholder_and_duplicate_solver_table(offline_session):

    offline_session._openai_response = AsyncMock(return_value=SimpleNamespace(output=[], output_text="SB 以 Limp 為主。"))
    context = {
        "no_hero_hand": True, "hand": {"hero_hand": "AA", "no_hero_hand": True},
        "hero_spots": [{"street": "preflop"}], "text": "SB Limp: 48.1%",
    }
    question = "有效14bb sb 入池範圍策略"
    asyncio.run(offline_session.coach_parsed_hand(
        1, context, hand_description=question, user_text=question,
        source_instruction="",
    ))
    prompt = offline_session._openai_response.await_args.kwargs["input"]
    assert "parsed_hand=" not in prompt and "實戰行動" not in prompt
    assert prompt.count(question) == prompt.count("SB Limp: 48.1%") == 1


@pytest.mark.chat_contract
@pytest.mark.integration
def test_live_flop_followup_can_reuse_played_node_on_new_board(offline_session, monkeypatch):
    from src.post_session.live_gtow import SpotQuery

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    stacks = "-".join(["20.125"] * 8)
    params = dict(gametype="MTTGeneral_8m", depth=20.125, stacks=stacks,
                  preflop_actions="F-F-F-F-R2-F-F-C", board="Jd4dTh", flop_actions="X")
    offline_session.hand_contexts[42] = {
        "hand": {"effective_bb": 22, "hero_position": "CO", "hero_hand": "AsJs"},
        "solution_size": "single", "depth": 20.125,
        "hero_spots": [{"street": "flop", "params": params, "taken_code": "R1.1"}],
        "solutions": [{"game": {"active_position": "CO"}}],
        "street_states": {"flop": {"board": "Jd4dTh"}},
        "final_actions": {"flop_actions": "X-R1.1-F"},
    }
    offline_session._openai_response = AsyncMock(return_value=SimpleNamespace(output_text="收到"))
    question = "那為什麼 Jd7h4d 的翻牌 AsJs 就可以打 3bb?"
    asyncio.run(offline_session._chat(42, question, user_id=42))
    request = offline_session._openai_response.await_args.kwargs
    assert "頂對" not in request["input"]
    assert "query_spot_solution" in {tool["name"] for tool in request["tools"]}
    node = next(line for line in request["input"].splitlines() if "decision flop#1" in line)
    spot = json.loads(node.split("followup_spot=")[1])
    assert spot["board"] == "Jd4dTh" and spot["effective_bb"] == 22
    assert spot["solution_size"] == "single"
    spot["board"] = "Jd7h4d"
    provider, depth = SpotQuery(**spot).provider_params()
    assert depth == 20
    assert provider == dict(params, board="Jd7h4d", turn_actions="", river_actions="")
