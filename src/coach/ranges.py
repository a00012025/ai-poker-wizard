"""Range distributions, action scoring and exact-combo evidence."""
from __future__ import annotations

from src.solver.strategy import IN_MIX_FREQ_FLOOR, _best_in_mix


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

STRONG_CATEGORIES = (
    "straight_flush", "quads", "full_house", "flush", "straight",
    "set", "trips", "two_pair", "overpair", "top_pair",
)
_POLAR_VALUE = {
    "straight_flush", "quads", "full_house", "flush", "straight", "set", "trips",
}
UNPAIRED_CATEGORIES = {"no_made_hand", "king_high", "ace_high"}


def as_float(value, default: float | None = 0.0) -> float | None:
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


def category_shares(player_info: dict) -> dict[str, float]:
    shares: dict[str, float] = {}
    for row in player_info.get("hand_categories") or []:
        name = normalize_category(row.get("name"))
        if name:
            shares[name] = shares.get(name, 0.0) + as_float(row.get("total_frequency"))
    return shares


def _advanced_equity_profile(container: dict) -> dict | None:
    """Use comparable equity regions, without treating 90–100 as literal nuts."""
    rows = container.get("equity_buckets_advanced") or []
    shares = {
        row.get("name"): as_float(row.get("total_frequency"), -1.0)
        for row in rows
        if row.get("name") and as_float(row.get("total_frequency"), -1.0) >= 0
    }
    total = sum(shares.values())
    if total <= 0:
        return None
    weights = {name: value / total for name, value in shares.items()}
    strong = sum(v for k, v in weights.items() if k in {"hands_70_80", "hands_80_90", "hands_90_100"})
    middle = sum(v for k, v in weights.items() if k in {"hands_50_60", "hands_60_70"})
    return {"top": weights.get("hands_90_100", 0), "strong": strong,
            "middle": middle, "weak": max(0.0, 1 - strong - middle)}


def range_structure(hero: str, villain: str, hero_pi: dict, villain_pi: dict) -> dict | None:
    ours, theirs = _advanced_equity_profile(hero_pi), _advanced_equity_profile(villain_pi)
    if not ours or not theirs:
        return None

    def region(key, label, threshold):
        gap = ours[key] - theirs[key]
        owner = hero if gap >= threshold else (villain if gap <= -threshold else None)
        return {"label": label, "hero_share": ours[key], "villain_share": theirs[key], "owner": owner}

    return {
        "nut_region": region("top", "90–100% equity 頂端區域", 0.02),
        "strong_region": region("strong", "70–100% equity 強端區域", 0.05),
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
        from src.hands.eval import evaluate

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
        if actual and actual.get("frequency", 0.0) >= IN_MIX_FREQ_FLOOR
        else _best_in_mix_action(actions)
    )
    preferred = max(actions, key=lambda row: row["frequency"])
    ev_loss = max(0.0, best["ev_bb"] - actual["ev_bb"]) if actual else 0.0
    pot = as_float((solution.get("game") or {}).get("pot"))
    return actual, best, preferred, ev_loss, ev_loss / pot if pot > 0 else None


def _best_in_mix_action(actions: list[dict]) -> dict:
    """Use the same 1% in-mix EV basis as the canonical deviation grader."""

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


def action_contract(actions: list[dict], range_plan: dict, preferred: dict) -> dict:
    """Keep continue frequency distinct from its call/raise components."""
    frequencies = {row["code"]: row["frequency"] for row in actions if row.get("code")}
    facing_bet = range_plan["facing_bet"]
    continue_frequency = (
        sum(freq for code, freq in frequencies.items() if code != "F")
        if facing_bet else None
    )
    mixed = [row for row in actions if row["frequency"] >= IN_MIX_FREQ_FLOOR]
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
        "frequencies": frequencies,
        "continue_frequency": continue_frequency,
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
        from src.hands.position_constants import CASH_POSITION_ORDERS as POSITION_ORDERS
        from src.hands.preflop import replay_actors

        positions = POSITION_ORDERS.get(len(game_players))
        if not positions:
            return {}
        actors = replay_actors(tokens, positions)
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


def node_context(solution: dict, hero: str, villain: str) -> dict:
    game = solution.get("game") or {}
    players = {row.get("position"): row for row in game.get("players") or []}
    pot = as_float(game.get("pot"))
    stack = min(as_float(players.get(pos, {}).get("current_stack"), -1.0) for pos in (hero, villain))
    return {
        "hero_relative_position": players.get(hero, {}).get("relative_postflop_position"),
        "pot_odds": as_float(game.get("pot_odds"), -1.0),
        "effective_spr": stack / pot if stack >= 0 and pot > 0 else None,
    }


def combo_equity(player_info: dict, combo_idx: int) -> float | None:
    equities = player_info.get("hand_eqs") or []
    if combo_idx >= len(equities):
        return None
    value = as_float(equities[combo_idx], -1.0)
    return value if value >= 0 else None


def range_evidence(hero: str, villain: str, hero_pi: dict, villain_pi: dict) -> list[dict]:
    hero_cats = category_shares(hero_pi)
    villain_cats = category_shares(villain_pi)
    candidates = []
    for category in STRONG_CATEGORIES:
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
        polar_share = sum(composition.get(cat, 0.0) for cat in _POLAR_VALUE | UNPAIRED_CATEGORIES)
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
