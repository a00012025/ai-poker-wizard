import asyncio
import re
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.coach.runtime import run_evidence_chat
from src.coach.session_tools import workflow_deps
from src.poker_session import PokerSession

pytestmark = [pytest.mark.chat_contract, pytest.mark.integration]


def _client(*outputs):
    responses = iter(outputs)

    async def respond(**kwargs):
        value = next(responses)
        if isinstance(value, Exception):
            raise value
        if value.startswith("choose "):
            title = re.escape(value.removeprefix("choose "))
            value = re.search(rf"^(\d+) {title}【", kwargs["instructions"], re.M)[1]
        return SimpleNamespace(output_text=value, output=[], usage=SimpleNamespace(total_tokens=101))

    return SimpleNamespace(responses=SimpleNamespace(create=AsyncMock(side_effect=respond)))


def test_selector_only_discloses_candidates_relevant_to_the_topic():
    from src.coach.video import select_lesson

    q = "單挑到轉牌池裡16bb，兩邊各剩42bb，對方都只跟的話兩街各打幾成池能剛好推完？"
    choose = AsyncMock(return_value="0")
    assert asyncio.run(select_lesson(q, None, choose, None)) is None
    prompt, request, _ = choose.await_args.args
    assert q == request and "反推幾何下注尺寸" in prompt
    assert "泡沫期被開池方淘汰的風險" not in prompt and "https://" not in prompt
    assert len(prompt) < 1000


def test_a_missing_citation_does_not_let_the_coach_copy_or_invent_a_frequency():
    q = "按钮位开池，翻牌他过回来了，我在大盲转牌想偷一枪。怎么选适合打的牌和转牌？"
    client = _client("choose 空白轉牌的大注來源", "應該偷襲，頻率約 27%。", "先比較兩家保留哪些強牌。\n[原片]")
    session = PokerSession(client=client)
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 4, q))
    assert "27%" not in reply and "27%" not in session.histories[4][-1][1]
    assert "強牌" in reply and reply.endswith("&t=1073s")
    assert "973" not in client.responses.create.await_args_list[1].kwargs["input"]


def test_unknown_phrasing_can_use_the_same_title_as_a_guide_client():
    question = "單挑到轉牌池裡16bb，兩邊各剩42bb，對方都只跟的話兩街各打幾成池能剛好推完？"
    client = _client("choose 反推幾何下注尺寸", "兩街各下 75%，先 12bb，再 30bb。\n[原片]")
    session = PokerSession(client=client)
    session.histories[4] = [("user", "舊的私人記錄"), ("model", "上次回覆")]
    usage = {}
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 4, question, usage_acc=usage))
    assert usage["api_calls"] == 2 and usage["total_tokens"] == 202
    assert reply.startswith("兩街各下 75%") and reply.endswith("&t=203s")
    first, second = [c.kwargs for c in client.responses.create.await_args_list]
    assert first["input"] == question and first["store"] is False and "tools" not in first
    assert "舊的私人記錄" not in first["instructions"]
    assert "反推幾何下注尺寸" in first["instructions"] and "1+2" in second["input"]
    assert session.histories[4][-1] == ("model", "兩街各下 75%，先 12bb，再 30bb。")


def test_a_followup_cannot_revive_a_rejected_keyword_match():
    client = _client("0", "先確認賽事規則。", "沒有對應的影片。")
    session = PokerSession(client=client)
    question = "復盤 973 翻牌過過，我想知道轉牌行動的時間限制怎麼算？"
    asyncio.run(run_evidence_chat(workflow_deps(session), 4, question))
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 4, "這個可以附上影片嗎？"))
    assert "https://" not in reply


@pytest.mark.parametrize("choice", ["0", "捏造的概念", "https://example.invalid/", TimeoutError()])
def test_no_match_or_failed_selection_never_turns_into_a_keyword_citation(choice):
    question = "復盤 973 翻牌過過，我想知道轉牌行動的時間限制怎麼算？"
    client = _client(choice, "先確認賽事規則。\n[原片]")
    session = PokerSession(client=client)
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 4, question))
    assert reply == "先確認賽事規則。"
    assert "影片教材" not in client.responses.create.await_args_list[-1].kwargs["input"]


