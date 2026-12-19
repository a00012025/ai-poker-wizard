import asyncio
import pytest

from src.gtow.api import request_scope
from src.post_session.live_gtow import _fetch_for_user


def test_live_queries_bind_to_worker_owner_only(monkeypatch):
    from src.gtow.worker import SolverResponse
    calls = []
    def solve(url, params, timeout, post_json):
        calls.append((url, params, post_json))
        return SolverResponse(200, '{"actions":[]}')

    with request_scope(19, solve):
        monkeypatch.setenv("GTOW_USER_ID","42")
        with pytest.raises(PermissionError):
            _fetch_for_user(19, "next-actions", {})
        monkeypatch.delenv("GTOW_USER_ID")
        with pytest.raises(PermissionError):
            _fetch_for_user(42, "next-actions", {})
        assert _fetch_for_user(19, "next-actions", {"depth": 25}) == {"actions":[]}
    assert calls == [("https://api.gtowizard.com/v4/game-points/next-actions/", {"depth":25}, False)]


def test_live_dispatch_does_not_echo_input_or_credentials():
    from src.worker_nodes import dispatch
    async def fetch(*args, **kwargs):
        pytest.fail("unexpected network")

    event = {"uid": 19, "access": "", "path": "mcp/normalize_preflop_node",
             "body": {"players_at_table": 6, "effective_bb": 25, "acting_position": "CO", "first_in": True}}
    status, data = asyncio.run(dispatch(event, fetch, None))
    assert status == 200 and data["result"]["spot"]["preflop_actions"] == "F-F-F-F"
    event["body"]["players_at_table"] = "private-data"
    status, data = asyncio.run(dispatch(event, fetch, None))
    assert status == 400 and "private-data" not in str(data)


def test_deploy_rejects_invalid_wheel(monkeypatch):
    from scripts import deploy_nodes
    import httpx
    monkeypatch.setattr(httpx.Client, "send", lambda self, request, **kw:
                        httpx.Response(200, content=b"bad", request=request))
    with pytest.raises(ValueError, match="wheel"):
        deploy_nodes.vendor()
