"""Replay a postflop street using raw stakes for pots and solver codes for queries."""

from src.hands.betting import resolve_postflop_raise
from src.hands.card_display import cards_to_emoji

STREET_NAMES = ("flop", "turn", "river")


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


def replay_postflop(streets, raw_line, *, hero, solver_position, display_position,
                    no_hero_hand, pot, tree, flop_tree, next_actions):
    """Replay the raw line, using one selected solver tree for every postflop node."""
    hero_spots = []
    board = ""
    actions = {f"{street}_actions": "" for street in STREET_NAMES}
    all_in_resolved = False  # True after an all-in is called — no further betting

    # Check if preflop ended with all-in called
    _raw_pf_parts = raw_line.split("-")
    if len(_raw_pf_parts) >= 2 and _raw_pf_parts[-1] == "C":
        prev = _raw_pf_parts[-2]
        if prev == "AI" or prev.startswith("AI") and prev[2:].replace(".", "", 1).isdigit():
            all_in_resolved = True

    # Track action strings at each street boundary (for hypothetical queries)
    street_states = {}
    selected = None

    for street_idx, street in enumerate(streets):
        street_name = STREET_NAMES[street_idx]
        action_key = f"{street_name}_actions"
        if all_in_resolved:
            break
        if street_idx == 0:
            board = street.get("board") or street.get("cards") or street.get("card", "")
            street_header = f"【Flop: {cards_to_emoji(board)}】"
        else:
            card = street.get("card") or street.get("cards", "")
            board += card
            street_header = f"【{street_name.capitalize()}: {cards_to_emoji(card)}（Board: {cards_to_emoji(board)}）】"

        acts = street.get("actions")
        has_later = any(s.get("actions") for s in streets[street_idx + 1:])
        if not acts and has_later:
            actions[action_key] = "X-X"
            continue
        if not acts and not no_hero_hand:
            continue

        street_states[street_name] = {"board": board, **actions}
        if street_idx == 0:
            tree, selected = flop_tree(board, bool(acts))
        params = {**tree, **street_states[street_name]}
        if not acts:
            hero_spots.append({
                "street": street_name, "header": street_header,
                "params": params,
                "solver_hero_pos": solver_position, "action_desc": None,
            })
            continue

        # A parser may omit hero's only response to the last bet.
        if acts[-1]["action"] not in ("X", "F") and not any(a["position"] == hero for a in acts):
            acts.append({"position": hero, "action": "C", "size": acts[-1].get("size", 0)})

        spots, actions[action_key], pot, all_in_resolved = replay_street(
            acts, street=street_name, header=street_header,
            params=params, hero=hero, solver_position=solver_position, display_position=display_position,
            pot=pot, next_actions=next_actions,
        )
        hero_spots.extend(spots)
        if has_later and not all_in_resolved and actions[action_key] == "X":
            actions[action_key] = "X-X"

    # A final check can leave a pending hero decision without an action token.
    last_actions = streets[-1].get("actions", []) if streets else []
    if (last_actions and not all_in_resolved
            and not any(a["position"] == hero for a in last_actions)):
        params = dict(tree, board=board)
        for street in STREET_NAMES[:len(streets)]:
            key = f"{street}_actions"
            params[key] = actions[key]
        card = streets[-1].get("card") or board
        hero_spots.append({
            "street": street_name,
            "header": f"{street_name.capitalize()}: {cards_to_emoji(card)}",
            "params": params,
            "solver_hero_pos": solver_position,
            "action_desc": "→ Hero 的決策點",
            "taken_code": None,
            "street_actions_before_hero": [
                {"position": a.get("position"), "action": a.get("action"), "size": a.get("size", 0)}
                for a in last_actions
            ],
        })

    return hero_spots, actions, street_states, selected
