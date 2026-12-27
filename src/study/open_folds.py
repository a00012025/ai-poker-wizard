"""Isolate the uncontested part of a short-stacked UTG+1 shove.

There is no need to simulate a showdown or invent a multiway calling
strategy. The complement of six folds includes *every* called outcome.
Use a common deal at all eight stacks so a changing strategy, not a
different deck, accounts for paired changes.
"""

from math import hypot, isclose

import numpy as np

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CARD_INDEX, _CLASS_INDICES, _COMBO_HANDS, _COMBO_INDEX
from src.study.bunching import _check, _strategy

DEPTHS = range(2, 10)
HANDS = ("22", "K9o", "98s", "T8s", "A7o", "A5o", "A6o")
BATCHES = 48
SIZE = 100_000


def _policies(nodes, depth):
    opener = f"c{depth}-UTG+1"
    game = "MTTGeneral" if depth <= 7 else "MTTMRonlyGeneral"
    stacks = [depth] * 8
    _check(nodes[opener], "UTG+1", "F", 2.5, game, stacks)
    _strategy(nodes[opener], "RAI")
    early = f"c{depth}-UTG"
    _check(nodes[early], "UTG", "", 2.5, game, stacks)
    folds = [_strategy(nodes[early], "F")]
    if nodes[opener]["parent"] != early:
        raise ValueError("Unexpected opening position")
    for i, seat in enumerate(POSITION_ORDER[2:]):
        key = f"c{depth}-BB-UTG+1" if seat == "BB" else f"d{depth}-UTG+1-{seat}-2jam"
        node = nodes[key]
        _check(node, seat, "F-RAI" + "-F" * i, 2.5 + depth, game, stacks)
        if node["parent"] != opener or {a["code"] for a in node["actions"]} != {"F", "C"}:
            raise ValueError(f"Wrong shove at {key}")
        folds.append(_strategy(node, "F"))
    return folds


def _tables(profiles):
    weights = np.zeros((7, 52, 52, len(profiles)))
    for stack, profile in enumerate(profiles):
        if len(profile) != 7:
            raise ValueError("Need UTG and all six remaining seats")
        for seat, policy in enumerate(profile):
            for (a, b), name in zip(_COMBO_INDEX, _COMBO_HANDS, strict=True):
                i, j = _CARD_INDEX[a], _CARD_INDEX[b]
                weights[seat, i, j, stack] = weights[seat, j, i, stack] = policy[name]
    return weights


def _deal(rng, deck, size, reference):
    rows = np.arange(size)
    cards = np.broadcast_to(deck[:, None], (50, size)).copy()
    if reference:
        # Independent full shuffles, using a separate stream.
        return rng.permuted(cards, axis=0)[:14]
    # Partial Fisher-Yates. Once drawn, a card cannot be given to a later seat.
    for i in range(14):
        j = rng.integers(i, 50, size)
        cards[i], cards[j, rows] = cards[j, rows], cards[i].copy()
    return cards[:14]


def estimate(profiles, hand, *, batches=BATCHES, size=SIZE, reference=False):
    known = _COMBO_INDEX[_CLASS_INDICES[hand][0]]
    deck = np.array([i for c, i in _CARD_INDEX.items() if c not in known], dtype=np.uint8)
    rng = np.random.default_rng(919181 if reference else 271828)
    weights = _tables(profiles)
    numerators, denominators = [], []
    for _ in range(batches):
        cards = _deal(rng, deck, size, reference)
        joint = weights[0, cards[0], cards[1]]
        denominators.append(joint.mean(axis=0))
        for seat in range(1, 7):
            joint *= weights[seat, cards[seat * 2], cards[seat * 2 + 1]]
        numerators.append(joint.mean(axis=0))

    # Condition on the observed UTG fold. The same prior multiplies both
    # terms. Their within-batch covariance belongs in the error estimate.
    denominator = np.mean(denominators, axis=0)
    if np.any(denominator == 0):
        raise ValueError("UTG cannot fold in the sample")
    ratio = np.mean(numerators, axis=0) / denominator
    residual = np.asarray(numerators) - ratio * np.asarray(denominators)
    half = 1.96 * residual.std(ddof=1, axis=0) / (denominator * batches**.5)
    return list(zip(ratio.tolist(), half.tolist(), strict=True))


def verify(result, other):
    for (p, width), (q, margin) in zip(result, other, strict=True):
        if not isclose(p, q, abs_tol=3 * hypot(width, margin)):
            raise ValueError("Uncontested pots differ across sampled deals")


def opening_study(nodes, *, cross_check):
    profiles = [_policies(nodes, d) for d in DEPTHS]
    data = {"deals": BATCHES * SIZE, "hands": {}}
    for hand in HANDS:
        result = estimate(profiles, hand)
        if cross_check:
            verify(result, estimate(profiles, hand, reference=True))
        data["hands"][hand] = {
            d: {"win": round(p, 7), "margin": round(m, 7)}
            for d, (p, m) in zip(DEPTHS, result, strict=True)
        }
    return data
