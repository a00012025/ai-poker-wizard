import asyncio
import json
import logging
from dataclasses import replace
from types import SimpleNamespace

import pytest

from src.coach.evidence import ToolSpec
from src.coach.runtime import WorkflowDeps, run_evidence_chat

pytestmark = pytest.mark.chat_contract


def _response(*, calls=(), text="", response_id="response"):
    return SimpleNamespace(output=list(calls), output_text=text, id=response_id)


def _call(name, arguments, call_id="call-1", *, encode=True):
    return SimpleNamespace(
        type="function_call",
        name=name,
        arguments=json.dumps(arguments) if encode else arguments,
        call_id=call_id,
    )


def _answer(text, refs=()):
    return _response(text=json.dumps({"answer": text, "fact_refs": refs}, ensure_ascii=False))


def _tool(name="query_gto"):
    return ToolSpec(name, "test tool", {"type": "object", "properties": {}})


class Harness:
    def __init__(
        self,
        responses=(),
        *,
        contexts=None,
        tool_result="solver fact",
        max_tool_calls=4,
        max_evidence_rounds=1,
    ):
        self.responses = list(responses)
        self.contexts = contexts or {}
        self.tool_result = tool_result
        self.accepted = []
        self.executed = []
        self.recorded = []
        self.model_calls = []
        self.evaluated = []

        async def model_response(**kwargs):
            self.model_calls.append(kwargs)
            return self.responses.pop(0)

        async def execute_tool(chat_id, user_text, name, args, **kwargs):
            self.executed.append((chat_id, name, dict(args)))
            if isinstance(self.tool_result, Exception):
                raise self.tool_result
            if callable(self.tool_result):
                return self.tool_result(name, args)
            return self.tool_result

        async def record_tool_call(**kwargs):
            self.recorded.append(kwargs)

        def evaluate_hand(chat_id, args):
            self.evaluated.append((chat_id, dict(args)))
            return "QdJs：高牌"

        def context_text(chat_id):
            context = self.contexts.get(chat_id) or {}
            hand = context.get("hand") or {}
            hero = hand.get("hero_hand") or ""
            return f"hero={hand.get('hero_position', '')} {hero}".strip()

        self.deps = WorkflowDeps(
            get_hand_context=self.contexts.get,
            build_evidence_context=context_text,
            history_for_evidence=lambda chat_id: f"history-{chat_id}",
            evaluate_hand=evaluate_hand,
            execute_tool=execute_tool,
            model_response=model_response,
            accept_history=lambda chat_id, question, answer: self.accepted.append(
                (chat_id, question, answer)
            ),
            record_tool_call=record_tool_call,
            tool_status=lambda result: "ok",
            model="coach-model",
            max_tool_calls=max_tool_calls,
            max_evidence_rounds=max_evidence_rounds,
            reasoning="low",
            max_output_tokens=900,
            logger=logging.getLogger("test_chat_workflow_contract"),
        )


@pytest.mark.parametrize("digest,expected_followups", [("teaching digest", []), ("", ["next"])])
def test_initial_coach_replaces_stale_followups_and_prefers_verified_digest(monkeypatch, digest, expected_followups):
    from unittest.mock import AsyncMock
    from src.coach import initial

    monkeypatch.setattr(initial.coach_context, "initial_teaching_block", lambda _: digest)
    generate = AsyncMock(return_value="answer" if digest else "answer\nFOLLOWUP: next")
    monkeypatch.setattr(initial, "narrate", generate)
    context = {"text": "raw solver facts", "followup_questions": ["stale"]}
    answer = asyncio.run(initial.coach_hand(
        object(), 4, context, hand_description="Hero AsKs", user_text="請分析",
        source_instruction="使用已解析手牌", user_id=9,
    ))
    prompt = generate.await_args.args[2]
    assert generate.await_args.kwargs["user_id"] == 9
    assert answer == "answer" and context["followup_questions"] == expected_followups
    assert "Hero AsKs" in prompt and (digest or context["text"]) in prompt
    assert (context["text"] in prompt) == (not digest)


@pytest.mark.integration
def test_forced_lookup_keeps_navigation_but_requires_strategy():
    from src.coach.tools import coach_tool_specs

    harness = Harness([_response(), _response()], max_evidence_rounds=2)
    answer = asyncio.run(run_evidence_chat(
        harness.deps, 1, "HJ turn 應該用哪些牌下注？", tool_specs=coach_tool_specs(False),
    ))
    assert "沒有取得可驗證的 solver 資料" in answer
    menus = [{tool["name"] for tool in call["tools"]} for call in harness.model_calls]
    assert menus[0] == menus[1] and "evaluate_hand" in menus[1]


