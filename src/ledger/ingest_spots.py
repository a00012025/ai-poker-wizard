"""Repair incomplete online taxonomy from archived hands without provider calls."""
import json

from src.ledger import archive
from src.ledger.distill import distill_hand
from src.ledger.spot_taxonomy import walk_spots

INCREMENTAL_MISSING_SQL = """
SELECT DISTINCT gtow_hand_id FROM ledger_decisions
WHERE source='online' AND (
  spot_leaf IS NULL OR spot_parent IS NULL OR played_depth_bb IS NULL
  OR (
    EXISTS (
      SELECT 1 FROM jsonb_array_elements_text(approx_flags) AS flag
      WHERE flag LIKE 'solution:%' OR flag LIKE 'warning:%'
    )
    AND NOT approx_flags ? 'node:solved_partial_hand'
    AND NOT approx_flags ? 'node:no_solution'
  )
)
"""

READINESS_GAP_SQL = """
SELECT count(*) FROM ledger_decisions
WHERE source='online' AND (
  (NOT excluded AND NOT discarded
   AND (spot_leaf IS NULL OR spot_parent IS NULL OR played_depth_bb IS NULL))
  OR (
    EXISTS (
      SELECT 1 FROM jsonb_array_elements_text(approx_flags) AS flag
      WHERE flag LIKE 'solution:%' OR flag LIKE 'warning:%'
    )
    AND NOT approx_flags ? 'node:solved_partial_hand'
    AND NOT approx_flags ? 'node:no_solution'
  )
)
"""

UPDATE_SQL = """
UPDATE ledger_decisions SET
  spot_category=$4, spot_leaf=$5, spot_parent=$6, spot_keys=$7,
  hero_cat=$8, villain_cat=$9, ip_oop=$10, flop_seq=$11, turn_seq=$12,
  eff_stack=$13, depth_band=$14, played_depth_bb=$15, solver_depth_bb=$16,
  board_suit=$17, board_conn=$18, board_paired=$19,
  discarded=$20, limp_origin=$21, confidence=$22, approx_flags=$23,
  excluded=$24
WHERE source='online' AND gtow_hand_id=$1 AND street=$2 AND decision_idx=$3
"""


def _row(s: dict, decision: dict):
    t = s.get("tags", {})
    return (
        s["gtow_hand_id"], s["street"], s["decision_idx"],
        s["category"], s["leaf"], s.get("parent"), json.dumps(s["keys"]),
        s.get("hero_cat"), s.get("villain_cat"), s.get("ip_oop"),
        s.get("flop_seq"), s.get("turn_seq"),
        t.get("eff_stack"), t.get("depth_band"),
        decision.get("played_depth_bb"), decision.get("solver_depth_bb"),
        t.get("board_suit"), t.get("board_conn"), t.get("board_paired"),
        bool(s.get("discarded")), bool(s.get("limp_origin")),
        decision.get("confidence", 0.0), json.dumps(decision.get("approx_flags") or []),
        bool(decision.get("excluded")),
    )


def repair_rows(listed, detail):
    _, decisions = distill_hand(listed, detail)
    by_node = {(d["street"], d["decision_idx"]): d for d in decisions}
    for spot in walk_spots(listed, detail):
        decision = by_node.get((spot["street"], spot["decision_idx"]))
        if decision is not None:
            yield _row(spot, decision)


async def repair_page(conn, after, limit=20):
    rows = await conn.fetch(
        f"SELECT gtow_hand_id FROM ({INCREMENTAL_MISSING_SQL}) missing "
        "WHERE gtow_hand_id>$1 ORDER BY gtow_hand_id LIMIT $2", after, limit)
    if not rows:
        if await conn.fetchval(READINESS_GAP_SQL):
            raise RuntimeError("Incomplete spot taxonomy")
        return None
    details = await archive.fetch(conn, "detail", [r["gtow_hand_id"] for r in rows])
    listed = await archive.fetch(conn, "list", details.keys())
    batch = []
    for hand_id, detail in details.items():
        if hand_id not in listed:
            continue
        batch.extend(repair_rows(listed[hand_id], detail))
    if batch:
        await conn.executemany(UPDATE_SQL, batch)
    return rows[-1]["gtow_hand_id"]
