"""Three-way 26/13/18 PKO final-table showdowns with a fixed big blind.

The 13bb SB can win only the main pot. The BTN covers both blinds. These are
conditional showdown shares, not predictions of a bounty, rank or prize EV.
"""

from src.hands.position_constants import POSITION_ORDER
from src.study.blind_overcall import shares
from src.study.bunching import FINAL_PKO_GAME, _strategy, compiled
from src.study.button_three import SAMPLES, Case, final_choice, simulate

SEED = 175811813
HEROES = ("A9o", "AJo", "88", "99", "ATs", "KQs")
STACKS = [24, 27, 16, 14, 22, 26, 13, 18]
BOUNTIES = [3.558, 4.079, 2.430, 2.083, 3.298, 3.906, 1.996, 2.691]
KEYS = [
    *(f"f17581-{seat}" for seat in POSITION_ORDER[:6]),
    "ft-17581-BTN-SB-R18",
    "return-17581-BTN-R18-C",
]


def decision(nodes, key, seat, parent, history, pot, stacks, bounties):
    node = nodes.get(key)
    if (
        not node
        or node["parent"] != parent
        or node["mode"] != "PKO"
        or node["gametype"] != FINAL_PKO_GAME
        or node["stage"] != "FT"
        or node["unit"] != "GTOW EV"
        or node["stacks"] != stacks
        or node["bounties"] != bounties
        or node["depth"] != stacks[seat]
        or node["positions"] != POSITION_ORDER
        or node["actor"] != POSITION_ORDER[seat]
        or node["board"]
        or node["street"] != "preflop"
        or node["pot"] != pot
        or node["line"] != ["-".join(history), "", ""]
    ):
        raise ValueError(f"Unexpected decision in PKO final at {key}")
    return node


def ranges(nodes):
    actions = ["F"] * 5 + ["R18", "C", "C"]
    pots = [2.5] * 6 + [20.5, 33]
    for i, key in enumerate(KEYS):
        node = decision(
            nodes, key, i, KEYS[i - 1] if i else None, actions[:i], pots[i], STACKS, BOUNTIES
        )
        if i >= 5 and not any(
            a["code"] == actions[i] and a["jam"] for a in node["actions"]
        ):
            raise ValueError(f"Expected the all-in action at {key}")

    opener, sb, bb = (nodes[k] for k in KEYS[5:])
    button = _strategy(opener, "R18", include_reach=True)
    small = _strategy(sb, "C", include_reach=True)
    for blind in (sb, bb):
        final_choice(blind, dict.fromkeys(button, 1), button)
    folds = [_strategy(nodes[key], "F") for key in KEYS[:5]]
    return Case(KEYS[6], KEYS[7], button, small, folds)


def sample_hands(exe, heroes, main_only, side, folds, samples, seed):
    """The scorer orders the fixed hand, main-only opponent, side opponent."""
    hands = {}
    for i, hero in enumerate(heroes):
        result = simulate(
            main_only, side, folds, hero=hero, samples=samples, seed=seed + 2 * i, exe=exe
        )
        hands[hero] = {mode: shares(row) for mode, row in result.items()}
    return hands


def study(nodes, *, samples=SAMPLES, seed=SEED):
    spot = ranges(nodes)
    with compiled("button_three") as exe:
        hands = sample_hands(
            exe, HEROES, spot.small, spot.button, spot.folds, samples, seed
        )
    return {
        "samples": samples,
        "seed": seed,
        "folds": KEYS[:5],
        "button": KEYS[5],
        "sb": spot.response,
        "bb": spot.decision,
        "mainPot": 40,
        "sidePot": 10,
        "call": 17,
        "assumption": (
            "BTN 推到 18bb，小盲跟到 13bb，假設大盲再付 17bb。"
            "base 不計前五家棄牌，folded 計入。zero 表示大盲沒分到任何一池。"
            "margin95 是各項抽樣估計的 95% 信賴區間半寬，不能用來推算賞金或獎金 EV。"
        ),
        "hands": hands,
    }
