"""GTOW hand classes, exact combo reach and per-action solver values."""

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


HANDS_169 = sorted(_CLASS_INDICES)
HAND_TO_169 = {h: i for i, h in enumerate(HANDS_169)}


def _combo_idx_in_player_range(
    spot_solution: dict,
    hero_position: str,
    combo_idx: int | None,
    min_range: float = 1e-12,
) -> bool:
    """Ignore unreachable combos, retaining rare rows below the 0.5% display threshold."""
    ranges = _player_info(spot_solution, hero_position).get("range", [])
    return (len(ranges) == 1326 and combo_idx is not None
            and 0 <= combo_idx < 1326 and ranges[combo_idx] >= min_range)


def _get_hand_ev(solution: dict, hero_hand: str, hero_pos: str, is_preflop: bool,
                 combo_idx: int | None = None) -> float | None:
    player = _player_info(solution, hero_pos)
    if is_preflop or combo_idx is None:
        data = player.get("simple_hand_counters", {}).get(hero_hand)
        if data and "hand_ev" in data:
            return data["hand_ev"]

    values = player.get("hand_evs", [])
    if is_preflop:
        idx = HAND_TO_169.get(hero_hand)
        return values[idx] if idx is not None and len(values) == 169 else None
    if len(values) != 1326 or len(player.get("range", [])) != 1326:
        return None
    if combo_idx is not None:
        if 0 <= combo_idx < 1326 and player["range"][combo_idx] >= .005:
            return values[combo_idx]
        return None
    weights = list(_class_weights(solution, hero_hand, player))
    total = sum(weight for _, weight in weights)
    return sum(values[i] * weight for i, weight in weights) / total if total > .005 else None


def action_values(solution, hand, position, field, *, preflop=False, combo_idx=None):
    """Look up a solver row or weight a postflop class by unblocked reach."""
    actions = (solution or {}).get("action_solutions")
    if not actions:
        return None
    player = _player_info(solution, position)
    ranges = player.get("range", [])
    size = 169 if preflop else 1326
    if len(ranges) != size or any(len(row.get(field) or []) != size for row in actions):
        return None
    idx = HAND_TO_169.get(hand) if preflop else combo_idx
    if preflop or idx is not None:
        # Exact EV is meaningful even for rare branches. Display frequencies
        # retain the 0.5% reach threshold used in HH reports.
        minimum = 1e-12 if not preflop and field == "evs" else .005
        if idx is None or not 0 <= idx < size or ranges[idx] < minimum:
            return None
        if field == "strategy":
            return _visible_strategy(actions, idx) or None
        return {row["action"]["code"]: row[field][idx] for row in actions}

    weights = list(_class_weights(solution, hand, player))
    if not weights:
        return None
    total = sum(weight for _, weight in weights)
    return {
        row["action"]["code"]: sum(row[field][i] * weight for i, weight in weights) / total
        for row in actions
    }


IN_MIX_FREQ_FLOOR = 0.01


def _best_in_mix(freqs: dict, action_evs: dict,
                 floor: float = IN_MIX_FREQ_FLOOR):
    """Highest-EV action among those the solver actually plays (freq >= floor).

    Per-combo action EVs are noisy for sizes the solver plays ~never; measuring
    EV loss against a 0%-frequency "higher EV" size fabricates a mistake for an
    action that is genuinely in the GTO mix (H2 turn: hero's 15% bet was flagged
    a ❌ 大失誤 against a 0%-frequency size). Restrict the EV-loss basis to
    in-mix actions so it stays noise-free.

    Falls back to any action present in both dicts if nothing clears the floor.
    Returns (code, ev), or (None, None) when no EVs are available.
    """
    in_mix = [c for c, f in freqs.items() if f >= floor and c in action_evs]
    if not in_mix:
        in_mix = [c for c in freqs if c in action_evs]
    if not in_mix:
        return None, None
    best = max(in_mix, key=lambda c: action_evs[c])
    return best, action_evs[best]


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
