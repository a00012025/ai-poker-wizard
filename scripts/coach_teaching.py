#!/usr/bin/env python3
"""Deterministic teaching skeletons for the initial coaching reply.

The solver decides *what is true*.  This module compresses those facts into a
small teaching card: the relevant range structure, the exact combo's role, and
whether blockers or size construction are actually supported by the node.  The
LLM may explain this card, but it must not invent a different range story.
"""
from __future__ import annotations

import logging
import math
import re
from dataclasses import dataclass, field

from coach_causal_rules import select_causal_mechanisms
import gto_formatter as gf


_MADE_ZH = {
    "no_made_hand": "未成牌",
    "king_high": "K 高",
    "ace_high": "A 高",
    "low_pair": "小對",
    "third_pair": "第三對",
    "second_pair": "第二對",
    "underpair": "低口袋對",
    "top_pair": "頂對",
    "overpair": "超對",
    "over_pair": "超對",
    "two_pair": "兩對",
    "set": "set",
    "trips": "三條",
    "straight": "順子",
    "flush": "同花",
    "full_house": "葫蘆",
    "quads": "四條",
    "straight_flush": "同花順",
}

_CATEGORY_ALIASES = {
    "fullhouse": "full_house",
    "over_pair": "overpair",
}

_DRAW_ZH = {
    "no_draw": "沒有聽牌",
    "onecard_bdfd": "單張後門同花潛力",
    "twocards_bdfd": "雙張後門同花潛力",
    "backdoor_flush_draw": "後門同花潛力",
    "gutshot": "卡順聽牌",
    "oesd": "兩頭順子聽牌",
    "flush_draw": "同花聽牌",
    "nut_flush_draw": "堅果同花聽牌",
    "combo_draw": "複合聽牌",
}

_STRONG_CATEGORIES = (
    "straight_flush", "quads", "full_house", "flush", "straight",
    "set", "trips", "two_pair", "overpair", "top_pair",
)
_POLAR_VALUE = {
    "straight_flush", "quads", "full_house", "flush", "straight", "set", "trips",
}
_POLAR_AIR = {"no_made_hand", "king_high", "ace_high"}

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

_VULNERABLE_MADE_HANDS = {
    "low_pair", "third_pair", "second_pair", "underpair", "top_pair", "overpair",
}
_VALUE_MADE_HANDS = {
    "top_pair", "overpair", "two_pair", "set", "trips", "straight", "flush",
    "full_house", "quads", "straight_flush",
}
_UNPAIRED_CATEGORIES = {"no_made_hand", "king_high", "ace_high"}
_LIVE_DRAW_CATEGORIES = {
    "gutshot", "oesd", "flush_draw", "nut_flush_draw", "combo_draw",
}
_PREFLOP_ROLE_LABELS = {
    "opener": "opener",
    "3bettor": "3-bettor",
    "4bettor": "4-bettor",
    "5bettor": "5-bettor",
    "caller": "caller",
    "limper": "limper",
    "checker": "checker",
    "unknown": "角色不明",
}


