"""Authenticated MCP node requests. No database or persistent credentials."""
import asyncio
from pydantic import ValidationError

from src.gtow.api import request_scope
from src.gtow.worker import Provider
from src.post_session.argument_errors import tool_hint, ToolHint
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
    except ValueError as exc:
        if isinstance(exc, (ValidationError, ToolHint)):
            return 400, {"error": tool_hint(event["path"][4:], exc)}
        return 400, {"error": "Invalid solver parameters. Check the tool schema in tools/list before retrying."}
    except TimeoutError:
        return 503, {"error": "Solver timed out", "code": "timeout"}
    except PermissionError:
        return 503, {"error": "Solver access denied", "code": "access_denied"}
    except Exception:
        return 503, {"error": "Solver unavailable"}
