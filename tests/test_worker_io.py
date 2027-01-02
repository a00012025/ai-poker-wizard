import asyncio
from email.parser import BytesParser
from email.policy import default
import json
from types import SimpleNamespace

import pytest

from src.gtow.api import request_scope
from src.gtow.worker import Provider
from src.worker_io import Services


def fixture(status, data, headers=None):
    calls = []

    async def fetch(url, **options):
        calls.append((url, options))

        async def text():
            return json.dumps(data)

        return SimpleNamespace(status=status, text=text, headers=headers or {})

    return Services(fetch, SimpleNamespace(BOT_TOKEN="mock")), calls


@pytest.mark.parametrize(
    "method,field,filename",
    [
        ("sendPhoto", "photo", "range.png"),
        ("sendDocument", "document", "training-plan-2026-W52.html"),
    ],
)
def test_binary_telegram_upload_preserves_data_and_markup(method, field, filename):
    service, calls = fixture(200, {"ok": True, "result": {"message_id": 7}})
    content = b"\x00\xff\x80\r\n"
    markup = {"inline_keyboard": [[{"text": "翻前", "callback_data": "a"}]]}
    payload = {"chat_id": 17, "caption": "牌局", field: content, "reply_markup": markup}
    if field == "document":
        payload["filename"] = filename
    assert asyncio.run(service.tg(method, payload))["message_id"] == 7
    ((url, opts),) = calls
    assert url == "https://api.telegram.org/botmock/" + method
    assert opts["redirect"] == "manual" and opts["method"] == "POST"
    head = ("Content-Type: " + opts["headers"]["Content-Type"] + "\r\n\r\n").encode()
    mime = BytesParser(policy=default).parsebytes(head + opts["body"])
    parts = {
        item.get_param("name", header="content-disposition"): item
        for item in mime.iter_parts()
    }
    assert (
        parts[field].get_filename() == filename
        and parts[field].get_payload(decode=True) == content
    )
    assert parts["chat_id"].get_payload(decode=True) == b"17"
    assert parts["caption"].get_payload(decode=True).decode() == "牌局"
    assert json.loads(parts["reply_markup"].get_payload(decode=True)) == markup
    assert "filename" not in parts


def test_upload_rejects_url_or_header_injection_and_never_retries_redirect():
    service, calls = fixture(307, {})
    for payload in [
        {"document": "https://example.org/file"},
        {"document": b"x", "filename": "a\r\nb"},
        {"document": b"x", 'a"b': 17},
    ]:
        with pytest.raises(ValueError):
            asyncio.run(service.tg("sendDocument", payload))
    assert not calls
    with pytest.raises(RuntimeError):
        asyncio.run(service.tg("sendPhoto", {"photo": b"x", "chat_id": 1}))
    assert len(calls) == 1


def test_analyze_pins_origin_user_and_preserves_validation_response():
    from src.gtow.analyze_api import InvalidHandActionsError, decode_response

    service, calls = fixture(
        400, {"code": "VALIDATION_ERROR", "detail": "Invalid input"}
    )
    url = "https://api.gtowizard.com/v4/hand-history/hands/"
    hand = "f253acc2-5b44-464e-b4f5-1542d6fde9b6/"
    provider = Provider(service.fetch, {"expiry": 9999999999999, "token": "test"})
    with pytest.raises(RuntimeError):
        asyncio.run(service.analyze("GET", url + hand))
    with request_scope(42, provider.solve):
        for method, path, kw in [
            ("GET", url + "../", {}),
            ("GET", url + hand + "?extra", {}),
            ("GET", url + hand, {"headers": {}}),
            ("POST", url + hand, {"json": {}}),
            ("POST", url.replace("api.gtowizard.com", "example.org"), {"json": {}}),
        ]:
            with pytest.raises(ValueError):
                asyncio.run(service.analyze(method, path, **kw))
        assert not calls
        response = asyncio.run(service.analyze("GET", url + hand))
        with pytest.raises(InvalidHandActionsError):
            decode_response(response)
        asyncio.run(service.analyze("POST", url, json={"pagination": {"limit": 1}}))
    assert len(calls) == 2 and "body" not in calls[0][1]
    assert json.loads(calls[1][1]["body"]) == {"pagination": {"limit": 1}}
    for _, opts in calls:
        assert (
            opts["headers"]["Authorization"] == "Bearer test"
            and opts["redirect"] == "manual"
        )


@pytest.mark.parametrize(
    "method",
    ["sendChatAction", "answerCallbackQuery", "editMessageReplyMarkup"],
)
def test_supported_telegram_actions_stay_on_bot_endpoint(method):
    service, calls = fixture(200, {"ok": True, "result": True})
    assert asyncio.run(service.tg(method, {})) is True
    with pytest.raises(RuntimeError):
        asyncio.run(service.tg(method + "/other", {}))
    ((url, opts),) = calls
    assert url == "https://api.telegram.org/botmock/" + method
    assert opts["redirect"] == "manual" and opts["body"] == "{}"


@pytest.mark.parametrize("reason", ["Message is not modified", "query is too old", "query id is invalid"])
def test_telegram_bad_request_reveals_only_known_error_codes(reason):
    from src.telegram_bot.markup import BadRequest

    service, _ = fixture(400, {"description": "Bad Request: " + reason.lower() + ": private message"})
    with pytest.raises(BadRequest) as caught:
        asyncio.run(service.tg("answerCallbackQuery", {}))
    assert str(caught.value) == reason


