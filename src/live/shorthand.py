"""Read batch boundaries, literal cards, seat stacks, and unambiguous preflop shorthand."""

from __future__ import annotations

import copy
import re

from src.hands.position_constants import POSITION_ORDERS

# ── batch splitting ──────────────────────────────────────────────────────────
# A new hand begins on a "header" line; every other content line is a street of
# the current hand. In this shorthand a street ALWAYS leads with the new board
# card(s) (e.g. "Q93 …", "5 …", "Kh …"), while a new hand leads with a stack
# marker ("Eff …"), "Hero …", or a seat ("UTG …", "+1 …") — so the first token
# discriminates them cleanly. Result/annotation lines are dropped.
_POS_TOKENS = {
    "utg", "utg+1", "utg+2", "utg1", "utg2", "lj", "hj", "co", "btn", "bu",
    "sb", "bb", "mp", "ep", "+1", "+2",
}
_HEADER_FIRST = {"eff", "eff.", "effective", "有效", "hero", "icm"} | _POS_TOKENS
# A tournament-stage qualifier can be the only preamble before a complete
# preflop note.  Keep this deliberately phrase-based: matching a bare word
# such as "near" would turn ordinary postflop annotations into phantom hands.
_STAGE_HEADER_RE = re.compile(
    r"^\s*(?:"
    r"(?:(?:near(?:\s+the)?|stone|soft)\s+bubble)\b"
    r"|ft[23]?\b|final\s+(?:table\b|[2-9]\b)"
    r"|(?:泡泡時間|正泡|軟泡)(?=\s|[:：,，.;；。!?！？-]|$)"
    r")",
    re.IGNORECASE,
)
_PCT_STAGE_RE = re.compile(r"^\s*\d+(?:\.\d+)?\s*%\s+(?:avg|average)\b", re.IGNORECASE)
_FINAL_COUNT_RE = re.compile(
    r"\bfinal\s+([2-9])\b|\b(?:ft|final\s+table)\s+([2-9])\s+"
    r"(?:left|remaining)\b",
    re.IGNORECASE,
)
# a whole line that is only a hand result / annotation — never a decision
_RESULT_RE = re.compile(r"^(hero\s+)?(wins?|won|loses?|lost|chop|split)"
                        r"(\s+(to\s+)?\S.*)?$", re.IGNORECASE)


def _first_token(line: str) -> str:
    m = re.match(r"\s*(\S+)", line)
    return m.group(1).strip(",.;:").lower() if m else ""


def _is_noise(line: str) -> bool:
    """Blank, a result marker, or a token with no letters (e.g. '7/3')."""
    s = line.strip()
    if not s or s.startswith(">") or re.match(r"^#{1,6}\s+", s) or _RESULT_RE.match(s):
        return True
    return not re.search(r"[A-Za-z]", s)


def _is_header(line: str) -> bool:
    tok = _first_token(line)
    # exact seat/keyword, or a glued stack form: "Eff17"/"eff50bb"/"有效50bb"
    return (bool(_STAGE_HEADER_RE.match(line) or _PCT_STAGE_RE.match(line))
            or tok in _HEADER_FIRST or bool(re.match(r"eff\d", tok))
            or tok.startswith("有效") or bool(re.match(r"(utg|u)\d+$", tok))
            or bool(re.match(r"\d+(?:\.\d+)?bb$", tok))
            or _is_narrative_hand(line))


def _is_narrative_hand(line: str) -> bool:
    """Recognize a one-line prose hand or a range question at one spot."""
    prose = re.sub(r"有效(?:籌碼)?", "", line)
    if not (re.search(r"[\u4e00-\u9fff]", prose)
            or re.search(r"\b(?:I|my|facing|after|then|with)\b", prose, re.I)):
        return False
    if not re.search(r"\b\d+(?:\.\d+)?bb\b", line, re.I):
        return False
    if not re.search(r"\b(?:utg|lj|hj|co|btn|sb|bb)\b", line, re.I):
        return False
    return (any(_canon_hand_token(token) for token in re.split(r"\s+", line))
            or bool(re.search(r"\b(?:range|strategy)\b|範圍|策略|怎麼處理|如何處理",
                              line, re.I)))


