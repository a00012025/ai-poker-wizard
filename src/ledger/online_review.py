"""Read online history through a caller-bound apw_member connection."""
from datetime import datetime
from gzip import BadGzipFile
from zlib import error as ZlibError

from src.gtow.reconstruct import reconstruct_analyze_hand, starting_stacks
from src.ledger import archive
from src.ledger.game_points import STREET_ORDER, street_of


_HAND_FIELDS = """
    gtow_hand_id AS hand_id, session_id, played_at, tournament_id, position,
    hero_hand, boards, pot_type, total_players, preflop_depth_bb, detail_status
"""


def _after(cursor, scope):
    if cursor is None:
        return ()
    try:
        context, stamp, key = cursor.split("|")
        when = datetime.fromisoformat(stamp)
        if context == scope and when.tzinfo is not None and 0 < int(key) < 2**63:
            return when, int(key)
    except (ValueError, AttributeError):
        pass
    raise ValueError("Invalid cursor for this page. Start again without a cursor.")


def _page(rows, limit, scope, stamp):
    items = []
    cursor = None
    for row in rows[:limit]:
        item = dict(row)
        key = item.pop("page_id")
        item[stamp] = item[stamp].isoformat()
        items.append(item)
    if len(rows) > limit:
        cursor = f"{scope}|{items[-1][stamp]}|{key}"
    return items, cursor


async def list_sessions(conn, limit, cursor):
    after = _after(cursor, "sessions")
    rows = await conn.fetch(f"""
        SELECT id AS page_id, id AS session_id, started_at, ended_at,
               duration_min, hands_count, max_concurrent_tables
        FROM ledger_sessions s
        WHERE EXISTS (SELECT 1 FROM ledger_hands
                      WHERE session_id = s.id AND source = 'online')
        {"AND (ended_at, id) < ($2, $3)" if after else ""}
        ORDER BY ended_at DESC, id DESC LIMIT $1
    """, limit + 1, *after)
    sessions, next_cursor = _page(rows, limit, "sessions", "ended_at")
    for item in sessions:
        item["started_at"] = item["started_at"].isoformat()
    return {"status": "ok", "sessions": sessions, "next_cursor": next_cursor}


async def list_hands(conn, session_id, limit, cursor):
    scope = str(session_id)
    after = _after(cursor, scope)
    rows = await conn.fetch(f"""
        SELECT id AS page_id, {_HAND_FIELDS} FROM ledger_hands
        WHERE session_id = $1 AND source = 'online'
        {"AND (played_at, id) < ($3, $4)" if after else ""}
        ORDER BY played_at DESC, id DESC LIMIT $2
    """, session_id, limit + 1, *after)
    hands, next_cursor = _page(rows, limit, scope, "played_at")
    return {"status": "ok", "session_id": session_id, "hands": hands,
            "next_cursor": next_cursor}


def replay_detail(hand, detail):
    # Validation needs the actual first orbit, even after an early Hero fold.
    parsed = reconstruct_analyze_hand(hand, detail, keep_preflop=True)
    actions, stacks = [], {}
    for point in detail["game_analysis"]["game_points"]:
        game = point.get("real_game") or {}
        if not stacks and game.get("players"):
            stacks = starting_stacks(game)
        action = point.get("real_game_action") or {}
        if action.get("position") and action.get("code"):
            actions.append({"street": street_of(point), "position": action["position"],
                            "code": action["code"], "betsize": action.get("betsize")})
    return {"status": "ok", "hand": hand, "actions": actions, "stacks_bb": stacks,
            "parsed_hand": parsed}


async def get_hand(conn, hand_id):
    row = await conn.fetchrow(f"""
        SELECT {_HAND_FIELDS} FROM ledger_hands
        WHERE gtow_hand_id = $1 AND source = 'online'
    """, hand_id)
    if not row:
        return {"status": "not_found"}
    hand = dict(row)
    hand["played_at"] = hand["played_at"].isoformat()
    unavailable = {"status": "detail_unavailable", "hand": hand}
    try:
        detail = (await archive.fetch(conn, "detail", [hand_id])).get(hand_id)
        if detail:
            return replay_detail(hand, detail)
        # List-only ingestion may omit stacks and round raises. Expose the
        # archived action codes for recall, never as input to the solver.
        listing = (await archive.fetch(conn, "list", [hand_id])).get(hand_id) or {}
        codes = {street: [a["action_code"] for a in entries]
                 for street in STREET_ORDER
                 if (entries := listing.get(f"actions_with_correctness_{street}"))}
        return {**unavailable, "reason": "missing_detail", "list_action_codes": codes}
    except (BadGzipFile, EOFError, ZlibError, ValueError, TypeError, KeyError, IndexError, AttributeError):
        return {**unavailable, "reason": "invalid_detail"}
