"""Reconcile physical seats and map multiway hands onto heads-up solver lines."""

import os

from src.gtow.api import (
    find_closest_action, find_closest_nonallin_preflop_action,
    get_next_actions, nearest_cash_depth, nearest_depth,
)
from src.hands.betting import _compute_preflop_pot
from src.hands.position_constants import POSITION_ORDER
from src.solver.tree_policy import tree_params


# Reduce the modeled stack in proportion to dead money, stopping before the
# preflop tree becomes push/fold. The marker permits a real-node override.
MULTIWAY_SPR_DEPTH_FLOOR = float(os.getenv("MULTIWAY_SPR_DEPTH_FLOOR", "20"))
MULTIWAY_SPR_MAX_REDUCTION = float(os.getenv("MULTIWAY_SPR_MAX_REDUCTION", "0.75"))
MULTIWAY_REAL_STRUCTURE_MARKER = "保留真實下注結構"


def _seat_actions(preflop):
    from src.gtow.action_resolver import _replay_preflop_actors

    tokens = [t for t in (preflop or "").split("-") if t]
    return list(zip(_replay_preflop_actors(tokens, POSITION_ORDER), tokens))


def _collapse_multiway_to_hu(preflop: str, hero_pos: str, villain_pos: str) -> str:
    """Replace each pure cold caller with a single fold. Preserve all raises faced."""
    actions = _seat_actions(preflop)
    callers = {p for p, code in actions if code == "C"}
    raisers = {p for p, code in actions if code.startswith("R") or code == "AI"}
    dropped = callers - raisers - {hero_pos, villain_pos}
    if not dropped:
        return preflop
    seen = set()
    result = []
    for pos, code in actions:
        if pos not in dropped:
            result.append(code)
        elif pos not in seen:
            seen.add(pos)
            result.append("F")
    return "-".join(result)


def _reaches_flop(preflop: str) -> set[str]:
    """The last action for each seat determines who sees the flop."""
    return {p for p, code in dict(_seat_actions(preflop)).items() if code != "F"}


def _reconcile_preflop_with_streets(
    preflop: str, streets: list, hero_pos: str, pos_order: list[str],
) -> tuple[str, bool]:
    """H3511: repair a misplaced call only when a folded hero acts on the flop."""
    tokens = [t for t in (preflop or "").split("-") if t]
    if len(tokens) != len(pos_order) or hero_pos not in pos_order or not streets:
        return preflop, False
    seats = dict(zip(pos_order, tokens))
    actions = next((s["actions"] for s in streets if s.get("actions")), [])
    participants = {a.get("position") for a in actions}
    if hero_pos not in participants or seats[hero_pos] != "F":
        return preflop, False
    raisers = {pos for pos, t in seats.items() if t.startswith(("R", "AI"))}
    if len(raisers) > 1:
        return preflop, False

    # Unless checked around, the parser may have omitted folds facing a bet.
    if not all(a.get("action") == "X" for a in actions):
        participants.update(pos for pos, code in seats.items() if code != "F")
    repaired = [
        code if pos in raisers else "C" if pos in participants else "F"
        for pos, code in seats.items()
    ]
    return "-".join(repaired), True


def _first_raise(parts, default=None):
    code = next((t for t in parts if t.startswith("R")), None)
    if code:
        try:
            return float(code[1:])
        except ValueError:
            pass
    return default


def _recast_hero_as_opener(
    hand: dict, hero_pos: str, villain_pos: str,
    gametype: str, depth: float, parts: list[str], non_fold: list[int],
) -> tuple[str, float, str, set[str]]:
    """Construct an opener vs caller/3-bettor line if other raisers reach the flop."""
    first_pos, second_pos = sorted((hero_pos, villain_pos), key=POSITION_ORDER.index)
    first_idx = POSITION_ORDER.index(first_pos)
    second_idx = POSITION_ORDER.index(second_pos)
    second = parts[second_idx] if second_idx < len(parts) else "C"
    threebet = second.startswith(("R", "AI"))
    # Extra callers inflate subsequent 3-bet sizing as well as the initial pot.
    dead_money = (len(non_fold) - 2) * _first_raise(parts[:8], 2.) * (3 if threebet else 1)
    adjusted_eff = hand["effective_bb"] - dead_money
    adjusted_depth = nearest_depth(adjusted_eff)
    simplified = ["F"] * 8

    def raise_code(index, raw=None):
        try:
            response = get_next_actions(
                **tree_params(gametype, adjusted_depth), preflop_actions="-".join(simplified[:index]),
            )
            available = response["next_actions"]["available_actions"]
            actions = [row["action"] for row in available]
            if raw is None:
                return next((a["code"] for a in actions if a["code"].startswith("R") and not a.get("allin")), "R2")
            if raw.startswith("AI"):
                allin = next((a["code"] for a in actions if a.get("allin")), None)
                return allin or find_closest_action(available, float(raw[2:] or adjusted_depth - .125))
            return find_closest_nonallin_preflop_action(available, float(raw[1:])) or raw
        except Exception:
            return raw or "R2"

    simplified[first_idx] = raise_code(first_idx)
    simplified[second_idx] = "C"
    pot_type = "call"
    if threebet:
        simplified[second_idx] = raise_code(second_idx, second)
        fourbet = _first_raise(parts[8:])
        if fourbet is not None:
            simplified.append(raise_code(8, f"R{fourbet}"))
        simplified.append("C")
        pot_type = "4bet" if fourbet is not None else "3bet"
    full = "-".join(simplified)

    note_parts = [
        f"⚠ 多人底池，簡化為 {first_pos} open vs {second_pos} {pot_type} 單挑分析",
    ]
    if adjusted_depth != depth:
        note_parts.append(
            f"有效籌碼調整: {hand['effective_bb']}bb → {adjusted_eff:.0f}bb"
            f"（扣除底池死錢 ~{dead_money:.0f}bb）"
        )

    return full, adjusted_depth, "\n".join(note_parts), {first_pos, second_pos}


