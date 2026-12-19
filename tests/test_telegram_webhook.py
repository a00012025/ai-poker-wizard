"""Telegram delivery contracts with the real dispatcher and disposable PostgreSQL."""
import asyncio
import json
import os
import secrets

import asyncpg
import pytest
from telegram.ext import Application, MessageHandler, filters
from telegram.request import BaseRequest

from src.poker_session import PokerSession
from src.telegram_bot.bot import PokerWizardBot
from src.telegram_webhook import WebhookBusy, handle_update, pack_state, restore_state


def _wizard():
    session = object.__new__(PokerSession)
    session.hand_contexts, session.histories = {}, {}
    session.pending_images, session.last_hand_ids = {}, {}
    return PokerWizardBot(token="1:test", session_manager=session)


def test_cold_start_restores_buttons_history_and_live_prompts_without_credentials():
    wizard = _wizard()
    s = wizard.session_manager
    s.hand_contexts[7] = {
        "hand": {"hero_hand": "KhTh"}, "_followup_answered": {"1"},
        "_followup_inflight": {"2"}, "_followup_buttons": {"2": "why?"},
        "solutions": [{"refresh_token": "private", "EV": 0.8}],
    }
    s.histories[7] = [("user", "question"), ("model", "answer")]
    s.last_hand_ids[7] = "H3515"
    wizard._live_pending.add(7)
    wizard._live_resend_pending[7] = (7, 4, 3)
    s.pending_images[7] = [(b"image", "range")]
    cold = _wizard()
    restore_state(cold, 7, pack_state(wizard, 7))
    session = cold.session_manager
    assert session.histories[7] == s.histories[7]
    assert session.last_hand_ids[7] == "H3515"
    assert cold._live_resend_pending[7] == (7, 4, 3)
    assert 7 in cold._live_pending
    assert session.pending_images[7] == [(b"image", "range")]
    assert session.hand_contexts[7] == {
        "hand": {"hero_hand": "KhTh"}, "_followup_answered": {"1"},
        "_followup_buttons": {"2": "why?"}, "solutions": [{"EV": 0.8}],
    }


class _Telegram(BaseRequest):
    read_timeout = 1

    async def initialize(self):
        pass

    async def shutdown(self):
        pass

    async def do_request(self, *args, **kwargs):
        return 200, json.dumps({"ok": True, "result": {
            "id": 1, "is_bot": True, "first_name": "Wizard", "username": "testbot",
        }}).encode()


@pytest.mark.integration
@pytest.mark.db
@pytest.mark.external
def test_duplicate_busy_failure_and_cold_start():
    """Requires a disposable local DB with the webhook migration applied."""
    async def scenario():
        chat = secrets.randbits(52)
        pool = await asyncpg.create_pool(os.environ["TEST_WEBHOOK_DSN"], min_size=1)
        wizard = _wizard()
        started, release = asyncio.Event(), asyncio.Event()
        received = []

        async def dispatch(update, context):
            uid = update.effective_user.id
            history = wizard.session_manager.histories.setdefault(chat, [])
            received.append((uid, list(history)))
            history.append(("user", update.message.text))
            if update.message.text == "hold":
                started.set()
                await release.wait()
            if update.message.text == "fail":
                raise ValueError("handler error")

        app = Application.builder().token("1:test").request(_Telegram()).updater(None).build()
        app.add_handler(MessageHandler(filters.TEXT, dispatch))

        async def post(number, text, user=7):
            await handle_update(pool, app, wizard, {"update_id": chat + number, "message": {
                "message_id": number, "date": 10, "chat": {"type": "group", "id": chat},
                "from": {"id": user, "first_name": "P", "is_bot": False}, "text": text,
            }})

        try:
            async with app, asyncio.timeout(10):
                first = asyncio.create_task(post(1, "hold"))
                await started.wait()
                with pytest.raises(WebhookBusy):
                    await post(2, "two")
                release.set()
                await first
                assert not wizard.session_manager.histories
                wizard = _wizard()
                await post(1, "duplicate")
                await post(2, "two", user=8)
                with pytest.raises(ValueError, match="handler error"):
                    await post(3, "fail")
                await post(3, "retry")
                assert received == [
                    (7, []), (8, []), (7, [("user", "hold")]), (7, [("user", "hold")])
                ]
        finally:
            await pool.execute("DELETE FROM telegram_updates WHERE chat_id=$1", chat)
            await pool.execute("DELETE FROM telegram_sessions WHERE chat_id=$1", chat)
            await pool.close()
    asyncio.run(scenario())
