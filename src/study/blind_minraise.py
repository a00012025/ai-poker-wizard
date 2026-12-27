"""6bb, SB to 2bb, BB all in. Replay with both seats as the observer.

Only in this example does every fraction of the opening range call. This
lets us isolate the effects of the six earlier folds on 22 in the BB without
simulating a separate small-blind fold outcome.
"""

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import (
    Profile,
    _check,
    _replay,
    _seat_study,
    _strategy,
    _validate_jam,
    compiled,
)
from src.study.button_reshove import reply_ranges

FOLDERS = [f"c6-{seat}" for seat in POSITION_ORDER[:6]]
OPEN = "c6-SB"
PRICE = "br-c6-SB-R2"
BACK = "br-c6-SB-R2-RAI"
HANDS = ("75s", "92s", "QQ")
FIXED = (("75s", "AKo"), ("QQ", "AKo"))


def profile(nodes):
    history = ["F"] * 6 + ["R2", "RAI"]
    for i, key in enumerate([*FOLDERS, OPEN, PRICE, BACK]):
        actor = "SB" if key == BACK else POSITION_ORDER[i]
        pot = 2.5 if i <= 6 else 4 if i == 7 else 9
        _check(nodes[key], actor, "-".join(history[:i]), pot, stacks=[6] * 8)
    if nodes[PRICE]["parent"] != OPEN:
        raise ValueError("Wrong 2bb opener")
    _validate_jam(nodes, PRICE, BACK, HANDS)
    folds, calls, unknown = reply_ranges(nodes[OPEN], "R2", nodes[BACK])
    if any(folds.values()) or any(unknown.values()) or not any(calls.values()):
        raise ValueError("Cannot treat every 2bb raise as a call")
    prior = [_strategy(nodes[k], "F") for k in FOLDERS]
    shove = _strategy(nodes[PRICE], "RAI")
    for _, opponent in FIXED:
        if not shove[opponent]:
            raise ValueError(f"{opponent} missing from the BB shove")
    return Profile("BB", PRICE, BACK, 13, [], [], shove, prior), calls


def study(nodes, *, verify=False):
    spot, calls = profile(nodes)
    seed, batches, size = 600271, 128, 100_000
    result = _seat_study(
        spot, HANDS, FOLDERS, 4, batches, size, seed, verify,
        max_workers=2, track_composition=True, fixed=FIXED,
    )
    result["deuces"] = _replay(
        calls, spot.folds, seed+10, seed+11 if verify else None, hero="22",
        batches=batches, per_batch=size, track_composition=True,
    )
    # Reverse the two observed hands to count A/K boards. It is possible to
    # hit a Q and still lose, so neither hit rate is inferred from equity.
    result["overcards"] = {}
    with compiled() as exe:
        for i, (small, big) in enumerate(FIXED):
            offset = seed + 12 + i * 2
            reverse = _replay(
                {h: float(h == small) for h in calls}, spot.folds,
                offset, offset + 1 if verify else None, hero=big,
                batches=batches, per_batch=size, track_hits=True, exe=exe,
            )
            final = reverse["steps"][-1]
            result["overcards"][small] = {
                "hits": reverse["hits"], "equity": final["equity"], "margin": final["margin"],
            }
    return result
