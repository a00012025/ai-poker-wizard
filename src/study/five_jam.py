"""How six preflop folds change the value of UTG+1 shoving 55 over SB's 7bb.

The first comparison enumerates all boards. The second only reweights the
small blind's fold and call combinations by how likely the other six players
were to fold. The third also conditions the runout on those same folds.

A calling class contains no five. With 55 fixed, different suit orientations
of that class need not have identical equities. The kernel integrates them
jointly. Its composition term keeps the exact unconditioned showdown share
of each physical pair and adjusts only the pairing weights.
"""

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from math import comb, fsum, hypot

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES, _COMBO_HANDS, _COMBO_INDEX
from src.study.bunching import BOARDS, _check, _replay, _strategy, _validate_jam, compiled
from src.study.button_reshove import Spot, reply_ranges

OPEN = "s17657-UTG+1"
RESPONSES = ["od-8011-UTG+1-" + seat for seat in POSITION_ORDER[2:7]]
BB = "fu-8011-UTG+1-BB"
JAM = "fu-8011-UTG+1-back"
ANSWER = "contrast-8011-SB-F-R2-F-F-F-F-R7-F-RAI"
STACKS = [22, 26, 28, 38, 24, 32, 36, 34]
HERO = "55"
POT = 11
RISK = STACKS[1] - 2
CALL = STACKS[1] - 7
FINAL = POT + RISK + CALL


def profile(nodes):
    path = ["s17657-UTG", OPEN, *RESPONSES, BB, JAM, ANSWER]
    parents = [None, path[0], *([OPEN] * 5), RESPONSES[-1], BB, JAM]
    history = ["F", "R2", "F", "F", "F", "F", "R7", "F", "RAI"]
    seats = [*POSITION_ORDER, "UTG+1", "SB"]
    pots = [2.5, 2.5, *([4.5] * 5), POT, POT, POT + RISK]
    folders = []
    for i, key in enumerate(path):
        node = nodes[key]
        _check(node, seats[i], "-".join(history[:i]), pots[i], "MTTGeneral_8m", STACKS)
        if node["parent"] != parents[i]:
            raise ValueError(f"Wrong parent at {key}")
        if i < len(history) and history[i] == "F":
            _strategy(node, "F")
            folders.append(key)
    _validate_jam(nodes, JAM, ANSWER, ())
    hand = nodes[JAM]["hands"][HERO]
    opened = _strategy(nodes[OPEN], "R2", include_reach=True)[HERO]
    if [a["code"] for a in nodes[JAM]["actions"]] != ["F", "C", "RAI"]:
        raise ValueError("Unexpected UTG+1 menu")
    if not opened or abs(hand["reach"] - 6 * opened) > .0001 or not hand["freq"][2]:
        raise ValueError("Missing UTG+1 open or shove with 55")
    return Spot(
        folders, RESPONSES[-1], ANSWER,
        reply_ranges(nodes[RESPONSES[-1]], "R7", nodes[ANSWER]),
    )


@dataclass
class Part:
    name: str
    mass: float
    joint: float
    joint_error: float
    base: float
    mix: float
    mix_error: float
    equity: float
    equity_error: float
    hit: float
    hit_error: float


def _parts(spot, folds, batches, size, seed, verify):
    folded, called, unknown = spot.ranges
    jobs = [("fold", folded)]
    for weights in [called, unknown]:
        for name in sorted(h for h in weights if weights[h]):
            jobs.append((name, {k: w if k == name else 0 for k, w in weights.items()}))
    hero = _COMBO_INDEX[_CLASS_INDICES[HERO][0]]
    with compiled() as exe:
        def one(i):
            name, weights = jobs[i]
            mass = fsum(
                weights[key] for cards, key in zip(_COMBO_INDEX, _COMBO_HANDS, strict=True)
                if not any(c in hero for c in cards)
            )
            result = _replay(
                weights, folds, seed + i, seed + len(jobs) + i if verify else None,
                hero=HERO, batches=batches, per_batch=size, exe=exe,
                track_hits=i > 0, track_splits=True, track_mass=True, track_composition=True,
            )
            last, reach = result["steps"][-1], result["reach"]
            hits = result.get("hits", {})
            return Part(
                name, mass, mass * reach["rate"], mass * reach["margin"],
                result["base"], result["base"] + last["composition"],
                last["compositionMargin"], last["equity"], last["margin"],
                hits.get("rate", 0), hits.get("margin", 0),
            )

        with ThreadPoolExecutor(max_workers=3) as pool:
            first, *rest = pool.map(one, range(len(jobs)))
    return first, [p for p in rest if called[p.name]], [p for p in rest if unknown[p.name]]


