"""Convert GTO Wizard API JSON into natural language summaries."""

from src.hands.card_display import cards_to_emoji

_RANK_ORDER = "AKQJT98765432"
_COMBO_RANKS = "23456789TJQKA"
_COMBO_SUITS = "cdhs"
_COMBO_CARDS = [r + s for r in _COMBO_RANKS for s in _COMBO_SUITS]

# GTOW indexes the higher card first, then every lower card.
_COMBO_INDEX = [(high, low) for j, high in enumerate(_COMBO_CARDS) for low in _COMBO_CARDS[:j]]


def _get_board_cards(board: str) -> set[str]:
    """Parse board string like 'KsKhQd7h' into a set of cards."""
    return {board[k:k + 2] for k in range(0, len(board), 2)}


def normalize_hand_name(hand: str) -> str:
    """Canonicalize a poker class or two specific cards to high rank first."""
    if not hand:
        return ""
    if len(hand) == 4:
        ranks = hand[::2].upper()
        if any(rank not in _RANK_ORDER for rank in ranks):
            return hand
        suffix = "s" if hand[1].lower() == hand[3].lower() else "o"
    elif len(hand) in (2, 3):
        ranks, suffix = hand[:2].upper(), hand[2:].lower()
        if suffix not in ("", "s", "o") or any(rank not in _RANK_ORDER for rank in ranks):
            return ranks + suffix
    else:
        return hand
    if ranks[0] == ranks[1]:
        return ranks
    return "".join(sorted(ranks, key=_RANK_ORDER.index)) + suffix


def _combo_to_hand_name(c1: str, c2: str) -> str:
    return normalize_hand_name(c1 + c2)


# A class contains at most 12 combos. Index once instead of scanning all 1,326
# for every hero action, EV and comparison with the other suits.
_CLASS_INDICES: dict[str, list[int]] = {}
_CARD_INDEX = {card: i for i, card in enumerate(_COMBO_CARDS)}
_COMBO_HANDS = [_combo_to_hand_name(*cards) for cards in _COMBO_INDEX]
for _idx, _name in enumerate(_COMBO_HANDS):
    _CLASS_INDICES.setdefault(_name, []).append(_idx)


def combo_index_for_hand(hero_hand_raw: str) -> int | None:
    if not hero_hand_raw or len(hero_hand_raw) != 4:
        return None
    a = _CARD_INDEX.get(hero_hand_raw[:2])
    b = _CARD_INDEX.get(hero_hand_raw[2:])
    if a is None or b is None or a == b:
        return None
    i, j = sorted((a, b))
    return j * (j - 1) // 2 + i


def _player_info(solution, position):
    for player in solution.get("players_info", []):
        if player.get("player", {}).get("position") == position:
            return player
    return {}


def _class_weights(solution, hand_name, player, exact_idx=None):
    """Keep rare exact combos for display, but exclude them from class averages."""
    ranges = player.get("range", [])
    if len(ranges) != 1326:
        return
    board = _get_board_cards(solution["game"]["board"])
    for idx in _CLASS_INDICES.get(hand_name, ()):
        c1, c2 = _COMBO_INDEX[idx]
        if c1 not in board and c2 not in board and ranges[idx] >= (1e-12 if idx == exact_idx else .005):
            yield idx, ranges[idx]


def _visible_strategy(actions, idx):
    return {a["action"]["code"]: a["strategy"][idx] for a in actions if a["strategy"][idx] > .005}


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
    from src.hands.hh_deviation_check import _get_action_evs_preflop, _get_action_evs_postflop
    get_evs = _get_action_evs_preflop if len(player_info.get("range") or []) == 169 else _get_action_evs_postflop
    action_evs = get_evs(spot_solution, hand_name, position)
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


