"""Blind vs blind on the 152-left table, after six different open folds.

Only the acting player's holdings are reweighted at each blind decision.
Published responses with tiny prior mass may be absent. Count that mass
separately, never as a fold or as a bet. Non-all-in observations assume
both players check down the rest of the hand.
"""

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from math import fsum, isclose

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES
from src.study.bubble_showdown import COVERED_STACKS
from src.study.bunching import (
    BUBBLE_GAME,
    Profile,
    _check,
    _seat_study,
    _strategy,
    _validate_jam,
)

FOLDS = ["t11618-" + p for p in POSITION_ORDER[:6]]
SB = "t11618-SB"
LIMP = "bub-11618-SB-BB-C"
ISO = "br-t11618-SB-C-R3"
SIX = ISO + "-R6"
FIVE = "br-t11618-SB-R2p5-R5"
# Ordered nodes include the hero's last decision whenever they face a bet.
LINES = {
    "five": (
        ("Q5o", "J6o", "K2o"),
        [SB, "bub-11618-SB-BB-R2p5", FIVE, FIVE + "-R14"],
        ["R2.5", "R5", "R14"],
    ),
    "a8vsOpen": (("A8o",), [SB, "bub-11618-SB-BB-R14"], ["R14"]),
    "a8vsLimp": (("A8o",), [SB, LIMP, ISO, ISO + "-R14"], ["C", "R3", "R14"]),
    "k9vsJam": (("K9o",), [SB, LIMP, ISO, SIX, SIX + "-R14"], ["C", "R3", "R6", "R14"]),
    "k9vsCall": (("K9o",), [SB, LIMP, ISO, SIX], ["C", "R3", "R6", "C"]),
    "seven": (("72o",), [SB, LIMP, ISO, SIX], ["C", "R3", "R6"]),
}


@dataclass
class BlindLine:
    spot: Profile
    hands: tuple[str, ...]
    price: float
    missing: float
    action: str


def _after_action(node, action, earlier):
    if earlier is None:
        return _strategy(node, action, include_reach=True), 0
    index = [a["code"] for a in node["actions"]].index(action)
    missing = 0
    weights = {}
    for h, rate in earlier.items():
        row = node["hands"].get(h)
        if row is None:
            missing += rate * len(_CLASS_INDICES[h])
            weights[h] = 0
            continue
        # The vendor rounds all action weights to four decimals before
        # multiplying by previous reach. Their sum may be 1.0001 or 0.9999.
        freqs = row["freq"]
        total = fsum(freqs)
        if (
            len(freqs) != len(node["actions"])
            or min(freqs) < 0
            or max(freqs) > 1
            or abs(total - 1) > len(freqs) * 0.00005 + 1e-9
            or not isclose(
                row["reach"], rate * len(_CLASS_INDICES[h]) * total, abs_tol=0.000006
            )
        ):
            raise ValueError(f"Unexpected previous weight for {h}")
        weights[h] = row["reach"] / len(_CLASS_INDICES[h]) * freqs[index] / total
    return weights, missing


def profile(nodes, name):
    hands, path, actions = LINES[name]
    history = []
    folds = []
    parent = None
    ranges = {}
    contributions = {"SB": 0.5, "BB": 1}
    for i, key in enumerate(FOLDS + path):
        actor = POSITION_ORDER[i] if i < 6 else ("SB", "BB")[i % 2]
        node = nodes[key]
        _check(
            node,
            actor,
            "-".join(history),
            1 + sum(contributions.values()),
            BUBBLE_GAME,
            COVERED_STACKS,
        )
        if node["parent"] != parent:
            raise ValueError(f"Wrong decision at {key}")
        if i < 6:
            folds.append(_strategy(node, "F"))
            history.append("F")
        elif i - 6 < len(actions):
            action = actions[i - 6]
            ranges[actor], missing = _after_action(node, action, ranges.get(actor))
            contributions[actor] = (
                max(contributions.values()) if action == "C" else float(action[1:])
            )
            history.append(action)
        parent = key
    opponent = ("BB", "SB")[len(actions) % 2]
    hero = "BB" if opponent == "SB" else "SB"
    if any(not ranges.get(hero, {}).get(h, 1) for h in hands):
        raise ValueError("No hero reach")
    observed = path[len(actions) - 1]
    decision = path[-1] if len(path) > len(actions) else None
    if actions[-1] == "R14":
        _validate_jam(nodes, observed, decision, hands, "R14")
    if decision and any(h not in nodes[decision]["hands"] for h in hands):
        raise ValueError("Missing hero response")
    price = contributions[opponent] - contributions[hero]
    pot = 1 + 2 * contributions[opponent]
    spot = Profile(opponent, observed, decision, pot, [], [], ranges[opponent], folds)
    return BlindLine(spot, hands, price, missing, actions[-1])


def study(nodes, *, batches=128, per_batch=80000, seed=11618600, verify=False):
    cases = [profile(nodes, name) for name in LINES]

    def run(i):
        case = cases[i]
        result = _seat_study(
            case.spot,
            case.hands,
            FOLDS,
            case.price,
            batches,
            per_batch,
            seed + 10 * i,
            verify,
            track_splits=True,
        )
        result["action"] = case.action
        result["checkdown"] = case.action != "R14"
        if result["checkdown"]:
            result["observed"] = result.pop("jam")
        result["missingCombos"] = case.missing
        result["combos"] = fsum(
            len(_CLASS_INDICES[h]) * w for h, w in case.spot.shoves.items()
        )
        return result

    with ThreadPoolExecutor(max_workers=3) as pool:
        records = dict(zip(LINES, pool.map(run, range(len(cases))), strict=True))
    return {**records.pop("five"), **records}
