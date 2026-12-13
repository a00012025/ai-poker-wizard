"""Convert GTO Wizard API JSON into natural language summaries."""

from src.hands.card_display import cards_to_emoji

from src.solver.strategy import (
    _RANK_ORDER, _COMBO_INDEX, _COMBO_HANDS, _get_board_cards, _class_weights,
    _visible_strategy, _player_info, normalize_hand_name, combo_index_for_hand,
    _combo_idx_in_player_range, _get_action_strategy_frequencies, action_values,
    IN_MIX_FREQ_FLOOR, _best_in_mix,
)


def _get_combo_strategies(solution, hand_name, player, exact_idx):
    actions = solution.get("action_solutions")
    if not actions or "strategy" not in actions[0]:
        return {}
    evs = player.get("hand_evs", [])
    return {
        idx: {"combo": "".join(_COMBO_INDEX[idx]), "range": weight,
              "ev": evs[idx] if idx < len(evs) else 0, "actions": _visible_strategy(actions, idx)}
        for idx, weight in _class_weights(solution, hand_name, player, exact_idx)
    }


def _has_significant_suit_diff(combos):
    """Require different dominant actions and a spread above 35 percentage points."""
    strategies = [combo["actions"] for combo in combos]
    if len({max(s, key=s.get) for s in strategies if s}) < 2:
        return False
    for code in set().union(*strategies):
        freqs = [s.get(code, 0) for s in strategies]
        if max(freqs) - min(freqs) > .35:
            return True
    return False


def _combo_strategy(combo, solution):
    return ", ".join(
        f"{_action_label(code, solution)} {freq*100:.0f}%"
        for code, freq in combo["actions"].items()
    )


def _format_combo_breakdown(combos, solution):
    """GTOW lists actions in increasing order of aggression."""
    order = [row["action"]["code"] for row in solution["action_solutions"]]

    def score(combo):
        return sum(combo["actions"].get(code, 0) * i for i, code in enumerate(order))

    return [
        f"    {cards_to_emoji(c['combo'])}: {_combo_strategy(c, solution)}（EV {c['ev']:.1f}bb）"
        for c in sorted(combos, key=score, reverse=True)
    ]


def format_action_summary(spot_solution: dict) -> str:
    """Format overall action frequencies for the active position."""
    game = spot_solution["game"]
    position = game["active_position"]
    board = cards_to_emoji(game["board"])
    street = game["current_street"]["type"].capitalize()
    pot = game["pot"]
    bet_name = game["bet_display_name"]

    lines = [f"【{position} 在 {street} {board}】底池 {pot}bb"]

    for sol in spot_solution["action_solutions"]:
        act = sol["action"]
        code = act["code"]
        freq = sol["total_frequency"]
        combos = sol["total_combos"]

        if freq < 0.001:
            continue

        if code == "X":
            label = "Check"
        elif code == "F":
            label = "Fold"
        elif code == "C":
            label = _action_label(code, spot_solution)
        elif code.startswith("R"):
            if act.get("allin"):
                label = f"All-in {act['betsize']}"
            else:
                pct = float(act.get("betsize_by_pot", 0)) * 100
                label = f"{bet_name} {act['betsize']}（{pct:.0f}% pot）"
        else:
            label = code

        lines.append(f"  {label}: {freq*100:.1f}%（{combos:.0f} combos）")

    return "\n".join(lines)


