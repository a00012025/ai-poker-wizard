"""Private Worker I/O. URLs and available actions are fixed by the application."""
import asyncio
import json
import re
import secrets
from types import SimpleNamespace

from src.coach.worker_openai import Responses
from src.gtow.api import API_BASE, scoped_provider
from src.gtow.worker import SolverResponse

_HANDS = API_BASE + "/v4/hand-history/hands/"
_DETAIL = re.compile(re.escape(_HANDS) + r"[a-fA-F0-9]{8}(?:-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}/")
_TELEGRAM = {"getFile", "getMe", "sendChatAction", "answerCallbackQuery", "editMessageReplyMarkup",
             "sendMessage", "editMessageText", "deleteMessage"}
_UPLOADS = {"sendDocument": ("document", "report.html", "text/html"),
            "sendPhoto": ("photo", "range.png", "image/png")}


class _AnalyzeResponse(SolverResponse):
    def json(self):
        # Analyze distinguishes invalid actions from generic HTTP 400 failures.
        if self.status_code == 400:
            return json.loads(self.text)
        return super().json()


def _upload(method, body):
    field, default, mime = _UPLOADS[method]
    filename, data = body.get("filename", default), body.get(field)
    if not isinstance(data, bytes) or not re.fullmatch(r"[\w.-]{1,128}", filename):
        raise ValueError("Invalid Telegram attachment")
    boundary = "apw-" + secrets.token_hex(16)
    parts = []
    for name, value in body.items():
        if name == "filename" or value is None:
            continue
        if not re.fullmatch(r"[a-z_]+", name):
            raise ValueError("Invalid Telegram field")
        header = f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"'
        if name == field:
            header += f'; filename="{filename}"\r\nContent-Type: {mime}'
            payload = data
        else:
            payload = (value if isinstance(value, str) else json.dumps(value, allow_nan=False)).encode()
        parts.extend([header.encode(), b"\r\n\r\n", payload, b"\r\n"])
    parts.append(f"--{boundary}--\r\n".encode())
    return {"Content-Type": "multipart/form-data; boundary=" + boundary}, b"".join(parts)

_RPC = {
    "daily_training_history", "create_training_day", "replace_training_slot",
    "bind_training_slot", "record_training_attempt", "daily_review_losses", "save_chat_hand",
}
_TABLES = {
    "GET": {"/hand_histories", "/analysis_snapshots"},
    "POST": {"/message_logs", "/token_usage", "/analysis_snapshots", "/deviations", "/tool_calls"},
}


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
        result = await self.fetch(url, headers=headers, method=method, redirect="manual", **options)
        if result.status == 400 and url.startswith("https://api.telegram.org/bot"):
            from src.telegram_bot.markup import BadRequest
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

        return await exchange(self.fetch, refresh, keypair)

    async def openai(self, payload):
        return await self._json("https://api.openai.com/v1/responses", {
            "Authorization": "Bearer " + self.env.OPENAI_API_KEY,
        }, payload)

    async def rest(self, method, path, body=None):
        table = path.partition("?")[0]
        rpc = method == "POST" and path.startswith("/rpc/") and path[5:] in _RPC
        if not rpc and table not in _TABLES.get(method, set()):
            raise ValueError("Unsupported database action")
        key = self.env.SUPABASE_SERVICE_ROLE_KEY
        async with asyncio.timeout(20):
            return await self._json(self.env.SUPABASE_URL + "/rest/v1" + path, {
                "apikey": key, "Authorization": "Bearer " + key,
            }, body, method)

    async def analyze(self, method, url, **kwargs):
        options = {}
        if method == "POST" and url == _HANDS and kwargs.keys() == {"json"} and isinstance(kwargs["json"], dict):
            options["body"] = json.dumps(kwargs["json"], allow_nan=False)
        elif not (method == "GET" and not kwargs and _DETAIL.fullmatch(url)):
            raise ValueError("Unsupported Analyze request")
        provider = scoped_provider()
        if provider is None:
            raise RuntimeError("Missing Analyze identity")
        async with asyncio.timeout(30):
            result = await self.fetch(url, method=method, headers=await provider.headers(),
                                      redirect="manual", **options)
            text = await result.text() if result.status in (200, 400) else ""
            return _AnalyzeResponse(result.status, text)

    async def tg(self, method, body):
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
