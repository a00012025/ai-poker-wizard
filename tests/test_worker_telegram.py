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
        self.pending = set()
        self.done = set()
        self.lease = {}

    @asynccontextmanager
    async def acquire(self):
        yield self

    async def fetchrow(self, sql, *args):
        if "FROM telegram_sessions" in sql:
            if args in self.state:
                return {"state": self.state[args], "live_pending": args in self.pending}
            return None
        raise AssertionError(sql)

    async def fetchval(self, sql, *args):
        if "INSERT INTO telegram_updates" in sql:
            number, chat, lease = args
            if number in self.done:
                return False
            self.lease[number] = lease
            return True
        if "live_job IS NOT NULL" in sql:
            return False
        if "SELECT lease IS NULL" in sql:
            return args[0] in self.done
        if "UPDATE telegram_updates" in sql:
            number, lease = args
            assert self.lease[number] == lease
            self.done.add(number)
            return True
        raise AssertionError(sql)

    async def execute(self, sql, *args):
        if "INSERT INTO telegram_sessions" in sql:
            self.state[args[:2]] = args[2]
            if args[3]:
                self.pending.add(args[:2])
            else:
                self.pending.discard(args[:2])
        elif "UPDATE telegram_sessions" in sql:
            self.pending.discard(args)
        elif "DELETE FROM telegram_sessions" in sql:
            self.state.pop(args, None)
            self.pending.discard(args)
        elif "DELETE FROM telegram_updates WHERE update_id" in sql:
            self.lease.pop(args[0])


class Service:
    async def exchange_gtow(self, refresh, keypair):
        pytest.fail("unexpected GTOW exchange")

    client = SimpleNamespace(responses=object())

    def __init__(self):
        self.calls = []

    async def tg(self, method, body):
        self.calls.append((method, body))
        return {"message_id": 71}


env = SimpleNamespace(
    ADMIN_CHAT_ID="42",
    BOT_USERNAME="study_bot",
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
            event("/live invalid", 21),
            event("/live@other invalid", 42, 2),
            event("/live@STUDY_BOT invalid", 42, 3),
            event("/live@STUDY_BOT invalid", 42, 3),
        ]:
            assert not await run(pool, env, service, update)
        calls = [body for method, body in service.calls if method == "sendMessage"]
        assert [c["chat_id"] for c in calls] == [21, 42]
        assert all(method == "sendMessage" for method, _ in service.calls)
        assert not pool.state and pool.done == {1, 3}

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
    group = event("/ingest")
    group["message"]["chat"] = {"id": -100, "type": "supergroup"}
    asyncio.run(run(pool, env, service, group))
    assert not pool.lease
    asyncio.run(run(pool, env, service, event("/report", 7, 2)))
    assert not service.calls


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
            asyncio.run(run(pool, env, service, event("/logout")))
    assert not service.calls and not pool.lease


def test_unlinked_chat_shows_pairing_guide():
    pool, service = Pool(), Service()
    update = event("BTN", 42, 2)
    update["message"]["entities"] = []
    asyncio.run(run(pool, env, service, update))
    [(_, body)] = service.calls
    assert "/pair" in body["text"]


def _token(kind, lifetime=1800):
    import base64
    import json
    import time

    now = int(time.time())
    claims = {"iat": now - 10, "exp": now + lifetime, "token_type": kind}
    payload = base64.urlsafe_b64encode(json.dumps(claims).encode()).decode().rstrip("=")
    return f"eyJhbGciOiJIUzI1NiJ9.{payload}.fake"


@pytest.mark.chat_contract
@pytest.mark.parametrize("failure", [None, "FORCED_LOGOUT", "INVALID_TOKEN"])
def test_private_settoken_binds_sender_once_without_exposing_refresh(caplog, failure):
    from unittest.mock import AsyncMock

    pool, service = Pool(), Service()
    pool.uid = 21
    pool.fetchrow = AsyncMock(return_value=None)
    pool.execute = AsyncMock(wraps=pool.execute)
    refresh, access = _token("refresh"), _token("access")
    service.exchange_gtow = AsyncMock(return_value=(None, None, failure) if failure else (access, {"test": True}, None))
    update = event(f"/settoken@study_bot {refresh}", 21)
    for _ in range(2):
        asyncio.run(run(pool, env, service, update))
    service.exchange_gtow.assert_awaited_once_with(refresh, None)
    saved = [call for call in pool.execute.await_args_list if refresh in call.args or access in call.args]
    if failure:
        assert not saved
    else:
        assert len(saved) == 1 and 21 in saved[0].args and refresh in saved[0].args and access in saved[0].args
    assert ("deleteMessage", {"chat_id": 21, "message_id": 44}) in service.calls
    message = service.calls[-1][1]["text"]
    assert ("成功" in message) == (failure is None)
    assert ("強制登出" in message) == (failure == "FORCED_LOGOUT")
    for token in (refresh, access):
        assert token not in str(service.calls) + caplog.text + str(pool.state)


