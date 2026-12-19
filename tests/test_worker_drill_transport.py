import asyncio

import pytest

from src.gtow.api import request_scope
from src.gtow.worker import Provider
from src.training.drill_service import GTOWDrillClient
from src.training.queue_solver import scoped_drill_url


class Practice:
    def solve(self, *args):
        pytest.fail("Unexpected solver call")

    def practice(self, method, path, body):
        assert method == "GET" and path == "/drills/?with_totals=true"
        return [{"id": "test"}]


def test_drill_binding_rechecks_identity_at_use():
    provider = Practice()
    client = GTOWDrillClient(7, "")
    with request_scope(7, provider.solve):
        assert client.list_drills() == [{"id": "test"}]
    with request_scope(8, provider.solve), pytest.raises(PermissionError):
        client.list_drills()


def test_worker_queue_mismatched_owner_rejected_without_thread(monkeypatch):
    def blocked(*a, **kw):
        pytest.fail("Unexpected thread")

    monkeypatch.setattr(asyncio, "to_thread", blocked)
    with request_scope(7, Practice().solve):
        assert asyncio.run(scoped_drill_url([], None, 7)) is None
        with pytest.raises(PermissionError):
            asyncio.run(scoped_drill_url([{"spot_leaf": "RFI"}], None, 8))


def test_practice_worker_restricts_totals_and_tags():
    from types import SimpleNamespace

    calls = []

    async def fake(url, **kw):
        calls.append((url, kw["method"]))

        async def text():
            return "{}"

        return SimpleNamespace(status=200, text=text)

    p = Provider(fake, dict(token="fixture", expiry=10**15))
    for method, path, body in [
        ("GET", "/practice-hands/totals/?drill=abc-12", None),
        ("GET", "/tags/", None),
        ("POST", "/tags/", {"name": "BB"}),
    ]:
        asyncio.run(p.write_practice(method, path, body))
    with pytest.raises(RuntimeError):
        asyncio.run(p.write_practice("GET", "/practice-hands/totals/?drill=abc&foo=1", None))
    assert len(calls) == 3


@pytest.mark.integration
def test_personal_multi_depth_preflop_creates_once_after_complete_range():
    import json
    from src.companion.training import worker_drill
    from src.gtow.worker import SolverResponse
    from tests.regression.test_drill_hand_selector import _solution

    hand_id = "f253acc2-5b44-464e-b4f5-1542d6fde9b6"
    body = {"hand": hand_id, "id": f"hds:{hand_id}:preflop:0"}
    calls, saved = [], []

    def solve(url, params, timeout, post):
        if "/hand-history/" in url:
            result = dict(
                id=hand_id,
                players_dealt=3,
                players=[dict(position="BB", is_hero=True, hand="Tc9d", stack=20)],
                game_analysis={
                    "game_points": [
                        dict(
                            real_game={"current_street": {"type": "PREFLOP"}},
                            real_game_action={"position": pos, "code": code},
                        )
                        for pos, code in [("BTN", "R2"), ("SB", "F"), ("BB", "C")]
                    ]
                },
            )
        else:
            calls.append((url, params["depth"], params["preflop_actions"]))
            if "next-actions" in url:
                result = {
                    "next_actions": {
                        "available_actions": [
                            {"action": {"code": c}} for c in ("R2", "R2.5", "R3", "RAI")
                        ]
                    }
                }
            else:
                result = _solution({"AA": 1}, hero_position="BB")
        return SolverResponse(200, json.dumps(result))

    def practice(method, path, data):
        assert len(calls) == 60
        if method == "GET":
            return []
        saved.append(data["settings"])
        return {"id": "new"}

    def step():
        with request_scope(7, solve):
            return asyncio.run(worker_drill(7, "drills/create", body, practice))

    body.update(json.loads(json.dumps(step())))
    assert not saved and len(calls) == 30
    assert "_range" in body and "strategy" not in str(body)
    assert step()["url"].startswith("https://app.gtowizard.com/")
    assert len(set(calls)) == 60 and len(saved) == 1
    assert "T9o" in saved[0]["fh_groups"].split(",")


def test_service_batches_replay_without_sharing_provider_cache(monkeypatch):
    import json
    from src.training.drill_shortcut_ranges import apply_shortcut_hand_groups
    from src.worker_ranges import dispatch
    from tests.regression.test_drill_shortcut_ranges import url
    from tests.regression.test_drill_hand_selector import _solution
    from src.gtow.worker import SolverResponse

    link = url("vsSRP", "BB", "CO,BTN", "10.125,12.125,14.125,17.125,20.125,25.125")
    counts = []

    def solve(url, params, timeout, post):
        counts[-1] += 1
        if "next-actions" in url:
            result = {
                "next_actions": {
                    "available_actions": [
                        {"action": {"code": c}} for c in ("R2", "R2.5", "R3", "RAI")
                    ]
                }
            }
        else:
            result = _solution({"AA": 1}, hero_position="BB")
        return SolverResponse(200, json.dumps(result))

    monkeypatch.setattr(Provider, "solve", staticmethod(solve))

    class Parent(Practice):
        ranges = True

        def range_request(self, event):
            counts.append(0)
            assert event["uid"] == 7
            status, result = asyncio.run(
                dispatch({**event, "access": {"token": "fixture"}}, solve, None)
            )
            assert status == 200
            return json.loads(json.dumps(result))

    with request_scope(7, Parent().solve):
        result = apply_shortcut_hand_groups(link, solution_loader=solve, required_hands=["72o"])
    assert counts == [30, 30]
    assert "72o" in result


def test_unlinked_worker_can_read_local_archive_without_threads(monkeypatch):
    import sys
    from src.gtow.api import provider_call

    monkeypatch.setattr(sys, "platform", "emscripten")
    monkeypatch.setattr(asyncio, "to_thread", lambda *a, **kw: pytest.fail("Unexpected thread"))
    assert asyncio.run(provider_call(str, 7)) == "7"


def test_batch_private_tag_reused_only_with_same_caller():

    calls = []

    def practice(method, path, body):
        calls.append(method)
        return [] if method == "GET" else {"id": "private"}

    class Delivery:
        def solve(self, *args):
            pytest.fail("solver access")

    Delivery.practice = staticmethod(practice)
    client = GTOWDrillClient(7, "")
    with request_scope(7, Delivery().solve):
        for _ in range(12):
            assert client.ensure_tag("RFI") == "private"
    with request_scope(8, Delivery().solve), pytest.raises(PermissionError):
        client.ensure_tag("RFI")
    assert calls == ["GET", "POST"]
