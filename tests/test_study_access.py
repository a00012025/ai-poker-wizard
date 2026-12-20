"""Offline contracts shared by the preflop exporters."""

import pytest
from requests import HTTPError, Response

from src.post_session.live_gtow import LiveGTOW, ProviderAccessDenied
from src.study import access


def http_error(status):
    response = Response()
    response.status_code = status
    return HTTPError("private URL", response=response)


def test_single_batch_stops_on_first_429_without_waiting_or_retrying(monkeypatch):
    calls = []

    def fetch(owner, endpoint, params):
        calls.append(params["preflop_actions"])
        if len(calls) == 1:
            raise http_error(429)
        pytest.fail("rate-limited call repeated")

    monkeypatch.setenv("GTOW_USER_ID", "42")
    monkeypatch.setattr(access, "sleep", lambda _: pytest.fail("unexpected cooldown"))
    monkeypatch.setattr(access, "LiveGTOW", lambda: LiveGTOW(fetch))
    request = access.preflop_client(interval=20, stop_on_429=True)
    with pytest.raises(RuntimeError, match="HTTP 429") as error:
        request({"preflop_actions": "R2-F"})
    assert "private" not in str(error.value)
    assert calls == ["R2-F"]


@pytest.mark.parametrize("retry_after, interval, delay", [("1", 5, 5), ("13", 5, 13), ("9", 20, 20), ("58", 20, 58)])
def test_preflop_retries_the_same_spot_then_spaces_the_next_request(
    retry_after, interval, delay, monkeypatch
):
    calls, waits = [], []
    limit = http_error(429)
    limit.response.headers["Retry-After"] = retry_after

    def fetch(owner, endpoint, params):
        calls.append((owner, endpoint, params))
        if len(calls) == 1:
            raise limit
        if len(calls) == 2:
            return {"matched": True}
        raise ProviderAccessDenied("private response")

    monkeypatch.setenv("GTOW_USER_ID", "42")
    monkeypatch.setattr(access, "sleep", waits.append)
    monkeypatch.setattr(access, "LiveGTOW", lambda: LiveGTOW(fetch))
    request = access.preflop_client(**({"interval": interval} if interval != 5 else {}))
    query = {"preflop_actions": "", "depth": 30.125, "board": "As7c2h"}
    assert request(query) == {"matched": True}
    assert query["board"] == "As7c2h"
    with pytest.raises(RuntimeError, match="403") as error:
        request({"depth": 30.125, "preflop_actions": "F"})
    assert "private response" not in str(error.value)
    assert waits == [delay, interval]
    empty = dict(board="", flop_actions="", turn_actions="", river_actions="")
    assert calls == [
        (42, "spot-solution", dict(empty, depth=30.125, preflop_actions=line))
        for line in ("", "", "F")
    ]


def test_preflop_requires_an_identified_owner_even_when_bootstrap_succeeds(monkeypatch):
    monkeypatch.delenv("GTOW_USER_ID", raising=False)
    monkeypatch.setattr(access, "bootstrap_owner_db_token", lambda: True)
    with pytest.raises(RuntimeError, match="owner"):
        access.preflop_client()


@pytest.mark.parametrize(
    "failure, expected",
    [
        (http_error(401), "HTTP 401"),
        (HTTPError("private URL"), "HTTP unknown"),
        (ValueError("private body"), "ValueError"),
    ],
)
def test_preflop_errors_do_not_include_provider_content(failure, expected, monkeypatch):
    def fail(*args):
        raise failure

    monkeypatch.setenv("GTOW_USER_ID", "42")
    monkeypatch.setattr(access, "LiveGTOW", lambda: LiveGTOW(fail))
    with pytest.raises(RuntimeError, match=expected) as error:
        access.preflop_client()({"preflop_actions": ""})
    assert "private" not in str(error.value)
