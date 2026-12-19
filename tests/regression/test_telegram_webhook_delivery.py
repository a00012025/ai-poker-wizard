"""Worker delivery with real migrations and separate instances per update."""
import asyncio
from contextlib import nullcontext
from types import SimpleNamespace

import pytest

from src.telegram_bot.transport import Telegram, parse_update
from src.telegram_webhook import WebhookBusy, dispatch_update
from src.worker_pool import Pool
from src.worker_telegram import WorkerApplication
from tests.regression.test_member_webhook import SQL, migrate
from tests.test_telegram_webhook import _wizard


@pytest.mark.integration
def test_duplicate_busy_failure_and_cold_start(fresh_postgres):
    async def scenario(conn):
        await migrate(conn)
        started, release = asyncio.Event(), asyncio.Event()
        received = []

        async def post(number, text, user=7):
            wizard = _wizard()
            wizard.db = SimpleNamespace(scopes=nullcontext())

            async def dispatch(update, context):
                uid = update.effective_user.id
                history = wizard.session_manager.histories.setdefault(uid, [])
                received.append((uid, list(history)))
                history.append(("user", update.message.text))
                if update.message.text == "hold":
                    started.set()
                    await release.wait()
                if update.message.text == "fail":
                    raise ValueError("handler error")

            wizard.handle_message = dispatch
            api = Telegram(None)
            update = parse_update(api, {"update_id": number, "message": {
                "message_id": number, "chat": {"type": "private", "id": user},
                "from": {"id": user}, "text": text,
            }})
            app = WorkerApplication(wizard, api, update)
            await dispatch_update(Pool(SQL(conn), "test", user), app, wizard, update)
            assert not wizard.session_manager.histories

        async with asyncio.timeout(10):
            first = asyncio.create_task(post(1, "hold"))
            await started.wait()
            with pytest.raises(WebhookBusy):
                await post(2, "two")
            await post(2, "two", user=8)
            release.set()
            await first
            await post(1, "duplicate")
            with pytest.raises(ValueError, match="handler error"):
                await post(3, "fail")
            await post(3, "retry")
            assert received == [
                (7, []), (8, []), (7, [("user", "hold")]), (7, [("user", "hold")])
            ]

    fresh_postgres(scenario)