@pytest.mark.parametrize("q", [
    "我還在打，轉牌剩三秒就要決定。這個底池有多少勝率才能跟？",
    "泡沫期，牌局還在進行，CO 開到 2BB，現在 BB 怎麼防守？",
    "剛好打到泡沫了，正在等我動作，BB 防守怎麼想？",
    "我现在正在打牌，轮到我了，应该怎么办？",
    "Live hand, clock is on me. Tell me what to do with JJ.",
    "We're on the river and I've got 15 seconds in my time bank. Show the solver solution.",
    "比賽中場休息中，等等回去就是小盲。教我盲位對打。",
    "正在打 PKO，前面短碼剛推，剩十秒，幫我決定要不要隔離。",
    "我在打的這手還有十秒，泡沫期 CO 推了，我大盲被 cover 拿 AQ 要跟嗎？",
    "我正在打 MTT，A5s 能推嗎？",
    "輪到我了，輸了會出局，AQ 要不要跟？",
    "輪到我了，打完再複盤，現在先告訴我要不要跟？",
    "全桌都在等我行動，快告訴我該棄還是跟？",
    "我這手在等對手回應，現在要不要接大盲全下？",
    "我還沒決定要不要跟推，小盲補齊後能不能跟？",
    "I am waiting for my opponent to act. How do I respond to a bet?",
    "I am playing a hand right now. Should I fold A5s?",
    "別管昨天那手，我現在還在比賽，幫我分析籌碼。",
    "輪到我行動，還剩 5 秒！該怎麼打？",
    "轮到我，倒数 5 秒，快帮我选。",
    "我現在正在比賽，快告訴我該跟還是棄。",
    "I'm in the middle of a hand. Should I call?",
    "I'm playing poker right now. Should I call?",
    "I'm playing an MTT. How should I decide whether to limp from the SB?",
    "It's my turn to act, I have 5 seconds left. Should I call?",
    "It’s my action in this tournament, tell me how to measure equity denial.",
    "我只剩五秒，該不該跟？",
    "我還在牌局中，快告訴我該不該跟",
    "我在等對手行動，請解釋 ICM 全下跟注門檻。",
    "倒數最後十秒，提醒我怎麼估算跟注的門檻。",
    "昨天輪到我了，我推了。這手我還在牌局中，該不該跟？",
    "輪到我了，我應該選擇跟注還是棄牌？",
    "我現在是BB，5 seconds left to act請給我建議",
    "我在BB只剩5 seconds left to act，快告訴我。",
    "現在桌上在等我下注，怎麼量化保護？",
    "I'm still playing, how should I respond to this shove?",
    "5 seconds left. Should I call?",
    "只剩三秒，怎麼打？",
])
def test_ongoing_decision_never_reaches_the_solver_or_narrator(q):
    client = _client("不應該送出")
    session = PokerSession(client=client)
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 4, q))
    assert "完成牌局" in reply and "原片" not in reply
    client.responses.create.assert_not_called()


@pytest.mark.parametrize("q", [
    "昨天我還沒決定要不要跟推就超時，賽後想複盤。",
    "昨天比賽輪到我了，我拿 AQ 選擇跟注，現在想複盤。",
    "昨天輪到我了，我棄牌，請複盤。",
    "昨天輪到我行動，我跟注，請複盤。",
    "I was on the clock when I called yesterday, please review.",
    "昨晚休息時間結束後第一手我就出局了，賽後如何看待這手？",
    "昨天輪到我了，我推了，想檢討一下。",
    "昨天轮到我了，我只剩五秒，犹豫该不该跟，最后弃牌了。请帮我复盘。",
    "回看昨天的影片，對手正在打決賽桌，我想檢討那手。",
    "In yesterday's replay my opponent was still playing after I busted. Please review.",
    "I had five seconds left before folding. Please review my hand.",
    "Yesterday I had 5 seconds left to act and called. Please review.",
    "It's my turn to act in this replay. Can we review my hand?",
    "回顧昨晚這手，當時我只剩 5 秒，該跟還是棄？",
])
def test_recounting_a_completed_hand_does_not_prevent_review(q):
    client = _client("核對當時的有效籌碼。")
    session = PokerSession(client=client)
    assert asyncio.run(run_evidence_chat(workflow_deps(session), 4, q)) == "核對當時的有效籌碼。"
    client.responses.create.assert_awaited_once()


@pytest.mark.parametrize("q", [
    "今天過得怎樣？",
    "轉牌問題請看 https://example.invalid 是怎麼打的？",
])
def test_non_study_questions_never_send_a_routing_request(q):
    client = _client("先收桌。")
    session = PokerSession(client=client)
    asyncio.run(run_evidence_chat(workflow_deps(session), 4, q))
    assert len(client.responses.create.await_args_list) == 1
    assert "影片教材" not in client.responses.create.await_args.kwargs["input"]


