"""Reach both batch exporters through the CLI, with a local HTTP boundary."""

import json
import sys
import time
from email.utils import formatdate
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from requests import HTTPError, Response, Timeout

from src.gtow import api, credentials

pytestmark = pytest.mark.integration
FIRST = dict(
    depth=30,
    gametype="MTTGeneral",
    opener="CO",
    defender="BB",
    pot="SRP",
    potBb=5.7,
    line="F-F-F-F-R2.1-F-F-C",
)
SECOND = dict(FIRST, opener="BTN", line="F-F-F-F-F-R2.1-F-C")


def http(code, hint=None):
    response = Response()
    response.status_code = code
    response.url = "https://example.invalid/private"
    if hint is not None:
        response.headers["Retry-After"] = hint
    return response


@pytest.fixture
def batch(monkeypatch, tmp_path):
    # Neither the clock nor the credential provider may reach a live service.
    from scripts import study_flops, study_matchups
    from src.study import access

    waits = []
    monkeypatch.setattr(time, "sleep", waits.append)
    monkeypatch.setattr(access, "sleep", waits.append)
    monkeypatch.setenv("GTOW_USER_ID", "42")
    monkeypatch.setattr(
        credentials,
        "get_synced_credentials",
        lambda uid: SimpleNamespace(access_token="private", client_id="client"),
    )
    monkeypatch.setattr(
        credentials,
        "retry_after_unauthorized",
        lambda *_: pytest.fail("unauthorized report was retried"),
    )
    transport = Mock()
    monkeypatch.setattr(api, "_session", lambda: transport)
    transport.get.side_effect = AssertionError("unexpected lookup")
    monkeypatch.chdir(tmp_path)
    folder = tmp_path / "cloudflare" / "study"
    folder.mkdir(parents=True)
    (tmp_path / "lines.json").write_text(json.dumps([FIRST, SECOND]))
    (folder / "flops-data.json").write_text("{}")

    def run(*args, legacy=False):
        monkeypatch.setattr(
            sys,
            "argv",
            ["study_flops"] if legacy else ["study_matchups", "lines.json", *args],
        )
        (study_flops if legacy else study_matchups).main()

    return SimpleNamespace(
        folder=folder, post=transport.post, get=transport.get, run=run, waits=waits
    )


def test_pending_needs_no_login_baseline_reports_or_output_write(
    batch, monkeypatch, capsys
):
    from src.study import access

    monkeypatch.setattr(
        access, "bootstrap_owner_db_token", lambda: pytest.fail("login")
    )
    monkeypatch.delenv("GTOW_USER_ID")
    (batch.folder / "flops-data.json").unlink()
    target = batch.folder / "matchups.json"
    original = json.dumps([FIRST])
    target.write_text(original)
    batch.run("--pending")
    assert json.loads(capsys.readouterr().out) == [SECOND]
    assert target.read_text() == original
    batch.post.assert_not_called()
    assert not batch.waits


def test_the_two_seats_and_next_matchup_share_one_post_completion_delay(batch):
    starts = []

    def respond(url, **kwargs):
        assert url.endswith("/aggregated-report/")
        query = kwargs["json"]
        assert query == kwargs["params"]
        starts.append(
            (query["preflop_actions"], query["flop_actions"], list(batch.waits))
        )
        return http(204)

    batch.post.side_effect = respond
    batch.run()
    assert starts == [
        (FIRST["line"], "", []),
        (FIRST["line"], "X", [120]),
        (SECOND["line"], "", [120, 120]),
        (SECOND["line"], "X", [120, 120, 120]),
    ]
    assert batch.waits == [120, 120, 120]


@pytest.mark.parametrize("legacy", [False, True])
@pytest.mark.parametrize("hint", [None, "37672", "private"])
def test_both_exporters_stop_at_first_limit_and_only_copy_valid_seconds(
    batch, legacy, hint
):
    batch.post.side_effect = [http(429, hint), AssertionError("retried report")]
    with pytest.raises(RuntimeError, match="429") as stopped:
        batch.run(legacy=legacy)
    assert batch.post.call_count == 1
    assert not batch.waits
    assert "private" not in str(stopped.value)
    if hint == "37672":
        assert "Retry-After" in str(stopped.value) and hint in str(stopped.value)
    else:
        assert "Retry-After" not in str(stopped.value)


