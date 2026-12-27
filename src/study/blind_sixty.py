"""Reweight the 60bb SB 4bet shove by the six observed opening folds."""

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import (
    Profile,
    _check,
    _observed_reach,
    _seat_study,
    _strategy,
    _validate_jam,
)

FOLDS = ["c60-" + seat for seat in POSITION_ORDER[:6]]
OPEN, RERAISE = "c60-SB", "br-c60-SB-R4"
JAM, END = RERAISE + "-R11", RERAISE + "-R11-RAI"
HANDS = ("AJo", "T9s", "98s", "87s")


def profile(nodes):
    path = [*FOLDS, OPEN, RERAISE, JAM, END]
    seats = [*POSITION_ORDER, "SB", "BB"]
    pots = [2.5] * 7 + [6, 16, 72]
    history = ["F"] * 6 + ["R4", "R11", "RAI"]
    for i, key in enumerate(path):
        # The SB blind table begins at the six-fold history as its own root.
        node = nodes[key]
        _check(node, seats[i], "-".join(history[:i]), pots[i], stacks=[60] * 8)
        if node["parent"] != (None if i in (0, 6) else path[i - 1]):
            raise ValueError(f"Wrong blind sequence at {key}")
        if key in (OPEN, RERAISE) and not any(
            a["code"] == history[i] and not a["jam"] and a["freq"] > 0
            for a in node["actions"]
        ):
            raise ValueError(f"Expected a non-all-in {history[i]} at {key}")
    _validate_jam(nodes, JAM, END, HANDS)
    reraised = _strategy(nodes[RERAISE], "R11", include_reach=True)
    for hero in HANDS:
        _observed_reach(nodes[END], hero, reraised[hero])
    opened = _strategy(nodes[OPEN], "R4", include_reach=True)
    jam = nodes[JAM]
    if jam["hands"].keys() != {h for h, p in opened.items() if p}:
        raise ValueError("Incomplete small-blind response after opening to 4bb")
    index = [a["code"] for a in jam["actions"]].index("RAI")
    shoves = dict.fromkeys(opened, 0.0)
    for h, row in jam["hands"].items():
        # Reported reach already contains the open, at higher precision.
        shoves[h] = _observed_reach(jam, h, opened[h]) * row["freq"][index]
    folds = [_strategy(nodes[k], "F") for k in FOLDS]
    return Profile("SB", JAM, END, 121, [], [], shoves, folds)


def study(nodes, *, verify=False):
    data = _seat_study(
        profile(nodes),
        HANDS,
        FOLDS,
        49,
        128,
        80_000,
        60041100,
        verify,
        fixed=(("T9s", "AQo"), ("87s", "AQo")),
    )
    data["fixedOpponent"] = "AQo"
    return data
