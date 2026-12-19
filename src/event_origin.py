"""ASGI entry for authenticated Cloudflare queue deliveries and extension requests."""
import asyncio
from contextlib import asynccontextmanager
import hmac
import json
import logging
import os

from starlette.applications import Starlette
from starlette.responses import Response, StreamingResponse
from starlette.routing import Route

from src import main
from src.companion import api
from src.gtow.cache import operation_cache
from src.poker_session import PokerSession
from src.telegram_bot.bot import PokerWizardBot
from src.telegram_webhook import handle_update

log = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app):
    if len(os.environ["APW_ORIGIN_KEY"]) < 32:
        raise RuntimeError("Missing origin authentication")
    os.environ["POKER_BOT_PROCESS"] = "1"
    api.get_sync_pepper()
    await main.db.connect()
    session = PokerSession(db=main.db)
    try:
        await main.db.check_tables()
        wizard = PokerWizardBot(session_manager=session, db=main.db)
        application = wizard.setup_handlers()
        async with application:
            app.state.pool = main.db.pool
            app.state.wizard = wizard
            app.state.application = application
            yield
    finally:
        await session.aclose()
        await main.db.close()


async def consume(state, payload):
    with operation_cache():
        if payload["kind"] == "telegram":
            await handle_update(state.pool, state.application, state.wizard, payload["update"])
        elif payload["kind"] == "operation":
            await api.execute_operation(state.pool, payload["ticket"])
        else:
            await main.process_event(state.application, payload)


async def receipt(state, payload):
    # Keep the tunnel open during batch work. Only the final OK acknowledges delivery.
    task = asyncio.create_task(consume(state, payload))
    try:
        while not task.done():
            yield b"\n"
            await asyncio.wait([task], timeout=20)
        await task
        yield b"OK"
    except Exception as exc:
        log.error("Event %s failed (%s)", payload["kind"], type(exc).__name__)
        yield b"ERROR"
    finally:
        if not task.done():
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)


async def events(request):
    secret = os.environ["APW_ORIGIN_KEY"].encode()
    if len(secret) < 32 or not hmac.compare_digest(
            request.headers.get("x-apw-origin", "").encode(), secret):
        return Response(status_code=401)
    data = bytearray()
    async for chunk in request.stream():
        if len(data) + len(chunk) > 131072:
            return Response(status_code=413)
        data.extend(chunk)
    try:
        payload = json.loads(data)
    except ValueError:
        return Response(status_code=400)
    if not isinstance(payload, dict) or payload.get("kind") not in (
            "telegram", "ingest", "cron", "operation"):
        return Response(status_code=400)
    return StreamingResponse(receipt(request.app.state, payload), media_type="text/plain",
                             headers={"Cache-Control": "no-store, no-transform"})


def create_app():
    return Starlette(lifespan=lifespan, routes=[
        Route("/v1/events", events, methods=["POST"]),
        Route("/v1/{path:path}", api.dispatch, methods=["POST"]),
    ])
