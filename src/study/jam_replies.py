"""Big blind jams against two live opponents after five folds.

The first reply is the original raiser's. The other player's reply
depends on it. Hold initial ranges constant across both decisions.
"""

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from math import fsum, isfinite

from src.study.bunching import compiled
from src.study.button_cold import simulate as responses
from src.study.button_reshove import chip_reply_ranges
from src.study.button_three import run_samples


@dataclass
class Ranges:
    folds: list[dict[str, float]]
    opener: dict[str, dict[str, float]]
    second: dict[str, dict[str, dict[str, float]]]
    differences: dict[str, dict[str, list[float]]]


def observed(nodes, first, code, last, differences):
    """Only reconstruct a whole jam when both replies cover all live holdings."""
    split, missing, differences[last] = chip_reply_ranges(
        nodes[first], code, nodes[last]
    )
    if any(missing.values()):
        raise ValueError(f"Cannot infer an unobserved response at {last}")
    return split


@dataclass(frozen=True)
class JamPrice:
    current: float
    cost: float
    pots: dict[str, float]

    def ledger(self, fold, both, only_second_folds, share):
        """Net chips from BB's decision. The posted blind is already in the pot."""
        mass = {
            "FF": both,
            "FC": fold - both,
            "CF": only_second_folds,
            "CC": 1 - fold - only_second_folds,
        }
        if share.keys() != self.pots.keys() or any(
            not isfinite(p) or not 0 <= p <= 1
            for p in (*mass.values(), *share.values())
        ):
            raise ValueError("Invalid branch mass or showdown share")
        gain = {
            "FF": self.current,
            **{k: pot * share[k] - self.cost for k, pot in self.pots.items()},
        }
        net = fsum(p * gain[k] for k, p in mass.items())
        return {"mass": mass, "gain": gain, "ev": net}


def _weights(game, hero, batches, per_batch, seed, exe):
    # 'bothLower' counts the intersection of the two FIRST slots.
    # Exchange opener slots on the second pass to count the opener calling and second player folding.
    passes = {}
    for i, (action, other) in enumerate([("F", "C"), ("C", "F")]):
        second = game.second[action]
        missing = dict.fromkeys(second["F"], 0.0)
        passes[action] = responses(
            [game.opener[action], game.opener[other], missing],
            [second["F"], second["C"], missing],
            game.folds,
            hero=hero,
            batches=batches,
            per_batch=per_batch,
            seed=seed + i,
            exe=exe,
        )
    return passes


def _price(chips, passes, kind, shares):
    f, c = (passes[a][kind] for a in ("F", "C"))
    return chips.ledger(f["buttonFold"], f["bothLower"], c["bothLower"], shares)


def _showdown(game, hero, line):
    # With only one caller, put the folded opponent in the ignored rank slot.
    opener, second = game.opener[line[0]], game.second[line[0]][line[1]]
    dead, live = (second, opener) if line == "CF" else (opener, second)
    return {
        "hero": hero,
        "button": dead,
        "small": live,
        "folds": game.folds,
        "response": "C" if line == "CC" else "F",
        "main_only": True,
    }


def evaluate(
    game,
    heroes,
    chips,
    *,
    samples,
    batches,
    per_batch,
    seed,
    checks=None,
    sensitivity_hands=(),
):
    """Evaluate branch weights and shares with separate deal streams.

    Reuse draws only for sensitivity to measured reach with fixed policies.
    """
    checks = checks or {}
    with compiled("button_cold") as exe:

        def work(pair):
            model, i = pair
            return _weights(model, heroes[i], batches, per_batch, seed + 2 * i, exe)

        with ThreadPoolExecutor(max_workers=3) as pool:
            weights = list(pool.map(work, ((game, i) for i in range(len(heroes)))))
            compare = [(hero, key) for hero in sensitivity_hands for key in checks]
            extra = [(checks[key], heroes.index(h)) for h, key in compare]
            sensitivity = dict(zip(compare, pool.map(work, extra), strict=True))

    jobs = [_showdown(game, h, line) for h in heroes for line in chips.pots]
    results = iter(run_samples(jobs, samples, seed + 2 * len(heroes)))
    hands = {}
    for hero, branch in zip(heroes, weights, strict=True):
        deals = {line: next(results) for line in chips.pots}
        hands[hero] = {}
        for kind in ("base", "folded"):
            f, c = (branch[a][kind] for a in ("F", "C"))
            shares = {k: v[kind]["main"] for k, v in deals.items()}
            hands[hero][kind] = {
                **_price(chips, branch, kind, shares),
                "share": shares,
                "margin95": {
                    "F": f["margin95"]["buttonFold"],
                    "FF": f["margin95"]["bothLower"],
                    "CF": c["margin95"]["bothLower"],
                    "share": {k: v[kind]["margin95"]["main"] for k, v in deals.items()},
                },
            }
    for (hero, source), passes in sensitivity.items():
        row = hands[hero]["folded"]
        price = _price(chips, passes, "folded", row["share"])
        row.setdefault("reweighted", {})[source] = price["ev"]
    return hands
