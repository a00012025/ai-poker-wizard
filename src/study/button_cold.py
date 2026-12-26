"""Can BB win without a showdown after BTN opens to 2bb and SB makes it 4bb?

The first five opening folds precede both raises. A conditional draw of the
ten hidden cards is weighted by the remaining mass of legal BTN and SB
holdings, not by a separately normalized fold probability for that draw.
The SB response applies only after BTN folds to the BB's 14bb shove.

Output probabilities are fractions. Limits assign unreported responses to
all calls or all folds. The known estimate excludes both players' missing
rows. The two sequential rates use the same conservative convention as
bothLower. margin95 is 1.96 batch standard errors, not a solver tolerance.
"""

import subprocess
from concurrent.futures import ThreadPoolExecutor
from math import fsum

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CARD_INDEX, _CLASS_INDICES, _COMBO_HANDS, _COMBO_INDEX
from src.study.bubble_showdown import COVERED_STACKS
from src.study.bunching import BUBBLE_GAME, _check, _strategy, compiled, ratio
from src.study.button_reshove import reply_ranges

FOLDS = ["t11618-" + seat for seat in POSITION_ORDER[:5]]
OPEN = "t11618-BTN"
RAISE = "br-t11618-BTN-R2"
DECISION = RAISE + "-R4"
BUTTON = DECISION + "-R14"
SMALL = BUTTON + "-F"
HANDS = ("44", "55", "66", "77", "88", "99", "TT", "KQo", "AJo", "KQs", "AJs")


def profile(nodes):
    keys = FOLDS + [OPEN, RAISE, DECISION, BUTTON, SMALL]
    actions = ["F"] * 5 + ["R2", "R4", "R14", "F"]
    pots = [2.5] * 6 + [4.5, 8, 21, 21]
    for i, key in enumerate(keys):
        actor = POSITION_ORDER[i] if i < 8 else ("BTN", "SB")[i - 8]
        _check(
            nodes[key],
            actor,
            "-".join(actions[:i]),
            pots[i],
            BUBBLE_GAME,
            COVERED_STACKS,
        )
        if nodes[key]["parent"] != (keys[i - 1] if i else None):
            raise ValueError(f"Wrong previous decision at {key}")
    decision = nodes[DECISION]
    if not any(a["code"] == "R14" and a["jam"] for a in decision["actions"]) or not all(
        decision["hands"].get(h, {}).get("reach") for h in HANDS
    ):
        raise ValueError("Missing BB raise or hand")
    return (
        reply_ranges(nodes[OPEN], "R2", nodes[BUTTON]),
        reply_ranges(nodes[RAISE], "R4", nodes[SMALL]),
        [_strategy(nodes[k], "F") for k in FOLDS],
    )


def summary(rows):
    total, known, lower, upper, btn = zip(*rows, strict=True)
    metrics = {
        "bothLower": (lower, total),
        "bothUpper": (upper, total),
        "bothKnown": (lower, known),
        "buttonFold": (btn, total),
        "smallAfterButton": (lower, btn),
        "missing": ([t - k for t, k in zip(total, known, strict=True)], total),
    }
    results, errors = {}, {}
    for key, (num, den) in metrics.items():
        if fsum(den) <= 0:
            raise ValueError(f"No legal mass for {key}")
        estimate, se = ratio(num, den) if len(rows) > 1 else (num[0] / den[0], 0)
        results[key] = round(estimate, 10)
        errors[key] = round(1.96 * se, 10)
    return {**results, "margin95": errors}


def simulate(button, small, folds, *, hero, seed, batches, per_batch, exe):
    if (
        len(folds) != 5
        or len(button) != 3
        or len(small) != 3
        or batches < 2
        or per_batch < 1
        or not 0 <= seed < 2**64
    ):
        raise ValueError(
            "Expected five folds, two response strategies and independent batches"
        )
    a, b = _COMBO_INDEX[_CLASS_INDICES[hero][0]]
    lines = [f"{_CARD_INDEX[a]} {_CARD_INDEX[b]} {batches} {per_batch} {seed}"]
    ranges = [*button, *small, *folds]
    for (a, b), h in zip(_COMBO_INDEX, _COMBO_HANDS, strict=True):
        rates = " ".join(str(s[h]) for s in ranges)
        lines.append(f"{_CARD_INDEX[a]} {_CARD_INDEX[b]} {rates}")
    result = subprocess.run(
        [exe],
        input="\n".join(lines) + "\n",
        text=True,
        stdout=subprocess.PIPE,
        check=False,
    )
    if result.returncode == 2:
        raise ValueError("No disjoint hidden hands")
    result.check_returncode()
    rows = [list(map(float, line.split())) for line in result.stdout.splitlines()]
    if len(rows) != batches + 1:
        raise ValueError("Missing enumeration or batch")
    return {"base": summary(rows[:1]), "folded": summary(rows[1:])}


def study(nodes, *, batches=128, per_batch=20000, seed=11618800):
    case = profile(nodes)
    with compiled("button_cold") as exe:

        def one(i):
            return simulate(
                *case,
                hero=HANDS[i],
                seed=seed + i,
                batches=batches,
                per_batch=per_batch,
                exe=exe,
            )

        with ThreadPoolExecutor(max_workers=4) as pool:
            hands = dict(zip(HANDS, pool.map(one, range(len(HANDS))), strict=True))
    return {
        "seed": seed,
        "batches": batches,
        "perBatch": per_batch,
        "folds": FOLDS,
        "open": OPEN,
        "raise": RAISE,
        "decision": DECISION,
        "buttonReply": BUTTON,
        "smallReply": SMALL,
        "hands": hands,
    }