def format_hand_detail(spot_solution: dict, hand_name: str, position: str) -> str:
    """Format detailed strategy for a specific hand at a specific position."""
    original_hand = hand_name
    hand_name = normalize_hand_name(hand_name)
    player_info = _player_info(spot_solution, position)
    if not player_info:
        return f"找不到 {position} 的資料"

    shc = player_info.get("simple_hand_counters", {})
    hand_data = shc.get(hand_name)

    if not hand_data:
        return f"{position} range 中沒有 {hand_name}"

    # Check if user queried a specific combo (e.g. "Ah8h" not "A8s")
    is_specific_combo = len(original_hand) == 4 and original_hand[1] in "cdhs" and original_hand[3] in "cdhs"
    preflop_class_lookup = is_specific_combo and len(player_info.get("range") or []) == 169

    exact_idx = combo_index_for_hand(original_hand[0].upper() + original_hand[1] +
                                     original_hand[2].upper() + original_hand[3]) if is_specific_combo else None
    combo_strats = _get_combo_strategies(spot_solution, hand_name, player_info, exact_idx)

    if is_specific_combo and not preflop_class_lookup:
        target_cs = combo_strats.pop(exact_idx, None)
        if target_cs:
            lines = [f"【{position} {cards_to_emoji(target_cs['combo'])}（{hand_name}）】"]
            strategy = _combo_strategy(target_cs, spot_solution)
            lines.append(f"  策略: {strategy}（EV {target_cs['ev']:.2f}bb）")
            # Show all other combos for comparison (only those with displayable range)
            other = list(combo_strats.values())
            if other:
                lines.append(f"  {hand_name} 其他花色:")
                lines.extend(_format_combo_breakdown(other, spot_solution))
            return "\n".join(lines)

        # Do not silently fall through from an unavailable exact combo to the
        # 169-class average.  Showing the aggregate here is both verbose and
        # unsafe: on a suit-sensitive board it can invert the recommendation.
        # A caller that genuinely wants class context can make a separate,
        # explicitly class-level query.
        return "\n".join([
            f"【{position} {cards_to_emoji(original_hand)}（{hand_name}）】",
            "  Exact combo 在此 solver node 沒有可用的 range／strategy；"
            "不可用 hand-class 平均替代。",
        ])

    # Standard aggregated output
    combos_avail = hand_data["total_combos_available"]
    combos_in_range = hand_data["total_combos"]
    freq_in_range = hand_data["total_frequency"]
    ev = hand_data.get("hand_ev", 0)
    eq = hand_data.get("hand_eq", 0)

    lines = [
        f"【{position} {hand_name}】",
        f"  Range 頻率: {freq_in_range*100:.1f}%（{combos_in_range:.1f}/{combos_avail:.0f} combos）",
        (
            f"  EV: {ev:.2f}bb"
            if len(player_info.get("range") or []) == 169
            else f"  EV: {ev:.2f}bb | Equity: {eq*100:.1f}%"
        ),
    ]
    if preflop_class_lookup:
        lines.append(f"  {cards_to_emoji(original_hand)} 對應翻前 169 類手牌中的 {hand_name}；"
                     "此處頻率屬手牌類別，沒有花色獨立策略。")

    # Per-action breakdown (with per-action EV if available)
    actions_freq = hand_data.get("actions_total_frequencies", {})
    actions_combos = hand_data.get("actions_total_combos", {})
    action_evs = action_values(spot_solution, hand_name, position, "evs",
                               preflop=len(player_info.get("range") or []) == 169)
    if actions_freq:
        lines.append("  策略:")
        for action_code, freq in sorted(actions_freq.items(), key=lambda x: -x[1]):
            if freq < 0.001:
                continue
            combos = actions_combos.get(action_code, 0)
            action_label = _action_label(action_code, spot_solution)
            ev_str = ""
            if action_evs and action_code in action_evs:
                ev_str = f" EV {action_evs[action_code]:.2f}bb"
            lines.append(f"    {action_label}: {freq*100:.1f}%（{combos:.1f} combos）{ev_str}")

    # Combo-level breakdown: always show when specific combo queried or when suits differ significantly
    combo_strats = list(combo_strats.values())
    if _has_significant_suit_diff(combo_strats):
        lines.append("  花色差異:")
        lines.extend(_format_combo_breakdown(combo_strats, spot_solution))

    return "\n".join(lines)


