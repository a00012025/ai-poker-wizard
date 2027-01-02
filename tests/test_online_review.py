"""Exercise ledger reads against a member's isolated in-memory tables."""
import asyncio
from datetime import datetime
import gzip
import json
import sqlite3
from unittest.mock import AsyncMock

import pytest

from src.ledger import online_review


class Member:
    def __init__(self):
        self.db = sqlite3.connect(":memory:")
        self.db.row_factory = sqlite3.Row
        self.db.executescript("""
          CREATE TABLE ledger_sessions(id, started_at, ended_at, duration_min, hands_count, max_concurrent_tables);
          CREATE TABLE ledger_hands(id, gtow_hand_id, session_id, played_at, source,
            tournament_id, position, hero_hand, boards, pot_type, total_players,
            preflop_depth_bb, detail_status, raw_path, total_ev_loss_bb);
          INSERT INTO ledger_sessions VALUES
            (1,'2026-01-01T12:00:00+00:00','2026-01-01T12:00:00+00:00',0,1,1),
            (2,'2026-01-02T12:00:00+00:00','2026-01-02T12:00:00+00:00',0,2,2),
            (3,'2026-01-03T12:00:00+00:00','2026-01-03T12:00:00+00:00',0,1,1);
          INSERT INTO ledger_hands VALUES
            (1,'old',1,'2026-01-01T12:00:00+00:00','online','T','CO','AcKc','','',4,16,'pending','private',1),
            (2,'a',2,'2026-01-02T12:00:00+00:00','online','T','CO','AsKs','','',4,16,'fetched','private',1),
            (3,'b',2,'2026-01-02T12:00:00+00:00','online','U','CO','AdKd','','',4,16,'fetched','private',1),
            (4,'live',3,'2026-01-03T12:00:00+00:00','live','V','CO','AhKh','','',4,16,'fetched','private',1);
        """)

    async def fetch(self, sql, *params):
        args = {str(i): v.isoformat() if isinstance(v, datetime) else v
                for i, v in enumerate(params, 1)}
        return [{k: datetime.fromisoformat(v) if k.endswith("_at") else v
                 for k, v in dict(row).items()} for row in self.db.execute(sql, args)]

    async def fetchrow(self, sql, *params):
        return next(iter(await self.fetch(sql, *params)), None)


def test_member_pages_preserve_simultaneous_hands_and_exclude_live():
    db = Member()
    first = asyncio.run(online_review.list_sessions(db, 1, None))
    last = asyncio.run(online_review.list_sessions(db, 1, first["next_cursor"]))
    assert [s["session_id"] for s in first["sessions"] + last["sessions"]] == [2, 1]
    assert last["next_cursor"] is None
    page = asyncio.run(online_review.list_hands(db, 2, 1, None))
    tail = asyncio.run(online_review.list_hands(db, 2, 1, page["next_cursor"]))
    hands = page["hands"] + tail["hands"]
    assert [h["hand_id"] for h in hands] == ["b", "a"]
    assert tail["next_cursor"] is None
    assert "private" not in json.dumps(hands) and "ev_loss" not in json.dumps(hands)
    assert asyncio.run(online_review.list_hands(db, 3, 1, None))["hands"] == []
    assert asyncio.run(online_review.get_hand(db, "live"))["status"] == "not_found"
    with pytest.raises(ValueError):
        asyncio.run(online_review.list_hands(db, 1, 1, page["next_cursor"]))


def _connection(kind, payload):
    db = Member()
    conn = AsyncMock()
    conn.fetchrow.side_effect = db.fetchrow
    async def archive(sql, source, ids):
        if source == kind and ids == ["a"]:
            return [{"hand_id": "a", "payload": gzip.compress(json.dumps(payload).encode())}]
        return []
    conn.fetch.side_effect = archive
    return conn


@pytest.mark.integration
def test_detail_keeps_open_shove_call_and_physical_seats_without_legacy_grade():
    players = [{"position": p, "stack": n, "name": "private"}
               for p, n in zip(["CO", "BTN", "SB", "BB"], [16, 10, 22, 25])]
    points = [
        {"real_game": {"current_street": {"type": "PREFLOP"}, "players": players},
         "real_game_action": {"position": p, "code": code, "betsize": size},
         "analysis_solved": {"ev_loss": 1}}
        for p, code, size in [("CO", "R2", 2), ("BTN", "RAI", 10),
                              ("SB", "F", 0), ("BB", "F", 0), ("CO", "C", 8)]]
    conn = _connection("detail", {"game_analysis": {"game_points": points}})
    result = asyncio.run(online_review.get_hand(conn, "a"))
    assert result["parsed_hand"]["player_stacks"] == [16, 10, 22, 25]
    assert result["parsed_hand"]["preflop_actions"] == "R2-AI10-F-F-C"
    assert result["stacks_bb"]["CO"] == 16
    assert [a["position"] for a in result["actions"]] == ["CO", "BTN", "SB", "BB", "CO"]
    assert "private" not in json.dumps(result) and "ev_loss" not in json.dumps(result)


def test_list_only_actions_are_visible_but_cannot_be_regraded_as_zero():
    conn = _connection("list", {"actions_with_correctness_preflop": [
        {"action_code": "F", "correctness": "BEST_MOVE"}]})
    result = asyncio.run(online_review.get_hand(conn, "a"))
    assert result["status"] == "detail_unavailable"
    assert result["list_action_codes"]["preflop"] == ["F"]
    assert "parsed_hand" not in result and "BEST_MOVE" not in json.dumps(result)
