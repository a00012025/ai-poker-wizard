"""BTN's hypothetical 20bb call after a small-blind flat and a big-blind jam.

Enumerate mutually legal blind holdings exactly for the blocker-only SB
response probabilities. Unreported replies have their own mass. The bounds
assign all of it to calls or to folds, never to a guessed hand strategy.
For the fold-conditioned bounds, jointly sample the five earlier folds and
enumerate all compatible SB and BB cards for every draw. Conditional
showdown shares use observed replies only and independent random streams.
"""

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from math import fsum, isfinite

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES, _COMBO_HANDS, _COMBO_INDEX
from src.study.bunching import _check, _strategy, compiled
from src.study.button_cold import simulate as joint_responses
from src.study.button_reshove import reply_ranges
from src.study.button_three import SAMPLES, final_choice, sample_replies

FOLDS = ["c20-" + seat for seat in POSITION_ORDER[:5]]
BUTTON = "c20-BTN"
SMALL = "d20-BTN-SB-2"
BIG = "sq20-BTN-SB-BB"
DECISION = BIG + "-jam"
ANSWER = "pair-" + DECISION + "-SB-C"
KEYS = [*FOLDS, BUTTON, SMALL, BIG, DECISION, ANSWER]
HEROES = ("K8s", "K9s", "KTs", "A5o")
SEED = 20000900
BATCHES = 128


@dataclass
class Ranges:
    folds: list[dict[str, float]]
    big: dict[str, float]
    small: dict[str, dict[str, float]]
    unknown: dict[str, float]
    differences: dict[str, list[float]]


def _split(initial, final):
    """Use the measured SB flat mass once, then the final conditional F/C mix.

    The 20bb flat percentages are on a 0.005 grid. The final node reports
    reach separately (e.g. 0.376 for J9s versus four times 0.095). Check
    the two measurements within half a grid unit per combination and keep
    the differences for audit. No final frequencies are changed or filled.
    """
    flat = _strategy(initial, "C", include_reach=True)
    rows, differences = {}, {}
    for hand, row in final["hands"].items():
        if not flat.get(hand):
            raise ValueError(f"No initial SB call for {hand}")
        size = len(_CLASS_INDICES[hand])
        expected, observed = flat[hand] * size, row["reach"]
        if not 0 < observed <= size or abs(observed - expected) > 0.0025 * size + 5e-6:
            raise ValueError(f"Inconsistent SB reach for {hand}")
        if abs(observed - expected) > 1e-8:
            differences[hand] = [round(expected, 8), observed]
        # reply_ranges checks and partitions mass in the initial node's units.
        rows[hand] = row | {"reach": expected}
    fold, call, missing = reply_ranges(initial, "C", final | {"hands": rows})
    return {"F": fold, "C": call}, missing, differences


def ranges(nodes):
    history = ["F"] * 5 + ["R2", "C", "RAI", "C"]
    actors = [*POSITION_ORDER, "BTN", "SB"]
    pots = [2.5] * 6 + [4.5, 6, 25, 43]
    for i, key in enumerate(KEYS):
        node = nodes.get(key)
        if not node or node["parent"] != (KEYS[i - 1] if i else None):
            raise ValueError(f"Missing or disconnected decision at {key}")
        _check(
            node,
            actors[i],
            "-".join(history[:i]),
            pots[i],
            "MTTMRonlyGeneral",
            [20] * 8,
        )
    for key, code in [(BIG, "RAI"), (DECISION, "C"), (ANSWER, "C")]:
        if not any(a["code"] == code and a["jam"] for a in nodes[key]["actions"]):
            raise ValueError(f"Expected all-in {code} at {key}")
    # BTN's actual response is a price check, never an extra range filter.
    opened = _strategy(nodes[BUTTON], "R2", include_reach=True)
    final_choice(nodes[DECISION], opened, HEROES)
    small, unknown, differences = _split(nodes[SMALL], nodes[ANSWER])
    return Ranges(
        [_strategy(nodes[k], "F") for k in FOLDS],
        _strategy(nodes[BIG], "RAI"),
        small,
        unknown,
        differences,
    )