# Range-compression frequency thresholds.
# Hands at or above _MERGE_FREQ are folded into the compact range notation
# (22+, AXs, K3o+, ...) instead of being broken out with an inline "(NN%)".
# Hands that merge but sit below _PURE_FREQ (i.e. high but not ~100%) get a
# trailing "~" approximate marker on their token so users know the simplified
# group still contains some high-frequency mixed hands.
_PURE_FREQ = 0.995
_MERGE_FREQ = 0.90


def _compress_range(
    hands: list[tuple[str, float, float]],
    merge_threshold: float = _MERGE_FREQ,
) -> str:
    """Merge only contiguous ranks. A tilde marks high but imperfect frequencies."""
    groups = {}
    for hand, freq, _ in hands:
        high = _RANK_ORDER.index(hand[0])
        if len(hand) == 2:
            key, rank = (0, -1), high
        elif hand.endswith(("s", "o")):
            key = (1 if hand.endswith("s") else 2, high)
            rank = _RANK_ORDER.index(hand[1])
        else:
            continue
        groups.setdefault(key, {})[rank] = freq

    parts = []
    for (kind, high), frequencies in sorted(groups.items()):
        def label(rank):
            if not kind:
                return _RANK_ORDER[rank] * 2
            return _RANK_ORDER[high] + _RANK_ORDER[rank] + ("s" if kind == 1 else "o")

        ranks = sorted(frequencies)
        pure = [r for r in ranks if frequencies[r] >= merge_threshold]
        mark = "~" if any(frequencies[r] < _PURE_FREQ for r in pure) else ""
        if kind and pure and pure == list(range(high + 1, 13)):
            parts.append(_RANK_ORDER[high] + "X" + ("s" if kind == 1 else "o") + mark)
        elif len(pure) > 1 and pure[-1] - pure[0] + 1 == len(pure):
            end = "+" if pure[0] == high + 1 else "-" + label(pure[0])
            parts.append(label(pure[-1]) + end + mark)
        else:
            for rank in pure:
                parts.append(label(rank) + ("~" if frequencies[rank] < _PURE_FREQ else ""))
        for rank in ranks:
            if frequencies[rank] < merge_threshold:
                parts.append(f"{label(rank)}({frequencies[rank]*100:.0f}%)")
    return ", ".join(parts)


_HAND_CATEGORY_LABELS = {
    "straight_flush": "同花順", "quads": "四條", "fullhouse": "葫蘆",
    "flush": "同花", "straight": "順子", "set": "暗三條", "trips": "三條",
    "two_pair": "兩對", "overpair": "超對", "top_pair": "頂對",
    "second_pair": "中對", "underpair": "口袋對 < 牌面", "third_pair": "第三對",
    "low_pair": "底對", "ace_high": "Ace high", "king_high": "King high",
    "no_made_hand": "無成手牌",
}
_DRAW_CATEGORY_LABELS = {
    "combo_draw": "組合聽牌", "nut_flush_draw": "堅果花聽牌",
    "flush_draw": "花聽牌", "oesd": "兩頭順聽牌", "gutshot": "卡順聽牌",
}


def _categorize_ranges(solution, player, codes):
    """Share the same board and reach filter across all non-fold actions."""
    from collections import defaultdict

    made = solution.get("hand_categories_range")
    draws = solution.get("draw_categories_range")
    if not codes or not made or len(made) != 1326 or "range" not in player:
        return {}

    board = _get_board_cards(solution["game"]["board"])
    ranges = player["range"]
    counters = player.get("simple_hand_counters", {})
    reachable = [
        (i, ranges[i], _COMBO_HANDS[i]) for i, (a, b) in enumerate(_COMBO_INDEX)
        if a not in board and b not in board and ranges[i] >= .005
    ]
    result = {}
    for action in solution["action_solutions"]:
        code = action["action"]["code"]
        if code not in codes or "strategy" not in action:
            continue
        strategy = action["strategy"]
        hands = {c["index"]: c["name"] for c in action.get("hand_categories", [])}
        draw_names = {c["index"]: c["name"] for c in action.get("draw_categories", [])} if draws else {}
        combos = defaultdict(lambda: defaultdict(float))
        draw_totals = defaultdict(float)
        for idx, reach, name in reachable:
            freq = strategy[idx]
            if freq < .005:
                continue
            count = reach * freq
            combos[hands.get(made[idx], "no_made_hand")][name] += count
            if draws and idx < len(draws):
                draw = draw_names.get(draws[idx])
                if draw and draw not in ("no_draw", "onecard_bdfd", "twocards_bdfd"):
                    draw_totals[draw] += count

        # Mixed frequencies are class-level counters, not sums over combos.
        categories = {}
        for category, counts in combos.items():
            rows = [
                (hand, counters.get(hand, {}).get("actions_total_frequencies", {}).get(code, 1.0), count)
                for hand, count in counts.items()
            ]
            rows.sort(key=lambda row: -row[2])
            categories[category] = rows
        result[code] = categories, dict(draw_totals)
    return result