def _float(value, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _pct(value: float) -> int:
    return int(round(100 * value))


def _normalize_category(name: str | None) -> str | None:
    if not name:
        return name
    return _CATEGORY_ALIASES.get(name, name)


def _raw_hero_hand(context: dict) -> str | None:
    raw = (context.get("hand") or {}).get("hero_hand")
    if raw and gf.combo_index_for_hand(raw) is not None:
        return raw
    hand = context.get("hero_hand")
    if hand and gf.combo_index_for_hand(hand) is not None:
        return hand
    return None


def _hero_hand_or_preflop_class(context: dict) -> str | None:
    raw = _raw_hero_hand(context)
    if raw:
        return raw
    hand = gf.normalize_hand_name(
        (context.get("hand") or {}).get("hero_hand") or context.get("hero_hand") or ""
    )
    if not hand:
        return None
    try:
        from hh_deviation_check import HAND_TO_169
    except Exception:
        return None
    return hand if hand in HAND_TO_169 else None


def _players(solution: dict) -> dict[str, dict]:
    return {
        (row.get("player") or {}).get("position"): row
        for row in (solution.get("players_info") or [])
        if (row.get("player") or {}).get("position")
    }


def _category_shares(player_info: dict) -> dict[str, float]:
    shares: dict[str, float] = {}
    for row in player_info.get("hand_categories") or []:
        name = _normalize_category(row.get("name"))
        if name:
            shares[name] = shares.get(name, 0.0) + _float(row.get("total_frequency"))
    return shares


def _advanced_equity_profile(container: dict) -> dict | None:
    """Collapse GTOW's advanced buckets into stable teaching regions.

    The 90–100 bucket is a *top-equity region*, not proof of literal nuts.  The
    broader strong/middle/weak split is used only to compare two ranges or two
    action buckets at the same solved node.
    """
    rows = container.get("equity_buckets_advanced") or []
    shares = {
        row.get("name"): _float(row.get("total_frequency"), -1.0)
        for row in rows
        if row.get("name") and _float(row.get("total_frequency"), -1.0) >= 0
    }
    if not shares:
        return None
    total = sum(shares.values())
    if total <= 0:
        return None
    normalized = {name: value / total for name, value in shares.items()}
    top = normalized.get("hands_90_100", 0.0)
    strong = sum(
        value for name, value in normalized.items()
        if name in {"hands_70_80", "hands_80_90", "hands_90_100"}
    )
    middle = sum(
        value for name, value in normalized.items()
        if name in {"hands_50_60", "hands_60_70"}
    )
    weak = max(0.0, 1.0 - strong - middle)
    return {
        "top_90_100": top,
        "strong": strong,
        "middle": middle,
        "weak": weak,
        "extremes": strong + weak,
        "buckets": normalized,
    }


def _range_structure(hero: str, villain: str, hero_pi: dict,
                     villain_pi: dict) -> dict | None:
    """Quantify average/top-end range structure without claiming causality."""
    hero_profile = _advanced_equity_profile(hero_pi)
    villain_profile = _advanced_equity_profile(villain_pi)
    if not hero_profile or not villain_profile:
        return None
    top_gap = hero_profile["top_90_100"] - villain_profile["top_90_100"]
    strong_gap = hero_profile["strong"] - villain_profile["strong"]
    top_owner = hero if top_gap >= 0.02 else (villain if top_gap <= -0.02 else None)
    strong_owner = hero if strong_gap >= 0.05 else (villain if strong_gap <= -0.05 else None)
    return {
        "hero": hero_profile,
        "villain": villain_profile,
        "nut_region": {
            "label": "90–100% equity 頂端區域",
            "hero_share": hero_profile["top_90_100"],
            "villain_share": villain_profile["top_90_100"],
            "gap": top_gap,
            "owner": top_owner,
            "scope": "頂端 equity proxy，不等於 literal nuts，也不能單獨決定 size",
        },
        "strong_region": {
            "label": "70–100% equity 強端區域",
            "hero_share": hero_profile["strong"],
            "villain_share": villain_profile["strong"],
            "gap": strong_gap,
            "owner": strong_owner,
        },
    }


def _combo_category(solution: dict, player: dict, idx: int, key: str) -> str | None:
    categories = solution.get(f"{key}_range") or []
    if idx >= len(categories):
        return None
    names = {row.get("index"): row.get("name") for row in player.get(key) or []}
    return names.get(categories[idx])


def _deterministic_hand_truth(hero_hand: str, board: str) -> dict | None:
    """Cross-check exact combo categories with the repo's poker-rules evaluator."""
    try:
        from hand_eval import evaluate

        truth = evaluate(hero_hand, board)
    except (ImportError, TypeError, ValueError, IndexError):
        return None
    return truth if truth.get("made_hand") else None


def _range_band(percentile: float | None) -> str:
    if percentile is None or percentile < 0:
        return "位置不明"
    if percentile < 0.20:
        return "range 底端"
    if percentile < 0.40:
        return "range 偏下段"
    if percentile < 0.65:
        return "range 中段"
    if percentile < 0.85:
        return "range 偏上段"
    return "range 頂端"


def _action_label(action_solution: dict, facing_bet: bool) -> str:
    action = action_solution.get("action") or {}
    code = action.get("code") or ""
    if code == "X":
        return "check"
    if code == "C":
        return "call"
    if code == "F":
        return "fold"
    if code == "RAI" or action.get("allin"):
        return "all-in"
    ratio = _float(action.get("betsize_by_pot"), -1.0)
    verb = "raise" if facing_bet else "bet"
    if ratio >= 0:
        return f"{verb} {_pct(ratio)}% pot"
    return verb


def _exact_actions(solution: dict, combo_idx: int) -> list[dict]:
    facing_bet = any(
        (row.get("action") or {}).get("code") in {"F", "C"}
        for row in (solution.get("action_solutions") or [])
    )
    rows = []
    for action_solution in (solution.get("action_solutions") or []):
        strategies = action_solution.get("strategy") or []
        evs = action_solution.get("evs") or []
        if combo_idx >= len(strategies) or combo_idx >= len(evs):
            continue
        action = action_solution.get("action") or {}
        rows.append({
            "code": action.get("code"),
            "label": _action_label(action_solution, facing_bet),
            "frequency": _float(strategies[combo_idx]),
            "ev_bb": _float(evs[combo_idx]),
            "pot_ratio": _float(action.get("betsize_by_pot"), -1.0),
        })
    return rows


def _label_actual_size(actual: dict | None, spot: dict) -> dict | None:
    """Keep the real bet size visible when analysis maps it to a solver bucket."""
    if not actual or not str(actual.get("code") or "").startswith("R"):
        return actual
    actual_ratio = spot.get("actual_pot_pct")
    solver_ratio = actual.get("pot_ratio")
    if actual_ratio is None or solver_ratio is None:
        return actual
    actual_ratio = _float(actual_ratio, -1.0)
    if actual_ratio < 0 or abs(actual_ratio - _float(solver_ratio, -1.0)) < 0.005:
        return actual
    row = dict(actual)
    solver_label = row["label"]
    verb = solver_label.split(" ", 1)[0]
    row.update({
        "label": (
            f"實戰 {verb} {_pct(actual_ratio)}% pot"
            f"（映射 solver bucket：{solver_label}）"
        ),
        "actual_pot_ratio": actual_ratio,
        "solver_label": solver_label,
    })
    return row


def _score_actions(actions: list[dict], actual_code: str | None, spot: dict, solution: dict):
    """Credit any in-mix action on every street, even when its raw EV is lower."""
    actual = _label_actual_size(
        next((row for row in actions if row["code"] == actual_code), None),
        spot,
    )
    best = (
        actual
        if actual and actual.get("frequency", 0.0) >= 0.01
        else _best_in_mix_action(actions)
    )
    preferred = max(actions, key=lambda row: row["frequency"])
    ev_loss = max(0.0, best["ev_bb"] - actual["ev_bb"]) if actual else 0.0
    pot = _float((solution.get("game") or {}).get("pot"))
    return actual, best, preferred, ev_loss, ev_loss / pot if pot > 0 else None


def _preflop_decision(context: dict, spot: dict, solution: dict,
                      hero_hand: str) -> dict | None:
    """Build the exact-combo verdict needed to cover one preflop decision.

    Preflop uses the 169 hand-class arrays, so it cannot share the richer
    postflop causal card.  It still carries the same action/mix/EV contract,
    which is enough for a concise, deterministic review line.
    """
    if spot.get("street") != "preflop":
        return None
    hero = spot.get("solver_hero_pos") or context.get("hero_position")
    players = _players(solution)
    hero_pi = players.get(hero)
    if not hero_pi or (solution.get("game") or {}).get("active_position") != hero:
        return None
    player_range = hero_pi.get("range") or []
    if len(player_range) != 169:
        return None
    from hh_deviation_check import HAND_TO_169

    combo_idx = HAND_TO_169.get(gf.normalize_hand_name(hero_hand))
    if combo_idx is None:
        return None
    if _float(player_range[combo_idx]) <= 0:
        return _preflop_range_only_decision(hero, players, spot, solution, hero_hand)
    actions = _exact_actions(solution, combo_idx)
    if not actions:
        return None
    actual_code = spot.get("taken_code")
    if not actual_code:
        full_line = (
            context.get("preflop_actions")
            or (context.get("hand") or {}).get("preflop_actions")
            or ""
        )
        prefix = (spot.get("params") or {}).get("preflop_actions") or ""
        full_tokens = [token for token in str(full_line).split("-") if token]
        prefix_tokens = [token for token in str(prefix).split("-") if token]
        if len(prefix_tokens) < len(full_tokens):
            actual_code = full_tokens[len(prefix_tokens)]
    actual, best, preferred, ev_loss, ev_loss_pot = _score_actions(
        actions, actual_code, spot, solution,
    )
    range_plan = _range_plan(solution)
    mixed_codes = {row["code"] for row in actions if row["frequency"] >= 0.01}
    mixed_evs = [
        _float(evs[combo_idx], math.nan)
        for row in solution["action_solutions"]
        if (row.get("action") or {}).get("code") in mixed_codes
        and len(evs := row.get("evs") or []) > combo_idx
    ]
    close_mix_evs = (
        len(mixed_evs) == len(mixed_codes) > 1
        and all(math.isfinite(ev) for ev in mixed_evs)
        and max(mixed_evs) - min(mixed_evs) <= 0.01
    )
    range_call = next((
        _float(row.get("total_frequency"), math.nan) for row in solution["action_solutions"]
        if (row.get("action") or {}).get("code") == "C"
    ), math.nan)
    call_comparison = (
        range_call if preferred["code"] == "C"
        and 0 <= range_call <= preferred["frequency"] - 0.10 else None
    )
    return {
        "street": "preflop",
        "board": "",
        "hero": hero,
        "villain": None,
        "preflop_roles": _preflop_roles(solution, spot),
        "hero_hand": hero_hand,
        "actual_action": actual,
        "preferred_action": preferred,
        "best_action_by_ev": best,
        "available_actions": actions,
        "close_preflop_mix_evs": close_mix_evs,
        "preflop_range_call_comparison": call_comparison,
        "ev_loss_bb": ev_loss,
        "ev_loss_pot": ev_loss_pot,
        "range_plan": range_plan,
        "action_contract": _action_contract(actions, range_plan),
        "confidence": "high",
        "scope": "同一深度與 preflop node 的已驗證事實",
    }


def _preflop_range_only_decision(
    hero: str, players: dict, spot: dict, solution: dict, hero_hand: str,
) -> dict:
    """Coverage fact for a preflop node where the exact hand has 0% reach."""
    range_by_action = gf.format_range_by_action(solution, hero)
    range_lines = [
        re.sub(r"^Limp", "Call", line.strip())
        for line in range_by_action.splitlines()
        if line.strip() and not line.startswith("【") and not line.startswith("(~")
    ]
    call_start = next(
        (i for i, line in enumerate(range_lines) if re.match(r"Call\b|Call（", line, re.I)),
        None,
    )
    if call_start is not None:
        call_end = next(
            (i for i in range(call_start + 1, len(range_lines))
             if re.match(r"(?:Fold|Raise|All-in)\b", range_lines[i], re.I)),
            len(range_lines),
        )
        range_lines = range_lines[call_start:call_end]
    villain_rows = []
    for position, pi in players.items():
        if position == hero:
            continue
        total = sum(
            _float(row.get("total_combos"))
            for row in (pi.get("simple_hand_counters") or {}).values()
        )
        if total > 0:
            villain_rows.append((total, position, pi))
    villain_rows.sort(reverse=True, key=lambda row: row[0])
    villain = villain_rows[0][1] if villain_rows else None
    villain_classes = []
    if villain_rows:
        shc = villain_rows[0][2].get("simple_hand_counters") or {}
        for name, data in sorted(
            shc.items(), key=lambda item: -_float(item[1].get("total_combos")),
        ):
            if _float(data.get("total_combos")) >= 0.01:
                villain_classes.append(name)
    return {
        "street": "preflop",
        "board": "",
        "hero": hero,
        "villain": villain,
        "hero_hand": hero_hand,
        "actual_action": None,
        "preferred_action": None,
        "best_action_by_ev": None,
        "available_actions": [],
        "ev_loss_bb": None,
        "ev_loss_pot": None,
        "range_plan": _range_plan(solution),
        "action_contract": {
            "mode": "range_only",
            "frequencies": {},
            "continue_frequency": None,
            "summary": "exact combo 0% 到達，僅能提供整體 range 事實",
        },
        "hero_role": {
            "range_band": "不可判定",
            "made_hand": None,
            "made_hand_label": "exact combo 0% 到達",
            "draw": None,
            "draw_label": "preflop 無 exact-combo 策略",
        },
        "preflop_range_only": True,
        "preflop_roles": _preflop_roles(solution, spot),
        "preflop_range_fact": {
            "hero": hero,
            "hero_hand": hero_hand,
            "range_lines": range_lines[:8],
            "villain": villain,
            "villain_classes": villain_classes[:10],
            "interpretation": (
                f"{hero_hand} 在此 node 沒有 exact-combo 策略；"
                f"只能引用 {hero} 整體 range 與"
                f"{villain + ' all-in range' if villain else '對手 range'}"
            ),
        },
        "confidence": "range_only",
        "scope": "exact combo 0% 到達；不得判定 Hero 實戰 response 或 EV",
    }


def _range_only_reach_sentence(fact: dict) -> str:
    previous = fact.get("previous_action") or {}
    if previous.get("code") == "C" and previous.get("frequency", 0.0) >= 0.999:
        opener = previous.get("opener")
        open_context = f"面對 {opener} open " if opener else ""
        return (
            f"前一個 {fact['hero']} {open_context}節點，solver 對 {fact['hero_hand']} "
            f"是 Call {previous['frequency']:.0%}；沿這條策略不會進入後面的 "
            f"{fact.get('villain') or '對手'} all-in 節點。"
        )
    return (
        f"{fact['hero_hand']} 在這個 {fact.get('villain') or '對手'} all-in 節點"
        "的 solver 到達率是 0%，所以沒有後續策略。"
    )


def _prior_call_range_label(fact: dict) -> str:
    """Name the earlier call node, never the unreachable facing-jam node."""
    hero = fact.get("hero") or "Hero"
    opener = (fact.get("previous_action") or {}).get("opener")
    if opener:
        return f"{hero} 面對 {opener} open 的整體 call range"
    return f"{hero} 前一節點的整體 call range"


def _off_tree_decision(context: dict, spot: dict, solution: dict,
                       hero_hand: str) -> dict | None:
    """Keep a real Hero action visible when the exact combo has 0% reach.

    There is no counterfactual EV comparison at this node, so this record is
    deliberately coverage-only: it can say why the action is ungraded, but it
    can never become a deep causal focus or a correct/incorrect verdict.
    """
    street = spot.get("street") or ""
    if street not in {"flop", "turn", "river"}:
        return None
    combo_idx = gf.combo_index_for_hand(hero_hand)
    if combo_idx is None:
        return None
    hero = spot.get("solver_hero_pos") or context.get("hero_position")
    players = _players(solution)
    hero_pi = players.get(hero)
    if not hero_pi or (solution.get("game") or {}).get("active_position") != hero:
        return None
    player_range = hero_pi.get("range") or []
    if combo_idx < len(player_range) and _float(player_range[combo_idx]) > 0:
        return None

    action_rows = solution.get("action_solutions") or []
    facing_bet = any(
        (row.get("action") or {}).get("code") in {"F", "C"}
        for row in action_rows
    )
    actual_code = spot.get("taken_code") or ""
    actual_solution = next(
        (
            row for row in action_rows
            if (row.get("action") or {}).get("code") == actual_code
        ),
        None,
    )
    if actual_solution:
        action = actual_solution.get("action") or {}
        actual_label = _action_label(actual_solution, facing_bet)
        pot_ratio = _float(action.get("betsize_by_pot"), -1.0)
    else:
        actual_label = {
            "X": "check", "C": "call", "F": "fold", "RAI": "all-in",
        }.get(actual_code, "實戰動作")
        pot_ratio = -1.0
    actual = _label_actual_size({
        "code": actual_code,
        "label": actual_label,
        "frequency": 0.0,
        "ev_bb": 0.0,
        "pot_ratio": pot_ratio,
    }, spot)
    range_plan = _range_plan(solution)
    villain = next((position for position in players if position != hero), None)
    return {
        "street": street,
        "board": (solution.get("game") or {}).get("board") or "",
        "hero": hero,
        "villain": villain,
        "hero_hand": hero_hand,
        "actual_action": actual,
        "preferred_action": None,
        "best_action_by_ev": None,
        "available_actions": [],
        "ev_loss_bb": None,
        "ev_loss_pot": None,
        "range_plan": range_plan,
        "action_contract": {
            "mode": "off_tree",
            "frequencies": {},
            "continue_frequency": None,
            "summary": "exact combo 0% 到達，沒有 action EV 對照",
        },
        "off_tree": True,
        "confidence": "off_tree",
        "scope": "這個 exact combo 0% 到達此節點，不能判定實戰動作對錯",
    }


def _decision_verdict(decision: dict) -> str:
    """Render one compact, deterministic verdict for the narrator contract."""
    def scoped(verdict: str) -> str:
        if decision.get("confidence") == "medium":
            return verdict + "（這個 combo 只少量到達此節點）"
        return verdict

    actual = decision.get("actual_action")
    if decision.get("preflop_range_only"):
        return _range_only_reach_sentence(decision.get("preflop_range_fact") or {})
    if decision.get("off_tree"):
        label = (actual or {}).get("label") or "實戰動作"
        return (
            f"{label} 屬 off-tree：這個 combo 0% 到達此節點，"
            "沒有 solver 對照，無法判定對錯"
        )
    preferred = decision["preferred_action"]
    loss = decision.get("ev_loss_pot") or 0.0
    if not actual:
        return scoped(f"solver 最偏好 {preferred['label']}")
    if loss >= 0.003:
        return scoped(f"{actual['label']} 有實質 EV 損失，應偏向 {preferred['label']}")
    if actual.get("code") == preferred.get("code"):
        purity = "幾乎純用" if preferred.get("frequency", 0.0) >= 0.97 else "最常用"
        return scoped(f"{actual['label']} 正確，solver {purity}這個動作")
    if actual.get("frequency", 0.0) >= 0.01:
        return scoped(
            f"solver 會混合使用 {actual['label']}，"
            f"但更常選 {preferred['label']}"
        )
    return scoped(
        f"{actual['label']} 的 EV 影響很小，但不在可採信的 solver mix，"
        f"應偏向 {preferred['label']}"
    )


def _decision_brief_reason(decision: dict) -> str:
    """One grounded reason for the sequential street-by-street review."""
    if decision.get("preflop_range_only"):
        return "另有 Hero 整體應對範圍及對手 all-in 範圍可參考"
    if decision.get("off_tree"):
        return "這個 exact combo 在 solver 中 0% 到達，缺少可比較的 action EV"
    if decision.get("street") == "preflop":
        actions = sorted(
            decision["available_actions"], key=lambda row: row["frequency"], reverse=True,
        )
        mix = "，".join(
            f"{round(100 * action['frequency'], 1):g}% {action['label']}"
            for action in actions if action["frequency"] >= 0.01
        )
        roles = decision.get("preflop_roles") or {}
        opener = next((pos for pos, role in roles.items() if role == "opener"), None)
        heading = (
            f"{decision['hero']} 面對 {opener} 開池，"
            if opener and opener != decision["hero"] and not any(
                role.endswith("bettor") for role in roles.values()
            ) else ""
        )
        note = f"{heading}{decision['hero_hand']} 的策略是 {mix}"
        range_call = decision.get("preflop_range_call_comparison")
        if range_call is not None:
            note += (
                f"。{decision['hero']} 整體範圍僅跟注 {range_call:.1%}，"
                f"{decision['hero_hand']} 在這個節點明顯偏向用跟注防守"
            )
        if decision.get("close_preflop_mix_evs"):
            note += "。這些分支的 EV 接近"
            if decision["preferred_action"]["code"] == "C" and range_call is not None:
                note += "，可以把跟注當成這個節點的預設打法"
        return note
    if decision.get("draw_aggression"):
        story = decision["draw_aggression"]
        return (
            f"目前仍是未成牌，equity 來自{'與'.join(story['draw_labels'])}，"
            "solver 把它分配到 raise/all-in 而非被動 call"
        )
    if decision.get("showdown_value"):
        story = decision["showdown_value"]
        return (
            f"{story['made_hand_label']}仍領先對手下注 range 中的未成牌聽牌，"
            "配合價格不應 fold"
        )
    if decision.get("equity_denial"):
        return decision["equity_denial"]["interpretation"].split("。", 1)[0]
    if decision.get("check_story"):
        return decision["check_story"]["interpretation"].split("；", 1)[0]
    if decision.get("aggression_job"):
        return decision["aggression_job"]["interpretation"].split("；", 1)[0]
    if decision.get("mix_strategy"):
        return decision["mix_strategy"]["interpretation"].split("；", 1)[0]
    role = decision.get("hero_role") or {}
    plan = decision.get("range_plan") or {}
    if plan.get("strength") in {"very_strong", "strong"}:
        return (
            f"{plan.get('text')}，而這手是{role.get('range_band')}的"
            f"{role.get('made_hand_label')}、{role.get('draw_summary', role.get('draw_label'))}"
        )
    contract = decision.get("action_contract") or {}
    if contract.get("summary"):
        return contract["summary"]
    return "exact combo 的 solver action 與目前牌力角色一致"


def _label_all_decisions(decisions: list[dict]) -> None:
    """Assign stable labels that distinguish multiple decisions on one street."""
    street_names = {
        "preflop": "Preflop", "flop": "Flop", "turn": "Turn", "river": "River",
    }
    totals: dict[str, int] = {}
    seen: dict[str, int] = {}
    for decision in decisions:
        street = decision["street"]
        totals[street] = totals.get(street, 0) + 1
    circled = {1: "①", 2: "②", 3: "③", 4: "④", 5: "⑤", 6: "⑥"}
    for index, decision in enumerate(decisions, 1):
        street = decision["street"]
        seen[street] = seen.get(street, 0) + 1
        suffix = ""
        if totals[street] > 1:
            suffix = " " + circled.get(seen[street], str(seen[street]))
        decision["decision_id"] = f"D{index}"
        decision["coverage_label"] = street_names[street] + suffix
        decision["coverage_verdict"] = _decision_verdict(decision)
        decision["coverage_reason"] = _decision_brief_reason(decision)


def _best_in_mix_action(actions: list[dict]) -> dict:
    """Use the same 1% in-mix EV basis as the canonical deviation grader."""
    from hh_deviation_check import _best_in_mix

    frequencies = {row["code"]: row["frequency"] for row in actions if row.get("code")}
    evs = {row["code"]: row["ev_bb"] for row in actions if row.get("code")}
    code, _ = _best_in_mix(frequencies, evs)
    return next(row for row in actions if row.get("code") == code)


def _range_plan(solution: dict) -> dict:
    action_solutions = solution.get("action_solutions") or []
    frequencies = {
        (row.get("action") or {}).get("code"): _float(row.get("total_frequency"))
        for row in action_solutions
        if (row.get("action") or {}).get("code")
    }
    facing_bet = "F" in frequencies or "C" in frequencies
    check = frequencies.get("X", 0.0)
    fold = frequencies.get("F", 0.0)
    aggression = sum(
        freq for code, freq in frequencies.items()
        if code and code.startswith("R")
    )
    if check >= 0.97:
        text = "solver 讓整個 range 幾乎全部 check"
        strength = "very_strong"
    elif facing_bet and fold <= 0.12:
        text = f"solver 讓整個 range 繼續約 {_pct(1 - fold)}%，防守非常寬"
        strength = "strong"
    elif aggression >= 0.75:
        text = f"solver 讓整個 range 約 {_pct(aggression)}% 採取進攻動作"
        strength = "strong"
    elif check >= 0.70:
        text = f"solver 的整體 range 以 check 為主（約 {_pct(check)}%）"
        strength = "medium"
    else:
        text = "solver 的整體 range 採混合策略"
        strength = "weak"
    return {
        "text": text,
        "strength": strength,
        "frequencies": frequencies,
        "facing_bet": facing_bet,
    }


def _action_contract(actions: list[dict], range_plan: dict) -> dict:
    """Keep continue frequency distinct from its call/raise components."""
    frequencies = {row["code"]: row["frequency"] for row in actions if row.get("code")}
    facing_bet = range_plan["facing_bet"]
    continue_frequency = (
        sum(freq for code, freq in frequencies.items() if code != "F")
        if facing_bet else None
    )
    preferred = max(actions, key=lambda row: row["frequency"])
    mixed = [row for row in actions if row["frequency"] >= 0.01]
    if facing_bet and continue_frequency is not None and continue_frequency >= 0.995:
        if preferred["frequency"] >= 0.97:
            summary = f"這個 combo 不棄牌，幾乎純 {preferred['label']}"
        else:
            labels = "、".join(row["label"] for row in mixed if row["code"] != "F")
            summary = (
                f"這個 combo 100% 繼續，在 {labels} 之間分配；"
                "不可把『繼續』改寫成單一 action"
            )
    elif facing_bet:
        summary = f"這個 combo 主要採取 {preferred['label']}，其餘 action 只是混合"
    elif preferred["frequency"] >= 0.97:
        summary = f"這個 combo 幾乎純 {preferred['label']}"
    else:
        labels = "、".join(row["label"] for row in mixed)
        summary = f"這個 combo 在 {labels} 之間混合，以 {preferred['label']} 為主"
    return {
        "mode": "facing_bet" if facing_bet else "unopened_action",
        "frequencies": frequencies,
        "continue_frequency": continue_frequency,
        "preferred_code": preferred["code"],
        "preferred_label": preferred["label"],
        "summary": summary,
    }


def _preflop_roles(solution: dict, spot: dict) -> dict[str, str]:
    """Replay the solver line and assign durable preflop roles to its actors."""
    tokens = [
        token for token in str((spot.get("params") or {}).get("preflop_actions") or "").split("-")
        if token
    ]
    game_players = (solution.get("game") or {}).get("players") or []
    try:
        from gtow_action_resolver import POSITION_ORDERS, _replay_preflop_actors

        positions = POSITION_ORDERS.get(len(game_players))
        if not positions:
            return {}
        actors = _replay_preflop_actors(tokens, positions)
    except (ImportError, ValueError, IndexError):
        return {}

    roles: dict[str, str] = {}
    raise_count = 0
    for actor, token in zip(actors, tokens):
        if token.startswith("R") or token.startswith("AI"):
            raise_count += 1
            role = {
                1: "opener", 2: "3bettor", 3: "4bettor", 4: "5bettor",
            }.get(raise_count, "5bettor")
            roles[actor] = role
        elif token == "C" and actor not in roles:
            roles[actor] = "caller" if raise_count else "limper"
        elif token == "X" and actor not in roles:
            roles[actor] = "checker"
    return roles


def _node_context(solution: dict, spot: dict, hero: str, villain: str) -> dict:
    game = solution.get("game") or {}
    players = {
        row.get("position"): row
        for row in game.get("players") or [] if row.get("position")
    }
    roles = _preflop_roles(solution, spot)
    hero_player = players.get(hero) or {}
    villain_player = players.get(villain) or {}
    pot = _float(game.get("pot"))
    current_stacks = [
        _float(player.get("current_stack"), -1.0)
        for player in (hero_player, villain_player)
    ]
    effective_remaining = (
        min(current_stacks) if pot > 0 and all(stack >= 0 for stack in current_stacks)
        else None
    )
    effective_spr = effective_remaining / pot if effective_remaining is not None else None
    hero_role = roles.get(hero, "unknown")
    villain_role = roles.get(villain, "unknown")
    hero_relative = hero_player.get("relative_postflop_position") or "unknown"
    villain_relative = villain_player.get("relative_postflop_position") or "unknown"
    return {
        "hero_preflop_role": hero_role,
        "villain_preflop_role": villain_role,
        "hero_relative_position": hero_relative,
        "villain_relative_position": villain_relative,
        "pot_odds": _float(game.get("pot_odds"), -1.0),
        "effective_spr": effective_spr,
        "actor_lock": (
            f"Hero={hero}（{_PREFLOP_ROLE_LABELS[hero_role]}，{hero_relative}）；"
            f"Villain={villain}（{_PREFLOP_ROLE_LABELS[villain_role]}，{villain_relative}）"
        ),
    }


def _combo_equity(player_info: dict, combo_idx: int) -> float | None:
    equities = player_info.get("hand_eqs") or []
    if combo_idx >= len(equities):
        return None
    value = _float(equities[combo_idx], -1.0)
    return value if value >= 0 else None


def _range_equity_story(hero: str, villain: str, hero_pi: dict, villain_pi: dict,
                        range_plan: dict, action_contract: dict,
                        actual: dict | None, preferred: dict) -> dict:
    hero_eq = _float(hero_pi.get("total_eq"), -1.0)
    villain_eq = _float(villain_pi.get("total_eq"), -1.0)
    gap = hero_eq - villain_eq if hero_eq >= 0 and villain_eq >= 0 else None
    check = range_plan["frequencies"].get("X", 0.0)
    aggression = sum(
        frequency for code, frequency in range_plan["frequencies"].items()
        if (code or "").startswith("R")
    )
    actual_code = (actual or {}).get("code") or ""
    preferred_code = preferred.get("code") or ""
    is_sizing_choice = (
        actual_code.startswith("R") and preferred_code.startswith("R")
    )
    use = "omit"
    interpretation = "平均 range equity 不改變主要因果解釋，教練回覆應省略"
    if gap is None:
        interpretation = "range equity 資料不完整，教練回覆應省略"
    elif is_sizing_choice:
        use = "prevents_bad_inference"
        interpretation = "平均 range equity 無法選擇下注 size，應改看各 size 的 range construction"
    elif check >= 0.95 and gap <= -0.04:
        use = "supports_plan"
        interpretation = (
            f"{hero} 的 range equity 落後，而 solver 同時採近乎全 range check；"
            "這只描述整體策略方向，不決定單一 combo 的動作"
        )
    elif aggression >= 0.75 and gap >= 0.04:
        use = "supports_plan"
        interpretation = (
            f"{hero} 的 range equity 優勢支持高頻進攻容量；"
            "單一 combo 是否入選仍由牌力角色與 blocker 決定"
        )
    elif (
        gap <= -0.04
        and actual_code == "F"
        and (action_contract.get("continue_frequency") or 0.0) >= 0.80
    ):
        use = "prevents_bad_inference"
        interpretation = (
            f"{hero} 的平均 range equity 雖落後，但這個 combo 仍應"
            f" {preferred['label']}；range 劣勢不能直接翻譯成 fold"
        )
    return {
        "use": use,
        "hero": hero,
        "villain": villain,
        "hero_equity": hero_eq if hero_eq >= 0 else None,
        "villain_equity": villain_eq if villain_eq >= 0 else None,
        "gap": gap,
        "interpretation": interpretation,
    }


def _defense_price_story(node: dict, combo_equity: float | None,
                         actual: dict | None, preferred: dict,
                         action_contract: dict) -> dict | None:
    pot_odds = node.get("pot_odds")
    if (
        pot_odds is None or pot_odds < 0 or combo_equity is None
        or (actual or {}).get("code") != "F"
        or preferred.get("code") == "F"
        or (action_contract.get("continue_frequency") or 0.0) < 0.80
        or combo_equity < pot_odds + 0.05
    ):
        return None
    return {
        "pot_odds": pot_odds,
        "combo_equity": combo_equity,
        "interpretation": (
            "這個 combo 的 raw equity 明顯高於面對此 size 的直接 pot odds，"
            "而且 solver 讓它高頻繼續；下注價格與防守門檻比平均 range equity 更直接"
        ),
    }


def _verified_live_draws(hand_truth: dict | None) -> list[str]:
    """Return every poker-rules draw that can improve on the next card."""
    return [
        draw for draw in (hand_truth or {}).get("draws") or []
        if draw in _LIVE_DRAW_CATEGORIES
    ]


def _draw_aggression_story(made_category: str | None,
                           hand_truth: dict | None,
                           combo_equity: float | None,
                           preferred: dict,
                           action_contract: dict) -> dict | None:
    """Explain where an unmade aggressive draw gets its equity.

    The current node proves the exact combo's raw equity and action
    allocation.  It does not expose Villain's response to the raise, so fold
    pressure may be described qualitatively but never assigned a percentage.
    """
    live_draws = _verified_live_draws(hand_truth)
    has_multiple_sources = (
        len(live_draws) >= 2 or "combo_draw" in live_draws
    )
    frequencies = action_contract.get("frequencies") or {}
    aggressive_frequency = sum(
        frequency for code, frequency in frequencies.items()
        if (code or "").startswith("R")
    )
    call_frequency = frequencies.get("C", 0.0)
    if (
        made_category not in _UNPAIRED_CATEGORIES
        or not has_multiple_sources
        or combo_equity is None
        or not (preferred.get("code") or "").startswith("R")
        or aggressive_frequency < 0.90
        or call_frequency > 0.05
    ):
        return None
    draw_labels = [_DRAW_ZH.get(draw, draw) for draw in live_draws]
    return {
        "live_draws": live_draws,
        "draw_labels": draw_labels,
        "draw_summary": "＋".join(draw_labels),
        "combo_equity": combo_equity,
        "aggressive_frequency": aggressive_frequency,
        "call_frequency": call_frequency,
        "preferred_label": preferred["label"],
        "interpretation": (
            f"Hero 仍是未成牌，改善 equity 來自{'與'.join(draw_labels)}。"
            f"Solver 幾乎不 call，而把它分到 raise/all-in、以 {preferred['label']} 為主；"
            "這是有改善 equity 的半詐唬。聽牌讓被跟注後仍能改善，加注則施加"
            "棄牌壓力，但目前資料不能量化 fold equity"
        ),
    }


def _villain_unpaired_story(solution: dict, villain_pi: dict) -> dict | None:
    """Join Villain's made/draw category arrays at the current solved node."""
    made_indices = solution.get("hand_categories_range") or []
    draw_indices = solution.get("draw_categories_range") or []
    villain_range = villain_pi.get("range") or []
    made_names = {
        row.get("index"): _normalize_category(row.get("name"))
        for row in villain_pi.get("hand_categories") or []
    }
    draw_names = {
        row.get("index"): row.get("name")
        for row in villain_pi.get("draw_categories") or []
    }
    total = sum(_float(weight) for weight in villain_range)
    if total <= 0:
        return None
    draw_mass = 0.0
    air_mass = 0.0
    live_draws: set[str] = set()
    for index, raw_weight in enumerate(villain_range):
        weight = _float(raw_weight)
        if (
            weight <= 0 or index >= len(made_indices)
            or index >= len(draw_indices)
        ):
            continue
        made = made_names.get(made_indices[index])
        draw = draw_names.get(draw_indices[index])
        if made not in _UNPAIRED_CATEGORIES:
            continue
        if draw in _LIVE_DRAW_CATEGORIES:
            draw_mass += weight
            live_draws.add(draw)
        elif draw == "no_draw":
            air_mass += weight
    return {
        "unpaired_draw_share": draw_mass / total,
        "unpaired_air_share": air_mass / total,
        "live_draws": sorted(live_draws),
    }


def _showdown_value_story(solution: dict, villain: str, villain_pi: dict,
                           made_category: str | None,
                           defense_price: dict | None) -> dict | None:
    """Show when a made hand still beats a meaningful unpaired draw region."""
    if made_category not in _VULNERABLE_MADE_HANDS or not defense_price:
        return None
    unpaired = _villain_unpaired_story(solution, villain_pi)
    if not unpaired or unpaired["unpaired_draw_share"] < 0.10:
        return None
    draw_labels = [
        _DRAW_ZH.get(draw, draw) for draw in unpaired["live_draws"]
    ]
    made_label = _MADE_ZH.get(made_category, made_category)
    draw_text = "、".join(draw_labels)
    return {
        **unpaired,
        "villain": villain,
        "made_hand_label": made_label,
        "draw_labels": draw_labels,
        "interpretation": (
            f"Hero 的{made_label}目前仍領先 {villain} 下注 range 中的一批未成牌，"
            f"包括{draw_text}，所以仍有攤牌價值。配合下注價格，Hero 不需要領先"
            "整個下注 range 也能繼續；這只支持不 fold，不能單靠它區分 call 與 raise"
        ),
    }


def _equity_denial_story(solution: dict, villain_pi: dict, node: dict,
                         made_category: str | None, preferred: dict) -> dict | None:
    spr = node.get("effective_spr")
    if (
        made_category not in _VULNERABLE_MADE_HANDS
        or preferred.get("code") != "RAI"
        or preferred.get("frequency", 0.0) < 0.70
        or spr is None or spr > 0.80
    ):
        return None
    made_shares = _category_shares(villain_pi)
    unpaired_share = sum(made_shares.get(name, 0.0) for name in _UNPAIRED_CATEGORIES)
    draw_share = sum(
        _float(row.get("total_frequency"))
        for row in villain_pi.get("draw_categories") or []
        if row.get("name") != "no_draw"
    )
    if max(unpaired_share, draw_share) < 0.15:
        return None
    return {
        "effective_spr": spr,
        "unpaired_share": unpaired_share,
        "draw_share": draw_share,
        "interpretation": (
            f"低 SPR 下，Hero 的{_MADE_ZH.get(made_category, made_category)}是脆弱成牌；"
            "all-in 向對手範圍中的未成牌與聽牌收取完整 realization 代價，"
            "避免讓它們便宜看到後續牌。這不是 range equity 優勢的推論"
        ),
    }


def _decision_type(preferred: dict, made_category: str | None,
                   range_plan: dict, equity_denial: dict | None) -> str:
    code = preferred.get("code") or ""
    if range_plan["facing_bet"] and code in {"F", "C"}:
        return "defense"
    if code.startswith("R"):
        if equity_denial:
            return "protection"
        if made_category in _VALUE_MADE_HANDS:
            return "value"
        if made_category in _UNPAIRED_CATEGORIES:
            return "bluff"
    return "strategy"


def _mix_strategy_story(actions: list[dict], actual: dict | None,
                        preferred: dict, ev_loss: float) -> dict | None:
    """Explain an equilibrium mix without turning frequency into correctness."""
    if (
        not actual
        or actual.get("frequency", 0.0) < 0.01
        or actual.get("code") == preferred.get("code")
        or ev_loss > 1e-9
    ):
        return None
    mixed = [
        row for row in actions
        if row.get("frequency", 0.0) >= 0.05
        or row.get("code") in {actual.get("code"), preferred.get("code")}
    ]
    if len(mixed) < 2:
        return None
    labels = [row["label"] for row in sorted(mixed, key=lambda row: -row["frequency"])]
    return {
        "actual_label": actual["label"],
        "actual_frequency": actual["frequency"],
        "preferred_label": preferred["label"],
        "preferred_frequency": preferred["frequency"],
        "mixed_labels": labels,
        "interpretation": (
            f"這個 combo 明確在 {'、'.join(labels)}之間混合；"
            "實戰動作是 solver 保留的分支，"
            "最高頻動作只是較常用，不是唯一正解"
        ),
    }


def _range_evidence(hero: str, villain: str, hero_pi: dict, villain_pi: dict) -> list[dict]:
    hero_cats = _category_shares(hero_pi)
    villain_cats = _category_shares(villain_pi)
    candidates = []
    for category in _STRONG_CATEGORIES:
        hero_share = hero_cats.get(category, 0.0)
        villain_share = villain_cats.get(category, 0.0)
        gap = hero_share - villain_share
        if max(hero_share, villain_share) < 0.025 or abs(gap) < 0.025:
            continue
        owner = hero if gap > 0 else villain
        candidates.append({
            "category": category,
            "label": _MADE_ZH.get(category, category),
            "owner": owner,
            "hero_share": hero_share,
            "villain_share": villain_share,
            "gap": gap,
        })
    # Keep hand-strength order instead of sorting only by percentage gap.  The
    # coaching question is "who owns the top of the range?", so a meaningful
    # flush/set gap is more instructive than a slightly larger two-pair gap.
    return candidates[:2]


def _action_composition(player_info: dict, code: str) -> dict[str, float]:
    masses = {}
    for category in (player_info.get("hand_categories") or []):
        mass = _float((category.get("actions_total_combos") or {}).get(code))
        if mass > 0:
            name = _normalize_category(category.get("name"))
            if name:
                masses[name] = masses.get(name, 0.0) + mass
    total = sum(masses.values())
    if total <= 0:
        return {}
    return {name: mass / total for name, mass in masses.items()}


def _representative_classes_for_action(
    player_info: dict, code: str, *, limit: int = 8,
) -> list[dict]:
    rows = []
    for hand_class, counter in (player_info.get("simple_hand_counters") or {}).items():
        mass = _float((counter.get("actions_total_combos") or {}).get(code))
        if mass <= 0:
            continue
        rows.append({"hand_class": hand_class, "mass": mass})
    rows.sort(key=lambda row: -row["mass"])
    total = sum(row["mass"] for row in rows)
    for row in rows:
        row["share"] = row["mass"] / total if total else 0.0
    return rows[:limit]


def _action_range_profile(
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
    composition = _action_composition(player_info, code)
    if not composition:
        return None
    value_share = sum(composition.get(name, 0.0) for name in _ACTION_VALUE_CORE)
    middle_share = sum(composition.get(name, 0.0) for name in _ACTION_MIDDLE)
    weak_share = sum(composition.get(name, 0.0) for name in _ACTION_WEAK)
    accounted = value_share + middle_share + weak_share
    middle_share += max(0.0, 1.0 - accounted)
    ordered = sorted(composition.items(), key=lambda item: -item[1])
    value_categories = [
        _MADE_ZH.get(name, name)
        for name, share in ordered if name in _ACTION_VALUE_CORE and share >= 0.01
    ]
    middle_categories = [
        _MADE_ZH.get(name, name)
        for name, share in ordered if name in _ACTION_MIDDLE and share >= 0.01
    ]
    weak_categories = [
        _MADE_ZH.get(name, name)
        for name, share in ordered if name in _ACTION_WEAK and share >= 0.01
    ]
    if value_share >= 0.35 and weak_share >= 0.12 and middle_share <= 0.30:
        shape = "polar"
        shape_label = "明顯偏極化"
        value_threshold = (
            "、".join(value_categories[:4]) + " 為主要價值端"
            if value_categories else "兩對以上為主"
        )
        value_text = "、".join(value_categories[:4]) or "已驗證的強牌"
        weak_text = "、".join(weak_categories[:4]) or "已驗證的弱端"
        interpretation = (
            f"此 action range 的價值端主要由 {value_text} 構成，"
            f"弱端主要由 {weak_text} 構成，中段成牌較少；"
            "可描述成已驗證價值端加弱端詐唬候選，"
            "但不能簡化成 literal nuts-or-air"
        )
    elif middle_share >= 0.35:
        shape = "merged"
        shape_label = "merged／線性"
        if composition.get("top_pair", 0.0) >= 0.10:
            value_threshold = "頂對以上為主要價值端"
        elif composition.get("second_pair", 0.0) >= 0.10:
            value_threshold = "第二對以上也進入薄價值端"
        else:
            value_threshold = "價值端與中段牌力混合"
        interpretation = (
            "此 action range 含有大量一對類中段牌力，不是只由強牌與空氣組成"
        )
    else:
        shape = "mixed"
        shape_label = "混合結構"
        value_threshold = "沒有單一清楚門檻"
        interpretation = "此 action range 同時含強端、中段與弱端，沒有足夠證據貼純極化標籤"
    return {
        "action_code": code,
        "action_label": _action_label(
            action_solution,
            any(
                (row.get("action") or {}).get("code") in {"F", "C"}
                for row in (solution.get("action_solutions") or [])
            ),
        ),
        "shape": shape,
        "shape_label": shape_label,
        "value_threshold": value_threshold,
        "value_core_share": value_share,
        "middle_share": middle_share,
        "weak_share": weak_share,
        "main_categories": [
            {
                "category": name,
                "label": _MADE_ZH.get(name, name),
                "share": share,
            }
            for name, share in ordered[:6]
        ],
        "value_categories": value_categories,
        "middle_categories": middle_categories,
        "weak_categories": weak_categories,
        "representative_classes": _representative_classes_for_action(
            player_info, code,
        ),
        "interpretation": interpretation,
    }


def _facing_allin_range(spot: dict, villain: str, villain_pi: dict) -> dict | None:
    """Describe the range already conditioned on Villain's preceding jam."""
    street = spot.get("street") or ""
    actions = str((spot.get("params") or {}).get(f"{street}_actions") or "")
    if not actions or actions.split("-")[-1] != "RAI":
        return None

    def rows(source: list[dict], labels: dict[str, str], *, skip=()) -> list[dict]:
        masses = [
            (_normalize_category(row.get("name")), _float(row.get("total_combos")))
            for row in source
            if row.get("name") not in skip and _float(row.get("total_combos")) > 0
        ]
        total = sum(mass for _, mass in masses)
        return [
            {"category": name, "label": labels.get(name, name), "share": mass / total}
            for name, mass in sorted(masses, key=lambda item: -item[1])[:6]
            if name
        ]

    classes = sorted(
        (
            {"hand_class": name, "mass": _float(counter.get("total_combos"))}
            for name, counter in (villain_pi.get("simple_hand_counters") or {}).items()
            if _float(counter.get("total_combos")) > 0
        ),
        key=lambda row: -row["mass"],
    )[:8]
    made = rows(villain_pi.get("hand_categories") or [], _MADE_ZH)
    draws = rows(villain_pi.get("draw_categories") or [], _DRAW_ZH, skip={"no_draw"})
    if not made and not draws and not classes:
        return None
    street_label = street.capitalize()
    made_text = "、".join(row["label"] for row in made[:4])
    class_text = "、".join(row["hand_class"] for row in classes[:6])
    draw_text = "、".join(row["label"] for row in draws[:4])
    parts = []
    if made_text:
        parts.append(f"主要牌型是 {made_text}")
    if class_text:
        parts.append(f"代表 hand classes 有 {class_text}")
    if draw_text:
        parts.append(f"也包含 {draw_text}")
    if made_text and draw_text:
        parts.append("白話說，成牌負責取 value，聽牌則保留被跟注後的改善 equity")
    return {
        "actor": villain,
        "street": street,
        "action_code": "RAI",
        "action_label": "all-in",
        "main_categories": made,
        "draw_categories": draws,
        "representative_classes": classes,
        "interpretation": f"{villain} 在 {street_label} 的 all-in range：" + "；".join(parts),
    }


def _allin_calling_math(facing_range: dict | None, node: dict,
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
        "has_enough_equity": enough,
        "interpretation": (
            f"{hero} 跟注至少需要 {_pct(required)}% equity；{hero_hand} 對這個 "
            f"{villain} all-in range 的 equity 約 {_pct(combo_equity)}%，"
            f"所以{'可以跟注' if enough else '不夠，應該 fold'}"
        ),
    }


def _range_strength_targets(
    solution: dict, player_info: dict, hero_hand: str,
) -> dict | None:
    """Locate Hero's current made hand against Villain's reachable range."""
    try:
        from hand_eval import showdown_rank_key

        board = (solution.get("game") or {}).get("board") or ""
        hero_key = showdown_rank_key(hero_hand, board)
    except (ImportError, TypeError, ValueError, IndexError):
        return None
    range_arr = player_info.get("range") or []
    if len(range_arr) != len(gf._COMBO_INDEX):
        return None
    board_cards = gf._get_board_cards(board)
    hero_cards = {hero_hand[:2], hero_hand[2:]}
    category_indices = solution.get("hand_categories_range") or []
    category_names = {
        row.get("index"): _normalize_category(row.get("name"))
        for row in (player_info.get("hand_categories") or [])
    }
    buckets = {"ahead_of": {}, "behind": {}, "ties": {}}
    classes = {"ahead_of": {}, "behind": {}, "ties": {}}
    totals = {key: 0.0 for key in buckets}
    for idx, (c1, c2) in enumerate(gf._COMBO_INDEX):
        weight = _float(range_arr[idx])
        if (
            weight <= 1e-9 or c1 in board_cards or c2 in board_cards
            or c1 in hero_cards or c2 in hero_cards
        ):
            continue
        try:
            villain_key = showdown_rank_key(c1 + c2, board)
        except ValueError:
            continue
        target = "ahead_of" if hero_key > villain_key else ("behind" if hero_key < villain_key else "ties")
        category = (
            category_names.get(category_indices[idx])
            if idx < len(category_indices) else None
        ) or "unknown"
        hand_class = gf._combo_to_hand_name(c1, c2)
        buckets[target][category] = buckets[target].get(category, 0.0) + weight
        classes[target][hand_class] = classes[target].get(hand_class, 0.0) + weight
        totals[target] += weight
    total = sum(totals.values())
    if total <= 0:
        return None

    def summarize(target: str) -> dict:
        return {
            "share": totals[target] / total,
            "categories": [
                {"category": name, "label": _MADE_ZH.get(name, name), "mass": mass}
                for name, mass in sorted(
                    buckets[target].items(), key=lambda item: -item[1],
                )[:4]
            ],
            "classes": [
                {"hand_class": name, "mass": mass}
                for name, mass in sorted(
                    classes[target].items(), key=lambda item: -item[1],
                )[:5]
            ],
        }

    return {target: summarize(target) for target in buckets}


def _response_action_family(code: str) -> str:
    if code == "F":
        return "fold"
    if code in {"C", "X"}:
        return "continue"
    if code.startswith("R"):
        return "raise"
    return "other"


def _opponent_response_profile(
    response_solution: dict, hero_hand: str,
) -> dict | None:
    """Classify the opponent's solved response into value/bluff/protection targets."""
    actor = (response_solution.get("game") or {}).get("active_position")
    actor_pi = _players(response_solution).get(actor)
    board = (response_solution.get("game") or {}).get("board") or ""
    if not actor_pi:
        return None
    try:
        from hand_eval import showdown_rank_key

        hero_key = showdown_rank_key(hero_hand, board)
    except (ImportError, TypeError, ValueError, IndexError):
        return None
    range_arr = actor_pi.get("range") or []
    if len(range_arr) != len(gf._COMBO_INDEX):
        return None
    category_indices = response_solution.get("hand_categories_range") or []
    category_names = {
        row.get("index"): _normalize_category(row.get("name"))
        for row in (actor_pi.get("hand_categories") or [])
    }
    draw_indices = response_solution.get("draw_categories_range") or []
    draw_names = {
        row.get("index"): row.get("name")
        for row in (actor_pi.get("draw_categories") or [])
    }
    action_rows = [
        row for row in (response_solution.get("action_solutions") or [])
        if (row.get("action") or {}).get("code")
    ]
    if not action_rows:
        return None
    overall = {"fold": 0.0, "continue": 0.0, "raise": 0.0}
    for row in action_rows:
        family = _response_action_family((row.get("action") or {}).get("code") or "")
        if family in overall:
            overall[family] += _float(row.get("total_frequency"))

    target_names = (
        "continues_worse", "folds_better", "continues_better",
        "folds_worse_with_equity", "folds_worse", "ties",
    )
    targets = {
        name: {"mass": 0.0, "categories": {}, "classes": {}, "draws": {}}
        for name in target_names
    }
    indifferent = {
        "mass": 0.0, "categories": {}, "classes": {}, "action_families": {},
    }
    unpaired_response = {
        "flush_draw": {"mass": 0.0, "fold": 0.0, "continue": 0.0, "raise": 0.0},
        "non_flush": {"mass": 0.0, "fold": 0.0, "continue": 0.0, "raise": 0.0},
    }
    board_cards = gf._get_board_cards(board)
    hero_cards = {hero_hand[:2], hero_hand[2:]}
    for idx, (c1, c2) in enumerate(gf._COMBO_INDEX):
        weight = _float(range_arr[idx])
        if (
            weight <= 1e-9 or c1 in board_cards or c2 in board_cards
            or c1 in hero_cards or c2 in hero_cards
        ):
            continue
        try:
            villain_key = showdown_rank_key(c1 + c2, board)
        except ValueError:
            continue
        comparison = "worse" if villain_key < hero_key else ("better" if villain_key > hero_key else "tie")
        category = (
            category_names.get(category_indices[idx])
            if idx < len(category_indices) else None
        ) or "unknown"
        draw = draw_names.get(draw_indices[idx]) if idx < len(draw_indices) else None
        hand_class = gf._combo_to_hand_name(c1, c2)
        family_frequencies: dict[str, float] = {}
        for action_row in action_rows:
            code = (action_row.get("action") or {}).get("code") or ""
            strategies = action_row.get("strategy") or []
            frequency = _float(strategies[idx]) if idx < len(strategies) else 0.0
            family = _response_action_family(code)
            if family in {"fold", "continue", "raise"}:
                family_frequencies[family] = family_frequencies.get(family, 0.0) + frequency
        if category in _UNPAIRED_CATEGORIES:
            group = (
                "flush_draw"
                if draw in {"flush_draw", "nut_flush_draw", "combo_draw"}
                else "non_flush"
            )
            unpaired_response[group]["mass"] += weight
            for family, frequency in family_frequencies.items():
                unpaired_response[group][family] += weight * frequency
        meaningful_families = [
            frequency for frequency in family_frequencies.values()
            if frequency >= 0.10
        ]
        if len(meaningful_families) >= 2 and max(meaningful_families) <= 0.90:
            indifferent["mass"] += weight
            indifferent["categories"][category] = (
                indifferent["categories"].get(category, 0.0) + weight
            )
            indifferent["classes"][hand_class] = (
                indifferent["classes"].get(hand_class, 0.0) + weight
            )
            for family, frequency in family_frequencies.items():
                indifferent["action_families"][family] = (
                    indifferent["action_families"].get(family, 0.0)
                    + weight * frequency
                )
        for action_row in action_rows:
            code = (action_row.get("action") or {}).get("code") or ""
            strategies = action_row.get("strategy") or []
            frequency = _float(strategies[idx]) if idx < len(strategies) else 0.0
            mass = weight * frequency
            if mass <= 1e-9:
                continue
            family = _response_action_family(code)
            if comparison == "tie":
                target = "ties"
            elif family == "fold" and comparison == "better":
                target = "folds_better"
            elif (
                family == "fold" and comparison == "worse" and len(board) < 10
                and (
                    (draw and draw != "no_draw")
                    or category in _UNPAIRED_CATEGORIES
                )
            ):
                target = "folds_worse_with_equity"
            elif family == "fold":
                target = "folds_worse"
            elif comparison == "worse":
                target = "continues_worse"
            else:
                target = "continues_better"
            bucket = targets[target]
            bucket["mass"] += mass
            bucket["categories"][category] = bucket["categories"].get(category, 0.0) + mass
            bucket["classes"][hand_class] = bucket["classes"].get(hand_class, 0.0) + mass
            if draw and draw != "no_draw":
                bucket["draws"][draw] = bucket["draws"].get(draw, 0.0) + mass

    total_mass = sum(bucket["mass"] for bucket in targets.values())
    if total_mass <= 0:
        return None
    for bucket in targets.values():
        bucket["share"] = bucket["mass"] / total_mass
        bucket["categories"] = [
            {"category": name, "label": _MADE_ZH.get(name, name), "mass": mass}
            for name, mass in sorted(
                bucket["categories"].items(), key=lambda item: -item[1],
            )[:4]
        ]
        bucket["classes"] = [
            {"hand_class": name, "mass": mass}
            for name, mass in sorted(
                bucket["classes"].items(), key=lambda item: -item[1],
            )[:5]
        ]
        bucket["draws"] = [
            {"draw": name, "label": _DRAW_ZH.get(name, name), "mass": mass}
            for name, mass in sorted(
                bucket["draws"].items(), key=lambda item: -item[1],
            )[:3]
        ]
    indifferent["share"] = indifferent["mass"] / total_mass
    indifferent["categories"] = [
        {"category": name, "label": _MADE_ZH.get(name, name), "mass": mass}
        for name, mass in sorted(
            indifferent["categories"].items(), key=lambda item: -item[1],
        )[:4]
    ]
    indifferent["classes"] = [
        {"hand_class": name, "mass": mass}
        for name, mass in sorted(
            indifferent["classes"].items(), key=lambda item: -item[1],
        )[:5]
    ]
    if indifferent["mass"] > 0:
        indifferent["action_families"] = {
            family: mass / indifferent["mass"]
            for family, mass in indifferent["action_families"].items()
        }
    for group in unpaired_response.values():
        mass = group["mass"]
        if mass > 0:
            for family in ("fold", "continue", "raise"):
                group[family] /= mass
    return {
        "actor": actor,
        "board": board,
        "overall": overall,
        "targets": targets,
        "indifferent": indifferent,
        "unpaired_response": unpaired_response,
        "scope": (
            "只描述對手在這個 exact action 後的 solved response；"
            "價值、詐唬與 protection 目標均由目前已成牌比較和實際 fold/continue bucket 推得"
        ),
    }


def _aggressive_branch_action(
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


def _target_names(bucket: dict | None, *, limit: int = 3) -> list[str]:
    if not bucket:
        return []
    if "share" in bucket and _float(bucket.get("share")) < 0.005:
        return []
    floor = _float(bucket.get("mass")) * 0.05
    classes = [
        row["hand_class"] for row in bucket.get("classes") or []
        if _float(row.get("mass")) >= floor
    ]
    if classes:
        return classes[:limit]
    return [row["label"] for row in (bucket.get("categories") or [])[:limit]]


def _target_phrase(bucket: dict | None, *, limit: int = 4) -> str:
    if not bucket:
        return ""
    floor = _float(bucket.get("mass")) * 0.05
    categories = [
        row["label"] for row in bucket.get("categories") or []
        if _float(row.get("mass")) >= floor
    ][:3]
    classes = [
        row["hand_class"] for row in bucket.get("classes") or []
        if _float(row.get("mass")) >= floor
    ][:limit]
    if categories and classes:
        return f"{'、'.join(categories)}（如 {'、'.join(classes)}）"
    return "、".join(categories or classes)


def _aggression_job_story(decision: dict) -> dict | None:
    profile = decision.get("opponent_response_profile") or {}
    targets = profile.get("targets") or {}
    if not profile:
        return None
    value_targets = _target_names(targets.get("continues_worse"))
    bluff_targets = _target_names(targets.get("folds_better"))
    protection_targets = _target_names(targets.get("folds_worse_with_equity"))
    better_continues = _target_names(targets.get("continues_better"))
    indifferent = profile.get("indifferent") or {}
    indifferent_targets = (
        _target_names(indifferent, limit=4)
        if _float(indifferent.get("share")) >= 0.03 else []
    )
    unpaired = profile.get("unpaired_response") or {}
    non_flush = unpaired.get("non_flush") or {}
    flush_draw = unpaired.get("flush_draw") or {}
    fold_pressure_summary = None
    fold_categories = {
        row.get("category")
        for row in (targets.get("folds_worse_with_equity") or {}).get("categories") or []
    }
    if (
        {"no_made_hand", "ace_high", "king_high"} <= fold_categories
        and _float(non_flush.get("mass")) > 0
        and _float(non_flush.get("fold")) >= 0.50
        and _float(flush_draw.get("mass")) > 0
        and _float(flush_draw.get("continue")) + _float(flush_draw.get("raise")) >= 0.60
    ):
        actor = profile.get("actor") or "對手"
        fold_pressure_summary = (
            f"{actor} 會棄掉大量沒有同花聽牌的未成牌、A 高與 K 高；"
            "同花聽牌則多數繼續"
        )
    role = decision.get("hero_role") or {}
    made = role.get("made_hand")
    live_draws = role.get("live_draws") or []
    is_unmade_draw = made in _UNPAIRED_CATEGORIES and bool(live_draws)
    if is_unmade_draw:
        # A draw occasionally being called by an even weaker draw is not the
        # useful meaning of "value bet".  Its main job is fold pressure plus
        # retained improvement equity when stronger hands continue.
        value_targets = []
    jobs = []
    if value_targets:
        jobs.append("value")
    if bluff_targets:
        jobs.append("bluff")
    if protection_targets:
        jobs.append("protection")
    if is_unmade_draw:
        combo_job = "semi_bluff"
    elif len(jobs) >= 2 or (value_targets and live_draws):
        combo_job = "hybrid"
    elif jobs:
        combo_job = jobs[0]
    else:
        combo_job = "range_construction"
    pieces = []
    if value_targets:
        pieces.append(
            f"較差的{_target_phrase(targets.get('continues_worse'))}仍會繼續，"
            "形成 value 來源"
        )
    if bluff_targets:
        pieces.append(
            f"較好的{_target_phrase(targets.get('folds_better'))}會棄牌，"
            "形成詐唬收益"
        )
    if protection_targets:
        pieces.append(
            f"目前較差但仍有改善 equity 的"
            f"{_target_phrase(targets.get('folds_worse_with_equity'))}會棄牌，"
            "形成 protection／equity denial"
        )
    if fold_pressure_summary:
        pieces.append(fold_pressure_summary)
    if better_continues:
        pieces.append(
            f"更強的{_target_phrase(targets.get('continues_better'))}仍會繼續，"
            "不能把此動作當純 value"
        )
    if is_unmade_draw:
        pieces.append(
            f"被跟注時仍靠{role.get('draw_summary')}保留改善 equity，"
            "所以這是半詐唬而不是薄 value"
        )
    if indifferent_targets:
        families = [
            {"fold": "fold", "continue": "call/continue", "raise": "raise/all-in"}.get(
                family, family,
            )
            for family, frequency in (indifferent.get("action_families") or {}).items()
            if frequency >= 0.10
        ]
        pieces.append(
            f"同時把{_target_phrase(indifferent)}推進"
            f"{'／'.join(families)}混合的 indifferent 邊界，"
            "說明這部分 range 接近無差異"
        )
    return {
        "combo_job": combo_job,
        "is_alternative": not (
            decision.get("aggressive_branch_is_actual")
            or decision.get("aggressive_branch_is_preferred")
        ),
        "value_targets": value_targets,
        "bluff_targets": bluff_targets,
        "protection_targets": protection_targets,
        "better_continues": better_continues,
        "indifferent_targets": indifferent_targets,
        "fold_pressure_summary": fold_pressure_summary,
        "interpretation": "；".join(pieces),
        "scope": profile.get("scope"),
    }


def _check_story(decision: dict) -> dict | None:
    actual = decision.get("actual_action") or {}
    # Explain checks only when the exact combo is genuinely in solver's check
    # mix.  A zero-frequency check with a pure recommended bet is a mistake to
    # correct, not an action that deserves a fabricated pot-control/free-card
    # rationale.
    if actual.get("code") != "X" or _float(actual.get("frequency")) < 0.01:
        return None
    strength = decision.get("relative_strength") or {}
    ahead = _target_names(strength.get("ahead_of"))
    behind = _target_names(strength.get("behind"))
    role = decision.get("hero_role") or {}
    node = decision.get("node_context") or {}
    branch_job = decision.get("aggression_job") or {}
    reasons = []
    if ahead or behind:
        relation = []
        if ahead:
            relation.append(f"目前領先{'、'.join(ahead)}")
        if behind:
            relation.append(f"落後{'、'.join(behind)}")
        reasons.append(
            f"Hero 位於{role.get('range_band')}，" + "、但".join(relation)
        )
    if role.get("live_draws") and node.get("hero_relative_position") == "IP":
        reasons.append(
            f"IP 過牌可免費保留{role.get('draw_summary')}到下一張牌的 realization"
        )
    response = decision.get("opponent_response_profile") or {}
    raise_frequency = (response.get("overall") or {}).get("raise", 0.0)
    if raise_frequency >= 0.10:
        reasons.append("避免把中段牌力立即放進會遭遇大量 raise／all-in 的分支")
    if branch_job.get("interpretation"):
        reasons.append(
            f"若改走 {decision['action_range_profile']['action_label']}，其工作是："
            f"{branch_job['interpretation']}"
        )
    if not reasons:
        return None
    check_comp = decision.get("check_range_composition") or {}
    protected = sum(
        check_comp.get(name, 0.0)
        for name in _ACTION_VALUE_CORE | {"overpair", "top_pair"}
    )
    return {
        "ahead_of": ahead,
        "behind": behind,
        "free_card": bool(
            role.get("live_draws") and node.get("hero_relative_position") == "IP"
        ),
        "alternative_action": (decision.get("action_range_profile") or {}).get("action_label"),
        "alternative_job": branch_job,
        "check_strong_share": protected,
        "interpretation": "；".join(reasons),
    }


def _response_params(decision: dict) -> tuple[str, dict] | None:
    branch = decision.get("aggressive_branch") or {}
    code = branch.get("code") or ""
    street = decision.get("street")
    key = {
        "flop": "flop_actions", "turn": "turn_actions", "river": "river_actions",
    }.get(street)
    params = dict(decision.get("_spot_params") or {})
    if not code.startswith("R") or not key or not params:
        return None
    params[key] = "-".join(filter(None, (params.get(key, ""), code)))
    return f"{street}:{code}", params


def _enrich_action_job(
    decision: dict, context: dict, *, response_loader=None,
) -> None:
    response_request = _response_params(decision)
    if not response_request:
        return
    cache_key, params = response_request
    injected = context.get("_coach_response_solutions") or {}
    response_solution = injected.get(cache_key)
    if response_solution is None and response_loader:
        try:
            response_solution = response_loader(params)
        except Exception as exc:  # evidence enrichment must fail closed
            logging.getLogger(__name__).warning(
                "Coach response-node enrichment failed for %s: %s", cache_key, exc,
            )
    if not response_solution:
        return
    decision["opponent_response_profile"] = _opponent_response_profile(
        response_solution, decision["hero_hand"],
    )
    decision["aggression_job"] = _aggression_job_story(decision)
    decision["check_story"] = _check_story(decision)
    mechanisms = select_causal_mechanisms(decision)
    decision["causal_mechanisms"] = mechanisms
    decision["drivers"] = {
        "primary": mechanisms[0]["title"],
        "secondary": mechanisms[1]["title"] if len(mechanisms) > 1 else None,
    }


def _size_structure(solution: dict, player_info: dict) -> dict | None:
    bets = []
    for row in (solution.get("action_solutions") or []):
        action = row.get("action") or {}
        code = action.get("code") or ""
        if not code.startswith("R") or _float(row.get("total_frequency")) < 0.005:
            continue
        ratio = _float(action.get("betsize_by_pot"), -1.0)
        if ratio < 0:
            continue
        composition = _action_composition(player_info, code)
        equity_profile = _advanced_equity_profile(row)
        if not composition and not equity_profile:
            continue
        polar_share = sum(composition.get(cat, 0.0) for cat in _POLAR_VALUE | _POLAR_AIR)
        bets.append({
            "code": code,
            "ratio": ratio,
            "frequency": _float(row.get("total_frequency")),
            "composition": composition,
            "polar_share": polar_share,
            "equity_profile": equity_profile,
        })
    if len(bets) < 2:
        return None
    largest = max(bets, key=lambda row: row["ratio"])
    common_smaller = max(
        (row for row in bets if row is not largest),
        key=lambda row: row["frequency"],
        default=None,
    )
    if not common_smaller:
        return None
    category_support = bool(
        largest["composition"] and common_smaller["composition"]
        and largest["polar_share"] - common_smaller["polar_share"] >= 0.10
    )
    large_profile = largest["equity_profile"]
    small_profile = common_smaller["equity_profile"]
    equity_support = bool(
        large_profile and small_profile
        and large_profile["strong"] >= 0.10
        and large_profile["weak"] >= 0.10
        and large_profile["strong"] - small_profile["strong"] >= 0.08
        and large_profile["weak"] - small_profile["weak"] >= 0.08
        and small_profile["middle"] - large_profile["middle"] >= 0.08
    )
    if not category_support and not equity_support:
        return None
    large_top = sorted(largest["composition"].items(), key=lambda item: -item[1])[:3]
    return {
        "larger_size": f"{_pct(largest['ratio'])}% pot",
        "smaller_size": f"{_pct(common_smaller['ratio'])}% pot",
        "evidence_source": (
            "categories_and_advanced_equity_buckets"
            if category_support and equity_support
            else ("advanced_equity_buckets" if equity_support else "hand_categories")
        ),
        "larger_profile": large_profile,
        "smaller_profile": small_profile,
        "large_size_main_categories": [
            {"category": name, "label": _MADE_ZH.get(name, name), "share": share}
            for name, share in large_top
        ],
        "interpretation": (
            "較大 size 的實際 action range 同時有更多強端與弱端、較少中段；"
            "這支持它比常用小 size 更 polar，但不證明平均 range equity 決定 size"
            if equity_support else
            "較大 size 的已驗證牌型組成比常用小 size 更偏向強牌與空氣"
        ),
    }


def _class_actions(solution: dict, player_info: dict, hero_class: str):
    """Include rare reachable combos even below the formatter's display cutoff."""
    board = gf._get_board_cards((solution.get("game") or {}).get("board") or "")
    weights = player_info.get("range") or []
    for idx in gf._CLASS_INDICES.get(hero_class, ()):
        if idx >= len(weights) or board.intersection(gf._COMBO_INDEX[idx]):
            continue
        weight = _float(weights[idx])
        if weight > 1e-6:
            yield idx, weight, {row["code"]: row["frequency"] for row in _exact_actions(solution, idx)}


def _same_class_sensitivity(solution: dict, player_info: dict, hero_hand: str) -> str:
    rows = list(_class_actions(solution, player_info, gf.normalize_hand_name(hero_hand)))
    if len(rows) < 2:
        return "unknown"
    for code in {code for _, _, actions in rows for code in actions}:
        frequencies = [actions.get(code, 0.0) for _, _, actions in rows]
        if max(frequencies) - min(frequencies) >= 0.35:
            return "high"
    for field in ("blocker_rate", "unblocker_rate"):
        rates = solution.get(field) or []
        values = [_float(rates[i], -1.0) for i, _, _ in rows if i < len(rates)]
        valid = [value for value in values if value >= 0]
        if valid and max(valid) - min(valid) >= 3:
            return "high"
    return "low"


def _same_class_suit_story(solution: dict, player_info: dict,
                           hero_hand: str, villain: str | None = None) -> dict | None:
    """Expose a large board-suit split for pocket pairs on two-tone flops."""
    hero_class = gf.normalize_hand_name(hero_hand)
    board = (solution.get("game") or {}).get("board", "")
    if len(board) != 6 or len(hero_class) != 2 or hero_class[0] != hero_class[1]:
        return None
    board_cards = [board[i:i + 2] for i in range(0, len(board), 2)]
    board_suit = next(
        (suit for suit in "cdhs" if sum(card[1] == suit for card in board_cards) == 2),
        None,
    )
    if not board_suit:
        return None

    groups = {True: [], False: []}
    for idx, weight, actions in _class_actions(solution, player_info, hero_class):
        has_suit = any(card[1] == board_suit for card in gf._COMBO_INDEX[idx])
        aggression = sum(freq for code, freq in actions.items() if (code or "").startswith("R"))
        groups[has_suit].append((weight, aggression))
    if not groups[True] or not groups[False]:
        return None

    def weighted(rows):
        return sum(w * freq for w, freq in rows) / sum(w for w, _ in rows)

    with_suit = weighted(groups[True])
    without_suit = weighted(groups[False])
    if abs(with_suit - without_suit) < 0.25:
        return None
    suit_card = hero_class[0] + board_suit
    suit_name = {"c": "梅花", "d": "方塊", "h": "紅心", "s": "黑桃"}[board_suit]
    hero_cards = {hero_hand[:2], hero_hand[2:]}
    return {
        "suit_card": suit_card,
        "hero_has_suit_card": suit_card in hero_cards,
        "with_suit_aggression": with_suit,
        "without_suit_aggression": without_suit,
        "interpretation": (
            f"{hero_class} 的花色分流很明顯：含 {suit_card} 平均進攻 {_pct(with_suit)}%，"
            f"不含時 {_pct(without_suit)}%。{suit_card} 會移除 {villain or '對手'} "
            f"含該牌的雙{suit_name}同花聽牌，另外有後門 {hero_class[0]}-high 同花潛力；"
            "這是節點特定的 combo selector，"
            "不是單一因果或通用規則。"
        ),
    }


def _same_class_action_plan(solution: dict, player_info: dict, hero_hand: str,
                            preferred: dict) -> dict | None:
    """Confirm that reachable suit combos share the same preferred action.

    This is narrower than a polarization claim.  It supports wording such as
    "the solver assigns this value hand class to the all-in bucket" without
    pretending that average range equity explains why that size exists.
    """
    preferred_code = preferred.get("code") or ""
    if not preferred_code:
        return None
    hero_class = gf.normalize_hand_name(hero_hand)
    frequencies = []
    weights = []
    for _, weight, actions in _class_actions(solution, player_info, hero_class):
        frequencies.append(actions.get(preferred_code, 0.0))
        weights.append(weight)
    if len(frequencies) < 2 or min(frequencies) < 0.85:
        return None
    weighted_frequency = sum(
        frequency * weight for frequency, weight in zip(frequencies, weights)
    ) / sum(weights)
    return {
        "hand_class": hero_class,
        "action_code": preferred_code,
        "action_label": preferred["label"],
        "combo_count": len(frequencies),
        "minimum_frequency": min(frequencies),
        "weighted_frequency": weighted_frequency,
        "interpretation": (
            f"同一 {hero_class} hand class 的所有可達花色組合都一致偏好"
            f" {preferred['label']}；這證明的是 class-level size allocation，"
            "平均 range equity 不能解釋這個 size，也沒有足夠資料推廣到整體 range construction"
        ),
    }


def _size_choice_story(solution: dict, player_info: dict, hero_hand: str,
                       made_category: str | None, actual: dict | None,
                       preferred: dict) -> dict | None:
    """Select a conservative, exact-class explanation for a value size error."""
    actual_code = (actual or {}).get("code") or ""
    preferred_code = preferred.get("code") or ""
    if (
        made_category not in _VALUE_MADE_HANDS
        or not actual_code.startswith("R")
        or not preferred_code.startswith("R")
        or actual_code == preferred_code
        or preferred.get("frequency", 0.0) < 0.70
    ):
        return None
    plan = _same_class_action_plan(solution, player_info, hero_hand, preferred)
    if not plan:
        return None
    return {
        **plan,
        "actual_label": actual["label"],
        "preferred_label": preferred["label"],
    }


def _blocker_story(solution: dict, player_info: dict, combo_idx: int,
                   hero_hand: str, made_category: str | None,
                   aggressive_code: str | None, street: str) -> dict | None:
    if street not in {"turn", "river"} or made_category not in {
        "no_made_hand", "king_high", "ace_high"
    } or not (aggressive_code or "").startswith("R"):
        return None
    values = solution.get("blocker_rate") or []
    trash = solution.get("unblocker_rate") or []
    if combo_idx >= len(values) or combo_idx >= len(trash):
        return None
    value_score = _float(values[combo_idx], -1.0)
    trash_score = _float(trash[combo_idx], -1.0)
    if value_score < 0 or trash_score < 0:
        return None
    score_gap = value_score - trash_score
    if score_gap >= 3:
        direction = "favorable"
        interpretation = "blocker 對 bluff 選牌有利，但不是下注成立的唯一原因"
    elif score_gap <= -3:
        direction = "unfavorable"
        interpretation = "blocker 對這個 bluff 不利；它不是支持下注的理由"
    else:
        direction = "neutral"
        interpretation = "blocker 沒有明確提供優勢，不應把它寫成主要原因"
    return {
        "direction": direction,
        "interpretation": interpretation,
        "value_removal": value_score,
        "trash_removal": trash_score,
        "same_class_suit_sensitivity": _same_class_sensitivity(solution, player_info, hero_hand),
    }


def _opponent_card_action_effects(solution: dict, action_code: str | None) -> dict | None:
    """Extract GTOW's blocker-tab delta with its original direction intact.

    At a Hero action node this field answers: "if Villain holds card X, how
    does Hero's action frequency change?"  It is intentionally kept separate
    from Hero's value/trash removal scores.  Using Hero's own cards here would
    reverse the condition and create a convincing but false blocker story.
    """
    if not action_code:
        return None
    effects = []
    for row in solution.get("blockers_frequencies") or []:
        card = row.get("card")
        if not card:
            continue
        delta = next(
            (
                _float(action.get("frequency"))
                for action in row.get("actions") or []
                if action.get("action") == action_code
            ),
            None,
        )
        if delta is None or abs(delta) < 0.0005:
            continue
        effects.append({
            "card": card,
            "delta": delta,
            "delta_pp": 100 * delta,
            "direction": "increase" if delta > 0 else "decrease",
        })
    if not effects:
        return None
    effects.sort(key=lambda row: abs(row["delta"]), reverse=True)
    return {
        "semantics": "conditional_on_villain_card",
        "action_code": action_code,
        "largest_effects": effects[:3],
        "scope": (
            "只表示 Villain 持有該單卡時 Hero action frequency 的條件差；"
            "不可解讀成 Hero 手牌 blocker，亦不可命名被移除的具體 combo"
        ),
    }


def _decision(context: dict, spot: dict, solution: dict, hero_hand: str) -> dict | None:
    street = spot.get("street") or ""
    if street not in {"flop", "turn", "river"}:
        return None
    combo_idx = gf.combo_index_for_hand(hero_hand)
    if combo_idx is None:
        return None
    hero = spot.get("solver_hero_pos") or context.get("hero_position")
    players = _players(solution)
    hero_pi = players.get(hero)
    if not hero_pi or (solution.get("game") or {}).get("active_position") != hero:
        return None
    villain_rows = [(pos, pi) for pos, pi in players.items() if pos != hero]
    if not villain_rows:
        return None
    villain, villain_pi = villain_rows[0]
    player_range = hero_pi.get("range") or []
    reach_weight = _float(player_range[combo_idx]) if combo_idx < len(player_range) else 0.0
    if reach_weight <= 0:
        return None

    actions = _exact_actions(solution, combo_idx)
    if not actions:
        return None
    actual_code = spot.get("taken_code")
    actual, best, preferred, ev_loss, ev_loss_pot = _score_actions(
        actions, actual_code, spot, solution,
    )
    board = (solution.get("game") or {}).get("board") or ""
    made_category = _normalize_category(_combo_category(solution, hero_pi, combo_idx, "hand_categories"))
    draw_category = _combo_category(solution, hero_pi, combo_idx, "draw_categories")
    hand_truth = _deterministic_hand_truth(hero_hand, board)
    if hand_truth:
        truth_made = hand_truth.get("made_hand")
        if truth_made == "high_card":
            truth_made = "no_made_hand"
        # GTOW's range-relative pair buckets are more precise than the generic
        # evaluator (for example 88 on J93 is third_pair, not merely low_pair).
        # Use poker-rules made-hand truth only when the solved node lacks one.
        if not made_category and truth_made in _MADE_ZH:
            made_category = truth_made
        truth_draws = hand_truth.get("draws") or []
        for candidate in ("nut_flush_draw", "flush_draw", "combo_draw", "oesd", "gutshot"):
            if candidate in truth_draws:
                draw_category = candidate
                break
    live_draws = _verified_live_draws(hand_truth)
    draw_summary = "＋".join(
        _DRAW_ZH.get(draw, draw) for draw in live_draws
    ) or _DRAW_ZH.get(draw_category, draw_category or "聽牌狀態未知")
    percentiles = hero_pi.get("eq_percentile") or []
    percentile = _float(percentiles[combo_idx], -1.0) if combo_idx < len(percentiles) else -1.0
    band = _range_band(percentile if percentile >= 0 else None)

    range_plan = _range_plan(solution)
    action_contract = _action_contract(actions, range_plan)
    node_context = _node_context(solution, spot, hero, villain)
    combo_equity = _combo_equity(hero_pi, combo_idx)
    evidence = _range_evidence(hero, villain, hero_pi, villain_pi)
    range_structure = _range_structure(hero, villain, hero_pi, villain_pi)
    size_structure = _size_structure(solution, hero_pi)
    aggressive_code = next(
        (
            action.get("code") for action in (actual, preferred)
            if action and (action.get("code") or "").startswith("R")
        ),
        None,
    )
    blocker = _blocker_story(
        solution, hero_pi, combo_idx, hero_hand, made_category, aggressive_code, street,
    )
    suit_split = _same_class_suit_story(solution, hero_pi, hero_hand, villain)
    opponent_card_effects = _opponent_card_action_effects(
        solution, preferred.get("code"),
    )
    range_equity = _range_equity_story(
        hero, villain, hero_pi, villain_pi, range_plan, action_contract, actual, preferred,
    )
    defense_price = _defense_price_story(
        node_context, combo_equity, actual, preferred, action_contract,
    )
    showdown_value = _showdown_value_story(
        solution, villain, villain_pi, made_category, defense_price,
    )
    draw_aggression = _draw_aggression_story(
        made_category, hand_truth, combo_equity, preferred, action_contract,
    )
    equity_denial = _equity_denial_story(
        solution, villain_pi, node_context, made_category, preferred,
    )
    size_choice = _size_choice_story(
        solution, hero_pi, hero_hand, made_category, actual, preferred,
    )
    mix_strategy = _mix_strategy_story(actions, actual, preferred, ev_loss)
    aggressive_branch = _aggressive_branch_action(actions, actual, preferred)
    aggressive_branch_is_actual = bool(
        actual and aggressive_branch
        and actual.get("code") == aggressive_branch.get("code")
    )
    aggressive_branch_is_preferred = bool(
        aggressive_branch
        and preferred.get("code") == aggressive_branch.get("code")
    )
    action_range_profile = _action_range_profile(
        solution, hero_pi, (aggressive_branch or {}).get("code"),
    )
    facing_action_range = _facing_allin_range(spot, villain, villain_pi)
    allin_calling_math = _allin_calling_math(
        facing_action_range, node_context, combo_equity, hero, hero_hand,
    )
    relative_strength = _range_strength_targets(
        solution, villain_pi, hero_hand,
    )
    decision = {
        "street": street,
        "board": board,
        "hero": hero,
        "villain": villain,
        "hero_hand": hero_hand,
        "hero_role": {
            "range_band": band,
            "made_hand": made_category,
            "made_hand_label": _MADE_ZH.get(made_category, made_category or "未知牌型"),
            "draw": draw_category,
            "draw_label": _DRAW_ZH.get(draw_category, draw_category or "聽牌狀態未知"),
            "live_draws": live_draws,
            "draw_summary": draw_summary,
            "combo_equity": combo_equity,
            "deterministic_hand": hand_truth,
        },
        "actual_action": actual,
        "preferred_action": preferred,
        "best_action_by_ev": best,
        "available_actions": actions,
        "ev_loss_bb": ev_loss,
        "ev_loss_pot": ev_loss_pot,
        "range_plan": range_plan,
        "action_contract": action_contract,
        "node_context": node_context,
        "range_equity": range_equity,
        "range_structure": range_structure,
        "defense_price": defense_price,
        "showdown_value": showdown_value,
        "draw_aggression": draw_aggression,
        "equity_denial": equity_denial,
        "range_evidence": evidence,
        "size_structure": size_structure,
        "size_choice": size_choice,
        "mix_strategy": mix_strategy,
        "aggressive_branch": aggressive_branch,
        "aggressive_branch_is_actual": aggressive_branch_is_actual,
        "aggressive_branch_is_preferred": aggressive_branch_is_preferred,
        "action_range_profile": action_range_profile,
        "facing_action_range": facing_action_range,
        "allin_calling_math": allin_calling_math,
        "relative_strength": relative_strength,
        "check_range_composition": _action_composition(hero_pi, "X"),
        "opponent_response_profile": None,
        "aggression_job": None,
        "check_story": None,
        "blocker": blocker,
        "suit_split": suit_split,
        "opponent_card_effects": opponent_card_effects,
        "_spot_params": dict(spot.get("params") or {}),
        "confidence": "medium" if reach_weight < 0.005 else "high",
        "scope": (
            "這個 combo 因前街低頻線只少量到達此節點"
            if reach_weight < 0.005
            else "range 事實來自同一個已評分 solver node"
        ),
    }
    decision["decision_type"] = _decision_type(
        preferred, made_category, range_plan, equity_denial,
    )
    mechanisms = select_causal_mechanisms(decision)
    decision["causal_mechanisms"] = mechanisms
    decision["drivers"] = {
        "primary": mechanisms[0]["title"],
        "secondary": mechanisms[1]["title"] if len(mechanisms) > 1 else None,
    }
    return decision


def _teaching_score(decision: dict) -> float:
    score = min(5.0, (decision.get("ev_loss_pot") or 0.0) * 20)
    if decision["range_plan"]["strength"] in {"very_strong", "strong"}:
        score += 1.5
    score += min(2.0, sum(abs(row["gap"]) for row in decision["range_evidence"]) * 8)
    if decision.get("size_structure"):
        score += 1.0
    if decision.get("size_choice"):
        score += 1.5
    if decision.get("blocker") and decision["blocker"]["direction"] != "neutral":
        score += 1.0
    if decision.get("suit_split"):
        score += 1.5
    if (
        decision.get("equity_denial") or decision.get("defense_price")
        or decision.get("showdown_value") or decision.get("draw_aggression")
    ):
        score += 1.5
    if (decision.get("range_equity") or {}).get("use") != "omit":
        score += 0.5
    if decision.get("action_range_profile"):
        score += 1.0
    if decision.get("allin_calling_math"):
        score += 1.5
    return score


def build_teaching_digest(context: dict, *, response_loader=None) -> dict | None:
    """Cover every solved Hero decision and select at most two to teach deeply."""
    if context.get("no_hero_hand"):
        return None
    hero_hand = _hero_hand_or_preflop_class(context)
    if not hero_hand:
        return None
    all_decisions = []
    postflop_decisions = []
    for spot, solution in zip(context.get("hero_spots") or [], context.get("solutions") or []):
        if not solution:
            continue
        item = (
            _preflop_decision(context, spot, solution, hero_hand)
            if spot.get("street") == "preflop"
            else _decision(context, spot, solution, hero_hand)
        )
        if item is None and spot.get("street") != "preflop":
            item = _off_tree_decision(context, spot, solution, hero_hand)
        if item:
            if item.get("preflop_range_only"):
                previous = next((
                    row for row in reversed(all_decisions)
                    if row.get("street") == "preflop"
                    and row.get("hero") == item["hero"]
                    and row.get("hero_hand") == hero_hand
                    and row.get("preferred_action")
                ), None)
                if previous:
                    action = previous["preferred_action"]
                    item["preflop_range_fact"]["previous_action"] = {
                        "code": action["code"],
                        "frequency": action["frequency"],
                        "opener": next((
                            position for position, role in
                            (previous.get("preflop_roles") or {}).items()
                            if role == "opener"
                        ), None),
                    }
                    item["preflop_range_fact"]["interpretation"] = (
                        _range_only_reach_sentence(item["preflop_range_fact"])
                    )
            all_decisions.append(item)
            if item["street"] != "preflop" and not item.get("off_tree"):
                postflop_decisions.append(item)
    if not all_decisions:
        return None

    deviations = [
        row for row in postflop_decisions
        if (row.get("ev_loss_pot") or 0.0) >= 0.003
    ]
    selected = sorted(
        deviations,
        key=lambda row: row.get("ev_loss_pot") or 0.0,
        reverse=True,
    )[:2]
    if not selected and postflop_decisions:
        # With no EV mistake, give the narrator two evidence-rich candidates.
        # It may teach either one or connect them into a cross-street strategy
        # story; the first solver card already handles exhaustive coverage.
        # Prefer the final Hero response on each street before comparing the
        # evidence scores.  A later node (for example a flop check-raise after
        # Hero's initial check) contains the preceding action line and is the
        # decision the user actually needs explained; selecting the bare check
        # instead used to hide that response node from live-hand coaching.
        last_index_by_street = {
            row["street"]: index
            for index, row in enumerate(postflop_decisions)
        }
        selected = sorted(
            enumerate(postflop_decisions),
            key=lambda item: (
                item[0] == last_index_by_street[item[1]["street"]],
                _teaching_score(item[1]),
            ),
            reverse=True,
        )[:2]
        selected = [row for _, row in selected]
    selected.sort(key=lambda row: ("flop", "turn", "river").index(row["street"]))
    if not selected:
        selected = [
            row for row in all_decisions
            if row.get("preflop_range_only")
        ][:1]

    # Successor nodes are fetched only for the 1–2 selected teaching focuses.
    # Existing unit callers remain pure unless they inject cached nodes or a
    # loader; production analysis supplies a per-user authenticated loader.
    for row in selected:
        _enrich_action_job(row, context, response_loader=response_loader)
    _label_all_decisions(all_decisions)

    allowed_percentages = set()
    allowed_bb = set()
    for row in all_decisions:
        if (range_call := row.get("preflop_range_call_comparison")) is not None:
            allowed_percentages.add(round(100 * range_call, 1))
        if row.get("preflop_range_only"):
            allowed_percentages.add(0.0)
        for action_key in ("actual_action", "preferred_action", "best_action_by_ev"):
            action = row.get(action_key)
            if action:
                allowed_percentages.add(round(100 * action["frequency"], 1))
                if action["pot_ratio"] >= 0:
                    allowed_percentages.add(round(100 * action["pot_ratio"], 1))
                if action.get("actual_pot_ratio") is not None:
                    allowed_percentages.add(round(100 * action["actual_pot_ratio"], 1))
        for action in row.get("available_actions") or []:
            if row["street"] == "preflop" and action["frequency"] >= 0.01:
                allowed_percentages.add(round(100 * action["frequency"], 1))
            if action.get("frequency", 0.0) >= 0.005 and action.get("pot_ratio", -1.0) >= 0:
                allowed_percentages.add(round(100 * action["pot_ratio"], 1))
        if row.get("ev_loss_bb") is not None:
            allowed_bb.add(round(row["ev_loss_bb"], 3))
        if row.get("ev_loss_pot") is not None:
            allowed_percentages.add(round(100 * row["ev_loss_pot"], 1))
    for row in selected:
        if row.get("preflop_range_only"):
            for line in (row.get("preflop_range_fact") or {}).get("range_lines") or []:
                for value in re.findall(r"(\d+(?:\.\d+)?)\s*(?:%|％)", line):
                    allowed_percentages.add(float(value))
            continue
        for evidence in row["range_evidence"]:
            allowed_percentages |= {
                round(100 * evidence["hero_share"], 1),
                round(100 * evidence["villain_share"], 1),
            }
        allowed_percentages |= {
            round(100 * frequency, 1)
            for frequency in row["range_plan"]["frequencies"].values()
        }
        allowed_percentages |= {
            round(100 * frequency, 1)
            for frequency in row["action_contract"]["frequencies"].values()
        }
        aggression = sum(
            frequency
            for code, frequency in row["range_plan"]["frequencies"].items()
            if (code or "").startswith("R")
        )
        allowed_percentages.add(round(100 * aggression, 1))
        if row["range_plan"]["facing_bet"]:
            allowed_percentages.add(round(
                100 * (1 - row["range_plan"]["frequencies"].get("F", 0.0)), 1,
            ))
        continue_frequency = row["action_contract"].get("continue_frequency")
        if continue_frequency is not None:
            allowed_percentages.add(round(100 * continue_frequency, 1))
        if row.get("defense_price"):
            allowed_percentages.add(round(100 * row["defense_price"]["pot_odds"], 1))
        if row.get("allin_calling_math"):
            allowed_percentages |= {
                round(100 * row["allin_calling_math"]["required_equity"], 1),
                round(100 * row["allin_calling_math"]["combo_equity"], 1),
            }
        if row.get("size_structure"):
            for key in ("larger_size", "smaller_size"):
                match = re.search(r"\d+(?:\.\d+)?", row["size_structure"][key])
                if match:
                    allowed_percentages.add(float(match.group()))
        response = row.get("opponent_response_profile") or {}
        for frequency in (response.get("overall") or {}).values():
            allowed_percentages.add(round(100 * frequency, 1))
        if row.get("suit_split"):
            allowed_percentages |= {
                round(100 * row["suit_split"]["with_suit_aggression"], 1),
                round(100 * row["suit_split"]["without_suit_aggression"], 1),
            }

    # Observed action sizes are facts even when they differ from the nearest
    # solver size, and live-detail requests carry no shorthand in user_text.
    hand = context.get("hand") or {}
    observed_actions = list(hand.get("preflop_events") or [])
    for street in hand.get("streets") or []:
        actions = street.get("actions") or []
        if isinstance(actions, list):
            observed_actions.extend(a for a in actions if isinstance(a, dict))
    for action in observed_actions:
        if action.get("size") is not None:
            allowed_bb.add(_float(action["size"]))
        match = re.fullmatch(r"(?:R|AI)(\d+(?:\.\d+)?)", action.get("action") or "")
        if match:
            allowed_bb.add(float(match.group(1)))
    # Solver action codes also carry legitimate absolute bet sizes.
    for solution in context.get("solutions") or []:
        for action in (solution or {}).get("action_solutions") or []:
            match = re.fullmatch(r"(?:R|AI)(\d+(?:\.\d+)?)", (action.get("action") or {}).get("code") or "")
            if match:
                allowed_bb.add(float(match.group(1)))
    observed_streets = [
        name for name, street in zip(("flop", "turn", "river"), hand.get("streets") or [])
        if street
    ]
    missing_streets = [
        name for name in observed_streets
        if not any(row["street"] == name for row in all_decisions)
    ]
    caveats = []
    if context.get("multiway_note"):
        caveats.append(context["multiway_note"])
    if missing_streets:
        caveats.append("、".join(name.capitalize() for name in missing_streets) + " 未評分：缺少可用的精確手牌 solver 對照")
    validation_warning = (context.get("validation") or {}).get("user_warning")
    if validation_warning:
        caveats.append("手牌解析有 validation warning，教學結論需降級看待")
    if any((spot.get("depth_caveat") for spot in (context.get("hero_spots") or []))):
        caveats.append("不同街使用的 solver depth bucket 不完全一致")
    digest_confidence = (
        "medium"
        if caveats or any(row.get("confidence") == "medium" for row in all_decisions)
        else "high"
    )
    return {
        "confidence": digest_confidence,
        "all_decisions": all_decisions,
        "decisions": selected[:2],
        "allowed_percentages": sorted(allowed_percentages),
        "allowed_bb": sorted(allowed_bb),
        "caveats": caveats,
        "ungraded_streets": missing_streets,
    }


def _category_sentence(decision: dict) -> str | None:
    evidence = decision.get("range_evidence") or []
    if not evidence:
        return None
    grouped: dict[str, list[str]] = {}
    for row in evidence:
        grouped.setdefault(row["owner"], []).append(row["label"])
    parts = []
    for owner, labels in grouped.items():
        parts.append(f"{owner} 的{'、'.join(labels)}較多")
    return "；".join(parts)


def _range_context_overview(decision: dict) -> dict | None:
    """Optional range context for a selected teaching focus."""
    profile = decision.get("action_range_profile") or {}
    if not profile:
        return None
    hero = decision.get("hero") or "Hero"
    villain = decision.get("villain") or "Villain"
    street = (decision.get("street") or "").capitalize()
    structure = decision.get("range_structure") or {}
    top = structure.get("nut_region") or {}
    strong = structure.get("strong_region") or {}
    structure_parts = []
    if top.get("owner") == hero and strong.get("owner") == hero:
        structure_parts.append(
            f"{hero} 在 equity 頂端與強端的份量都比 {villain} 厚"
        )
    else:
        if top.get("owner"):
            structure_parts.append(f"{top['owner']} 的 equity 頂端份量較厚")
        if strong.get("owner"):
            structure_parts.append(f"{strong['owner']} 的強端份量較厚")
    category_story = _category_sentence(decision)
    if category_story:
        structure_parts.append(category_story)

    frequencies = (decision.get("range_plan") or {}).get("frequencies") or {}
    check = _float(frequencies.get("X"))
    aggression = sum(
        _float(frequency)
        for code, frequency in frequencies.items()
        if (code or "").startswith("R")
    )
    if check >= 0.05 and aggression >= 0.05:
        plan_text = "整體策略仍在 check 與進攻之間混合，不是全 range 開火"
    elif aggression >= 0.97:
        plan_text = "整體 range 幾乎全部進攻"
    else:
        plan_text = (decision.get("range_plan") or {}).get("text")

    value_categories = profile.get("value_categories") or []
    weak_categories = profile.get("weak_categories") or []
    action_range_label = profile["action_label"]
    overview_prefix = "Range context："
    if profile["action_label"] == "all-in":
        action_range_label = f"{hero} 在 {street} 的 all-in range"
        overview_prefix = f"Range context（{hero} 在 {street}）："
    if profile.get("shape") == "polar":
        construction = (
            f"{action_range_label} 是{profile['shape_label']}："
            f"價值端主要由 {'、'.join(value_categories[:4]) or '已驗證強牌'} 構成，"
            f"弱端則從 {'、'.join(weak_categories[:4]) or '已驗證弱牌'} 挑選詐唬候選"
        )
    elif profile.get("shape") == "merged":
        construction = (
            f"{action_range_label} 是{profile['shape_label']}，"
            f"中段主要包含{'、'.join((profile.get('middle_categories') or [])[:4]) or '一對類牌力'}"
        )
    else:
        construction = f"{action_range_label} 採{profile['shape_label']}"
    parts = structure_parts + [part for part in (plan_text, construction) if part]
    return {
        "hero": hero,
        "villain": villain,
        "value_categories": value_categories,
        "weak_categories": weak_categories,
        "interpretation": overview_prefix + "；".join(parts),
        "scope": (
            "這是可選 range 背景；只在有助於解釋結論時使用，不得把頂端 "
            "equity proxy 稱為 literal nut advantage"
        ),
    }


def build_decision_evidence(context: dict, spot: dict,
                            solution: dict) -> dict | None:
    """Build the full causal card for one exact cached Hero decision.

    Unlike ``build_teaching_digest``, this does not rank or discard decisions.
    Follow-up tools already resolved a precise node and need that node's range
    structure, removal metrics, and causal gates.
    """
    hero_hand = _raw_hero_hand(context)
    if not hero_hand or not solution:
        return None
    return _decision(context, spot, solution, hero_hand)


def render_decision_evidence(decision: dict | None) -> list[str]:
    """Render compact machine-grounded causal facts for a follow-up LLM."""
    if not decision:
        return []
    lines = []
    role = decision.get("hero_role") or {}
    lines.append(
        "  Hero range 角色："
        f"{role.get('range_band', '未知區段')}的"
        f"{role.get('made_hand_label', '未知牌型')}，"
        f"{role.get('draw_label', '聽牌狀態未知')}"
    )
    drivers = decision.get("drivers") or {}
    if drivers.get("primary"):
        suffix = f"；次要機制：{drivers['secondary']}" if drivers.get("secondary") else ""
        lines.append(f"  因果優先序：{drivers['primary']}{suffix}")

    range_equity = decision.get("range_equity") or {}
    if range_equity.get("use") != "omit":
        hero_eq = range_equity.get("hero_equity")
        villain_eq = range_equity.get("villain_equity")
        numbers = ""
        if hero_eq is not None and villain_eq is not None:
            numbers = (
                f"（{range_equity.get('hero')} {_pct(hero_eq)}% vs "
                f"{range_equity.get('villain')} {_pct(villain_eq)}%）"
            )
        lines.append(
            f"  Range equity gate={range_equity.get('use')}{numbers}："
            f"{range_equity.get('interpretation')}"
        )

    structure = decision.get("range_structure") or {}
    ownership = []
    for key in ("nut_region", "strong_region"):
        row = structure.get(key) or {}
        if row.get("owner"):
            ownership.append(
                f"{row['owner']} 的{row.get('label')}較多"
                f"（Hero {_pct(row.get('hero_share', 0.0))}% / "
                f"Villain {_pct(row.get('villain_share', 0.0))}%）"
            )
    if ownership:
        lines.append(
            "  Range 強端 proxy：" + "；".join(ownership)
            + "；90–100% 區域不是 literal nuts"
        )

    category_story = _category_sentence(decision)
    if category_story:
        lines.append(f"  可辨認強牌類別：{category_story}")
    if decision.get("defense_price"):
        lines.append(f"  Pot-odds gate：{decision['defense_price']['interpretation']}")
    if decision.get("equity_denial"):
        lines.append(f"  Equity denial：{decision['equity_denial']['interpretation']}")
    if decision.get("size_choice"):
        lines.append(f"  Exact-class sizing：{decision['size_choice']['interpretation']}")
    if decision.get("size_structure"):
        size = decision["size_structure"]
        labels = "、".join(
            row["label"] for row in size.get("large_size_main_categories", [])[:2]
        )
        category_note = f"；較大 size 主要是 {labels}" if labels else ""
        lines.append(
            f"  Size construction：{size['larger_size']} 比 {size['smaller_size']} 更 polar；"
            f"{size['interpretation']}{category_note}"
        )
    if decision.get("action_range_profile"):
        profile = decision["action_range_profile"]
        lines.append(
            f"  Action range：{profile['action_label']} 是 {profile['shape_label']}；"
            f"{profile['interpretation']}"
        )
    if decision.get("aggression_job"):
        lines.append(
            f"  Action job：{decision['aggression_job']['interpretation']}"
        )
    if decision.get("check_story"):
        lines.append(f"  Check job：{decision['check_story']['interpretation']}")

    blocker = decision.get("blocker")
    if blocker:
        lines.append(
            "  GTOW removal metrics："
            f"value removal {blocker['value_removal']:.2f}；"
            f"trash removal {blocker['trash_removal']:.2f}；"
            f"方向 {blocker['direction']}；{blocker['interpretation']}；"
            f"同 hand class 花色敏感度 {blocker['same_class_suit_sensitivity']}"
        )
    card_effects = decision.get("opponent_card_effects")
    if card_effects:
        rendered = "、".join(
            f"Villain 持 {row['card']} 時 Hero 該 action "
            f"{'增加' if row['direction'] == 'increase' else '減少'} "
            f"{abs(row['delta_pp']):.1f}pp"
            for row in card_effects.get("largest_effects", [])[:2]
        )
        if rendered:
            lines.append(
                f"  Opponent-card conditional delta：{rendered}；"
                "這不是 Hero 手牌 blocker"
            )
    lines.append(f"  適用邊界：{decision.get('scope')}")
    return lines


def _combo_evidence(digest: dict) -> list[str]:
    """Only claims shown in the selected examples may supplement solver evidence."""
    texts = list(digest.get("caveats") or [])
    for row in _covered_decisions(digest):
        texts.extend((row.get("coverage_verdict"), row.get("coverage_reason")))
    for row in digest.get("decisions") or []:
        if row.get("preflop_range_only"):
            fact = row.get("preflop_range_fact") or {}
            texts.append(_range_only_reach_sentence(fact))
            texts.extend(fact.get("range_lines") or [])
            texts.extend(fact.get("villain_classes") or [])
            continue
        texts.append(row.get("board"))
        profile = row.get("action_range_profile") or {}
        texts.extend(item["hand_class"] for item in (profile.get("representative_classes") or [])[:6])
        for key in (
            "facing_action_range", "allin_calling_math", "suit_split", "action_range_profile",
            "aggression_job", "check_story", "range_equity", "defense_price", "showdown_value",
            "draw_aggression", "equity_denial", "mix_strategy", "size_choice", "blocker",
        ):
            if story := row.get(key):
                texts.append(story.get("interpretation"))
    return [text for text in texts if text]


def _aggression_targets(job: dict, bluff_limit: int) -> str:
    targets = []
    if job.get("value_targets"):
        targets.append("向 " + "、".join(job["value_targets"][:2]) + " 取 value")
    if job.get("bluff_targets"):
        targets.append("逼 " + "、".join(job["bluff_targets"][:bluff_limit]) + " 棄牌")
    if job.get("fold_pressure_summary"):
        targets.append(job["fold_pressure_summary"])
    elif job.get("protection_targets"):
        targets.append("拒絕 " + "、".join(job["protection_targets"][:2]) + " 的 equity")
    return "、".join(targets)


def render_fallback(digest: dict) -> str:
    """Chronological, solver-grounded safety net when both LLM drafts fail."""
    coverage = digest.get("all_decisions") or digest["decisions"]
    focus = digest["decisions"]
    primary = max(
        coverage,
        key=lambda row: (
            row.get("ev_loss_pot") or 0.0,
            row.get("ev_loss_bb") or 0.0,
        ),
    ) if coverage else (focus[0] if focus else {})
    reasons = []
    for decision in focus:
        if decision.get("preflop_range_only"):
            continue
        role = decision["hero_role"]
        pieces = []
        if decision.get("facing_action_range"):
            pieces.append(decision["facing_action_range"]["interpretation"])
        if decision.get("allin_calling_math"):
            pieces.append(decision["allin_calling_math"]["interpretation"])
        range_context = _range_context_overview(decision)
        if range_context:
            profile = decision.get("action_range_profile") or {}
            pieces.append(
                f"{decision['hero']} 的 {decision['street'].capitalize()} "
                f"{profile.get('action_label')} range 是{profile.get('shape_label')}"
            )
        if decision.get("suit_split"):
            pieces.append(decision["suit_split"]["interpretation"].rstrip("。"))
        if decision.get("check_story"):
            check = decision["check_story"]
            relation = []
            if check.get("ahead_of"):
                relation.append("領先 " + "、".join(check["ahead_of"][:2]))
            if check.get("behind"):
                relation.append("落後 " + "、".join(check["behind"][:2]))
            check_reason = (
                f"{decision['street'].capitalize()} 過牌的理由是：{decision['hero_hand']} 位於"
                f" {role['range_band']}，{'、'.join(relation)}"
            )
            if check.get("free_card"):
                check_reason += (
                    f"；IP 可以免費保留{role.get('draw_summary')}的 realization"
                )
            pieces.append(check_reason)
            job = decision.get("aggression_job") or {}
            profile = decision.get("action_range_profile") or {}
            pieces.append(
                f"相對地，{profile.get('action_label')} 是{profile.get('shape_label')}，"
                + _aggression_targets(job, bluff_limit=2)
            )
        elif decision.get("aggression_job"):
            profile = decision.get("action_range_profile") or {}
            job = decision["aggression_job"]
            job_label = {
                "value": "價值下注",
                "bluff": "詐唬",
                "protection": "保護下注",
                "semi_bluff": "半詐唬",
                "hybrid": "複合任務",
            }.get(job.get("combo_job"), "進攻候選")
            pieces.append(
                f"{decision['hero_hand']} 是 {role['range_band']}的"
                f"{role['made_hand_label']}，在 {profile.get('action_label', '這個進攻動作')}"
                f" 中負責{job_label}；" + _aggression_targets(job, bluff_limit=3)
            )
            if job.get("combo_job") == "semi_bluff":
                pieces.append(
                    f"{decision['hero_hand']} 被跟注後仍靠{role.get('draw_summary')}改善，屬半詐唬"
                )
            if job.get("indifferent_targets"):
                pieces.append(
                    "同時把 " + "、".join(job["indifferent_targets"][:2])
                    + " 推入 indifferent 決策"
                )
        elif decision.get("draw_aggression"):
            pieces.append(decision["draw_aggression"]["interpretation"])
        elif decision.get("equity_denial"):
            pieces.append(decision["equity_denial"]["interpretation"])
        elif decision.get("mix_strategy"):
            pieces.append(decision["mix_strategy"]["interpretation"])
        elif decision.get("showdown_value"):
            pieces.append(decision["showdown_value"]["interpretation"])
        elif decision.get("defense_price"):
            pieces.append(decision["defense_price"]["interpretation"])
        elif decision.get("size_choice"):
            size_choice = decision["size_choice"]
            pieces.append(
                f"同一 {size_choice['hand_class']} 手牌類別的可達花色組合都偏好"
                f" {size_choice['preferred_label']}；這是同類手牌的尺寸分配，"
                "不是由平均 range equity 推出"
            )
        elif (decision.get("range_equity") or {}).get("use") != "omit":
            pieces.append(decision["range_equity"]["interpretation"])
        if not pieces:
            pieces.append(
                f"{decision['street'].capitalize()} 時它是 {role['range_band']}的"
                f"{role['made_hand_label']}，{role.get('draw_summary', role['draw_label'])}"
            )
        category_story = _category_sentence(decision)
        if category_story and not (
            decision.get("check_story") or decision.get("aggression_job")
        ):
            pieces.append(category_story)
        size = decision.get("size_structure")
        if size and decision.get("decision_type") == "value":
            labels = "、".join(
                item["label"] for item in size["large_size_main_categories"][:2]
            )
            if labels:
                pieces.append(
                    f"較大的 {size['larger_size']} range 更極化，主要包含 {labels}"
                )
            else:
                pieces.append(size["interpretation"])
        blocker = decision.get("blocker")
        if (
            blocker and blocker["direction"] != "neutral"
            and not (decision.get("check_story") or decision.get("aggression_job"))
        ):
            pieces.append(blocker["interpretation"])
        elif (
            not category_story
            and not any(decision.get(key) for key in (
                "check_story", "aggression_job", "draw_aggression",
                "equity_denial", "mix_strategy",
                "showdown_value", "defense_price", "size_choice",
            ))
        ):
            pieces.append(decision["range_plan"]["text"])
        reasons.append(
            f"*{decision['street'].capitalize()}*\n" + "。".join(pieces) + "。"
        )
    focus_details = {
        decision["coverage_label"]: reason.split("\n", 1)[-1]
        for decision, reason in zip(
            (row for row in focus if not row.get("preflop_range_only")), reasons
        )
    }
    off_tree = [row for row in coverage if row.get("off_tree")]
    single_preflop = len(coverage) == 1 and coverage[0]["street"] == "preflop"
    if primary.get("off_tree"):
        summary = (
            f"{primary['coverage_label']} 的實戰動作屬 off-tree，"
            "沒有 exact-combo solver 對照，無法判定對錯。"
        )
    elif single_preflop:
        summary = ""
    elif (
        (primary.get("ev_loss_pot") or 0.0) >= 0.003
        or (
            primary.get("actual_action")
            and primary["actual_action"].get("frequency", 0.0) < 0.01
        )
    ):
        summary = (
            f"整手最需要修正的是 {primary['coverage_label']}："
            f"{primary['coverage_verdict']}。"
        )
        if primary.get("ev_loss_bb") is not None:
            summary += f" EV 損失 {primary['ev_loss_bb']:.2f}bb。"
    else:
        focus_verdicts = "；".join(
            f"{row['coverage_label']} {row['coverage_verdict']}"
            for row in focus
        )
        summary = "在對應的 solver 節點，沒有實質 EV 損失。"
        if focus_verdicts:
            summary += f" {focus_verdicts}。"
        if off_tree:
            first = off_tree[0]
            summary += (
                f" {first['coverage_label']} 的實戰動作屬 off-tree，"
                "沒有 exact-combo solver 對照，無法判定對錯。"
            )
    ordered_reasons = []
    previous_street = None
    for decision in coverage:
        label = decision["coverage_label"]
        detail = focus_details.get(label)
        reason = decision["coverage_reason"]
        if (
            (decision.get("ev_loss_pot") or 0.0) >= 0.003
            and (decision.get("aggression_job") or {}).get("is_alternative")
        ):
            # An alternative raise's bluff targets do not explain why the
            # actual call lost EV; use the exact-combo action instead.
            reason = (decision.get("action_contract") or {}).get("summary") or reason
            detail = None
        heading = (
            f"*{decision['street'].capitalize()}*\n"
            if decision["street"] != previous_street and not single_preflop else ""
        )
        previous_street = decision["street"]
        actual_frequency = (decision.get("actual_action") or {}).get("frequency", 0)
        if single_preflop and actual_frequency >= 0.01:
            sentence = f"{label}：{reason}。"
        else:
            sentence = f"{heading}{label}：{decision['coverage_verdict']}；{reason}。"
        if detail:
            sentence += " " + detail
        fact = decision.get("preflop_range_fact") or {}
        if fact:
            sentence += (
                f" {_prior_call_range_label(fact)}："
                + "；".join(fact.get("range_lines") or [])
                + f"。{fact.get('villain') or '對手'} Preflop all-in range："
                + "、".join(fact.get("villain_classes") or [])
                + "。"
            )
        ordered_reasons.append(sentence)
    caveat_text = "；".join(digest.get("caveats") or [])
    intro = [caveat_text + "。"] if caveat_text else []
    if summary:
        intro.append(summary)
    answer = "\n\n".join([*intro, "\n".join(ordered_reasons)])
    # A range-equity explanation may mention blockers without combo-level evidence.
    unsupported_blocker = (
        ("blocker" in answer.lower() or "阻斷" in answer)
        and not any(row.get("blocker") for row in focus)
    )
    if not unsupported_blocker and audit_draft(answer, digest).ok:
        return answer
    safe_reasons = [
        f"{row['coverage_label']}：{row['coverage_verdict']}；{row['coverage_reason']}。"
        for row in coverage
    ]
    for decision in coverage:
        fact = decision.get("preflop_range_fact") or {}
        if fact:
            safe_reasons.append(
                f"*Preflop*\n{_range_only_reach_sentence(fact)}"
                f"可用的 range 事實是 {_prior_call_range_label(fact)}："
                + "；".join(fact.get("range_lines") or [])
                + "。"
            )
    if not safe_reasons:
        safe_reasons = [
            "本手的精確 solver verdict 如上；這裡只保留已驗證的 action 與 EV 結論，"
            "不補未被骨架支持的 range 牌型。"
        ]
    safe_answer = "\n\n".join([*intro, *safe_reasons])
    if audit_draft(safe_answer, digest).ok:
        return safe_answer
    neutral = (
        _range_only_reach_sentence(next(
            (row["preflop_range_fact"] for row in coverage
             if row.get("preflop_range_only")), {}
        ))
        if any(row.get("preflop_range_only") for row in coverage)
        else "目前只能確認此節點缺少 exact-combo solver 對照。"
    )
    if audit_draft(neutral, digest).ok:
        return neutral
    return "目前缺少可用的 exact-combo solver 對照。"


@dataclass
class AuditResult:
    ok: bool
    violations: list[str] = field(default_factory=list)


def _covered_decisions(digest: dict) -> list[dict]:
    """Every decision that must receive a verdict, including preflop."""
    return digest.get("all_decisions") or digest.get("decisions") or []


def _body_without_followups(text: str) -> str:
    kept = []
    followup_block = False
    for line in (text or "").splitlines():
        stripped = line.strip()
        if re.match(
            r"^(?:[*#_\s-]*follow[ -]?up|[*#_\s-]*你可以問|[*#_\s-]*提問建議)",
            stripped,
            re.I,
        ):
            followup_block = True
            continue
        if followup_block or re.match(r"^FOLLOWUP\s*[:：]", stripped, re.I):
            continue
        if (
            re.match(r"^(?:[•*+-]|\d+[.)、])\s*", stripped)
            and ("？" in stripped or "?" in stripped)
        ):
            continue
        kept.append(line)
    return "\n".join(kept)


_ACTION_TEXT_PATTERNS = {
    "allin": r"(?:all[- ]?in|全下|打光)",
    "call": r"(?:call|跟注)",
    "fold": r"(?:fold|棄牌)",
    "check": r"(?:check|過牌)",
    "raise": r"(?:raise|加注)",
    "bet": r"(?:bet|下注)",
    "continue": r"(?:continue|繼續|防守)",
}


def _action_family(code: str, facing_bet: bool) -> str:
    if code == "F":
        return "fold"
    if code == "C":
        return "call"
    if code == "X":
        return "check"
    if code == "RAI":
        return "allin"
    if code.startswith("R"):
        return "raise" if facing_bet else "bet"
    return "other"


def _audit_range_only_exact_response(body: str, digest: dict) -> list[str]:
    """A range-only facing node cannot grade the absent exact hand response."""
    violations = []
    range_only = [
        row for row in _covered_decisions(digest)
        if row.get("preflop_range_only")
    ]
    if not range_only:
        return violations
    earlier_ok = re.compile(r"原本|前面|先前|面對\s*UTG|UTG\s*open|open", re.I)
    response_claim = re.compile(
        r"(?:可以|應該|要|建議|solver\s*(?:指定|建議|認為)|GTO)"
        r"[^。；\n]{0,24}(?:call|fold|跟注|棄牌|繼續|防守|continue|defend)|"
        r"(?:call|fold|跟注|棄牌|繼續|防守|continue|defend)[^。；\n]{0,18}"
        r"(?:可以|應該|要|建議|正確|合理)",
        re.I,
    )
    unavailable = re.compile(
        r"(?:不能|無法|沒有|缺少)[^。；\n]{0,18}"
        r"(?:判定|策略|資料|對照|確認|reliable|exact)",
        re.I,
    )
    positive = re.compile(
        r"(?:可以|應該|要|建議)[^。；\n]{0,24}"
        r"(?:call|fold|跟注|棄牌|繼續|防守|continue|defend)",
        re.I,
    )
    ev_comparison = re.compile(
        r"EV[^。；\n]{0,12}(?:比|更|最高|較高|better|best|\d|正|負|很高|很低)|比較賺|更賺",
        re.I,
    )
    # Split a question-first verdict from the earlier-node explanation after
    # a colon, so "UTG open" cannot excuse a preceding facing-jam claim.
    for sentence in re.split(r"[。！？；：:\n]", body):
        if not sentence.strip():
            continue
        if earlier_ok.search(sentence) and not re.search(
            r"all[- ]?in|全下|shove|facing|4[- ]?bet", sentence, re.I,
        ):
            continue
        compares_ev = bool(ev_comparison.search(sentence))
        if unavailable.search(sentence) and not positive.search(sentence) and not compares_ev:
            continue
        for row in range_only:
            hand = re.escape(str(row.get("hero_hand") or ""))
            targets_hand = bool(
                (hand and re.search(hand, sentence, re.I))
                or re.search(r"Hero|你|這手|這裡|此時", sentence, re.I)
            )
            claim_sentence = sentence
            for actor in (
                "UTG+2", "UTG+1", "UTG", "LJ", "HJ", "CO", "BTN", "SB", "BB",
            ):
                if actor == (row.get("hero") or ""):
                    continue
                # "UTG 棄牌" is a reported action, not advice to Hero at the
                # unreachable facing-jam node.
                claim_sentence = re.sub(
                    rf"(?<![A-Za-z0-9+]){re.escape(actor)}\s*(?:棄牌|fold)(?![A-Za-z0-9])",
                    "", claim_sentence, flags=re.I,
                )
            if targets_hand and (response_claim.search(claim_sentence) or compares_ev):
                violations.append("range-only exact response claim")
    return violations


_STREET_ALIASES = {
    "preflop": "preflop", "翻牌前": "preflop",
    "flop": "flop", "翻牌": "flop",
    "turn": "turn", "轉牌": "turn",
    "river": "river", "河牌": "river",
}


def _mentioned_streets(body: str) -> set[str]:
    """Return explicit streets without reading 翻牌 inside 翻牌前."""
    mentions = set()
    for match in re.finditer(
        r"preflop|翻牌前|flop|翻牌|turn|轉牌|river|河牌",
        body or "",
        re.I,
    ):
        mentions.add(_STREET_ALIASES[match.group(0).lower()])
    return mentions


def _audit_off_tree_verdicts(body: str, digest: dict) -> list[str]:
    """An unreachable exact combo must stay ungraded in freeform prose."""
    violations = []
    street_terms = {
        "preflop": r"(?:preflop|翻牌前)",
        "flop": r"(?:flop|翻牌)",
        "turn": r"(?:turn|轉牌)",
        "river": r"(?:river|河牌)",
    }
    verdict_terms = re.compile(
        r"(?:正確|錯誤|失誤|漏洞|打對|打錯|可接受|合理|"
        r"EV\s*(?:loss|損失)|solver\s*(?:保留|支持)|mix\s*分支)",
        re.I,
    )
    ungraded_terms = re.compile(
        r"off[- ]?tree|0\s*%[^。；\n]{0,12}到達|"
        r"(?:沒有|無)[^。；\n]{0,12}solver[^。；\n]{0,12}對照|"
        r"(?:沒有|無)[^。；\n]{0,12}(?:策略|動作)[^。；\n]{0,12}對照|"
        r"無法[^。；\n]{0,12}判定|不能[^。；\n]{0,12}判定",
        re.I,
    )
    for decision in _covered_decisions(digest):
        if not decision.get("off_tree"):
            continue
        actual = decision.get("actual_action") or {}
        family = _action_family(
            actual.get("code") or "", decision["range_plan"]["facing_bet"],
        )
        action_pattern = _ACTION_TEXT_PATTERNS.get(family)
        same_street_count = sum(
            row.get("street") == decision.get("street")
            for row in _covered_decisions(digest)
        )
        for sentence in re.split(r"[。！？；\n]", body or ""):
            if not re.search(street_terms[decision["street"]], sentence, re.I):
                continue
            if (
                same_street_count > 1
                and action_pattern
                and not re.search(action_pattern, sentence, re.I)
            ):
                continue
            contradictory = bool(
                ungraded_terms.search(sentence)
                and re.search(
                    r"(?:正確|錯誤|失誤|可接受|合理|有實質\s*EV\s*損失)"
                    r"[^。；\n]{0,24}(?:但|可是|不過|然而)",
                    sentence, re.I,
                )
            )
            if verdict_terms.search(sentence) and (
                not ungraded_terms.search(sentence) or contradictory
            ):
                violations.append(f"off-tree decision graded {decision.get('street')}")
                break
    return violations


def _audit_action_verdicts(body: str, digest: dict) -> list[str]:
    """Prevent frequency preferences from being rewritten as EV mistakes."""
    violations = []
    negative = re.compile(
        r"(?:錯誤|失誤|漏洞|打錯|不正確|不應該|不該|偏離|"
        r"(?:有|造成|產生|損失)[^。；\n]{0,8}EV\s*(?:loss|損失))",
        re.I,
    )
    negation = re.compile(
        r"(?:不是|並非|不算|不等於|沒有|無)[^。；\n]{0,10}"
        r"(?:錯誤|失誤|漏洞|EV\s*(?:loss|損失))|"
        r"(?:沒有必要|不必|無須|不用)[^。；，,\n]{0,14}偏離|"
        r"(?:沒有|並未|未|無)\s*偏離",
        re.I,
    )
    positive = re.compile(
        r"(?:正確|沒(?:有)?實質\s*EV\s*損失|沒有\s*EV\s*損失|"
        r"不是[^。；\n]{0,6}(?:錯誤|失誤)|solver\s*(?:保留|支持)|mix\s*分支)",
        re.I,
    )

    def names_actual(sentence: str, decision: dict) -> bool:
        numbered = re.search(
            r"(?:Preflop|Flop|Turn|River)\s*([①②③④])",
            sentence, re.I,
        )
        if numbered and numbered.group(1) not in (decision.get("coverage_label") or ""):
            return False
        actual = decision.get("actual_action") or {}
        family = _action_family(
            actual.get("code") or "", decision["range_plan"]["facing_bet"],
        )
        pattern = _ACTION_TEXT_PATTERNS.get(family)
        generic_reference = bool(re.search(
            r"(?:這個|這次|實戰)(?:動作|選擇|打法)|Hero 的行動",
            sentence, re.I,
        ))
        if sum(
            row.get("street") == decision.get("street")
            for row in _covered_decisions(digest)
        ) > 1 and not numbered:
            generic_reference = False
        return bool(
            (pattern and re.search(pattern, sentence, re.I))
            or generic_reference
        )

    decisions = _covered_decisions(digest)
    sentences = set(re.split(r"[。！？；\n]", body))
    # A single decision also binds unlabelled sentences in the core verdict.
    core = set()
    if len(decisions) == 1:
        core.update(re.split(r"[。！？；\n]", body.partition("*為什麼*")[0]))
    for sentence in sentences | core:
        if not sentence.strip():
            continue
        streets = _mentioned_streets(sentence)
        if sentence in core:
            streets.add(decisions[0]["street"])
        for decision in decisions:
            street = decision.get("street")
            if decision.get("off_tree") or not street:
                continue
            if street not in streets:
                continue
            if not names_actual(sentence, decision):
                continue
            has_material_loss = (decision.get("ev_loss_pot") or 0.0) >= 0.003
            if not has_material_loss and negative.search(sentence) and not negation.search(sentence):
                violations.append(f"verdict mismatch {street}:in-mix-called-error")
            if has_material_loss and positive.search(sentence):
                violations.append(f"verdict mismatch {street}:loss-called-correct")
    return violations


def audit_draft(text: str, digest: dict, source_texts: list[str] | None = None) -> AuditResult:
    """Check verdicts against decisions and claims against all available evidence."""
    body = _body_without_followups(text)
    # These literals come from deterministic analysis, including derived stack
    # adjustments and missing-coverage notices. Audit the narrator's claims;
    # do not reject our own provenance as unsupported strategy or numbers.
    for caveat in digest.get("caveats") or []:
        body = body.replace(caveat, "")
    import coach_facts

    anchor = next(iter(digest.get("decisions") or _covered_decisions(digest)), {})
    facts = coach_facts.initial_verdict_facts(
        list(source_texts or []) + _combo_evidence(digest),
        {"hero_hand": anchor.get("hero_hand")},
    )
    verdict = coach_facts.verify_claims(body, facts, anchor.get("board") or "")
    violations = [f"unsupported combo {token}" for token in verdict.violations]
    violations.extend(_audit_off_tree_verdicts(body, digest))
    violations.extend(_audit_action_verdicts(body, digest))
    violations.extend(_audit_range_only_exact_response(body, digest))

    numbers = re.compile(r"(?<![A-Za-z0-9])(\d+(?:\.\d+)?)\s*(%|％|bb)", re.I)
    allowed_percentages = list(digest.get("allowed_percentages") or [])
    allowed_bb = list(digest.get("allowed_bb") or [])
    for source in source_texts or []:
        for value, unit in numbers.findall(source):
            target = allowed_bb if unit.lower() == "bb" else allowed_percentages
            target.append(float(value))
    for raw_value, unit in numbers.findall(body):
        value = float(raw_value)
        candidates = allowed_bb if unit.lower() == "bb" else allowed_percentages
        tolerance = 0.02 if unit.lower() == "bb" else 1.0
        if not any(abs(value - allowed) <= tolerance for allowed in candidates):
            violations.append(f"unsupported numeric claim {raw_value}{unit}")
    return AuditResult(ok=not violations, violations=sorted(set(violations)))
