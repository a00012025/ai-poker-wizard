"""Pure solver-node navigation for follow-up MCP queries.

The caller fetches next-actions from the user's authenticated solver session.
This module chooses only among those advertised branches and returns the exact
action line to query next, including any sizing snap.
"""

from __future__ import annotations

import math
import re
from typing import Any


_STREETS = {"preflop", "flop", "turn", "river"}
_RAISE_SIZE = re.compile(r"R([0-9]+(?:\.[0-9]+)?)$")


def normalize_preflop_prefix(
    preflop_actions: str,
    *,
    players_at_table: int = 8,
    acting_position: str | None = None,
) -> dict[str, Any]:
    """Align a physical table's preflop line to the 8-seat MTT solver tree.

    Trailing folds from the target onward are stripped only if *all* remaining
    actions are folds.  For shorter tables, leading folds represent empty early
    seats, matching the bot's MTTGeneral approximation.
    """
    from src.hands.position_constants import POSITION_ORDER, POSITION_ORDERS

    if players_at_table not in POSITION_ORDERS or players_at_table > 8:
        raise ValueError("players_at_table must be between 2 and 8 for this MTT tree")
    physical = POSITION_ORDERS[players_at_table]
    if acting_position is not None and acting_position not in physical:
        raise ValueError("acting_position is absent from the physical table")
    parts = [part for part in preflop_actions.split("-") if part]
    truncated = 0
    if acting_position is not None:
        target_index = physical.index(acting_position)
        if len(parts) > target_index and all(part == "F" for part in parts[target_index:]):
            truncated = len(parts) - target_index
            parts = parts[:target_index]
    padding = 8 - players_at_table
    solver_parts = (["F"] * padding) + parts
    solver_position = (POSITION_ORDER[padding + physical.index(acting_position)]
                       if acting_position is not None else None)
    return {
        "preflop_actions": "-".join(solver_parts),
        "solver_position": solver_position,
        "padded_leading_folds": padding,
        "truncated_trailing_folds": truncated,
        "approximation_notes": (["physical table padded to the 8-seat MTT solver tree"]
                                if padding else []),
    }


def advance_node(
    spot: dict[str, Any],
    available_actions: list[dict[str, Any]],
    *,
    street: str,
    action_code: str | None = None,
    bet_size_bb: float | None = None,
    pot_fraction: float | None = None,
) -> dict[str, Any]:
    """Pick an advertised solver branch and append its exact code to a node.

    The request supplies exactly one selector.  Percent-of-pot input remains in
    that dimension and uses the bot's existing midpoint/upward sizing rule.
    """
    selectors = sum(value is not None for value in (action_code, bet_size_bb, pot_fraction))
    if street not in _STREETS:
        return {"status": "invalid_request", "reason": "Use preflop, flop, turn or river for street."}
    if selectors != 1:
        return {"status": "invalid_request",
                "reason": "Supply exactly one of action_code, bet_size_bb or pot_fraction."}
    if bet_size_bb is not None and (not math.isfinite(bet_size_bb) or bet_size_bb <= 0):
        return {"status": "invalid_request", "reason": "bet_size_bb must be finite and positive."}
    if pot_fraction is not None and (not math.isfinite(pot_fraction) or pot_fraction <= 0):
        return {"status": "invalid_request", "reason": "pot_fraction must be finite and positive."}

    actions = [entry.get("action", entry) for entry in available_actions]
    by_code = {str(action.get("code")): action for action in actions if action.get("code")}
    codes = list(by_code)
    if not codes:
        return {"status": "no_actions", "available_action_codes": []}

    selected = action_code
    requested_size = bet_size_bb
    if action_code == "AI":
        selected = next((code for code, action in by_code.items()
                         if action.get("allin") or code == "RAI"), None)
    elif action_code and action_code not in by_code and street == "preflop":
        numeric = _RAISE_SIZE.fullmatch(action_code)
        if numeric:
            requested_size = float(numeric.group(1))
            selected = None

    if requested_size is not None:
        raises = [action for action in actions
                  if _RAISE_SIZE.fullmatch(str(action.get("code", "")))
                  and not action.get("allin")
                  and action.get("betsize") is not None]
        # Match the bot's absolute-size closest branch, preserving server order
        # on ties.  Keep this pure so node navigation never loads credentials.
        selected = min(raises, key=lambda action: abs(
            float(action["betsize"]) - requested_size))["code"] if raises else None
    elif pot_fraction is not None:
        raises = [action for action in actions
                  if _RAISE_SIZE.fullmatch(str(action.get("code", "")))
                  and not action.get("allin")
                  and action.get("betsize_by_pot") not in (None, "")]
        # Same closest fraction and upward midpoint tie behavior as the bot.
        selected = min(raises, key=lambda action: (
            round(abs(float(action["betsize_by_pot"]) - pot_fraction), 12),
            -float(action["betsize_by_pot"])))['code'] if raises else None

    if selected not in by_code:
        return {"status": "action_unavailable", "available_action_codes": codes}

    chosen = by_code[selected]
    if requested_size is not None:
        actual = chosen.get("betsize")
        approximation = actual is None or not math.isclose(float(actual), requested_size,
                                                             rel_tol=1e-6, abs_tol=1e-6)
    elif pot_fraction is not None:
        actual = chosen.get("betsize_by_pot")
        approximation = actual is None or not math.isclose(float(actual), pot_fraction,
                                                             rel_tol=1e-6, abs_tol=1e-6)
    else:
        approximation = False

    key = "preflop_actions" if street == "preflop" else f"{street}_actions"
    old_line = str(spot.get(key) or "")
    next_spot = dict(spot)
    first_in = spot.get("first_in_position")
    if first_in:
        from src.hands.position_constants import POSITION_ORDER

        if street != "preflop" or first_in not in POSITION_ORDER:
            return {"status": "invalid_request"}
        if old_line:
            return {"status": "invalid_request"}
        old_line = "-".join("F" for _ in range(POSITION_ORDER.index(first_in)))
        next_spot["first_in_position"] = None
    next_spot[key] = f"{old_line}-{selected}" if old_line else selected
    return {
        "status": "ok", "spot": next_spot, "chosen_action": chosen,
        "sizing_approximation": approximation,
        "requested_bet_size_bb": bet_size_bb,
        "requested_pot_fraction": pot_fraction,
        "requested_action_code": action_code,
    }
