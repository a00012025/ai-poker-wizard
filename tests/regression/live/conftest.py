import asyncio
import logging
from contextlib import nullcontext
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest

from src.live import flow as live_flow


@pytest.fixture
def live_bot(monkeypatch):
    from src.telegram_bot.bot import PokerWizardBot

    bot = object.__new__(PokerWizardBot)
    bot.log = logging.getLogger(__name__)
    bot.db = SimpleNamespace(pool=SimpleNamespace(acquire=Mock(side_effect=lambda: nullcontext(object()))))
    bot._user_label = lambda _: "owner"
    bot._get_user_refresh_token = AsyncMock(return_value="owner-db-refresh")
    owner = SimpleNamespace(id=556028753)
    status = SimpleNamespace(delete=AsyncMock(), edit_text=AsyncMock())
    message = SimpleNamespace(reply_text=AsyncMock(side_effect=[status, SimpleNamespace(message_id=102)]))
    update = SimpleNamespace(effective_user=owner, effective_chat=owner, message=message)
    monkeypatch.setenv("POKER_BOT_PROCESS", "1")
    monkeypatch.setattr(live_flow, "set_session_message", AsyncMock())
    return bot, update, status


@pytest.fixture
def callback(live_bot, monkeypatch):
    bot, update, _ = live_bot
    bot.admin_chat_id = update.effective_user.id
    update.effective_chat = SimpleNamespace(id=99)
    update.callback_query = SimpleNamespace(answer=AsyncMock())
    context = SimpleNamespace(bot=AsyncMock())
    monkeypatch.setattr(live_flow, "load_session", AsyncMock())

    def click(data):
        update.callback_query.data = data
        asyncio.run(bot.handle_live_button(update, context))

    return bot, update, context, click
