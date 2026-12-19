"""Authenticated MCP node requests. No database or persistent credentials."""
import asyncio
from src.gtow.api import request_scope
from src.gtow.worker import Provider
from src.post_session.worker_nodes import call
from src.worker_io import Services


async def dispatch(event, fetch, env):
    uid = event["uid"]
    provider = Provider(fetch, event["access"])
    try:
        if not event["path"].startswith("mcp/"):
            raise ValueError
        async with asyncio.timeout(90):
            with request_scope(uid, provider.solve):
                result = call(event["path"][4:], uid, event["body"], client=Services(fetch, env).client)
                return 200, {"result": result}
    except ValueError:
        return 400, {"error": "Invalid solver parameters"}
    except Exception:
        return 503, {"error": "Solver unavailable"}
