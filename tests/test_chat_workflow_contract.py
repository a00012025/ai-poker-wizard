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

        def context_text(chat_id):
            context = self.contexts.get(chat_id) or {}
            hand = context.get("hand") or {}
            hero = hand.get("hero_hand") or ""
            return f"hero={hand.get('hero_position', '')} {hero}".strip()

        self.deps = WorkflowDeps(
            get_hand_context=self.contexts.get,
            build_evidence_context=context_text,
            history_for_evidence=lambda chat_id: f"history-{chat_id}",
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


@pytest.mark.integration
def test_h3914_preflop_explanation_reaches_narrator():
    question = "為什麼 HJ 10bb 的 AA 是 100% Limp，而 KK 只以 44% all-in？"
    answer = "AA 保護 limp range，KK 還要處理高牌 A 改善。"
    evidence = f"AA solver 動作：Limp 100%\n教練解讀：{answer}"
    harness = Harness([
        _response(calls=[
            _call("query_coach_facts", {"intent": "why_action", "street": "preflop"}),
            _call("query_gto", {"hand": "AA"}, "range"),
        ]),
        _response(text=answer),
    ], tool_result=lambda name, _: evidence if name == "query_coach_facts" else "整體 Fold 72%")
    reply = asyncio.run(run_evidence_chat(
        harness.deps, 7, question, tool_specs=[_tool("query_coach_facts"), _tool()],
    ))
    outputs = harness.model_calls[1]["input"]
    assert [json.loads(item["output"])["facts"] for item in outputs] == [evidence, "整體 Fold 72%"]
    assert reply == answer


@pytest.mark.parametrize("street,position,question,expected_hand", [
    ("preflop", "BTN", "Hero 的 range 有哪些牌？", {"hand": "AhKh"}),
    ("turn", "BB", "對手 BB turn range？", {}),
])
def test_range_query_includes_exact_combo_only_for_hero(street, position, question, expected_hand):
    args = {"street": street, "position": position}
    fact = "Hero AhKh Call 61%" if expected_hand else "BB turn range 已取得"
    harness = Harness(
        [_response(calls=[_call("query_gto", args)]), _response(text=fact.replace("AhKh ", ""))],
        contexts={8: {"hand": {"hero_position": "BTN", "hero_hand": "AhKh"}}},
        tool_result=fact,
    )
    answer = asyncio.run(run_evidence_chat(harness.deps, 8, question, tool_specs=[_tool()]))

    assert answer == fact.replace("AhKh ", "")
    assert harness.recorded[0]["tool_name"] == "query_gto"
    assert harness.accepted == [(8, question, answer)]
    assert harness.executed == [(8, "query_gto", {**args, "include_range": True, **expected_hand})]


def _local_tool_run(answer, *, arguments="{}", result="solver fact", recorder=None):
    harness = Harness([
        _response(calls=[_call("local_tool", arguments, encode=False)]),
        _response(text=answer),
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
    harness = Harness([_response(calls=calls), _response(text="已取得資料。")], max_tool_calls=2)
    asyncio.run(run_evidence_chat(harness.deps, 13, "取得策略資料", tool_specs=[_tool()]))
    assert [args["street"] for _, _, args in harness.executed] == expected
    assert len(harness.recorded) == len(expected)
    assert [item["call_id"] for item in harness.model_calls[1]["input"]] == [c.call_id for c in calls]


def test_model_explains_missing_solver_evidence_in_its_own_words():
    reply = "這次查詢逾時，無法確認這手的頻率。"
    harness = Harness(
        [_response(calls=[_call("query_gto", {"street": "turn"})]), _response(text=reply)],
        tool_result="API 查詢失敗：timeout",
    )
    workflow = replace(harness.deps, tool_status=lambda result: "error")

    answer = asyncio.run(run_evidence_chat(workflow, 17, "turn range 頻率？", tool_specs=[_tool()]))

    assert answer == reply
    assert json.loads(harness.model_calls[1]["input"][0]["output"])["status"] == "error"
    assert harness.accepted == [(17, "turn range 頻率？", answer)]


def test_concurrent_chats_keep_history_and_answers_isolated():
    async def model_response(**kwargs):
        await asyncio.sleep(0)
        chat = "chat-a" if "question-a" in str(kwargs["input"]) else "chat-b"
        return _response(text=f"answer-{chat}")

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
def test_mcp_solver_followup_keeps_cached_and_remote_tools_distinct(name):
    harness = Harness(
        [
            _response(calls=[_call(name, {"hand": "AsKs"})]),
            _response(text="HJ turn 下注 62%。"),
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
    planner, final = harness.model_calls
    names = [tool["name"] for tool in planner["tools"]]
    assert len(set(names)) == len(names) == 6
    assert "HJ turn 下注 62%" in final["input"][0]["output"]
    assert harness.recorded[0]["tool_name"] == name


@pytest.mark.parametrize("payload,expected_status", [
    ({"status": "no_solution"}, "no_solution"),
    ({"status": "ok"}, "missing"),
])
def test_mcp_empty_results_reach_the_model(payload, expected_status):
    name = "query_spot_solution"
    reply = "這個節點暫時查不到。"
    harness = Harness([_response(calls=[_call(name, {})]), _response(text=reply)])
    workflow = _mcp_workflow(harness, [name], payload)
    answer = asyncio.run(run_evidence_chat(workflow, 1, "HJ turn 下注頻率？", user_id=42))
    assert answer == reply
    assert json.loads(harness.model_calls[1]["input"][0]["output"])["status"] == expected_status


def test_cached_tool_with_mcp_name_remains_callable_through_alias():
    harness = Harness([
        _response(calls=[_call("session_query_next_actions", {"street": "turn"})]),
        _response(text="已取得動作。"),
    ])
    workflow = _mcp_workflow(harness, ["query_next_actions"], {})
    asyncio.run(run_evidence_chat(workflow,
        1, "整理工具結果", user_id=42, tool_specs=[_tool("query_next_actions")],
    ))
    assert harness.executed == [(1, "query_next_actions", {"street": "turn"})]


def test_mcp_offrange_exposes_combo_limitation_and_range_to_model():
    harness = Harness([
        _response(calls=[_call("query_hand_decision", {})]),
        _response(text="這手無法判定，整體範圍下注 62%。"),
    ])
    workflow = _mcp_workflow(harness, ["query_hand_decision"],
                             {"status": "offrange", "summary": "下注 62%"})
    answer = asyncio.run(run_evidence_chat(workflow, 1, "HJ 下注頻率？", user_id=42))
    facts = json.loads(harness.model_calls[1]["input"][0]["output"])["facts"]
    assert "Exact combo" in facts and "62%" in facts
    assert "無法判定" in answer


def test_followup_coach_can_answer_immediately_or_after_an_mcp_call():
    plain = Harness([_response(text="拿著 A 會減少對手持有 AA 或 AK 的組合。")])
    assert asyncio.run(run_evidence_chat(plain.deps, 7, "用一句話告訴我什麼是 blocker")) == "拿著 A 會減少對手持有 AA 或 AK 的組合。"
    assert len(plain.model_calls) == 1

    grounded = Harness([
        _response(calls=[_call("query_spot_solution", {})], response_id="lookup"),
        _response(text="HJ 下注 62%。"),
    ], max_evidence_rounds=2)
    workflow = _mcp_workflow(grounded, ["query_spot_solution"], {
        "status": "ok", "summary": "HJ 下注 62%",
    })
    assert "62%" in asyncio.run(run_evidence_chat(workflow, 8, "HJ turn 下注頻率？", user_id=42))
    assert len(grounded.model_calls) == 2
    first, second = grounded.model_calls
    assert first["instructions"] == second["instructions"]
    assert second["previous_response_id"] == "lookup"
    assert "HJ 下注 62%" in second["input"][0]["output"]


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


def test_strategy_followup_preserves_first_reply_without_forced_lookup_or_rewrite():
    question = "如果 turn 對手下注 4bb，我該怎麼打？"
    reply = "實戰 22bb，這裡用 20.125bb 的解來看。"
    context = {"_followup_node_street": "river"}
    harness = Harness([_response(text=reply)], max_evidence_rounds=2, contexts={1: context})
    answer = asyncio.run(run_evidence_chat(
        harness.deps, 1, question, tool_specs=[_tool(), _tool("query_coach_facts")],
    ))
    assert answer == reply
    assert "_followup_node_street" not in context
    assert harness.accepted == [(1, question, reply)]
    assert len(harness.model_calls) == 1 and not harness.executed


def test_empty_followup_does_not_fabricate_a_reply_or_write_history():
    harness = Harness([_response(text="  ")])
    with pytest.raises(RuntimeError):
        asyncio.run(run_evidence_chat(harness.deps, 1, "你好"))
    assert len(harness.model_calls) == 1 and not harness.accepted


def test_no_tool_execution_after_final_round():
    harness = Harness([_response(calls=[_call("query_gto", {})])], max_evidence_rounds=0)
    with pytest.raises(RuntimeError):
        asyncio.run(run_evidence_chat(harness.deps, 3, "turn range", tool_specs=[_tool()]))
    assert not harness.executed and not harness.accepted


def test_coach_honors_explicit_catalog_tree_over_review_context():
    from src.coach.runtime import hand_tool_args

    args = {"spot": {"mode_id": 265, "gametype": "MTTGeneral", "solution_size": "multi"}}
    context = {"solution_size": "single", "stacks": "50-40-20-30-20-30-10-20", "depth": 50}
    assert hand_tool_args("query_spot_solution", args, context) == args


@pytest.mark.parametrize("name", ["query_hand_decision", "query_spot_solution"])
def test_explicit_range_request_survives_an_mcp_lookup_with_an_exact_combo(name):
    harness = Harness([_response(calls=[_call(name, {"hand": "As5s"})]), _response(text="done")])
    workflow = _mcp_workflow(harness, [name], {"status": "ok", "range": "A5s"})
    asyncio.run(run_evidence_chat(workflow, 1, "查這手 A5s 及全範圍。", user_id=42))
    assert harness.recorded[0]["tool_args"] == {"hand": "As5s", "include_ranges": True}


@pytest.mark.parametrize("question,expand", [
    ("查这手 99 和对手的完整范围", True),
    ("只看這手 99，不用列全範圍。", False),
    ("只查這手 99，另外想學範圍優勢的概念", False),
    ("Give me 99 only, no range chart", False),
    ("Show me the calling range including 99", True),
])
def test_only_load_the_requested_range_for_the_hand(question, expand):
    from src.coach.runtime import hand_tool_args

    args = hand_tool_args("query_spot_solution", {"hand": "9c9h"}, {}, question)
    assert args.get("include_ranges", False) is expand


def test_new_mcp_workflow_only_activates_in_the_next_round_and_current_chat():
    from src.post_session.guide import coaching_guide

    guide, report = "get_coaching_guide", "query_aggregate_report"
    tools = [guide, "query_spot_solution", report, "query_icm_pressure", "query_range_chart"]
    harness = Harness([
        _response(calls=[_call(guide, {"workflow": "board_comparison"}), _call(report, {}, "parallel")]),
        _response(calls=[_call(report, {}, "valid")], response_id="report"),
        _response(text="done"), _response(text="another hand"),
    ], max_evidence_rounds=3)
    workflow = _mcp_workflow(harness, tools, coaching_guide("board_comparison"))
    for chat in (1, 2):
        asyncio.run(run_evidence_chat(workflow, chat, "這手翻牌為什麼過牌？", user_id=42))
    names = [{t["name"] for t in call["tools"]} for call in harness.model_calls]
    assert names[0] == names[-1] == {guide, "query_spot_solution"}
    entry = next(tool for tool in harness.model_calls[0]["tools"] if tool["name"] == guide)
    routes = set(entry["parameters"]["properties"]["workflow"]["enum"])
    assert {"overview", "evidence", "board_comparison", "spot_fields"} <= routes
    assert routes.isdisjoint({"strategy_articles", "strategy_videos"})
    assert names[1] == names[0] | {report}
    assert [item["tool_name"] for item in harness.recorded] == [guide, report]
    assert json.loads(harness.model_calls[1]["input"][1]["output"])["status"] == "unavailable"
    assert not harness.executed


@pytest.mark.parametrize("question,need,unused", [
    ("For my notes I'd like a 13x13 chart of BB vs BTN at 20bb, chip EV.", "query_range_chart", "analyze_text_hand"),
    ("實戰四人桌已經結束，轉成八人桌翻前行動要補幾個棄牌？", "normalize_preflop_node", "compare_action_ev"),
    ("哪幾張轉牌最常讓 BB 領打？把所有可能的轉牌按領打頻率排。", "query_aggregate_report", "compare_action_ev"),
    ("把剛才兩次決策都打分，改用多尺寸的解。", "analyze_text_hand", "advance_solver_node"),
    ("還有 300 人，哪組籌碼最接近我這一桌？", "resolve_icm_spot", "query_range_breakdown"),
    ("走到最接近四成池的那個選項，再看小盲會做什麼？", "advance_solver_node", "query_icm_pressure"),
    ("九人桌籌碼 EV，能找到符合人數的原生解嗎？", "search_solver_solutions", "resolve_icm_spot"),
    ("Can we find a true six-handed solution at 30bb?", "search_solver_solutions", "query_range_chart"),
    ("昨天按鈕開 2bb，BB 跟，翻牌過過。先拆成每街動作，不用評分。", "parse_hand_text", "query_range_chart"),
    ("我有拆好的座位與行動，手牌跟公牌有重複，能檢查哪裡記錯嗎？", "validate_hand", "query_aggregate_report"),
    ("請將上一步核對過的完整牌譜逐街評分。", "analyze_structured_hand", "query_range_chart"),
    ("昨晚大家 25bb，棄到我在 CO 拿 ATs 開 2bb，剩大盲跟，想看復盤。", "analyze_text_hand", "query_aggregate_report"),
    ("How much EV would a bet lose compared with checking?", "compare_action_ev", "query_range_breakdown"),
    ("只選 A 高和 K 高的翻牌，依最高張分兩組比較下注率。", "query_aggregate_report", "compare_action_ev"),
    ("八人錦標賽昨天打完了，大家 25bb。我在 CO 拿 AdJd 開到 2bb，BB 跟，翻牌他過我打他棄。", "analyze_text_hand", "query_aggregate_report"),
    ("先把五人桌已知的行動順序補到預設八人樹。", "normalize_preflop_node", "query_icm_pressure"),
    ("14bb、23bb、51bb 能並排看每個深度的策略嗎？", "compare_solver_spots", "query_range_breakdown"),
    ("將轉牌的過牌範圍按聽牌種類拆開", "query_range_breakdown", "query_aggregate_report"),
    ("Help me compare the turn runouts across different cards", "query_aggregate_report", "query_icm_pressure"),
    ("What is the EV of raising minus calling?", "compare_action_ev", "query_aggregate_report"),
    ("Can I see the native heads-up trees for 20BB?", "search_solver_solutions", "query_range_chart"),
    ("把昨天那手翻前頻率畫成 13×13 方格", "query_range_chart", "query_range_breakdown"),
    ('用這個已解析的手牌分析每一次決策 {"hero_position":"BTN"}', "analyze_structured_hand", "query_aggregate_report"),
    ('請按規則檢查我的匯入牌局有沒有硬錯 {"hero_position":"BTN"}', "validate_hand", "analyze_text_hand"),
    ("比較各種翻牌的整體報表", "query_aggregate_report", "query_icm_pressure"),
    ("比兩個決賽桌的 ICM 風險溢價", "query_icm_pressure", "query_aggregate_report"),
    ("把這手翻牌的各個動作 EV 差列出來", "compare_action_ev", "query_range_chart"),
])
def test_specific_research_questions_need_no_discovery_round(question, need, unused):
    harness = Harness([_response(text="done")])
    workflow = _mcp_workflow(harness, ["get_coaching_guide", need, unused], {})
    asyncio.run(run_evidence_chat(workflow, 1, question, user_id=42))
    names = [tool["name"] for tool in harness.model_calls[0]["tools"]]
    assert need in names and unused not in names


@pytest.mark.parametrize("question,expected", [
    ("想學 H42 的轉牌決策，請附影片", {"query_ledger_summary", "query_gto", "query_spot_solution"}),
    ("影片教學，按鈕二十個大盲沒人入池，哪些牌能全下？", {"query_ledger_summary", "query_gto", "query_spot_solution"}),
    ("我的帳本近一個月哪些位置損失最多？", {"query_ledger_summary"}),
    ("我的帳本近 28 天哪些位置損失最多？", {"query_ledger_summary"}),
    ("查我的帳本，另外想學影片怎麼量化保護下注？", {"query_ledger_summary", "query_gto", "query_spot_solution"}),
    ("統計我上週在 BB 防守幾次，再查這手轉牌的跟注 EV。", {"query_ledger_summary", "query_gto", "query_spot_solution"}),
    ("我上週 BB 防守輸掉多少 EV？", {"query_ledger_summary"}),
    ("Show my last week's win rate", {"query_ledger_summary"}),
    ("今天台北天氣怎麼樣？", set()),
    ("幫我把『今晚決賽桌直播延後半小時』翻成日文，口氣像社群小編。", set()),
    ("謝謝你！", set()),
    ("查我的統計，再分析這手的正確頻率", {"query_ledger_summary", "query_gto", "query_spot_solution"}),
    ("我拿同花聽牌的勝率夠跟注嗎？", {"query_ledger_summary", "query_gto", "query_spot_solution"}),
    ("我在大盲跟注後輸掉了，當時應該棄牌嗎？", {"query_ledger_summary", "query_gto", "query_spot_solution"}),
])
def test_standalone_chat_only_exposes_tools_that_can_supply_the_evidence(question, expected):
    harness = Harness([_response(text="done")])
    workflow = _mcp_workflow(harness, ["query_spot_solution"], {})
    session = [_tool(), replace(_tool("query_ledger_summary"), requires_db=True)]
    asyncio.run(run_evidence_chat(workflow, 1, question, user_id=42, tool_specs=session))
    assert {tool["name"] for tool in harness.model_calls[0].get("tools", [])} == expected


def test_video_followup_attaches_the_previously_used_lesson_even_if_it_was_not_first():
    from src.strategy.videos import search_videos

    question = "要怎麼判斷晚報名值不值得？"
    first, *others = search_videos(question)
    accepted = next(item for item in others if item["id"] == "2026-08-12-swBBxNXz@95")
    harness = Harness()
    workflow = replace(harness.deps, previous_turn=lambda chat_id: (question, accepted["takeaway"]))
    followup = "這個可以附上影片嗎？"
    reply = asyncio.run(run_evidence_chat(workflow, 5, followup))
    assert accepted["reference_url"] in reply and first["reference_url"] not in reply
    assert harness.accepted == [(5, followup, accepted["takeaway"])]
    assert not harness.model_calls


@pytest.mark.parametrize("question,history,hand", [
    ("請把『昨晚打完決賽桌』翻譯成英文", False, False),
    ("把你剛才的答案翻成英文", True, False),
    ("請把前面那段翻成英文", True, False),
    ("這個可以附上影片嗎？", True, False),
    ("可以再給我推薦影片嗎？", True, False),
    ("Can you translate your last reply into English?", True, False),
    ("請把這手的策略翻譯成英文", True, True),
    ("不談上一手，想學如何在 Trainer 專練花聽？", False, False),
    ("不談上一手，單挑到轉牌池裡 16bb，兩邊各剩 42bb，對方都只跟的話兩街各打幾成池能剛好推完？", False, False),
])
def test_rewrites_and_detached_lessons_use_only_the_referenced_source(question, history, hand):
    harness = Harness([_response(text="done")],
                      contexts={1: {"hand": {"hero_position": "BTN", "hero_hand": "AhKh"}}})
    workflow = _mcp_workflow(harness, ["query_spot_solution"], {})
    asyncio.run(run_evidence_chat(workflow, 1, question, user_id=42, tool_specs=[_tool()]))
    call, = harness.model_calls
    assert ("history-1" in call["input"]) == history
    assert ("AhKh" in call["input"]) == hand
    assert not call.get("tools")


@pytest.mark.parametrize("q,context,needed,hidden", [
    ("列出一般 20bb BTN 開池範圍", None, {"query_spot_solution"}, {"query_gto", "get_progress", "lookup_hand"}),
    ("翻牌我當時的跟注範圍是什麼？", {"hand": {"hero_hand": "AsKd"}},
     {"query_gto", "query_coach_facts"}, {"get_training_plan", "lookup_hand"}),
    ("幫我翻譯 5600279272 的手牌", None, {"lookup_hand"}, {"get_progress", "query_gto"}),
    ("幫我翻譯 TM12345 的手牌", None, {"lookup_hand"}, {"get_progress", "query_gto"}),
    ("請複盤 H3515", None, {"lookup_hand"}, {"get_progress", "query_gto"}),
    ("我想學如何量化保護，順便查一下這週的訓練計畫。", None,
     {"get_training_plan"}, {"query_gto", "lookup_hand"}),
    ("教我量化保護，並看我最大的弱點。", None,
     {"get_progress"}, {"lookup_hand"}),
    ("本週我該練什麼，和過去相比有進步嗎？", None,
     {"get_training_plan", "get_progress"}, {"query_gto"}),
])
def test_session_evidence_is_offered_only_for_a_matching_request(q, context, needed, hidden):
    from src.coach.tools import coach_tool_specs

    harness = Harness([_response(text="done")], contexts={1: context})
    workflow = _mcp_workflow(harness, ["get_coaching_guide", "query_spot_solution"], {})
    asyncio.run(run_evidence_chat(workflow, 1, q, user_id=42, tool_specs=coach_tool_specs(True)))
    visible = {t["name"] for t in harness.model_calls[0]["tools"]}
    assert needed <= visible and hidden.isdisjoint(visible)


@pytest.mark.parametrize("db_enabled", [False, True])
def test_requesting_more_help_can_open_personal_tools_only_if_already_authorized(db_enabled):
    from src.coach.tools import coach_tool_specs

    guide = "get_coaching_guide"
    harness = Harness([_response(calls=[_call(guide, {})]), _response(text="done")], max_evidence_rounds=2)
    workflow = _mcp_workflow(harness, [guide, "query_spot_solution"], {"status": "ok"})
    asyncio.run(run_evidence_chat(workflow, 1, "可以多說一點嗎？",
                                  user_id=42, tool_specs=coach_tool_specs(db_enabled)))
    first, expanded = [{t["name"] for t in c["tools"]} for c in harness.model_calls]
    assert "lookup_hand" not in first
    assert ("lookup_hand" in expanded) == db_enabled


def test_switching_to_personal_stats_leaves_the_hand_for_the_next_followup():
    harness = Harness([_response(text="sample"), _response(text="hand")],
                      contexts={1: {"hand": {"hero_position": "BTN", "hero_hand": "AhKh"}}})
    workflow = _mcp_workflow(harness, ["query_spot_solution"], {})
    session = [_tool(), replace(_tool("query_ledger_summary"), requires_db=True)]
    for question in ("我上週 BB 防守輸掉多少 EV？", "那剛才這手 BTN 呢？"):
        asyncio.run(run_evidence_chat(workflow, 1, question, user_id=42, tool_specs=session))
    stats, replay = harness.model_calls
    assert {t["name"] for t in stats["tools"]} == {"query_ledger_summary"}
    assert "AhKh" not in stats["input"] and "history-1" not in stats["input"]
    assert "AhKh" in replay["input"] and "query_spot_solution" in {t["name"] for t in replay["tools"]}


def test_initial_coach_explains_malformed_mcp_arguments():
    from src.coach.initial import _generate_answer

    name = "query_next_actions"
    harness = Harness([_response(calls=[_call(name, ["private-input"])]), _response(text="done")])
    workflow = _mcp_workflow(harness, [name, "get_coaching_guide", "query_aggregate_report"], {})
    session = SimpleNamespace(
        coach_mcp=SimpleNamespace(coach_tools=workflow.mcp_tools, call_tool=workflow.mcp_call),
        coach_max_tool_calls=2, coach_max_evidence_rounds=1,
        coach_narrator_model="test", coach_narrator_reasoning="low", coach_narrator_max_output_tokens=100,
        _openai_response=workflow.model_response,
    )
    asyncio.run(_generate_answer(session, "hand", "system", user_id=42, hand_context={}))
    assert "query_aggregate_report" not in {tool["name"] for tool in harness.model_calls[0]["tools"]}
    result = json.loads(harness.model_calls[1]["input"][0]["output"])
    assert "JSON" in result["reason"] and "private-input" not in result["reason"]


def test_mcp_followup_masks_unexpected_provider_failure(caplog):
    name = "query_next_actions"
    harness = Harness([_response(calls=[_call(name, {})]), _response(text="done")])

    async def unavailable(*args):
        raise RuntimeError("private-detail")

    workflow = replace(_mcp_workflow(harness, [name], {}), mcp_call=unavailable)
    asyncio.run(run_evidence_chat(workflow, 1, "下一步？", user_id=42))
    output = harness.model_calls[1]["input"][0]["output"]
    assert "private-detail" not in output + caplog.text
    assert "retry" in output.lower()


@pytest.mark.integration
def test_coach_receives_the_matching_concept_before_answer_and_cites_after_history():
    question = "賽後複盤，Trainer 如何多練到兩個選項 EV 很接近的題目？"
    answer = "把 Hands 的 Close decisions 打開，只會篩第一個決策。"
    harness = Harness([_response(text=answer + "\n[原片]")])
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question))

    material = harness.model_calls[0]["input"]
    assert "Close decisions" in material and "Flush draw" not in material
    assert "https://" not in material
    assert harness.accepted == [(7, question, answer)]
    assert reply.startswith(answer) and "[原片]" not in reply
    assert reply.endswith("https://www.youtube.com/watch?v=dJoqBaRrZxg&t=418s")
    assert len(harness.model_calls) == 1 and not harness.executed


@pytest.mark.parametrize("mixed", [False, True])
@pytest.mark.integration
def test_standalone_study_is_independent_of_a_previous_hand_but_a_mixed_request_keeps_it(mixed):
    question = ("先核對這手 99 的下注 EV，再教我怎麼量化保護的價值。" if mixed
                else "換個問題，一般怎麼量化保護的價值？")
    harness = Harness(
        [_response(text="先看對手會棄掉哪些仍有機會追上的牌。\n[原片]")],
        contexts={7: {"hand": {"hero_position": "CO", "hero_hand": "99"}}},
    )
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question, tool_specs=[_tool()]))
    if mixed:
        request, = harness.model_calls
        assert "hero=CO 99" in request["input"]
        assert "history-7" in request["input"] and "tools" in request
        assert "86.78%" not in request["input"]
    else:
        assert not harness.model_calls
    assert reply.count("86.78%") == 1
    assert reply.endswith("watch?v=dVZ1CdESSTw&t=2385s")


@pytest.mark.integration
def test_an_explicit_lesson_keeps_its_verified_method_without_model_rewriting():
    async def unavailable(*args):
        pytest.fail("A standalone method needs neither hand tools nor a second model selection")

    harness = Harness()
    deps = replace(harness.deps, model_response=unavailable, mcp_tools=unavailable,
                   mcp_call=unavailable, study_response=unavailable)
    reply = asyncio.run(run_evidence_chat(deps, 7, "請用影片說明如何量化一手牌需要的保護？", user_id=1))
    assert "EQR" in reply and "100% − 你對棄牌範圍" in reply
    assert reply.index("棄牌率") < reply.index("13.22%") < reply.index("原片 · ")
    assert "[原片]" not in reply and "https://" not in harness.accepted[0][2]
    assert "13.22%" not in harness.accepted[0][2]


@pytest.mark.integration
@pytest.mark.parametrize("q", [
    "先查我的翻牌下注頻率，再給我影片說明如何量化保護。",
    "請查我轉牌的過牌 EV，也想學雙花時怎麼判斷哪些聽牌繼續下注。",
    "先列出跟注和加注各佔幾成。平常怎麼分配亂數來執行混頻？",
    "根據我的手牌紀錄，怎麼排複習順序？",
    "幫我找出我這個月最常犯的錯，怎麼排複習順序？",
    "我的翻牌下注頻率是多少？順便教我怎麼排複習順序。",
    "統計我這個月小盲開池幾次，另外想學怎麼排複習順序。",
    "查我上週的手牌，如何量化保護下注？",
    "查上週手牌，並教我怎麼量化保護下注。",
    "先查這手轉牌的 EV，再教我怎麼量化保護的價值，不只背答案。",
    "先評剛才那把，再教我用沒看過的牌面驗收，不只是背答案。",
    "為什麼小盲在不同深度要用不同大小開池？幫我對一下剛上傳那手是不是開太大。",
    "翻牌過過之後，如何判斷轉牌適不適合領打？再查這手的轉牌 EV。",
])
def test_implicit_lookup_keeps_the_hand_and_tools_before_the_requested_method(q):
    harness = Harness([_response(text="需要先核對這個節點。")], contexts={
        7: {"hand": {"hero_hand": "Kd4d", "hero_position": "HJ"}},
    })
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, q, tool_specs=[_tool()]))
    request, = harness.model_calls
    assert "tools" in request and "hero=HJ Kd4d" in request["input"]
    assert reply.startswith("需要先核對這個節點。") and "原片 · " in reply


