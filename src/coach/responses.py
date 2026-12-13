"""Action composition, opponent responses and their strategic implications."""
from __future__ import annotations

from collections import Counter

from src.solver import strategy as solver_strategy
from src.coach import ranges


# Action-range morphology is intentionally based on the solved action bucket,
# not a fixed slogan such as "big bet = nuts or air".  Two pair+ forms the
# durable value core; one-pair hands sit in the merge/bridge region; weak pairs
# and unpaired hands may supply the low-equity end of a polar construction.
_ACTION_VALUE_CORE = {
    "straight_flush", "quads", "full_house", "flush", "straight",
    "set", "trips", "two_pair",
}
_ACTION_MIDDLE = {
    "overpair", "top_pair", "second_pair", "third_pair",
}
_ACTION_WEAK = {
    "low_pair", "underpair", "no_made_hand", "king_high", "ace_high",
}


def action_range_profile(
    solution: dict, player_info: dict, code: str | None,
) -> dict | None:
    """Describe the solved range that takes one aggressive action.

    The shape is a statement about the action bucket at this exact node.  It
    never assumes that a size is polar merely because it is large.
    """
    if not code or not code.startswith("R"):
        return None
    action_solution = next(
        (
            row for row in (solution.get("action_solutions") or [])
            if (row.get("action") or {}).get("code") == code
        ),
        None,
    )
    if not action_solution:
        return None
    composition = ranges.action_composition(player_info, code)
    if not composition:
        return None
    value_share = sum(composition.get(name, 0.0) for name in _ACTION_VALUE_CORE)
    middle_share = sum(composition.get(name, 0.0) for name in _ACTION_MIDDLE)
    weak_share = sum(composition.get(name, 0.0) for name in _ACTION_WEAK)
    accounted = value_share + middle_share + weak_share
    middle_share += max(0.0, 1.0 - accounted)
    if value_share >= 0.35 and weak_share >= 0.12 and middle_share <= 0.30:
        shape_label = "明顯偏極化"

        def labels(group):
            names = sorted(composition, key=composition.get, reverse=True)
            return "、".join([ranges.MADE_ZH.get(n, n) for n in names
                              if n in group and composition[n] >= 0.01][:4])

        value_text = labels(_ACTION_VALUE_CORE) or "已驗證的強牌"
        weak_text = labels(_ACTION_WEAK) or "已驗證的弱端"
        interpretation = (
            f"此 action range 的價值端主要由 {value_text} 構成，"
            f"弱端主要由 {weak_text} 構成，中段成牌較少；"
            "可描述成已驗證價值端加弱端詐唬候選，"
            "但不能簡化成 literal nuts-or-air"
        )
    elif middle_share >= 0.35:
        shape_label = "merged／線性"
        interpretation = (
            "此 action range 含有大量一對類中段牌力，不是只由強牌與空氣組成"
        )
    else:
        shape_label = "混合結構"
        interpretation = "此 action range 同時含強端、中段與弱端，沒有足夠證據貼純極化標籤"
    return {
        "action_label": ranges.action_label(
            action_solution,
            any(
                (row.get("action") or {}).get("code") in {"F", "C"}
                for row in (solution.get("action_solutions") or [])
            ),
        ),
        "shape_label": shape_label,
        "interpretation": interpretation,
    }


def facing_allin_range(spot: dict, villain: str, villain_pi: dict) -> dict | None:
    """Describe the range already conditioned on Villain's preceding jam."""
    street = spot.get("street") or ""
    actions = str((spot.get("params") or {}).get(f"{street}_actions") or "")
    if not actions or actions.split("-")[-1] != "RAI":
        return None

    def labels(key, names, exclude=None):
        rows = villain_pi.get(key) or []
        sorted_rows = sorted(rows, key=lambda r: -ranges.as_float(r.get("total_combos")))
        return [names.get(name, name) for row in sorted_rows
                if ranges.as_float(row.get("total_combos")) > 0
                and (name := ranges.normalize_category(row.get("name"))) and name != exclude][:4]

    counters = villain_pi.get("simple_hand_counters") or {}
    masses = {k: ranges.as_float(row.get("total_combos")) for k, row in counters.items()}
    classes = [name for name, mass in Counter(masses).most_common(6) if mass > 0]
    made = labels("hand_categories", ranges.MADE_ZH)
    draws = labels("draw_categories", ranges.DRAW_ZH, "no_draw")
    if not made and not draws and not classes:
        return None
    parts = []
    if made:
        parts.append("主要牌型是 " + "、".join(made))
    if classes:
        parts.append("代表 hand classes 有 " + "、".join(classes))
    if draws:
        parts.append("也包含 " + "、".join(draws))
    if made and draws:
        parts.append("白話說，成牌負責取 value，聽牌則保留被跟注後的改善 equity")
    return {
        "actor": villain,
        "interpretation": f"{villain} 在 {street.capitalize()} 的 all-in range：" + "；".join(parts),
    }


def allin_calling_math(facing_range: dict | None, node: dict,
                        combo_equity: float | None, hero: str,
                        hero_hand: str) -> dict | None:
    if not facing_range or combo_equity is None:
        return None
    required = node.get("pot_odds")
    if required is None or required < 0:
        return None
    enough = combo_equity >= required
    villain = facing_range["actor"]
    return {
        "required_equity": required,
        "combo_equity": combo_equity,
        "interpretation": (
            f"{hero} 跟注至少需要 {ranges.pct(required)}% equity；{hero_hand} 對這個 "
            f"{villain} all-in range 的 equity 約 {ranges.pct(combo_equity)}%，"
            f"所以{'可以跟注' if enough else '不夠，應該 fold'}"
        ),
    }


def aggressive_branch_action(
    actions: list[dict], actual: dict | None, preferred: dict,
) -> dict | None:
    """Choose the action whose job should be explained.

    Explain the real bet/raise when Hero took one.  When Hero checked, explain
    the solver's main aggressive alternative so the check can be contrasted
    against an actual value/bluff/protection branch rather than generic prose.
    """
    if actual and (actual.get("code") or "").startswith("R"):
        return actual
    if (preferred.get("code") or "").startswith("R"):
        return preferred
    aggressive = [row for row in actions if (row.get("code") or "").startswith("R")]
    return max(aggressive, key=lambda row: row.get("frequency", 0.0), default=None)