def format_range_by_action(spot_solution: dict, position: str) -> str:
    """Format range grouped by action for a position.

    Shows which hands take each action, categorized by hand type (top pair,
    draws, etc.) using the solver's pre-computed hand classifications.
    Used for questions like "BB raise range 有哪些？"
    """
    player_info = _player_info(spot_solution, position)
    if not player_info:
        return f"找不到 {position} 的資料"

    shc = player_info.get("simple_hand_counters", {})
    if not shc:
        return f"{position} 沒有 range 資料"

    game = spot_solution["game"]
    street = game["current_street"]["type"].capitalize()
    board = cards_to_emoji(game["board"])

    # Group hands by action (for total counts and fallback)
    action_groups: dict[str, list] = {}
    for hand_name, data in shc.items():
        actions_freq = data.get("actions_total_frequencies", {})
        actions_combos = data.get("actions_total_combos", {})
        if not actions_freq:
            continue
        for action_code, freq in actions_freq.items():
            if freq < 0.001:
                continue
            combos = actions_combos.get(action_code, 0)
            if combos < 0.01:
                continue
            if action_code not in action_groups:
                action_groups[action_code] = []
            action_groups[action_code].append((hand_name, freq, combos))

    if not action_groups:
        return f"{position} 沒有動作分佈資料"

    for code in action_groups:
        action_groups[code].sort(key=lambda x: -x[2])

    def sort_key(code):
        if code == "F":
            return (1, 0)
        return (0, -sum(x[2] for x in action_groups[code]))

    lines = [f"【{position} 在 {street} {board} 的策略分佈】"]

    categorized = _categorize_ranges(spot_solution, player_info, action_groups.keys() - {"F"})

    for code in sorted(action_groups.keys(), key=sort_key):
        group = action_groups[code]
        total = sum(x[2] for x in group)
        label = _action_label(code, spot_solution)

        lines.append(f"\n{label}（{total:.0f} combos）:")
        cat_hands, draw_summary = categorized.get(code, ({}, {}))
        if not cat_hands:
            lines.append(f"  {_compress_range(group)}")
            continue

        for cat_name in _HAND_CATEGORY_LABELS:
            if cat_name not in cat_hands:
                continue
            hands = cat_hands[cat_name]
            cat_total = sum(h[2] for h in hands)
            if cat_total < 0.5:
                continue
            pct = cat_total / total * 100 if total else 0
            cat_label = _HAND_CATEGORY_LABELS.get(cat_name, cat_name)
            compressed = _compress_range(hands)
            lines.append(f"  {cat_label} ({cat_total:.0f} combos, {pct:.0f}%): {compressed}")

        # Draw summary (one line)
        draw_parts = []
        for dn in _DRAW_CATEGORY_LABELS:
            if dn in draw_summary and draw_summary[dn] > 0.5:
                dl = _DRAW_CATEGORY_LABELS[dn]
                draw_parts.append(f"{dl} {draw_summary[dn]:.0f}")
        if draw_parts:
            lines.append(f"  (聽牌: {', '.join(draw_parts)} combos)")

    if any("~" in line for line in lines):
        lines.append("\n(~ = 該組已併入 >90% 高頻手牌，非 100% 純頻)")

    return "\n".join(lines)


