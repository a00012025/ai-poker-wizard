"""Private Worker I/O. URLs and available actions are fixed by the application."""
import asyncio
import json
import re
import secrets
from types import SimpleNamespace

from src.coach.worker_openai import Responses
from src.gtow.api import API_BASE, scoped_provider
from src.gtow.worker import SolverResponse
from src.provider_errors import LLMAPIUnavailableError
from src.telegram_bot.markup import MAX_ALBUM_SIZE, BadRequest, TelegramRateLimitError
from src.worker_timings import measured, span

_HANDS = API_BASE + "/v4/hand-history/hands/"
_DETAIL = re.compile(re.escape(_HANDS) + r"[a-fA-F0-9]{8}(?:-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}/")
_TELEGRAM = {"getFile", "sendChatAction", "answerCallbackQuery", "editMessageReplyMarkup",
             "sendMessage", "editMessageText", "deleteMessage"}
_SINGLE_UPLOADS = {"sendDocument": ("document", "report.html", "text/html"),
                   "sendPhoto": ("photo", "range.png", "image/png")}
_UPLOADS = {*_SINGLE_UPLOADS, "sendMediaGroup"}


class _AnalyzeResponse(SolverResponse):
    def json(self):
        # Analyze distinguishes invalid actions from generic HTTP 400 failures.
        if self.status_code == 400:
            return json.loads(self.text)
        return super().json()


def _upload(method, body):
    if method == "sendMediaGroup":
        photos = body["photos"]
        if not 2 <= len(photos) <= MAX_ALBUM_SIZE:
            raise ValueError("Invalid Telegram album size")
        media = []
        body = {"chat_id": body["chat_id"], "media": media}
        files = {}
        for index, (png, caption) in enumerate(photos):
            field = f"photo{index}"
            media.append({"type": "photo", "media": f"attach://{field}", "caption": caption})
            body[field] = png
            files[field] = (f"{field}.png", "image/png")
    else:
        field, default, mime = _SINGLE_UPLOADS[method]
        files = {field: (body.get("filename", default), mime)}
    for field, (filename, _) in files.items():
        if not isinstance(body.get(field), bytes) or not re.fullmatch(r"[\w.-]{1,128}", filename):
            raise ValueError("Invalid Telegram attachment")
    boundary = "apw-" + secrets.token_hex(16)
    parts = []
    for name, value in body.items():
        if name == "filename" or value is None:
            continue
        if not re.fullmatch(r"[a-z_][a-z_0-9]*", name):
            raise ValueError("Invalid Telegram field")
        header = f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"'
        if name in files:
            filename, mime = files[name]
            header += f'; filename="{filename}"\r\nContent-Type: {mime}'
            payload = value
        else:
            payload = (value if isinstance(value, str) else json.dumps(value, allow_nan=False)).encode()
        parts.extend([header.encode(), b"\r\n\r\n", payload, b"\r\n"])
    parts.append(f"--{boundary}--\r\n".encode())
    return {"Content-Type": "multipart/form-data; boundary=" + boundary}, b"".join(parts)


async def _retry_delay(result, telegram, attempt):
    try:
        data = json.loads(await result.text())
    except ValueError:
        data = {}
    data = data if isinstance(data, dict) else {}
    error = data.get("error")
    if not telegram and isinstance(error, dict) and "insufficient_quota" in (
        error.get("code"), error.get("type")
    ):
        raise LLMAPIUnavailableError("OpenAI quota exhausted")

    headers = getattr(result, "headers", {})
    delay = headers.get("retry-after") or headers.get("Retry-After")
    params = data.get("parameters")
    if telegram and isinstance(params, dict):
        delay = params.get("retry_after", delay)
    try:
        return max(2**attempt, float(delay)) if delay is not None else 2**attempt
    except (ValueError, TypeError, OverflowError):
        return None


