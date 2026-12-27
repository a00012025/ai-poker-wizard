"""BB's 20bb cold four-bet jam after UTG opens and SB raises to 5.5bb.

Four terminal branches, in UTG then SB order. Keep the initial action masses
common to all outcomes. A folded opponent is still dealt its two cards.
Fold probabilities integrate over every legal UTG/SB pair, conditional on
sampled hidden cards. Separate showdown deals condition on the replies too.
"""

from dataclasses import replace

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import _check, _strategy
from src.study.button_three import SAMPLES
from src.study.jam_replies import JamPrice, Ranges, evaluate, observed

OPEN = "c20-UTG"
FOLDS = [f"d20-UTG-{s}-2" for s in POSITION_ORDER[1:6]]
RAISE = "d20-UTG-SB-2"
DECISION = "x-MTTMRonlyGeneral-20.0-R2-F-F-F-F-F-R5.5"
UTG = "after20-UTG-SB-BB-UTG"
SB_FOLD = "after20-UTG-SB-BB-F-SB"
SB_CALL = "after20-UTG-SB-BB-C-SB"
KEYS = [OPEN, *FOLDS, RAISE, DECISION, UTG, SB_FOLD, SB_CALL]
HANDS = ("AJs", "AQo", "ATs", "AQs", "88", "99", "TT", "JJ", "AKo", "KQs", "77", "AA")
PRICE = JamPrice(9.5, 19, {"FC": 43, "CF": 46.5, "CC": 61})
SEED = 2026122720


def ranges(nodes):
    history = ["R2", *(["F"] * 5), "R5.5", "RAI"]
    prices = [2.5, *([4.5] * 6), 9.5, 28.5, 28.5, 46.5]
    parents = [None, *([OPEN] * 6), RAISE, DECISION, UTG, UTG]
    actors = [*POSITION_ORDER, "UTG", "SB", "SB"]
    for i, key in enumerate(KEYS):
        row = nodes[key]
        line = history[:i] + (["F" if key == SB_FOLD else "C"] if i > 8 else [])
        _check(row, actors[i], "-".join(line), prices[i], "MTTMRonlyGeneral", [20] * 8)
        if row.get("parent") != parents[i]:
            raise ValueError(f"Disconnected action at {key}")
    jam = nodes[DECISION]
    if [(a["code"], a["jam"]) for a in jam["actions"]] != [("F", False), ("RAI", True)]:
        raise ValueError("Expected the BB shove and no smaller raise")
    _strategy(jam, "RAI")
    differences = {}

    return Ranges(
        folds=[_strategy(nodes[k], "F") for k in FOLDS],
        opener=observed(nodes, OPEN, "R2", UTG, differences),
        second={
            "F": observed(nodes, RAISE, "R5.5", SB_FOLD, differences),
            "C": observed(nodes, RAISE, "R5.5", SB_CALL, differences),
        },
        differences=differences,
    )


def measured(game, source):
    """Hold policies fixed. Use the same observed SB mass in both UTG branches."""
    if source not in (SB_FOLD, SB_CALL):
        raise ValueError("Need a measurement of the small blind's 3bet range")

    def scale(ranges_by_action, key):
        factors = {h: y / x for h, (x, y) in game.differences[key].items()}
        return {
            a: {h: w * factors.get(h, 1) for h, w in group.items()}
            for a, group in ranges_by_action.items()
        }

    return replace(
        game,
        opener=scale(game.opener, UTG),
        second={a: scale(group, source) for a, group in game.second.items()},
    )


def study(nodes, *, samples=SAMPLES, batches=128, per_batch=20_000, seed=SEED):
    game = ranges(nodes)
    # Reuse fold draws to isolate the effect of the two observed reach
    # precisions on outcome rates. Do not change conditional showdown equity.
    checks = {k: measured(game, k) for k in (SB_FOLD, SB_CALL)}
    hands = evaluate(
        game,
        HANDS,
        PRICE,
        samples=samples,
        batches=batches,
        per_batch=per_batch,
        seed=seed,
        checks=checks,
        sensitivity_hands=("88", "ATs", "AQo", "99", "TT"),
    )
    return {
        "decision": DECISION,
        "keys": KEYS,
        "seed": seed,
        "batches": batches,
        "perBatch": per_batch,
        "samples": samples,
        "differences": game.differences,
        "hands": hands,
    }