@pytest.mark.integration
@pytest.mark.parametrize("q", [
    "那河牌跟注要幾成勝率才打平？",
    "那跟注的底池賠率是多少？",
    "那這裡怎麼算跟注打平勝率？",
    "我河牌只贏詐唬，勝率要多少才打平？",
    "這手換到現金桌，底池賠率是多少？",
])
def test_followup_price_uses_the_previous_hand_instead_of_a_generic_formula(q):
    harness = Harness([_response(text="先按實際底池和須補金額重算。")], contexts={
        7: {"hand": {"hero_hand": "7s7c", "hero_position": "BB"}},
    })
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, q, tool_specs=[_tool()]))
    request, = harness.model_calls
    assert "hero=BB 7s7c" in request["input"] and "tools" in request
    assert "原片 · " not in reply


@pytest.mark.integration
def test_mixed_answer_keeps_the_solver_response_before_the_demonstration():
    harness = Harness([
        _response(calls=[_call("query_gto", {})]),
        _response(text="這手過牌比下注多 0.92bb。"),
    ], contexts={7: {"hand": {"hero_position": "HJ", "hero_hand": "Kd4d"}}},
        tool_result="Check 4.77bb, Bet 3.85bb")
    question = "請查這手轉牌的 EV，也想學雙花時怎麼判斷哪些聽牌繼續下注。"
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question, tool_specs=[_tool()]))
    assert harness.executed and "1.26" not in harness.model_calls[0]["input"]
    assert "過牌加注全下" not in harness.model_calls[0]["input"]
    assert reply.index("0.92bb") < reply.index("1.26") < reply.index("原片 · ")
    assert "1.26" not in harness.accepted[0][2]


