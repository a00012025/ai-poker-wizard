"""Export static Worker discovery data from the registered FastMCP server."""
import asyncio
import json

from mcp.server.auth.provider import TokenVerifier
from mcp.shared.version import SUPPORTED_PROTOCOL_VERSIONS

from src.post_session.live_gtow import LiveGTOW
from src.post_session.worker_nodes import TOOLS
from src.post_session.study_tools import RESOURCE_WORKFLOWS
from src.post_session_mcp import _coaching_guide, build_server, search_strategy_articles, search_strategy_videos


class _OfflineVerifier(TokenVerifier):
    async def verify_token(self, token):
        raise RuntimeError("Catalog generation cannot authenticate users")


def _no_queries(*args, **kwargs):
    raise RuntimeError("Catalog generation cannot query the solver")


async def _metadata():
    server = build_server(LiveGTOW(fetch=_no_queries), _OfflineVerifier(),
                          "https://issuer.example", "https://review.example/mcp")
    options = server._mcp_server.create_initialization_options()
    resources = await server.list_resources()
    contents = {}
    for resource in resources:
        part, = await server.read_resource(resource.uri)
        if not isinstance(part.content, str):
            raise ValueError("Worker discovery requires text resources")
        contents[str(resource.uri)] = part.content

    def serialize(items):
        return [item.model_dump(mode="json", by_alias=True, exclude_none=True) for item in items]

    tools = {tool["name"]: tool for tool in serialize(await server.list_tools())}
    article_search = tools.pop(search_strategy_articles.__name__)
    video_search = tools.pop(search_strategy_videos.__name__)
    return {
        "instructions": options.instructions,
        "serverInfo": {"name": options.server_name, "version": options.server_version},
        "protocolVersions": sorted(SUPPORTED_PROTOCOL_VERSIONS, reverse=True),
        "tools": list(tools.values()),
        "strategy": {"tool": article_search, "video": video_search, "workflows": RESOURCE_WORKFLOWS},
        "nodeTools": sorted(TOOLS),
        "resources": serialize(resources),
        "contents": contents,
        "guide": _coaching_guide(),
    }


def catalog() -> dict:
    return asyncio.run(_metadata())


if __name__ == "__main__":
    print(json.dumps(catalog(), ensure_ascii=False, allow_nan=False, separators=(",", ":")))