@pytest.mark.parametrize("legacy", [False, True])
@pytest.mark.parametrize(
    "failure,reason",
    [
        (http(401), "401"),
        (http(403), "403"),
        (Timeout("private"), "Timeout"),
    ],
)
def test_report_transport_does_not_retry_or_expose_auth_and_transport_errors(
    batch, legacy, failure, reason
):
    batch.post.side_effect = [failure, AssertionError("retried report")]
    with pytest.raises(RuntimeError, match=reason) as stopped:
        batch.run(legacy=legacy)
    assert batch.post.call_count == 1
    assert not batch.waits
    assert "private" not in str(stopped.value)


def test_cached_report_does_not_consume_the_first_slot_and_a_limit_keeps_previous_rows(
    batch,
):
    saved = {
        "tree": "MTTGeneral",
        "groups": {},
        "url": "https://example.invalid/?preflop_actions=" + FIRST["line"],
    }
    (batch.folder / "flops-data.json").write_text(json.dumps({"30-CO-bb": saved}))
    batch.post.side_effect = [http(204), http(429), AssertionError("retried report")]
    with pytest.raises(RuntimeError, match="429"):
        batch.run()
    assert [c.kwargs["json"]["flop_actions"] for c in batch.post.call_args_list] == [
        "X",
        "",
    ]
    assert batch.waits == [120]
    [kept] = json.loads((batch.folder / "matchups.json").read_text())
    assert kept["line"] == FIRST["line"] and kept["oop"]["url"] == saved["url"]
    assert kept["ip"]["status"] == "no_solution"


def test_http_date_preserves_a_delay_longer_than_six_hours(batch, monkeypatch):
    monkeypatch.setattr(time, "time", lambda: 1_700_000_000)
    batch.post.return_value = http(429, formatdate(time.time() + 37672, usegmt=True))
    with pytest.raises(RuntimeError, match="Retry-After.*37672"):
        batch.run()
    assert not batch.waits


def test_manual_collect_uses_the_same_clock_and_propagates_the_actual_limit(batch):
    from src.study.access import report_session
    from src.study.matchups import collect

    limit = http(429, "0")
    batch.post.side_effect = [http(204), limit]
    with pytest.raises(RuntimeError, match="Retry-After.*0"):
        with report_session() as (owner, source):
            assert collect(source, owner, FIRST, False, "BB") == {
                "status": "no_solution"
            }
            try:
                collect(source, owner, FIRST, True, "CO")
            except HTTPError as exc:
                assert exc.response is limit
                raise
    assert batch.waits == [120]


def test_an_interleaved_lookup_does_not_use_or_reset_the_report_slot(batch):
    from src.study.access import report_session

    batch.get.side_effect = [http(204), http(204)]
    batch.post.side_effect = [http(204), http(204)]
    with report_session() as (owner, source):
        for kind in ("game-modes", "aggregated-report", "spot-solution"):
            assert source.fetch(owner, kind, {}) is None
        assert not batch.waits
        assert source.fetch(owner, "aggregated-report", {}) is None
    assert batch.waits == [120]


def test_a_limit_building_depth_examples_never_starts_an_aggregate_request(
    batch, monkeypatch
):
    node = {
        "gametype": "MTTMRonlyGeneral",
        "actions": [{"code": "R2", "freq": 1, "jam": False}],
    }
    (batch.folder / "nodes.json").write_text(json.dumps({"c10-BTN": node}))
    for filename in ("depths.json", "blinds.json"):
        (batch.folder / filename).write_text("{}")
    spot = Mock(
        side_effect=[HTTPError(response=http(429)), AssertionError("retried spot")]
    )
    monkeypatch.setattr(api, "get_spot_solution", spot)
    with pytest.raises(RuntimeError, match="429"):
        batch.run("--depth-examples")
    assert spot.call_count == 1
    batch.post.assert_not_called()
    assert not batch.waits