@pytest.mark.integration
@pytest.mark.parametrize("question", [
    "先查這把實際的混合尺寸，也想學怎麼用亂數分配動作。",
    "那手河牌對手下注半池，我只贏詐唬。幫我算跟注對不對，也教我換尺寸怎麼算。",
    "幫我用那手的碼量看一次，短碼變深時怎麼測改變的全下跟注勝率門檻？ICM 前提一樣。",
])
def test_mixed_and_solver_only_use_the_same_solver_prompt_and_evidence(question):
    from src.coach.evidence import FINAL_COACH_SYSTEM

    harness = Harness(
        [_response(text="這手還要對到按鈕位的同花組合。")],
        contexts={7: {"hand": {"hero_position": "BTN", "hero_hand": "AhJh"}}},
    )
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question, tool_specs=[_tool()]))
    request, = harness.model_calls
    assert request["instructions"] == FINAL_COACH_SYSTEM
    assert request["input"].endswith("hero=BTN AhJh")
    assert "原片 · " in reply
    assert "原片" not in harness.accepted[0][2]


@pytest.mark.parametrize("question,answer", [
    ("我還在打，一般如何量化保護價值？", "請先完成牌局。"),
    ("這手想查下注也想學怎麼量化保護。", "請先說說你的思路。\n[原片]"),
    ("這把要查解也要學怎麼量化保護。", "[原片]\n請先完成牌局。"),
    ("還沒作答，請先解釋保護下注的原理。", "請先作答。"),
])
def test_skipped_or_deferred_teaching_contains_no_inserted_example(question, answer):
    harness = Harness([_response(text=answer)])
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question))
    assert reply == answer.replace("[原片]", "").strip()


