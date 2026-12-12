"""Reconcile physical seats and map multiway hands onto heads-up solver lines."""

import os

from src.gtow.api import (
    find_closest_action, find_closest_nonallin_preflop_action,
    get_next_actions, nearest_cash_depth, nearest_depth,
)
from src.hands.betting import _compute_preflop_pot
from src.hands.position_constants import POSITION_ORDER
from src.solver.tree_policy import tree_params


# ── Multiway SPR-depth tuning (real-structure simplification) ──
# When a multiway pot collapses to a HU node, the dropped cold-callers' dead
# money makes the solver's pot smaller than reality, so its flop SPR runs too
# deep. We compress the effective stack by the pot ratio to match SPR, but:
#   - never below FLOOR bb of adjusted depth (shallower → preflop turns
#     jam/fold, distorting the range that reaches the flop more than the SPR
#     error it would fix), and
#   - never more than MAX_REDUCTION of the real stack (ratio clamp).
# Both are env-overridable for tuning without a code change.
MULTIWAY_SPR_DEPTH_FLOOR = float(os.getenv("MULTIWAY_SPR_DEPTH_FLOOR", "20"))
MULTIWAY_SPR_MAX_REDUCTION = float(os.getenv("MULTIWAY_SPR_MAX_REDUCTION", "0.75"))
# Marker embedded in the multiway note when the *real betting structure* HU
# branch is used (hero keeps its true role). Distinguishes it from the recast
# fallback (hero recast as opener). The preflop real-node override only applies
# to the real-structure branch, where preflop and postflop stay consistent.
MULTIWAY_REAL_STRUCTURE_MARKER = "保留真實下注結構"


def _collapse_multiway_to_hu(preflop: str, hero_pos: str, villain_pos: str) -> str:
    """Fold every non-hero, non-villain *pure cold-caller* into a single pre-flop
    fold, keeping hero, the villain, and all raisers.

    Reduces a multiway line to the real heads-up structure hero actually
    navigated (flat-caller / 3-bettor / squeezer) WITHOUT recasting hero as the
    opener. A raiser is kept because hero faced their raise; a pure cold-caller
    (only calls/folds, never raises) is collapsed to one fold at its first action.
    """
    from src.gtow.action_resolver import _replay_preflop_actors

    tokens = [t for t in (preflop or "").split("-") if t]
    if not tokens:
        return preflop
    actors = _replay_preflop_actors(tokens, POSITION_ORDER)
    by_actor: dict[str, list[int]] = {}
    for i, pos in enumerate(actors):
        by_actor.setdefault(pos, []).append(i)

    drop: set[int] = set()
    fold_in_place: set[int] = set()
    for pos, idxs in by_actor.items():
        if pos in (hero_pos, villain_pos):
            continue
        toks = [tokens[i] for i in idxs]
        if any(t.startswith("R") or t == "AI" for t in toks):
            continue  # keep raisers — hero faced their raise
        if "C" not in toks:
            continue  # already only folds, nothing to collapse
        fold_in_place.add(idxs[0])
        drop.update(idxs[1:])

    if not drop and not fold_in_place:
        return preflop
    return "-".join(
        "F" if i in fold_in_place else tok
        for i, tok in enumerate(tokens) if i not in drop
    )


def _reaches_flop(preflop: str) -> set[str]:
    """Positions whose last pre-flop action is not a fold (they see the flop)."""
    from src.gtow.action_resolver import _replay_preflop_actors

    tokens = [t for t in (preflop or "").split("-") if t]
    actors = _replay_preflop_actors(tokens, POSITION_ORDER)
    last: dict[str, str] = {}
    for pos, tok in zip(actors, tokens):
        last[pos] = tok
    return {p for p, t in last.items() if t not in ("F", "")}


