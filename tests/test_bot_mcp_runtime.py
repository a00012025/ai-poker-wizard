"""Both processes must terminate when one service exits or fails to launch."""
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
        return run((("bot",), ("mcp",)), launch=launch, stop=lambda child: child.terminate())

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
    assert service_commands({}, executable="python") == (bot,)
    with pytest.raises(ValueError, match="APW_OAUTH_JWKS_URL"):
        service_commands({"APW_MCP_RESOURCE": "https://review.example.com/mcp"})
    env = dict.fromkeys(REQUIRED_MCP_ENV, "configured")
    assert service_commands(env, executable="python") == (bot, ("python", "-m", "src.post_session_mcp"))
