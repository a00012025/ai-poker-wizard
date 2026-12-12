"""Pot accounting and postflop size selection on the solver action grid."""

from src.gtow.api import (
    find_closest_action, find_closest_action_postflop,
    find_closest_nonallin_postflop_action,
)


def _compute_preflop_pot(
    preflop_actions: str,
    effective_bb: float,
    num_players: int = 8,
    ante_per_player: float = 0.0,
) -> float:
    """Compute the pot at the start of the flop from original preflop actions."""
    parts = preflop_actions.split("-")

    # Initial: SB posts 0.5, BB posts 1.0
    seat_count = max(num_players, len(parts), 2)
    investments = [0.0] * seat_count
    sb_idx = max(0, num_players - 2)
    bb_idx = max(1, num_players - 1)
    investments[sb_idx] = 0.5  # SB
    investments[bb_idx] = 1.0  # BB
    current_bet = 1.0  # BB is the initial bet to match

    for i in range(min(len(parts), num_players)):
        code = parts[i]
        if code in ("F", ""):
            pass
        elif code == "C":
            investments[i] = current_bet
        elif code.startswith("R"):
            try:
                investments[i] = float(code[1:])
                current_bet = investments[i]
            except ValueError:
                pass
        elif code == "AI":
            investments[i] = effective_bb
            current_bet = effective_bb

    # Continuation actions (re-raises after initial 8 positions)
    if len(parts) > num_players:
        active = [i for i in range(num_players) if parts[i] not in ("F", "")]
        cont_idx = 0
        for j in range(num_players, len(parts)):
            if cont_idx >= len(active):
                cont_idx = 0
            pos = active[cont_idx]
            code = parts[j]
            if code == "C":
                investments[pos] = current_bet
            elif code.startswith("R"):
                try:
                    investments[pos] = float(code[1:])
                    current_bet = investments[pos]
                except ValueError:
                    pass
            elif code == "AI":
                investments[pos] = effective_bb
                current_bet = effective_bb
            cont_idx += 1

    return sum(investments) + (ante_per_player * num_players)


def _find_action_by_pot_pct(available_actions: list, bet_size: float,
                            actual_pot: float, *, target_pct: float | None = None,
                            allow_allin_snap: bool = True) -> str:
    """Find closest action by pot percentage rather than absolute size.

    Computes the hero/villain bet as a fraction of the actual pot, then
    converts to the solver's pot context for matching. Guarded against
    bet_size values that are actually percentages (LLM sometimes emits
    "R size=40" meaning 40% pot): if bet_size/actual_pot exceeds 2.0
    the value is almost certainly not raw bb, so defer to
    find_closest_action_postflop which has percentage-detection logic.

    All-in protection: a near-shove must snap to the all-in node, not to a
    pot-fraction bucket. ``find_closest_action_postflop`` keeps the all-in only
    when the bet is genuinely close to the stack (e.g. a 40bb shove into a 43.5bb
    stack); otherwise it returns a real raise and pot-ratio matching proceeds.
    This guard is shared by the deep-link resolver (gtow_action_resolver) so the
    two pipelines snap shoves identically (H3480).
    """
    if allow_allin_snap:
        postflop_code = find_closest_action_postflop(available_actions, bet_size)
        allin_codes = {
            a["action"]["code"]
            for a in available_actions
            if a.get("action", {}).get("allin")
        }
        if postflop_code in allin_codes:
            return postflop_code
    target_pct = target_pct if target_pct is not None else bet_size / actual_pot

    # Guard: bet_size that looks like a percentage rather than raw bb.
    # Real raw-bb bets top out around 100%-200% pot (overbets); anything
    # above 200% of actual_pot is overwhelmingly a percentage the parser
    # forgot to convert. find_closest_action_postflop already handles
    # this case by auto-detecting and converting.
    if target_pct > 2.0:
        return find_closest_action_postflop(available_actions, bet_size)

    # Compute solver pot from any available raise action's betsize_by_pot
    solver_pot = None
    for entry in available_actions:
        action = entry["action"]
        pct = action.get("betsize_by_pot")
        if pct and float(pct) > 0:
            solver_pot = float(action["betsize"]) / float(pct)
            break

    # Exact-match shortcut: if target equals one of the available betsizes
    # closely, use it directly. Pot-pct conversion is only needed when the
    # solver's pot context drifts from actual_pot (e.g. preflop R2→R2.2
    # normalization). When hero's bb amount lands on an available bucket
    # exactly, that's the answer regardless of pot accounting — and it
    # avoids midpoint ties caused by missing antes (regression H2797:
    # actual_pot=2.0 missing ante → target_pct=0.5 → tie between R1/R2,
    # float tips to R2 even though hero bet exactly the R1 betsize).
    #
    # BUT only when the solver's pot matches the real pot. In a multiway
    # dead-money pot the solver models a much SMALLER pot than reality, so a raw
    # bb that coincidentally equals a bucket's ABSOLUTE size is not that bucket's
    # pot FRACTION (a 2.7bb bet that is 1/3 of the real 8bb pot must not snap to
    # the solver's 2.75bb half-pot bucket). Skip the shortcut once the real pot
    # exceeds the solver pot by >15% (dead money present) and let pot ratio decide
    # — H2797 is unaffected there actual_pot ≤ solver_pot.
    if not solver_pot or actual_pot <= solver_pot * 1.15:
        for entry in available_actions:
            action = entry["action"]
            code = action["code"]
            if code in ("X", "F"):
                continue
            if not allow_allin_snap and action.get("allin"):
                continue
            size = float(action.get("betsize") or 0)
            action_pct_raw = action.get("betsize_by_pot")
            action_pct = (
                float(action_pct_raw)
                if action_pct_raw not in (None, "") else None
            )
            pct_is_compatible = (
                action_pct is None or abs(action_pct - target_pct) <= 0.20
            )
            if (size > 0 and pct_is_compatible
                    and abs(size - bet_size) / max(size, bet_size) < 0.05):
                return code

    if solver_pot:
        # Compare the same dimension GTOW Analyze records: betsize_by_pot.
        # This is especially important for raises, where the raw target is a
        # total-to amount but the percentage is raise increment / pot after
        # calling. Absolute-bb matching picks the wrong branch after earlier
        # off-tree sizing drift (d8622ce7).
        pct_actions = [
            a for a in available_actions
            if a.get("action", {}).get("betsize_by_pot") not in (None, "")
            and a.get("action", {}).get("code") not in ("X", "C", "F")
        ]
        if pct_actions:
            return min(
                pct_actions,
                # GTOW resolves exact percentage midpoints upward (real 50%
                # between 37.5% and 62.5% -> 62.5%, b3734adc). Stable explicit
                # tie-break avoids list-order/float-dependent lower snapping.
                key=lambda a: (
                    round(abs(float(a["action"]["betsize_by_pot"]) - target_pct), 12),
                    -float(a["action"]["betsize_by_pot"]),
                ),
            )["action"]["code"]
        solver_bet = target_pct * solver_pot
        return find_closest_action(available_actions, solver_bet)

    # Fallback to absolute matching
    return find_closest_action(available_actions, bet_size)


