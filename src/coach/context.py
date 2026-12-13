"""Represent one solved hand for follow-ups, narration and initial coaching."""

import json
import re


def _numbered_spots(context):
    """Unsolved decisions still count toward the MCP decision index."""
    counts = {}
    for spot in context.get("hero_spots") or []:
        street = spot.get("street")
        counts[street] = counts.get(street, 0) + 1
        yield street, counts[street], spot


def decision_evidence(context: dict) -> list[str]:
    """Preload every played decision with the MCP handler, without re-solving."""
    from src.post_session.hand_analysis import HandAnalysisService

    service = HandAnalysisService()
    parsed = context.get("hand") or {}
    hand = None if context.get("no_hero_hand") else (
        parsed.get("hero_hand") or context.get("hero_hand")
    )
    rows = []
    for street, index, spot in _numbered_spots(context):
        node = service.cached_decision(context, parsed, street, index, hand, {})
        data = {key: node[key] for key in (
            "status", "position", "followup_spot", "summary", "range",
            "hand_strategy", "solver_context_warning", "multiway_note",
        ) if node.get(key) is not None}
        if parsed.get("effective_bb"):
            data["stack"] = f"{parsed['effective_bb']}bb"
        data["taken"] = spot.get("taken_code") or spot.get("action_desc")
        rows.append(f"{street}#{index} {hand or ''} " + json.dumps(data, ensure_ascii=False))
    return rows


def compact_evidence(ctx: dict | None, hand_id: str) -> str:
    """Strict node identity without the old giant range/system prompt."""
    from src.coach.nodes import villain_aggression_marker
    from src.post_session.hand_analysis import solver_spot_from_params

    if not ctx:
        return "目前沒有已分析手牌。"
    hand = ctx.get("hand") or {}
    hero = ctx.get("hero_position") or hand.get("hero_position") or "?"
    raw_combo = hand.get("hero_hand") or ""
    combo = (
        raw_combo
        if re.fullmatch(r"[2-9TJQKA][cdhs][2-9TJQKA][cdhs]", raw_combo, re.I)
        else (ctx.get("hero_hand") or raw_combo)
    )
    depth_raw = ctx.get("depth")
    if depth_raw is not None:
        try:
            depth = f"{float(depth_raw) - 0.125:g}bb"
        except (TypeError, ValueError):
            depth = str(depth_raw)
    else:
        depth = f"{hand.get('effective_bb', '?')}bb"
    rows = [
        f"hand_id={hand_id}",
        f"gametype={ctx.get('gametype') or hand.get('gametype') or 'MTTGeneral'}",
        f"depth={depth}",
        f"hero={hero}{(' ' + combo) if combo and not ctx.get('no_hero_hand') else ''}",
        f"preflop={ctx.get('preflop_actions') or hand.get('preflop_actions') or ''}",
    ]
    if ctx.get("single_stack_note"):
        rows.append(ctx["single_stack_note"])
    states = ctx.get("street_states") or {}
    final = ctx.get("final_actions") or {}
    for street in ("flop", "turn", "river"):
        state = states.get(street)
        if not state:
            continue
        rows.append(
            f"{street}: board={state.get('board', '')}; "
            f"actions={final.get(f'{street}_actions', '')}"
        )
    for (street, index, spot), solution in zip(_numbered_spots(ctx), ctx.get("solutions") or []):
        if not solution:
            continue
        params = spot.get("params") or {}
        followup_spot = solver_spot_from_params(params, hand)
        facing = villain_aggression_marker(spot, hero)
        facing_marker = f"; facing_villain_action={facing}" if facing else ""
        rows.append(
            f"decision {street}#{index}: "
            f"taken={spot.get('taken_code') or '?'}; "
            f"description={spot.get('action_desc') or ''}{facing_marker}; "
            f"followup_spot={json.dumps(followup_spot, separators=(',', ':'))}"
        )
    return "\n".join(rows)
