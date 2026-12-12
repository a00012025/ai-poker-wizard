"""Pure metric helpers for effective_bb evaluation. No OCR, no I/O."""
from src.solver.tree_policy import nearest_mtt_depth

from src.hands.position_constants import POSITION_ORDERS

def depth_bucket(bb):
    """Snap a bb value to its solver depth bucket (int). None on bad input."""
    try:
        return nearest_mtt_depth(float(bb))
    except (TypeError, ValueError):
        return None


def bucket_match(a, b) -> bool:
    """True iff a and b snap to the same solver depth bucket."""
    ba, bb = depth_bucket(a), depth_bucket(b)
    return ba is not None and ba == bb


def hero_folded_preflop(gt: dict):
    """True/False if hero's preflop code is F, else None (unknown order)."""
    raw = gt.get("preflop_actions") or ""
    if not raw:
        return None  # empty/missing actions string — unknown
    pa = raw.split("-")
    hp = gt.get("hero_position")
    order = POSITION_ORDERS.get(gt.get("num_players")) or \
        POSITION_ORDERS.get(gt.get("table_size"))
    if not order or hp not in order:
        return None
    idx = order.index(hp)
    if idx < len(pa):
        return pa[idx] == "F"
    return None