def _reconcile_preflop_with_streets(
    preflop: str, streets: list, hero_pos: str, pos_order: list[str],
) -> tuple[str, bool]:
    """Repair a preflop line that folds the hero even though hero plays postflop.

    Text parses (and occasionally OCR) sometimes mis-seat preflop callers —
    packing them next to the raiser — and fold the hero. H3511:
    ``lj raise, co call, hero btn call, bb call`` parsed to ``F-F-R2-C-C-F-F-C``
    (HJ & CO call, **BTN folded**) instead of ``F-F-R2-F-C-C-F-C``. The multiway
    collapse then folded hero pre-flop, leaving no post-flop node, so every street
    printed "（無 solver 數據）".

    The repair is deliberately narrow — it only fires when the **hero** is folded
    pre-flop yet appears in the flop (an unambiguous contradiction; a player who
    saw the flop cannot have folded pre-flop). It leaves non-hero label
    mismatches alone so faithfully-parsed hands (and accepted snapshots) are never
    rewritten. When it fires, the first post-flop street's participants define who
    saw the flop: every flop participant calls (or keeps its single raise) and
    everyone else folds — but a pre-flop caller absent from the flop is only
    dropped when the flop is a pure check-around (so the participant list is known
    to be complete; a flop with a bet may omit players who folded to it). Returns
    ``(preflop, changed)``. 3-bet+/continuation lines are left untouched.
    """
    tokens = [t for t in (preflop or "").split("-") if t]
    n = len(pos_order)
    # Only the first N positional tokens are seats; anything beyond is a 3-bet
    # continuation action whose reconstruction we don't attempt.
    if len(tokens) != n or n == 0 or not streets:
        return preflop, False
    if hero_pos not in pos_order:
        return preflop, False
    hero_idx = pos_order.index(hero_pos)

    # Earliest street that actually has actions = the flop (or first played
    # street). Its participants saw the flop = did NOT fold pre-flop.
    flop_acts: list = []
    for street in streets:
        if street.get("actions"):
            flop_acts = street["actions"]
            break
    flop_positions = {a["position"] for a in flop_acts if a.get("position") in pos_order}

    # Narrow trigger: only repair when the hero is the contradiction — folded
    # pre-flop yet present on the flop.
    if hero_pos not in flop_positions or tokens[hero_idx] not in ("F", ""):
        return preflop, False

    raise_idxs = [
        i for i, t in enumerate(tokens)
        if t.startswith("R") or t.startswith("AI") or t == "AI"
    ]
    if len(raise_idxs) > 1:
        return preflop, False  # 3-bet+ pot — too complex to safely rebuild
    raiser_idx = raise_idxs[0] if raise_idxs else None

    expected = {pos_order.index(p) for p in flop_positions}
    if raiser_idx is not None:
        expected.add(raiser_idx)
    current = {i for i, t in enumerate(tokens) if t not in ("F", "")}

    check_around = bool(flop_acts) and all(
        (a.get("action") or "") == "X" for a in flop_acts
    )
    # ADD is always safe (a flop participant didn't fold pre-flop). DROP a
    # pre-flop caller absent from the flop only when the flop is a complete
    # check-around; otherwise keep them (a stray cold-caller gets collapsed to a
    # fold downstream anyway).
    keep = expected | (set() if check_around else (current - expected))

    rebuilt = [
        tokens[raiser_idx] if i == raiser_idx
        else ("C" if i in keep else "F")
        for i in range(n)
    ]
    new = "-".join(rebuilt)
    return (new, True) if new != preflop else (preflop, False)


