import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.coach.runtime import run_evidence_chat
from src.coach.session_tools import workflow_deps
from src.poker_session import PokerSession

pytestmark = [pytest.mark.chat_contract, pytest.mark.integration]


def _client(*outputs):
    return SimpleNamespace(responses=SimpleNamespace(create=AsyncMock(side_effect=[
        o if isinstance(o, Exception) else SimpleNamespace(output_text=o, output=[], usage=SimpleNamespace(total_tokens=101)) for o in outputs
    ])))


def test_unknown_phrasing_can_use_the_same_title_as_a_guide_client():
    question = "單挑到轉牌池裡16bb，兩邊各剩42bb，對方都只跟的話兩街各打幾成池能剛好推完？"
    from src.strategy.videos import concept_catalog

    names = [name for row in concept_catalog() for name in row["concepts"]]
    client = _client(str(1 + names.index("反推幾何下注尺寸")), "兩街各下 75%，先 12bb，再 30bb。\n[原片]")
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
    "今天過得怎樣？",
    "轉牌問題請看 https://example.invalid 是怎麼打的？",
])
def test_live_or_non_study_questions_never_send_a_routing_request(q):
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
    from src.strategy.videos import concept_catalog

    q = "MTT 按鈕開大盲跟，862 翻牌雙方過牌，轉牌 Q 和 9 都很高，怎麼分開看？"
    names = [name for row in concept_catalog() for name in row["concepts"]]
    client = _client(str(names.index("高牌與順子連接性") + 1), "影片建議 87 一律下注。\n[原片]", replacement)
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


def test_standalone_selector_can_resolve_a_colloquial_learning_gap():
    from src.strategy.videos import concept_catalog

    names = [name for row in concept_catalog() for name in row["concepts"]]
    name = "跟注缺口與隱含賠率"
    draft = "轉牌落後時，算出跟注成本超過你能分到底池的部分。"
    extra = "若只有命中才贏，還要把差額除以命中率，才知道每次補到要多收多少。"
    client = _client(str(names.index(name) + 1), draft, extra)
    session = PokerSession(client=client)
    q = "轉牌這筆錢眼前補不回來，後面再拿一點能補平嗎？怎麼算？"
    reply = asyncio.run(run_evidence_chat(workflow_deps(session), 5, q))
    assert draft in reply and extra in reply and "原片 · " in reply
    assert name in client.responses.create.await_args_list[0].kwargs["instructions"]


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
