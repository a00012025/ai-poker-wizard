"""Coaching session integration with offline provider responses."""

import asyncio
import json
from contextlib import nullcontext
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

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
    assert "R5" in prompt and "56.5%" in prompt and '"range":' not in prompt
    output = requests[1]["input"][-1]
    assert output["call_id"] == "second"
    assert "offrange" in output["output"]


@pytest.mark.integration
@pytest.mark.chat_contract
@pytest.mark.parametrize("chat_id,pool_uid,personal_only,ask,allowed", [
    (42, 42, False, True, True),
    (42, 42, False, False, False),  # The hand alone does not request personal records.
    (43, 42, False, True, False),  # A different chat must not receive this user's ledger.
    (42, 43, False, True, False),  # Wrong member scope.
    (42, None, False, True, False),  # No member scope.
    (42, 42, True, True, False),  # Saved-hand lookup only.
])
def test_initial_review_shares_requested_ledger_only_with_its_owner(
    offline_session, chat_id, pool_uid, personal_only, ask, allowed,
):
    conn = SimpleNamespace(
        fetchrow=AsyncMock(return_value={"n": 37, "total_bb": 1.5, "per100": 4.054}),
        fetch=AsyncMock(return_value=[]), fetchval=AsyncMock(return_value=2),
    )
    pool = SimpleNamespace(uid=pool_uid, acquire=Mock(return_value=nullcontext(conn)))
    offline_session.db = SimpleNamespace(pool=pool, personal_only=personal_only)
    offline_session.coach_mcp = SimpleNamespace(
        coach_tools=AsyncMock(return_value=[{"name": "get_coaching_guide"}, {"name": "query_spot_solution"}]),
        call_tool=AsyncMock(),
    )
    question = "請分析這手大盲防守。"
    if ask:
        question += "再查我的帳本，最近 7 天大盲的 EV 損失和樣本數。"
    # An unsolicited call must not get past the same gate as the advertised tools.
    call = SimpleNamespace(type="function_call", name="query_ledger_summary", call_id="stats",
                           arguments='{"days":7,"hero_cat":"BB"}')
    offline_session._openai_response = AsyncMock(side_effect=[
        SimpleNamespace(id="hand", output=[call]), SimpleNamespace(output_text="復盤完成。"),
    ])
    asyncio.run(offline_session.coach_parsed_hand(
        chat_id, _h3835_multi_decision_context(), hand_description="SB 2bb BB 9c3c call",
        user_text=question, source_instruction="", user_id=42,
    ))
    first, followup = offline_session._openai_response.await_args_list
    offered = {tool["name"] for tool in first.kwargs["tools"]}
    assert "query_spot_solution" in offered and "flop#2" in first.kwargs["input"]
    assert ("query_ledger_summary" in offered) is allowed
    result = followup.kwargs["input"][0]["output"]
    if allowed:
        assert "n=37" in result and "4.05" in result and "最近 7 天" in result
    else:
        pool.acquire.assert_not_called()
        assert json.loads(result)["status"] == "unavailable"
    offline_session.coach_mcp.call_tool.assert_not_awaited()


@pytest.mark.integration
@pytest.mark.chat_contract
def test_initial_coach_only_expands_requested_street_and_keeps_solver_evidence(offline_session):
    context = json.loads((FIXTURES_DIR / "coach_facts/ctx.json").read_text())
    name = "query_spot_solution"
    evidence = {
        "status": "ok", "summary": "Check 54%", "hand_strategy": "Ks8h Check 81%",
        "range": "Check KK+, AQs", "depth_approximation": "22bb -> 20bb",
        "actions": [{"code": "X", "frequency": 0.54}],
        "action_ranges": {"X": [{"hand": "KK", "frequency": 0.71, "combos": 4.26}]},
    }
    offline_session.coach_mcp = SimpleNamespace(
        coach_tools=AsyncMock(return_value=[{"name": name}]),
        call_tool=AsyncMock(return_value=json.dumps(evidence)),
    )
    call = SimpleNamespace(type="function_call", name=name, call_id="other",
                           arguments='{"hand":"Ks8h","spot":{"board":"4cAh2s"}}')
    offline_session._openai_response = AsyncMock(side_effect=[
        SimpleNamespace(id="first", output=[call]), SimpleNamespace(output_text="解讀"),
    ])
    asyncio.run(initial.narrate(
        offline_session, 1, "復盤", context, "翻前已跟注，請只列翻牌的範圍，並查 Ks8h。", user_id=42,
    ))
    first, followup = offline_session._openai_response.await_args_list
    nodes = {line.split()[0]: json.loads(line.split(" ", 2)[2])
             for line in first.kwargs["input"].splitlines() if "#" in line.split(" ", 1)[0]}
    assert nodes["flop#1"]["range"] and nodes["preflop#1"]["hand_strategy"]
    assert "range" not in nodes["preflop#1"]
    assert offline_session.coach_mcp.call_tool.await_args.args[-1]["include_ranges"]
    facts = followup.kwargs["input"][0]["output"]
    for field in ("summary", "hand_strategy", "range", "depth_approximation"):
        assert evidence[field] in facts
    assert "0.54" in facts and "action_ranges" not in facts