def _is_bare_stack_header(line: str) -> bool:
    """True for an incomplete stack-only header like ``Eff 21bb``.

    Live notes sometimes put the effective stack on its own line, then start
    the actual preflop action on the next line (often with a seat token such
    as ``UTG``).  Such a seat-led line is a continuation of the same hand, not
    a new hand.
    """
    toks = [t for t in re.split(r"\s+", line.strip()) if t]
    if not toks:
        return False
    first = _clean_word(toks[0])
    if re.match(r"^(eff|有效)\d+(?:\.\d+)?bb$", first):
        return len(toks) == 1
    if first in {"eff", "eff.", "effective", "有效"}:
        return len(toks) == 2 and _bb_number_with_unit(toks[1]) is not None
    return False


def _starts_stack_header(line: str) -> bool:
    tok = _first_token(line)
    return (bool(_PCT_STAGE_RE.match(line))
            or tok in {"eff", "eff.", "effective", "有效", "icm"}
            or bool(re.match(r"eff\d", tok))
            or tok.startswith("有效")
            or bool(re.match(r"\d+(?:\.\d+)?bb$", tok)))


def _is_stage_preamble(line: str) -> bool:
    """A stage/stack note without hero cards still needs its preflop line."""
    if not (_first_token(line) == "icm" or _PCT_STAGE_RE.match(line)
            or _STAGE_HEADER_RE.match(line)):
        return False
    return not any(_canon_hand_token(tok) for tok in line.split())


def split_batch(text: str) -> list[str]:
    """Split a pasted batch into hand blocks.

    A header line (leads with Eff / Hero / a seat / a recognized tournament
    stage such as ``Near bubble``) starts a new hand; any other content line is
    a street of the current hand; result/noise lines are dropped. Handles
    batches where only the first hand says "Eff" and later hands lead with
    "Hero …" / a seat / a stage qualifier, plus quick preflop-only notes
    stacked back to back.
    """
    blocks: list[list[str]] = []
    for line in text.splitlines():
        if _is_noise(line):
            continue
        if not blocks and not _is_header(line):
            # A natural-language question before the first hand is context,
            # not a phantom hand. Street lines still belong to a prior header.
            continue
        if (blocks and len(blocks[-1]) == 1
                and _is_stage_preamble(blocks[-1][0])
                and _is_header(line) and not _starts_stack_header(line)
                and not _STAGE_HEADER_RE.match(line)):
            # The stage line and seat-led action are one preflop header.
            # Keeping them on separate lines makes the action look like a flop.
            blocks[-1][0] += " " + line.strip()
            continue
        if blocks and _is_bare_stack_header(blocks[-1][0]) and len(blocks[-1]) == 1:
            # ``Eff 21bb`` followed by ``UTG call ...`` is one hand; starting a
            # new block would leave a parse-failed stack-only phantom hand.
            if (_is_header(line) and not _is_bare_stack_header(line)
                    and not _starts_stack_header(line)):
                blocks[-1].append(line.rstrip())
                continue
        if _is_header(line) or not blocks:
            blocks.append([line.rstrip()])
        else:
            blocks[-1].append(line.rstrip())
    return ["\n".join(b) for b in blocks]


# ── live shorthand tokenization and deterministic replay ─────────────────────
_RANKS = "23456789TJQKA"
_SUITS = "cdhs"
_CARD_RE = re.compile(r"^[2-9TJQKA][cdhs]$", re.IGNORECASE)
_COMBO_RE = re.compile(
    r"^(?:[2-9TJQKA][cdhs]){2}$|^[2-9TJQKA]{2}[so]?$", re.IGNORECASE)
_STREET_CARD_TOKEN_RE = re.compile(
    r"^(?:[2-9TJQKA](?:[cdhs])?){1,3}r?$",
    re.IGNORECASE,
)
_POS_ALIASES = {
    "utg": "UTG", "u": "UTG", "utg1": "UTG+1", "utg+1": "UTG+1",
    "u1": "UTG+1", "u+1": "UTG+1", "+1": "UTG+1",
    "utg2": "UTG+2", "utg+2": "UTG+2", "u2": "UTG+2",
    "u+2": "UTG+2", "+2": "UTG+2",
    "lj": "LJ", "hj": "HJ", "co": "CO", "btn": "BTN", "bu": "BTN",
    "sb": "SB", "bb": "BB",
}


