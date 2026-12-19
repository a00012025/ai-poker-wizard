"""Build a live-only weekly snapshot. Resolve one exact Trainer line on demand."""

from urllib.parse import urlencode, quote

from src.gtow import action_resolver
from src.ledger.action_bias import LOSSY_MIN_BB
from src.training.custom_url import build_custom_spot_url
from src.training.live_lines import group_live_lines
from src.training.queue_feed import LIVE_QUEUE_WINDOW_DAYS
from src.training.queue_solver import _load_source_hand
from src.training.trainer_url import _BASE_URL, trainer_params


_LIVE_SELECT = """
SELECT d.gtow_hand_id, d.street, d.decision_idx, d.spot_category, d.spot_leaf,
       d.strategy_context, d.approx_flags, d.confidence, d.ev_loss_bb, d.gametype,
       d.solver_depth_bb, d.played_depth_bb, d.position, d.pot_type,
       h.source hand_source, h.parsed_json, h.raw_text
FROM ledger_decisions d JOIN ledger_hands h USING (gtow_hand_id)
WHERE h.source='live' AND d.source='live' AND d.confidence >= 0.8
  AND NOT d.excluded AND NOT d.discarded AND NOT d.limp_origin
"""


async def fetch_live_topics(conn):
    rows = await conn.fetch(_LIVE_SELECT + """
        AND d.played_at BETWEEN now() - make_interval(days => $1) AND now()
        AND d.ev_loss_bb >= $2
        AND NOT EXISTS (
            SELECT 1 FROM drill_queue q WHERE q.kind='drill' AND q.status='cleared'
              AND q.cleared_at >= d.played_at
              AND q.clear_reason IS DISTINCT FROM 'scope_dedupe'
              AND q.source_hands @> jsonb_build_array(jsonb_build_object(
                  'hand_id', d.gtow_hand_id, 'street', d.street, 'decision_idx', d.decision_idx)))
        ORDER BY d.ev_loss_bb DESC, d.gtow_hand_id, d.street, d.decision_idx
    """, LIVE_QUEUE_WINDOW_DAYS, LOSSY_MIN_BB)
    topics = group_live_lines([dict(row) for row in rows])
    for topic in topics:
        for line in topic["lines"]:
            decisions = line.pop("decisions")
            line["sources"] = [
                dict(hand_id=d["gtow_hand_id"], street=d["street"], decision_idx=d["decision_idx"],
                     ev_loss_bb=round(float(d["ev_loss_bb"]), 4)) for d in decisions]
            line["approx"] = any("multiway_recast" in (d.get("approx_flags") or [])
                                 for d in decisions)
    return topics


async def load_live_decision(conn, source):
    row = await conn.fetchrow(_LIVE_SELECT + """
        AND d.gtow_hand_id=$1 AND d.street=$2 AND d.decision_idx=$3
        AND d.ev_loss_bb >= $4
    """, source["hand_id"], source["street"], source["decision_idx"], LOSSY_MIN_BB)
    return dict(row) if row else None


def _link(hand, dec, node):
    category = dec["spot_category"]
    pot = {"vsOpen": "SRP", "vsRaiseCall": "SRP", "vsSqueeze": "squeezed",
           "vs3bet": "3bet", "vs4bet": "4bet", "vsCold4bet": "4bet"}.get(category, dec["pot_type"])
    if category == "RFI":
        depth = str(node["depth"])
        params = trainer_params(node["gametype"], depth, depth, node["stacks"])
        params.update(fh_start_spot="preflop", fh_actions="RFI", fh_hero=node["hero_pos"])
        url = f"{_BASE_URL}?{urlencode(params, quote_via=quote)}"
    else:
        url = build_custom_spot_url(
            hand, dec["street"], dec["decision_idx"], pot, resolved=node,
            opponent_role="opener" if category == "vsRaiseCall" else "villain")
    # Commas delimit hand groups and are valid query characters in Telegram links.
    url = url.replace("%2C", ",")
    return {"url": url, "stacks": node["stacks"], "depth": node["depth"],
            "actions": node["preflop_actions"], "gametype": node["gametype"]}


def live_drills(dec):
    """Only the observed decision contributes EV. Variants are practice links."""
    from src.training.chip_nodes import chip_node
    from src.training.icm_variants import icm_nodes

    hand = _load_source_hand(dec)
    street, idx = dec["street"], dec["decision_idx"]
    if dec.get("strategy_context") != "icm":
        if street == "preflop" and hand.get("tournament_type") == "icm":
            return []
        if dec.get("strategy_context") == "icm_postflop_chipev":
            hand = dict(hand, tournament_type=None, gametype="MTTGeneral")
        node = chip_node(hand, street, idx)
        return [_link(hand, dec, node)] if node else []

    if street != "preflop" or not dec["gametype"].startswith("MTTGeneral_ICM"):
        return []
    node = action_resolver.resolve_actions_for_deviation(hand, street, idx)
    if node["gametype"] != dec["gametype"] or not node["stacks"]:
        return []
    return [_link(hand, dec, resolved) for resolved in icm_nodes(hand, idx, node)]
