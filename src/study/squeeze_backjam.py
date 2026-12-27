"""BTN calls the 20bb back-jam after BB squeezes to 6bb and calls SB.

Use each blind's latest reach, which already includes its first action.
Base weights enumerate physical (SB, BB) pairs. Folded shares instead
condition all seven opponents on nonoverlapping cards. Never combine
the folded rows with the blocker-only A8o frequency.
"""

from collections import defaultdict
from dataclasses import dataclass
from math import fsum, isfinite

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES, _COMBO_HANDS, _COMBO_INDEX
from src.study.bunching import _check, _observed_reach, _strategy
from src.study.button_three import SAMPLES, run_samples

FOLDS = ["c20-" + seat for seat in POSITION_ORDER[:5]]
BUTTON = "c20-BTN"
SMALL = "d20-BTN-SB-2"
BIG = "sq20-BTN-SB-BB"
PRICE = BIG + "-raise"
JAM = "pair-" + PRICE + "-SB-C"
CALL = "duo-sq20-BB-backjam"
END = "duo-sq20-BTN-C"
KEYS = [*FOLDS, BUTTON, SMALL, BIG, PRICE, JAM, CALL, END]
HEROES = ("55", "66", "77", "88", "99")
SEED = 20000614


@dataclass
class Response:
    weights: dict[str, float]
    missing: dict[str, float]


@dataclass
class Ranges:
    folds: list[dict[str, float]]
    small: Response
    big: Response


def _check_line(nodes):
    history = ["F"] * 5 + ["R2", "C", "R6", "C", "RAI", "C"]
    actors = [*POSITION_ORDER, "BTN", "SB", "BB", "BTN"]
    pots = [2.5] * 6 + [4.5, 6, 11, 15, 33, 47]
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
        action = history[i] if i < len(history) else "C"
        all_in = key in (JAM, CALL, END)
        if not any(
            a["code"] == action and a.get("jam") == all_in for a in node["actions"]
        ):
            raise ValueError(f"Unexpected wager at {key}")


def _blind(initial, action, last):
    prior = _strategy(initial, action, include_reach=True)
    result = dict.fromkeys(prior, 0.0)
    missing = {}
    index = len(last["actions"]) - 1
    for hand, p in prior.items():
        if hand in last["hands"]:
            reach = _observed_reach(last, hand, p)
            result[hand] = reach * last["hands"][hand]["freq"][index]
        elif p:
            # Only an upper bound on possible missing response mass.
            missing[hand] = min(1, p + 0.0025 + 5e-6 / len(_CLASS_INDICES[hand]))
    return Response(result, missing)


def ranges(nodes):
    _check_line(nodes)
    for key, expected in [
        (PRICE, ["F", "C", "RAI"]),
        (JAM, ["F", "C", "RAI"]),
        (CALL, ["F", "C"]),
        (END, ["F", "C"]),
    ]:
        if [a["code"] for a in nodes[key]["actions"]] != expected:
            raise ValueError(f"Unexpected response choices at {key}")
    opened = _strategy(nodes[BUTTON], "R2", include_reach=True)
    for hand in HEROES:
        reach = _observed_reach(nodes[PRICE], hand, opened[hand])
        called = reach * nodes[PRICE]["hands"][hand]["freq"][1]
        _observed_reach(nodes[END], hand, called)
        ev = nodes[END]["hands"][hand]["ev"]
        if len(ev) != 2 or not all(
            isinstance(x, (float, int)) and isfinite(x) for x in ev
        ):
            raise ValueError(f"Missing BTN price for {hand}")
    return Ranges(
        [_strategy(nodes[k], "F") for k in FOLDS],
        _blind(nodes[SMALL], "C", nodes[JAM]),
        _blind(nodes[BIG], "R6", nodes[CALL]),
    )


def blockers(hero, deal):
    """Fixed hero, unnormalized joint deal counts by SB holding.

    The missing upper bound permits all unreported hands to continue.
    A missing SB and a missing BB in one deal contribute only once.
    """
    fixed = set(_COMBO_INDEX[_CLASS_INDICES[hero][0]])
    live = [
        (cards, k)
        for cards, k in zip(_COMBO_INDEX, _COMBO_HANDS, strict=True)
        if fixed.isdisjoint(cards)
    ]
    bb = [
        (cards, deal.big.weights[k], deal.big.missing.get(k, 0))
        for cards, k in live
        if deal.big.weights[k] or k in deal.big.missing
    ]
    joint = defaultdict(float)
    a8 = total = missing = 0.0
    for cards, hand in live:
        w = deal.small.weights[hand]
        u = deal.small.missing.get(hand, 0)
        if not w and not u:
            continue
        total += w
        if hand == "A8o":
            a8 += w
        for (x, y), b, v in bb:
            if x in cards or y in cards:
                continue
            if w and b:
                joint[hand] += w * b
            missing += w * v + u * (b + v)
    known = fsum(joint.values())
    selected = joint.get("A8o", 0)
    if not 0 < selected < known:
        raise ValueError(f"Need A8o and another live SB shove against {hero}")
    return {
        "a8o": selected / known,
        "a8oCombos": a8,
        "smallCombos": total,
        "joint": dict(joint),
        "a8oLower": selected / (known + missing),
        "a8oUpper": (selected + missing) / (known + missing),
        "missing": missing / (known + missing),
    }


def study(nodes, *, samples=SAMPLES, seed=SEED):
    deal = ranges(nodes)
    weights = {hero: blockers(hero, deal) for hero in HEROES}
    sb = deal.small.weights
    scenarios = {
        "all": sb,
        "a8o": {h: w if h == "A8o" else 0.0 for h, w in sb.items()},
        "withoutA8o": sb | {"A8o": 0.0},
    }
    # The two opponent slots in button_three are SB then BB here.
    jobs = [(key, h) for key in scenarios for h in HEROES]
    inputs = [
        {
            "hero": h,
            "button": scenarios[key],
            "small": deal.big.weights,
            "folds": deal.folds,
            "main_only": True,
        }
        for key, h in jobs
    ]
    lines = {key: {"hands": {}} for key in scenarios}
    for (key, h), row in zip(jobs, run_samples(inputs, samples, seed), strict=True):
        lines[key]["hands"][h] = row
    return {
        "samples": samples,
        "seed": seed,
        "folds": FOLDS,
        "button": BUTTON,
        "small": SMALL,
        "big": BIG,
        "price": PRICE,
        "backjam": JAM,
        "call": CALL,
        "decision": END,
        "cost": 14,
        "mainPot": 61,
        "assumption": (
            "BTN 已跟到 6bb。小盲推、大盲跟，假設 BTN 也補 14bb。"
            "兩盲以最後一次決定的到達量乘當下行動頻率。只用已知回應，平分按實際份額計。"
            "只保留或扣掉小盲 A8o 時不重算策略。互擋比例未計前五家棄牌，誤差只計抽樣。"
        ),
        "blockers": weights,
        "lines": lines,
    }
