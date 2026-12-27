"""The 17bb opener calls a BB shove after six observed folds.

Both hands open to 2bb from each position. At the last decision the big
blind's 3bet sizing matters: the opponent's range is only the all-in branch.
"""

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import (
    Profile,
    _check,
    _observed_reach,
    _seat_study,
    _strategy,
    _validate_jam,
)

HANDS = ("77", "ATs")
OPENERS = POSITION_ORDER[:4]


def profile(nodes, seat):
    index = OPENERS.index(seat)
    opening = "c17-" + seat
    early = ["c17-" + p for p in POSITION_ORDER[:index]]
    cold = [f"d17-{seat}-{p}-2" for p in POSITION_ORDER[index + 1:7]]
    jam = "c17-BB-" + seat
    reply = "br-" + jam + "-RAI"
    history = ["F"] * index + ["R2"] + ["F"] * len(cold) + ["RAI"]
    keys = [*early, opening, *cold, jam, reply]
    for i, key in enumerate(keys):
        actor = POSITION_ORDER[i] if i < 8 else seat
        pot = 2.5 if i <= index else 4.5 if i < 8 else 20.5
        _check(nodes[key], actor, "-".join(history[:i]), pot, "MTTMRonlyGeneral", [17] * 8)
        # The cold seats cite the original raise, not the preceding fold.
        parent = None if i == 0 else jam if i == 8 else keys[min(i - 1, index)]
        if nodes[key]["parent"] != parent:
            raise ValueError(f"Wrong parent at {key}")

    _validate_jam(nodes, jam, reply, HANDS)
    opened = _strategy(nodes[opening], "R2", include_reach=True)
    for hand in HANDS:
        _observed_reach(nodes[reply], hand, opened[hand])
    shoves = _strategy(nodes[jam], "RAI")
    folds = [_strategy(nodes[k], "F") for k in early + cold]
    return Profile("BB", jam, reply, 35.5, cold, [], shoves, folds), early + cold


def study(nodes, *, batches=128, per_batch=80_000, seed=17022700, verify=False):
    output = {}
    for i, seat in enumerate(OPENERS):
        spot, folds = profile(nodes, seat)
        output[seat] = _seat_study(
            spot, HANDS, folds, 15, batches, per_batch, seed + i * 2 * len(HANDS), verify,
            opener="c17-" + seat, max_workers=1, track_composition=True,
        )
    return output
