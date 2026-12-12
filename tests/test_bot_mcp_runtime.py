"""The combined container must supervise both long-running services."""

from unittest.mock import Mock

import pytest


pytestmark = pytest.mark.integration


def test_mcp_failure_stops_bot_and_fails_container():
    from scripts.run_bot_and_mcp import run

    bot = Mock()
    bot.poll.return_value = None
    bot.wait.return_value = 0
    mcp = Mock()
    mcp.poll.return_value = 2
    mcp.wait.return_value = 2
    launch = Mock(side_effect=[bot, mcp])

    status = run(
        commands=(("bot",), ("mcp",)), launch=launch,
        stop=lambda child: child.terminate(), delay=lambda _: None,
    )

    assert status != 0
    bot.terminate.assert_called_once()
    bot.wait.assert_called_once()
    mcp.wait.assert_called_once()


def test_second_service_launch_failure_stops_first():
    from scripts.run_bot_and_mcp import run

    bot = Mock()
    bot.poll.return_value = None
    launch = Mock(side_effect=[bot, OSError("MCP failed to launch")])

    with pytest.raises(OSError, match="MCP failed to launch"):
        run(commands=(("bot",), ("mcp",)), launch=launch,
            stop=lambda child: child.terminate())

    bot.terminate.assert_called_once()
    bot.wait.assert_called_once()


def test_unconfigured_mcp_launches_bot_only():
    from scripts.run_bot_and_mcp import service_commands

    commands = service_commands({}, executable="python")

    assert commands == (("python", "-m", "src.main_gemini"),)


def test_partial_mcp_configuration_fails_loudly():
    from scripts.run_bot_and_mcp import service_commands

    with pytest.raises(ValueError, match="APW_OAUTH_JWKS_URL"):
        service_commands({"APW_MCP_RESOURCE": "https://review.example.com/mcp"},
                         executable="python")


def test_complete_mcp_configuration_launches_both_services():
    from scripts.run_bot_and_mcp import REQUIRED_MCP_ENV, service_commands

    commands = service_commands({name: "configured" for name in REQUIRED_MCP_ENV},
                                executable="python")

    assert commands == (
        ("python", "-m", "src.main_gemini"),
        ("python", "-m", "src.post_session_mcp"),
    )
