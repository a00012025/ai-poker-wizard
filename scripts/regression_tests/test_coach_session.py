"""Coaching session integration with offline provider responses."""

import asyncio
import json
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

import coach_teaching as ct
from src import coach_context
from regression_tests.harness import SCRIPTS_DIR
from regression_tests.coach_fixtures import (
    _h3818_like_context,
    _h3835_multi_decision_context,
)


@pytest.mark.integration
def test_session_initial_teaching_block_caches_digest():
    """The prompt summarizes decisions while the digest stays available for auditing."""

    context = _h3818_like_context()
    block = coach_context.initial_teaching_block(context)
    assert "River" in block
    assert context.get("_teaching_digest") is not None


def _narrator(context=None):
    from poker_session import PokerSession

    manager = PokerSession.__new__(PokerSession)
    manager._logger = logging.getLogger("test")
    manager._openai_coach_client = object()
    manager.coach_narrator_model = "test-model"
    manager.coach_narrator_reasoning = "low"
    manager.coach_narrator_max_output_tokens = 900
    manager.histories = {}
    if context is not None:
        coach_context.initial_teaching_block(context)
    return manager


@pytest.mark.integration
def test_session_initial_coaching_replaces_unsupported_draft():
    context = _h3818_like_context()
    manager = _narrator(context)
    manager._call_openai_narrator = AsyncMock(return_value=(
        "*核心判斷*\nRiver bet 正確。\n\n"
        "*為什麼*\nQdJs blocks JT nuts。\n\n"
        "*你要記得*\n每次都 bluff。"
    ))
    answer = asyncio.run(manager._verified_initial_coaching(
        1, "prompt", context, "H3818", disable_tools=True,
    ))
    assert answer == ct.render_fallback(context["_teaching_digest"])
    assert "JT" not in answer
    assert "nuts" not in answer
    assert manager._call_openai_narrator.await_count == 2


@pytest.mark.integration
def test_session_initial_coaching_accepts_selective_natural_first_draft():
    """Happy path keeps one grounded insight instead of replaying the solver card."""
    context = _h3835_multi_decision_context()
    manager = _narrator(context)
    draft = (
        "整手沒有實質 EV 損失，真正值得看的是 river。"
        "這個 combo 雖然最常 check，但 all-in 也是 solver 保留的 mix；"
        "主動打光不需要因為頻率較低而修正。"
    )

    manager._call_openai_narrator = AsyncMock(return_value=draft)
    answer = asyncio.run(manager._verified_initial_coaching(
        3, "prompt", context, "H3835", disable_tools=True,
    ))
    assert answer == draft
    manager._call_openai_narrator.assert_awaited_once()


@pytest.mark.integration
def test_session_initial_coaching_accepts_grounded_repair():
    """Coach session: one constrained rewrite preserves the LLM narrator role."""
    context = _h3818_like_context()
    manager = _narrator(context)
    manager.histories = {2: ["base-history"]}
    observed_histories = []
    observed_prompts = []
    drafts = iter([
        (
            "*核心判斷*\nRiver bet 正確。\n\n"
            "*為什麼*\nQdJs blocks JT nuts。\n\n"
            "*你要記得*\n每次都 bluff。\n\n"
            "FOLLOWUP: River 為什麼能下注？"
        ),
        (
            "*核心判斷*\nRiver 的 bet 58% pot 是正確選擇。\n\n"
            "*為什麼*\nRiver 時它是 range 底端的未成牌，沒有聽牌；"
            "平均 range equity 無法選擇下注 size，應改看各 size 的 range construction；"
            "HJ 的同花、set較多；blocker 對這個 bluff 不利，它不是支持下注的理由。\n\n"
            "*你要記得*\n先找雙方誰擁有更多可辨認的強牌類別，"
            "再用 blocker 排序 value 或 bluff 候選，而不是反過來編理由。"
            "這條結論只適用目前的深度、牌面與 action line。"
        ),
    ])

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
    assert "range 底端的未成牌" in answer
    assert "blocker 對這個 bluff 不利" in answer
    assert "JT" not in answer
    assert observed_histories == [["base-history"], ["base-history"]], (
        "repair must not see the rejected draft in conversation history"
    )
    assert "FOLLOWUP: River 為什麼能下注？" in answer
    assert f"使用者原問題：{original_question}" in observed_prompts[1]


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
    answer = asyncio.run(manager._generate_initial_narrator(
        7, "card", digest={"decisions": [{}]},
        usage_acc=usage, system_override="narration policy",
    ))
    request = create.await_args.kwargs
    assert request["model"] == manager.coach_narrator_model
    assert request["instructions"] == "narration policy"
    assert request["input"] == "card"
    assert answer == "grounded narrator"
    assert usage["prompt_tokens"] == 100
    assert usage["thinking_tokens"] == 7


