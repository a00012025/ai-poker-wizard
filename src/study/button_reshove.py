"""Fold sensitivity for a hypothetical BTN jam after a blind three-bet.

A stratum includes the physical three-bet combinations weighted by the
subsequent reply, with a third stratum for missing reply details. For each
one we estimate the probability of the five prior folds and the other
blind's fold jointly. Multiplying by legal stratum mass before normalizing
preserves blockers from every seat. Independent streams give delta-method
margins on the ratios. Missing details are bounded separately from sampling
error, allowing even the extreme outcomes of winning or losing every board.
"""

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from math import fsum, hypot, isclose

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES, _COMBO_HANDS, _COMBO_INDEX
from src.study.bubble_showdown import COVERED_STACKS
from src.study.bunching import (
    BUBBLE_GAME,
    _check,
    _observed_reach,
    _replay,
    _strategy,
    compiled,
)

HANDS = {"sb": ("K5s", "A9o"), "bb": ("K5s", "A9o", "A8s"), "bbChip": ("A8s",)}


@dataclass
class Spot:
    folds: list[str]
    raise_id: str
    reply: str
    ranges: list[dict[str, float]]


def profile(nodes, seat):
    chip, small = seat == "bbChip", seat == "sb"
    game = "MTTGeneral_8m" if chip else BUBBLE_GAME
    early = [("f7965-" if chip else "t11618-") + p for p in POSITION_ORDER[:6]]
    sb = "ft-7965-BTN-SB-R2" if chip else "br-t11618-BTN-R2"
    bb = "ft-7965-BTN-BB-R2" if chip else sb + "-R4" if small else "bub-11618-BTN-BB-R2"
    raise_id, folder, blind = (sb, bb, "SB") if small else (bb, sb, "BB")
    jam = "return-7965-BTN-R2-F-R4" if chip else sb + ("-R4-F" if small else "-F-R4p5")
    shove = "RAI" if chip else "R12"
    reply = jam + "-" + shove
    action = "R4" if small or chip else "R4.5"
    history = ["F"] * 5 + ["R2"] + ([action, "F"] if small else ["F", action]) + [shove]
    parents = [None, *early, sb if small else early[-1], raise_id, jam]
    actors = [*POSITION_ORDER, "BTN", blind]
    pots = [2.5] * 6 + [
        4.5,
        8 if small else 4.5,
        7.5 if chip else 8,
        17.5 if chip else 18,
    ]
    for i, key in enumerate(early + [sb, bb, jam, reply]):
        _check(
            nodes[key], actors[i], "-".join(history[:i]), pots[i], game, COVERED_STACKS
        )
        if nodes[key]["parent"] != parents[i]:
            raise ValueError(f"Wrong parent of {key}")
    if not all(nodes[jam]["hands"].get(h, {}).get("reach") for h in HANDS[seat]):
        raise ValueError(f"Missing BTN hand at {jam}")
    ranges = reply_ranges(nodes[raise_id], action, nodes[reply])
    return Spot(early[:5] + [folder], raise_id, reply, ranges)


def reply_ranges(initial, action, end):
    """Return per-combination masses for folds, calls and unknown replies."""
    raised = _strategy(initial, action, include_reach=True)
    if [a["code"] for a in end["actions"]] != ["F", "C"]:
        raise ValueError("Expected a decision to fold or call")
    ranges = [{}, {}, {}]
    for h, weight in raised.items():
        row = end["hands"].get(h)
        shares = [0, 0, 1]
        if row is not None:
            if not isclose(
                weight * len(_CLASS_INDICES[h]), row["reach"], abs_tol=0.00001
            ):
                raise ValueError(f"Wrong previous raise mass for {h}")
            shares = [*row["freq"], 0]
            if min(shares) < 0 or not isclose(fsum(shares), 1):
                raise ValueError(f"Invalid response at {h}")
        for part, share in zip(ranges, shares, strict=True):
            part[h] = weight * share
    return ranges


def chip_reply_ranges(initial, action, final):
    """Use the initial action mass once, then the final conditional F/C mix.

    The 20bb action percentages are on a 0.005 grid. The final node reports
    reach separately (e.g. 0.376 for J9s versus four times 0.095). Check
    the two measurements within half a grid unit per combination and keep
    the differences for audit. No final frequencies are changed or filled.
    """
    prior = _strategy(initial, action, include_reach=True)
    rows, differences = {}, {}
    for hand, row in final["hands"].items():
        _observed_reach(final, hand, prior.get(hand))
        size = len(_CLASS_INDICES[hand])
        expected, observed = prior[hand] * size, row["reach"]
        if abs(observed - expected) > 1e-8:
            differences[hand] = [round(expected, 8), observed]
        # reply_ranges checks and partitions mass in the initial node's units.
        rows[hand] = row | {"reach": expected}
    fold, call, missing = reply_ranges(initial, action, final | {"hands": rows})
    return {"F": fold, "C": call}, missing, differences


