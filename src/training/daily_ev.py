"""ChipEV family evidence for review ties, independent of the training scenario."""
from src.ledger.service import resolve_owner_chat_id
from src.ledger.spot_leaderboard import eligible
from src.training.trainer_url import SHORT_MAX

# Daily labels are not category names. In particular a squeeze opportunity is
# vsRaiseCall, and facing an SB open belongs to blind battles, not BB Defense.
_REVIEW_SQL = f"""
WITH classified AS (
    SELECT ev_loss_bb, CASE spot_category
      WHEN 'RFI' THEN CASE
        WHEN hero_cat='SB' THEN 'bvb_preflop'
        WHEN hero_cat IN ('EP','MP','LP') AND played_depth_bb BETWEEN 10 AND $1 THEN 'short_rfi'
        WHEN hero_cat IN ('EP','MP','LP') AND played_depth_bb > $1 THEN 'rfi' END
      WHEN 'vsOpen' THEN CASE
        WHEN hero_cat='BB' AND villain_cat='SB' THEN 'bvb_preflop'
        WHEN villain_cat IN ('EP','MP','LP') AND hero_cat='BB' THEN 'bb'
        WHEN villain_cat IN ('EP','MP','LP') AND hero_cat IN ('EP','MP','LP','SB') THEN 'open' END
      WHEN 'vsRaiseCall' THEN CASE WHEN hero_cat IN ('MP','LP','SB','BB') THEN 'squeeze' END
      WHEN 'vs3bet' THEN CASE WHEN hero_cat IN ('EP','MP','LP') THEN 'threebet' END
      WHEN 'flop' THEN CASE
        WHEN pot_type='3bet' AND ip_oop='IP' THEN 'three_ip'
        WHEN pot_type='3bet' AND ip_oop='OOP' THEN 'three_oop'
        WHEN pot_type='SRP' AND hero_cat IN ('SB','BB') AND villain_cat IN ('SB','BB') THEN 'bvb'
        WHEN pot_type='SRP' AND ip_oop='IP' AND villain_cat IN ('SB','BB') THEN 'ip_blinds'
        WHEN pot_type='SRP' AND ip_oop='OOP' AND hero_cat IN ('SB','BB') THEN 'blinds_ip'
        WHEN pot_type='SRP' AND hero_cat IN ('EP','MP','LP') AND villain_cat IN ('EP','MP','LP')
          THEN CASE ip_oop WHEN 'IP' THEN 'ip_field' WHEN 'OOP' THEN 'oop_field' END END
      WHEN 'turn' THEN CASE WHEN pot_type='SRP' THEN CASE flop_seq
        WHEN 'x-x' THEN 'turn_xx'
        WHEN 'b-c' THEN 'turn_bc'
        WHEN 'x-b-c' THEN 'turn_bc'
        WHEN 'x-b-r-c' THEN 'turn_xrc' END END
    END AS node
    FROM ledger_decisions
    WHERE {eligible()} AND spot_leaf IS NOT NULL AND ev_loss_bb IS NOT NULL
      AND played_at >= now() - interval '90 days'
)
SELECT node, avg(ev_loss_bb)*100 AS per100, count(*) AS n
FROM classified WHERE node IS NOT NULL GROUP BY node HAVING count(*) >= 50
"""


async def review_losses(pool, uid) -> dict[str, tuple[float, int]]:
    """Owner-only online loss in bb per 100 decisions, with decision count."""
    if uid is None or uid != await resolve_owner_chat_id(pool):
        return {}
    rows = await pool.fetch(_REVIEW_SQL, SHORT_MAX)
    return {r["node"]: (float(r["per100"]), r["n"]) for r in rows}
