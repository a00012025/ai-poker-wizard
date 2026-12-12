"""Normalize parser seat names and partial boards before solver selection."""

import re

from src.hands.card_display import cards_to_emoji
from src.hands.position_constants import POSITION_ORDER, POSITION_ORDERS


def _get_position_order(num_players: int = 8) -> list[str]:
    """Get position order for given table size."""
    return POSITION_ORDERS.get(num_players, POSITION_ORDER)


def _map_9max_mtt_to_solver_tree(hand: dict, streets: list) -> tuple[dict, list, dict | None]:
    """Map a safely representable physical 9-max hand onto MTTGeneral's 8-max tree.

    GTOW uses the same mapping in Analyze/deep-links: only a leading physical
    UTG fold may be removed; UTG+1/UTG+2 then become solver UTG/UTG+1.  A
    voluntary UTG action is left untouched so the caller fails loudly instead
    of silently changing the spot.
    """
    players = int(hand.get("players_at_table") or hand.get("num_players") or 0)
    if players != 9 or hand.get("gametype", "MTTGeneral") != "MTTGeneral":
        return hand, streets, None
    from src.gtow.action_resolver import _pad_preflop_to_mtt_tree
    physical_hero = hand.get("hero_position", "")
    raw_preflop = hand.get("preflop_actions", "")
    try:
        mapped_pf, mapped_hero, _ = _pad_preflop_to_mtt_tree(
            raw_preflop, 9, physical_hero)
    except ValueError:
        return hand, streets, None

    pos_map = {"UTG+1": "UTG", "UTG+2": "UTG+1"}
    mapped_streets = []
    for street in streets:
        mapped_streets.append({
            **street,
            "actions": [
                {**action, "position": pos_map.get(action.get("position"), action.get("position"))}
                for action in street.get("actions", [])
            ],
        })
    mapped = dict(hand)
    mapped["preflop_actions"] = mapped_pf
    mapped["hero_position"] = mapped_hero
    mapped["players_at_table"] = 8
    mapped["num_players"] = 8
    if "streets" in mapped:
        mapped["streets"] = mapped_streets
    if "postflop_actions" in mapped:
        mapped["postflop_actions"] = mapped_streets
    if len(mapped.get("player_stacks") or []) == 9:
        mapped["player_stacks"] = list(mapped["player_stacks"])[1:]
    meta = {
        "physical_hero": physical_hero,
        "solver_hero": mapped_hero,
        "raw_preflop": raw_preflop,
        "raw_players": 9,
    }
    return mapped, mapped_streets, meta


# Position alias mapping: common poker client names → GTO Wizard names
# MP (Middle Position) maps to LJ in most table sizes
POSITION_ALIASES = {
    "MP": "LJ",
    "MP1": "LJ",
    "MP2": "HJ",
    "EP": "UTG",
    "EP1": "UTG",
    "EP2": "UTG+1",
}


def _normalize_positions(hand: dict) -> dict:
    """Normalize position aliases (MP, EP, etc.) to GTO Wizard names."""
    aliases = POSITION_ALIASES
    hero_pos = hand.get("hero_position", "")
    if hero_pos in aliases:
        hand = dict(hand)
        hand["hero_position"] = aliases[hero_pos]
    # Normalize positions in street actions
    streets = hand.get("streets") or hand.get("postflop_actions", [])
    needs_fix = any(
        a.get("position") in aliases
        for st in streets
        for a in st.get("actions", [])
    )
    if needs_fix:
        hand = dict(hand)
        new_streets = []
        for st in streets:
            new_actions = []
            for a in st.get("actions", []):
                if a.get("position") in aliases:
                    a = dict(a, position=aliases[a["position"]])
                new_actions.append(a)
            new_streets.append(dict(st, actions=new_actions))
        if "streets" in hand:
            hand["streets"] = new_streets
        else:
            hand["postflop_actions"] = new_streets
    return hand


def _fix_collapsed_streets(streets: list) -> list:
    """Fix streets where LLM collapsed a check-check flop into the turn.

    Detects when the first street has a 4+ card board (e.g. "5s5h6c6d") and
    splits it into a proper flop (first 3 cards) + turn (4th card).
    Also handles a 5-card first street (flop+turn+river collapsed).
    """
    if not streets:
        return streets

    first = streets[0]
    board = first.get("board") or first.get("cards") or first.get("card", "")
    # Each card is 2 chars (rank+suit), so 4 cards = 8 chars, 3 cards = 6 chars
    if len(board) <= 6:
        return streets

    result = []
    flop_board = board[:6]  # first 3 cards
    turn_card = board[6:8]  # 4th card

    # Flop: both players checked (which is why LLM collapsed it)
    # Empty actions list — the check-through is inferred by _run_analysis
    result.append({"board": flop_board, "actions": []})

    # Turn: original actions belong here
    turn_entry = {"card": turn_card, "actions": first.get("actions", [])}
    result.append(turn_entry)

    # If board had 5 cards (10 chars), split river too
    if len(board) >= 10:
        river_card = board[8:10]
        # The turn entry gets no actions; move actions to river
        turn_entry["actions"] = []
        result.append({"card": river_card, "actions": first.get("actions", [])})

    # Append remaining streets (shift them forward)
    for s in streets[1:]:
        result.append(s)

    return result