def _combo_idx_in_player_range(
    spot_solution: dict,
    hero_position: str,
    combo_idx: int | None,
    min_range: float = 1e-12,
) -> bool:
    """Return True if an exact postflop combo is present at this node.

    Solver strategy/EV arrays often contain arbitrary-looking defaults for
    combos that have already taken a different earlier action and therefore
    have zero range at the current node.  Those off-node combo rows must not
    drive user-facing advice.

    Use a near-zero threshold instead of the display/action cutoff (0.5%):
    rare but non-zero combos still have meaningful exact-combo strategy rows
    and should be shown for later decision points.
    """
    ranges = _player_info(spot_solution, hero_position).get("range", [])
    return (len(ranges) == 1326 and combo_idx is not None
            and 0 <= combo_idx < 1326 and ranges[combo_idx] >= min_range)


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


def _get_action_strategy_frequencies(
    spot_solution: dict,
    hero_hand: str,
    hero_pos: str,
    is_preflop: bool,
    combo_idx: int | None = None,
) -> dict[str, float] | None:
    """Return solver strategy frequencies for hero's hand/combo at a node.

    Per-action EV arrays can be noisy or use terminal-action accounting that
    is not directly comparable for every action.  Strategy frequencies are the
    guardrail for whether a taken action is actually solver-approved.
    """
    if not spot_solution or "action_solutions" not in spot_solution:
        return None

    player = _player_info(spot_solution, hero_pos)
    hand_name = normalize_hand_name(hero_hand)
    idx = None
    if is_preflop and len(player.get("range", [])) == 169:
        from src.hands.hh_deviation_check import HAND_TO_169
        idx = HAND_TO_169.get(hand_name)
        if idx is not None and player["range"][idx] <= 0:
            idx = None
    elif not is_preflop and _combo_idx_in_player_range(spot_solution, hero_pos, combo_idx):
        idx = combo_idx

    if idx is not None:
        return {
            row.get("action", {}).get("code"): float(row["strategy"][idx])
            for row in spot_solution["action_solutions"]
            if idx < len(row.get("strategy") or [])
        } or None
    data = player.get("simple_hand_counters", {}).get(hand_name) or {}
    return {code: float(freq) for code, freq in data.get("actions_total_frequencies", {}).items()} or None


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


# --- EV-impact severity (preflop absolute bb, postflop pot-relative) --------
# Deviating from the GTO top action is only a real "mistake" if it costs
# meaningful EV. How much counts as negligible differs by street: preflop we
# judge in absolute bb (small pots, fixed sizing); postflop we normalise against
# the pot, because a 0.5bb loss is noise in an 80bb pot but huge in a 4bb pot.
# Below the negligible line the action is a frequency/mix preference, not an
# error — the coach must not call it a blunder.
EV_NEGLIGIBLE_PREFLOP_BB = 0.05
EV_NEGLIGIBLE_POSTFLOP_POT_FRAC = 0.005  # 0.5% of the pot


def classify_ev_impact(ev_loss: float, is_preflop: bool,
                       pot_bb: float | None = None) -> dict:
    """Classify how much an EV loss actually matters.

    Returns {"negligible": bool, "pot_frac": float|None}. Preflop uses the
    absolute bb threshold; postflop normalises against the node pot, falling
    back to the bb threshold when the pot is unknown.
    """
    if ev_loss < 0:
        ev_loss = 0.0
    if is_preflop:
        return {"negligible": ev_loss <= EV_NEGLIGIBLE_PREFLOP_BB,
                "pot_frac": None}
    if pot_bb and pot_bb > 0:
        pot_frac = ev_loss / pot_bb
        return {"negligible": pot_frac <= EV_NEGLIGIBLE_POSTFLOP_POT_FRAC,
                "pot_frac": pot_frac}
    return {"negligible": ev_loss <= EV_NEGLIGIBLE_PREFLOP_BB, "pot_frac": None}