def _canon_rank(r: str) -> str:
    return "T" if r == "10" else r.upper()


def _clean_card_token(tok: str) -> str:
    t = tok.strip().strip(",.;:()[]{}，。；：、（）【】「」").replace("10", "T")
    return re.sub(r"(rainbow|rbw)$", "r", t, flags=re.IGNORECASE)


def _clean_word(tok: str) -> str:
    return tok.strip().strip(",.;:()[]{}，。；：、（）【】「」").lower()


def _norm_pos(tok: str) -> str | None:
    t = _clean_word(tok)
    glued = re.match(r"^(?:utg|u)(\d+)$", t)
    if glued:
        # ``u1/u2`` are position aliases; ``u8/u9`` mean UTG at an
        # 8-/9-handed table, not the nonexistent UTG+8/UTG+9 positions.
        n = int(glued.group(1))
        return f"UTG+{n}" if n <= 2 else "UTG"
    return _POS_ALIASES.get(t)


def _bb_number(tok: str) -> str | None:
    t = _clean_word(tok)
    m = re.match(r"^(\d+(?:\.\d+)?)bb$", t)
    if m:
        return m.group(1)
    if re.match(r"^\d+(?:\.\d+)?$", t):
        return t
    return None


def _bb_number_with_unit(tok: str) -> str | None:
    t = _clean_word(tok)
    m = re.match(r"^(\d+(?:\.\d+)?)bb$", t)
    return m.group(1) if m else None


def _effective_bb_from_preflop_tokens(
        toks: list[str], hero_idx: int | None) -> str | None:
    """Prefer explicit Eff, then Hero stack, then the first chip amount."""
    if not toks:
        return None
    clean = [_clean_word(tok) for tok in toks]

    # Tournament-stage prefixes can precede Eff ("ICM 20% Eff 30bb").
    # Only inspect the header before Hero, so later action text cannot
    # override the explicit effective depth.
    for i in range(hero_idx if hero_idx is not None else len(toks)):
        glued = re.match(r"^(?:eff|effective|有效)(\d+(?:\.\d+)?)bb$", clean[i])
        if glued:
            return glued.group(1)
        if clean[i] in {"eff", "eff.", "effective", "有效"} and i + 1 < len(toks):
            explicit = _bb_number_with_unit(toks[i + 1])
            if explicit is not None:
                return explicit

    if hero_idx is not None:
        for i in range(hero_idx + 1, len(toks) - 1):
            if clean[i] in {"has", "stack", "eff", "effective"}:
                scoped = _bb_number_with_unit(toks[i + 1])
                if scoped is not None:
                    return scoped
        # The standard compact form is ``hero <position> <stack> ...``.
        stack_i = hero_idx + 2
        if stack_i < len(toks) and _norm_pos(toks[hero_idx + 1]):
            scoped = _bb_number_with_unit(toks[stack_i])
            if scoped is not None:
                return scoped

    return next(filter(None, map(_bb_number, toks)), None)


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


def _extract_literal_hints(block: str) -> tuple[str | None, list[list[tuple[str, str | None]]]]:
    """Extract card literals directly from the raw live note.

    The tokenizer supplies structure (positions, action ownership, sizing),
    but the note's card tokens are treated as source-of-truth for ranks/exact
    suits.  This prevents legal-but-wrong LLM drift such as Q93 -> J93.
    """
    lines = _hand_lines(block)
    if not lines:
        return None, []

    hero_hand = None
    header_tokens = re.split(r"\s+", lines[0])
    hero_idx = next((i for i, t in enumerate(header_tokens)
                     if t.strip().strip(",.;:").lower() == "hero"), None)
    # Prefer the first hand literal after "hero"; only fall back to the whole
    # header for terse notes like "UTG 10bb fold K9s" where the hero marker is
    # omitted and the acting seat is implicitly hero.
    token_window = header_tokens[hero_idx + 1:] if hero_idx is not None else header_tokens
    for tok in token_window:
        h = _canon_hand_token(tok)
        if h:
            hero_hand = h
            break
    if hero_hand is None:
        # Allow "Ah Ks" style exact-card pairs in live notes.
        for a, b in zip(token_window, token_window[1:]):
            ca = _clean_card_token(a)
            cb = _clean_card_token(b)
            if _CARD_RE.match(ca) and _CARD_RE.match(cb):
                hero_hand = (_canon_rank(ca[0]) + ca[1].lower()
                             + _canon_rank(cb[0]) + cb[1].lower())
                break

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


