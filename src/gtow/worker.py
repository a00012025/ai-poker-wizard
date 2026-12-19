"""Per-delivery provider for private Python Workers."""
import asyncio
import codecs
import json
import re
import time
from urllib.parse import urlencode

from src.gtow.api import API_BASE


class Provider:
    def __init__(self, fetch, access):
        self.fetch = fetch
        self.access = access
        self.renew = None
        self._renew_lock = asyncio.Lock()
        self.requests = 0
        self.request_limit = None

    def count_request(self):
        if self.request_limit is not None and self.requests >= self.request_limit:
            raise RuntimeError("Provider request budget exhausted")
        self.requests += 1

    def _active(self):
        return bool(self.access and self.access["expiry"] > time.time() * 1000)

    async def ensure_access(self):
        """Recheck under the delivery lock when concurrent Analyze reads expire."""
        if self._active():
            return True
        async with self._renew_lock:
            if self._active():
                return True
            if not self.renew:
                return False
            self.access = await self.renew()
            if not self._active():
                self.renew = None
                return False
            return True

    async def headers(self):
        if not await self.ensure_access():
            raise RuntimeError("Expired access")
        headers = {"Origin": "https://app.gtowizard.com", "Content-Type": "application/json",
                   "Authorization": "Bearer " + self.access["token"]}
        if client := self.access.get("client"):
            headers["gwclientid"] = client
        return headers

    async def read(self, url, params, timeout, post_json):
        if not url.startswith(API_BASE + "/v4/"):
            raise RuntimeError("Unexpected solver endpoint")
        stream = url == API_BASE + "/v4/game-modes/" and params.get("format_in") == "MTT"
        if params:
            url += "?" + urlencode(params)
        options = {"redirect": "manual"}
        if post_json:
            options.update(method="POST", body=json.dumps(params))
        for attempt in range(3):
            self.count_request()
            async with asyncio.timeout(timeout):
                response = await self.fetch(url, headers=await self.headers(), **options)
                if response.status not in (429, 500, 502, 503, 504) or attempt == 2:
                    if stream and response.status == 200:
                        return _CatalogResponse(response.body)
                    text = await response.text() if response.status == 200 else ""
                    return SolverResponse(response.status, text)
            await asyncio.sleep(2 ** attempt)

    def solve(self, *args):
        # Pyodide suspends the WASM stack during network I/O without a thread.
        from pyodide.ffi import run_sync
        return run_sync(self.read(*args))

    def range_request(self, event):
        from pyodide.ffi import run_sync
        return run_sync(self._read_range(event))

    async def _read_range(self, event):
        import js
        from pyodide.ffi import to_js
        if self.requests >= 40:
            raise RuntimeError("Range service request limit reached")
        self.count_request()
        if not await self.ensure_access():
            raise RuntimeError("Expired access")
        options = {"method": "POST", "body": json.dumps({**event, "access": self.access}),
                   "headers": {"Content-Type": "application/json", "X-APW-Hands": self.key}}
        request = js.Request.new("https://ranges.internal/run",
                                 to_js(options, dict_converter=js.Object.fromEntries))
        response = await self.ranges.fetch(request)
        if response.status != 200:
            raise RuntimeError("Range service unavailable")
        return json.loads(await response.text())

    def practice(self, method, path, body):
        from pyodide.ffi import run_sync
        return run_sync(self.write_practice(method, path, body))

    async def write_practice(self, method, path, body):
        sessions = re.fullmatch(r"/sessions/\?limit=100&offset=(?:0|[1-9]00)&ordering=-created_at", path)
        totals = re.fullmatch(r"/practice-hands/totals/\?drill=[a-zA-Z0-9_-]+", path)
        if not ((method == "GET" and (path in ("/drills/?with_totals=true", "/tags/") or sessions or totals) and body is None) or
                (method == "POST" and path in ("/drills/", "/tags/") and isinstance(body, dict)) or
                (method == "PATCH" and re.fullmatch(r"/drills/[a-zA-Z0-9_-]+/", path)
                 and isinstance(body, dict))):
            raise RuntimeError("Unsupported practice request")
        options = {} if body is None else {"body": json.dumps(body)}
        self.count_request()
        async with asyncio.timeout(30):
            response = await self.fetch(API_BASE + "/v1/poker/practice" + path, method=method,
                                        headers=await self.headers(), redirect="manual", **options)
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

def _catalog_chunks(stream):
    from pyodide.ffi import run_sync

    reader = stream.getReader()
    try:
        while True:
            result = run_sync(reader.read())
            if result.done:
                return
            if result.value is not None:
                yield result.value.to_bytes()
    finally:
        reader.releaseLock()


def _json_catalog(chunks):
    """Read one subscribed family at a time. Never report a partial catalogue as complete."""
    decoder = json.JSONDecoder()
    text = ""
    state = "start"
    for chunk in codecs.iterdecode(chunks, "utf-8"):
        text = (text + chunk).lstrip()
        while text:
            if state == "start" and text.startswith("["):
                state = "first"
            elif state in ("first", "separator") and text.startswith("]"):
                state = "done"
            elif state == "separator" and text.startswith(","):
                state = "item"
            elif state in ("item", "first") and text.startswith("{"):
                try:
                    family, end = decoder.raw_decode(text)
                except json.JSONDecodeError:
                    if len(text) > 2_000_000:
                        raise RuntimeError("Invalid solver catalogue family") from None
                    break
                yield family
                text = text[end:].lstrip()
                state = "separator"
                continue
            else:
                raise RuntimeError("Invalid solver catalogue")
            text = text[1:].lstrip()
    if state != "done":
        raise RuntimeError("Incomplete solver catalogue")


class _CatalogResponse(SolverResponse):
    def __init__(self, stream):
        super().__init__(200, "")
        self.stream = stream

    def json(self):
        return _json_catalog(_catalog_chunks(self.stream))