_RANK_CHARS = set("23456789TJQKA")
_SUIT_CHARS = set("cdhs")
_SUIT_SYMBOLS = str.maketrans({
    "♣": "c", "♧": "c",
    "♦": "d", "♢": "d",
    "♥": "h", "♡": "h",
    "♠": "s", "♤": "s",
})


def _canonicalize_board_streets(streets: list) -> tuple[list, list[str]]:
    """Replace rank-only/``x`` board cards with legal concrete suits.

    GTO Wizard requires exact cards in ``[2-9TJQKA][cdhs]`` form.  Text parses
    often contain texture shorthand (``579r``) or unknown suits (``5x``), which
    otherwise reaches the API as an invalid board (422).  When suits are
    omitted, choose a deterministic legal representative: rainbow for bare
    flops, then prefer unused suits on turn/river while never duplicating an
    exact card already on board.
    """
    if not streets:
        return streets, []

    used_cards: set[str] = set()
    used_suits: set[str] = set()
    notes: list[str] = []
    out: list[dict] = []

    def _clean(raw: str) -> str:
        s = str(raw or "").translate(_SUIT_SYMBOLS)
        s = re.sub(r"10", "T", s, flags=re.IGNORECASE)
        # Keep only compact card/texture characters.  Drop spaces, commas,
        # brackets, and UI punctuation the LLM may have copied from text.
        return "".join(ch for ch in s if ch.upper() in _RANK_CHARS or ch.lower() in _SUIT_CHARS or ch.lower() in {"x", "?", "r", "m"})

    def _choose_suit(rank: str, preferred: str | None = None) -> str:
        prefs: list[str] = []
        if preferred in _SUIT_CHARS:
            prefs.append(preferred)
        # Prefer preserving rainbow/no-flush texture when possible.
        prefs.extend([s for s in "cdhs" if s not in used_suits])
        prefs.extend(list("cdhs"))
        for suit in prefs:
            if f"{rank}{suit}" not in used_cards:
                return suit
        # Impossible in a real deck (all four suits already used for this rank);
        # still return a syntactically valid card instead of leaking "x".
        return "c"

    def _parse_field(raw: str, expected_cards: int, *, is_flop: bool) -> str:
        cleaned = _clean(raw)
        if not cleaned:
            return ""

        parsed: list[tuple[str, str | None, bool]] = []
        texture = cleaned.lower()
        i = 0
        while i < len(cleaned) and len(parsed) < expected_cards:
            ch = cleaned[i]
            rank = ch.upper()
            if rank not in _RANK_CHARS:
                i += 1
                continue
            suit = None
            had_unknown = False
            if i + 1 < len(cleaned):
                nxt = cleaned[i + 1].lower()
                if nxt in _SUIT_CHARS:
                    suit = nxt
                    i += 2
                elif nxt in {"x", "?"}:
                    had_unknown = True
                    i += 2
                else:
                    i += 1
            else:
                i += 1
            parsed.append((rank, suit, had_unknown))

        # ``579r``/``579`` should become a concrete rainbow flop.  If the LLM
        # already supplied exact suits, keep them.
        flop_defaults = ["c", "d", "h"]
        if is_flop and "m" in texture and all(s is None for _, s, _ in parsed):
            flop_defaults = ["c", "c", "c"]

        cards: list[str] = []
        approximated = cleaned != str(raw or "").translate(_SUIT_SYMBOLS).replace("10", "T")
        for idx, (rank, suit, had_unknown) in enumerate(parsed):
            chosen = suit
            if chosen not in _SUIT_CHARS or f"{rank}{chosen}" in used_cards:
                preferred = flop_defaults[idx] if is_flop and idx < len(flop_defaults) else None
                chosen = _choose_suit(rank, preferred)
                approximated = True
            if had_unknown or suit is None:
                approximated = True
            card = f"{rank}{chosen}"
            cards.append(card)
            used_cards.add(card)
            used_suits.add(chosen)

        if approximated and cards:
            notes.append(f"{raw} → {cards_to_emoji(''.join(cards))}")
        return "".join(cards)

    for idx, street in enumerate(streets):
        s = dict(street)
        if idx == 0:
            key = "board" if "board" in s else ("cards" if "cards" in s else "card")
            raw = s.get(key, "")
            fixed = _parse_field(raw, 3, is_flop=True)
            if fixed:
                s["board"] = fixed
                if key != "board":
                    s.pop(key, None)
        else:
            key = "card" if "card" in s else "cards"
            raw = s.get(key, "")
            fixed = _parse_field(raw, 1, is_flop=False)
            if fixed:
                s["card"] = fixed
                if key != "card":
                    s.pop(key, None)
        out.append(s)

    return out, notes


def _canonicalize_hand_board_cards(hand: dict) -> tuple[dict, list, list[str]]:
    """Return a copy of ``hand`` with postflop board cards solver-valid."""
    streets = hand.get("streets") or hand.get("postflop_actions", [])
    if not streets:
        return hand, streets, []
    streets = _fix_collapsed_streets(streets)
    streets, notes = _canonicalize_board_streets(streets)
    new_hand = dict(hand)
    if "postflop_actions" in hand and "streets" not in hand:
        new_hand["postflop_actions"] = streets
    else:
        new_hand["streets"] = streets
    return new_hand, streets, notes
