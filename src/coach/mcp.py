"""Use the post-session MCP registry locally with Telegram's authenticated user."""

from __future__ import annotations

import json
import logging
import os
from contextvars import ContextVar
from functools import cache

from mcp.types import ImageContent, TextContent

from src.post_session.live_gtow import LiveGTOW
from src.post_session.access import USER
from src.post_session_mcp import ReviewMCP, register_tools
from src.post_session.argument_errors import ACCESS_HINT, tool_hint

_owner: ContextVar[str] = ContextVar("telegram_coach_owner")
logger = logging.getLogger(__name__)


def _authorized(user_id: int | None) -> bool:
    allowed = os.getenv("APW_ALLOWED_TELEGRAM_ID")
    return (
        type(user_id) is int
        and USER.fullmatch(str(user_id)) is not None
        and (allowed is None or str(user_id) == allowed)
    )


@cache
def _registry() -> ReviewMCP:
    return register_tools(ReviewMCP("Telegram coach"), LiveGTOW(), _owner.get)


async def coach_tools(user_id: int | None) -> list[dict]:
    """Advertise exactly the registered solver functions to the coach."""
    if not _authorized(user_id):
        return []
    return [
        {
            "type": "function",
            "name": tool.name,
            "description": tool.description,
            "parameters": tool.inputSchema,
            "strict": False,
        }
        for tool in await _registry().list_tools()
    ]


async def call_tool(user_id: int | None, name: str, args: dict, *, on_chart=None) -> str:
    """Return MCP structured results or the chart metadata without PNG bytes."""
    if not _authorized(user_id):
        return json.dumps({"status": "access_denied", "reason": ACCESS_HINT})
    token = _owner.set(str(user_id))
    try:
        result = await _registry().call_tool(name, args)
        if isinstance(result, tuple):
            # FastMCP returns (content, structuredContent) for structured tools.
            result = result[0] if name == "query_range_chart" else result[1]
        if isinstance(result, dict):
            return json.dumps(result, ensure_ascii=False)
        text = next(item.text for item in result if isinstance(item, TextContent))
        if name == "query_range_chart" and on_chart:
            for item in result:
                if isinstance(item, ImageContent) and item.mimeType == "image/png":
                    on_chart(text, item.data)
                    break
        return text
    except Exception as exc:
        logger.warning("Coach MCP call failed (%s)", type(exc).__name__)
        return json.dumps({"status": "tool_error", "reason": tool_hint(name, exc)})
    finally:
        _owner.reset(token)