def ev_loss_detail(spot_solution: dict, taken_code: str, hero_hand: str,
                   hero_pos: str, is_preflop: bool,
                   combo_idx: int | None = None) -> dict | None:
    """Structured EV-loss of hero's action vs the solver's best action.

    Returns None when there is no meaningful loss or data is unavailable
    (mirrors format_ev_comparison's gating, including the max-frequency-fold
    case). Otherwise returns
    {ev_loss, hero_ev, best_ev, best_code, pot_bb, pot_frac, negligible,
    taken_freq, taken_in_mix}.
    """
    if not spot_solution or "action_solutions" not in spot_solution:
        return None

    if is_preflop:
        from src.hands.hh_deviation_check import _get_action_evs_preflop
        action_evs = _get_action_evs_preflop(spot_solution, hero_hand, hero_pos)
    else:
        from src.hands.hh_deviation_check import _get_action_evs_postflop
        if combo_idx is not None and not _combo_idx_in_player_range(
            spot_solution, hero_pos, combo_idx
        ):
            return None
        action_evs = _get_action_evs_postflop(
            spot_solution, hero_hand, hero_pos, combo_idx=combo_idx)

    if not action_evs:
        return None

    # A high-frequency fold is not a loss even when its EV looks lower — the
    # solver mixes folds that are ~indifferent. Mirror format_ev_comparison.
    strategy_freqs = _get_action_strategy_frequencies(
        spot_solution, hero_hand, hero_pos, is_preflop, combo_idx
    )
    taken_freq = strategy_freqs.get(taken_code) if strategy_freqs else None
    max_freq = max(strategy_freqs.values()) if strategy_freqs else None
    from src.hands.hh_deviation_check import IN_MIX_FREQ_FLOOR
    if (
        taken_code == "F"
        and taken_freq is not None
        and max_freq is not None
        and taken_freq >= 0.05
        and taken_freq >= max_freq - 0.005
    ):
        return None

    hero_ev = action_evs.get(taken_code)
    if hero_ev is None:
        return None

    if taken_freq is not None and taken_freq >= IN_MIX_FREQ_FLOOR:
        best_code, best_ev = taken_code, hero_ev
        if not is_preflop and strategy_freqs:
            # Rare mixed sizes can still have a real EV cost. Use the lower EV
            # of the two most frequent actions as a conservative floor, only
            # when those two agree closely enough to be comparable. This also
            # keeps 0%-frequency all-ins with incompatible terminal EVs out of
            # the reference (H3964: 16.22bb all-in vs 3.32bb check).
            common = sorted(
                (code for code, freq in strategy_freqs.items()
                 if freq >= IN_MIX_FREQ_FLOOR and code in action_evs),
                key=lambda code: strategy_freqs[code], reverse=True,
            )[:2]
            if len(common) == 2 and taken_code not in common:
                raw_pot = (spot_solution.get("game") or {}).get("pot")
                try:
                    reference_pot = float(raw_pot)
                except (TypeError, ValueError):
                    reference_pot = 0.0
                first_ev, second_ev = (action_evs[code] for code in common)
                if (reference_pot > 0 and
                        abs(first_ev - second_ev) <= 0.05 * reference_pot):
                    floor_code = min(common, key=lambda code: action_evs[code])
                    if action_evs[floor_code] > hero_ev:
                        best_code, best_ev = floor_code, action_evs[floor_code]
    elif strategy_freqs:
        from src.hands.hh_deviation_check import _best_in_mix
        best_code, best_ev = _best_in_mix(strategy_freqs, action_evs)
    else:
        best_code = max(action_evs, key=action_evs.get)
        best_ev = action_evs[best_code]
    if best_code is None or best_ev is None:
        return None
    ev_loss = best_ev - hero_ev
    if ev_loss < 0:
        ev_loss = 0.0

    pot_bb = None
    if not is_preflop:
        raw_pot = (spot_solution.get("game") or {}).get("pot")
        try:
            pot_bb = float(raw_pot) if raw_pot is not None else None
        except (TypeError, ValueError):
            pot_bb = None

    impact = classify_ev_impact(ev_loss, is_preflop, pot_bb)
    return {
        "ev_loss": ev_loss,
        "hero_ev": hero_ev,
        "best_ev": best_ev,
        "best_code": best_code,
        "taken_freq": taken_freq,
        "taken_in_mix": bool(
            taken_freq is not None and taken_freq >= IN_MIX_FREQ_FLOOR
        ),
        "pot_bb": pot_bb,
        "pot_frac": impact["pot_frac"],
        "negligible": impact["negligible"],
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