@pytest.mark.parametrize("telegram", [False, True])
def test_worker_retries_only_the_throttled_request(monkeypatch, telegram):
    from unittest.mock import AsyncMock

    sleep = AsyncMock()
    monkeypatch.setattr(asyncio, "sleep", sleep)
    limited = {"parameters": {"retry_after": 3}} if telegram else {"error": {"code": "rate_limit_exceeded"}}
    success = {"ok": True, "result": 7} if telegram else {"output": [], "id": "ok"}
    fetch = AsyncMock(side_effect=[
        SimpleNamespace(status=429, headers={} if telegram else {"retry-after": "4"},
                        text=AsyncMock(return_value=json.dumps(limited))),
        SimpleNamespace(status=200, text=AsyncMock(return_value=json.dumps(success))),
    ])
    service = Services(fetch, SimpleNamespace(OPENAI_API_KEY="mock", BOT_TOKEN="mock"))
    if telegram:
        assert asyncio.run(service.tg("sendMessage", {"text": "answer"})) == 7
    else:
        assert asyncio.run(service.client.responses.create(input="image")).id == "ok"
    sleep.assert_awaited_once_with(3 if telegram else 4)
    assert fetch.await_args_list[0] == fetch.await_args_list[1]


@pytest.mark.parametrize("code,delay,attempts", [
    ("insufficient_quota", None, 1),
    ("rate_limit_exceeded", "120", 1),
    ("rate_limit_exceeded", None, 3),
])
def test_openai_limit_is_bounded_and_safe_for_chat(monkeypatch, code, delay, attempts):
    from unittest.mock import AsyncMock
    from src.provider_errors import LLMAPIUnavailableError

    monkeypatch.setattr(asyncio, "sleep", AsyncMock())
    service, calls = fixture(429, {"error": {"code": code, "message": "private"}}, {"retry-after": delay})
    service.env.OPENAI_API_KEY = "mock"
    with pytest.raises(LLMAPIUnavailableError) as error:
        asyncio.run(service.client.responses.create(input="image"))
    assert "private" not in str(error.value)
    assert len(calls) == attempts


@pytest.mark.integration
def test_telegram_long_wait_does_not_resend_as_plain_text():
    import logging
    from src.telegram_bot.delivery import _send_reply

    service, calls = fixture(429, {"parameters": {"retry_after": 90}})

    async def send(text, **kwargs):
        await service.tg("sendMessage", {"text": text, **kwargs})

    with pytest.raises(RuntimeError, match="Telegram"):
        asyncio.run(_send_reply(send, "answer", logging.getLogger(), "test"))
    assert len(calls) == 1


@pytest.mark.chat_contract
@pytest.mark.integration
def test_h4072_range_album_preserves_chart_order_and_captions(monkeypatch):
    from src.solver import range_image
    from src.telegram_bot.delivery import _initial_range_charts
    from src.telegram_bot.transport import Chat, Telegram

    service, calls = fixture(200, {"ok": True, "result": []})
    chat = Chat(Telegram(service.tg), {"id": 42})
    labels = ["Preflop", "Facing 3-bet", "Facing 5-bet"]
    images = [b"open", b"\xffthree", b"\x00jam"]
    ctx = {
        "hand": {"hero_position": "UTG+1", "hero_hand": "AQo"}, "is_icm": True,
        "hero_spots": [{"street": "preflop", "header": name} for name in labels],
        "solutions": images,
    }
    monkeypatch.setattr(range_image, "generate_range_grid", lambda data, *a, **kw: data)
    asyncio.run(_initial_range_charts(ctx, chat, None))
    ((url, opts),) = calls
    assert url.endswith("/sendMediaGroup")
    head = ("Content-Type: " + opts["headers"]["Content-Type"] + "\r\n\r\n").encode()
    mime = BytesParser(policy=default).parsebytes(head + opts["body"])
    parts = {item.get_param("name", header="content-disposition"): item.get_payload(decode=True)
             for item in mime.iter_parts()}
    assert parts["chat_id"] == b"42"
    media = json.loads(parts["media"])
    assert [entry["caption"] for entry in media] == [f"📊 UTG+1 {name}" for name in labels]
    assert all(entry["type"] == "photo" and entry["media"].startswith("attach://") for entry in media)
    assert [parts[entry["media"][9:]] for entry in media] == images


@pytest.mark.integration
@pytest.mark.chat_contract
@pytest.mark.parametrize("size", [1, 2])
def test_retry_skips_already_acknowledged_chart_uploads(size):
    import logging
    from unittest.mock import AsyncMock
    from src.database import Database
    from src.telegram_bot.receipts import tracked
    from src.telegram_bot.delivery import _send_range_charts
    from src.telegram_bot.transport import Chat, Telegram
    from src.solver import range_image
    from unittest.mock import patch

    sent, receipts = [], []

    async def tg(method, body):
        sent.append(method)
        result = [{"message_id": i + 1} for i in range(size)]
        return result if size > 1 else result[0]

    async def record(sql, uid, update, slot, message_id):
        receipts.append({"slot": slot, "message_id": message_id})

    pool = SimpleNamespace(fetch=AsyncMock(return_value=receipts), execute=record)
    with patch.object(range_image, "generate_range_grid", return_value=b"chart"):
        for _ in range(2):
            chat = Chat(Telegram(tracked(tg, Database(pool, telegram_update_id=11), 42)), {"id": 42})
            ctx = dict(hand={"hero_position": "HJ"}, hero_spots=[{"street": "preflop"}] * size,
                       solutions=[{"game": {}}] * size)
            session = SimpleNamespace(hand_contexts={42: ctx}, pending_images={})
            asyncio.run(_send_range_charts(session, chat, logging.getLogger(), "test"))
            assert ctx["_range_img_sent"]
    assert sent == ["sendMediaGroup" if size > 1 else "sendPhoto"]