@pytest.mark.parametrize("args", ["private-test-value", _token("access"),
                                  _token("refresh", 0), _token("refresh") + " extra"])
@pytest.mark.chat_contract
def test_invalid_settoken_is_private_and_never_reaches_exchange(args, caplog):
    pool, service = Pool(), Service()
    update = event("/settoken " + args)
    update["message"]["entities"] = []
    asyncio.run(run(pool, env, service, update))
    assert ("deleteMessage", {"chat_id": 42, "message_id": 44}) in service.calls
    assert "/pair" in service.calls[-1][1]["text"]
    assert args not in str(service.calls) + str(pool.state) + caplog.text


def test_telegram_send_failure_releases_lease_before_retry():
    pool, service = Pool(), Service()

    async def offline(method, body):
        raise RuntimeError("offline")

    payload = event("/live invalid")
    with pytest.raises(RuntimeError, match="offline"):
        asyncio.run(run(pool, env, SimpleNamespace(tg=offline, client=service.client), payload))
    assert not pool.lease and not pool.done
    asyncio.run(run(pool, env, service, payload))
    assert pool.done == {1}


def test_ingest_redelivery_wakes_existing_job_without_second_admission():
    class Admission(Pool):
        admissions = 0

        async def fetchval(self, sql, *args):
            if "SELECT FROM gtow_ingest_requests" in sql:
                return bool(self.admissions)
            if "INSERT INTO gtow_ingest_requests" in sql:
                self.admissions += 1
                assert args == (21, "incremental")
                return "request-id"
            return await super().fetchval(sql, *args)

    pool, service = Admission(), Service()
    from src.gtow.api import request_scope
    with request_scope(21, lambda *_: pytest.fail("unexpected solver call")):
        for _ in range(2):
            assert asyncio.run(run(pool, env, service, event("/ingest", 21))) == {"kind": "ingest"}
    assert pool.admissions == 1
    # Incremental imports notify only after the worker finds new hands.
    assert not service.calls


def test_live_command_rejects_pending_action_before_discarding_the_preface():
    pool, service = Pool(), Service()
    pool.uid = 42
    action = event("/live 現在輪到我\nEff 50bb hero bb Qd7d call")
    assert not asyncio.run(run(pool, env, service, action))
    assert not pool.pending and not pool.state
    assert "完成牌局" in service.calls[0][1]["text"]


def test_invalid_live_payload_does_not_renew():
    from unittest.mock import AsyncMock
    from src.gtow.worker import Provider

    pool, service = Pool(), Service()
    pool.uid = 21
    provider = Provider(None, None)
    provider.renew = AsyncMock(side_effect=AssertionError("unexpected renewal"))
    asyncio.run(run(pool, env, service, event("/live invalid", 21), provider=provider))
    assert service.calls[0][0] == "sendMessage"
    provider.renew.assert_not_awaited()


@pytest.mark.parametrize("full", [False, True])
def test_unavailable_bot_access_does_not_admit_or_wake_ingest(full):
    from unittest.mock import AsyncMock
    from src.gtow.worker import Provider

    pool, service = Pool(), Service()
    pool.uid = 21
    provider = Provider(None, None)
    renew = provider.renew = AsyncMock(return_value=None)
    update = event("/ingest", 21)
    if full:
        update["callback_query"] = {
            "id": "q", "from": {"id": 21}, "message": update.pop("message"),
            "data": "fullingest:confirm",
        }
    assert not asyncio.run(run(pool, env, service, update, provider=provider))
    assert "/pair" in service.calls[-1][1]["text"]
    renew.assert_awaited_once()


