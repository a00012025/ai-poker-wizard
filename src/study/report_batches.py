"""Published HU report order. Each route reserves the OOP then the IP file."""

from itertools import combinations

from src.hands.position_constants import POSITION_ORDER
from src.study.matchups import DEPTH_TARGETS

EXTRA_DEPTHS = (40, 60, 100, 25, 35, 17, 14, 12, 10, 6, 7, 8, 9)
DEPTH_ROUTES = tuple(
    (depth, op, df, pot)
    for (op, df), pot in DEPTH_TARGETS.items()
    for depth in EXTRA_DEPTHS
)
# Each batch has its own stable file numbers. Keep the two BB defence
# comparisons adjacent at every depth, then isolate SB's 3bets at 25bb.
POSITION_ROUTES = (
    (10, "UTG", "BB", "SRP"),
    *(
        (depth, op, "BB", "SRP")
        for depth in (12, 14, 17, 25, 35, 40, 60, 100)
        for op in ("UTG", "CO")
    ),
    *((25, op, "SB", "3bet") for op in ("UTG+1", "LJ", "CO", "BTN")),
    (35, "CO", "BB", "3bet"),
    (60, "HJ", "BB", "3bet"),
    (40, "HJ", "BB", "3bet"),
    (100, "BTN", "BB", "3bet"),
    (100, "BTN", "BB", "4bet"),
)


def _coverage():
    """Keep file numbers stable as more hands and reports become available."""
    deep = (35, 40, 60, 100)
    middle = ("UTG+1", "LJ", "HJ")
    seats = POSITION_ORDER[:6]
    comparisons = (
        ("HJ", "BTN"),
        ("CO", "BTN"),
        ("LJ", "BTN"),
        ("UTG", "BTN"),
        ("HJ", "SB"),
        ("CO", "SB"),
    )

    # 001–108. Both players have full preflop detail at these decisions.
    for depth in (10, 12, 14, 17, 25):
        for op in middle:
            yield depth, op, "BB", "SRP"
    yield 25, "HJ", "SB", "SRP"
    yield 25, "HJ", "SB", "3bet"
    yield 25, "CO", "SB", "SRP"
    for depth in deep:
        for op in middle:
            yield depth, op, "BB", "SRP"
    for op, caller in comparisons:
        for depth in deep:
            yield depth, op, caller, "SRP"

    # 109–208. Pair the blinds first, then compare the same BB against the field.
    for depth in deep:
        for pot in ("3bet", "4bet"):
            yield depth, "SB", "BB", pot
    for op in seats:
        yield 25, op, "BB", "3bet"
    yield 25, "UTG", "SB", "3bet"
    for op in ("CO", "BTN"):
        yield 17, op, "BB", "3bet"
    for depth in (100, 60, 35, 40):
        for op in seats:
            if (depth, op, "BB", "3bet") in POSITION_ROUTES:
                continue
            yield depth, op, "BB", "3bet"
            if depth >= 60:
                yield depth, op, "BB", "4bet"
    yield 40, "HJ", "BB", "4bet"
    for seat in ("BB", "SB"):
        yield 17, "UTG", seat, "3bet"

    # 209–330. Other flats with known folds after the caller.
    for op, caller in combinations(POSITION_ORDER[:-1], 2):
        if (op, caller) not in comparisons:
            for depth in deep:
                yield depth, op, caller, "SRP"
    yield 14, "BTN", "SB", "SRP"


BATCH_ROUTES = {
    "depth-examples": DEPTH_ROUTES,
    "position-comparisons": POSITION_ROUTES,
    "coverage": tuple(_coverage()),
}