@pytest.mark.integration
def test_coach_hand_uses_shared_followup_extractor():
    """Initial coaching strips and stores only pipeline-answerable followups."""
    from coach_runtime import ChatWorkflow, WorkflowDeps
    from poker_session import PokerSession

    context = {"text": "solver card"}

    captured_prompts = []

    async def generate_initial(chat_id, prompt, *args, **kwargs):
        captured_prompts.append(prompt)
        return "回答本文\nFOLLOWUP: Turn 對手下注 50% pot，Hero AhKh 要怎麼打？"

    workflow = ChatWorkflow(WorkflowDeps(
        get_hand_context=lambda chat_id: context,
        clear_followup_node_street=lambda chat_id: None,
        build_evidence_context=lambda chat_id: "",
        history_for_evidence=lambda chat_id: "",
        evaluate_hand=lambda chat_id, args: "",
        execute_tool=lambda *a, **k: "",
        model_response=lambda **kwargs: None,
        accept_history=lambda *a, **k: None,
        tool_status=lambda result: "ok",
        model="test", max_tool_calls=1, max_evidence_rounds=1,
        reasoning="low", max_output_tokens=100, logger=logging.getLogger("test"),
        build_teaching_block=lambda ctx: "骨架",
        generate_initial=generate_initial,
        extract_followups=PokerSession.extract_followups,
    ))

    answer = asyncio.run(workflow.coach_hand(
        1, context, hand_description="hand", user_text="user",
        source_instruction="instruction",
    ))
    assert answer == "回答本文"
    assert "骨架" in captured_prompts[0]
    assert context["followup_questions"] == ["Turn 對手下注 50% pot，Hero AhKh 要怎麼打？"]


@pytest.mark.integration
def test_session_grounded_initial_narrator_does_not_fall_back_to_another_llm():
    """An OpenAI outage degrades honestly instead of unaudited prose."""
    manager = _narrator()
    manager._call_openai_narrator = AsyncMock(side_effect=RuntimeError("provider failure"))
    answer = asyncio.run(manager._generate_initial_narrator(
        7, "card", digest={"decisions": [{}]},
        disable_tools=True, system_override="test",
    ))
    assert "solver 事實卡" in answer


@pytest.mark.integration
def test_initial_coach_provider_failure_uses_fallback_once(monkeypatch):
    context = _h3818_like_context()
    manager = _narrator(context)
    manager._call_openai_narrator = AsyncMock(side_effect=RuntimeError("quota exhausted"))
    monkeypatch.setattr("poker_session.render_teaching_fallback", lambda digest: "fallback")
    answer = asyncio.run(manager._verified_initial_coaching(
        7, "card", context, "H3912", disable_tools=True,
    ))
    assert answer == "fallback"
    manager._call_openai_narrator.assert_awaited_once()


def _tool_call(response_id, tool, **args):
    call = SimpleNamespace(type="function_call", name=tool,
                           arguments=json.dumps(args), call_id=f"call-{response_id}")
    return SimpleNamespace(id=response_id, usage=None, output_text="", output=[call])


def _no_tool(response_id):
    return SimpleNamespace(id=response_id, usage=None, output_text="NO_TOOL", output=[])


def _narration(answer, refs):
    text = json.dumps({
        "answer": answer, "fact_refs": refs,
        "needs_more_evidence": False, "missing_evidence": "",
    }, ensure_ascii=False)
    return SimpleNamespace(id="answer", usage=None, output=[], output_text=text)