def _allin_size_from_tokens(toks: list[str], start: int,
                            default_stack: str | None = None) -> str | None:
    """Find an explicit all-in size near ``start`` without confusing hands for chips.

    Live shorthand commonly writes ``all in 55`` to mean "jam pocket fives",
    not "all-in for 55bb".  Treat bare hand literals as cards; only bb-suffixed
    numbers are explicit sizes, otherwise fall back to the effective stack.
    """
    for k in range(start, min(len(toks), start + 5)):
        if _clean_word(toks[k]) == "hero" or _norm_pos(toks[k]):
            break
        if _canon_hand_token(toks[k]):
            continue
        size = _bb_number_with_unit(toks[k])
        if size is not None:
            return size
    return default_stack


def _action_code_from_tokens(toks: list[str], start: int, default_stack: str | None = None) -> str | None:
    for k in range(start, min(len(toks), start + 8)):
        # An explicitly named next actor ends this actor's phrase.  Without
        # this boundary, metadata such as ``Hero has 34bb LJ open`` made the
        # scanner incorrectly attach LJ's open to an earlier HERO mention.
        if _clean_word(toks[k]) == "hero" or _norm_pos(toks[k]):
            break
        t = _clean_word(toks[k])
        compact_raise = re.fullmatch(r"r(\d+(?:\.\d+)?)(?:bb)?", t)
        if compact_raise:
            return "R" + compact_raise.group(1)
        if t in {"fold", "f"}:
            return "F"
        if t in {"call", "c"}:
            return "C"
        if t in {"x", "check"}:
            return "X"
        if t in {"all", "ai", "jam", "shove"}:
            size_start = k + 2 if t == "all" and k + 1 < len(toks) \
                and _clean_word(toks[k + 1]) == "in" else k + 1
            size = _allin_size_from_tokens(toks, size_start, default_stack)
            return "AI" + (size or "")
        if t in {"raise", "open", "r", "3b", "3bet"}:
            size = None
            for m in range(k + 1, min(len(toks), k + 8)):
                if _clean_word(toks[m]) == "hero" or _norm_pos(toks[m]):
                    break
                if _clean_word(toks[m]) == "to" and m + 1 < len(toks):
                    size = _bb_number(toks[m + 1])
                    break
                cand = _bb_number_with_unit(toks[m])
                if cand is not None:
                    size = cand
                    break
            if size:
                return "R" + size
            if t in {"raise", "open", "r"}:
                return "R2"
    return None


def _named_stacks_from_tokens(toks: list[str], hero_pos: str) -> dict[str, str]:
    """Only bind a stack or sized shove to its own seat, never the next actor."""
    stacks: dict[str, str] = {}
    for i, tok in enumerate(toks):
        pos = hero_pos if _clean_word(tok) == "hero" else _norm_pos(tok)
        if not pos or i + 1 >= len(toks):
            continue
        word = _clean_word(toks[i + 1])
        if word in {"all", "all-in", "allin", "ai", "jam", "shove"}:
            stack = _allin_size_from_tokens(toks, i + 2)
        elif word in {"has", "stack", "eff", "effective", "有"} and i + 2 < len(toks):
            stack = _bb_number_with_unit(toks[i + 2])
        else:
            stack = _bb_number_with_unit(toks[i + 1])
            if stack is None and i == 1:
                stack = _bb_number_with_unit(toks[0])
        if stack is not None:
            stacks[pos] = stack
    return stacks


def extract_chip_ev_stacks(text: str, hand: dict) -> dict:
    """Preserve sparse physical seat stacks for ChipEV solver selection."""
    lines = _hand_lines(text)
    if not lines or hand.get("tournament_type") == "icm" or hand.get("game_format") == "cash":
        return {}
    known = hand.get("player_stacks") or []
    order = POSITION_ORDERS.get(int(hand.get("players_at_table") or hand.get("num_players") or len(known) or 8))
    if not order:
        return {}
    named = _named_stacks_from_tokens(lines[0].split(), hand.get("hero_position") or "")
    stacks = list(known) if len(known) == len(order) else [None] * len(order)
    for pos, stack in named.items():
        if pos in order:
            stacks[order.index(pos)] = float(stack)
    return {"player_stacks": stacks} if named else {}


