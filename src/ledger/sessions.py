"""Rebuild ledger_sessions from ledger_hands timestamps (gap>60min clustering)."""
from __future__ import annotations

import json
import os
from datetime import timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

GAP = timedelta(minutes=60)
WINDOW = timedelta(minutes=10)


def cluster_sessions(hands: list[dict]) -> list[dict]:
    sessions, cur = [], []
    for h in hands:
        if cur and h["played_at"] - cur[-1]["played_at"] > GAP:
            sessions.append(_finish(cur)); cur = []
        cur.append(h)
    if cur:
        sessions.append(_finish(cur))
    return sessions


def _max_concurrent_tables(hands: list[dict]) -> int:
    """Max distinct tournaments within a ±WINDOW neighborhood.

    The old implementation rebuilt a set by scanning every hand for every
    hand in a session (O(n²)); a 36k-hand rebuild spent most of its time here.
    Hands are already sorted by played_at, so a sliding window preserves the
    same semantics in O(n).
    """
    counts: dict[str, int] = {}
    left = right = 0
    max_cc = 1
    for h in hands:
        lo = h["played_at"] - WINDOW
        hi = h["played_at"] + WINDOW
        while right < len(hands) and hands[right]["played_at"] <= hi:
            tid = hands[right].get("tournament_id")
            if tid:
                counts[tid] = counts.get(tid, 0) + 1
            right += 1
        while left < len(hands) and hands[left]["played_at"] < lo:
            tid = hands[left].get("tournament_id")
            if tid:
                nxt = counts.get(tid, 0) - 1
                if nxt > 0:
                    counts[tid] = nxt
                else:
                    counts.pop(tid, None)
            left += 1
        max_cc = max(max_cc, len(counts) or 1)
    return max_cc


def _finish(hands: list[dict]) -> dict:
    tourneys = sorted({h["tournament_id"] for h in hands if h["tournament_id"]})
    max_cc = _max_concurrent_tables(hands)
    start, end = hands[0]["played_at"], hands[-1]["played_at"]
    return {"started_at": start, "ended_at": end,
            "duration_min": (end - start).total_seconds() / 60,
            "tournaments": tourneys, "max_concurrent_tables": max_cc,
            "hands_count": len(hands),
            "hand_ids": [h["gtow_hand_id"] for h in hands]}


async def rebuild():
    import asyncpg
    from dotenv import load_dotenv
    load_dotenv(ROOT / ".env")
    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
    try:
        async with conn.transaction():
            count = await rebuild_online(conn)
        print(f"SESSIONS rebuilt: {count}")
    finally:
        await conn.close()


async def rebuild_online(conn):
    """Batch the existing clustering result over a single Hyperdrive transaction."""
    rows = await conn.fetch(
        "SELECT gtow_hand_id, played_at, tournament_id FROM ledger_hands "
        "WHERE source='online' ORDER BY played_at")
    sessions = cluster_sessions(rows)
    await conn.execute("UPDATE ledger_hands SET session_id=NULL WHERE source='online'")
    await conn.execute("DELETE FROM ledger_sessions")
    await conn.execute("""
        WITH batches AS (
          SELECT * FROM jsonb_to_recordset($1::jsonb) AS j(
            started_at timestamptz, ended_at timestamptz, duration_min real, tournaments jsonb,
            max_concurrent_tables int, hands_count int, hand_ids text[])
        ), inserted AS (
          INSERT INTO ledger_sessions(started_at,ended_at,duration_min,tournaments,max_concurrent_tables,hands_count)
          SELECT started_at,ended_at,duration_min,tournaments,max_concurrent_tables,hands_count
            FROM batches ORDER BY started_at RETURNING id, started_at
        ), assignments AS (
          SELECT id, unnest(hand_ids) AS hid FROM inserted JOIN batches USING (started_at)
        )
        UPDATE ledger_hands h SET session_id = a.id FROM assignments a
          WHERE h.source='online' AND h.gtow_hand_id = a.hid
    """, json.dumps(sessions, default=lambda stamp: stamp.isoformat()))
    return len(sessions)