@pytest.mark.parametrize("extra", [True, False])
def test_a_coach_designed_exercise_is_separately_labeled_only_on_request(extra):
    harness = Harness()
    q = "如何量化保護的價值？" + ("再給一道練習題。" if extra else "")
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, q))
    assert ("7☘️7🔷3♠️" in reply) == extra
    assert ("教練另擬" in reply) == extra
    assert "7☘️7🔷3♠️" not in harness.accepted[0][2]


@pytest.mark.parametrize("question,context,answer", [
    ("賽後想問 Trainer 怎麼練兩個 EV 接近的選項", None, "我們先確認你在用哪個版本。"),
    ("我還在打，現在輪到我。Trainer 怎麼練兩個 EV 接近的選項", None, "請先完成牌局。\n[原片]"),
    ("昨天泡沫期 BB 防守", {"validation": {"user_warning": "手牌有誤"}}, "請先確認手牌。\n[原片]"),
    ("牌局還沒完，BB 泡沫期如何防守？", {"hand": {"game_format": "mtt"}}, "請先完成牌局。"),
    ("泡沫期 BB 防守", {"hand": {"game_format": "unknown"}}, "賽制未確認。\n[原片]"),
    ("昨天賽後想問泡沫期 BB 防守", {}, "請先作答。\n[原片]"),
])
def test_unusable_or_uncited_material_leaves_no_reference(question, context, answer):
    harness = Harness([_response(text=answer)], contexts={7: context})
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question))
    assert reply == answer.splitlines()[0]
    if reply == "請先完成牌局。":
        assert not harness.model_calls and not harness.executed
    elif context:
        assert "影片教材" not in harness.model_calls[0]["input"]


