"""Range distributions, action scoring and exact-combo evidence."""
from __future__ import annotations

import gto_formatter as gf


MADE_ZH = {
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

DRAW_ZH = {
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


_VULNERABLE_MADE_HANDS = {
    "low_pair", "third_pair", "second_pair", "underpair", "top_pair", "overpair",
}
_VALUE_MADE_HANDS = {
    "top_pair", "overpair", "two_pair", "set", "trips", "straight", "flush",
    "full_house", "quads", "straight_flush",
}
UNPAIRED_CATEGORIES = {"no_made_hand", "king_high", "ace_high"}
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


def as_float(value, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def pct(value: float) -> int:
    return int(round(100 * value))


def normalize_category(name: str | None) -> str | None:
    if not name:
        return name
    return _CATEGORY_ALIASES.get(name, name)


def players(solution: dict) -> dict[str, dict]:
    return {
        (row.get("player") or {}).get("position"): row
        for row in (solution.get("players_info") or [])
        if (row.get("player") or {}).get("position")
    }


def _category_shares(player_info: dict) -> dict[str, float]:
    shares: dict[str, float] = {}
    for row in player_info.get("hand_categories") or []:
        name = normalize_category(row.get("name"))
        if name:
            shares[name] = shares.get(name, 0.0) + as_float(row.get("total_frequency"))
    return shares


def _advanced_equity_profile(container: dict) -> dict | None:
    """Collapse GTOW's advanced buckets into stable teaching regions.

    The 90–100 bucket is a *top-equity region*, not proof of literal nuts.  The
    broader strong/middle/weak split is used only to compare two ranges or two
    action buckets at the same solved node.
    """
    rows = container.get("equity_buckets_advanced") or []
    shares = {
        row.get("name"): as_float(row.get("total_frequency"), -1.0)
        for row in rows
        if row.get("name") and as_float(row.get("total_frequency"), -1.0) >= 0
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


def range_structure(hero: str, villain: str, hero_pi: dict,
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


def combo_category(solution: dict, player: dict, idx: int, key: str) -> str | None:
    categories = solution.get(f"{key}_range") or []
    if idx >= len(categories):
        return None
    names = {row.get("index"): row.get("name") for row in player.get(key) or []}
    return names.get(categories[idx])


def deterministic_hand_truth(hero_hand: str, board: str) -> dict | None:
    """Cross-check exact combo categories with the repo's poker-rules evaluator."""
    try:
        from hand_eval import evaluate

        truth = evaluate(hero_hand, board)
    except (ImportError, TypeError, ValueError, IndexError):
        return None
    return truth if truth.get("made_hand") else None


def range_band(percentile: float | None) -> str:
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


def action_label(action_solution: dict, facing_bet: bool) -> str:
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
    ratio = as_float(action.get("betsize_by_pot"), -1.0)
    verb = "raise" if facing_bet else "bet"
    if ratio >= 0:
        return f"{verb} {pct(ratio)}% pot"
    return verb


def exact_actions(solution: dict, combo_idx: int) -> list[dict]:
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
            "label": action_label(action_solution, facing_bet),
            "frequency": as_float(strategies[combo_idx]),
            "ev_bb": as_float(evs[combo_idx]),
            "pot_ratio": as_float(action.get("betsize_by_pot"), -1.0),
        })
    return rows


def label_actual_size(actual: dict | None, spot: dict) -> dict | None:
    """Keep the real bet size visible when analysis maps it to a solver bucket."""
    if not actual or not str(actual.get("code") or "").startswith("R"):
        return actual
    actual_ratio = spot.get("actual_pot_pct")
    solver_ratio = actual.get("pot_ratio")
    if actual_ratio is None or solver_ratio is None:
        return actual
    actual_ratio = as_float(actual_ratio, -1.0)
    if actual_ratio < 0 or abs(actual_ratio - as_float(solver_ratio, -1.0)) < 0.005:
        return actual
    row = dict(actual)
    solver_label = row["label"]
    verb = solver_label.split(" ", 1)[0]
    row.update({
        "label": (
            f"實戰 {verb} {pct(actual_ratio)}% pot"
            f"（映射 solver bucket：{solver_label}）"
        ),
        "actual_pot_ratio": actual_ratio,
        "solver_label": solver_label,
    })
    return row


def score_actions(actions: list[dict], actual_code: str | None, spot: dict, solution: dict):
    """Credit any in-mix action on every street, even when its raw EV is lower."""
    actual = label_actual_size(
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
    pot = as_float((solution.get("game") or {}).get("pot"))
    return actual, best, preferred, ev_loss, ev_loss / pot if pot > 0 else None


def _best_in_mix_action(actions: list[dict]) -> dict:
    """Use the same 1% in-mix EV basis as the canonical deviation grader."""
    from hh_deviation_check import _best_in_mix

    frequencies = {row["code"]: row["frequency"] for row in actions if row.get("code")}
    evs = {row["code"]: row["ev_bb"] for row in actions if row.get("code")}
    code, _ = _best_in_mix(frequencies, evs)
    return next(row for row in actions if row.get("code") == code)


def range_plan(solution: dict) -> dict:
    action_solutions = solution.get("action_solutions") or []
    frequencies = {
        (row.get("action") or {}).get("code"): as_float(row.get("total_frequency"))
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
        text = f"solver 讓整個 range 繼續約 {pct(1 - fold)}%，防守非常寬"
        strength = "strong"
    elif aggression >= 0.75:
        text = f"solver 讓整個 range 約 {pct(aggression)}% 採取進攻動作"
        strength = "strong"
    elif check >= 0.70:
        text = f"solver 的整體 range 以 check 為主（約 {pct(check)}%）"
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


def action_contract(actions: list[dict], range_plan: dict) -> dict:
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


def preflop_roles(solution: dict, spot: dict) -> dict[str, str]:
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


def node_context(solution: dict, spot: dict, hero: str, villain: str) -> dict:
    game = solution.get("game") or {}
    players = {
        row.get("position"): row
        for row in game.get("players") or [] if row.get("position")
    }
    roles = preflop_roles(solution, spot)
    hero_player = players.get(hero) or {}
    villain_player = players.get(villain) or {}
    pot = as_float(game.get("pot"))
    current_stacks = [
        as_float(player.get("current_stack"), -1.0)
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
        "pot_odds": as_float(game.get("pot_odds"), -1.0),
        "effective_spr": effective_spr,
        "actor_lock": (
            f"Hero={hero}（{_PREFLOP_ROLE_LABELS[hero_role]}，{hero_relative}）；"
            f"Villain={villain}（{_PREFLOP_ROLE_LABELS[villain_role]}，{villain_relative}）"
        ),
    }


def combo_equity(player_info: dict, combo_idx: int) -> float | None:
    equities = player_info.get("hand_eqs") or []
    if combo_idx >= len(equities):
        return None
    value = as_float(equities[combo_idx], -1.0)
    return value if value >= 0 else None


def range_equity_story(hero: str, villain: str, hero_pi: dict, villain_pi: dict,
                        range_plan: dict, action_contract: dict,
                        actual: dict | None, preferred: dict) -> dict:
    hero_eq = as_float(hero_pi.get("total_eq"), -1.0)
    villain_eq = as_float(villain_pi.get("total_eq"), -1.0)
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


def defense_price_story(node: dict, combo_equity: float | None,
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


def verified_live_draws(hand_truth: dict | None) -> list[str]:
    """Return every poker-rules draw that can improve on the next card."""
    return [
        draw for draw in (hand_truth or {}).get("draws") or []
        if draw in _LIVE_DRAW_CATEGORIES
    ]


def draw_aggression_story(made_category: str | None,
                           hand_truth: dict | None,
                           combo_equity: float | None,
                           preferred: dict,
                           action_contract: dict) -> dict | None:
    """Explain where an unmade aggressive draw gets its equity.

    The current node proves the exact combo's raw equity and action
    allocation.  It does not expose Villain's response to the raise, so fold
    pressure may be described qualitatively but never assigned a percentage.
    """
    live_draws = verified_live_draws(hand_truth)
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
        made_category not in UNPAIRED_CATEGORIES
        or not has_multiple_sources
        or combo_equity is None
        or not (preferred.get("code") or "").startswith("R")
        or aggressive_frequency < 0.90
        or call_frequency > 0.05
    ):
        return None
    draw_labels = [DRAW_ZH.get(draw, draw) for draw in live_draws]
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
        row.get("index"): normalize_category(row.get("name"))
        for row in villain_pi.get("hand_categories") or []
    }
    draw_names = {
        row.get("index"): row.get("name")
        for row in villain_pi.get("draw_categories") or []
    }
    total = sum(as_float(weight) for weight in villain_range)
    if total <= 0:
        return None
    draw_mass = 0.0
    air_mass = 0.0
    live_draws: set[str] = set()
    for index, raw_weight in enumerate(villain_range):
        weight = as_float(raw_weight)
        if (
            weight <= 0 or index >= len(made_indices)
            or index >= len(draw_indices)
        ):
            continue
        made = made_names.get(made_indices[index])
        draw = draw_names.get(draw_indices[index])
        if made not in UNPAIRED_CATEGORIES:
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


def showdown_value_story(solution: dict, villain: str, villain_pi: dict,
                           made_category: str | None,
                           defense_price: dict | None) -> dict | None:
    """Show when a made hand still beats a meaningful unpaired draw region."""
    if made_category not in _VULNERABLE_MADE_HANDS or not defense_price:
        return None
    unpaired = _villain_unpaired_story(solution, villain_pi)
    if not unpaired or unpaired["unpaired_draw_share"] < 0.10:
        return None
    draw_labels = [
        DRAW_ZH.get(draw, draw) for draw in unpaired["live_draws"]
    ]
    made_label = MADE_ZH.get(made_category, made_category)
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


def equity_denial_story(solution: dict, villain_pi: dict, node: dict,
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
    unpaired_share = sum(made_shares.get(name, 0.0) for name in UNPAIRED_CATEGORIES)
    draw_share = sum(
        as_float(row.get("total_frequency"))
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
            f"低 SPR 下，Hero 的{MADE_ZH.get(made_category, made_category)}是脆弱成牌；"
            "all-in 向對手範圍中的未成牌與聽牌收取完整 realization 代價，"
            "避免讓它們便宜看到後續牌。這不是 range equity 優勢的推論"
        ),
    }


def decision_type(preferred: dict, made_category: str | None,
                   range_plan: dict, equity_denial: dict | None) -> str:
    code = preferred.get("code") or ""
    if range_plan["facing_bet"] and code in {"F", "C"}:
        return "defense"
    if code.startswith("R"):
        if equity_denial:
            return "protection"
        if made_category in _VALUE_MADE_HANDS:
            return "value"
        if made_category in UNPAIRED_CATEGORIES:
            return "bluff"
    return "strategy"


def mix_strategy_story(actions: list[dict], actual: dict | None,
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


def range_evidence(hero: str, villain: str, hero_pi: dict, villain_pi: dict) -> list[dict]:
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
            "label": MADE_ZH.get(category, category),
            "owner": owner,
            "hero_share": hero_share,
            "villain_share": villain_share,
            "gap": gap,
        })
    # Keep hand-strength order instead of sorting only by percentage gap.  The
    # coaching question is "who owns the top of the range?", so a meaningful
    # flush/set gap is more instructive than a slightly larger two-pair gap.
    return candidates[:2]


def action_composition(player_info: dict, code: str) -> dict[str, float]:
    masses = {}
    for category in (player_info.get("hand_categories") or []):
        mass = as_float((category.get("actions_total_combos") or {}).get(code))
        if mass > 0:
            name = normalize_category(category.get("name"))
            if name:
                masses[name] = masses.get(name, 0.0) + mass
    total = sum(masses.values())
    if total <= 0:
        return {}
    return {name: mass / total for name, mass in masses.items()}


def size_structure(solution: dict, player_info: dict) -> dict | None:
    bets = []
    for row in (solution.get("action_solutions") or []):
        action = row.get("action") or {}
        code = action.get("code") or ""
        if not code.startswith("R") or as_float(row.get("total_frequency")) < 0.005:
            continue
        ratio = as_float(action.get("betsize_by_pot"), -1.0)
        if ratio < 0:
            continue
        composition = action_composition(player_info, code)
        equity_profile = _advanced_equity_profile(row)
        if not composition and not equity_profile:
            continue
        polar_share = sum(composition.get(cat, 0.0) for cat in _POLAR_VALUE | _POLAR_AIR)
        bets.append({
            "code": code,
            "ratio": ratio,
            "frequency": as_float(row.get("total_frequency")),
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
        "larger_size": f"{pct(largest['ratio'])}% pot",
        "smaller_size": f"{pct(common_smaller['ratio'])}% pot",
        "evidence_source": (
            "categories_and_advanced_equity_buckets"
            if category_support and equity_support
            else ("advanced_equity_buckets" if equity_support else "hand_categories")
        ),
        "larger_profile": large_profile,
        "smaller_profile": small_profile,
        "large_size_main_categories": [
            {"category": name, "label": MADE_ZH.get(name, name), "share": share}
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
        weight = as_float(weights[idx])
        if weight > 1e-6:
            yield idx, weight, {row["code"]: row["frequency"] for row in exact_actions(solution, idx)}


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
        values = [as_float(rates[i], -1.0) for i, _, _ in rows if i < len(rates)]
        valid = [value for value in values if value >= 0]
        if valid and max(valid) - min(valid) >= 3:
            return "high"
    return "low"


def same_class_suit_story(solution: dict, player_info: dict,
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
            f"{hero_class} 的花色分流很明顯：含 {suit_card} 平均進攻 {pct(with_suit)}%，"
            f"不含時 {pct(without_suit)}%。{suit_card} 會移除 {villain or '對手'} "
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


def size_choice_story(solution: dict, player_info: dict, hero_hand: str,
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


def blocker_story(solution: dict, player_info: dict, combo_idx: int,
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
    value_score = as_float(values[combo_idx], -1.0)
    trash_score = as_float(trash[combo_idx], -1.0)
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


def opponent_card_action_effects(solution: dict, action_code: str | None) -> dict | None:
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
                as_float(action.get("frequency"))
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
