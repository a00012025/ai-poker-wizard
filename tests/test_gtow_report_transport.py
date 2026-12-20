"""Aggregate reports use the same scoped identity as ordinary solver calls."""

from unittest.mock import Mock

import pytest
from requests import Timeout

from src.gtow import api


def test_report_posts_matching_query_and_json_with_scoped_credentials(monkeypatch):
    transport = Mock()
    monkeypatch.setattr(api, "_session", lambda: transport)
    transport.post.return_value.status_code = 200
    url = f"{api.API_BASE}/v4/aggregated-report/"
    params = {"depth": 20.125, "board": "Jd7h4d", "flop_actions": "X-R1.8-C", "stacks": ""}
    with api.token_scope("access", "browser", 42):
        response = api._get_with_retry(url, params, timeout=30, post_json=True)

    assert response.status_code == 200
    transport.post.assert_called_once_with(
        url, params=params, json=params, timeout=30,
        headers={"authorization": "Bearer access", "gwclientid": "browser"},
    )


@pytest.mark.parametrize("as_report", [True, False])
def test_opt_in_single_attempt_does_not_disable_the_next_interactive_retry(monkeypatch, as_report):
    transport = Mock()
    monkeypatch.setattr(api, "_session", lambda: transport)
    monkeypatch.setattr(api.time, "sleep", lambda _: None)
    transport.post.side_effect = [Timeout("batch"), Timeout("report"), Mock(status_code=200)]
    transport.get.side_effect = [Timeout("spot"), Mock(status_code=200)]
    with api.token_scope("access", "browser", 42):
        with pytest.raises(Timeout, match="batch"):
            api._get_with_retry("https://example.invalid", {}, post_json=True, retry=False)
        assert transport.post.call_count == 1
        assert api._get_with_retry("https://example.invalid", {}, post_json=as_report).status_code == 200
        assert api.current_identity() == ("access", "browser", 42)
    assert (transport.post if as_report else transport.get).call_count == (3 if as_report else 2)