def format_full_spot(spot_solution: dict, hero_hand: str = None, hero_position: str = None) -> str:
    """Format complete spot analysis including action summary and hero hand detail."""
    parts = [format_action_summary(spot_solution)]

    if hero_hand and hero_position:
        parts.append("")
        parts.append(format_hand_detail(spot_solution, hero_hand, hero_position))

    return "\n".join(parts)


def _compact_frequencies(solution, hero_hand, hero_position, combo_idx):
    """None denotes an unreachable hand, {} requests whole-range frequencies."""
    actions = solution.get("action_solutions", [])
    if combo_idx is not None and actions and "strategy" in actions[0]:
        if not _combo_idx_in_player_range(solution, hero_position, combo_idx):
            return None
        frequencies = _visible_strategy(actions, combo_idx)
        if frequencies:
            return frequencies
    player = _player_info(solution, hero_position)
    if not player:
        return None
    data = player.get("simple_hand_counters", {}).get(normalize_hand_name(hero_hand), {})
    return data.get("actions_total_frequencies", {})


def format_spot_compact(spot_solution: dict, hero_hand: str, hero_position: str,
                        min_freq: float = 0.05, combo_idx: int | None = None) -> str:
    """Format compact GTO line: one line with actions ≥ min_freq.

    For postflop, pass combo_idx to get combo-specific frequencies instead of
    aggregate hand frequencies (e.g., Ks9s vs K9s average which includes Kc9c).

    Output example:
        GTO: Raise 68% / Call 32%
        GTO: Bet 20% pot 97%
    """
    frequencies = _compact_frequencies(spot_solution, hero_hand, hero_position, combo_idx)
    if frequencies is None:
        return ""
    rows = frequencies.items() if frequencies else (
        (a["action"]["code"], a["total_frequency"]) for a in spot_solution.get("action_solutions", [])
    )
    parts = [f"{_action_label(code, spot_solution)} {freq*100:.0f}%"
             for code, freq in sorted(rows, key=lambda item: -item[1]) if freq >= min_freq]
    return "GTO: " + " / ".join(parts) if parts else ""


def format_ev_comparison(spot_solution: dict, taken_code: str, hero_hand: str,
                         hero_pos: str, is_preflop: bool, combo_idx: int | None = None) -> str | None:
    """Format EV comparison between hero's action and the best action.

    Returns e.g.: "⚠ EV 損失 3.71bb（All-in 7.04bb vs Raise 10.75bb）" or None if no loss or data unavailable.
    """
    detail = ev_loss_detail(
        spot_solution, taken_code, hero_hand, hero_pos, is_preflop, combo_idx
    )
    if not detail or detail["ev_loss"] < 0.005:
        return None  # No significant loss

    hero_label = _action_label(taken_code, spot_solution)
    best_label = _action_label(detail["best_code"], spot_solution)
    return (f"⚠ EV 損失 {detail['ev_loss']:.2f}bb"
            f"（{hero_label} {detail['hero_ev']:.2f}bb vs "
            f"{best_label} {detail['best_ev']:.2f}bb）")


EV_NEGLIGIBLE_PREFLOP_BB = 0.05
EV_NEGLIGIBLE_POSTFLOP_POT_FRAC = 0.005


def classify_ev_impact(ev_loss: float, is_preflop: bool,
                       pot_bb: float | None = None) -> dict:
    """Use absolute bb preflop or with unknown pot, otherwise a fraction of the pot."""
    ev_loss = max(0., ev_loss)
    if not is_preflop and pot_bb and pot_bb > 0:
        fraction = ev_loss / pot_bb
        return {"negligible": fraction <= EV_NEGLIGIBLE_POSTFLOP_POT_FRAC, "pot_frac": fraction}
    return {"negligible": ev_loss <= EV_NEGLIGIBLE_PREFLOP_BB, "pot_frac": None}


