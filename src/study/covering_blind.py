"""BB faces SB's 34bb shove over 10bb at 180 left in a thousand-player PKO.

The point estimates condition on known shoves. A second stratum holds all
the SB combinations that opened to 5bb but have no published response.
Its weight, relative to the observed shoves, bounds their influence even
if every one shoves. No BB hand is selected on its own call probability.
"""

from dataclasses import replace
from math import fsum, hypot, isclose

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES, _COMBO_INDEX
from src.study.blind_reraise import _after_action
from src.study.bunching import (
    BUBBLE_180_PKO_GAME,
    Profile,
    _check,
    _seat_study,
    _strategy,
    _validate_jam,
)

FOLDS = ["k10088-" + seat for seat in POSITION_ORDER[:6]]
OPEN = "k10088-SB"
RAISE = "k10088-BB-SB"
JAM = "response-10088-R5-R10"
DECISION = "response-10088-push"
HANDS = ("Q9o", "K5o", "K9o", "A7o", "ATs", "AJs")
STACKS = [22, 26, 28, 38, 24, 32, 36, 34]
BOUNTIES = [3.668, 4.585, 4.585, 6.419, 3.668, 4.585, 5.502, 5.502]


def profile(nodes):
    history = ["F"] * 6 + ["R5", "R10", "R34"]
    seats = [*POSITION_ORDER, "SB", "BB"]
    pots = [2.5] * 7 + [7, 16, 45]
    parent = None
    for i, key in enumerate([*FOLDS, OPEN, RAISE, JAM, DECISION]):
        n = nodes.get(key)
        if (
            not n
            or n["parent"] != parent
            or n["stage"] != "BUBBLE180PT"
            or n["bounties"] != BOUNTIES
        ):
            raise ValueError(f"Unexpected 180-player PKO line at {key}")
        _check(n, seats[i], "-".join(history[:i]), pots[i], BUBBLE_180_PKO_GAME, STACKS)
        parent = key
    _validate_jam(nodes, JAM, DECISION, HANDS, "R34")
    folds = [_strategy(nodes[k], "F") for k in FOLDS]
    opened = _strategy(nodes[OPEN], "R5", include_reach=True)
    raised = _strategy(nodes[RAISE], "R10", include_reach=True)
    shoves, missing = _after_action(nodes[JAM], "R34", opened)
    _, missing_bb = _after_action(nodes[DECISION], "C", raised)
    if not all(raised[h] for h in HANDS):
        raise ValueError("No BB reach at 10bb")
    # Both sources omit tiny earlier raises. Never silently change the support
    # if a future export omits another class or restores a missing response.
    unknown = {h: p if h not in nodes[JAM]["hands"] else 0.0 for h, p in opened.items()}
    if (
        len(nodes[JAM]["hands"]) != 101
        or len(nodes[DECISION]["hands"]) != 27
        or not isclose(missing, 0.0952)
        or not isclose(missing_bb, 0.0608)
        or not any(shoves.values())
    ):
        raise ValueError("Unexpected coverage of the two blind replies")
    return Profile("SB", JAM, DECISION, 69, [], [], shoves, folds), unknown, missing_bb


def _mass(weights, hero=None):
    blocked = set(_COMBO_INDEX[_CLASS_INDICES[hero][0]]) if hero else set()
    return fsum(
        p
        for h, p in weights.items()
        if p
        for i in _CLASS_INDICES[h]
        if blocked.isdisjoint(_COMBO_INDEX[i])
    )


def sensitivity(hero, known, unknown, result, absent):
    """Worst-case intervals are separate from Monte Carlo error.

    Counts after card removal are exact for these ranges. For a six-fold
    share multiply each by its own estimated fold probability. Independent
    streams give the delta-method margin for this ratio. No assumption
    about how often the missing classes shove is needed: allowing all of
    them to enter and award BB zero or one covers every mixture.
    """
    m, u = _mass(known, hero), _mass(unknown, hero)
    present = result["reach"]
    a, b = present["rate"], absent["rate"]
    if min(m, u, a, b) <= 0:
        raise ValueError("Both reach estimates must be positive")
    raw = u / (m + u)
    folded = u * b / (m * a + u * b)
    margin = folded * (1 - folded) * hypot(present["margin"] / a, absent["margin"] / b)

    def bounds(equity, fraction):
        low = equity * (1 - fraction)
        return [low, low + fraction]

    return {
        "knownCombos": m,
        "missingCombos": u,
        "baseShare": raw,
        "baseBounds": bounds(result["base"], raw),
        "foldedShare": folded,
        "shareMargin": margin,
        "foldedBounds": bounds(result["steps"][-1]["equity"], folded),
        "missingReach": absent,
    }


def study(nodes, *, batches=128, per_batch=80_000, seed=100883400, verify=False):
    spot, unknown, missing_bb = profile(nodes)

    def replay(case, start):
        return _seat_study(
            case,
            HANDS,
            FOLDS,
            24,
            batches,
            per_batch,
            start,
            verify,
            opener=OPEN,
            track_splits=True,
            track_composition=True,
            track_mass=True,
        )

    output = replay(spot, seed)
    # Reserve the second block of seeds for the independent direct check.
    other = replay(replace(spot, shoves=unknown), seed + 2 * len(HANDS))
    for h, result in output["hands"].items():
        absent = other["hands"][h]["reach"]
        result["sensitivity"] = sensitivity(h, spot.shoves, unknown, result, absent)
    return {
        **output,
        "raise": RAISE,
        "combos": _mass(spot.shoves),
        "missingCombos": _mass(unknown),
        "missingHands": {
            h: round(p * len(_CLASS_INDICES[h]), 6) for h, p in unknown.items() if p
        },
        "missingBB": round(missing_bb, 6),
    }
