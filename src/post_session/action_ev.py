"""Compare raw solver action EVs at fixed strategies, independently of hand grading."""

from math import isfinite

from src.solver.ev_units import ev_units
from src.solver.strategy import (
    HAND_TO_169, HANDS_169, _CLASS_INDICES, _COMBO_INDEX, _get_board_cards, _player_info,
    combo_index_for_hand, normalize_hand_name,
)


def _selection(size: int, hand: str | None, board: set[str]):
    if hand is None:
        return range(size)
    if len(hand) == 4:
        index = combo_index_for_hand(hand)
        if index is None or board.intersection(_COMBO_INDEX[index]):
            return None
        if size == 1326:
            return [index]
    name = normalize_hand_name(hand)
    if name not in HAND_TO_169 or (len(hand) != 4 and name != hand):
        return None
    return [HAND_TO_169[name]] if size == 169 else _CLASS_INDICES[name]


def _number(value) -> bool:
    return type(value) in (int, float) and isfinite(value)


def _comparison(actions: dict, action: str, compare_to: str) -> dict | None:
    for values in actions.values():
        frequency = values["frequency"]
        if not _number(values["ev"]) or not _number(frequency) or not 0 <= frequency <= 1.000001:
            return None
        # Single-precision sums in native solutions occasionally exceed one by one ULP.
        values["frequency"] = min(frequency, 1.0)
    if not any(v["frequency"] for v in actions.values()):
        return None
    best = max(actions, key=lambda code: actions[code]["ev"])
    reference = best if compare_to == "best" else compare_to
    ev = actions[action]["ev"]
    return {
        "actions": actions, "best_action": best,
        "delta_ev": ev - actions[reference]["ev"],
        "simplification_cost": actions[best]["ev"] - ev,
    }


def compare_action_ev(solution: dict, action: str, compare_to: str = "best",
                      hand: str | None = None, limit: int = 12) -> dict:
    """Reach-weight each class or combo before truncating the largest absolute gaps.

    'best' is the raw maximum per row, including zero-frequency actions. Raw gaps
    may reflect solver noise or terminal accounting and are not played-hand verdicts.
    """
    game = solution.get("game") or {}
    position = game.get("active_position")
    board = _get_board_cards(game.get("board") or "")
    reach = _player_info(solution, position).get("range") or []
    size = len(reach)
    lines = solution.get("action_solutions") or []
    if not position or not lines or size not in (169, 1326) or (size == 169 and board):
        return {"status": "incomplete_data"}
    codes = [(line.get("action") or {}).get("code") for line in lines]
    if not all(codes) or len(set(codes)) != len(codes):
        return {"status": "incomplete_data"}
    if action not in codes or (compare_to != "best" and compare_to not in codes):
        return {"status": "invalid_action", "available_actions": codes}
    indices = _selection(size, hand, board)
    if indices is None:
        return {"status": "invalid_hand"}
    if any(len(line.get(key) or []) != size for line in lines for key in ("evs", "strategy")):
        return {"status": "incomplete_data"}

    rows = []
    for index in indices:
        if size == 1326 and board.intersection(_COMBO_INDEX[index]):
            continue
        weight = reach[index]
        if not _number(weight) or weight < 0:
            return {"status": "incomplete_data"}
        if weight < 1e-12:
            continue
        if size == 169:
            name = HANDS_169[index]
            weight *= len(_CLASS_INDICES[name])
        else:
            name = "".join(_COMBO_INDEX[index])
        actions = {code: {"ev": line["evs"][index], "frequency": line["strategy"][index]}
                   for code, line in zip(codes, lines)}
        comparison = _comparison(actions, action, compare_to)
        if comparison is None:
            return {"status": "incomplete_data"}
        rows.append({"hand": name, "weighted_combos": weight, **comparison})
    if not rows:
        return {"status": "offrange" if hand else "no_solution", "position": position}

    total = sum(row["weighted_combos"] for row in rows)

    def mean(get):
        return sum(row["weighted_combos"] * get(row) for row in rows) / total

    averages = {
        code: {key: mean(lambda row: row["actions"][code][key]) for key in ("ev", "frequency")}
        for code in codes
    }
    rows.sort(key=lambda row: abs(row["delta_ev"]), reverse=True)
    units = ev_units(solution)
    result = {
        "status": "ok", "position": position, "action": action, "compare_to": compare_to,
        "granularity": "class" if size == 169 else "combo",
        **units.metadata, "best_basis": "raw_max", "actions": averages,
        "delta_ev": mean(lambda row: row["delta_ev"]),
        "simplification_cost": mean(lambda row: row["simplification_cost"]),
        "weighted_combos": total, "row_count": len(rows), "rows": rows[:limit],
    }
    if units.source:
        for row in [result, *result["rows"]]:
            for values in row["actions"].values():
                values.update(units.fields(values["ev"]))
            for key in ("delta_ev", "simplification_cost"):
                row.update(units.fields(row[key], key, gap=True))
    return result
