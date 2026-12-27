"""25bb opener with KQs considering a shove over HJ's 6.1bb three-bet.

Unlike the short blind spots, both HJ responses contain every hand from
the first raise. The later reach has finer precision, and already includes
the initial three-bet. A zero KQs jam frequency in UTG does not preclude
evaluating that alternative against HJ's observed response strategy.
"""

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import _check, _observed_reach, _strategy, _validate_jam
from src.study.button_reshove import Spot, reply_study

JAMS = {
    "UTG": "br-d25-UTG-HJ-2-R6.1-F-F-F-F",
    "LJ": "x-MTTMRonlyGeneral-25.0-F-F-R2.1-R6.1-F-F-F-F",
}


def profile(nodes, seat):
    jam = JAMS[seat]
    reply = jam + "-RAI" if seat == "UTG" else "br-" + jam + "-RAI"
    opener = "c25-" + seat
    hijack = f"d25-{seat}-HJ-2"
    index = POSITION_ORDER.index(seat)
    early = ["c25-" + p for p in POSITION_ORDER[:index]]
    cold = [f"d25-{seat}-{p}-2" for p in POSITION_ORDER[index + 1:3]]
    late = [f"short-{seat}-HJ-six-{p}" for p in POSITION_ORDER[4:]]
    keys = [*early, opener, *cold, hijack, *late, jam, reply]
    actors = [*POSITION_ORDER, seat, "HJ"]
    history = ["F"] * index + ["R2.1"] + ["F"] * len(cold) + ["R6.1"] + ["F"] * 4 + ["RAI"]
    parents = [None, *(early + [opener]), *([opener] * len(cold)), *([hijack] * 5), jam]
    pots = [2.5] * (index + 1) + [4.6] * (len(cold) + 1) + [10.7] * 5 + [33.6]
    for i, key in enumerate(keys):
        _check(nodes[key], actors[i], "-".join(history[:i]), pots[i], "MTTMRonlyGeneral", [25] * 8)
        if nodes[key]["parent"] != parents[i]:
            raise ValueError(f"Wrong parent at {key}")

    opened = _strategy(nodes[opener], "R2.1", include_reach=True)
    _observed_reach(nodes[jam], "KQs", opened["KQs"])
    raised = _strategy(nodes[hijack], "R6.1", include_reach=True)
    hands = {h for h, w in raised.items() if w}
    _validate_jam(nodes, jam, reply, hands)
    end = nodes[reply]
    if hands != end["hands"].keys():
        raise ValueError(f"Incomplete HJ reply at {reply}")
    ranges = [dict.fromkeys(raised, 0.0) for _ in range(3)]
    for h in hands:
        mass = _observed_reach(end, h, raised[h])
        fold, call = end["hands"][h]["freq"]
        ranges[0][h], ranges[1][h] = mass * fold, mass * call
    return Spot(early + cold + late, hijack, reply, ranges)


def study(nodes, *, batches=128, per_batch=80_000, seed=25612700, verify=False):
    cases = {seat: profile(nodes, seat) for seat in JAMS}
    return reply_study(
        nodes, cases, dict.fromkeys(JAMS, ("KQs",)), batches=batches, per_batch=per_batch,
        seed=seed, verify=verify, track_composition=True,
    )
