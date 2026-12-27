import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

pytestmark = [pytest.mark.chat_contract, pytest.mark.integration]


@pytest.mark.parametrize("question,needs_solver", [
    ("不談上一手，20bb BTN 開池範圍？", True),
    ("不談上一手，按鈕 20bb 的開池範圍圖", True),
    ("不談上一手，底池 20bb，需補 10bb，需要幾成勝率？", False),
    ("不談上一手，$2000 的底池，補 $1000 跟注，勝率幾成打平？", False),
    ("不談上一手，只要最低防守頻率公式。", False),
    ("不談上一手，20bb BTN 哪些牌可以全下？", True),
    ("上一手先放一邊，幫我重看 BB 跟注範圍。", True),
    ("不談上一手，昨天八人桌 BTN 拿 AsQs，20bb，前面全棄，我推了，請幫我分析這手。", True),
    ("不談上一手，我在 BTN 拿 AsQs，20bb，棄到我，該推嗎？", True),
    ("不談上一手，底池有 30bb，補 10bb 跟注，要幾成勝率才打平？", False),
])
def test_switching_topics_resets_the_hand_without_losing_solver_access(monkeypatch, question, needs_solver):
    from src.coach import mcp
    from src.poker_session import PokerSession

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    create = AsyncMock(return_value=SimpleNamespace(output=[], output_text="done"))
    session = PokerSession(client=SimpleNamespace(responses=SimpleNamespace(create=create)), coach_mcp=mcp)
    session.hand_contexts[42] = {"hand": {"hero_position": "CO", "hero_hand": "JhJd"}}
    session.histories[42] = [("user", "上一手的私人記錄")]
    asyncio.run(session.send_message(42, question, user_id=42))
    request = create.await_args.kwargs
    names = {tool["name"] for tool in request.get("tools", [])}
    assert ("query_spot_solution" in names) is needs_solver
    assert "query_gto" not in names
    assert "JhJd" not in request["input"] and "上一手的私人記錄" not in request["input"]


def test_followup_usage_includes_cached_tokens_across_model_calls():
    from src.poker_session import PokerSession

    session = object.__new__(PokerSession)
    session.db = SimpleNamespace(log_token_usage=AsyncMock())
    session._logger = logging.getLogger(__name__)
    session.hand_contexts, session.histories = {42: {}}, {}
    session.coach_narrator_model = "coach"
    session.coach_max_tool_calls = session.coach_max_evidence_rounds = 1
    usage = SimpleNamespace(
        input_tokens=10, input_tokens_details=SimpleNamespace(cached_tokens=4)
    )
    call = SimpleNamespace(type="function_call", name="evaluate_hand", call_id="one",
                           arguments='{"hand":"AsJs","board":"Jd4dTh"}')
    create = AsyncMock(
        side_effect=[
            SimpleNamespace(output=[call], output_text="", id="r", usage=usage),
            SimpleNamespace(output=[], output_text="hello", id="s", usage=usage),
        ]
    )
    session._openai_coach_client = SimpleNamespace(
        responses=SimpleNamespace(create=create)
    )

    answer = asyncio.run(session.send_message(42, "AsJs 在 Jd4dTh 上是什麼牌型？", force_followup=True))
    assert answer == "hello"
    session.db.log_token_usage.assert_awaited_once()
    logged = session.db.log_token_usage.await_args.kwargs
    assert (logged["api_calls"], logged["prompt_tokens"], logged["cached_tokens"]) == (
        2,
        20,
        8,
    )


def test_callback_edit_only_changes_tapped_button_label():
    from src.telegram_bot.bot import PokerWizardBot
    from src.telegram_bot.transport import Telegram, parse_update

    tg = AsyncMock()
    sibling = {"text": "Copy", "copy_text": {"text": "spot"}}
    buttons = [[{"text": "Queue", "callback_data": "q:7"}, sibling]]
    query = parse_update(Telegram(tg), {
        "update_id": 1,
        "callback_query": {
            "id": "test", "from": {"id": 7}, "data": "q:7",
            "message": {
                "message_id": 9, "chat": {"id": 7, "type": "private"},
                "reply_markup": {"inline_keyboard": buttons},
            },
        },
    }).callback_query

    markup = PokerWizardBot._mark_button_done(query.message.reply_markup, query.data)
    asyncio.run(query.edit_message_reply_markup(reply_markup=markup))
    tg.assert_awaited_once_with("editMessageReplyMarkup", {
        "chat_id": 7, "message_id": 9,
        "reply_markup": {"inline_keyboard": [[{"text": "✅ 已排入", "callback_data": "q:7"}, sibling]]},
    })
    assert buttons[0][0]["text"] == "Queue"


def test_command_setup_surfaces_failure():
    from src.main import register_commands

    def unavailable(method, **kwargs):
        raise TimeoutError()

    with pytest.raises(TimeoutError):
        register_commands(unavailable, 42)
