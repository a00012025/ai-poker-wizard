"""Worker webhook integration with stubbed SQL and Telegram boundaries."""

import asyncio
from contextlib import asynccontextmanager
from types import SimpleNamespace

import pytest

from src.worker_telegram import run

pytestmark = pytest.mark.integration


class Pool:
    def __init__(self):
        self.state = {}
        self.done = set()
        self.lease = {}

    @asynccontextmanager
    async def acquire(self):
        yield self

    transaction = acquire

    async def fetchval(self, sql, *args):
        if "INSERT INTO telegram_updates" in sql:
            number, chat, lease = args
            if number in self.done:
                return False
            self.lease[number] = lease
            return True
        if "SELECT lease IS NULL" in sql:
            return args[0] in self.done
        if "SELECT state" in sql:
            return self.state.get(args)
        if "UPDATE telegram_updates" in sql:
            number, lease = args
            assert self.lease[number] == lease
            self.done.add(number)
            return True
        raise AssertionError(sql)

    async def execute(self, sql, *args):
        if "INSERT INTO telegram_sessions" in sql:
            self.state[args[:2]] = args[2]
        elif "DELETE FROM telegram_sessions" in sql:
            self.state.pop(args, None)
        elif "DELETE FROM telegram_updates WHERE update_id" in sql:
            self.lease.pop(args[0])


class Service:
    client = SimpleNamespace(responses=object())

    def __init__(self):
        self.calls = []

    async def tg(self, method, body):
        self.calls.append((method, body))
        if method == "getMe":
            return {"username": "study_bot"}
        return {"message_id": 71}


env = SimpleNamespace(
    ADMIN_CHAT_ID="42",
    OWNER_CHAT_ID="42",
    BOT_TOKEN="fake",
    APW_ALLOWED_TELEGRAM_ID="42",
    ALLOWED_USERS="",
)


def event(text, uid=42, number=1):
    return {
        "update_id": number,
        "message": {
            "message_id": 44,
            "chat": {"id": uid, "type": "private"},
            "from": {"id": uid, "first_name": "Test"},
            "text": text,
            "entities": [{"type": "bot_command", "offset": 0, "length": len(text.split()[0])}],
        },
    }


def test_private_commands_respect_bot_name_and_duplicate_delivery():
    async def exercise():
        pool, service = Pool(), Service()
        for update in [
            event("/live", 21),
            event("/live@other", 42, 2),
            event("/live@study_bot", 42, 3),
            event("/live@study_bot", 42, 3),
        ]:
            assert not await run(pool, env, service, update)
        calls = [body for method, body in service.calls if method == "sendMessage"]
        assert [c["chat_id"] for c in calls] == [21, 42]
        assert set(pool.state) == {(21, 21), (42, 42)}
        assert pool.done == {1, 2, 3}

    asyncio.run(exercise())


def test_callback_uses_clicker_identity_not_message_author():
    async def exercise():
        pool, service = Pool(), Service()
        update = {
            "update_id": 9,
            "callback_query": {
                "id": "q",
                "from": {"id": 7},
                "message": event("admin")["message"],
                "data": "fullingest:confirm",
            },
        }
        assert not await run(pool, env, service, update)
        assert not service.calls and not pool.lease

    asyncio.run(exercise())


def test_group_and_nonadmin_report_never_request_private_data():
    pool, service = Pool(), Service()
    group = event("/fullingest")
    group["message"]["chat"] = {"id": -100, "type": "supergroup"}
    asyncio.run(run(pool, env, service, group))
    assert not pool.lease
    asyncio.run(run(pool, env, service, event("/report", 7, 2)))
    assert not service.calls


def test_nonadmin_confirmation_keyboard_and_cancel_edit():
    async def exercise():
        pool, service = Pool(), Service()
        await run(pool, env, service, event("/fullingest", 21))
        keyboard = service.calls[0][1]["reply_markup"]["inline_keyboard"]
        update = {
            "update_id": 2,
            "callback_query": {
                "id": "q",
                "from": {"id": 21},
                "message": event("prompt", 21)["message"],
                "data": keyboard[0][1]["callback_data"],
            },
        }
        assert not await run(pool, env, service, update)
        assert [method for method, _ in service.calls] == [
            "sendMessage",
            "answerCallbackQuery",
            "editMessageText",
        ]
        assert service.calls[-1][1]["message_id"] == 44

    asyncio.run(exercise())


def test_worker_logout_clears_only_clicker_account_and_never_prompts_for_secrets():
    async def exercise():
        pool, service = Pool(), Service()
        revoked = []

        async def revoke(user_id):
            revoked.append(user_id)

        from src.worker_telegram import ScopedDatabase
        from unittest.mock import patch

        with patch.object(ScopedDatabase, "logout_gtow_user", side_effect=revoke):
            await run(pool, env, service, event("/logout", 21))
        assert revoked == [21]
        await run(pool, env, service, event("/help", 21, 2))
        assert "/settoken" not in service.calls[-1][1]["text"]

    asyncio.run(exercise())


def test_archive_parsing_does_not_write_to_disk(monkeypatch):
    import io
    import zipfile
    from pathlib import Path
    from src.telegram_bot.uploads import _parse_upload

    def blocked(*args):
        pytest.fail("Worker cannot create local upload files")

    monkeypatch.setattr(Path, "write_bytes", blocked)
    blob = io.BytesIO()
    with zipfile.ZipFile(blob, "w") as archive:
        archive.writestr("folder/hands.txt", "unrelated")
    assert _parse_upload(blob.getvalue(), "upload.zip") == []
    assert _parse_upload(b"unrelated", "upload.txt") == []


def test_worker_account_scope_cannot_cross_users():
    from src.gtow.api import request_scope

    pool, service = Pool(), Service()
    with request_scope(88, lambda *_: pytest.fail("unauthorized solver call")):
        with pytest.raises(ValueError, match="Wrong Telegram user"):
            asyncio.run(run(pool, env, service, event("/devices")))
    assert not service.calls and not pool.lease


def test_manual_credentials_and_expired_sessions_prompt_extension_sync_only():
    pool, service = Pool(), Service()
    asyncio.run(run(pool, env, service, event("/settoken private-test-value")))
    update = event("BTN", 42, 2)
    update["message"]["entities"] = []
    asyncio.run(run(pool, env, service, update))
    assert len(service.calls) == 2
    assert all(
        "/pair" in body["text"] and "/settoken" not in body["text"] for _, body in service.calls
    )
    assert "private-test-value" not in str(service.calls)


def test_telegram_send_failure_releases_lease_before_retry():
    pool, service = Pool(), Service()

    async def offline(method, body):
        raise RuntimeError("offline")

    payload = event("/help")
    with pytest.raises(RuntimeError, match="offline"):
        asyncio.run(run(pool, env, SimpleNamespace(tg=offline, client=service.client), payload))
    assert not pool.lease and not pool.done
    asyncio.run(run(pool, env, service, payload))
    assert pool.done == {1}


def test_ingest_redelivery_wakes_existing_job_without_second_admission():
    class Admission(Pool):
        admissions = 0

        async def fetchval(self, sql, *args):
            if "INSERT INTO gtow_ingest_requests" in sql:
                self.admissions += 1
                assert args == (21, "incremental")
                return "request-id"
            return await super().fetchval(sql, *args)

    pool, service = Admission(), Service()
    for _ in range(2):
        assert asyncio.run(run(pool, env, service, event("/ingest", 21)))
    assert pool.admissions == 1
    assert len(service.calls) == 1
