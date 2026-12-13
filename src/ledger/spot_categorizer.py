"""Legacy deviation categories and shared preflop pot classification.

Ledger reporting uses the more detailed action lines in spot_taxonomy.
"""

from __future__ import annotations

from collections import Counter

from src.hands.position_constants import POSITION_ORDERS
from src.hands.preflop import seat_actions
from src.ledger.spot_positions import ip_oop


# ── Board Texture Classification ──

_RANK_VALUES = {rank: value for value, rank in enumerate("23456789TJQKA", 2)}


def classify_board_texture(board: str | None) -> str | None:
    """Classify board texture into: paired, monotone, wet, dry.

    Priority: paired > monotone > wet > dry.
    Returns None for empty/None boards (preflop).

    Board format: "Js6h5s" (rank+suit pairs).
    """
    if not board:
        return None

    cards = [(_RANK_VALUES[r], s) for r, s in zip(board[::2], board[1::2])
             if r in _RANK_VALUES]
    if len(cards) < 3:
        return None
    ranks = sorted(r for r, _ in cards)
    if len(set(ranks)) < len(ranks):
        return "paired"
    suited = max(Counter(s for _, s in cards).values())
    if suited >= 3:
        return "monotone"
    # GTOW connected or OESD possible among the three lowest ranks.
    low, mid, high = ranks[:3]
    if suited == 2 or mid - low == 1 or high - mid == 1:
        return "wet"
    return "dry"


# ── Preflop Action Parsing ──

def is_raise(token: str) -> bool:
    return token.startswith(("R", "AI"))


def _hero_faced_squeeze(tokens, hero_pos: str) -> bool:
    """A caller between hero's raise and the next opponent raise."""
    for pos, token in tokens:
        if pos == hero_pos and is_raise(token):
            break
    saw_caller = False
    for pos, token in tokens:
        if pos == hero_pos:
            break
        if is_raise(token):
            return saw_caller
        if token == "C":
            saw_caller = True
    return False


def compute_preflop_line_key(preflop_actions: str, hero_pos: str,
                             num_players: int = 8,
                             action_index: int | None = 0) -> str:
    """Opponents' actions before hero's indexed decision, or all for postflop (None).

    Hero raises count toward the raise level but never appear in the key.
    Folds matter only after a re-raise.
    """
    tokens_out = []
    raises = 0
    hero_count = 0
    for pos, raw in seat_actions(preflop_actions.split("-"), num_players):
        if pos == hero_pos:
            if action_index is not None and hero_count >= action_index:
                break
            hero_count += 1
        if is_raise(raw):
            raises += 1
            code = "AI" if raw.startswith("AI") else "R" * raises
        elif raw in ("C", "X"):
            code = "C"
        elif raw == "F" and raises >= 2:
            code = "F"
        else:
            continue
        if pos != hero_pos:
            tokens_out.append(f"{pos}-{code}")
    return "-".join(tokens_out)


def compute_pot_type_from_preflop(preflop_actions: str,
                                  num_players: int = 8) -> str:
    """A call before the open implies limp/iso, after the open a potential squeeze."""
    raises = 0
    calls_at = set()
    for _, token in seat_actions((preflop_actions or "").split("-"), num_players):
        if is_raise(token):
            raises += 1
            if raises >= 3:
                return "4bet"
        elif token in ("C", "X"):
            calls_at.add(raises)
    if raises == 2:
        return "squeezed" if 1 in calls_at else "3bet"
    if raises == 1:
        return "iso" if 0 in calls_at else "SRP"
    return "limp" if 0 in calls_at else "unopened"


def categorize_preflop(preflop_actions: str, hero_pos: str,
                       num_players: int = 8, action_index: int = 0) -> str:
    """Legacy deviation buckets distinguish a raise from a missed opportunity."""
    parts = preflop_actions.split("-")
    if action_index > 0:
        if sum(map(is_raise, parts)) >= 4:
            return "facing_4bet"
        if _hero_faced_squeeze(seat_actions(parts, num_players), hero_pos):
            return "vs_squeeze"
        return "facing_3bet"

    order = POSITION_ORDERS.get(num_players, POSITION_ORDERS[8])
    if hero_pos not in order:
        return "open_raise"
    idx = order.index(hero_pos)
    before = parts[:idx]
    raises = [i for i, token in enumerate(before) if is_raise(token)]
    if not raises:
        return "limp_pot" if "C" in before else "open_raise"
    if len(raises) >= 2:
        return "facing_3bet" if len(raises) == 2 else "facing_4bet"
    raised = idx < len(parts) and is_raise(parts[idx])
    if "C" in before[raises[0] + 1:]:
        return "squeeze" if raised else "possible_squeeze"
    return "hero_3bet" if raised else "facing_open"


def _identify_preflop_aggressor(preflop_actions: str, num_players: int = 8) -> str | None:
    last = None
    for pos, token in seat_actions(preflop_actions.split("-"), num_players):
        if is_raise(token):
            last = pos
    return last


def _preflop_caller(actions: str, hero: str, npl: int) -> str | None:
    """Prefer the last continuation caller, else the first opening-round caller."""
    parts = actions.split("-")
    first = None
    last = None
    initial = sum(bool(t) for t in parts[:npl])
    for i, (pos, token) in enumerate(seat_actions(parts, npl)):
        if token == "C" and pos != hero:
            if i >= initial:
                last = pos
            elif first is None:
                first = pos
    return last or first