def _live_preflop_events(toks: list[str], hero_pos: str,
                         eff: str) -> list[tuple[str, str]]:
    """Extract explicitly mentioned preflop actor events from one live line."""
    # H5's raw note ended "hefo all in".  Normalize this specific actor typo
    # before scanning so it also serves as a boundary for the prior actor's
    # action phrase (LJ r6), then records hero's continuation shove.
    toks = ["hero" if _clean_word(tok) == "hefo" else tok for tok in toks]
    events: list[tuple[str, str]] = []
    named_stacks = _named_stacks_from_tokens(toks, hero_pos)
    i = 0
    while i < len(toks):
        pos = None
        action_start = None
        if _clean_word(toks[i]) == "hero":
            if i + 1 < len(toks):
                maybe_pos = _norm_pos(toks[i + 1])
                if maybe_pos:
                    pos = maybe_pos
                    action_start = i + 2
                    i += 1
                else:
                    pos = hero_pos
                    action_start = i + 1
        else:
            maybe_pos = _norm_pos(toks[i])
            # In a spaced stack header (``Eff 5 bb``), ``bb`` is a unit, not
            # the big-blind actor.  Treating it as a seat fabricated an opening
            # BB shove before the real LJ shove.  Keep this header-specific so
            # ``LJ raise 2 BB fold`` can still name the actual BB actor.
            if (maybe_pos == "BB" and i >= 2
                    and _bb_number(toks[i - 1]) is not None
                    and _clean_word(toks[i - 2])
                    in {"eff", "eff.", "effective", "有效"}):
                maybe_pos = None
            if maybe_pos:
                pos = maybe_pos
                action_start = i + 1
        if pos and action_start is not None:
            code = _action_code_from_tokens(
                toks, action_start, default_stack=named_stacks.get(pos, eff))
            if code:
                events.append((pos, code))
        i += 1
    return events


def _events_to_preflop_actions(events: list[tuple[str, str]], players: int = 8) -> str | None:
    """Fill skipped seats with folds. Revisiting a seat ends the opening round."""
    order = POSITION_ORDERS.get(players)
    if not order:
        return None
    actions = ["F"] * players
    next_seat = 0
    for pos, code in events:
        if pos not in order:
            return None
        idx = order.index(pos)
        if idx >= next_seat:
            actions[idx] = code
            next_seat = idx + 1
        else:
            next_seat = players
            actions.append(code)
    return "-".join(actions)


def preflop_events_to_actions(
        events: list[dict], hero_position: str, players: int = 8) -> str | None:
    """Build a positional action string from LLM-extracted actor events."""
    pairs: list[tuple[str, str]] = []
    for event in events or []:
        actor = str(event.get("actor") or "")
        position = (hero_position if _clean_word(actor) == "hero"
                    else _norm_pos(actor))
        action = str(event.get("action") or "").upper()
        if not position or not re.fullmatch(
                r"F|C|X|R\d*(?:\.\d+)?|AI\d*(?:\.\d+)?", action):
            return None
        pairs.append((position, action))
    return _events_to_preflop_actions(pairs, players) if pairs else None


def preflop_actions_for_pot_from_raw(raw_text: str, hand: dict) -> str | None:
    """Recover the real preflop contribution line from a live shorthand.

    HU projections remove a third player for the solver, but bet percentages
    must still account for the chips that player contributed.
    """
    lines = _hand_lines(raw_text)
    if not lines:
        return None
    toks = re.split(r"\s+", lines[0])
    hero_pos = hand.get("hero_position")
    players = int(hand.get("players_at_table") or 8)
    if not hero_pos:
        return None
    hero_idx = next(
        (i for i, tok in enumerate(toks) if _clean_word(tok) == "hero"), None)
    eff = (_effective_bb_from_preflop_tokens(toks, hero_idx)
           or str(hand.get("effective_bb") or ""))
    events = _live_preflop_events(toks, hero_pos, eff)
    return _events_to_preflop_actions(events, players) if events else None


