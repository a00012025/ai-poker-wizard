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


def test_bot_restart_preserves_pending_updates():
    from src.telegram_bot.bot import PokerWizardBot

    from unittest.mock import Mock

    bot = object.__new__(PokerWizardBot)
    bot.session_manager = Mock()
    bot.log = logging.getLogger(__name__)
    bot.setup_handlers = Mock()
    bot.run()
    bot.setup_handlers.return_value.run_polling.assert_called_once_with(drop_pending_updates=False)


def test_entrypoint_wires_session_and_lifecycle(monkeypatch):
    import src.main as entrypoint

    runs = []

    class Session:
        parse_model = "openai-parser"
        coach_narrator_model = "gpt-coach"

        def __init__(self, db):
            self.db = db

    class Bot:
        def __init__(self, **kwargs):
            runs.append(kwargs)

        def run(self, **kwargs):
            runs.append(kwargs)

    monkeypatch.setenv("BOT_TOKEN", "bot-token")
    monkeypatch.setenv("OPENAI_API_KEY", "openai-key")
    monkeypatch.setenv("POKER_BOT_PROCESS", "0")
    monkeypatch.setattr(entrypoint, "PokerSession", Session)
    monkeypatch.setattr(entrypoint, "PokerWizardBot", Bot)

    entrypoint.main()

    assert isinstance(runs[0]["session_manager"], Session)
    assert runs[1] == {
        "post_init": entrypoint.post_init,
        "post_shutdown": entrypoint.post_shutdown,
    }