@pytest.mark.integration
def test_hand_review_provides_both_the_actual_spot_and_the_distinct_example():
    from src.coach.initial import narrate
    from src.poker_session import PokerSession
    from unittest.mock import AsyncMock

    reply = "這手面對 HJ。片中 CO 的防守率不能套到 HJ。"
    client = SimpleNamespace(responses=SimpleNamespace(
        create=AsyncMock(return_value=_response(text=reply + "\n[原片]\nFOLLOWUP: 換位置呢？")),
    ))
    session = PokerSession(client=client)
    context = {"hand": {"game_format": "mtt"}, "text": "手牌記錄 HJ 47bb"}
    result = asyncio.run(narrate(session, 7, "賽後復盤", context, "我認為應該多棄牌，想研究泡沫期 BB 防守。"))
    prompt = client.responses.create.await_args.kwargs["input"]
    assert "手牌記錄 HJ 47bb" in prompt and "48.6%" in prompt
    assert result.startswith(reply) and "手動定位" in result
    assert context["followup_questions"] == ["換位置呢？"]
    assert session.histories[7][-1] == ("model", reply)


@pytest.mark.parametrize("question,unverified,supported", [
    ("回看 cash 100bb K95r 大盲哪些卡順過牌加注？", "優先加注 QJs、JTs、87s、86s。", "QJs"),
    ("賽後研究 Trainer，想多練 EV 接近的題目。", "把 EV 差距固定為 0.05bb。", "Close decisions"),
])
def test_unsupported_example_or_threshold_falls_back_to_the_reviewed_material(question, unverified, supported):
    harness = Harness([_response(text=unverified + "\n[原片]")])
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question))
    assert unverified not in reply
    assert supported in reply and "原片 · " in reply
    assert len(harness.model_calls) == 1