def _recast_hero_as_opener(
    hand: dict, hero_pos: str, villain_pos: str,
    gametype: str, depth: float, parts: list[str], non_fold: list[int],
) -> tuple[str, float, str, set[str]]:
    """Fallback HU approximation when the pot stays multiway to the flop.

    Recasts the two surviving players as opener vs 3-bettor/caller and synthesizes
    a clean HU preflop line the solver always has data for, subtracting estimated
    dead money from the effective stack. Less faithful than the real structure but
    guarantees a solvable node (used only when `_collapse_multiway_to_hu` can't
    reduce the flop to {hero, villain}).
    """
    hero_idx = POSITION_ORDER.index(hero_pos)
    villain_idx = POSITION_ORDER.index(villain_pos)

    # Determine open/3bet structure by preflop position order
    if villain_idx < hero_idx:
        first_pos, first_idx = villain_pos, villain_idx
        second_pos, second_idx = hero_pos, hero_idx
    else:
        first_pos, first_idx = hero_pos, hero_idx
        second_pos, second_idx = villain_pos, villain_idx

    # Check pot type from original preflop
    second_action = parts[second_idx] if second_idx < len(parts) else "C"
    is_3bet = second_action.startswith("R") or second_action.startswith("AI")

    # Check for 4bet+ in continuation actions (parts[8:])
    fourbet_size = None
    if is_3bet:
        for p in parts[8:]:
            if p.startswith("R"):
                try:
                    fourbet_size = float(p[1:])
                except ValueError:
                    pass
                break

    # Estimate dead money from extra callers to adjust effective BB.
    open_size = 2.0  # default
    for p in parts[:8]:
        if p.startswith("R"):
            try:
                open_size = float(p[1:])
            except ValueError:
                pass
            break
    extra_callers = len(non_fold) - 2  # hero + villain = 2
    # In 3bet/4bet pots, dead money is amplified: callers' money inflates the pot,
    # causing larger sizing and calls, roughly 3x the raw dead money.
    amplifier = 3.0 if is_3bet else 1.0
    dead_money = extra_callers * open_size * amplifier
    adjusted_eff = hand["effective_bb"] - dead_money
    adjusted_depth = nearest_depth(adjusted_eff)

    # Build simplified preflop via API walk-through
    simplified = ["F"] * 8

    # First actor opens
    prefix = "-".join(simplified[:first_idx])
    try:
        resp = get_next_actions(**tree_params(gametype, adjusted_depth),
                                preflop_actions=prefix if prefix else "")
        avail = resp["next_actions"]["available_actions"]
        raises = [a for a in avail
                  if a["action"]["code"].startswith("R") and not a["action"].get("allin")]
        first_code = raises[0]["action"]["code"] if raises else "R2"
    except Exception:
        first_code = "R2"
    simplified[first_idx] = first_code

    if is_3bet:
        # Second actor raised/all-in → 3bet pot
        prefix = "-".join(simplified[:second_idx])
        try:
            resp = get_next_actions(**tree_params(gametype, adjusted_depth),
                                    preflop_actions=prefix)
            avail = resp["next_actions"]["available_actions"]
            if second_action.startswith("AI"):
                # All-in: find solver's all-in code, or closest raise to the size
                allin_code = next(
                    (a["action"]["code"] for a in avail if a["action"].get("allin")),
                    None,
                )
                if allin_code:
                    second_code = allin_code
                elif second_action != "AI":
                    second_code = find_closest_action(avail, float(second_action[2:]))
                else:
                    second_code = find_closest_action(avail, adjusted_depth - 0.125)
            else:
                second_size = float(second_action[1:])
                second_code = (find_closest_nonallin_preflop_action(
                    avail, second_size) or second_action)
        except Exception:
            second_code = second_action
        simplified[second_idx] = second_code

        if fourbet_size is not None:
            # 4bet pot: first actor re-raises, second calls
            base = "-".join(simplified)
            try:
                resp = get_next_actions(**tree_params(gametype, adjusted_depth),
                                        preflop_actions=base)
                avail = resp["next_actions"]["available_actions"]
                fourbet_code = (find_closest_nonallin_preflop_action(
                    avail, fourbet_size) or f"R{fourbet_size}")
            except Exception:
                fourbet_code = f"R{fourbet_size}"
            full = base + f"-{fourbet_code}-C"
            pot_type = "4bet"
        else:
            # 3bet pot: first actor calls
            full = "-".join(simplified) + "-C"
            pot_type = "3bet"
    else:
        # Single raised pot
        simplified[second_idx] = "C"
        full = "-".join(simplified)
        pot_type = "call"

    note_parts = [
        f"⚠ 多人底池，簡化為 {first_pos} open vs {second_pos} {pot_type} 單挑分析",
    ]
    if adjusted_depth != depth:
        note_parts.append(
            f"有效籌碼調整: {hand['effective_bb']}bb → {adjusted_eff:.0f}bb"
            f"（扣除底池死錢 ~{dead_money:.0f}bb）"
        )

    return full, adjusted_depth, "\n".join(note_parts), {first_pos, second_pos}