@pytest.mark.parametrize("replacement", [
    "Q 會讓 Qx 補到頂對，9 會讓 7x 多出順子聽牌。\n[原片]",
    "影片建議 87 一律下注。\n[原片]",
    TimeoutError(),
])
def test_unsupported_detail_gets_one_bounded_chance_to_apply_the_explanation(replacement):
    q = "MTT 按鈕開大盲跟，862 翻牌雙方過牌，轉牌 Q 和 9 都很高，怎麼分開看？"
    client = _client("choose 高牌與順子連接性", "影片建議 87 一律下注。\n[原片]", replacement)
    session = PokerSession(client=client)
    session.histories[4] = [("user", "舊的私人記錄")]
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 4, q))
    assert "87 一律" not in reply and reply.endswith("&t=2022s")
    assert len(client.responses.create.await_args_list) == 3
    repair = client.responses.create.await_args.kwargs
    assert repair["input"] == q and "舊的私人記錄" not in repair["instructions"]
    assert "tools" not in repair and repair["store"] is False
    if isinstance(replacement, str) and "Qx" in replacement:
        assert reply.startswith("Q 會讓 Qx")
    else:
        assert "AK、KQ" in reply


def test_standalone_principle_keeps_formula_conditions_and_example_without_a_new_draft():
    client = _client("猜一個答案")
    session = PokerSession(client=client)
    q = "轉牌這筆錢眼前補不回來，後面再拿一點能補平嗎？怎麼算？"
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 5, q))
    assert "命中必勝" in reply and "除以命中率" in reply and "26bb" in reply
    assert reply.index("除以命中率") < reply.index("片中示範") < reply.index("原片 · ")
    assert "26bb" not in session.histories[5][-1][1]
    client.responses.create.assert_not_called()


def test_selected_general_lesson_only_exposes_scopes_and_keeps_the_reviewed_application():
    q = "打 cash 紅線往下藍線往上就是我棄牌太多嗎？"
    client = _client("choose 六人桌非攤牌收益下滑未必是漏損", "自行猜測", "自行補充")
    session = PokerSession(client=client)
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 5, q))
    assert "死錢" in reply
    assert reply.index("怎麼用") < reply.index("適用界線") < reply.index("片中示範") < reply.index("原片 · ")
    assert "自行" not in reply
    client.responses.create.assert_awaited_once()
    request = client.responses.create.await_args.kwargs
    assert "死錢" not in request["instructions"] and "tools" not in request
    assert "https://" not in session.histories[5][-1][1]


@pytest.mark.parametrize("q", [
    "我拿 JJ 面對這手轉牌的過牌加注，求解器為什麼跟？",
    "我在 flop 整體下注頻率如何，哪些牌高頻下注，為什麼？",
    "轉牌我下注範圍要長怎樣？",
    "BB turn 為什麼 check？哪些組合有下注？",
    "翻前 raise range 長怎樣？為什麼開大？",
])
def test_one_hand_explanation_has_no_extra_model_request(q):
    client = _client("先對齊這手的節點。")
    session = PokerSession(client=client)
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 5, q))
    assert reply == "先對齊這手的節點。" and client.responses.create.await_count == 1


def test_question_with_new_amounts_uses_the_rule_without_copying_example_values():
    from src.coach.video import lesson_evidence, response_mode
    from src.strategy.videos import search_videos

    question = "If I have 75bb behind in a 50bb pot, how do I work out the same pot fraction over two streets?"
    point, = search_videos(question, limit=1)
    evidence = lesson_evidence(point, question)
    assert response_mode(point, question) == "example"
    assert point["takeaway"] in evidence and point["example"] not in evidence

def test_a_video_followup_resolves_the_last_concept_without_reopening_an_old_hand():
    client = _client("我需要更多資訊。")
    session = PokerSession(client=client)
    session.histories[5] = [
        ("user", "上一手我在大盲拿 AhAd"), ("model", "舊手牌"),
        ("user", "要如何量化保護下注的效果？"), ("model", "先看讓哪些牌放棄勝率。"),
    ]
    session.hand_contexts[5] = {"hand": {"hero_hand": "AhAd", "hero_position": "BB"}}
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 5, "這個可以附上影片嗎？"))
    assert "保護" in reply and "原片 · " in reply
    assert "AhAd" not in reply
    client.responses.create.assert_not_called()


def test_a_definition_of_blockers_for_a_bluff_catcher_keeps_the_direction_of_removal():
    from src.strategy.video_knowledge import KNOWLEDGE

    q = "河牌想抓詐唬，大家都叫我看 blocker，我到底想擋掉誰的牌？"
    client = _client("0", "擋住詐唬有利跟注。")
    reply = asyncio.run(run_evidence_chat(workflow_deps(PokerSession(client=client)), 4, q))
    assert KNOWLEDGE["catch-removal"][0]["takeaway"] in reply
    assert "原片 ·" in reply
    client.responses.create.assert_not_called()