def categorize_postflop_action(
    street: str,
    hero_pos: str,
    street_actions_before_hero: list[dict],
    preflop_actions: str,
    num_players: int = 8,
    board: str | None = None,
) -> str:
    """Classify a deviation relative to the preflop aggressor."""
    aggressor = _identify_preflop_aggressor(preflop_actions, num_players)
    prior = street_actions_before_hero
    bettor = next((a.get("position", "") for a in prior
                   if a.get("action", "").startswith("R") or a.get("action") == "C"), None)
    if bettor is None:
        if hero_pos != aggressor:
            return "probe"
    elif any(a.get("action") == "X" and a.get("position") == hero_pos for a in prior):
        return "check_raise"
    elif hero_pos == aggressor and bettor != aggressor:
        return "facing_probe"

    villain = aggressor
    if not villain or villain == hero_pos:
        villain = prior[0]["position"] if prior else _preflop_caller(
            preflop_actions, hero_pos, num_players)
    position = ip_oop(hero_pos, villain, num_players) if villain else "IP"
    prefix = "cbet" if bettor is None else "facing_cbet"
    return f"{prefix}_{position.lower() if position != '?' else 'ip'}"


def categorize_spot(
    hand: dict,
    street: str,
    action_index: int = 0,
    street_actions_before_hero: list[dict] | None = None,
) -> tuple[str, str | None]:
    """High-level spot categorizer. Returns (spot_category, board_texture).

    hand: the hand dict (with preflop_actions, hero_position, etc.)
    street: "preflop", "flop", "turn", "river"
    action_index: for preflop, 0=first decision, 1=second (facing 3bet/4bet)
    street_actions_before_hero: for postflop, actions before hero on this street
    """
    hero_pos = hand.get("hero_position", "")
    preflop_actions = hand.get("preflop_actions", "")
    num_players = hand.get("players_at_table", 8)

    if street == "preflop":
        category = categorize_preflop(preflop_actions, hero_pos, num_players, action_index)
        return category, None

    # Postflop
    board = _get_board_for_street(hand, street)
    texture = classify_board_texture(board)

    if street_actions_before_hero is None:
        street_actions_before_hero = []

    category = categorize_postflop_action(
        street=street,
        hero_pos=hero_pos,
        street_actions_before_hero=street_actions_before_hero,
        preflop_actions=preflop_actions,
        num_players=num_players,
        board=board,
    )
    return category, texture


# ── GTOW mapping + primary villain helpers ──

# Maps spot_category (preflop) → (gtow_type, gtow_hero_role).
# Postflop categories are handled separately via pot_type.
_PREFLOP_SPOT_TO_GTOW: dict[str, tuple[str, str]] = {
    "open_raise":       ("RFI",              "aggressor"),
    "facing_open":      ("vsSRP",            "caller_candidate"),
    "hero_3bet":        ("3bet",             "3bettor"),
    "facing_3bet":      ("vs3bet",           "opener"),
    "facing_4bet":      ("vs4bet",           "3bettor"),
    "squeeze":          ("Squeeze",          "squeezer"),
    "vs_squeeze":       ("vsSqueeze",        "opener"),
    "possible_squeeze": ("possibleSqueeze",  "caller_candidate"),
    "limp_pot":         ("vsLimp",           "iso_candidate"),
}

# Maps pot_type → postflop GTOW type (flop taxonomy).
_POT_TYPE_TO_FLOP_GTOW: dict[str, str] = {
    "SRP":       "SRP",
    "3bet":      "3bet",
    "4bet":      "3bet",      # GTOW has no 4bet flop; nearest is 3bet pot
    "squeezed":  "Squeeze",
    "limp":      "limp",
    "iso":       "iso",
    "unopened":  "SRP",       # best-effort fallback
}


def map_spot_to_gtow(
    spot_category: str,
    pot_type: str | None,
    street: str,
    hero_is_pf_aggressor: bool,
) -> tuple[str | None, str | None]:
    """Return (gtow_type, gtow_hero_role) for URL builder + mining.

    - Preflop uses spot_category directly.
    - Postflop uses pot_type for the type and hero_is_pf_aggressor for role.
    """
    if street == "preflop":
        return _PREFLOP_SPOT_TO_GTOW.get(spot_category, (None, None))

    gtow_type = _POT_TYPE_TO_FLOP_GTOW.get(pot_type or "", None)
    role = "aggressor" if hero_is_pf_aggressor else "caller"
    return gtow_type, role


def identify_primary_villain(
    hand: dict,
    hero_pos: str,
    street: str,
    street_actions_before_hero: list[dict] | None,
) -> str | None:
    """Pick a single primary villain for this decision point.

    - Preflop: last raiser (aggressor) that hero is facing.
    - Postflop: last bettor before hero on this street; else the preflop
      aggressor (the player hero most likely has in mind).
    """
    preflop_actions = hand.get("preflop_actions", "")
    num_players = hand.get("players_at_table", 8)

    if street != "preflop":
        for act in reversed(street_actions_before_hero or []):
            pos = act.get("position")
            if pos and pos != hero_pos and is_raise(act.get("action", "")):
                return pos

    agg = _identify_preflop_aggressor(preflop_actions, num_players)
    return agg if agg != hero_pos else None


def _get_board_for_street(hand: dict, street: str) -> str | None:
    """Extract board string for a given street from hand dict."""
    streets = hand.get("streets") or hand.get("postflop_actions", [])
    if not streets:
        return None

    board = ""
    street_idx = {"flop": 0, "turn": 1, "river": 2}.get(street, -1)

    for i, st in enumerate(streets):
        if i == 0:
            board = st.get("board", "")
        else:
            board += st.get("card", "")
        if i == street_idx:
            return board
    return board or None
