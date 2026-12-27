"""A 17bb big blind reshoves. Condition on all six folds around the 2bb open."""

from concurrent.futures import ThreadPoolExecutor
from math import fsum, isclose

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES
from src.study.bunching import (
    BOARDS,
    FINAL_GAME,
    Profile,
    _check,
    _replay,
    _strategy,
    _validate_jam,
    compiled,
)

STACKS = [23, 29, 75, 35, 15, 20, 26, 17]
HANDS = {
    ("BTN", False): ("K9s", "KTo"),
    ("CO", False): ("K9s", "A7o", "A8o"),
    ("CO", True): ("A9s", "ATo"),
    ("BTN", True): ("A9s", "ATo"),
}


def _line(seat, icm):
    prefix = "t17687" if icm else "s17687"
    index = POSITION_ORDER.index(seat)
    before = [f"{prefix}-{p}" for p in POSITION_ORDER[:index]]
    opening = f"{prefix}-{seat}"
    cold = [
        f"late-17687-{seat}-{p}" if icm else f"ft-8014-{seat}-{p}-R2"
        for p in POSITION_ORDER[index + 1:7]
    ]
    jam = f"{prefix}-BB-{seat}"
    reply = f"contrast-{jam}-R15" if seat == "CO" else f"{opening}-BB3-jam"
    return before, opening, cold, jam, reply


def profile(nodes, seat, icm):
    heroes = HANDS[seat, icm]
    game = FINAL_GAME if icm else "MTTGeneral_8m"
    early, opening, cold, jam, reply = _line(seat, icm)
    size = min(STACKS[-1], STACKS[len(early)])
    code = f"R{size}" if icm or seat == "CO" else "RAI"
    history = ["F"] * len(early) + ["R2"] + ["F"] * len(cold) + [code]
    keys = early + [opening] + cold + [jam, reply]
    for i, key in enumerate(keys):
        actor = POSITION_ORDER[i] if i < 8 else seat
        pot = 2.5 if i <= len(early) else 4.5 if i < 8 else 3.5 + size
        node = nodes[key]
        _check(node, actor, "-".join(history[:i]), pot, game, STACKS)
        # Players acting after an open point to that open, even after folds.
        parent = None if i == 0 else jam if i == 8 else keys[min(i - 1, len(early))]
        if node["parent"] != parent:
            raise ValueError(f"Unexpected parent of {key}")

    opened = _strategy(nodes[opening], "R2", include_reach=True)
    _validate_jam(nodes, jam, reply, heroes, code)
    if nodes[reply]["actions"][1]["jam"] != (seat == "CO"):
        raise ValueError(f"Wrong stack at risk for {seat}")
    for h in heroes:
        row = nodes[reply]["hands"][h]
        # Both stages publish four-decimal action weights. The second
        # stage's frequencies are not an additional reach factor for Hero.
        freq = row["freq"]
        if (
            not opened[h]
            or len(freq) != 2
            or not all(0 <= x <= 1 for x in freq)
            or abs(fsum(freq) - 1) > 0.0001 + 1e-9
            or not isclose(row["reach"], opened[h] * len(_CLASS_INDICES[h]), abs_tol=1e-5)
        ):
            raise ValueError(f"Unverified opening reach for {h} at {reply}")
    shoves = _strategy(nodes[jam], code, include_reach=True)
    if seat == "CO" and not icm and not shoves["A8o"]:
        raise ValueError("Cannot remove A8o from an all-in range that excludes it")
    folds = [_strategy(nodes[k], "F") for k in early + cold]
    return Profile("BB", jam, reply, 1.5 + 2 * size, cold, [], shoves, folds)


def study(nodes, *, verify=False, batches=160, per_batch=100_000, seed=17024101):
    """Replay each final response with an independent second stream on --verify."""
    cases = []
    output = {"boards": BOARDS, "batches": batches, "perBatch": per_batch, "spots": {}}
    for (seat, icm), hands in HANDS.items():
        spot = profile(nodes, seat, icm)
        early, opening, *_ = _line(seat, icm)
        output["spots"][spot.decision] = {
            "open": opening,
            "folds": early + spot.late,
            "jam": spot.jam,
            "call": spot.pot - nodes[spot.decision]["pot"],
            "pot": spot.pot,
            "hands": {},
        }
        cases.extend((spot, hero, icm, False) for hero in hands)
        # If BB always flats A8o, change only the shoving range. The
        # six prior folding ranges remain fixed.
        if seat == "CO" and not icm:
            cases.append((spot, "A7o", False, True))

    with compiled() as exe:
        def one(i):
            spot, hero, icm, omit = cases[i]
            weights = spot.shoves | {"A8o": 0} if omit else spot.shoves
            result = _replay(
                weights, spot.folds, seed + i, seed + i + len(cases) if verify else None,
                hero=hero, batches=batches, per_batch=per_batch, exe=exe,
                track_splits=icm, track_composition=not icm,
            )
            del result["groups"]
            if omit:
                result = result["steps"][-1]
            return {"seed": seed + i, **result}

        with ThreadPoolExecutor(max_workers=2) as pool:
            results = pool.map(one, range(len(cases)))
            for (spot, hero, _, omit), row in zip(cases, results, strict=True):
                entry = output["spots"][spot.decision]
                if omit:
                    entry["withoutA8o"] = row
                else:
                    entry["hands"][hero] = row
    return output