def parse_simple_preflop_block(block: str) -> dict | None:
    """Parse unambiguous single-line preflop notes without calling a model."""
    lines = _hand_lines(block)
    if len(lines) != 1:
        return None
    if _is_narrative_hand(lines[0]):
        # The compact scanner cannot bind prose pronouns or distinguish
        # "facing CO open" from Hero's first action. Use lexical replay.
        return None
    toks = re.split(r"\s+", lines[0])
    metadata = _extract_live_metadata(block)
    pos = metadata.get("hero_position")
    start = 0
    hero_idx = next((i for i, t in enumerate(toks) if _clean_word(t) == "hero"), None)
    if not pos:
        first = _clean_word(toks[0])
        if len(toks) > 1 and (first == "hero" or _bb_number(toks[0]) is not None):
            pos, start = _norm_pos(toks[1]), 2
        elif first == "icm":
            pos = next(filter(None, map(_norm_pos, toks[1:])), None)
            start = 1
        else:
            pos, start = _norm_pos(toks[0]), 1
    players = int(metadata.get("players_at_table") or 8)
    order = POSITION_ORDERS.get(players)
    if not pos or not order or pos not in order:
        return None
    eff = _effective_bb_from_preflop_tokens(toks, hero_idx)
    hero_hand = metadata.get("hero_hand")
    if not eff or not hero_hand:
        return None
    events = _live_preflop_events(toks, pos, eff)
    if events:
        preflop = _events_to_preflop_actions(events, players=players)
    else:
        code = _action_code_from_tokens(toks, start, default_stack=eff)
        preflop = None
        if code is not None:
            parts = ["F"] * players
            if code != "F":
                parts[order.index(pos)] = code
            preflop = "-".join(parts)
    if preflop is None:
        return None
    effective_value = float(eff)
    for actor, code in events:
        shove = re.fullmatch(r"AI(\d+(?:\.\d+)?)", code)
        if actor != pos and shove:
            effective_value = min(effective_value, float(shove.group(1)))
    hand = {
        "gametype": "MTTGeneral",
        "players_at_table": players,
        "effective_bb": effective_value,
        "hero_position": pos,
        "hero_hand": hero_hand,
        "preflop_actions": preflop,
    }
    hand.update(_extract_live_icm_metadata(block, hand))
    hand.update(extract_chip_ev_stacks(block, hand))
    return hand


def _extract_live_metadata(block: str) -> dict:
    """Extract metadata literals without requiring a complete action parse."""
    lines = _hand_lines(block)
    if not lines:
        return {}
    toks = re.split(r"\s+", lines[0])
    hero_idx = next(
        (i for i, tok in enumerate(toks) if _clean_word(tok) == "hero"), None)
    hero_hand, _street_hints = _extract_literal_hints(block)
    effective = _effective_bb_from_preflop_tokens(toks, hero_idx)
    hero_position = None
    if hero_idx is not None:
        # A later "hero LJ" action is authoritative when the header says
        # "hero has 37bb, SB has 60bb". Never borrow SB from that header.
        for i, tok in enumerate(toks[:-1]):
            if _clean_word(tok) == "hero" and _norm_pos(toks[i + 1]):
                hero_position = _norm_pos(toks[i + 1])
                break
        if hero_position is None:
            # Legacy compact form: "hero has 16bb +1 raise". Only accept
            # the seat when the stack phrase has no comma boundary.
            tail = toks[hero_idx + 1:]
            if len(tail) >= 3 and _clean_word(tail[0]) == "has" \
                    and _bb_number_with_unit(tail[1]) is not None \
                    and not tail[1].rstrip().endswith(','):
                hero_position = _norm_pos(tail[2])
    if hero_position is None and hero_hand:
        hand_idx = next(
            (i for i, tok in enumerate(toks)
             if _canon_hand_token(tok) == hero_hand), None)
        if hand_idx is not None:
            nearby = list(reversed(toks[max(0, hand_idx - 5):hand_idx]))
            nearby += toks[hand_idx + 1:hand_idx + 6]
            hero_position = next(
                (_norm_pos(tok) for tok in nearby if _norm_pos(tok)), None)
    out = {"hero_hand": hero_hand, "hero_position": hero_position}
    if effective is not None:
        out["effective_bb"] = float(effective)
    final_count = _FINAL_COUNT_RE.search(block)
    if final_count:
        out["players_at_table"] = int(
            final_count.group(1) or final_count.group(2))
    return out


