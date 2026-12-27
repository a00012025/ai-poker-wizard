"""Three-way chip EV checks after a min-open, SB flat and BB shove.

At 8bb both opponents call every time in the public strategy. Thus we can
value even a BB shove the equilibrium does not take. At 9bb we condition on
UTG calling, fix SB's cards and ask what a final call would return. Never
filter a fixed hand by the probability of the action being evaluated.

button_three deals the two live opponents jointly and optionally removes
the five folded hands using the policies at the actual decision points.
Everyone matches the same amount. The 1bb ante is in the pot already.
The reported margins only quantify sampling error, not policy rounding.
"""

from dataclasses import dataclass

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import _check, _strategy
from src.study.button_three import SAMPLES, final_choice, run_samples

SEED = 80925028
OPENERS = {8: "CO", 9: "UTG"}
HEROES = {
    (8, "BB"): ("JTs", "QTs", "Q8s", "K9s", "A3o"),
    (8, "SB"): ("K9s", "K6s", "QTs", "Q8s", "JTs"),
    (9, "SB"): ("A8s", "QJs", "KJs", "JTs", "44"),
}


@dataclass
class Ranges:
    opener: dict[str, float]
    small: dict[str, float]
    big: dict[str, float]
    folds: list[dict[str, float]]


def _history(seat):
    return ["R2" if p == seat else "F" for p in POSITION_ORDER[:6]] + ["C", "RAI", "C"]


def keys(depth):
    opener = OPENERS[depth]
    first = POSITION_ORDER.index(opener)
    path = "-".join(_history(opener)[:7])
    return [
        *(f"c{depth}-{p}" for p in POSITION_ORDER[: first + 1]),
        *(f"d{depth}-{opener}-{p}-2" for p in POSITION_ORDER[first + 1 : 7]),
        f"x-MTTMRonlyGeneral-{depth}.0-{path}",
        f"tiny-flat-{opener}",
        f"tiny-flat-{opener}-C",
    ]


def _calls(node, prior, *, always):
    reached = {hand for hand, w in prior.items() if w}
    if not reached or node["hands"].keys() != reached:
        raise ValueError("Missing or unexpected response to the shove")
    final_choice(node, prior, reached)
    called = dict.fromkeys(prior, 0.0)
    for hand in reached:
        frequency = node["hands"][hand]["freq"][1]
        if always and frequency != 1:
            raise ValueError("Cannot value the BB shove as a guaranteed three-way call")
        called[hand] = prior[hand] * frequency
    return called


def ranges(nodes, depth):
    opener = OPENERS[depth]
    first = POSITION_ORDER.index(opener)
    ids = keys(depth)
    if any(key not in nodes for key in ids):
        raise ValueError("Incomplete min-open line")
    rows = [nodes[k] for k in ids]
    history = _history(opener)
    # Intermediate defenders point to the opener. Their respective folds
    # still belong to the posterior distribution at the next decision.
    parents = [None, *ids[:first], *([ids[first]] * (6 - first)), *ids[6:9]]
    pots = [2.5] * (first + 1) + [4.5] * (6 - first) + [6, depth + 5, 2 * depth + 3]
    actors = [*POSITION_ORDER, opener, "SB"]
    for i, row in enumerate(rows):
        _check(
            row, actors[i], "-".join(history[:i]), pots[i], "MTTMRonlyGeneral", [depth] * 8
        )
        if row["parent"] != parents[i]:
            raise ValueError(f"Unexpected parent for {ids[i]}")
    if not any(a["code"] == "RAI" and a["jam"] for a in rows[7]["actions"]):
        raise ValueError("Expected a BB shove")
    folds = [_strategy(rows[i], "F") for i in range(6) if i != first]
    opened = _strategy(rows[first], "R2", include_reach=True)
    small = _strategy(rows[6], "C", include_reach=True)
    big = _strategy(rows[7], "RAI")
    call = _calls(rows[8], opened, always=depth == 8)
    _calls(rows[9], small, always=depth == 8)
    if any(not small[h] for h in HEROES[depth, "SB"]):
        raise ValueError("Hero did not flat this hand")
    return Ranges(call, small, big, folds)


def study(nodes, *, samples=SAMPLES, seed=SEED):
    spots = {depth: ranges(nodes, depth) for depth in OPENERS}
    lines, jobs, targets = {}, [], []
    for (depth, hero), hands in HEROES.items():
        spot = spots[depth]
        ids = keys(depth)
        big = hero == "BB"
        line = lines[f"{depth}-{hero}"] = {
            "ids": ids,
            "decision": ids[7 if big else 9],
            "mainPot": 3 * depth + 1,
            "cost": depth - (1 if big else 2),
            "hands": {},
        }
        for h in hands:
            targets.append((line, h))
            jobs.append(
                {
                    "hero": h,
                    "button": spot.opener,
                    "small": spot.small if big else spot.big,
                    "folds": spot.folds,
                    "main_only": True,
                }
            )
    for (line, hand), results in zip(targets, run_samples(jobs, samples, seed), strict=True):
        for result in results.values():
            result["ev"] = round(result["main"] * line["mainPot"] - line["cost"], 8)
            margins = result["margin95"]
            margins["ev"] = round(margins["main"] * line["mainPot"], 8)
        line["hands"][hand] = results
    return {"samples": samples, "seed": seed, "lines": lines}