def test_hypothetical_turn_application_uses_locked_example_not_the_equilibrium():
    question = "錦標賽 T32 我過牌跟注，轉牌 8 他下注。如果他很少用第二對打價值，我用頂對加注還有意義嗎？"
    harness = Harness([_response(text="這是對第二槍的假設。\n[原片]")])
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question))
    assert "5.9%" in harness.model_calls[0]["input"]
    assert "37:32" in reply


@pytest.mark.parametrize("flop,turn,question,expected", [
    (["X", "R2", "C"], ["X", "R6", "C"], "這手轉牌我怕只有更強的會跟，頂對加注有意義嗎？", "turn-xr"),
    (["X", "X"], ["X", "R6", "C"], "這手轉牌我怕只有更強的會跟，頂對加注有意義嗎？", None),
    (["X", "X"], ["R6", "F"], "這手轉牌我覺得能先打，該怎麼想尺寸？", "probe-high"),
    (["X", "X"], ["R6", "F"], "翻牌過過，轉牌 BB 可以先打嗎？", "probe-high"),
    (["X", "R2", "C"], ["X", "R6", "C"], "翻牌過過，轉牌 BB 可以先打嗎？", None),
    (["X", "X"], ["X", "R6", "C"], "BB 轉牌 check raise 範圍有哪些？", None),
    (["X", "R2", "C"], ["X", "AI24", "C"], "轉牌面對第二槍該怎麼想？", None),
    (["X", "R2", "C"], ["X", {"action": "R24", "allin": True}, "F"], "轉牌面對第二槍該怎麼想？", None),
    (["X", "X"], ["R6", "F"], "這手轉牌如何用 Trainer 練習？", "trainer"),
    (["X", "X"], ["R6", "F"], "這手轉牌算底池賠率要怎麼算？", "pot-odds"),
    (["X", "X"], ["R6", "F"], "為什麼？", None),
    (["X", "X"], ["R6", "F"], "這手轉牌還沒作答，我能先打嗎？", None),
])
def test_followup_uses_played_line_only_when_the_question_refers_to_it(flop, turn, question, expected):
    from src.coach.video import lesson_for_turn

    def actions(codes):
        return [dict(position=("BB", "BTN")[i % 2], **(code if isinstance(code, dict) else {"action": code}))
                for i, code in enumerate(codes)]

    hand = {
        "players_at_table": 8, "effective_bb": 30, "hero_position": "BB",
        "preflop_actions": "F-F-F-F-F-R2-F-C",
        "streets": [
            {"board": "9s7h3c", "actions": actions(flop)},
            {"card": "Tc", "actions": actions(turn)},
        ],
    }
    lesson = lesson_for_turn(question, {"original_hand": hand})
    assert (lesson or {}).get("key") == expected
    if expected == "probe-high":
        assert lesson["at_sec"] == 2022


@pytest.mark.parametrize("question,at", [
    ("973 兩邊過，轉牌是 T。我覺得這和 K 一樣，兩張都比 9 大，這樣會漏掉什麼？", 2022),
    ("現金桌 100bb，按鈕開池我守大盲，K95 三個花色，我拿 K5 兩對有什麼理由只跟？", 378),
    ("棄掉大牌被亮詐唬最容易失控。收桌後還可以做什麼準備？", 2758),
    ("錦標賽快進圈，兩個人打光，一個出局，獎金 EV 差額跑去哪了？", 1368),
])
def test_explanatory_questions_need_no_request_to_watch_a_video(question, at):
    from src.coach.video import lesson_for_turn

    assert (lesson_for_turn(question, None) or {}).get("at_sec") == at


def test_legitimate_pot_math_must_not_be_replaced_by_source_example_amounts():
    question = "複盤河牌，底池 20bb，他打 15bb，我跟注需要的底池賠率怎麼算？"
    answer = "跟注後是 50bb，所需勝率為 15 ÷ 50 = 30%。此處假設無抽水。"
    harness = Harness([_response(text=answer + "\n[原片]")])
    result = asyncio.run(run_evidence_chat(harness.deps, 7, question))
    assert result.startswith(answer) and "原片 · " in result


@pytest.mark.parametrize("hand", [
    {"streets": [None, {}]},
    {"streets": [{}, {}], "preflop_actions": ["F", "C"]},
    {"streets": [{}, {}], "effective_bb": "?"},
])
def test_incomplete_action_history_does_not_block_review_or_guess_a_lesson(hand):
    hand["hero_position"] = "BB"
    harness = Harness([_response(text="先核對行動順序。")], contexts={7: {"hand": hand}})
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, "這手轉牌面對第二槍可以怎麼看？"))
    assert reply == "先核對行動順序。"
    assert "影片教材" not in harness.model_calls[0]["input"]


