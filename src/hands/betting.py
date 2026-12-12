"""Pot accounting and postflop size selection on the solver action grid."""

from itertools import chain, cycle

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

    investments = [0.] * max(num_players, 2)
    investments[-2:] = [.5, 1.]
    current_bet = 1.
    active = [i for i, code in enumerate(parts[:num_players]) if code not in ("F", "")]
    seats = chain(range(num_players), cycle(active))
    for seat, code in zip(seats, parts):
        if code == "AI":
            current_bet = effective_bb
        elif code.startswith("R"):
            try:
                current_bet = float(code[1:])
            except ValueError:
                continue
        elif code != "C":
            continue
        investments[seat] = current_bet

    return sum(investments) + (ante_per_player * num_players)


def _find_action_by_pot_pct(available_actions: list, bet_size: float,
                            actual_pot: float, *, target_pct: float | None = None,
                            allow_allin_snap: bool = True) -> str:
    """Preserve the pot fraction across solver trees, snapping genuine shoves first."""
    actions = [row["action"] for row in available_actions]
    if target_pct is None:
        target_pct = bet_size / actual_pot
    # A bet over 200% may be a percentage mistakenly reported as bb.
    if allow_allin_snap or target_pct > 2:
        code = find_closest_action_postflop(available_actions, bet_size)
        if target_pct > 2 or any(a.get("allin") and a["code"] == code for a in actions):
            return code

    solver_pot = None
    for action in actions:
        pct = float(action.get("betsize_by_pot") or 0)
        if pct > 0:
            solver_pot = float(action["betsize"]) / pct
            break

    # Prefer exact bets (H2797), except when multiway dead money inflates the real pot.
    if not solver_pot or actual_pot <= solver_pot * 1.15:
        for action in actions:
            if action["code"] in ("X", "F") or (not allow_allin_snap and action.get("allin")):
                continue
            pct = action.get("betsize_by_pot")
            if pct not in (None, "") and abs(float(pct) - target_pct) > .20:
                continue
            size = float(action.get("betsize") or 0)
            if size > 0 and abs(size - bet_size) / max(size, bet_size) < .05:
                return action["code"]

    if not solver_pot:
        return find_closest_action(available_actions, bet_size)

    # A raise fraction is measured after calling. GTOW rounds exact midpoints up.
    candidates = [
        (float(a["betsize_by_pot"]), a["code"]) for a in actions
        if a.get("betsize_by_pot") not in (None, "") and a["code"] not in ("X", "C", "F")
    ]
    if not candidates:
        return find_closest_action(available_actions, target_pct * solver_pot)
    return min(candidates, key=lambda pair: (round(abs(pair[0] - target_pct), 12), -pair[0]))[1]


def _find_postflop_allin_action(
    available_actions: list[dict], target_size: float | int | None,
) -> str:
    """H3870: unsized shoves must not become a check or a call."""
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
    actions = [row["action"] for row in aggressive]
    for action in actions:
        if action.get("allin"):
            return action["code"]
    if not actions:
        return "RAI"
    return max(actions, key=lambda a: float(a.get("betsize") or 0))["code"]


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
