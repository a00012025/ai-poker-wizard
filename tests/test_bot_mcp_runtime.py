"""All processes must terminate when one service exits or fails to launch."""
from unittest.mock import Mock

import pytest

from scripts.run_bot_and_mcp import REQUIRED_MCP_ENV, run, service_commands


@pytest.mark.integration
@pytest.mark.parametrize("failure", ["launch", "exit"])
def test_mcp_failure_reaps_children(failure):
    bot = Mock(**{"poll.return_value": None})
    mcp = Mock(**{"poll.return_value": 2})
    second = OSError("MCP failed to launch") if failure == "launch" else mcp
    launch = Mock(side_effect=[bot, second])

    def supervise():
        return run(((("bot",), {}), (("mcp",), {})), launch=launch, stop=lambda child: child.terminate())

    if failure == "launch":
        with pytest.raises(OSError, match="MCP failed to launch"):
            supervise()
    else:
        assert supervise() == 2
        mcp.wait.assert_called_once()
    bot.terminate.assert_called_once()
    bot.wait.assert_called_once()


def test_mcp_only_launches_with_complete_configuration():
    bot = ("python", "-m", "src.main")
    assert service_commands({}, executable="python") == ((bot, {}),)
    with pytest.raises(ValueError, match="APW_OAUTH_JWKS_URL"):
        service_commands({"APW_MCP_RESOURCE": "https://review.example.com/mcp"})
    env = dict.fromkeys(REQUIRED_MCP_ENV, "configured")
    services = service_commands(env, executable="python")
    assert [cmd for cmd, _ in services] == [bot, ("python", "-m", "src.post_session_mcp")]


def test_cloudflare_keeps_distinct_listeners_audiences_and_credentials():
    env = dict.fromkeys(REQUIRED_MCP_ENV, "configured")
    env.update(COMPOSE_PROFILES="cloudflare", APW_ORIGIN_KEY="o" * 32,
               GTOW_SYNC_PEPPER="p" * 32, BOT_TOKEN="private", SUPABASE_ACCESS_TOKEN="private",
               APW_MCP_RESOURCE="https://old.example.com/mcp", SUPABASE_CONN="db")
    services = service_commands(env)
    bot, = (cfg for cmd, cfg in services if cmd[2] == "src.main")
    assert bot["BOT_TOKEN"] == "private" and "APW_ORIGIN_KEY" not in bot
    assert bot["APW_ALLOWED_TELEGRAM_ID"] == env["APW_ALLOWED_TELEGRAM_ID"]
    assert {cfg["APW_MCP_PORT"]: cfg["APW_MCP_RESOURCE"]
            for cmd, cfg in services if cmd[2] == "src.post_session_mcp"} == {
        "8000": "https://old.example.com/mcp", "8002": "https://mcp.ai-poker-wizard.app/mcp"}
    for cmd, cfg in services:
        if cmd[2] == "src.main":
            continue
        assert cfg["SUPABASE_CONN"] == "db" and cfg["POKER_BOT_PROCESS"] == "1"
        assert "private" not in cfg.values()
        if cmd[2] == "uvicorn":
            assert cmd[cmd.index("--port") + 1] == "8001"
            assert cfg["APW_ORIGIN_KEY"] == env["APW_ORIGIN_KEY"]
        else:
            assert "APW_ORIGIN_KEY" not in cfg and "GTOW_SYNC_PEPPER" not in cfg
    assert len(services) == 4


@pytest.mark.parametrize("missing", ["APW_ORIGIN_KEY", "APW_MCP_RESOURCE"])
def test_cloudflare_refuses_partial_service_configuration(missing):
    env = dict.fromkeys(REQUIRED_MCP_ENV, "configured")
    env.update(COMPOSE_PROFILES="cloudflare", APW_ORIGIN_KEY="o" * 32)
    del env[missing]
    with pytest.raises(ValueError, match=missing):
        service_commands(env)