@pytest.mark.parametrize("question,lookup,expanded", [
    ("請列河牌的跟注範圍。", {"street": "flop"}, False),
    ("請列河牌的跟注範圍。", {"spot": {"board": "4cAh2sQdJd"}}, True),
    ("請列河牌的跟注範圍。", {"spot": {"board": "4cAh2sQd"}}, False),
    ("Show the pre-flop range", {"spot": {"effective_bb": 25}}, True),
    ("Show the pre-flop range", {"street": "flop"}, False),
    ("Return the full range", {"street": "river"}, True),
    ("Show my postflop ranges", {"street": "turn"}, True),
    ("Show flop, turn and river ranges", {"street": "flop"}, True),
    ("請先分析整手，額外列出河牌的範圍", {"street": "flop"}, False),
    ("只看翻前範圍，另外想學轉牌下注原理。", {"street": "turn"}, False),
    ("列出翻牌、轉牌的下注範圍", {"street": "flop"}, True),
    ("翻牌過牌後如何？另外，請列每一街的範圍", {"street": "river"}, True),
    ("只列翻牌前的頻率，不要範圍。", {"street": "preflop"}, False),
    ("請列河牌的範圍", {"street": ["river"]}, False),  # Leave malformed input for tool validation.
])
def test_combo_lookup_expands_the_range_for_the_requested_street(question, lookup, expanded):
    from src.coach.runtime import hand_tool_args

    name = "query_hand_decision" if "street" in lookup else "query_spot_solution"
    args = hand_tool_args(name, {"hand": "Ks8h", **lookup}, {}, question)
    assert args.get("include_ranges", False) is expanded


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
    full = coach_context.decision_evidence(context, question="列出完整範圍")
    for single, expanded in zip(nodes, full, strict=True):
        exact = json.loads(single.split(" ", 2)[2])
        whole = json.loads(expanded.split(" ", 2)[2])
        assert whole.pop("range")
        assert exact == whole and exact["hand_strategy"]


@pytest.mark.integration
@pytest.mark.chat_contract
@pytest.mark.parametrize("range_only", [True, False])
def test_coach_keeps_threshold_boundary_from_one_played_street(offline_session, range_only):
    context = json.loads((FIXTURES_DIR / "coach_facts/ctx.json").read_text())
    if range_only:
        context.update(no_hero_hand=True, text="compressed Q9o~", text_compact="近似籌碼")
    question = "翻牌我已下注，翻前開池範圍中哪些牌頻率在 95% 以上但不到 100%？"
    offline_session._openai_response = AsyncMock(return_value=SimpleNamespace(output_text="解讀"))
    asyncio.run(initial.narrate(offline_session, 1, "復盤", context, question))
    prompt = offline_session._openai_response.await_args.kwargs["input"]
    preflop, *others = [json.loads(row.split(" ", 2)[2]) for row in prompt.splitlines()
                         if row.startswith(("preflop#1 ", "flop#1 "))]
    raises = preflop["action_ranges"]["R2.3"]
    assert {name for name, frequency in raises.items() if .95 <= frequency < 1} == {"Q9o", "T6s"}
    assert raises["T6s"] == .95 and raises["Q9o"] == .98
    assert "range" not in preflop
    if range_only:
        assert not others and "hand_strategy" not in preflop
        assert "近似籌碼" in prompt and "KdJh" not in prompt and "compressed" not in prompt
    else:
        flop, = others
        assert preflop["hand_strategy"] and "range" not in flop and "action_ranges" not in flop


@pytest.mark.integration
@pytest.mark.chat_contract
@pytest.mark.parametrize("question,counts", [
    ("請列出翻前開池頻率至少95%的所有牌", False),
    ("翻前開池範圍內，頻率95%以上的有哪些？", False),
    ("翻前哪些手牌可以開池，頻率和組合數分別是多少？", True),
])
def test_opening_range_keeps_requested_precision_without_expanding_the_flop(question, counts):
    archive = json.loads((FIXTURES_DIR / "coach_facts/ctx.json").read_text())
    preflop, flop = [json.loads(row.split(" ", 2)[2])
                     for row in coach_context.decision_evidence(archive, question=question)]
    raises = preflop["action_ranges"]["R2.3"]
    assert raises["Q9o"] == ([.98, 11.76] if counts else .98)
    assert raises["T6s"] == ([.95, 3.8] if counts else .95)
    assert "range" not in preflop and "range" not in flop and "action_ranges" not in flop