def combine(parts):
    """Strata in fold, call and unknown order, using probabilities in [0, 1]."""
    (f, c, u) = [mass * p for mass, p, *_ in parts]
    mf, mc, mu = [mass * err for mass, _, err, *_ in parts]
    known, total = f + c, f + c + u
    if min(f, c) <= 0:
        raise ValueError("Need observed folds and calls")
    result = {
        "foldKnown": f / known,
        "foldLower": f / total,
        "foldUpper": (f + u) / total,
        "missing": u / total,
    }
    margins = {
        "foldKnown": hypot(c * mf, f * mc) / known**2,
        "foldLower": hypot((c + u) * mf, f * mc, f * mu) / total**2,
        "foldUpper": hypot(c * mf, (f + u) * mc, c * mu) / total**2,
        "missing": hypot(u * mf, u * mc, known * mu) / total**2,
    }
    for name, size, part in zip(
        ["equityVsFolds", "equityVsCalls"], [f, c], parts[:2], strict=True
    ):
        equity, margin = part[-2:]
        result[name] = equity
        result[name + "Bounds"] = [
            size * equity / (size + u),
            (size * equity + u) / (size + u),
        ]
        margins[name] = margin
    return {**result, "margin95": margins}


def study(nodes, *, batches=128, per_batch=80000, seed=11618500, verify=False):
    cases = {k: profile(nodes, k) for k in HANDS}
    return reply_study(
        nodes, cases, HANDS, batches=batches, per_batch=per_batch, seed=seed, verify=verify
    )


def reply_study(nodes, cases, holdings, *, batches, per_batch, seed, verify, track_composition=False):
    """Condition each reply stratum on the observed folds and the shover's cards."""
    folds = {k: [_strategy(nodes[i], "F") for i in p.folds] for k, p in cases.items()}
    jobs = [
        (k, h, weights)
        for k, hands in holdings.items()
        for h in hands
        for weights in cases[k].ranges
    ]
    with compiled() as exe:

        def one(i):
            key, hero, weights = jobs[i]
            cards = _COMBO_INDEX[_CLASS_INDICES[hero][0]]
            allowed = fsum(
                weights[k]
                for hand, k in zip(_COMBO_INDEX, _COMBO_HANDS, strict=True)
                if hand[0] not in cards and hand[1] not in cards
            )
            if not allowed:
                return (0, 0, 0, 0, 0), {}
            sample = _replay(
                weights,
                folds[key],
                seed + i,
                seed + len(jobs) + i if verify else None,
                hero=hero,
                batches=batches,
                per_batch=per_batch,
                exe=exe,
                track_mass=True,
                track_splits=True,
                track_composition=track_composition,
            )
            reach = sample["reach"]
            end = sample["steps"][-1]
            if track_composition:
                end["baseVsCalls"] = sample["base"]
            part = allowed, reach["rate"], reach["margin"], end["equity"], end["margin"]
            return part, end

        with ThreadPoolExecutor(max_workers=6) as pool:
            runs = list(pool.map(one, range(len(jobs))))
    data = {"seed": seed, "batches": batches, "perBatch": per_batch}
    for k, p in cases.items():
        data[k] = {"folds": p.folds, "raise": p.raise_id, "reply": p.reply, "hands": {}}
    for i in range(0, len(jobs), 3):
        k, hero, _ = jobs[i]
        row = combine([part for part, _ in runs[i : i + 3]])
        # The second stratum conditions on the known calls. A split earns
        # half the pot but has its own stack outcome when prize EV matters.
        calls = runs[i + 1][1]
        if track_composition:
            row["baseVsCalls"] = calls["baseVsCalls"]
            for name in ("composition", "runout"):
                row[name] = calls[name]
                row["margin95"][name] = calls[name + "Margin"]
        for outcome in ("win", "split", "loss"):
            row[outcome + "VsCalls"] = calls[outcome]
            row["margin95"][outcome + "VsCalls"] = calls[outcome + "Margin"]
        data[k]["hands"][hero] = row
    return data
