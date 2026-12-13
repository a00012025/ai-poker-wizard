"""Gate coaching explanations on range, equity and combo evidence."""
from src.solver import strategy
from src.coach.ranges import (
    DRAW_ZH, MADE_ZH, STRONG_CATEGORIES, UNPAIRED_CATEGORIES,
    as_float, category_shares, exact_actions, normalize_category, pct,
)


_VULNERABLE_MADE_HANDS = {
    "low_pair", "third_pair", "second_pair", "underpair", "top_pair", "overpair",
}
_LIVE_DRAW_CATEGORIES = {
    "gutshot", "oesd", "flush_draw", "nut_flush_draw", "combo_draw",
}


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
                           live_draws: list[str],
                           combo_equity: float | None,
                           preferred: dict,
                           action_contract: dict) -> dict | None:
    frequencies = action_contract.get("frequencies") or {}
    aggressive_frequency = sum(
        frequency for code, frequency in frequencies.items()
        if (code or "").startswith("R")
    )
    call_frequency = frequencies.get("C", 0.0)
    if (
        made_category not in UNPAIRED_CATEGORIES
        or (len(live_draws) < 2 and "combo_draw" not in live_draws)
        or combo_equity is None
        or not (preferred.get("code") or "").startswith("R")
        or aggressive_frequency < 0.90
        or call_frequency > 0.05
    ):
        return None
    draw_labels = [DRAW_ZH.get(draw, draw) for draw in live_draws]
    return {
        "draw_labels": draw_labels,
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
    villain_range = [as_float(w) for w in villain_pi.get("range") or []]
    made_names = {
        row.get("index"): normalize_category(row.get("name"))
        for row in villain_pi.get("hand_categories") or []
    }
    draw_names = {
        row.get("index"): row.get("name")
        for row in villain_pi.get("draw_categories") or []
    }
    total = sum(villain_range)
    if total <= 0:
        return None
    draw_mass = 0.0
    live_draws: set[str] = set()
    for index, weight in enumerate(villain_range):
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
    return {
        "unpaired_draw_share": draw_mass / total,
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


def equity_denial_story(villain_pi: dict, node: dict,
                         made_category: str | None, preferred: dict) -> dict | None:
    spr = node.get("effective_spr")
    if (
        made_category not in _VULNERABLE_MADE_HANDS
        or preferred.get("code") != "RAI"
        or preferred.get("frequency", 0.0) < 0.70
        or spr is None or spr > 0.80
    ):
        return None
    made_shares = category_shares(villain_pi)
    unpaired_share = sum(made_shares.get(name, 0.0) for name in UNPAIRED_CATEGORIES)
    draw_share = sum(
        as_float(row.get("total_frequency"))
        for row in villain_pi.get("draw_categories") or []
        if row.get("name") != "no_draw"
    )
    if max(unpaired_share, draw_share) < 0.15:
        return None
    return {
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
        if made_category in STRONG_CATEGORIES:
            return "value"
        if made_category in UNPAIRED_CATEGORIES:
            return "bluff"
    return "strategy"


def mix_strategy_story(actions: list[dict], actual: dict | None,
                        preferred: dict, ev_loss: float) -> dict | None:
    """Explain an equilibrium mix without turning frequency into correctness."""
    if (
        not actual
        or actual.get("frequency", 0.0) < strategy.IN_MIX_FREQ_FLOOR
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
        "interpretation": (
            f"這個 combo 明確在 {'、'.join(labels)}之間混合；"
            "實戰動作是 solver 保留的分支，"
            "最高頻動作只是較常用，不是唯一正解"
        ),
    }


def _class_actions(solution: dict, player_info: dict, hero_class: str):
    """Include rare reachable combos even below the formatter's display cutoff."""
    board = strategy._get_board_cards((solution.get("game") or {}).get("board") or "")
    weights = player_info.get("range") or []
    for idx in strategy._CLASS_INDICES.get(hero_class, ()):
        if idx >= len(weights) or board.intersection(strategy._COMBO_INDEX[idx]):
            continue
        weight = as_float(weights[idx])
        if weight > 1e-6:
            yield idx, weight, {row["code"]: row["frequency"] for row in exact_actions(solution, idx)}


def same_class_sensitivity(solution: dict, player_info: dict, hero_hand: str) -> str:
    rows = list(_class_actions(solution, player_info, strategy.normalize_hand_name(hero_hand)))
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
    hero_class = strategy.normalize_hand_name(hero_hand)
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
        has_suit = any(card[1] == board_suit for card in strategy._COMBO_INDEX[idx])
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
    return {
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


def size_choice_story(solution: dict, player_info: dict, hero_hand: str,
                       made_category: str | None, actual: dict | None,
                       preferred: dict) -> dict | None:
    """Select a conservative, exact-class explanation for a value size error."""
    actual_code = (actual or {}).get("code") or ""
    preferred_code = preferred.get("code") or ""
    if (
        made_category not in STRONG_CATEGORIES
        or not actual_code.startswith("R")
        or not preferred_code.startswith("R")
        or actual_code == preferred_code
        or preferred.get("frequency", 0.0) < 0.70
    ):
        return None
    hero_class = strategy.normalize_hand_name(hero_hand)
    frequencies = [
        actions.get(preferred_code, 0.0)
        for _, _, actions in _class_actions(solution, player_info, hero_class)
    ]
    if len(frequencies) < 2 or min(frequencies) < 0.85:
        return None
    return {
        "hand_class": hero_class,
        "preferred_label": preferred["label"],
        "interpretation": (
            f"同一 {hero_class} hand class 的所有可達花色組合都一致偏好"
            f" {preferred['label']}；這證明的是 class-level size allocation，"
            "平均 range equity 不能解釋這個 size，也沒有足夠資料推廣到整體 range construction"
        ),
    }


def blocker_story(solution, combo_idx, made_category, street, actual, preferred):
    if street not in {"turn", "river"} or made_category not in UNPAIRED_CATEGORIES:
        return None
    if not any((action.get("code") or "").startswith("R") for action in (actual, preferred) if action):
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
        "largest_effects": effects[:3],
    }