def _evidence_manager(responses):
    from coach_runtime import ChatWorkflow, WorkflowDeps
    from coach_tools import coach_tool_specs

    class FakeResponses:
        def __init__(self, queue):
            self.queue = list(queue)
            self.calls = []

        async def create(self, **kwargs):
            self.calls.append(kwargs)
            if not self.queue:
                raise AssertionError("unexpected OpenAI call")
            return self.queue.pop(0)

    api = FakeResponses(responses)
    manager = SimpleNamespace()
    manager.histories = {}
    manager.hand_contexts = {7: {
        "hero_position": "HJ", "hero_hand": "QdJs", "depth": "50.125",
        "preflop_actions": "F-F-F-R2.3-F-C-F-F",
        "street_states": {"turn": {"board": "6hAc5d2c"}},
        "final_actions": {"turn_actions": "R9-C"},
    }}

    def _append_history(chat_id, user_text, answer):
        manager.histories.setdefault(chat_id, []).extend([
            {"role": "user", "content": user_text},
            {"role": "model", "content": answer},
        ])

    async def _execute_tool(chat_id, user_text, name, args, **kwargs):
        return await manager._execute_coach_tool(chat_id, user_text, name, args, **kwargs)

    manager.workflow = ChatWorkflow(WorkflowDeps(
        get_hand_context=lambda chat_id: manager.hand_contexts.get(chat_id),
        clear_followup_node_street=lambda chat_id: manager.hand_contexts.get(chat_id, {}).pop("_followup_node_street", None),
        build_evidence_context=lambda chat_id: "Hero HJ QdJs turn board 6hAc5d2c",
        history_for_evidence=lambda chat_id: "",
        evaluate_hand=lambda chat_id, args: "Q♦J♠：high card",
        execute_tool=_execute_tool,
        model_response=api.create,
        accept_history=_append_history,
        tool_status=lambda result: "missing" if "沒有 solver" in (result or "") else "ok",
        model="test-model", max_tool_calls=4, max_evidence_rounds=2,
        reasoning="low", max_output_tokens=900, logger=logging.getLogger("test"),
    ))
    manager.run_evidence = manager.workflow.run
    manager.tool_specs = coach_tool_specs(False)
    return manager, api


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_uses_tool_evidence_then_saves_only_verified_history():
    """Opponent street bet-range answers are planned, grounded and narrated by Terra."""
    planner = _tool_call("plan-1", "query_coach_facts", intent="villain_range", street="turn")
    after_tool = _no_tool("plan-2")
    final = _narration("*核心判斷*\n對手 turn 的下注範圍以頂對為主（40%）。", ["E2.1"])
    manager, api = _evidence_manager([planner, after_tool, final])

    manager._execute_coach_tool = AsyncMock(return_value="對手 BTN 在 turn 的下注範圍：頂對 佔 40%")
    answer = asyncio.run(manager.run_evidence(
        7, "對手 turn 的下注範圍是什麼？",
    ))
    assert "頂對" in answer
    assert "40%" in answer
    assert len(api.calls) == 3
    assert api.calls[0]["model"] == "test-model"
    assert api.calls[1]["previous_response_id"] == "plan-1"
    assert api.calls[2]["text"]["format"]["type"] == "json_schema"
    assert len(manager.histories[7]) == 2
    assert "對手 turn" in manager.histories[7][0]["content"]
    assert "頂對" in manager.histories[7][1]["content"]


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_hero_range_query_is_enriched_with_exact_combo():
    """One range query returns both the full range and exact-suit strategy."""
    from card_display import cards_to_emoji

    planner = _tool_call("plan-hero-range", "query_gto", street="turn", position="HJ")
    after_tool = _no_tool("plan-after-range")
    final = _narration("*核心判斷*\nHero turn range 以 check 為主；Q♦J♠ check 97%。", ["E2.1", "E2.2"])
    manager, _ = _evidence_manager([planner, after_tool, final])
    manager.hand_contexts[7]["hand"] = {
        "hero_position": "HJ", "hero_hand": "QdJs",
    }
    observed = []

    async def fake_execute(chat_id, user_text, name, args, **kwargs):
        observed.append((name, dict(args)))
        return "HJ turn range：Check 72%\nQ♦J♠\n策略: Check 97%"

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "Hero turn 的範圍怎麼分？",
    ))
    assert cards_to_emoji("QdJs") in answer
    assert observed[0][1].get("hand") == "QdJs"
    assert observed[0][1].get("include_range"), "range intent must survive exact-combo enrichment"


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_forces_solver_tool_when_planner_skips_strategy_query():
    """A strategy question cannot reach final narration without a solver evidence call."""
    skipped = _no_tool("plan-skip")
    forced = _tool_call("plan-forced", "query_gto", street="turn", position="HJ")
    final = _narration("*核心判斷*\nHJ turn 主要下注（62%）。", ["E2.1"])
    manager, api = _evidence_manager([skipped, forced, final])

    manager._execute_coach_tool = AsyncMock(return_value="HJ turn 整體下注頻率 62%")
    answer = asyncio.run(manager.run_evidence(
        7, "HJ turn 應該用哪些牌下注？", tool_specs=manager.tool_specs,
    ))
    assert "62%" in answer
    assert api.calls[1]["tool_choice"] == "required"


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_repairs_unsupported_range_claim_before_history():
    """An invented combo is rejected; only the repaired answer enters conversation history."""
    planner = _tool_call("plan-r", "query_gto", street="turn", position="HJ")
    after_tool = _no_tool("plan-r2")
    bad = _narration("HJ 用 AA 下注 73%。", ["E2.1"])
    repaired = _narration("*核心判斷*\nHJ turn 整體下注 62%。", ["E2.1"])
    manager, _ = _evidence_manager([planner, after_tool, bad, repaired])

    manager._execute_coach_tool = AsyncMock(return_value="HJ turn 整體下注頻率 62%")
    answer = asyncio.run(manager.run_evidence(
        7, "HJ turn 的下注範圍怎麼打？",
    ))
    assert "62%" in answer
    assert "AA" not in answer
    history_text = manager.histories[7][-1]["content"]
    assert "73" not in history_text


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_missing_solver_data_fails_honestly_without_narration():
    """A failed solver tool stops before prose generation and never guesses a range."""
    planner = _tool_call("plan-missing", "query_gto", street="turn", position="HJ")
    after_tool = _no_tool("plan-missing-2")
    manager, api = _evidence_manager([planner, after_tool])

    manager._execute_coach_tool = AsyncMock(return_value="turn 沒有 solver 數據（無效 action line）")
    answer = asyncio.run(manager.run_evidence(
        7, "HJ turn 應該用哪些牌下注？",
    ))
    assert "沒有取得可驗證的 solver 資料" in answer
    assert "不會" in answer
    assert len(api.calls) == 2, "missing evidence must skip the final narrator"
    assert len(manager.histories[7]) == 2


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_next_actions_is_completed_by_hypothetical_strategy():
    """Discovery-only output must be followed by exact strategy evidence."""
    planner = _tool_call("plan-next-only", "query_next_actions", street="turn")
    after_tool = _tool_call("plan-next-only-2", "query_coach_facts", intent="why_action", street="turn")
    final = _narration("*核心判斷*\n最近 solver 分支下，7♦7♣ 棄牌 100%。", ["E3.1"])
    manager, api = _evidence_manager([planner, after_tool, final])
    manager.hand_contexts[7]["hand"] = {"hero_hand": "7d7c"}
    called = []

    async def fake_execute(_chat_id, _question, name, args, **kwargs):
        called.append((name, args))
        if name == "query_next_actions":
            return "turn 可用動作：Check、Bet 25% pot、All-in 70% pot"
        return ("50% pot 不在樹中，映射 70% pot all-in\n"
                "7d7c：equity 25%\n      solver 動作：棄牌 100%")

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "如果我跟注 flop，turn 8h 對手下注半池，77 怎麼打？",
    ))
    assert "棄牌 100%" in answer
    assert [name for name, _ in called] == ["query_next_actions", "query_coach_facts"]
    assert len(api.calls) == 3


