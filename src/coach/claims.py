"""Recognize poker hand notation and verify coach claims against solver evidence."""
from dataclasses import dataclass, field
from itertools import combinations
import re

from src.solver import strategy as solver_strategy


@dataclass
class Verdict:
    ok: bool
    violations: list[str] = field(default_factory=list)


_RANKS_ASC = "23456789TJQKA"
# class token: two ranks + optional s/o  (AKs, AJo, 66, KT). Case-insensitive so
# lowercase user hands ('jj', 'ato', 'a9o') are caught too.
CLASS_PATTERN = re.compile(r"\b([2-9TJQKA])([2-9TJQKA])([so])?\b", re.IGNORECASE)
# specific combo: two full cards  (AhKh, 9d8d, ah7h)
COMBO_PATTERN = re.compile(r"\b([2-9TJQKA][cdhs])([2-9TJQKA][cdhs])\b", re.IGNORECASE)


def _num_adjacent(text: str, start: int, end: int) -> bool:
    """True if the match touches a digit/'.'/'%' — i.e. it's part of a number.

    Guards against '88%' -> '88', '2.75' -> '75', '29%' -> '29', etc.
    """
    before = text[start - 1] if start > 0 else ""
    after = text[end] if end < len(text) else ""
    if before.isdigit() or before == ".":
        return True
    if after in ("%", "％", ".") or after.isdigit():
        return True
    # Bare numeric metrics such as "percentile 94" and "equity 80" are not
    # poker classes.  The narrator may omit the percent sign even though the
    # evidence card includes it, so use the immediately preceding label too.
    prefix = text[max(0, start - 28):start]
    if re.search(
        r"(?:percentile|equity|頻率|比例|佔|占|combos?|組合|pp)"
        r"\s*(?:是|為|约|約|达|達|=|:)?\s*$",
        prefix,
        re.I,
    ):
        return True
    suffix = text[end:end + 24]
    return bool(re.match(r"\s*%?\s*(?:percentile|equity|頻率|比例|pp)\b", suffix, re.I))


def extract_combo_tokens(text: str) -> set[str]:
    """Class and combo patterns are disjoint because both require word boundaries."""
    if not text:
        return set()
    out = {a.capitalize() + b.capitalize() for a, b in COMBO_PATTERN.findall(text)}
    for m in CLASS_PATTERN.finditer(text):
        if _num_adjacent(text, m.start(), m.end()):
            continue
        r1, r2, suffix = m.group(1), m.group(2), m.group(3) or ""
        raw = m.group(0)
        # Lowercase two-DIFFERENT-rank tokens with no s/o suffix are almost
        # always English filler ('at the turn', 'as'), not a hand — skip them.
        # Pairs ('jj'), suffixed ('ato'), and any uppercase form are real.
        if raw.islower() and r1.lower() != r2.lower() and not suffix:
            continue
        out.add(r1.upper() + r2.upper() + suffix.lower())
    return out


def canonical_forms(token: str) -> set[str]:
    """All written forms of a hand token for whitelist matching.

    Normalizes rank order so 'TK'->'KT'; a specific combo also yields its class.
    """
    t = (token or "").strip()
    combo = COMBO_PATTERN.fullmatch(t)
    if combo:
        a, b = (card.capitalize() for card in combo.groups())
        return {a + b, b + a, solver_strategy._combo_to_hand_name(a, b)}
    hand = CLASS_PATTERN.fullmatch(t)
    if not hand:
        return {t} if t else set()
    ranks = "".join(sorted(t[:2].upper(), key=_RANKS_ASC.index, reverse=True))
    return {ranks, ranks + t[2:].lower()}


def hero_hand(hand_context: dict) -> str | None:
    """Prefer the original suits over the normalized hand class."""
    raw = (hand_context.get("hand") or {}).get("hero_hand")
    if raw and COMBO_PATTERN.fullmatch(raw):
        return raw
    return hand_context.get("hero_hand")


def _expand_range_tokens(text: str) -> set[str]:
    """Expand compressed range notation into its member class tokens.

    The initial-verdict whitelist is built from the solver TEXT, which uses
    compressed notation ('Q2s-Q4s', '22+', 'A2s+'). A coach reading such a
    range may legitimately name an interior member (Q3s) that never appears
    verbatim — without expansion those become false-positive violations."""
    out: set[str] = set()
    for m in re.finditer(
            r"\b([2-9TJQKA])([2-9TJQKA])(s|o)?\s*-\s*([2-9TJQKA])([2-9TJQKA])(s|o)?\b",
            text):
        h1, k1, s1, h2, k2, s2 = m.groups()
        s1, s2 = s1 or "", s2 or ""
        if h1 == k1 and h2 == k2 and not s1 and not s2:        # pair run 22-66
            lo, hi = sorted((_RANKS_ASC.index(h1), _RANKS_ASC.index(h2)))
            out |= {_RANKS_ASC[i] * 2 for i in range(lo, hi + 1)}
        elif h1 == h2 and s1 == s2 and s1:                     # kicker run Q2s-Q4s
            lo, hi = sorted((_RANKS_ASC.index(k1), _RANKS_ASC.index(k2)))
            out |= {h1 + _RANKS_ASC[i] + s1 for i in range(lo, hi + 1)}
    for m in re.finditer(r"\b([2-9TJQKA])([2-9TJQKA])(s|o)?\+", text):
        h, k, s = m.groups()
        if h == k and not s:                                   # pair plus 22+
            out |= {_RANKS_ASC[i] * 2
                    for i in range(_RANKS_ASC.index(h), len(_RANKS_ASC))}
        elif s and h != k:                                     # kicker plus A2s+
            hi_i, lo_i = _RANKS_ASC.index(h), _RANKS_ASC.index(k)
            if lo_i < hi_i:
                out |= {h + _RANKS_ASC[i] + s for i in range(lo_i, hi_i)}
    return out


def initial_verdict_facts(source_texts: list[str], hand_context: dict) -> set[str]:
    """Allow the supplied solver evidence and hero hand, including compressed ranges."""
    allowed: set[str] = set()
    for t in source_texts:
        if not t:
            continue
        allowed |= extract_combo_tokens(t)
        allowed |= _expand_range_tokens(t)
    hero = hero_hand(hand_context)
    if hero:
        allowed |= extract_combo_tokens(hero)
    return allowed


def verify_claims(prose: str, facts: set[str], board: str) -> Verdict:
    cards = {board[i:i + 2] for i in range(0, len(board or "") - 1, 2)}
    allowed = {form for token in facts for form in canonical_forms(token)}
    allowed.update(cards)
    for a, b in combinations(cards, 2):
        allowed.update(canonical_forms(a + b))
    violations = [tok for tok in extract_combo_tokens(prose)
                  if not canonical_forms(tok) & allowed]
    return Verdict(ok=not violations, violations=violations)
