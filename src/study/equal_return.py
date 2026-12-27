"""BB calls 14bb after BTN raises to 2bb and shoves over the 6bb 3bet.

Only rows with a published BTN continuation can contribute to its shove.
The final BB call is a decision we measure, not an extra blocker weight.
"""

from math import fsum

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES
from src.study.blind_reraise import _after_action
from src.study.bunching import (
    EQUAL_GAME,
    EQUAL_PKO_GAME,
    Profile,
    _check,
    _seat_study,
    _strategy,
    _validate_jam,
)

TABLES = {
    "t3295": (EQUAL_GAME, [None] * 8, ("A6o", "AQs")),
    "k3226": (
        EQUAL_PKO_GAME,
        [2.842, 3.41] * 4,
        ("A6o", "AQs", "J7o", "55", "ATs", "66"),
    ),
}


def profile(nodes, stem):
    game, bounties, heroes = TABLES[stem]
    early = [stem + "-" + actor for actor in POSITION_ORDER[:5]]
    initial = stem + "-BTN"
    cold = "response-" + stem[1:] + "-small"
    raise_to_six = stem + "-BB-BTN"
    jam = stem + "-BTN-BB3"
    reply = "response-" + stem[1:] + "-king"
    keys = [*early, initial, cold, raise_to_six, jam, reply]
    parents = [None, *early, initial, initial, raise_to_six, jam]
    pots = [2.5] * 6 + [4.5, 4.5, 9.5, 27.5]
    history = ["F"] * 5 + ["R2", "F", "R6", "RAI"]
    actors = [*POSITION_ORDER, "BTN", "BB"]
    for i, key in enumerate(keys):
        node = nodes[key]
        _check(node, actors[i], "-".join(history[:i]), pots[i], game, [20] * 8)
        if (
            node["stage"] != "BUBBLEMID"
            or node["parent"] != parents[i]
            or node["bounties"] != bounties
        ):
            raise ValueError(f"Wrong 20bb table at {key}")

    _validate_jam(nodes, jam, reply, heroes)
    opened = _strategy(nodes[initial], "R2", include_reach=True)
    raised = _strategy(nodes[raise_to_six], "R6", include_reach=True)
    shoves, missing = _after_action(nodes[jam], "RAI", opened)
    _after_action(nodes[reply], "C", raised)
    # t3295 has only 0.0006 combos of 55 and 0.0088 of A6s without a reply.
    if missing > 0.01 or not any(shoves.values()):
        raise ValueError(f"Missing BTN actions at {jam}")
    folders = [*early, cold]
    folds = [_strategy(nodes[k], "F", include_reach=True) for k in folders]
    return folders, Profile("BTN", jam, reply, 41.5, [cold], [], shoves, folds), missing


def study(nodes, *, batches=128, per_batch=80_000, seed=32262700, verify=False):
    output = {}
    for i, (stem, (_, _, heroes)) in enumerate(TABLES.items()):
        folders, spot, missing = profile(nodes, stem)
        row = _seat_study(
            spot,
            heroes,
            folders,
            14,
            batches,
            per_batch,
            seed + 100 * i,
            verify,
            opener=stem + "-BTN",
            max_workers=2,
            track_composition=True,
            track_splits=True,
        )
        row["combos"] = fsum(len(_CLASS_INDICES[h]) * p for h, p in spot.shoves.items())
        row["missingCombos"] = missing
        output[stem] = row
    return output
