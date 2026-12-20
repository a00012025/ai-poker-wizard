"""Authenticated MCP node requests. No database or persistent credentials."""
import asyncio
from pydantic import ValidationError

from src.gtow.api import request_scope
from src.gtow.worker import Provider
from src.post_session.worker_nodes import call
from src.worker_io import Services


def _argument_error(exc: ValidationError) -> str:
    # Only expose declared argument/field names. Extra keys and position-map
    # keys are caller input, as are the values in the default traceback.
    hints = []
    for error in exc.errors(include_input=False, include_context=False, include_url=False)[:3]:
        path = error["loc"]
        if error["type"] in {"unexpected_keyword_argument", "extra_forbidden"}:
            path = path[:-1]
        field = ".".join(map(str, path[:2])) or "arguments"
        reason = error["msg"].removeprefix("Value error, ")
        if error["type"] == "string_pattern_mismatch" and path[-1:] == ("board",):
            reason = "Use rank and suit pairs such as AsKd2h, or omit board for preflop."
        hints.append(f"{field}: {reason}")
    return "Invalid solver parameters. " + " | ".join(hints)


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
        if isinstance(exc, ValidationError) and exc.title == "NodeTools." + event["path"][4:]:
            return 400, {"error": _argument_error(exc)}
        return 400, {"error": "Invalid solver parameters"}
    except Exception:
        return 503, {"error": "Solver unavailable"}
