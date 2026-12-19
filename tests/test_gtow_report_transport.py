"""Aggregate reports use the same scoped identity as ordinary solver calls."""

from unittest.mock import Mock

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