@pytest.mark.parametrize("question,answer", [
    ("複盤 PKO，如果即領 40 美元賞金，要怎麼折成籌碼？", "把 $40 乘上當下每美元折合的大盲數。"),
    ("泡沫期輸家少了 960 美元期望獎金，贏家多了 570 美元，獎金 EV 差額呢？", "其他玩家合計增加 $390。"),
])
def test_grounding_allows_user_inputs_and_their_computed_difference(question, answer):
    harness = Harness([_response(text=answer + "\n[原片]")])
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question))
    assert reply.startswith(answer) and "原片 · " in reply


@pytest.mark.parametrize("question,at", [
    ("請問下注之後被加注全下的底池賠率要補多少才打平", 270),
    ("不懂翻牌三張同花，報表的母體該看哪裡", 515),
    ("想釐清泡沫期 BB 被 CO cover 的壓力", 1222),
])
def test_unpunctuated_study_request_can_use_reviewed_evidence(question, at):
    from src.coach.video import lesson_for_turn

    assert (lesson_for_turn(question, None) or {}).get("at_sec") == at


@pytest.mark.parametrize("question,answer", [
    ("我在研究盲戰 ICM，SB 18bb 對 BB 27bb，跟 SB 60bb 對 BB 18bb，哪邊風險高？",
     "大碼輸了分別剩 9bb、42bb。盲位換了，不能把差距全算到籌碼。"),
    ("決賽桌籌碼第二名，第三名 $3200，第五名 $1500，輸掉可能放掉幾級獎金？",
     "兩級差 $1,700，這是機會，不是保證。"),
    ("單色面按最高牌分組，10 筆下 70%、20 筆下 40%，能直接平均嗎？",
     "共下了 15 次，按樣本量加權是 15/30 = 50%。"),
])
def test_do_not_replace_a_calculation_with_the_videos_unrelated_amounts(question, answer):
    harness = Harness([_response(text=answer + "\n[原片]")])
    result = asyncio.run(run_evidence_chat(harness.deps, 1, question))
    assert result.startswith(answer) and "原片 · " in result


@pytest.mark.parametrize("board,turn,question,expected", [
    ("9s7s3s", "2s", "這手轉牌我能先打嗎？", None),
    ("9s7s3c", "Ts", "這手轉牌我能先打嗎？", None),
    ("8s6h2c", "Td", "翻牌過過，轉牌 T 高張，BB 可以先打嗎？", "probe-high"),
    ("AdQs7h", "4c", "翻牌過過，轉牌 BB 可以先打嗎？", "probe"),
    ("8s6h4c", "3c", "翻牌過過，轉牌 BB 可以先打嗎？", None),
    ("5s4h3c", "2c", "翻牌過過，轉牌 BB 可以先打嗎？", None),
    ("8s6h4c", "4s", "翻牌過過，轉牌 BB 可以先打嗎？", None),
])
def test_probe_example_checks_texture_before_transferring_to_other_ranks(board, turn, question, expected):
    from src.coach.video import lesson_for_turn

    hand = {
        "players_at_table": 8, "effective_bb": 30, "hero_position": "BB",
        "preflop_actions": "F-F-F-F-F-R2-F-C",
        "streets": [
            {"board": board, "actions": [{"position": p, "action": "X"} for p in ("BB", "BTN")]},
            {"card": turn, "actions": [{"position": "BB", "action": "R6"}, {"position": "BTN", "action": "F"}]},
        ],
    }
    lesson = lesson_for_turn(question, {"original_hand": hand})
    assert (lesson or {}).get("key") == expected


@pytest.mark.parametrize("turn,expected", [("5h", "probe"), ("8c", None)])
def test_earlier_opener_can_still_illustrate_a_low_probe_after_checkback(turn, expected):
    from src.coach.video import lesson_for_turn

    hand = {
        "players_at_table": 6, "hero_position": "BB", "preflop_actions": "R2-F-F-F-F-C",
        "streets": [
            {"board": "Td9h6c", "actions": [{"position": p, "action": "X"} for p in ("BB", "LJ")]},
            {"card": turn, "actions": [{"position": "BB", "action": "R6"}, {"position": "LJ", "action": "C"}]},
        ],
    }
    lesson = lesson_for_turn("翻牌過過，轉牌 BB 領打怎麼想？", {"hand": hand})
    assert (lesson or {}).get("key") == expected


@pytest.mark.parametrize("query,answer", [
    ("K♠9♥5♦，拿紅心 QJ 和梅花 QJ 做過牌加注，哪手卡順較合適？",
     "Q♥️J♥️ 有後門同花，Q☘️J☘️ 沒有。"),
    ("K♠9♥5♦，Q♥J♥ 和 Q♣J♣ 兩手卡順哪手比較適合過牌加注？",
     "兩手 QJ 都有卡順，優先考慮 Q♥️J♥️，轉牌紅心還能新增同花聽牌。"),
])
def test_keep_the_applied_suits_when_the_source_used_other_suits(query, answer):
    harness = Harness([_response(text=answer + "\n[原片]")])
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, "現金桌 " + query))
    assert reply.startswith(answer) and "08:14" in reply


def test_inline_invented_reference_is_neither_advertised_nor_saved():
    question = "想練 Trainer 的 Close decisions，要怎麼做？"
    harness = Harness([_response(text="選 Hands。\n[原片](https://example.invalid/forged)")])
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, question))
    assert reply == "選 Hands。"
    assert harness.accepted == [(7, question, reply)]


def test_calculated_card_class_cannot_authorize_an_unrelated_currency_amount():
    question = "複盤 PKO，我能領 40 美元賞金，要怎麼換成籌碼？"
    harness = Harness([_response(text="你領 $4。\n[原片]")])
    result = asyncio.run(run_evidence_chat(harness.deps, 1, question))
    assert "$4" not in result and "原片 · " in result


@pytest.mark.parametrize("q,formula", [
    ("想用相同的底池比例下注，到河牌剛好打光有效籌碼，怎麼抓尺寸？", "1+2"),
    ("一般如何算河牌我只贏詐唬時跟注需要多少勝率？", "2B"),
])
def test_a_formula_question_without_input_values_keeps_the_verified_equation(q, formula):
    harness = Harness()
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, q))
    assert formula in reply and "原片 · " in reply
    assert not harness.model_calls


def test_an_icm_formula_uses_the_learners_prizes_without_copying_the_demo_price():
    question = "ICM 棄牌後獎金 EV 是 100，跟贏變 120，跟輸剩 70，怎麼算跟注打平勝率？"
    answer = "相對棄牌贏 20、輸 30，無平手打平需 30 ÷ (20 + 30) = 60%。"
    harness = Harness([_response(text=answer + "\n[原片]")])
    result = asyncio.run(run_evidence_chat(harness.deps, 7, question))
    request, = harness.model_calls
    assert "L ÷ (L + G)" in request["input"] and "66.7%" not in request["input"]
    assert result.startswith(answer) and "原片 · " in result
    assert "66.7%" not in result