@pytest.mark.integration
def test_openai_followup_without_client_fails_closed():
    """A missing GPT client fails closed instead of switching providers."""
    from poker_session import PokerSession

    manager = PokerSession.__new__(PokerSession)
    manager._logger = logging.getLogger("missing-openai-client-test")
    manager._openai_coach_client = None
    answer = asyncio.run(manager._chat(7, "turn 怎麼打？"))
    assert "未設定 GPT 教練模型" in answer
    assert "不會改用另一個模型" in answer


@pytest.mark.integration
@pytest.mark.chat_contract
def test_openai_followup_can_chain_next_actions_into_strategy_query():
    """A hypothetical line resolves an action code before querying its strategy."""
    first = _tool_call("plan-next", "query_next_actions", street="turn", actions_so_far="X")
    second = _tool_call("plan-gto", "query_gto", street="turn", position="HJ", turn_actions_override="X-R4.15")
    final = _narration("*核心判斷*\n假設 check 後面對 4.15bb，HJ 主要 call（61%）。", ["E3.1"])
    manager, api = _evidence_manager([first, second, final])
    called = []

    async def fake_execute(_chat_id, _question, name, args, **kwargs):
        called.append((name, args))
        if name == "query_next_actions":
            return "turn 可用動作：R4.15（下注 4.15bb）"
        return "HJ 面對 4.15bb：call 61%"

    manager._execute_coach_tool = fake_execute
    answer = asyncio.run(manager.run_evidence(
        7, "如果 turn check 後對手下注，我該怎麼打？",
    ))
    assert "call" in answer
    assert [name for name, _ in called] == ["query_next_actions", "query_gto"]
    assert api.calls[1]["previous_response_id"] == "plan-next"


