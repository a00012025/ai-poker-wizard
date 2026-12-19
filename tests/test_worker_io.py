import asyncio
from email.parser import BytesParser
from email.policy import default
import json
from types import SimpleNamespace

import pytest

from src.gtow.api import request_scope
from src.gtow.worker import Provider
from src.worker_io import Services


def fixture(status, data):
    calls = []

    async def fetch(url, **options):
        calls.append((url, options))

        async def text():
            return json.dumps(data)

        return SimpleNamespace(status=status, text=text)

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
    ["getMe", "sendChatAction", "answerCallbackQuery", "editMessageReplyMarkup"],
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
