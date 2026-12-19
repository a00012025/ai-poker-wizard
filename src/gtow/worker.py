"""Per-delivery provider for private Python Workers."""
import asyncio
import json
import re
import time
from urllib.parse import urlencode

from src.gtow.api import API_BASE


class Provider:
    def __init__(self, fetch, access):
        self.fetch = fetch
        self.access = access

    def headers(self):
        if self.access["expiry"] <= time.time() * 1000:
            raise RuntimeError("Expired access")
        headers = {"Origin": "https://app.gtowizard.com", "Content-Type": "application/json",
                   "Authorization": "Bearer " + self.access["token"]}
        if client := self.access.get("client"):
            headers["gwclientid"] = client
        return headers

    async def read(self, url, params, timeout, post_json):
        if not url.startswith(API_BASE + "/v4/"):
            raise RuntimeError("Unexpected solver endpoint")
        if params:
            url += "?" + urlencode(params)
        options = {"redirect": "manual"}
        if post_json:
            options.update(method="POST", body=json.dumps(params))
        for attempt in range(3):
            async with asyncio.timeout(timeout):
                response = await self.fetch(url, headers=self.headers(), **options)
                if response.status not in (429, 500, 502, 503, 504) or attempt == 2:
                    text = await response.text() if response.status == 200 else ""
                    return SolverResponse(response.status, text)
            await asyncio.sleep(2 ** attempt)

    def solve(self, *args):
        # Pyodide suspends the WASM stack during network I/O without a thread.
        from pyodide.ffi import run_sync
        return run_sync(self.read(*args))

    def practice(self, method, path, body):
        from pyodide.ffi import run_sync
        return run_sync(self.write_practice(method, path, body))

    async def write_practice(self, method, path, body):
        sessions = re.fullmatch(r"/sessions/\?limit=100&offset=(?:0|[1-9]00)&ordering=-created_at", path)
        if not ((method == "GET" and (path == "/drills/?with_totals=true" or sessions) and body is None) or
                (method == "POST" and path == "/drills/" and isinstance(body, dict)) or
                (method == "PATCH" and re.fullmatch(r"/drills/[a-zA-Z0-9_-]+/", path)
                 and isinstance(body, dict))):
            raise RuntimeError("Unsupported practice request")
        options = {} if body is None else {"body": json.dumps(body)}
        async with asyncio.timeout(30):
            response = await self.fetch(API_BASE + "/v1/poker/practice" + path, method=method,
                                        headers=self.headers(), redirect="manual", **options)
            if response.status not in (200, 201):
                raise RuntimeError("Practice request failed")
            return json.loads(await response.text())


class SolverResponse:
    def __init__(self, status, text):
        self.status_code = status
        self.text = text

    def raise_for_status(self):
        if self.status_code != 200:
            raise RuntimeError("Solver request failed")

    def json(self):
        self.raise_for_status()
        return json.loads(self.text)
