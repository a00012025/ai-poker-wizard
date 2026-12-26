"""SB showdown given BTN 2bb, SB 4bb, BB 14bb, then BTN fold or call.

Condition separately on the two observed BTN actions. A physical BTN hand
is weighted by open * response, exactly once. Its cards are dead even on
a fold. The blind facing SB is drawn from its cold four-bet range. Fixing
SB's hand means its own call rate must not filter any opponent's cards.

The engine scores the fixed hand, BTN, then the other blind. Thus the
same ranks support either the 31bb heads-up pot (including BTN's 2bb)
or the 37bb three-way main and 4bb blind-only side pots. This does not
estimate the probability of reaching either line or tournament EV.
"""

from dataclasses import dataclass
from math import fsum

from src.solver.strategy import _CLASS_INDICES
from src.study.bunching import _strategy
from src.study.button_three import (
    FOLDS,
    OPENER,
    SAMPLES,
    SMALL,
    decision_at,
    final_choice,
    min_open,
    reply,
    sample_replies,
)

HEROES = ("TT", "AKs", "KK", "AJs")
SEED = 11618100
BIG = SMALL + "-R4"
RESPONSE = BIG + "-R14"


@dataclass
class Ranges:
    button: dict[str, dict[str, float]]
    big: dict[str, float]
    folds: list[dict[str, float]]
    missing: dict[str, float]


def ranges(nodes):
    folds, opened, sb = min_open(nodes)
    line = sb["line"][0]
    bb = decision_at(nodes, BIG, "BB", line + "-R4", 8, SMALL)
    line += "-R4-R14"
    btn = decision_at(nodes, RESPONSE, "BTN", line, 21, BIG)
    raised = _strategy(sb, "R4", include_reach=True)
    shoved = _strategy(bb, "R14", include_reach=True)
    if not any(a["code"] == "R14" and a["jam"] for a in bb["actions"]):
        raise ValueError("Expected BB effective all-in to 14bb")
    actions = ("F", "C")
    button = {a: dict.fromkeys(opened, 0.0) for a in actions}
    for action, pot in [("F", 21), ("C", 31)]:
        final = decision_at(
            nodes, RESPONSE + "-" + action, "SB", line + "-" + action, pot, RESPONSE
        )
        final_choice(final, raised, HEROES)
    if tuple(a["code"] for a in btn["actions"]) != actions:
        raise ValueError("Expected a BTN fold or call")
    missing = {}
    for hand, mass in opened.items():
        if not mass:
            continue
        combos = mass * len(_CLASS_INDICES[hand])
        if hand not in btn["hands"]:
            # Only the four published trace opens may lack a reply. No
            # missing branch receives a guessed fold or a guessed call.
            if hand not in {"K4s", "Q7s", "99", "55"}:
                raise ValueError(f"Missing BTN response for {hand}")
            missing[hand] = round(combos, 8)
            continue
        freqs = reply(btn, combos, hand)
        for action, p in zip(actions, freqs, strict=True):
            button[action][hand] = mass * p
    if fsum(missing.values()) > 0.02300001 or not all(
        any(w.values()) for w in button.values()
    ):
        raise ValueError("Review BTN response coverage")
    return Ranges(button, shoved, folds, missing)


def study(nodes, *, samples=SAMPLES, seed=SEED):
    spot = ranges(nodes)
    lines = {
        action: {
            "decision": RESPONSE + "-" + action,
            "mainPot": main,
            "sidePot": side,
            "hands": {},
        }
        for action, main, side in [("F", 31, 0), ("C", 37, 4)]
    }
    sample_replies(lines, HEROES, spot.button, spot.big, spot.folds, samples, seed)
    return {
        "samples": samples,
        "seed": seed,
        "folds": FOLDS,
        "button": OPENER,
        "small": SMALL,
        "big": BIG,
        "response": RESPONSE,
        "missingButtonCombos": spot.missing,
        "assumption": (
            "BTN 開到 2bb，小盲加到 4bb，大盲推到有效 14bb。假設小盲都跟注。"
            "BTN 棄牌時他的底牌仍留在牌堆外，兩盲爭 31bb。BTN 跟到 12bb 時三家爭 37bb 主池，"
            "兩盲另爭 4bb 邊池。排除缺少回應明細的 BTN 起手牌。各自估算攤牌結果，沒有重算策略或獎金 EV。"
        ),
        "lines": lines,
    }