def test_live_provider_outage_edits_status_and_stops_retrying(monkeypatch):
    from unittest.mock import Mock
    from src.gtow.api import request_scope
    from src.gtow.worker import Provider
    from src.live import flow
    from src.live.worker import advance
    from src.provider_errors import LLM_API_ERROR_MESSAGE, LLMAPIUnavailableError

    class LivePool(Pool):
        uid = 42
        job = '{"message_id":71,"hands":[],"blocks":["Eff 20bb"],"date":"2026-12-19"}'

        async def fetchrow(self, sql, *args):
            return {"live_job": self.job, "publishing": False}

        async def execute(self, sql, *args):
            self.job = args[2]

    pool = LivePool()
    service = Service()
    monkeypatch.setattr(flow, "parse_block", Mock(side_effect=LLMAPIUnavailableError("private")))
    provider = Provider(None, {"expiry": 10**15})
    with request_scope(42, provider.solve):
        assert asyncio.run(advance(pool, service, 9, 0)) is None
    assert service.calls[-1] == ("editMessageText", {
        "text": LLM_API_ERROR_MESSAGE, "chat_id": 42, "message_id": 71})


def test_already_answered_menu_still_delivers_permission_alerts():
    from src.telegram_bot.transport import Telegram, parse_update
    service = Service()
    payload = {"update_id": 5, "callback_query": {
        "id": "q", "from": {"id": 42}, "message": event("detail")["message"],
        "data": "lvd:1", "answered": True,
    }}
    query = parse_update(Telegram(service.tg), payload).callback_query
    asyncio.run(query.answer())
    assert not service.calls
    asyncio.run(query.answer("權限不足", show_alert=True))
    assert service.calls == [("sendMessage", {"chat_id": 42, "text": "權限不足"})]


def test_standalone_command_never_decodes_or_overwrites_chat_state():
    pool, service = Pool(), Service()
    pool.state[42, 42] = b"opaque"
    asyncio.run(run(pool, env, service, event("/settoken")))
    assert pool.state[42, 42] == b"opaque"
    assert service.calls[0][0] == "sendMessage"


@pytest.mark.parametrize("reason", ["query is too old", "query id is invalid"])
def test_expired_callback_delivers_detail_without_replaying_action(reason):
    from src.telegram_bot.markup import BadRequest
    from src.telegram_bot.transport import Telegram, parse_update
    service = Service()

    async def expired(method, body):
        if method == "answerCallbackQuery":
            raise BadRequest(reason)
        return await service.tg(method, body)

    payload = {"update_id": 5, "callback_query": {
        "id": "q", "from": {"id": 42}, "message": event("detail")["message"],
        "data": "lvd:1:0",
    }}
    query = parse_update(Telegram(expired), payload).callback_query
    asyncio.run(query.answer("原因", show_alert=True))
    assert service.calls == [("sendMessage", {"chat_id": 42, "text": "原因"})]


def test_timing_separates_concurrent_deliveries_and_keeps_failed_send(monkeypatch):
    import json
    import sys
    from src.worker_hands import dispatch

    monkeypatch.setitem(sys.modules, "_tools", SimpleNamespace(TOOLS=[]))

    class SQL:
        async def openMember(self, key, uid):
            return self

        async def query(self, sql, params):
            if "FROM telegram_sessions" in sql:
                return json.dumps(dict(fields=[], rows=[], status="OK"))
            value = "live_job IS NOT NULL" not in sql
            return json.dumps(dict(fields=[["result", 16]], rows=[[value or None]], status="OK"))

        async def finish(self, commit):
            pass

        async def memberQuery(self, key, uid, sql, params):
            return await self.query(sql, params)

    async def exercise():
        sending = asyncio.Event()
        resume = asyncio.Event()
        runtime = SimpleNamespace(**vars(env), SQL=SQL(), APW_DB_KEY="private")

        async def fetch(url, **options):
            if json.loads(options["body"])["chat_id"] == 42:
                sending.set()
                await resume.wait()
                raise RuntimeError("private")
            return SimpleNamespace(status=200, text=text)

        async def text():
            return '{"ok":true,"result":{"message_id":1,"username":"study_bot"}}'

        def deliver(uid, command):
            return dispatch(dict(uid=uid, access=None, trace=True, path="telegram/update",
                                 body=event(command, uid, uid)), fetch, runtime)

        first = asyncio.create_task(deliver(42, "/live@study_bot invalid"))
        await sending.wait()
        success = await deliver(43, "/live invalid")
        resume.set()
        return await first, success

    failed, success = asyncio.run(asyncio.wait_for(exercise(), 5))
    assert failed[0] == 503 and success[0] == 200
    common = {"claim", "handler", "db_open", "db_finish", "db_query", "tg_send", "total"}
    for (_, body), extra in ((failed, set()), (success, {"complete"})):
        spans = body["spans"]
        assert {name for name, _, _ in spans} == common | extra
        assert all(type(t) is int and t >= 0 for _, start, duration in spans for t in (start, duration))
        assert spans[-1][:2] == ["total", 0]
        assert all(start + duration <= spans[-1][2] for _, start, duration in spans)