class Services:
    def __init__(self, fetch, env):
        self.fetch = fetch
        self.env = env
        self.client = SimpleNamespace(responses=Responses(self.openai))

    async def _json(self, url, headers, body, method="POST"):
        if not isinstance(body, bytes):
            headers = {**headers, "Content-Type": "application/json"}
            body = json.dumps(body, allow_nan=False) if body is not None else None
        options = {} if body is None else {"body": body}
        telegram = url.startswith("https://api.telegram.org/bot")
        # Keep Telegram retries inside its 20-second timeout, including network I/O.
        remaining = 15 if telegram else 60
        for attempt in range(3):
            result = await self.fetch(url, headers=headers, method=method, redirect="manual", **options)
            if result.status != 429:
                break
            delay = await _retry_delay(result, telegram, attempt)
            if attempt == 2 or delay is None or delay > remaining:
                if telegram:
                    raise TelegramRateLimitError("Telegram 傳送頻率受限，請稍後再試。")
                raise LLMAPIUnavailableError("OpenAI rate limited")
            remaining -= delay
            await asyncio.sleep(delay)
        if result.status == 400 and telegram:
            try:
                reason = json.loads(await result.text())["description"].lower()
            except (ValueError, KeyError, TypeError, AttributeError):
                reason = ""
            for label in ("Message is not modified", "query is too old", "query id is invalid"):
                if label.lower() in reason:
                    raise BadRequest(label)
            raise BadRequest("Telegram request rejected")
        if not 200 <= result.status < 300:
            raise RuntimeError(f"Provider HTTP {result.status}")
        text = await result.text()
        return json.loads(text) if text else None

    async def exchange_gtow(self, refresh, keypair):
        from src.gtow.worker_exchange import exchange

        return await measured("gtow", exchange(self.fetch, refresh, keypair))

    async def strategy_embedding(self, query):
        from src.strategy.embeddings import ENDPOINT, payload, vectors

        async with asyncio.timeout(8):
            response = await self._json(ENDPOINT, {
                "Authorization": "Bearer " + self.env.OPENAI_API_KEY,
            }, payload([query]))
        return vectors(response, 1)[0]

    async def openai(self, payload):
        with span("openai"):
            return await self._json("https://api.openai.com/v1/responses", {
                "Authorization": "Bearer " + self.env.OPENAI_API_KEY,
            }, payload)

    async def analyze(self, method, url, **kwargs):
        options = {}
        if method == "POST" and url == _HANDS and kwargs.keys() == {"json"} and isinstance(kwargs["json"], dict):
            options["body"] = json.dumps(kwargs["json"], allow_nan=False)
        elif not (method == "GET" and not kwargs and _DETAIL.fullmatch(url)):
            raise ValueError("Unsupported Analyze request")
        provider = scoped_provider()
        if provider is None:
            raise RuntimeError("Missing Analyze identity")
        with span("gtow"):
            async with asyncio.timeout(30):
                result = await self.fetch(url, method=method, headers=await provider.headers(),
                                          redirect="manual", **options)
                text = await result.text() if result.status in (200, 400) else ""
                return _AnalyzeResponse(result.status, text)

    async def tg(self, method, body):
        if method == "sendMessage" or method in _UPLOADS:
            name = "tg_send"
        elif method in ("editMessageText", "editMessageReplyMarkup"):
            name = "tg_edit"
        elif method == "answerCallbackQuery":
            name = "tg_ack"
        else:
            name = "tg_other"
        return await measured(name, self._tg(method, body))

    async def _tg(self, method, body):
        if method == "download":
            file = await self.tg("getFile", body)
            path = file.get("file_path", "")
            if not re.fullmatch(r"(?:[a-zA-Z0-9_-]+/)+[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+", path):
                raise RuntimeError("Invalid Telegram file")
            result = await self.fetch("https://api.telegram.org/file/bot" + self.env.BOT_TOKEN + "/" + path,
                                      redirect="manual")
            if result.status != 200:
                raise RuntimeError("Telegram download failed")
            return bytes(await result.bytes())
        headers = {}
        if method in _UPLOADS:
            headers, body = _upload(method, body)
        elif method not in _TELEGRAM:
            raise RuntimeError("Unsupported Telegram action")
        async with asyncio.timeout(20):
            response = await self._json("https://api.telegram.org/bot" + self.env.BOT_TOKEN + "/" + method,
                                        headers, body)
            if not response.get("ok"):
                raise RuntimeError("Telegram request failed")
            return response["result"]
