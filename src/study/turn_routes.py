"""Exact postflop histories for repeatable HU turn studies."""

import re
from dataclasses import dataclass

from src.post_session.aggregate_report import valid_selection

_LEGACY = ("first", "core", "kings")
TIERS = (*_LEGACY, "families", "compare", "check-raise", "selected")
# Teaching contrasts to 9c, in study order. Hold the complete flop history
# fixed for each card. These are examples, not weighted texture averages.
COMPARISONS = {
    "Ad6s2h": ("6c", "Kd", "4h"),  # paired middle, high card, wheel completer
    "7d6c5c": ("Kd", "2h", "7s", "Ac"),  # overcard, low, pair, flush without the 9
    "Ks7d2h": ("7c", "Ac"),
    "Ks7s2s": ("As", "7c"),  # four spades vs paired flop
    "KhKdKc": ("Ks", "Ah"),
    "QhQd6h": ("6d", "Ah"),
    "Jh8h8d": ("Jc", "Ah"),
    "Th8d7c": ("8c", "Ac"),  # pair the middle card vs an overcard
    "Jh9d7c": ("8d", "Ac"),
    "KhTd5h": ("2h", "As"),
    "Ah6d4h": ("2h", "6c"),
    "Jd5h3h": ("Kh", "2c"),
    "9h7h3d": ("2h", "Ts"),
}
FLOPS = ("Ad6s2h", "7d6c5c")
KINGS = ("Ks7d2h", "Ks7s2s")

# For each board, the largest joint branch among non-all-in bets, measured
# before the caller acts. Include the OOP check when the IP player bets.
_CORE = {
    "c20-BTN": ("X-R3", "R1.8"),
    "c30-BTN": ("X-R3.15", "R1.9"),
    "c50-BTN": ("X-R2", "X-R3.35"),
    "c30-LJ": ("X-R1.15", "R1.9"),
    "c30-BB3": ("R4.5", "R4.5"),
    "c30-SB": ("R4", "X-R4"),
    "f80-co-btn": ("R4.45", "R11.1"),
    "f80-lj-sb": ("X-R4.6", "X-R4.6"),
    "limp": ("R1", "X-R2"),
    "iso": ("X-R2", "R6"),
    "hj": ("X-R1.35", "X-R2.2"),
    "hj3": ("X-R1.5", "X-R3.8"),
}
# The first wave must also preserve the older controlled-price comparisons.
# A bet and a bet after a check remain different even at the same price.
_FIRST = {
    "c30-BB3": ("R4.5", "X-R4.5"),
    "c30-SB": ("R2", "X-R2"),
    "c20-BTN": ("X-R1.8",),
    "c30-BTN": ("X-R1.9",),
    "c50-BTN": ("X-R2",),
    "c30-LJ": ("X-R1.9",),
}
# Same rainbow K72 and turn as the BTN depth comparisons. The last two
# routes are SB limp/call vs BB iso and HJ call vs BTN 3-bet.
_CHECK_RAISES = {
    "c20-BTN": "X-R1.1-R3.65-C",
    "c30-BTN": "X-R1.15-R3.8-C",
    "c50-BTN": "X-R1.2-R4-C",
    "c30-LJ": "X-R1.15-R3.8-C",
    "iso": "X-R2-R5.95-C",
    "hj3": "X-R3.8-R11.3-C",
}


@dataclass(frozen=True)
class Route:
    label: str
    board: str
    flop: str | None  # None defers the most likely called bet to verified raw data.
    turn: str = "9c"


def _legacy_routes():
    for label in ("f80-co-btn", "f80-lj-sb"):
        for board, price in zip(FLOPS, _CORE[label], strict=True):
            yield "first", Route(label, board, price + "-C")
    for label, prices in _FIRST.items():
        for board in FLOPS:
            for price in prices:
                yield "first", Route(label, board, price + "-C")
    for board in KINGS:
        yield "first", Route("c30-BTN", board, "X-R1.9-C")
        yield "first", Route("c30-BTN", board, "X-X")
    for board in reversed(FLOPS):
        for label in _CORE:
            yield "first", Route(label, board, "X-X")
    for label, prices in _CORE.items():
        for board, price in zip(FLOPS, prices, strict=True):
            yield "core", Route(label, board, price + "-C")
            yield "core", Route(label, board, "X-X")
    for label, price in (("c30-BTN", "1.15"), ("c20-BTN", "1.1"), ("c50-BTN", "1.2")):
        for board in KINGS:
            yield "kings", Route(label, board, "X-X")
            yield "kings", Route(label, board, f"X-R{price}-C")
            if label == "c30-BTN":
                yield "kings", Route(label, board, "X-R1.9-C")


def _planned(tiers, turns, flop_actions):
    for tier, route in _legacy_routes():
        if tier in tiers:
            yield route
    if "check-raise" in tiers:
        for label, line in _CHECK_RAISES.items():
            for card in turns or ("9c",):
                yield Route(label, "Ks7d2h", line, card)
    if not tiers.intersection(("families", "compare")):
        return
    for label in sorted(_CORE, key=lambda key: key != "c30-BTN"):
        for board, contrasts in COMPARISONS.items():
            cards = []
            if "families" in tiers:
                cards.extend(turns or ("9c",))
            if "compare" in tiers and label == "c30-BTN":
                cards.extend(turns or contrasts)
            for card in cards:
                for line in flop_actions or ("X-X", None):
                    yield Route(label, board, line, card)


def valid_flop(line):
    price = r"R[0-9]+(?:\.[0-9]+)?"
    return line == "X-X" or bool(re.fullmatch(rf"(?:X-(?:{price}-)?)?{price}-C", line))


def routes(*, tiers=(), lines=(), boards=(), branch=None, turns=(), flop_actions=()):
    """Default to the reviewed historical waves. Extra cards require an explicit tier."""
    tiers = set(tiers or _LEGACY)
    custom = "selected" in tiers
    if (
        tiers - set(TIERS)
        or (not custom and set(lines) - _CORE.keys())
        or (not custom and set(boards) - COMPARISONS.keys())
        or branch not in (None, "call", "xx")
        or ((turns or flop_actions) and tiers.intersection(_LEGACY))
        or (flop_actions and "check-raise" in tiers)
        or any(not re.fullmatch("[AKQJT2-9][cdhs]", card) for card in turns)
        or any(not valid_flop(line) for line in flop_actions)
        or any(branch and (branch == "xx") != (line == "X-X") for line in flop_actions)
    ):
        raise ValueError("Unknown or incompatible turn follow-up selector")
    if custom:
        # A hand-picked board does not imply that every family is published.
        # Verify the exact opening pair and each price during the replay.
        if (
            len(tiers) != 1
            or not lines
            or len(boards) != 1
            or not valid_selection("", boards)
            or not flop_actions
        ):
            raise ValueError("Select lines, one flop and explicit flop actions")
        planned = (
            Route(label, boards[0], line, card)
            for label in lines
            for line in flop_actions
            for card in turns or ("9c",)
        )
    else:
        planned = _planned(tiers, turns, flop_actions)
    selected = dict.fromkeys(
        r
        for r in planned
        if (not lines or r.label in lines)
        and (not boards or r.board in boards)
        and (not branch or (branch == "xx") == (r.flop == "X-X"))
    )
    if not selected:
        raise ValueError("No matching turn follow-ups")
    for r in selected:
        if r.turn in r.board:
            raise ValueError(f"Blocked turn {r.turn} on {r.board}")
    return list(selected)