def test_plain_followup_never_calls_tools_and_commits_only_final_answer():
    context = {"_followup_node_street": "river"}
    harness = Harness([_response(), _answer("請指定決策點。")], contexts={7: context})

    answer = asyncio.run(run_evidence_chat(harness.deps, 7, "你好"))

    assert answer == "請指定決策點。"
    assert "_followup_node_street" not in context
    assert harness.executed == []
    assert harness.recorded == []
    assert harness.accepted == [(7, "你好", answer)]


@pytest.mark.integration
@pytest.mark.parametrize("invalid", [False, True], ids=["verified", "fallback"])
def test_h3914_preflop_explanation_reaches_narrator_and_fallback(invalid):
    question = "為什麼 HJ 10bb 的 AA 是 100% Limp，而 KK 只以 44% all-in？"
    answer = "AA 保護 limp range，KK 還要處理高牌 A 改善。"
    evidence = f"AA solver 動作：Limp 100%\n教練解讀：{answer}"
    drafts = [_response(text="invalid")] * 3 if invalid else [_answer(answer, ["E2.1"])]
    harness = Harness([
        _response(calls=[
            _call("query_coach_facts", {"intent": "why_action", "street": "preflop"}),
            _call("query_gto", {"hand": "AA"}, "range"),
        ]),
        *drafts,
    ], tool_result=lambda name, _: evidence if name == "query_coach_facts" else "整體 Fold 72%")
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question))
    assert answer in harness.model_calls[1]["input"]
    if invalid:
        assert answer in reply
        assert "72%" not in reply
    else:
        assert reply == answer


@pytest.mark.parametrize("street,position,question,expected_hand", [
    ("preflop", "BTN", "Hero 的 range 有哪些牌？", {"hand": "AhKh"}),
    ("turn", "BB", "對手 BB turn range？", {}),
])
def test_range_query_includes_exact_combo_only_for_hero(street, position, question, expected_hand):
    args = {"street": street, "position": position}
    fact = "Hero AhKh Call 61%" if expected_hand else "BB turn range 已取得"
    harness = Harness(
        [_response(calls=[_call("query_gto", args)]), _answer(fact.replace("AhKh ", ""), ["E2.1"])],
        contexts={8: {"hand": {"hero_position": "BTN", "hero_hand": "AhKh"}}},
        tool_result=fact,
    )
    answer = asyncio.run(run_evidence_chat(harness.deps, 8, question, tool_specs=[_tool()]))

    assert answer == fact.replace("AhKh ", "")
    assert harness.recorded[0]["tool_name"] == "query_gto"
    assert harness.accepted == [(8, question, answer)]
    assert harness.executed == [(8, "query_gto", {**args, "include_range": True, **expected_hand})]


@pytest.mark.parametrize("question,expected_board", [
    ("為什麼 Hero turn 要 check？", "6hAc5d2c"),
    ("Hero 為什麼是高牌？", "6hAc5d2c9s"),
    ("為什麼翻牌前要過牌？", None),
    ("為什麼 flop 要過牌？", None),
])
def test_local_evaluation_uses_requested_or_latest_board(question, expected_board):
    context = {
        "hand": {"hero_position": "HJ", "hero_hand": "QdJs"},
        "street_states": {"turn": {"board": "6hAc5d2c"}, "river": {"board": "6hAc5d2c9s"}},
    }
    harness = Harness([
        _response(calls=[_call("query_coach_facts", {"intent": "why_action"})]),
        (_answer("Hero QdJs 是高牌；solver 建議過牌。", ["E2.1", "E3.1"])
         if expected_board else _answer("QdJs solver 建議過牌", ["E2.1"])),
    ], contexts={9: context}, tool_result="QdJs solver 建議過牌")
    answer = asyncio.run(run_evidence_chat(harness.deps, 9, question, tool_specs=[_tool("query_coach_facts")]))
    if expected_board is None:
        assert not harness.evaluated
        return
    assert "高牌" in answer
    assert harness.evaluated == [(9, {"hand": "QdJs", "board": expected_board})]


