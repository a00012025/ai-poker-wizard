"""Independent preflop all-in estimates. No game tree or player data."""

from src.solver.range_image import _hand_name

TRIALS = 250000


def hands():
    return [_hand_name(r, c) for r in range(13) for c in range(13)]


def square(lower):
    n = len(lower)
    result = [[5000] * n for _ in range(n)]
    for i, row in enumerate(lower):
        for j, x in enumerate(row):
            result[i][j] = x
            result[j][i] = 10000 - x
    return result


def simulate(i):
    import eval7

    names = hands()
    hero = eval7.HandRange(names[i]).hands[0][0]
    result = []
    for j, other in enumerate(names[:i]):
        legal = [
            (holding, w)
            for holding, w in eval7.HandRange(other).hands
            if not set(hero).intersection(holding)
        ]
        eval7.xorshift_rand.seed(20261219 + i * 169 + j)
        equity = eval7.py_hand_vs_range_monte_carlo(hero, legal, [], TRIALS)
        result.append(round(equity * 10000))
    return result
