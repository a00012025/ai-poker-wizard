"""Read and reconcile card literals and street boundaries from live notes."""

import copy
import re

# a whole line that is only a hand result / annotation — never a decision
_RESULT_RE = re.compile(r"^(hero\s+)?(wins?|won|loses?|lost|chop|split)"
                        r"(\s+(to\s+)?\S.*)?$", re.IGNORECASE)


def _is_noise(line: str) -> bool:
    """Blank, a result marker, or a token with no letters (e.g. '7/3')."""
    s = line.strip()
    if not s or s.startswith(">") or re.match(r"^#{1,6}\s+", s) or _RESULT_RE.match(s):
        return True
    return not re.search(r"[A-Za-z]", s)


_RANKS = "23456789TJQKA"
_SUITS = "cdhs"
_CARD_RE = re.compile(r"^[2-9TJQKA][cdhs]$", re.IGNORECASE)
_COMBO_RE = re.compile(
    r"^(?:[2-9TJQKA][cdhs]){2}$|^[2-9TJQKA]{2}[so]?$", re.IGNORECASE)
_STREET_CARD_TOKEN_RE = re.compile(
    r"^(?:[2-9TJQKA](?:[cdhs])?){1,3}r?$",
    re.IGNORECASE,
)
def _canon_rank(r: str) -> str:
    return "T" if r == "10" else r.upper()


def _clean_card_token(tok: str) -> str:
    t = tok.strip().strip(",.;:()[]{}，。；：、（）【】「」").replace("10", "T")
    return re.sub(r"(rainbow|rbw)$", "r", t, flags=re.IGNORECASE)


def _canon_hand_token(tok: str) -> str | None:
    """Recognize exact combos and hand classes without inventing suits."""
    t = _clean_card_token(tok)
    if not _COMBO_RE.match(t):
        return None
    if len(t) == 4 and _CARD_RE.match(t[:2]) and _CARD_RE.match(t[2:]):
        c1 = _canon_rank(t[0]) + t[1].lower()
        c2 = _canon_rank(t[2]) + t[3].lower()
        return c1 + c2
    if len(t) in (2, 3):
        r1, r2 = _canon_rank(t[0]), _canon_rank(t[1])
        if r1 not in _RANKS or r2 not in _RANKS:
            return None
        if len(t) == 2:
            return r1 + r2
        suf = t[2].lower()
        if suf not in ("s", "o"):
            return None
        return r1 + r2 + suf
    return None


def _card_specs_from_street_token(tok: str) -> list[tuple[str, str | None]]:
    """Parse a street-leading board token into (rank, optional suit) specs.

    Handles exact cards (Jd5d5h), rank-only shorthand (Q93/Q72r), and mixed
    shorthand (6c4c3).  The token is only accepted if all chars are consumed;
    this keeps action words/sizes out of the literal gate.
    """
    raw = _clean_card_token(tok)
    t = raw
    if t.lower().endswith("r"):
        t = t[:-1]
    if not t or not _STREET_CARD_TOKEN_RE.match(raw):
        return []
    out: list[tuple[str, str | None]] = []
    i = 0
    while i < len(t):
        r = _canon_rank(t[i])
        if r not in _RANKS:
            return []
        suit = None
        if i + 1 < len(t) and t[i + 1].lower() in _SUITS:
            suit = t[i + 1].lower()
            i += 1
        out.append((r, suit))
        i += 1
    return out if 1 <= len(out) <= 3 else []


def _street_tokens(line: str) -> list[str]:
    tokens = line.split()
    if tokens and tokens[0].strip(":").lower() in {"flop", "turn", "river"}:
        return tokens[1:]
    return tokens


def _street_literal(tokens: list[str]) -> tuple[list[tuple[str, str | None]], int]:
    """Read a flop or single turn/river card, consuming any rainbow marker."""
    specs = []
    consumed = 0
    for token in tokens:
        part = _card_specs_from_street_token(token)
        if not part or len(specs) + len(part) > 3:
            break
        specs.extend(part)
        consumed += 1
        if len(specs) == 3:
            break
    if len(specs) not in (1, 3):
        return [], 0
    if consumed < len(tokens) and _clean_card_token(tokens[consumed]).lower() in {"r", "rainbow"}:
        consumed += 1
    return specs, consumed


def _hero_literal(tokens: list[str]) -> str | None:
    """Prefer literals after Hero; support spaced exact cards such as Ah Ks."""
    start = next((i + 1 for i, t in enumerate(tokens)
                  if t.strip(",.;:").lower() == "hero"), 0)
    window = tokens[start:]
    for token in window:
        if hand := _canon_hand_token(token):
            return hand
    cleaned = [_clean_card_token(t) for t in window]
    for a, b in zip(cleaned, cleaned[1:]):
        if _CARD_RE.match(a) and _CARD_RE.match(b):
            return _canon_hand_token(a + b)
    return None