def test_trace_opt_in_is_limited_to_telegram_and_live_jobs():
    from src.worker_hands import dispatch

    for path, trace, expected in (("jobs/live", True, True), ("jobs/live", 1, False),
                                  ("jobs/weekly", True, False)):
        status, body = asyncio.run(dispatch(dict(path=path, trace=trace, uid=42, body={}, access=None),
                                            None, None))
        assert status == 403
        assert ("spans" in body) is expected


@pytest.mark.parametrize("preserve_history", [False, True])
def test_pending_live_survives_failure_and_is_consumed_exactly_once(preserve_history):
    from src.telegram_webhook import dispatch_update, pack_state
    from tests.test_telegram_webhook import _wizard

    async def exercise():
        wizard, pool = _wizard(), Pool()
        uid = 42
        if preserve_history:
            wizard.session_manager.histories[uid] = [("user", "old")]
        prior = pack_state(wizard, uid) or b""
        pool.state[uid, uid] = prior
        pool.pending.add((uid, uid))
        actor = SimpleNamespace(id=uid)
        update = SimpleNamespace(update_id=3, effective_chat=actor, effective_user=actor)
        seen = []

        async def consume(_):
            seen.append(uid in wizard._live_pending)
            wizard._live_pending.discard(uid)
            if len(seen) == 1:
                raise ValueError("delivery failed")

        app = SimpleNamespace(process_update=consume)
        with pytest.raises(ValueError, match="delivery failed"):
            await dispatch_update(pool, app, wizard, update)
        assert pool.state[uid, uid] == prior and (uid, uid) in pool.pending
        await dispatch_update(pool, app, wizard, update)
        assert pool.state.get((uid, uid), b"") == prior
        update.update_id += 1
        await dispatch_update(pool, app, wizard, update)
        assert seen == [True, True, False]

    asyncio.run(exercise())


@pytest.mark.parametrize("name", ["qex:7", "qsrc:7", "lvadd:77:2", "qcl:7:0", "stale:8"])
def test_unhandled_buttons_can_only_stop_spinner_without_opening_a_python_session(name):
    pool, service = Pool(), Service()
    message = event("old card")["message"]
    update = {"update_id": 8, "callback_query": {
        "id": "button", "from": message["from"], "data": name, "message": message,
    }}
    assert not asyncio.run(run(pool, env, service, update))
    assert [method for method, _ in service.calls] == ["answerCallbackQuery"]
    assert not pool.state and not pool.done and not pool.lease


@pytest.mark.chat_contract
@pytest.mark.parametrize("available", [True, False])
def test_admin_report_includes_mcp_without_losing_existing_metrics(available):
    class Reports(Pool):
        uid = 42

        async def fetchrow(self, sql, *args):
            if "private.usage_report" in sql:
                fields = ("users_with_token users_new_today users_new_week active_today active_week "
                          "messages_today messages_week messages_total hands_today hands_week hands_total "
                          "tokens_today tokens_week api_calls_today api_calls_week prompt_tokens_today "
                          "completion_tokens_today cached_tokens_today thinking_tokens_today")
                return dict.fromkeys(fields.split(), 0) | {"users_total": 17}
            if "private.mcp_usage_report" in sql:
                if not available:
                    raise RuntimeError("private database details")
                return dict(
                    users_today=2, calls_today=3, users_week=4, calls_week=8,
                    errors_week=1, users_total=5, calls_total=19,
                    tools='[{"name":"query_next_actions","users":3,"calls":6,"errors":1}]',
                    topics=[dict(name="MTT", users=2, calls=5, errors=0)],
                )
            return await super().fetchrow(sql, *args)

    service = Service()
    asyncio.run(run(Reports(), env, service, event("/report")))
    text = service.calls[-1][1]["text"]
    assert "共 17 人" in text
    if available:
        assert "今日 2 人 / 3 次" in text
        assert "近 7 天 4 人 / 8 次" in text and "失敗 1 次" in text
        assert "累計 5 人 / 19 次" in text
        assert "`query_next_actions` 3 人 / 6 次" in text
        assert "`MTT` 2 人 / 5 次" in text
    else:
        assert "MCP 統計暫時無法取得" in text
        assert "private database details" not in text