def _simplify_multiway(hand: dict, hero_pos: str, gametype: str, depth: float) -> tuple[str, float, str, set[str] | None]:
    """Detect multiway pot and simplify to heads-up if needed.

    Returns (preflop_actions, adjusted_depth, simplification_note, active_positions).
    active_positions is the set of 2 positions in the simplified HU, or None if no simplification.
    If not multiway, returns (original_preflop, original_depth, "", None).
    """
    preflop = hand["preflop_actions"]
    streets = hand.get("streets") or hand.get("postflop_actions", [])
    parts = preflop.split("-")

    # Count non-fold actions in first 8 positions
    non_fold = [i for i in range(min(len(parts), 8)) if parts[i] not in ("F", "")]
    if len(non_fold) <= 2:
        return preflop, depth, "", None
    # More than two players entered initially, but continuation folds may have
    # already left a genuine HU flop. GTOW's tree supports that full preflop
    # history (e.g. open + cold-call + squeeze, cold-caller folds), so keep the
    # real node instead of collapsing/recasting and changing ranges/depth.
    flop_reachers = _reaches_flop(preflop)
    if streets and hero_pos in flop_reachers and len(flop_reachers) == 2:
        return preflop, depth, "", None

    # Multiway — find earliest point where hand becomes HU involving hero.
    # Walk street by street: track who's still in. As soon as it drops to
    # 2 players including hero, simplify to that HU.
    if streets:
        active = set()
        folded = set()
        # Collect all positions that appear in any street
        for street in streets:
            for act in street.get("actions", []):
                active.add(act["position"])

        # Walk action-by-action to find the earliest point the pot becomes
        # heads-up *with hero still in it*. Folds must be evaluated one at a
        # time, NOT batched per street: when BTN bets the turn and BB folds
        # BEFORE hero folds, the pot is momentarily HJ-vs-BTN with hero still
        # in — that is the real HU node hero faced and folded at. Batching the
        # whole turn's folds (BB and hero together) collapsed it straight to
        # {BTN}, dropped hero, and skipped simplification entirely (H3506).
        villain_pos = None
        for street in streets:
            # Already heads-up coming into this street — either only two seats
            # ever act postflop (a cold-caller folded pre-flop and never appears
            # in the streets, e.g. H2915), or a prior street's folds already left
            # {hero, villain}. Settle the villain before walking this street.
            remaining = [p for p in active if p not in folded]
            if len(remaining) == 2 and hero_pos in remaining:
                villain_pos = next(p for p in remaining if p != hero_pos)
                break
            for act in street.get("actions", []):
                if act["action"] != "F":
                    continue
                folded.add(act["position"])
                remaining = [p for p in active if p not in folded]
                if len(remaining) == 2 and hero_pos in remaining:
                    villain_pos = next(p for p in remaining if p != hero_pos)
                    break
                if len(remaining) == 1 and hero_pos in remaining:
                    # Only hero remains — everyone else folded. Pick the last
                    # non-hero opponent who put money/action in this street.
                    for prev in reversed(street.get("actions", [])):
                        if prev["position"] != hero_pos and prev["action"] != "X":
                            villain_pos = prev["position"]
                            break
                    if villain_pos:
                        break
            if villain_pos:
                break

        if not villain_pos:
            # Still multiway at end of all streets, or no villain found
            return preflop, depth, "", None
    else:
        # Preflop-only: solver handles multiway preflop natively, no simplification needed
        return preflop, depth, "", None
    # ── Simplify to heads-up ──
    # Prefer the REAL betting structure: fold every non-hero, non-villain pure
    # cold-caller into a single pre-flop fold, keeping hero, the villain, and
    # every raiser hero faced. When that leaves only {hero, villain} reaching the
    # flop, it solves the exact node the hand reached (H3480: hero LJ flat-called
    # UTG+1's open then called the SB squeeze — NOT opened), mirroring the GTOW
    # deep-link so analysis == deep-link == reality.
    real = _collapse_multiway_to_hu(preflop, hero_pos, villain_pos)
    if _reaches_flop(real) <= {hero_pos, villain_pos}:
        # SPR-matched depth. The collapsed HU line drops the cold-callers' dead
        # money, so the solver models a SMALLER pot than reality and its flop SPR
        # would run too deep. Gently compress the effective stack by the pot ratio
        # (solver_pot / real_pot) so SPR_solver ≈ SPR_real. This is far milder
        # than the old `effective_bb - dead_money` hack, which over-reduced and
        # tipped the preflop node into all-ins — distorting the very range that
        # reaches the flop. Clamp the reduction to 25% to keep preflop off that
        # all-in shelf even when several cold-callers inflate the pot. Bet sizing
        # is still pot-ratio'd against the REAL pot in the action loop.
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
        # Floor: stop compressing once it would drop into all-in-preflop
        # territory — keep the real depth there (item-2 behaviour) rather than
        # corrupt the preflop range. Skip compression entirely if the real stack
        # is already at/below the floor.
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

    # Still multiway to the flop — a non-hero, non-villain raiser also reaches the
    # flop, so no faithful HU node exists. Fall back to recasting hero/villain as
    # opener/3-bettor: less faithful preflop, but the solver always has data.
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
