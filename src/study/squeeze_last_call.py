"""50bb HJ flat vs SB jam after both the BB and the opener have folded."""

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import (
    _check,
    _observed_reach,
    _replay,
    _strategy,
    _validate_jam,
    compiled,
)

OPENERS = ("UTG", "UTG+1")
HERO = "AQs"


def profile(nodes, opener):
    index = OPENERS.index(opener)
    utg_plus_one = "d50-UTG-UTG+1-2" if index == 0 else "c50-UTG+1"
    flat = f"d50-{opener}-HJ-2"
    co = f"br-{flat}-C"
    jam = co + "-F-F"
    after = f"course-sq50-{opener}-HJ-SB-jam-"
    keys = [
        "c50-UTG",
        utg_plus_one,
        f"d50-{opener}-LJ-2",
        flat,
        co,
        co + "-F",
        jam,
        after + "BB",
        after + "open",
        after + "flat",
    ]
    opened = keys[index]
    parents = [None, keys[0], opened, opened, flat, flat, flat, jam, jam, jam]
    pots = [2.5] * (index + 1) + [4.8] * (3 - index) + [7.1] * 3 + [56.6] * 3
    history = ["F", "F", "F", "C", "F", "F", "RAI", "F", "F"]
    history[index] = "R2.3"
    for i, seat in enumerate([*POSITION_ORDER, opener, "HJ"]):
        key = keys[i]
        node = nodes.get(key)
        if not node or node["parent"] != parents[i]:
            raise ValueError(f"Missing or disconnected decision at {key}")
        _check(node, seat, "-".join(history[:i]), pots[i], stacks=[50] * 8)
        if "RAI" in history[:i]:
            _validate_jam(nodes, jam, key, [HERO] if seat == "HJ" else [])
            if not node["actions"][1]["jam"]:
                raise ValueError(f"Expected an all-in call at {key}")

    decision = nodes[keys[-1]]
    called = _strategy(nodes[flat], "C", include_reach=True)
    _observed_reach(decision, HERO, called[HERO])
    folds = {
        seat: _strategy(nodes[keys[i]], "F", include_reach=True)
        for i, seat in enumerate(POSITION_ORDER)
        if history[i] == "F"
    }
    # This seat already opened. Its later reach refines the rounded RFI
    # weight, so multiply by the conditional fold rate only once.
    raised = _strategy(nodes[opened], "R2.3", include_reach=True)
    reply = nodes[keys[-2]]
    if reply["hands"].keys() != {h for h, weight in raised.items() if weight}:
        raise ValueError(f"Incomplete {opener} response to the squeeze")
    folds[opener] = dict.fromkeys(raised, 0.0)
    for hand, row in reply["hands"].items():
        reach = _observed_reach(reply, hand, raised[hand])
        folds[opener][hand] = reach * row["freq"][0]
    return folds, _strategy(nodes[jam], "RAI"), decision


def study(nodes, *, verify=False):
    """The 95% half-width measures sampling noise, never solver uncertainty."""
    output = {}
    with compiled() as exe:
        for i, seat in enumerate(OPENERS):
            folds, jam, decision = profile(nodes, seat)
            seed = 50230000 + i
            check = seed + len(OPENERS) if verify else None
            batches, size = 100, 45_000
            result = _replay(
                jam,
                list(folds.values()),
                seed,
                check,
                hero=HERO,
                batches=batches,
                per_batch=size,
                exe=exe,
            )
            last = result["steps"][-1]
            fold, call = decision["hands"][HERO]["ev"]
            price = decision["depth"] - 2.3
            pot = round(decision["pot"] + price, 1)
            output[seat] = {
                "hero": f"HJ {HERO}",
                "shove": "SB 50bb",
                "folds": list(folds),
                "seed": seed,
                "verifySeed": check,
                "batches": batches,
                "perBatch": size,
                "baseEquity": result["base"],
                "equity": last["equity"],
                "equityMargin95": last["margin"],
                "callBB": price,
                "potBB": pot,
                "solverCallMinusFoldBB": round(call - fold, 3),
                "estimatedCallMinusFoldBB": last["equity"] * pot - price,
                "margin95BB": last["margin"] * pot,
            }
    return output
