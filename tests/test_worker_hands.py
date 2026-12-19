import asyncio
import pytest


def test_drill_rejects_untrusted_link_without_provider_call():
    from src.worker_hands import dispatch

    async def fetch(*args, **kwargs):
        pytest.fail("invalid hand sent to provider")

    status, answer = asyncio.run(dispatch(
        {"path": "drills/preview", "uid": 21, "body": {"hand": "https://unknown.example/id"},
         "access": {"expiry": 9999999999999, "token": "fixture"}}, fetch, None))
    assert status == 400 and "GTOW" in answer["error"]


def test_worker_host_and_expiry_protect_gtow_access():
    from src.gtow.worker import Provider
    async def fail(*args, **kwargs):
        pytest.fail("must not send a credential")

    for url in ["https://example.org", "https://api.gtowizard.com/v4/solutions/spot-solution/"]:
        with pytest.raises(RuntimeError):
            asyncio.run(Provider(fail, {"expiry": 0, "token": "fixture"}).read(url, {}, 5, False))


def test_practice_mutations_reject_other_paths_and_never_retry_ambiguous_write():
    from src.gtow.worker import Provider
    from types import SimpleNamespace
    calls = []

    async def send(url, **options):
        calls.append((url, options["method"], options["redirect"]))
        return SimpleNamespace(status=503)

    provider = Provider(send, {"expiry": 9999999999999, "token": "fictional"})
    for path in ("/drills/../", "//attacker.invalid", "/drills/"):
        with pytest.raises(RuntimeError):
            asyncio.run(provider.write_practice("POST", path, {"name": "test"}))
    assert calls == [("https://api.gtowizard.com/v1/poker/practice/drills/", "POST", "manual")]


def test_rest_only_sends_private_keys_to_bound_project_and_never_follows_redirects():
    from src.worker_io import Services
    from types import SimpleNamespace
    calls = []

    async def text():
        return '"H123"'

    async def fetch(url, **options):
        calls.append((url, options))
        return SimpleNamespace(status=200, text=text)

    service = Services(fetch, SimpleNamespace(SUPABASE_URL="https://db.test", SUPABASE_SERVICE_ROLE_KEY="key"))
    assert asyncio.run(service.rest("POST", "/rpc/save_chat_hand", {"p_user": 42})) == "H123"
    for path in ["//other", "/users", "/rpc/../../", "/rpc/not_a_function"]:
        with pytest.raises(ValueError):
            asyncio.run(service.rest("POST", path, {}))
    assert len(calls) == 1
    url, options = calls[0]
    assert url == "https://db.test/rest/v1/rpc/save_chat_hand"
    assert options["redirect"] == "manual"
    assert options["headers"]["apikey"] == "key"


def test_bot_rejects_offsite_file_paths_before_downloading():
    from src.worker_io import Services
    from types import SimpleNamespace

    async def text():
        return '{"ok":true,"result":{"file_path":"../outside"}}'

    async def fetch(url, **options):
        assert url.endswith("/getFile")
        return SimpleNamespace(status=200, text=text)

    service = Services(fetch, SimpleNamespace(BOT_TOKEN="fixture"))
    with pytest.raises(RuntimeError):
        asyncio.run(service.tg("download", {"file_id": "test"}))


def test_expiry_during_a_turn_renews_before_next_request_without_replaying_401():
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from src.gtow.worker import Provider

    async def exercise():
        sent = []

        async def fetch(url, **options):
            sent.append(options["headers"]["Authorization"])
            return SimpleNamespace(status=401)

        provider = Provider(fetch, {"expiry": 10**15, "token": "original"})
        provider.renew = AsyncMock(return_value={"expiry": 10**15, "token": "replacement"})
        url = "https://api.gtowizard.com/v4/solutions/spot-solution/"
        assert (await provider.read(url, {}, 5, False)).status_code == 401
        provider.renew.assert_not_awaited()
        provider.access["expiry"] = 0
        with pytest.raises(RuntimeError):
            await provider.write_practice("POST", "/drills/", {"name": "test"})
        assert sent == ["Bearer original", "Bearer replacement"]
        provider.renew.assert_awaited_once()

    asyncio.run(exercise())