@pytest.mark.integration
def test_initial_coach_reads_every_node_and_can_query_another_combo(monkeypatch):

    context = _h3835_multi_decision_context()
    context["solution_size"] = "single"
    from src import coach_mcp
    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")

    async def lookup(user_id, name, args):
        assert user_id == 42 and name == "query_hand_decision"
        assert args["decision_index"] == 2 and args["hand"] == "Ks8h"
        assert args["solution_size"] == "single"
        return '{"status":"offrange"}'

    monkeypatch.setattr(coach_mcp, "call_tool", lookup)
    # Real archived node payload for the second decision after a missing first node.
    archive = json.loads((SCRIPTS_DIR / "test_fixtures/coach_facts/ctx.json").read_text())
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
    manager.hand_contexts = {1: context}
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


@pytest.mark.parametrize("name, args, expected", [
    ("query_range_chart", {"spot": {"effective_bb": 25}},
     {"spot": {"effective_bb": 25, "solution_size": "single"}}),
    ("normalize_preflop_node", {"players_at_table": 8},
     {"players_at_table": 8, "solution_size": "single"}),
    ("analyze_text_hand", {"text": "另一手"}, {"text": "另一手"}),
    ("query_spot_solution", {"spot": {"gametype": "Cash6mGeneral_6mNL100R2"}},
     {"spot": {"gametype": "Cash6mGeneral_6mNL100R2"}}),
])
def test_coach_inherits_sizing_only_for_current_mtt_decisions(name, args, expected):
    from coach_runtime import hand_tool_args

    assert hand_tool_args(name, args, {"solution_size": "single"}) == expected


def test_coach_mcp_uses_resolved_asymmetric_tree_for_followup():
    from coach_runtime import hand_tool_args

    stacks = "25.125-37.125-19.125-20.125-25.125-12.125-18.125-53.125"
    context = {"solution_size": "single", "stacks": stacks, "depth": 25.125}
    args = hand_tool_args("query_next_actions", {"spot": {"preflop_actions": "F"}}, context)
    assert args["spot"] == {"preflop_actions": "F", "solution_size": "single",
                            "stacks": stacks, "solver_depth": 25.125}


@pytest.mark.chat_contract
def test_asymmetric_stack_warning_reaches_coach_and_followups():
    context = _h3818_like_context()
    note = "⚠ Single Size 不等籌碼近似（實際→解）CO 65→60bb"
    context.update(solution_size="single", single_stack_note=note)
    digest = ct.build_teaching_digest(context)
    assert note in digest["caveats"]
    assert all(row["ev_loss_bb"] is None and row["ev_loss_pot"] is None for row in digest["all_decisions"])
    assert note in coach_context.compact_evidence(context, "H25")


@pytest.mark.integration
def test_initial_range_frequencies_verified_against_full_archived_node():

    context = json.loads((SCRIPTS_DIR / "test_fixtures/coach_facts/ctx.json").read_text())
    digest = ct.build_teaching_digest(context)
    nodes = coach_context.decision_evidence(context)
    assert digest["decisions"][0]["hero_hand"] == "KdJh"
    assert "56.5%" in nodes[1] and "17.8%" in nodes[1]
    answer = "Flop 整體策略：小注 56.5%，check 17.8%。"
    assert ct.audit_draft(answer, digest, nodes).ok
    assert not ct.audit_draft(answer.replace("56.5%", "123.4%"), digest, nodes).ok


@pytest.mark.integration
def test_h4062_range_overview_omits_placeholder_and_duplicate_solver_table():

    requests = []

    async def respond(**kwargs):
        requests.append(kwargs)
        return SimpleNamespace(output=[], output_text="SB 以 Limp 為主。")

    manager = _narrator()
    manager._openai_response = respond
    context = {
        "no_hero_hand": True, "hand": {"hero_hand": "AA", "no_hero_hand": True},
        "hero_spots": [{"street": "preflop"}], "text": "SB Limp: 48.1%",
    }
    question = "有效14bb sb 入池範圍策略"
    asyncio.run(manager.coach_parsed_hand(
        1, context, hand_description=question, user_text=question,
        source_instruction="",
    ))
    request = requests[0]
    assert "parsed_hand=" not in request["input"]
    assert request["input"].count("SB Limp: 48.1%") == 1
