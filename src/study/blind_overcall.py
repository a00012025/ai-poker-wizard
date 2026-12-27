"""Showdowns for BB's final 14bb call when BTN shoves to 15bb and SB calls 10bb.

Both live opponents are weighted by their exact actions, not a combined
14.9/15bb range. BB can call for this comparison even at zero solver frequency.
A BB loss to BTN yields zero chips, including deals where SB also loses;
nothing here infers an exit position, prize or change in ICM EV.
"""

from src.hands.position_constants import POSITION_ORDER
from src.study.bubble_showdown import SHORT_BLIND_STACKS
from src.study.bunching import (
    BUBBLE_160_GAME,
    BUBBLE_180_GAME,
    BUBBLE_GAME,
    QUARTER_GAME,
    _check,
    _strategy,
)
from src.study.button_three import SAMPLES, Case, final_choice, run_samples

# Each hand uses seed + 2 * job index, plus one for the five-fold model.
SEED = 95721500
HEROES = ("88", "99", "TT", "JJ", "77", "AKo", "AQs", "AKs", "AQo", "AJs", "KQs")
TABLES = {
    9572: (250, QUARTER_GAME),
    9524: (180, BUBBLE_180_GAME),
    11588: (160, BUBBLE_160_GAME),
    11601: (152, BUBBLE_GAME),
}
METRICS = ("win", "split", "loss", "sideOnly", "sideSplitOnly", "main", "side", "zero")


def keys(table):
    return [
        *(f"t{table}-{seat}" for seat in POSITION_ORDER[:6]),
        f"fu-{table}-BTN-R15-SB",
        f"response-{table}-R15-over",
    ]


def ranges(nodes, table):
    _, game = TABLES[table]
    stage = game.removeprefix("MTTGeneral_ICM8m1000PT")
    ids = keys(table)
    actions = ["F"] * 5 + ["R15", "C"]
    pots = [2.5] * 6 + [17.5, 27]
    for i, key in enumerate(ids):
        node = nodes.get(key)
        parent = ids[i - 1] if i else None
        if not node or node["stage"] != stage or node["parent"] != parent:
            raise ValueError(f"Missing or disconnected {stage} decision at {key}")
        _check(
            node,
            POSITION_ORDER[i],
            "-".join(actions[:i]),
            pots[i],
            game,
            SHORT_BLIND_STACKS,
        )
    opener, sb, bb = (nodes[k] for k in ids[5:])
    if not any(a["code"] == "R15" and a["jam"] for a in opener["actions"]):
        raise ValueError("Expected the full 15bb shove")
    for blind in (sb, bb):
        if not any(a["code"] == "C" and a["jam"] for a in blind["actions"]):
            raise ValueError("Expected an all-in call")
        # Neither blind has voluntarily acted. Require the complete menu even
        # though the BB decision is not a selection weight for the simulation.
        final_choice(blind, dict.fromkeys(opener["hands"], 1), opener["hands"])
    folds = [_strategy(nodes[key], "F") for key in ids[:5]]
    button = _strategy(opener, "R15", include_reach=True)
    small = _strategy(sb, "C", include_reach=True)
    return Case(ids[6], ids[7], button, small, folds)


def shares(result):
    """Exclude engine metrics named after its default opponent seats."""
    return {
        **{k: result[k] for k in METRICS},
        "margin95": {k: result["margin95"][k] for k in METRICS},
    }


def study(nodes, *, samples=SAMPLES, seed=SEED):
    lines, jobs, targets = {}, [], []
    for table, (remaining, _) in TABLES.items():
        spot = ranges(nodes, table)
        ids = keys(table)
        hands = {}
        lines[str(table)] = {
            "remaining": remaining,
            "folds": ids[:5],
            "button": ids[5],
            "sb": spot.response,
            "bb": spot.decision,
            "hands": hands,
        }
        for h in HEROES:
            targets.append((hands, h))
            # Engine order: BB, main-only opponent (SB), side opponent (BTN).
            jobs.append(
                {
                    "hero": h,
                    "button": spot.small,
                    "small": spot.button,
                    "folds": spot.folds,
                }
            )
    for (hands, h), row in zip(targets, run_samples(jobs, samples, seed), strict=True):
        hands[h] = {mode: shares(result) for mode, result in row.items()}
    return {
        "samples": samples,
        "seed": seed,
        "mainPot": 31,
        "sidePot": 10,
        "assumption": (
            "只看 BTN 推到 15bb、小盲跟到 10bb。固定大盲底牌，假設補 14bb 跟注。"
            "三家爭主池，大盲和 BTN 爭邊池。base 不計前五家棄牌，folded 計入。"
            "zero 表示大盲兩池都沒分到，不能據此判定名次或獎金。"
            "margin95 是各項抽樣估計的 95% 信賴區間半寬。"
        ),
        "lines": lines,
    }