def _mixed_reference(taken, frequencies, evs, pot):
    """H3964: penalize a rare mixed size only if two common actions agree on a higher floor."""
    if pot and pot > 0:
        supported = [code for code, freq in frequencies.items()
                     if freq >= IN_MIX_FREQ_FLOOR and code in evs]
        common = sorted(supported, key=frequencies.get, reverse=True)[:2]
        if len(common) == 2 and taken not in common:
            low, high = sorted(common, key=evs.get)
            if evs[high] - evs[low] <= .05 * pot and evs[low] > evs[taken]:
                return low
    return taken


def ev_loss_detail(spot_solution: dict, taken_code: str, hero_hand: str,
                   hero_pos: str, is_preflop: bool,
                   combo_idx: int | None = None) -> dict | None:
    """Compare the played action with supported actions, excluding dominant folds."""
    evs = action_values(spot_solution, hero_hand, hero_pos, "evs",
                        preflop=is_preflop, combo_idx=combo_idx)
    if not evs or evs.get(taken_code) is None:
        return None

    freqs = _get_action_strategy_frequencies(
        spot_solution, hero_hand, hero_pos, is_preflop, combo_idx,
    ) or {}
    taken_freq = freqs.get(taken_code)
    if (taken_code == "F" and taken_freq is not None and taken_freq >= .05
            and taken_freq >= max(freqs.values()) - .005):
        return None

    try:
        pot = None if is_preflop else float((spot_solution.get("game") or {}).get("pot"))
    except (TypeError, ValueError):
        pot = None

    in_mix = taken_freq is not None and taken_freq >= IN_MIX_FREQ_FLOOR
    if in_mix:
        best_code = _mixed_reference(taken_code, freqs, evs, pot)
    elif freqs:
        best_code, _ = _best_in_mix(freqs, evs)
    else:
        best_code = max(evs, key=evs.get)
    if best_code is None or evs[best_code] is None:
        return None
    loss = max(0., evs[best_code] - evs[taken_code])
    return {
        "ev_loss": loss,
        "hero_ev": evs[taken_code],
        "best_ev": evs[best_code],
        "best_code": best_code,
        "taken_freq": taken_freq,
        "taken_in_mix": in_mix,
        "pot_bb": pot,
        **classify_ev_impact(loss, is_preflop, pot),
    }


def format_ev_magnitude(detail: dict) -> str:
    """EV magnitude for display: '0.02bb' preflop, '0.30bb（0.4% pot）' postflop."""
    s = f"{detail['ev_loss']:.2f}bb"
    if detail.get("pot_frac") is not None:
        s += f"（{detail['pot_frac'] * 100:.1f}% pot）"
    return s


def _action_label(code: str, spot_solution: dict, *, compact_street=None) -> str:
    """An unopened blind-price call means limp. Facing a bet changes bet to raise."""
    compact = compact_street is not None
    street = str(spot_solution.get("game", {}).get("current_street", {}).get("type", "")).lower()
    actions = [row["action"] for row in spot_solution.get("action_solutions", [])]
    act = next((a for a in actions if a["code"] == code), {})
    label = {"X": "Check", "F": "Fold", "C": "Call", "RAI": "All-in"}.get(code)
    if code == "C" and street == "preflop":
        try:
            if float(act.get("betsize", 0)) <= 1.0001:
                label = "Limp"
        except (TypeError, ValueError):
            pass
    if label:
        return label.lower() if compact else label
    if not act:
        return code
    if act.get("allin"):
        return "all-in" if compact else f"All-in {act['betsize']}"
    facing = any(a["code"] in ("F", "C") for a in actions)
    raise_bet = (compact_street if compact else street) == "preflop" or facing
    verb = "RAISE" if raise_bet else "Bet"
    pct = float(act.get("betsize_by_pot", 0)) * 100
    if compact:
        return f"{verb.lower()} {pct:.0f}% pot" if pct > 0 else verb.lower()
    return f"{verb} {act['betsize']}（{pct:.0f}% pot）"
