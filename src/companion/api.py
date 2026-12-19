"""Device-authorized, post-session companion origin behind the Cloudflare Worker."""
import asyncio
import hashlib
import hmac
import json
import logging
import os
import re
import secrets
from contextlib import asynccontextmanager

from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import JSONResponse
from starlette.routing import Route

from src.database import Database
from src.gtow.token_sync import get_sync_pepper
from src.gtow.cache import operation_cache
from src.companion import library, training, study
from src.companion.errors import InputError

ROUTES = {
    training: ("training", "training/start", "training/sync", "training/change",
               "drills/template", "drills/preview", "drills/create"),
    study: ("study/analyze", "study/followup"),
    library: ("library", "library/save", "library/delete"),
}
HANDLERS = {path: service.handle for service, paths in ROUTES.items() for path in paths}
log = logging.getLogger(__name__)
WAIT_SECONDS = 12
RESULT = "operations/result"


async def run_operation(pool, uid, path, body):
    with operation_cache():
        return await asyncio.wait_for(HANDLERS[path](pool, uid, "/" + path, body), timeout=240)


async def browser_operation(state, uid, path, body):
    """Long solves can outlast an extension worker fetch. Resume without replaying."""
    pending = state.pending
    if path == RESULT:
        key = (uid, str(body.get("ticket")))
        if key not in pending:
            return response({"error": "查詢已結束，請重新操作"}, 404)
        task = pending[key]
    else:
        if sum(owner == uid for owner, _ in pending) >= 3:
            return response({"error": "請先等候進行中的查詢完成"}, 429)
        key = (uid, secrets.token_urlsafe(24))
        task = asyncio.create_task(run_operation(state.pool, uid, path, body))
        pending[key] = task

        def discard(finished):
            if not finished.cancelled():
                finished.exception()
            asyncio.get_running_loop().call_later(90, pending.pop, key, None)

        task.add_done_callback(discard)
    done, _ = await asyncio.wait({task}, timeout=WAIT_SECONDS)
    if not done:
        return response({"ticket": key[1]}, 202)
    pending.pop(key, None)
    return response(task.result())


def response(data, status=200):
    return JSONResponse(data, status_code=status, headers={"Cache-Control": "no-store"})


async def device_user(pool, authorization):
    match = re.fullmatch(r"Device ([A-Za-z0-9_-]{32,128})", authorization)
    if not match:
        return None
    digest = hmac.new(get_sync_pepper().encode(), f"device:v1:{match[1]}".encode(),
                      hashlib.sha256).hexdigest()
    return await pool.fetchval(
        "SELECT user_id FROM gtow_sync_devices WHERE credential_hash=$1 AND revoked_at IS NULL",
        digest)


async def dispatch(request: Request):
    origin = os.environ["APW_ORIGIN_KEY"].encode()
    if len(origin) < 32 or not hmac.compare_digest(
            request.headers.get("x-apw-origin", "").encode(), origin):
        return response({"error": "未授權的來源"}, 401)
    pool = request.app.state.pool
    path = request.path_params["path"]
    try:
        payload = bytearray()
        async for chunk in request.stream():
            if len(payload) + len(chunk) > 65536:
                return response({"error": "請縮短輸入內容"}, 413)
            payload.extend(chunk)
        body = json.loads(payload)
        if not isinstance(body, dict):
            raise ValueError
        if path == "cron" and os.getenv("APW_CRON_ENABLED") == "1":
            from src.scheduled_jobs import enqueue
            return response({"queued": await enqueue(pool, body.get("job"), body.get("scheduled_at"))})
        if path != RESULT and path not in HANDLERS:
            return response({"error": "找不到功能"}, 404)
        uid = await device_user(pool, request.headers.get("authorization", ""))
        if not uid:
            return response({"error": "請重新配對此裝置"}, 401)
        return await browser_operation(request.app.state, uid, path, body)
    except InputError as exc:
        return response({"error": str(exc)}, 400)
    except ValueError:
        return response({"error": "請確認輸入內容與手牌格式"}, 400)
    except LookupError as exc:
        if str(exc) == "找不到收藏":
            return response({"error": "找不到收藏"}, 404)
        log.error("Companion lookup failed (%s)", type(exc).__name__)
    except Exception as exc:
        log.error("Companion operation failed (%s)", type(exc).__name__)
    return response({"error": "服務暫時無法使用，請確認 GTOW 登入後重試"}, 503)


def create_app(pool=None):
    @asynccontextmanager
    async def lifespan(app):
        db = Database()
        if pool is None:
            get_sync_pepper()
            if len(os.environ["APW_ORIGIN_KEY"]) < 32:
                raise RuntimeError("Invalid origin key")
            await db.connect()
        app.state.pool = pool if pool is not None else db.pool
        app.state.pending = {}
        try:
            yield
        finally:
            tasks = list(app.state.pending.values())
            for task in tasks:
                task.cancel()
            await asyncio.gather(*tasks, return_exceptions=True)
            if db.pool:
                await db.pool.close()

    return Starlette(routes=[Route("/v1/{path:path}", dispatch, methods=["POST"])], lifespan=lifespan)
