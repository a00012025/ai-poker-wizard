"""Device-authorized, post-session companion origin behind the Cloudflare Worker."""
import asyncio
import hashlib
import hmac
import json
import logging
import os
import re

from starlette.requests import Request
from starlette.responses import JSONResponse

from src.gtow.token_sync import get_sync_pepper
from src.gtow.cache import operation_cache
from src.companion import training, study, operations
from src.companion.errors import InputError

HANDLERS = {"training": training.handle}
for path in operations.FIELDS:
    HANDLERS[path] = study.handle if path.startswith("study/") else training.handle
log = logging.getLogger(__name__)


async def run_operation(pool, uid, path, body):
    with operation_cache():
        return await asyncio.wait_for(HANDLERS[path](pool, uid, "/" + path, body), timeout=240)


async def execute_operation(pool, ticket: str):
    await operations.execute(pool, ticket, run_operation)


def response(data, status=200):
    return JSONResponse(data, status_code=status, headers={"Cache-Control": "no-store"})


def device_digest(authorization):
    match = re.fullmatch(r"Device ([A-Za-z0-9_-]{32,128})", authorization)
    if not match:
        return None
    return hmac.new(get_sync_pepper().encode(), f"device:v1:{match[1]}".encode(),
                    hashlib.sha256).hexdigest()


async def device_user(pool, digest):
    if not digest:
        return None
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
        if path not in HANDLERS:
            return response({"error": "找不到功能"}, 404)
        digest = device_digest(request.headers.get("authorization", ""))
        uid = await device_user(pool, digest)
        if not uid:
            return response({"error": "請重新配對此裝置"}, 401)
        if path not in operations.FIELDS:
            return response(await run_operation(pool, uid, path, body))
        ticket = await operations.submit(pool, uid, digest, path, body)
        if not ticket:
            return response({"error": "請先等候進行中的查詢完成"}, 429)
        queued = response({"ticket": ticket}, 202)
        queued.headers["X-APW-Enqueue"] = "1"
        return queued
    except InputError as exc:
        return response({"error": str(exc)}, 400)
    except ValueError:
        return response({"error": "請確認輸入內容與手牌格式"}, 400)
    except Exception as exc:
        log.error("Companion operation failed (%s)", type(exc).__name__)
    return response({"error": "服務暫時無法使用，請確認 GTOW 登入後重試"}, 503)