@pytest.mark.integration
@pytest.mark.chat_contract
def test_played_range_keeps_weighted_combos_only_for_the_street_that_asks():
    archive = json.loads((FIXTURES_DIR / "coach_facts/ctx.json").read_text())
    question = "翻前開池頻率至少 95% 的牌有哪些？翻牌每手牌的過牌頻率和組合數各是多少？"
    preflop, flop = [json.loads(row.split(" ", 2)[2])
                     for row in coach_context.decision_evidence(archive, question=question)]
    assert flop["action_ranges"]["X"]["KK"] == pytest.approx([.129666671157, .389000013471])
    assert flop["action_ranges"]["R1.2"]["22"] == pytest.approx([.74133336544, 1.08086404681])
    assert preflop["action_ranges"]["R2.3"]["T6s"] == .95


@pytest.mark.integration
@pytest.mark.chat_contract
@pytest.mark.parametrize("initial_turn", [True, False])
def test_mcp_class_frequencies_reach_the_coach_once_per_lookup(offline_session, initial_turn):
    from src.post_session.live_gtow import LiveGTOW
    from src.post_session.worker_nodes import NodeTools, TOOLS

    archive = json.loads((FIXTURES_DIR / "coach_facts/ctx.json").read_text())
    name = "query_spot_solution"
    fetch = Mock(return_value=archive["solutions"][0])
    tools = NodeTools(LiveGTOW(fetch=fetch), lambda: "42")

    async def query(_user_id, tool, args):
        return json.dumps(TOOLS[tool](tools, **args))

    offline_session.coach_mcp = SimpleNamespace(
        coach_tools=AsyncMock(return_value=[{"name": name}]), call_tool=AsyncMock(side_effect=query),
    )
    call = SimpleNamespace(type="function_call", name=name, call_id="other",
                           arguments='{"hand":"KdJh","spot":{"effective_bb":40,"first_in_position":"CO"}}')
    offline_session._openai_response = AsyncMock(side_effect=[
        SimpleNamespace(id="first", output=[call]), SimpleNamespace(output_text="解讀"),
    ])
    question = "列出 CO 40bb 翻前開池的逐牌頻率，另看 KdJh。"
    if initial_turn:
        asyncio.run(initial.narrate(offline_session, 1, "復盤", {}, question, user_id=42))
    else:
        asyncio.run(offline_session._chat(1, question, user_id=42))
    offline_session.coach_mcp.call_tool.assert_awaited_once()
    fetch.assert_called_once()
    output = offline_session._openai_response.await_args.kwargs["input"][0]["output"]
    facts = output if initial_turn else json.loads(output)["facts"]
    assert json.loads(facts.splitlines()[-1])["action_ranges"]["R2.3"]["Q9o"] == .98
    assert "策略分佈" not in facts and "KJo" in facts


@pytest.mark.integration
def test_one_archived_mcp_decision_only_loads_the_other_combos_on_request():
    from src.coach.evidence import bounded_context
    from src.coach.runtime import mcp_evidence
    from src.hands.validator import Report
    from src.post_session.hand_analysis import HandAnalysisService
    from src.post_session.worker_nodes import NodeTools

    context = json.loads((FIXTURES_DIR / "coach_facts/ctx.json").read_text())
    service = HandAnalysisService(
        session_runner=lambda owner, operation: operation(),
        validator=lambda _: Report(ok=True), structured_analyzer=lambda _: context,
    )
    tools = NodeTools(None, lambda: "42", hands=service)
    hand = context["hand"]
    single = tools.query_hand_decision(hand, "flop", hand=hand["hero_hand"])
    assert single["status"] == "ok" and "range" not in single and single["hand_strategy"]
    expanded = tools.query_hand_decision(hand, "flop", hand=hand["hero_hand"], include_ranges=True)
    facts, status = mcp_evidence("query_hand_decision", json.dumps(expanded), "翻牌每手牌的過牌頻率和組合數各是多少？")
    assert status == "ok"
    received = json.loads(bounded_context(facts).splitlines()[-1])
    assert received["action_ranges"]["R1.2"]["22"] == pytest.approx([.74133336544, 1.08086404681])
    all_hands = tools.query_hand_decision(hand, "flop")
    assert expanded.pop("range") == all_hands["range"]
    actions = expanded.pop("action_ranges")
    assert actions == all_hands["action_ranges"]
    pair = next(entry for entry in actions["R1.2"] if entry["hand"] == "22")
    assert pair["frequency"] == pytest.approx(.74133336544)
    assert pair["combos"] == pytest.approx(1.08086404681)
    assert single == expanded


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
