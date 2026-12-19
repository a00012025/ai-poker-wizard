import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

pytestmark = [pytest.mark.chat_contract, pytest.mark.integration]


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

    assert asyncio.run(session.send_message(42, "你好", force_followup=True)) == "hello"
    session.db.log_token_usage.assert_awaited_once()
    logged = session.db.log_token_usage.await_args.kwargs
    assert (logged["api_calls"], logged["prompt_tokens"], logged["cached_tokens"]) == (
        2,
        20,
        8,
    )


def test_telegram_webhook_never_starts_background_pollers():
    from src.telegram_bot.bot import PokerWizardBot

    app = PokerWizardBot(token="1:test", session_manager=SimpleNamespace()).setup_handlers()
    assert app.updater is None


def test_command_setup_surfaces_failure():
    from src.main import register_commands

    def unavailable(method, **kwargs):
        raise TimeoutError()

    with pytest.raises(TimeoutError):
        register_commands(unavailable, 42)