def _local_tool_run(answer, *, arguments="{}", result="solver fact", recorder=None):
    harness = Harness([
        _response(calls=[_call("local_tool", arguments, encode=False)]),
        _answer(answer, ["E2.1"]),
    ], tool_result=result)
    workflow = (replace(harness.deps, record_tool_call=recorder)
                if recorder else harness.deps)
    reply = asyncio.run(run_evidence_chat(workflow, 10, "整理工具結果", tool_specs=[_tool("local_tool")]))
    assert reply == answer
    return harness


@pytest.mark.parametrize("arguments", ["{bad json", json.dumps(["not", "object"])])
def test_malformed_tool_arguments_are_evidence_not_exceptions(arguments):
    harness = _local_tool_run("工具參數無法解析。", arguments=arguments)
    assert not harness.executed and not harness.recorded


def test_tool_exception_is_recorded_and_does_not_escape():
    harness = _local_tool_run("工具查詢失敗。", result=RuntimeError("boom"))
    assert harness.recorded[0]["tool_result"] == "工具查詢失敗：boom"


def test_tool_recording_failure_is_non_fatal():
    async def broken_recorder(**kwargs):
        raise RuntimeError("database unavailable")

    _local_tool_run("已取得資料。", recorder=broken_recorder)


@pytest.mark.parametrize("streets,expected", [
    (["turn", "turn"], ["turn"]),
    (["flop", "turn", "river"], ["flop", "turn"]),
])
def test_parallel_lookups_deduplicate_and_respect_budget(streets, expected):
    calls = [_call("query_gto", {"street": street}, f"call-{i}") for i, street in enumerate(streets)]
    harness = Harness([_response(calls=calls), _answer("已取得資料。", ["E2.1"])], max_tool_calls=2)
    asyncio.run(run_evidence_chat(harness.deps, 13, "取得策略資料", tool_specs=[_tool()]))
    assert [args["street"] for _, _, args in harness.executed] == expected
    assert len(harness.recorded) == len(expected)


@pytest.mark.parametrize("skip", [True, False])
def test_solver_required_before_structured_strategy_answer(skip):
    responses = [
        _response(calls=[_call("query_gto", {"street": "turn"})]),
        _answer("HJ turn 下注 62%。", ["E2.1"]),
    ]
    if skip:
        responses.insert(0, _response())
    harness = Harness(responses, tool_result="HJ turn 下注 62%", max_evidence_rounds=len(responses)-1)
    answer = asyncio.run(run_evidence_chat(harness.deps,
        15, "HJ turn 應該用哪些牌下注？", tool_specs=[_tool(), _tool("local_tool")],
    ))
    planner, *retry, final = harness.model_calls
    assert "62%" in answer and final["text"]["format"]["strict"]
    assert planner["tools"][0]["name"] == "query_gto"
    if skip:
        assert retry[0]["tool_choice"] == "required" and retry[0]["tools"] == planner["tools"]
    else:
        assert all(req["input"].count("hero=") == 1 for req in (planner, final))


@pytest.mark.parametrize("question,strategy", [
    ("Hero turn range 怎麼打？", "query_gto"),
    ("如果 turn 對手下注 4bb，我該怎麼打？", "query_coach_facts"),
])
def test_discovery_requires_strategy_evidence(question, strategy):
    discovery = "query_next_actions"
    plan = [_response(calls=[_call(discovery, {"street": "turn"})])]
    if strategy == "query_gto":
        plan.append(_response(calls=[_call(strategy, {"street": "turn"})]))
    harness = Harness(
        [*plan, _answer("Hero turn 跟注 61%。", ["E3.1"])],
        tool_result=lambda name, _: "turn 可用動作：下注 4bb" if name == discovery else "Hero turn 跟注 61%",
        max_evidence_rounds=len(plan),
    )
    answer = asyncio.run(run_evidence_chat(harness.deps, 16, question, tool_specs=[_tool(discovery), _tool(strategy)]))
    assert "61%" in answer
    assert [name for _, name, _ in harness.executed] == [discovery, strategy]
    if strategy == "query_coach_facts":
        assert harness.executed[1][2] == {"intent": "hypothetical", "street": "turn"}


def test_missing_solver_evidence_fails_closed_without_narrator():
    harness = Harness(
        [_response(calls=[_call("query_gto", {"street": "turn"})])],
        tool_result="API 查詢失敗：timeout",
    )
    workflow = replace(harness.deps, tool_status=lambda result: "error")

    answer = asyncio.run(run_evidence_chat(workflow, 17, "turn range 頻率？", tool_specs=[_tool()]))

    assert "不會用一般牌理猜測" in answer
    assert len(harness.model_calls) == 1
    assert harness.executed == [(17, "query_gto", {"street": "turn"})]
    assert harness.accepted == [(17, "turn range 頻率？", answer)]


