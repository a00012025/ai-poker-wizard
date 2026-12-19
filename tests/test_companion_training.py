"""Companion views must never borrow the owner's history or drills."""
import asyncio
from datetime import date, datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.companion.training import handle
from src.training import drill_service, queue_solver

pytestmark = pytest.mark.integration
HAND = "f253acc2-5b44-464e-b4f5-1542d6fde9b6"


def request(pool, path, **body):
    return asyncio.run(handle(pool, 84, path, body))


def test_progress_only_reads_signed_in_users_history():
    assigned = date(2024, 2, 2)
    rows = [dict(number=1, assigned_on=assigned, node=node, hands=50, score=.92,
                 finished_at=datetime(2024, 2, 2, tzinfo=timezone.utc), url=None,
                 scope=None, started_at=None, carried_hands=0, drill_id="private-id")
            for node in ("bb", "ip_blinds")]

    async def fetch(query, uid):
        return rows if uid == 84 else []

    result = request(SimpleNamespace(fetch=fetch), "/training", uid=3)
    assert result["slots"] == [] and result["number"] == 2
    assert result["history"][0]["slots"][0]["score"] == .92
    assert result["schedule"][0]["done"]
    assert "private-id" not in str(result)


@pytest.mark.parametrize("body", [
    dict(number=1, slot=0, old="bb", node="ip_blinds"),
    dict(number=1, slot=-1, old="bb", node="rfi"),
    dict(number=1, slot=True, old="bb", node="rfi"),
])
def test_change_rejects_invalid_slot_or_topic_before_writes(body):
    with pytest.raises(ValueError):
        request(SimpleNamespace(), "/training/change", **body)


def test_drill_creation_uses_actor_and_server_template(monkeypatch):
    drills = []

    def ensure(client, url, name, **kwargs):
        drills.append((client.user_id, url, kwargs["preserve_name"]))

    monkeypatch.setattr(drill_service.GTOWDrillClient, "ensure_drill", ensure)
    pool = SimpleNamespace(fetchval=AsyncMock(return_value="fake"))
    created = request(pool, "/drills/template", node="bb", uid=1, url="https://example.org")
    assert created["url"].startswith("https://app.gtowizard.com/")
    assert drills == [(84, created["url"], True)]


def test_shared_hand_revalidates_decision_with_current_user(monkeypatch):
    def load(uid, token):
        def detail(hand_id):
            if uid != 84 or hand_id != HAND:
                return None
            return dict(id=HAND, players_dealt=3,
                        players=[dict(position="BB", is_hero=True, hand="Tc9d", stack=20)],
                        game_analysis={"game_points": [
                            dict(real_game={"current_street": {"type": "PREFLOP"}},
                                 real_game_action={"position": pos, "code": code})
                            for pos, code in [("BTN", "R2"), ("SB", "F"), ("BB", "C")]
                        ]})
        return detail

    monkeypatch.setattr(queue_solver, "_user_detail_loader", load)
    pool = SimpleNamespace(fetchval=AsyncMock(return_value="fake"))
    response = request(pool, "/drills/preview", hand=HAND)
    assert len(response["options"]) == 1
    with pytest.raises(ValueError):
        request(pool, "/drills/create", hand=HAND, id="forged")


def test_empty_history_sync_and_stale_change_never_start_training():
    pool = SimpleNamespace(fetchval=AsyncMock(return_value="fake"), fetch=AsyncMock(return_value=[]))
    assert request(pool, "/training/sync")["slots"] == []
    with pytest.raises(ValueError):
        request(pool, "/training/change", number=1, slot=0, old="bb", node="rfi")