def _extract_literal_hints(block: str) -> tuple[str | None, list[list[tuple[str, str | None]]]]:
    """Extract card literals directly from the raw live note.

    The tokenizer supplies structure (positions, action ownership, sizing),
    but the note's card tokens are treated as source-of-truth for ranks/exact
    suits.  This prevents legal-but-wrong LLM drift such as Q93 -> J93.
    """
    lines = _hand_lines(block)
    if not lines:
        return None, []

    hero_hand = _hero_literal(lines[0].split())
    streets: list[list[tuple[str, str | None]]] = []
    for ln in lines[1:]:
        specs, _ = _street_literal(_street_tokens(ln))
        if specs:
            streets.append(specs)
    return hero_hand, streets


def _hand_lines(block: str) -> list[str]:
    return [line.strip() for line in (block or "").splitlines()
            if line.strip() and not _is_noise(line)]


def _split_cards(s: str) -> list[str]:
    return [s[i:i + 2] for i in range(0, len(s or ""), 2)]


def _pick_suit(rank: str, used: set[str], used_suits: set[str]) -> str | None:
    # Prefer rainbow completion. Refuse a rank with no unused suit.
    for suit in [s for s in _SUITS if s not in used_suits] + list(_SUITS):
        if rank + suit not in used:
            return suit
    return None


def _cards_from_specs(specs: list[tuple[str, str | None]], used: set[str],
                      used_suits: set[str]) -> str | None:
    out: list[str] = []
    local_used = set(used)
    local_suits = set(used_suits)
    for rank, raw_suit in specs:
        suit = raw_suit or _pick_suit(rank, local_used, local_suits)
        if suit is None:
            return None
        card = rank + suit
        if card in local_used:
            return None
        out.append(card)
        local_used.add(card)
        local_suits.add(suit)
    return "".join(out)


_STREET_NAMES = ("flop", "turn", "river")


def _street_name(i: int) -> str:
    return _STREET_NAMES[i] if i < len(_STREET_NAMES) else f"street{i + 1}"


def _literal_change_note(label: str, old: str, fixed: str,
                         specs: list[tuple[str, str | None]]) -> str | None:
    """Ignore filler suits that were never specified in the note."""
    if old == fixed:
        return None
    original, _ = _street_literal(old.split())
    if len(original) == len(specs) and all(
        rank == old_rank and (suit is None or suit == old_suit)
        for (rank, suit), (old_rank, old_suit) in zip(specs, original)
    ):
        return None
    return f"{label} {old or '?'}→{fixed}"


def repair_card_literals_from_block(block: str, hand: dict) -> tuple[dict | None, list[str]]:
    """Restore raw cards and report corrections. Refuse duplicates or misaligned streets."""
    hero_hint, street_hints = _extract_literal_hints(block)
    repaired = copy.deepcopy(hand)
    notes: list[str] = []
    used: set[str] = set()

    if hero_hint:
        old = repaired.get("hero_hand") or ""
        if old != hero_hint:
            notes.append(f"hero_hand {old or '?'}→{hero_hint}")
        repaired["hero_hand"] = hero_hint
        if len(hero_hint) == 4 and _CARD_RE.match(hero_hint[:2]) and _CARD_RE.match(hero_hint[2:]):
            hero_cards = _split_cards(hero_hint)
            if len(set(hero_cards)) != 2:
                return None, [f"hero 手牌重複牌：{hero_hint}"]
            used.update(hero_cards)

    streets = repaired.get("streets") or []
    if len(street_hints) != len(streets):
        return None, [f"原文 {len(street_hints)} 條街 vs 解析出 {len(streets)} 條街，"
                      f"牌面無法對齊"]
    if street_hints and (len(street_hints[0]) != 3
                         or any(len(s) != 1 for s in street_hints[1:])):
        return None, ["原文街牌形狀無法辨識（flop 應 3 張、turn/river 各 1 張）"]
    used_suits: set[str] = set()
    for i, (st, specs) in enumerate(zip(streets, street_hints)):
        old = st.get("board") or st.get("card") or ""
        fixed = _cards_from_specs(specs, used, used_suits)
        if fixed is None:
            return None, [f"{_street_name(i)} 出現重複牌"]
        if len(specs) == 3:
            st["board"] = fixed
            st.pop("card", None)
        else:   # 1-card street: hint shape is [3,1,1…] past the guard above
            st["card"] = fixed
            st.pop("board", None)
        used.update(_split_cards(fixed))
        used_suits.update(c[1] for c in _split_cards(fixed))
        note = _literal_change_note(_street_name(i), old, fixed, specs)
        if note:
            notes.append(note)

    return repaired, notes
