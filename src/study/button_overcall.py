"""BTN considers completing to 12bb after a small blind shove.

Both blind ranges are conditioned on their actual decisions. BB's cards
are removed on a fold. A BB call creates a 4bb side pot that BTN cannot
win, so none of the shares reported here include the extra blind wagers.
The hypothetical BTN call never filters the two blind strategies.
"""

from dataclasses import dataclass

from src.study.bunching import _strategy
from src.study.button_three import (
    FOLDS,
    OPENER,
    SAMPLES,
    SMALL,
    decision_at,
    final_choice,
    min_open,
    sample_replies,
)

HEROES = ("AKs", "AKo", "QQ", "JJ")
SEED = 11618200
BIG = SMALL + "-R14"


@dataclass
class Ranges:
    big: dict[str, dict[str, float]]
    small: dict[str, float]
    folds: list[dict[str, float]]


def ranges(nodes):
    folds, opened, sb = min_open(nodes)
    line = sb["line"][0] + "-R14"
    bb = decision_at(nodes, BIG, "BB", line, 18, SMALL)
    if not any(a["code"] == "R14" and a["jam"] for a in sb["actions"]):
        raise ValueError("Expected SB all-in to 14bb")
    small = _strategy(sb, "R14", include_reach=True)
    big = {}
    # In this exported branch a folded BB is part of the full line but
    # the linked parent of the BTN decision is the SB shove itself.
    for action, pot, parent in [("F", 18, SMALL), ("C", 31, BIG)]:
        final = decision_at(
            nodes, BIG + "-" + action, "BTN", line + "-" + action, pot, parent
        )
        final_choice(final, opened, HEROES)
        big[action] = _strategy(bb, action, include_reach=True)
    return Ranges(big, small, folds)


def study(nodes, *, samples=SAMPLES, seed=SEED):
    spot = ranges(nodes)
    lines = {
        action: {"decision": BIG + "-" + action, "mainPot": pot, "hands": {}}
        for action, pot in [("F", 26), ("C", 37)]
    }
    sample_replies(
        lines, HEROES, spot.big, spot.small, spot.folds, samples, seed, main_only=True
    )
    return {
        "samples": samples,
        "seed": seed,
        "folds": FOLDS,
        "button": OPENER,
        "small": SMALL,
        "big": BIG,
        "assumption": (
            "BTN 開到 2bb，小盲推 14bb。假設 BTN 都跟到 12bb。大盲棄牌時，他的底牌仍留在牌堆外，"
            "小盲收回 2bb，兩家爭 26bb。大盲跟注時，BTN 只能分 37bb 主池。"
            "各自估算攤牌結果，沒有重算策略或獎金 EV。"
        ),
        "lines": lines,
    }