def _mean(rows, values, joint=True):
    """Mean and pointwise 95% delta-method half-width.

    Reach and conditional outcomes share draws. Bound their contribution in
    each stratum by the sum of its two absolute linearized errors. Distinct
    strata use independent seeds, so their contributions combine in quadrature.
    """
    weights = [r.joint if joint else r.mass for r in rows]
    total = fsum(weights)
    terms = list(zip(rows, weights, values, strict=True))
    mean = fsum(w * x for _, w, (x, _) in terms) / total
    error = hypot(*(
        abs(x - mean) * (r.joint_error if joint else 0) + w * dx
        for r, w, (x, dx) in terms
    )) / total
    return mean, error


def _share(rows, chosen):
    return _mean(rows, [(int(r is chosen), 0) for r in rows])


def _payoff(eq, error):
    return FINAL * eq - RISK, FINAL * error


def _stage(fold, calls, kind):
    joint = kind != "base"
    known = [fold, *calls]
    f, df = _mean(known, [(1, 0), *[(0, 0)] * len(calls)], joint)
    values = [(getattr(r, kind), getattr(r, kind + "_error", 0)) for r in calls]
    equity, de = _mean(calls, values, joint)
    ev, dv = _mean(known, [(POT, 0), *(_payoff(*v) for v in values)], joint)
    # Each called hand has both remaining fives live before conditioning boards.
    hit, dh = 1 - comb(46, 5) / BOARDS, 0
    if kind == "equity":
        hit, dh = _mean(calls, [(r.hit, r.hit_error) for r in calls])
    return {
        "fold": f, "equity": equity, "ev": ev, "hit": hit,
        "margin95": {"fold": df, "equity": de, "ev": dv, "hit": dh},
    }


def _missing(fold, calls, unknown):
    # Leave the unknown classes out of the main estimate. For a sensitivity
    # interval optimize each unknown class's fold/call split independently.
    known = [fold, *calls]
    all_rows = known + unknown
    share, ds = _mean(all_rows, [(int(r in unknown), 0) for r in all_rows])
    observed = [(POT, 0), *(_payoff(r.equity, r.equity_error) for r in calls)]
    limits, errors = [], []
    for choice in (min, max):
        values = observed + [
            choice((POT, 0), _payoff(r.equity, r.equity_error)) for r in unknown
        ]
        value, margin = _mean(all_rows, values)
        limits.append(value)
        errors.append(margin)
    return {
        "hands": {r.name: r.mass for r in unknown}, "share": share, "evBounds": limits,
        "margin95": {"share": ds, "evBounds": errors},
    }


def study(nodes, *, batches=128, per_batch=20_000, seed=801155, verify=False):
    spot = profile(nodes)
    folds = [_strategy(nodes[k], "F") for k in spot.folds]
    f, calls, missing = _parts(spot, folds, batches, per_batch, seed, verify)
    call_mass = fsum(r.mass for r in calls)
    classes = {}
    for r in calls:
        share, ds = _share(calls, r)
        classes[r.name] = {
            "mass": r.mass, "baseShare": r.mass / call_mass, "share": share,
            "baseEquity": r.base, "mixEquity": r.mix, "equity": r.equity, "hit": r.hit,
            "margin95": {
                "share": ds, "mixEquity": r.mix_error, "equity": r.equity_error, "hit": r.hit_error,
            },
        }
    return {
        "hero": HERO, "open": OPEN, "raise": spot.raise_id, "decision": JAM,
        "reply": ANSWER, "folds": spot.folds, "pot": POT, "risk": RISK,
        "call": CALL, "final": FINAL, "solver": nodes[JAM]["hands"][HERO]["ev"][2],
        "boards": BOARDS, "batches": batches, "perBatch": per_batch, "seed": seed,
        "mass": {"fold": f.mass, "call": call_mass, "missing": fsum(r.mass for r in missing)},
        "headsUp": _stage(f, calls, "base"), "afterFolds": _stage(f, calls, "mix"),
        "showdown": _stage(f, calls, "equity"), "calls": classes,
        "missing": _missing(f, calls, missing),
    }
