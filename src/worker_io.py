"""Private Worker I/O. URLs and available actions are fixed by the application."""
import asyncio
import json
import re
from types import SimpleNamespace

from src.coach.worker_openai import Responses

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
        headers = {**headers, "Content-Type": "application/json"}
        options = {} if body is None else {"body": json.dumps(body, allow_nan=False)}
        result = await self.fetch(url, headers=headers, method=method, redirect="manual", **options)
        if not 200 <= result.status < 300:
            raise RuntimeError(f"Provider HTTP {result.status}")
        text = await result.text()
        return json.loads(text) if text else None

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
        if method not in ("getFile", "sendMessage", "editMessageText", "deleteMessage"):
            raise RuntimeError("Unsupported Telegram action")
        async with asyncio.timeout(20):
            response = await self._json("https://api.telegram.org/bot" + self.env.BOT_TOKEN + "/" + method,
                                        {}, body)
            if not response.get("ok"):
                raise RuntimeError("Telegram request failed")
            return response["result"]
