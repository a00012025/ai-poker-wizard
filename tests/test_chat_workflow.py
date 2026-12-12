import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

pytestmark = pytest.mark.chat_contract


def test_followup_usage_includes_cached_tokens_across_model_calls():
    from src.gemini_session import GeminiSessionManager

    session = object.__new__(GeminiSessionManager)
    session.db = SimpleNamespace(log_token_usage=AsyncMock())
    session._logger = logging.getLogger(__name__)
    session.hand_contexts, session.histories = {42: {}}, {}
    session.coach_narrator_model = "coach"
    usage = SimpleNamespace(
        input_tokens=10, input_tokens_details=SimpleNamespace(cached_tokens=4)
    )
    create = AsyncMock(
        side_effect=[
            SimpleNamespace(output=[], output_text=text, id="r", usage=usage)
            for text in (
                "",
                '{"answer":"hello","fact_refs":[],"needs_more_evidence":false}',
            )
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


def test_bot_run_uses_surviving_parser_and_coach_model_names():
    from src.telegram_bot.bot import PokerWizardBot

    messages = []

    class Log:
        def info(self, message, *args):
            messages.append(message % args)

    app = SimpleNamespace(
        run_polling=lambda **kwargs: messages.append(kwargs),
    )
    bot = object.__new__(PokerWizardBot)
    bot.session_manager = SimpleNamespace(
        parse_model="openai-parser",
        coach_narrator_model="gpt-coach",
        max_turns="N/A",
    )
    bot.log = Log()
    bot.setup_handlers = lambda **kwargs: app

    bot.run()

    assert "openai-parser" in messages[0] and "gpt-coach" in messages[0]
    assert messages[1] == {"drop_pending_updates": False}


def test_main_entrypoint_reports_surviving_models(monkeypatch, capsys):
    import src.main_gemini as entrypoint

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
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.setenv("OPENAI_API_KEY", "openai-key")
    monkeypatch.setenv("POKER_BOT_PROCESS", "0")
    monkeypatch.setattr(entrypoint, "GeminiSessionManager", Session)
    monkeypatch.setattr(entrypoint, "PokerWizardBot", Bot)

    entrypoint.main()

    output = capsys.readouterr().out
    assert "openai-parser" in output and "gpt-coach" in output
    assert runs[0]["session_manager"].parse_model == "openai-parser"
    assert runs[1] == {
        "post_init": entrypoint.post_init,
        "post_shutdown": entrypoint.post_shutdown,
    }