def _first_heads_up_opponent(streets, hero):
    """H3506: two players may fold on the same street. Evaluate each fold in order."""
    actions = [a for s in streets for a in s.get("actions", [])]
    active = {a["position"] for a in actions}
    if hero not in active:
        return None
    for action in actions:
        if len(active) == 2:
            return next(iter(active - {hero}))
        if action["action"] == "F":
            if action["position"] == hero:
                return None
            active.discard(action["position"])
    return next(iter(active - {hero})) if len(active) == 2 else None


def _simplify_multiway(hand: dict, hero_pos: str, gametype: str, depth: float) -> tuple[str, float, str, set[str] | None]:
    """Return the simplified line, solver depth, explanation and remaining seats."""
    preflop = hand["preflop_actions"]
    streets = hand.get("streets") or hand.get("postflop_actions", [])
    parts = preflop.split("-")
    original = preflop, depth, "", None
    non_fold = [i for i, t in enumerate(parts[:8]) if t not in ("F", "")]
    if len(non_fold) <= 2 or not streets:
        return original

    # A squeeze followed by a fold may already have a supported heads-up line.
    flop_reachers = _reaches_flop(preflop)
    if hero_pos in flop_reachers and len(flop_reachers) == 2:
        return original
    villain_pos = _first_heads_up_opponent(streets, hero_pos)
    if not villain_pos:
        return original

    real = _collapse_multiway_to_hu(preflop, hero_pos, villain_pos)
    if _reaches_flop(real) <= {hero_pos, villain_pos}:
        # Match the flop stack-to-pot ratio after dropping the callers' dead money.
        is_cash = (gametype or "").startswith("Cash")
        ante = 0.0 if is_cash else 0.125
        pot_players = int(hand.get("players_at_table") or 8) if is_cash else 8
        eff = hand["effective_bb"]
        real_pot = _compute_preflop_pot(preflop, eff, num_players=pot_players,
                                        ante_per_player=ante)
        hu_pot = _compute_preflop_pot(real, eff, num_players=pot_players,
                                      ante_per_player=ante)
        ratio = (max(hu_pot / real_pot, MULTIWAY_SPR_MAX_REDUCTION)
                 if real_pot > 0 else 1.0)
        spr_eff = eff * ratio
        if spr_eff < MULTIWAY_SPR_DEPTH_FLOOR:
            spr_eff = eff
        spr_depth = (nearest_cash_depth(spr_eff) if is_cash
                     else nearest_depth(spr_eff))
        note = (
            f"⚠ 多人底池：{MULTIWAY_REAL_STRUCTURE_MARKER}，棄牌的 cold caller 簡化為單一棄牌"
            f"（翻後單挑 {hero_pos} vs {villain_pos}）"
        )
        if spr_depth != depth:
            note += (
                f"\n有效籌碼微調: {eff:.0f}bb → {spr_eff:.0f}bb"
                f"（維持多人底池 SPR，死錢 ~{real_pot - hu_pot:.0f}bb）"
            )
        return real, spr_depth, note, {hero_pos, villain_pos}

    return _recast_hero_as_opener(
        hand, hero_pos, villain_pos, gametype, depth, parts, non_fold
    )


def heads_up_streets(streets, positions, hero):
    """Retain a dropped bettor's aggression under the remaining villain (H2830)."""
    villain = next(iter(positions - {hero}))
    result = []
    for street in streets:
        actions = []
        for act in street.get("actions", []):
            aggressive = (act.get("action") or "").startswith(("R", "AI", "B"))
            pos = act.get("position")
            if pos not in positions:
                if not aggressive:
                    continue
                pos = villain
            if (pos == villain and aggressive and actions
                    and actions[-1]["position"] == villain and actions[-1].get("action") == "X"):
                actions.pop()
            actions.append(dict(act, position=pos))
        result.append(dict(street, actions=actions))
    return result