def _extract_live_icm_metadata(block: str, hand: dict) -> dict:
    """Extract explicit ICM phase, average, and sparse named seat stacks."""
    low = block.partition("\n")[0].lower()
    final_count = _FINAL_COUNT_RE.search(low)
    ft_match = re.search(r"\bft([23])?\b", low)
    is_ft = bool(final_count or "final table" in low
                 or "決賽桌" in block or ft_match
                 or hand.get("phase") in {"FT", "FT2", "FT3"})
    is_bubble = bool(re.search(r"\bbubble\b|泡沫|正泡|軟泡|泡泡時間", low))
    if ("icm" not in low and not is_bubble and not is_ft
            and not _PCT_STAGE_RE.match(low)
            and hand.get("tournament_type") != "icm"):
        return {}

    remaining = int(final_count.group(1) or final_count.group(2)) \
        if final_count else None
    players = remaining or int(hand.get("players_at_table") or 8)
    order = POSITION_ORDERS.get(players)
    if not order:
        return {}

    out: dict = {"tournament_type": "icm"}
    if is_ft:
        out["phase"] = ("FT" + (ft_match.group(1) or "") if ft_match
                        else hand.get("phase") or "FT")
    else:
        percent = hand.get("players_remaining_percent")
        if is_bubble and percent is None:
            percent = 15.2
        pct_match = re.search(r"(\d+(?:\.\d+)?)\s*%", low)
        if pct_match:
            percent = float(pct_match.group(1))
        if percent is not None:
            out.update(players_remaining_percent=percent, phase=f"{percent:g}%")
    if hand.get("average_stack_bb") is not None:
        out["average_stack_bb"] = hand["average_stack_bb"]
    if remaining:
        out.update(players_remaining=remaining, players_at_table=remaining)
    avg_match = re.search(
        r"\b(?:avg|average)\s*(?:stack)?\s*(\d+(?:\.\d+)?)\s*bb\b"
        r"|均碼\s*(\d+(?:\.\d+)?)\s*bb",
        low,
        re.I,
    )
    if avg_match:
        out["average_stack_bb"] = float(avg_match.group(1) or avg_match.group(2))

    pos_token = r"(?:utg\+?1|utg\+?2|\+1|\+2|utg|lj|hj|co|btn|sb|bb)"
    explicit_stacks: dict[str, float] = {}
    for match in re.finditer(
        rf"(?<!\w)({pos_token})\b\s*(?:has|有|籌碼(?:量)?(?:是|為)?)?\s*"
        r"(\d+(?:\.\d+)?)\s*bb\b",
        low,
        re.I,
    ):
        pos = _norm_pos(match.group(1))
        if pos in order:
            explicit_stacks[pos] = float(match.group(2))
    for match in re.finditer(
        rf"\b(\d+(?:\.\d+)?)\s*bb\b\s*({pos_token})\b",
        low,
        re.I,
    ):
        if avg_match and avg_match.start() <= match.start() < avg_match.end():
            continue
        # "hero has 26bb hj has 37bb" names HJ's own stack after HJ;
        # 26bb belongs to hero, not to the following HJ token.
        if re.search(r"(?:\bhas|有|籌碼(?:量)?(?:是|為)?)\s*$", low[:match.start()]):
            continue
        pos = _norm_pos(match.group(2))
        if pos in order:
            explicit_stacks.setdefault(pos, float(match.group(1)))

    hero_pos = hand.get("hero_position")
    hero_stack = hand.get("effective_bb")
    hero_match = re.search(r"\bhero\s+(?:has|stack)\s+(\d+(?:\.\d+)?)\s*bb\b", low)
    if hero_match and hero_pos in order:
        explicit_stacks[hero_pos] = float(hero_match.group(1))
    # An explicit stack header is the source of truth. Do not retain model
    # guesses for seats absent from that header.
    stacks: list[float | None] = ([None] * players if explicit_stacks
        else list(hand.get("player_stacks") or [None] * players))
    for pos, stack in explicit_stacks.items():
        stacks[order.index(pos)] = stack
    if hero_pos in order and hero_stack and stacks[order.index(hero_pos)] is None:
        stacks[order.index(hero_pos)] = float(hero_stack)
    if any(stack is not None for stack in stacks):
        out["player_stacks"] = stacks
    return out


def _fmt_bb(value: float) -> str:
    return f"{round(float(value), 3):g}"
