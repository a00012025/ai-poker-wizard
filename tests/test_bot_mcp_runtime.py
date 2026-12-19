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


def test_event_and_mcp_separate_secrets_and_no_legacy_listener():
    env = dict.fromkeys(REQUIRED_MCP_ENV, "configured")
    env.update(APW_ORIGIN_KEY="o" * 32, BOT_TOKEN="bot",
               GTOW_SYNC_PEPPER="p" * 32, SUPABASE_ACCESS_TOKEN="deployment",
               APW_MCP_RESOURCE="https://mcp.ai-poker-wizard.app/mcp", SUPABASE_CONN="db")
    (api, app_env), (mcp, review_env) = service_commands(env)
    assert "src.event_origin:create_app" in api
    assert "src.post_session_mcp" in mcp
    assert app_env["BOT_TOKEN"] == "bot" and "SUPABASE_ACCESS_TOKEN" not in app_env
    assert app_env["APW_ORIGIN_KEY"] == env["APW_ORIGIN_KEY"]
    assert review_env["APW_MCP_PORT"] == "8002"
    assert all(key not in review_env for key in (
        "BOT_TOKEN", "GTOW_SYNC_PEPPER", "APW_ORIGIN_KEY", "SUPABASE_ACCESS_TOKEN"))


@pytest.mark.parametrize("missing", ["APW_ORIGIN_KEY", "APW_MCP_RESOURCE"])
def test_refuses_partial_configuration(missing):
    env = dict.fromkeys(REQUIRED_MCP_ENV, "configured")
    env.update(APW_ORIGIN_KEY="o" * 32)
    del env[missing]
    with pytest.raises(ValueError, match=missing):
        service_commands(env)
