"""Recognize poker hand notation in coach tool queries."""
import re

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


def hero_hand(hand_context: dict) -> str | None:
    """Prefer the original suits over the normalized hand class."""
    raw = (hand_context.get("hand") or {}).get("hero_hand")
    if raw and COMBO_PATTERN.fullmatch(raw):
        return raw
    return hand_context.get("hero_hand")