def blockers(hero, parts, big):
    """Joint SB/BB mass, before assigning cards to the first five seats."""
    fixed = set(_COMBO_INDEX[_CLASS_INDICES[hero][0]])
    live = [
        (cards, hand)
        for cards, hand in zip(_COMBO_INDEX, _COMBO_HANDS, strict=True)
        if fixed.isdisjoint(cards)
    ]
    jams = [(cards, big[h]) for cards, h in live if big.get(h)]
    terms = [[], [], []]
    for cards, hand in live:
        if not any(part.get(hand) for part in parts):
            continue
        # Summing the remaining BB mass, rather than normalizing it for
        # each SB holding, preserves blockers between the two opponents.
        available = fsum(w for (a, b), w in jams if a not in cards and b not in cards)
        for group, weights in zip(terms, parts, strict=True):
            group.append(available * weights.get(hand, 0))
    fold, call, missing = map(fsum, terms)
    total = fold + call + missing
    if min(fold, call) <= 0 or missing < 0 or not isfinite(total):
        raise ValueError(f"Need legal observed SB folds and calls for {hero}")
    return {
        "callKnown": call / (fold + call),
        "callLower": call / total,
        "callUpper": (call + missing) / total,
        "missing": missing / total,
    }


def folded_blockers(hero, parts, big, folds, *, seed, per_batch, exe):
    """Estimate P(SB calls | five folds, BTN cards, SB flat, BB jam).

    The joint kernel's first bucket per seat denotes the event of interest.
    BB's entire input is already conditioned on a jam. Put that mass in the
    first bucket and SB's calls first, so the joint event is an overcall.
    The kernel totals legal mass across hidden deals before dividing; its
    margins are 1.96 batch standard errors for each ratio.
    """
    fold, call, unknown = parts
    zero = dict.fromkeys(big, 0)
    result = joint_responses(
        (big, zero, zero),
        (call, fold, unknown),
        folds,
        hero=hero,
        seed=seed,
        batches=BATCHES,
        per_batch=per_batch,
        exe=exe,
    )
    fields = {
        "callKnown": "bothKnown",
        "callLower": "bothLower",
        "callUpper": "bothUpper",
        "missing": "missing",
    }
    exact = blockers(hero, parts, big)
    for key, metric in fields.items():
        if abs(exact[key] - result["base"][metric]) > 1e-9:
            raise ValueError(f"Blind enumeration disagrees for {hero} {key}")
    row = result["folded"]
    return exact, {
        **{k: row[m] for k, m in fields.items()},
        "margin95": {k: row["margin95"][m] for k, m in fields.items()},
    }


def study(nodes, *, samples=SAMPLES, seed=SEED):
    spot = ranges(nodes)
    parts = [spot.small["F"], spot.small["C"], spot.unknown]
    lines = {
        action: {"mainPot": pot, "hands": {}} for action, pot in [("F", 43), ("C", 61)]
    }
    # Reserve both existing showdown streams per hand and reply first.
    start = (seed + 2 * len(lines) * len(HEROES)) % 2**64
    per_batch = max(1, samples // BATCHES)
    with ThreadPoolExecutor(max_workers=1 + len(HEROES)) as pool:
        showdowns = pool.submit(
            sample_replies,
            lines,
            HEROES,
            spot.small,
            spot.big,
            spot.folds,
            samples,
            seed,
            main_only=True,
        )
        with compiled("button_cold") as exe:
            estimates = {
                h: pool.submit(
                    folded_blockers,
                    h,
                    parts,
                    spot.big,
                    spot.folds,
                    seed=(start + i) % 2**64,
                    per_batch=per_batch,
                    exe=exe,
                )
                for i, h in enumerate(HEROES)
            }
            results = {h: job.result() for h, job in estimates.items()}
        showdowns.result()
    return {
        "samples": samples,
        "seed": seed,
        "folds": FOLDS,
        "button": BUTTON,
        "small": SMALL,
        "big": BIG,
        "decision": DECISION,
        "reply": ANSWER,
        "assumption": (
            "假設 BTN 跟到 20bb。小盲棄牌時底牌仍在牌堆外，兩家爭 43bb。小盲跟注則三家爭 61bb。"
            "只用已知回應估計各自攤牌份額。小盲跟注率先精算 BTN 和兩盲的阻擋效應，再按前五家"
            "各自的棄牌頻率抽出十張牌，每次列舉剩餘兩盲的合法組合。95% 誤差只計抽樣，"
            "未回報的牌另算上下限。組數採初次平跟量，另列與最後回應到達量的差異。"
        ),
        "reachDifferences": spot.differences,
        "blockers": {h: base for h, (base, _) in results.items()},
        "foldedBlockers": {
            "seed": start,
            "batches": BATCHES,
            "perBatch": per_batch,
            "hands": {h: folded for h, (_, folded) in results.items()},
        },
        "lines": lines,
    }
