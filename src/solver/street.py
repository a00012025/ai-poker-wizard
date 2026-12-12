"""Replay a postflop street using raw stakes for pots and solver codes for queries."""

from src.hands.betting import resolve_postflop_raise


def _size(action, amount):
    if not amount and action.startswith(("R", "AI")):
        suffix = action[2:] if action.startswith("AI") else action[1:]
        try:
            return float(suffix or 0)
        except ValueError:
            pass
    return amount


def _duplicate(history, position, action, size, hero):
    if position != hero and action == "X":
        return any(row["position"] == position for row in history)
    if not history or action in ("X", "C", "F"):
        return False
    # H2915: an OCR sticker can echo a call as a second bet by the same seat.
    last = history[-1]
    if last["position"] != position or last["action"] != "C":
        return False
    called = float(last["size"] or 0)
    return not size or not called or abs(float(size) - called) <= .1


def _describe(position, action, size, fraction, code):
    amount = f" {size}bb" if size else ""
    if not size and fraction is not None:
        amount = f" {float(fraction):.0%} pot"
    text = f"  → 實際行動: {position} {action}{amount}（solver code: {code}）"
    if size and code and code.startswith("R"):
        try:
            snapped = float(code[1:])
        except ValueError:  # RAI has no numeric size.
            return text
        error = abs(snapped - size) / size
        if snapped > 0 and error > .25:
            text += f" ⚠ 尺寸樹外：以最近的 {code} 近似（差 {error:.0%}）"
    return text


def replay_street(acts, *, street, header, params, hero, solver_position,
                  display_position, pot, next_actions):
    """Return hero decisions, resolved line, closing pot and whether a shove was called."""
    key = f"{street}_actions"
    line = params[key]
    history = []
    spots = []
    invested = {}
    outstanding = 0
    facing_allin = terminal = False
    for act in acts:
        pos, action = act["position"], act["action"]
        size = _size(action, act.get("size", 0))
        if _duplicate(history, pos, action, size, hero):
            continue

        node = {**params, key: line}
        fraction = act.get("pot_fraction")
        code = action
        aggressive = action not in ("X", "C", "F")
        if aggressive:
            available = next_actions(**node)["next_actions"]["available_actions"]
            code = resolve_postflop_raise(
                available, action, size, fraction, allin=act.get("allin"),
                pot=pot, outstanding=outstanding, invested=invested.get(pos, 0),
            )
        if pos == hero:
            ratio = float(fraction) if fraction is not None else None
            if ratio is None and aggressive and size and pot > 0 and outstanding == 0:
                ratio = size / pot
            spots.append({
                "street": street,
                "header": header if not spots else None,
                "params": node,
                "solver_hero_pos": solver_position,
                "action_desc": _describe(display_position, action, size, fraction, code),
                "taken_code": code,
                "actual_pot_pct": ratio,
                "facing_allin": facing_allin,
                "street_actions_before_hero": history.copy(),
            })

        if pot > 0 and action not in ("X", "F"):
            if aggressive and fraction is not None and not size:
                # A fraction alone does not establish a new absolute pot.
                pot = outstanding = 0
            else:
                if aggressive:
                    outstanding = size
                pot += outstanding - invested.get(pos, 0)
                invested[pos] = outstanding

        line = f"{line}-{code}" if line else code
        history.append({"position": pos, "action": action, "size": size})
        terminal |= code == "C" and facing_allin
        facing_allin = code == "RAI" or action.startswith("AI") or bool(act.get("allin"))
    return spots, line, pot, terminal
