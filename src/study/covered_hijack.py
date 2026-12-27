"""Three-way main and side calculations for the 24bb HJ PKO final table.

Only the initial raises/calls of the two live opponents filter the deal.
The five folds are taken at the price each folder actually faced. The hero
always calls, even where the published solution would fold. A zero-payout
showdown is an elimination only in the case where we fix BB, not HJ.
"""

from dataclasses import dataclass

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import _strategy, compiled
from src.study.button_three import SAMPLES, final_choice
from src.study.covered_final import decision, sample_hands

SEED = 17132020
STACKS = [8, 7, 9, 24, 5, 6, 10, 11]
BOUNTIES = [1.223, 1.092, 1.354, 3.624, 0.699, 0.917, 1.528, 1.659]
FIRST = [f"f17132-{seat}" for seat in POSITION_ORDER[:4]]
RETURN = "return-17132-HJ-"
ISOLATION_HANDS = ("66", "77", "88", "99", "AQo", "KQs")


@dataclass(frozen=True)
class Line:
    history: str
    heroes: tuple[str, ...]
    main: float
    call: int
    side: int = 2
    final_key: str | None = None

    @property
    def actions(self):
        return ["F"] * 3 + self.history.split("-")

    @property
    def keys(self):
        # At the first facing decision, before any reply, IDs carry the
        # seat and opening size. From the first non-fold onward, use history.
        actions = self.actions
        keys = FIRST.copy()
        for i in range(4, len(actions) + 1):
            if all(a == "F" for a in actions[4:i]):
                keys.append(f"ft-17132-HJ-{POSITION_ORDER[i]}-{actions[3]}")
            else:
                keys.append(RETURN + "-".join(actions[3:i]))
        if self.final_key:
            keys[-1] = self.final_key
        return keys


LINES = {
    "short": Line("R2-R5-R6-F-F", ("43s", "97o", "Q8o", "A8o", "ATo", "ATs"), 17.5, 4),
    "blinds": Line("R2-F-F-R10-R11", ("66", "AJo", "AQo", "AJs", "KQs", "QJs"), 31, 9),
    "call": Line("R11-F-F-C", ("99", "TT", "AQo", "AQs", "AKo", "KQs"), 31, 10),
    "cutoff": Line(
        "R2-R5-F-F-R11", ISOLATION_HANDS, 16.5, 9, 12, "after17132-HJ-CO-11-HJ"
    ),
    "button": Line(
        "R2-F-R6-F-R11", ISOLATION_HANDS, 19.5, 9, 10, "after17132-HJ-BTN-11-HJ"
    ),
}
KEYS = {k for line in LINES.values() for k in line.keys}


@dataclass
class Ranges:
    first: dict[str, float]
    second: dict[str, float]
    folds: list[dict[str, float]]


def ranges(nodes, case):
    """Validate every prior action and the price facing the fixed hand."""
    line = LINES[case]
    actions, keys = line.actions, line.keys
    actor = 7 if case == "call" else 3
    pot, parent = 2.5, None
    weights = {}
    for i, action in enumerate(actions):
        key = keys[i]
        n = decision(nodes, key, i, parent, actions[:i], pot, STACKS, BOUNTIES)
        if action != "F":
            if i != actor and not any(
                a["code"] == action and a["jam"] for a in n["actions"]
            ):
                raise ValueError(f"Missing all-in at {key}")
            amount = STACKS[i] if action == "C" else int(action[1:])
            pot += amount - (0.5 if i == 6 else 1 if i == 7 else 0)
        weights[i] = _strategy(n, action, include_reach=action != "F")
        # Opening nodes point to the preceding seat, later decisions
        # point to the last player who put money in.
        if i < 4 or action != "F":
            parent = key

    hero = decision(nodes, keys[-1], actor, parent, actions, pot, STACKS, BOUNTIES)
    if hero["actions"][-1]["jam"] != (actor == 7) or pot + line.call != line.main + line.side:
        raise ValueError("Inconsistent final all-in price or side pot")
    prior = weights[3] if actor == 3 else dict.fromkeys(weights[3], 1)
    final_choice(hero, prior, line.heroes)
    live = [i for i, a in enumerate(actions) if a != "F" and i != actor]
    first, second = sorted(live, key=STACKS.__getitem__)
    if line.side != 2 * (min(STACKS[actor], STACKS[second]) - STACKS[first]):
        raise ValueError("Side pot does not match the two larger contributions")
    folds = [weights[i] for i, a in enumerate(actions) if a == "F"]
    return Ranges(weights[first], weights[second], folds)


def study(nodes, *, samples=SAMPLES, seed=SEED):
    lines = {}
    with compiled("button_three") as exe:
        offset = 0
        for name, line in LINES.items():
            spot = ranges(nodes, name)
            keys = line.keys
            hands = sample_hands(
                exe, line.heroes, spot.first, spot.second, spot.folds, samples, seed + offset
            )
            offset += 2 * len(line.heroes)
            lines[name] = {
                "folds": [keys[i] for i, a in enumerate(line.actions) if a == "F"],
                "decision": keys[-1],
                "mainPot": line.main,
                "sidePot": line.side,
                "call": line.call,
                "hands": hands,
            }
    return {
        "samples": samples,
        "seed": seed,
        "assumption": (
            "固定最後行動的 HJ 或大盲底牌，假設跟注。三家爭主池，最短碼不分邊池。"
            "base 不計五家棄牌，folded 計入。zero 表示兩池都沒分到，HJ 仍有籌碼。"
            "margin95 是各項估計的 95% 信賴區間半寬。沒有試算名次、賞金或獎金 EV。"
        ),
        "lines": lines,
    }
