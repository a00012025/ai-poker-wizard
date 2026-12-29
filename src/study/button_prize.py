"""ICM finish probabilities for BTN facing a 3bet or a shove.

Only the eight players at this table post antes. Other tables stay as listed
in the local catalogue. The output assumes no payout schedule or future play.
"""

from itertools import accumulate
from math import cos, exp, expm1, fsum, isfinite, pi

from src.study.bubble_showdown import COVERED_STACKS, SYMMETRIC_STAGES
from src.study.bunching import BUBBLE_GAME
from src.study.icm import bubble_fields, configurations, outside_stacks

CUTOFFS = (150, 100, 27, 8, 3, 1)


def _endings(button, small, big):
    """Triples in seat order. No odd-chip correction in continuous bb."""
    for blind, raise_to, dead in (("SB", 4, 1), ("BB", 4.5, 0.5)):
        pot = 1 + dead + 2 + raise_to
        called = 1 + dead + 2 * button
        for action in "fswlt":
            if action == "f":  # BTN folds to the 3bet
                end = button - 2
            elif action == "s":  # the blind folds to the shove
                end = button - 2 + pot
            else:  # BTN wins, loses or ties after getting called
                end = called * {"w": 1, "l": 0, "t": 0.5}[action]
            remaining = button + small + big + 1 - end
            sb = small - dead if blind == "BB" else remaining - (big - dead)
            yield (blind, action), [end, sb, remaining - sb]


def _gauss():
    """32-point Gauss-Legendre rule. Generate each positive root and its mirror."""
    n = 32
    for i in range(1, n // 2 + 1):
        x = cos(pi * (i - 0.25) / (n + 0.5))
        for _ in range(20):
            a, b = 1, x
            for j in range(2, n + 1):
                a, b = b, ((2 * j - 1) * x * b - (j - 1) * a) / j
            derivative = n * (a - x * b) / (1 - x * x)
            step = b / derivative
            if abs(step) < 2e-16:
                break
            x -= step
        else:
            raise ArithmeticError("Gauss-Legendre root did not converge")
        weight = 2 / ((1 - x * x) * derivative**2)
        yield x, weight
        yield -x, weight


def _grid(total, shortest):
    # Resolve even the first finish at scale 1/total. Each hero's omitted
    # mass beyond 48/shortest is bounded by exp(-48).
    rule = list(_gauss())
    left, right, stop = 0, 1 / total, 48 / shortest
    while left < stop:
        half = (right - left) / 2
        for x, w in rule:
            yield left + (1 + x) * half, w * half
        left, right = right, min(2 * right, stop)


def _rank_cdf(common, t):
    """P(fewer than k common rivals finish before time t), indexed by k."""
    p = [1.0] + [0.0] * len(common)
    for n, stack in enumerate(common, 1):
        behind, ahead = exp(-stack * t), -expm1(-stack * t)
        for j in range(n, 0, -1):
            p[j] = p[j] * behind + p[j - 1] * ahead
        p[0] *= behind
    return list(accumulate(p, initial=0.0)) + [1.0]


def stage_odds(common, endings, cutoffs):
    """Exact ICM model with deterministic numerical quadrature.

    Independent exponential times with rates equal to stack sizes select
    each successive finisher in proportion to chips (memorylessness).
    Given BTN's time, the number finishing ahead is Poisson-binomial.
    Compute it once per time for the fixed players, then add zero, one
    or both blinds for each ending. A busted BTN finishes last. A busted
    blind has zero rate and therefore never finishes ahead of BTN.
    """
    if not all(isfinite(x) and x > 0 for x in common):
        raise ValueError("Invalid opposing stacks")
    if not all(1 <= k < len(common) + 3 for k in cutoffs):
        raise ValueError("Expected cutoffs before last place")
    active = []
    result = [[0.0] * len(cutoffs) for _ in endings]
    for row, (btn, sb, bb) in zip(result, endings, strict=True):
        if min(sb, bb, btn) < 0 or (btn, sb, bb).count(0) > 1 or not isfinite(btn + sb + bb):
            raise ValueError("Invalid BTN or blind ending")
        if btn:
            active.append((row, btn, sb, bb))
    if not active:
        return result
    total = fsum(common) + max(map(fsum, endings))
    for t, weight in _grid(total, min(v[1] for v in active)):
        cdf = _rank_cdf(common, t)
        for row, btn, sb, bb in active:
            mass = weight * btn * exp(-btn * t)
            s, b = exp(-sb * t), exp(-bb * t)
            zero, one, two = s * b, s * (1 - b) + b * (1 - s), (1 - s) * (1 - b)
            for j, k in enumerate(cutoffs):
                row[j] += mass * (
                    zero * cdf[k] + one * cdf[k - 1] + two * cdf[max(k - 2, 0)]
                )
    return result


def _result(end, probs):
    return {
        "end": end,
        "top": {str(k): round(p, 12) for k, p in zip(CUTOFFS, probs, strict=True)},
    }


def study(catalog):
    matching = [
        row
        for row in configurations(catalog, include_ids={"t11618"})
        if row[0]["id"] == "t11618"
    ]
    if len(matching) != 1:
        raise ValueError("Expected exactly one visible t11618 table")
    table, family, mode = matching[0]
    if (
        family["name"] != BUBBLE_GAME
        or float(family["info"]["ante"]) != 0.125
        or table["remaining"] != 152
        or table["field"] != 1000
        or table["stacks"] != COVERED_STACKS
    ):
        raise ValueError("Wrong button game or stack order")
    common = outside_stacks(table, mode) + table["stacks"][:5]
    states = dict(_endings(*table["stacks"][5:]))
    odds = stage_odds(common, list(states.values()), CUTOFFS)
    report = {"SB": {}, "BB": {}}
    for ((seat, code), end), probs in zip(states.items(), odds, strict=True):
        report[seat][code] = _result(end, probs)
    return report

def symmetric_race(catalog):
    """BTN opens 2bb and faces a 20bb reshove. Other tables stay constant."""
    expected = {f"t{tid}": (stage, game) for stage, (tid, game) in SYMMETRIC_STAGES.items()}
    # Validate all eight antes, the total population, and a common payout ID.
    bubble_fields(catalog, expected.keys())
    states = {
        "fold": [18, 19.5, 23.5],
        "win": [41.5, 19.5, 0],
        "split": [20.75, 19.5, 20.75],
        "loss": [0, 19.5, 41.5],
    }
    report = {}
    for table, family, mode in configurations(catalog, include_ids=expected):
        if table["id"] not in expected:
            continue
        stage, game = expected[table["id"]]
        left = 250 if stage == "PCT25" else 152
        if family["name"] != game or table["stacks"] != [20] * 8 or table["remaining"] != left:
            raise ValueError("Wrong symmetric BTN game or stack sizes")
        common = outside_stacks(table, mode) + table["stacks"][:5]
        odds = stage_odds(common, list(states.values()), CUTOFFS)
        report[stage] = {
            code: _result(end, probs)
            for (code, end), probs in zip(states.items(), odds, strict=True)
        }
    return report