def test_mixed_answer_includes_a_requested_practice_variant_outside_history():
    harness = Harness([_response(text="原手應比較兩個下注尺寸。")])
    q = "先查這手的保護下注，再教我怎麼量化保護而且給一道練習。"
    reply = asyncio.run(run_evidence_chat(harness.deps, 7, q))
    assert "教練另擬" in reply
    assert "7☘️7🔷3♠️" in reply and "7☘️7🔷3♠️" not in harness.accepted[0][2]


@pytest.mark.parametrize("extra", [
    "0", "", "額外選項的 EV 有 9.73bb。", "先跟 73.22%。", "請見 https://example.invalid",
    "補充 Q♠️3♠️ 應該下注。", "教學" * 80, TimeoutError(),
    "0。", "109", "這手必須超池。", "先完成牌局。", "原片 · 假片 · 01:00",
    "手動算還有 179 組可以跟。", "示範平均收益多 ８．９１ 個大盲。",
    "試試另一個例子，請看 [原片]。", "估計可以賺九成底池。",
    "K4 的過牌比下注多 0.92bb。", "請查 [這裡](data:text/html,example)。",
    "這手建議跟注。", "此處求解器偏好全下。", "對手有十三張補牌。",
    "遇到加注一概棄牌，這是影片沒說過的做法。", "聽越大越適合只跟，沒有例外。", "1 加注",
])
def test_an_unhelpful_or_unverified_supplement_changes_neither_reply_nor_history(extra):
    async def choose(*args):
        if isinstance(extra, Exception):
            raise extra
        return extra

    original = "K4 的過牌比下注多 0.92bb。"
    harness = Harness([_response(text=original)], contexts={7: {"hand": {"hero_hand": "Kd4d"}}})
    q = "先查這手的過牌，再教我雙花時怎麼比較哪些聽牌要下注。"
    reply = asyncio.run(run_evidence_chat(replace(harness.deps, study_response=choose), 7, q))
    assert reply == original == harness.accepted[0][2]


@pytest.mark.integration
@pytest.mark.parametrize("mixed", [True, False])
def test_only_a_verified_omission_earns_a_reference_after_the_answer(mixed):
    original = "先看有位置時過牌能保留多少權益。"
    addition = "用各花色組合的下注 EV 減去自己的過牌 EV"
    harness = Harness([_response(text=original)], contexts={
        7: {"hand": {"hero_hand": "Kd4d", "hero_position": "HJ"}, "private": "private material"},
    })
    q = ("先查這手再" if mixed else "") + "教我兩門同花聽牌怎麼比較哪些要下注。"
    async def study(instructions, payload, usage):
        assert "private material" not in payload + instructions
        assert "history-7" not in payload + instructions
        assert original in payload and addition in instructions
        # Selecting a missing step needs no worked example, link, or solver prompt.
        assert "1.26" not in instructions + payload and "https://" not in instructions
        return "1"

    reply = asyncio.run(run_evidence_chat(replace(harness.deps, study_response=study), 7, q, tool_specs=[_tool()]))
    request, = harness.model_calls
    assert ("hero=HJ Kd4d" in request["input"]) == mixed
    assert ("tools" in request) == mixed
    assert ("history-7" in request["input"]) == mixed
    assert "1.26" not in request["input"]
    assert reply.startswith(original) and reply.index(addition) < reply.index("原片 · ")
    assert "若改成能跟全下" in reply
    assert "1.26" not in reply and "2097" not in harness.accepted[0][2]
    assert harness.accepted == [(7, q, original)]

@pytest.mark.parametrize("question,needed", [
    ("不談上一手，請查我的帳本，最近一週哪些失誤最貴？", "get_progress"),
    ("不談上一手，幫我看 H3515 的河牌", "lookup_hand"),
    ("不談上一手，請用 solver 查 BTN 二十個大盲的開池範圍。", "query_spot_solution"),
])
def test_resetting_the_hand_preserves_the_requested_source(question, needed):
    from src.coach.tools import coach_tool_specs

    harness = Harness([_response(text="done")], contexts={1: {"hand": {"hero_hand": "AhKh"}}})
    workflow = _mcp_workflow(harness, ["get_coaching_guide", "query_spot_solution"], {})
    asyncio.run(run_evidence_chat(workflow, 1, question, user_id=42, tool_specs=coach_tool_specs(True)))
    call, = harness.model_calls
    assert "history-1" not in call["input"] and "AhKh" not in call["input"]
    names = {tool["name"] for tool in call.get("tools", [])}
    assert needed in names and "query_gto" not in names

def test_manual_node_examples_are_only_sent_when_solver_is_available():
    import re

    def examples(tools):
        harness = Harness([_response(text="done")])
        asyncio.run(run_evidence_chat(_mcp_workflow(harness, tools, {}), 1, "想核對翻牌可用動作", user_id=42))
        text = harness.model_calls[0]["instructions"]
        return [json.loads(item) for item in re.findall(r'\{[^{}]*"effective_bb"[^{}]*\}', text)]

    assert not examples([])
    assert len(examples(["get_coaching_guide", "query_spot_solution"])) == 2


@pytest.mark.parametrize("question,prior,expected", [
    ("好，照剛才說的走下一步。", "我想走最接近的下注分支。", "advance_solver_node"),
    ("那分組結果呢？", "想要依最高張分組研究翻牌報表。", "query_aggregate_report"),
    ("那其他分母呢？", "我想拆跟注裡的各種聽牌比例。", "query_range_breakdown"),
    ("How about those two?", "Compare the EV of betting against checking.", "compare_action_ev"),
    ("Can I see the two side by side?", "", "compare_solver_spots"),
    ("再換新問題，請查按鈕的首入策略。", "我想看範圍圖和上週的帳本。", None),
])
def test_short_followups_can_reuse_the_last_solver_workflow_but_not_private_scopes(question, prior, expected):
    from src.coach.tools import coach_tool_specs

    harness = Harness([_response(text="done")])
    candidates = {"advance_solver_node", "query_aggregate_report", "query_range_breakdown",
                  "compare_action_ev", "compare_solver_spots", "query_range_chart"}
    tools = ["get_coaching_guide", "query_spot_solution", *sorted(candidates)]
    deps = replace(_mcp_workflow(harness, tools, {}), history_for_evidence=lambda _: prior + " 上週的帳本")
    asyncio.run(run_evidence_chat(deps, 1, question, user_id=42, tool_specs=coach_tool_specs(True)))
    offered = {t["name"] for t in harness.model_calls[0]["tools"]}
    assert offered & candidates == ({expected} if expected else set())
    assert "query_ledger_summary" not in offered
