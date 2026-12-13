"""Per-hero-decision-node effective stack resolution (chip-EV only).

D1 semantics (docs/superpowers/plans/2026-06-11-effbb-node-depth-chip-solver-avatar.md):
  * open node          : min(hero_start, max live cover at hero's action)
  * facing-raise/jam   : min(hero_start, last aggressor's total commitment)
ICM hands opt out (return None) — their depth is a stack-config lookup.

Pure module: no OCR, no API, no analyze_hand imports (gto_api only for the
depth tables). preflop_actions uses the project's position-ordered code string
("F-R2.0-AI17.0-...", continuation codes appended after the first N).
"""
from src.gtow.api import nearest_depth
from src.hands.preflop import continuation_turns

_CAVEAT = ("⚠ 此節點以 {node}bb 樹查詢（你前一個決策是在 {prev}bb 樹做的）；"
           "solver 假設你帶著 {node}bb 的範圍到達此節點，範圍銜接會有偏差，"
           "數據供參考。")


def depth_transition_caveat(previous_bucket: int, node_bucket: int) -> str | None:
    """Describe a transition between the solver trees actually queried."""
    if node_bucket == previous_bucket:
        return None
    return _CAVEAT.format(node=node_bucket, prev=previous_bucket)


def _jam_total(code):
    try:
        return float(code[2:])
    except ValueError:
        return None


def resolve_preflop_nodes(*, preflop_actions, hero_position, position_order,
                          hero_start, stacks, is_icm, default_effective=None):
    """Return [ {node, eff, depth_bucket, caveat, aggressor_code} ] for every
    hero preflop decision node, or None when the resolver opts out (ICM /
    hero unknown / no hero action)."""
    if is_icm or not hero_start or hero_position not in position_order:
        return None
    parts = (preflop_actions or "").split("-")
    hidx = position_order.index(hero_position)
    if hidx >= len(parts) or parts[hidx] in ("", "F"):
        return None

    stacks = stacks or {}
    nodes = []

    def record(kind, effective, code=None):
        bucket = int(nearest_depth(effective))
        nodes.append({
            "node": kind, "eff": round(effective, 1), "depth_bucket": bucket,
            "caveat": depth_transition_caveat(nodes[-1]["depth_bucket"], bucket) if nodes else None,
            "aggressor_code": code,
        })

    def facing(actor, code, *, multiway=False):
        jam = code.startswith("AI")
        total = _jam_total(code) if jam else stacks.get(position_order[actor])
        # A short side-pot shove can understate the played multiway depth.
        if multiway and default_effective:
            total = None
        if total:
            effective = min(hero_start, total)
        elif nodes:
            return  # No known stack for a later raise.
        else:
            effective = default_effective or hero_start
        record("facing_allin" if jam else "facing_raise", round(effective, 1), code)

    entered = [i for i in range(hidx) if parts[i] not in ("F", "")]
    opener = next((i for i in reversed(entered) if parts[i].startswith(("R", "AI"))), None)
    if opener is not None:
        facing(opener, parts[opener], multiway=len(entered) > 1)
    else:
        cover = [stacks[pos] for i, pos in enumerate(position_order)
                 if (i > hidx or i in entered) and stacks.get(pos)]
        record("open", default_effective or min(hero_start, max(cover, default=hero_start)))

    players = len(position_order)
    pending = None
    for i in range(hidx + 1, min(players, len(parts))):
        if parts[i].startswith(("R", "AI")):
            pending = i, parts[i]
    for index, actor, _ in continuation_turns(parts, players):
        if index == len(parts):
            break
        code = parts[index]
        if actor == hidx and pending:
            facing(*pending)
            pending = None
        elif actor != hidx and code.startswith(("R", "AI")):
            pending = actor, code
    # A missing final response still exposes the shove decision (H3428).
    if pending and pending[1].startswith("AI"):
        facing(*pending)
    return nodes