@pytest.mark.parametrize("drafts,expected", [
    pytest.param([_answer("HJ turn 下注 99%。", ["E2.1"]), _answer("HJ turn 下注 62%。", ["E2.1"])],
                 "62%", id="repair-unsupported-frequency"),
    pytest.param([_response(text="invalid") for _ in range(3)],
                 "HJ turn 下注 62%", id="fallback-to-tool-evidence"),
    pytest.param([_answer("目前只能確認 HJ turn 下注 62%。", ["E2.1"])],
                 "只能確認", id="accept-honest-partial-answer"),
])
def test_only_verified_final_answer_reaches_history(drafts, expected):
    question = "HJ turn 下注頻率？"
    harness = Harness(
        [_response(calls=[_call("query_gto", {"street": "turn"})]), *drafts],
        tool_result="HJ turn 下注 62%",
    )
    answer = asyncio.run(run_evidence_chat(harness.deps, 18, question, tool_specs=[_tool()]))

    assert expected in answer and "99%" not in answer and "invalid" not in answer
    assert not harness.responses
    assert harness.accepted == [(18, question, answer)]


def test_concurrent_chats_keep_history_and_answers_isolated():
    async def model_response(**kwargs):
        await asyncio.sleep(0)
        if "tools" in kwargs:
            return _response()
        chat = "chat-a" if "question-a" in str(kwargs["input"]) else "chat-b"
        return _answer(f"answer-{chat}")

    harness = Harness()
    workflow = replace(harness.deps, model_response=model_response)

    async def run_both():
        return await asyncio.gather(
            run_evidence_chat(workflow, 101, "question-a"),
            run_evidence_chat(workflow, 202, "question-b"),
        )

    answers = asyncio.run(run_both())

    assert answers == ["answer-chat-a", "answer-chat-b"]
    assert sorted(harness.accepted) == [
        (101, "question-a", "answer-chat-a"),
        (202, "question-b", "answer-chat-b"),
    ]


def _mcp_workflow(harness, tools, payload):
    async def discover(user_id):
        assert user_id == 42
        return [_tool(name).as_openai_tool() for name in tools]

    async def call(user_id, name, args):
        assert user_id == 42
        assert name in tools
        return json.dumps(payload, ensure_ascii=False)

    return replace(harness.deps, mcp_tools=discover, mcp_call=call)


@pytest.mark.parametrize("name", ["query_hand_decision", "query_spot_solution"])
def test_mcp_solver_followup_forces_strategy_and_audits_result(name):
    harness = Harness(
        [
            _response(),
            _response(calls=[_call(name, {"hand": "AsKs"})]),
            _answer("HJ turn 下注 62%。", ["E2.1"]),
        ],
        max_evidence_rounds=2,
    )
    workflow = _mcp_workflow(
        harness, [name, "query_next_actions", "evaluate_hand"],
        {"status": "ok", "summary": "HJ turn 下注 62%"},
    )
    answer = asyncio.run(run_evidence_chat(workflow,
        1, "HJ turn 下注頻率？", user_id=42,
        tool_specs=[_tool("query_next_actions"), _tool("evaluate_hand"), _tool()],
    ))
    assert answer == "HJ turn 下注 62%。"
    assert not harness.executed
    planner, forced, final = harness.model_calls
    names = [tool["name"] for tool in planner["tools"]]
    assert len(set(names)) == len(names) == 6
    assert forced["tools"] == planner["tools"]
    assert "HJ turn 下注 62%" in final["input"]
    assert harness.recorded[0]["tool_name"] == name


@pytest.mark.parametrize("name,payload", [
    ("query_spot_solution", {"status": "no_solution"}),
    ("query_spot_solution", {"status": "ok"}),
    ("query_hand_decision", {"status": "tool_error"}),
    ("analyze_text_hand", {"status": "ok", "grading_status": "ungraded"}),
    ("query_next_actions", {"status": "ok", "actions": ["X", "R2"]}),
])
def test_mcp_missing_or_non_strategy_data_does_not_unlock_strategy(name, payload):
    harness = Harness([_response(calls=[_call(name, {})])])
    workflow = _mcp_workflow(harness, [name], payload)
    answer = asyncio.run(run_evidence_chat(workflow, 1, "HJ turn 下注頻率？", user_id=42))
    assert "沒有取得可驗證" in answer
    assert not harness.executed