def _find_postflop_allin_action(
    available_actions: list[dict], target_size: float | int | None,
) -> str:
    """Resolve an explicit shove without ever mapping an unsized AI to check.

    Passing an unsized ``AI`` (target zero) to ``find_closest_action`` returns
    ``X`` immediately.  H3870 then analyzed Hero's river fold as though SB had
    checked.  Use the solver's all-in branch when the amount is unknown.  When
    an amount exists, keep the deeper-avatar nearest-size behavior but limit
    candidates to aggressive actions so a shove cannot become check/call.
    """
    try:
        size = float(target_size or 0)
    except (TypeError, ValueError):
        size = 0.0
    aggressive = [
        entry for entry in available_actions
        if entry.get("action", {}).get("code") not in ("X", "C", "F")
    ]
    if size > 0 and aggressive:
        return find_closest_action(aggressive, size)
    allin = next(
        (
            entry.get("action", {}).get("code")
            for entry in aggressive
            if entry.get("action", {}).get("allin")
        ),
        None,
    )
    if allin:
        return allin
    if aggressive:
        return max(
            aggressive,
            key=lambda entry: float(entry.get("action", {}).get("betsize") or 0),
        )["action"]["code"]
    return "RAI"


def _solver_action_pot_pct(solution: dict, action_code: str | None) -> float | None:
    """Return the solver bucket's pot percentage for an action code."""
    if not solution or not action_code:
        return None
    for asol in solution.get("action_solutions", []):
        if asol.get("action", {}).get("code") != action_code:
            continue
        pct = asol.get("action", {}).get("betsize_by_pot")
        if pct is None:
            return None
        try:
            return float(pct)
        except (TypeError, ValueError):
            return None
    return None


def resolve_postflop_raise(
    available, action, size, fraction, *, allin, pot, outstanding, invested,
):
    """Explicit shoves use absolute amounts. Raises use the pot after calling."""
    if allin or action.startswith("AI"):
        return _find_postflop_allin_action(available, size)
    if fraction is not None:
        return find_closest_nonallin_postflop_action(available, size, fraction) or action
    if pot > 0:
        if outstanding > 0:
            call = max(0.0, outstanding - invested)
            fraction = max(0.0, size - outstanding) / max(pot + call, 1e-9)
        else:
            fraction = size / pot
        return _find_action_by_pot_pct(
            available, size, pot, target_pct=fraction, allow_allin_snap=False,
        )
    if not size and action.startswith("R"):
        raises = [a for a in available if a["action"]["code"] not in ("X", "C", "F")]
        available = raises or available
    return find_closest_nonallin_postflop_action(available, size) or action