def test_cached_tool_with_mcp_name_remains_callable_through_alias():
    harness = Harness([
        _response(calls=[_call("session_query_next_actions", {"street": "turn"})]),
        _answer("已取得動作。", ["E2.1"]),
    ])
    workflow = _mcp_workflow(harness, ["query_next_actions"], {})
    asyncio.run(run_evidence_chat(workflow,
        1, "整理工具結果", user_id=42, tool_specs=[_tool("query_next_actions")],
    ))
    assert harness.executed == [(1, "query_next_actions", {"street": "turn"})]


def test_mcp_audit_fallback_excludes_raw_solver_json():
    harness = Harness([
        _response(calls=[_call("query_spot_solution", {})]),
        *[_answer("下注 99%。", ["E2.1"]) for _ in range(3)],
    ])
    workflow = _mcp_workflow(
        harness, ["query_spot_solution"],
        {"status": "ok", "summary": "HJ turn 下注 62%", "spot": {"effective_bb": 25}},
    )
    answer = asyncio.run(run_evidence_chat(workflow, 1, "HJ turn 下注頻率？", user_id=42))
    assert "62%" in answer and "99%" not in answer
    assert "effective_bb" not in answer


def test_mcp_verified_range_explanation_can_use_more_than_three_classes():
    answer = "這段範圍包含 AA、KK、QQ、JJ。"
    harness = Harness([
        _response(calls=[_call("query_spot_solution", {})]),
        _answer(answer, ["E2.1"]),
    ])
    workflow = _mcp_workflow(harness, ["query_spot_solution"],
                             {"status": "ok", "range": "AA、KK、QQ、JJ"})
    assert asyncio.run(run_evidence_chat(workflow, 1, "HJ 的範圍？", user_id=42)) == answer


def test_mcp_offrange_preserves_range_but_not_a_hero_verdict():
    harness = Harness([
        _response(calls=[_call("query_hand_decision", {})]),
        _answer("Hero 打錯。", ["E2.1"]),
        _answer("這手無法判定，整體範圍下注 62%。", ["E2.1", "E2.2"]),
    ])
    workflow = _mcp_workflow(harness, ["query_hand_decision"],
                             {"status": "offrange", "summary": "下注 62%"})
    answer = asyncio.run(run_evidence_chat(workflow, 1, "HJ 下注頻率？", user_id=42))
    assert "無法判定" in answer and "62%" in answer


def test_followup_coach_can_answer_immediately_or_after_an_mcp_call():
    plain = Harness([_answer("拿著 A 會減少對手持有 AA 或 AK 的組合。")])
    assert asyncio.run(run_evidence_chat(plain.deps, 7, "用一句話告訴我什麼是 blocker")) == "拿著 A 會減少對手持有 AA 或 AK 的組合。"
    assert len(plain.model_calls) == 1

    grounded = Harness([
        _response(calls=[_call("query_spot_solution", {})], response_id="lookup"),
        _answer("HJ 下注 62%。", ["E2.1"]),
    ], max_evidence_rounds=2)
    workflow = _mcp_workflow(grounded, ["query_spot_solution"], {
        "status": "ok", "summary": "HJ 下注 62%",
    })
    assert "62%" in asyncio.run(run_evidence_chat(workflow, 8, "HJ turn 下注頻率？", user_id=42))
    assert len(grounded.model_calls) == 2
    first, second = grounded.model_calls
    assert first["instructions"] == second["instructions"]
    assert second["previous_response_id"] == "lookup"
    assert "E2.1" in second["input"][0]["output"]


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
    from src.coach.runtime import hand_tool_args

    assert hand_tool_args(name, args, {"solution_size": "single"}) == expected


def test_coach_mcp_uses_resolved_asymmetric_tree_for_followup():
    from src.coach.runtime import hand_tool_args

    stacks = "25.125-37.125-19.125-20.125-25.125-12.125-18.125-53.125"
    context = {"solution_size": "single", "stacks": stacks, "depth": 25.125}
    args = hand_tool_args("query_next_actions", {"spot": {"preflop_actions": "F"}}, context)
    assert args["spot"] == {"preflop_actions": "F", "solution_size": "single",
                            "stacks": stacks, "solver_depth": 25.125}
