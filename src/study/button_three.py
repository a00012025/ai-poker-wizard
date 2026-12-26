"""Conditional all-the-way showdowns, never a model of postflop play.

For each observed BTN open and SB response, fix one suit representative of
BB's class. All seat policies are suit symmetric. Each physical BTN/SB pair
gets its class reach per combination times its conditional action rate.
The second experiment adds five hidden pairs, each weighted by the seat's
probability of folding at its actual decision. Reject all overlaps jointly.
Given the retained physical cards, draw five cards without replacement.

The 11.9bb opener always completes to 12bb in this illustration. Both blinds
match 12bb on a call or 14bb on a shove. The BB-vs-SB share is a hypothetical
comparison on the same board when no side pot exists. No later action filters
a range. Neither chip EV nor prize EV is inferred from these probabilities.

Results are fractions in [0, 1]. margin95 is a pointwise normal-approximation
half-width, 1.96 times the empirical standard deviation of a single-deal share
divided by sqrt(number of included deals). It covers Monte Carlo error only.
The denominator for beatGivenBtn excludes every deal except sole BTN wins.
It counts a BB-SB tie as a non-win. The two shares use actual split fractions.

blind_cold reuses the engine with SB fixed and BB as the other blind.
It supplies the later BTN action. On a fold only the blind ranks count.
On a call the main-pot ties also give BTN its proportional share.
button_overcall fixes BTN and compares the main pot alone, removing the
BB from contention on folds while still accounting for both of its cards.
"""

import subprocess
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from math import fsum, isclose, isfinite, sqrt

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CARD_INDEX, _CLASS_INDICES, _COMBO_HANDS, _COMBO_INDEX
from src.study.bubble_showdown import COVERED_STACKS
from src.study.bunching import BUBBLE_GAME, _check, _strategy, compiled

FOLDS = ["t11618-" + seat for seat in POSITION_ORDER[:5]]
OPENER = "t11618-BTN"
SMALL = "br-t11618-BTN-R2"
HEROES = ("AQs", "AKo", "JJ", "TT")
SAMPLES = 4_000_000
SEED = 11618000


@dataclass
class Case:
    response: str
    decision: str
    button: dict[str, float]
    small: dict[str, float]
    folds: list[dict[str, float]]


def decision_at(nodes, key, actor, history, pot, parent):
    node = nodes.get(key)
    if not node or node["parent"] != parent:
        raise ValueError(f"Missing or disconnected decision at {key}")
    _check(node, actor, history, pot, BUBBLE_GAME, COVERED_STACKS)
    return node


def first_in(nodes):
    """The original five folds and the BTN decision, before choosing a size."""
    folds = []
    for i, key in enumerate(FOLDS):
        node = decision_at(
            nodes,
            key,
            POSITION_ORDER[i],
            "-".join(["F"] * i),
            2.5,
            FOLDS[i - 1] if i else None,
        )
        folds.append(_strategy(node, "F"))
    history = "F-F-F-F-F"
    btn = decision_at(nodes, OPENER, "BTN", history, 2.5, FOLDS[-1])
    return folds, btn


def min_open(nodes):
    """Five prior folders and the full BTN and SB policies on a 2bb open."""
    folds, opener = first_in(nodes)
    sb = decision_at(nodes, SMALL, "SB", opener["line"][0] + "-R2", 4.5, OPENER)
    return folds, _strategy(opener, "R2", include_reach=True), sb


def reply(node, reach, hand):
    """Validate partial, conditional reply frequencies against first action mass."""
    row = node["hands"].get(hand)
    if not row or reach <= 0 or not isclose(row["reach"], reach, abs_tol=1e-8):
        raise ValueError(f"Missing or inconsistent reach for {hand}")
    freq = row["freq"]
    if (
        len(freq) != 2
        or not all(0 <= p <= 1 for p in freq)
        or not isclose(fsum(freq), 1, abs_tol=1e-8)
    ):
        raise ValueError(f"Invalid response for {hand}")
    return freq


def final_choice(node, weights, hands):
    """A zero call frequency is allowed for a hypothetical showdown."""
    if [a["code"] for a in node["actions"]] != ["F", "C"]:
        raise ValueError("Expected a fold or call facing the final bet")
    for hand in hands:
        reply(node, weights[hand] * len(_CLASS_INDICES[hand]), hand)
        ev = node["hands"][hand]["ev"]
        if len(ev) != 2 or not all(map(isfinite, ev)):
            raise ValueError(f"No exact price for {hand}")


def cases(nodes):
    """Validate the public first-in, response and final BB nodes as a unit."""
    folds, btn = first_in(nodes)
    history = btn["line"][0]
    result = {}
    for opened, size in (("R12", 12), ("R11.9", 11.9)):
        button = _strategy(btn, opened, include_reach=True)
        response = f"br-{OPENER}-{opened}"
        line = history + "-" + opened
        sb = decision_at(nodes, response, "SB", line, 2.5 + size, OPENER)
        for action in ("R14", "C"):
            small = _strategy(sb, action, include_reach=True)
            decision = response.replace(".", "p") + "-" + action
            pot = 2 + size + (14 if action == "R14" else size)
            bb = decision_at(nodes, decision, "BB", line + "-" + action, pot, response)
            if any(not bb["hands"].get(h, {}).get("reach", 0) > 0 for h in HEROES):
                raise ValueError(f"Missing BB hand at {decision}")
            result[opened + "-" + action] = Case(
                response, decision, button, small, folds
            )
    return result


def summary(counts, *, response=None, main_only=False):
    """Ranks run in order hero, responding player, other live player."""
    if response not in (None, "F", "C"):
        raise ValueError("Expected a call or fold")
    compare_blinds = not main_only and response != "F"
    events = []
    for (hero, btn, other), count in counts.items():
        # A folded seat cannot win. The two remaining ranks still order
        # the live hands, including when the dead hand beat both.
        live = (hero, other) if response == "F" else (hero, btn, other)
        first = max(live)
        tied = live.count(first)
        row = {"main": (hero == first) / tied}
        if compare_blinds:
            row["side"] = (hero > other) + 0.5 * (hero == other)
        row.update(
            win=hero == first and tied == 1,
            split=hero == first and tied > 1,
            loss=hero < first,
        )
        if compare_blinds:
            row.update(
                sideOnly=btn > hero > other,
                sideSplitOnly=btn > hero == other,
                zero=hero < other,
                btnWin=btn == 2,
                beatGivenBtn=(hero > other) if btn == 2 else None,
            )
        if compare_blinds and response == "C":
            row.update(
                btnMain=(btn == first) / tied,
                btnSplit=btn == first and tied > 1,
                splitGivenBtn=(hero == other) if btn == 2 else None,
            )
        events.append((count, row))
    metrics, margins = {}, {}
    for key in events[0][1]:
        values = [(n, row[key]) for n, row in events if row[key] is not None]
        total = sum(n for n, _ in values)
        if not total:
            raise ValueError(f"No observations for {key}")
        mean = fsum(n * x for n, x in values) / total
        variance = fsum(n * (x - mean) ** 2 for n, x in values) / total
        metrics[key] = round(mean, 8)
        margins[key] = round(1.96 * sqrt(variance / total), 8)
    return {**metrics, "margin95": margins}


def simulate(
    button, small, folds, *, hero, samples, seed, exe, response=None, main_only=False
):
    """The original BTN and SB arguments occupy the two opponent slots."""
    if hero not in _CLASS_INDICES or len(folds) != 5:
        raise ValueError("Need a hero class and exactly five prior folds")
    if not 1 <= samples < 2**31 or not 0 <= seed < 2**64 - 1:
        raise ValueError("Invalid simulation size or seed")
    first, second = _COMBO_INDEX[_CLASS_INDICES[hero][0]]
    rows = [f"{_CARD_INDEX[first]} {_CARD_INDEX[second]} {samples} {seed}"]
    ranges = (button, small, *folds)
    for (a, b), name in zip(_COMBO_INDEX, _COMBO_HANDS, strict=True):
        weights = " ".join(str(freq[name]) for freq in ranges)
        rows.append(f"{_CARD_INDEX[a]} {_CARD_INDEX[b]} {weights}")
    result = subprocess.run(
        [exe],
        input="\n".join(rows) + "\n",
        text=True,
        stdout=subprocess.PIPE,
        check=False,
    )
    if result.returncode == 2:
        raise ValueError("No jointly legal deals accepted")
    result.check_returncode()
    histograms = {2: {}, 7: {}}
    for line in result.stdout.splitlines():
        players, fixed, btn, other, count = map(int, line.split())
        histograms[players][fixed, btn, other] = count
    if any(sum(rows.values()) != samples for rows in histograms.values()):
        raise ValueError("Incomplete three-way sample")
    return {
        mode: summary(histograms[n], response=response, main_only=main_only)
        for mode, n in [("base", 2), ("folded", 7)]
    }


def run_samples(jobs, samples, seed):
    """Compile once, using a separate seed pair per line and hero."""
    with compiled("button_three") as exe:

        def one(job):
            i, inputs = job
            return simulate(**inputs, samples=samples, seed=seed + 2 * i, exe=exe)

        with ThreadPoolExecutor(max_workers=8) as pool:
            return list(pool.map(one, enumerate(jobs)))


def sample_replies(
    lines, heroes, replies, opponent, folds, samples, seed, *, main_only=False
):
    """Deal each observed response separately, without resampling a folded hand.

    Slots in the compiled scorer represent the fixed seat, responding seat
    and other opponent. The original BB study calls the last two BTN and SB.
    """
    jobs = [(response, h) for response in lines for h in heroes]
    inputs = [
        {
            "hero": h,
            "button": replies[action],
            "small": opponent,
            "folds": folds,
            "response": action,
            "main_only": main_only,
        }
        for action, h in jobs
    ]
    for (action, h), row in zip(jobs, run_samples(inputs, samples, seed), strict=True):
        lines[action]["hands"][h] = row


def study(nodes, *, samples=SAMPLES, seed=SEED):
    spots = cases(nodes)
    jobs = [(key, h) for key in spots for h in HEROES]
    lines = {
        key: {
            "sb": p.response,
            "bb": p.decision,
            "mainPot": 37,
            "sidePot": 4 if key.endswith("-R14") else 0,
            "hands": {},
        }
        for key, p in spots.items()
    }
    inputs = [
        {
            "button": spots[key].button,
            "small": spots[key].small,
            "folds": spots[key].folds,
            "hero": h,
        }
        for key, h in jobs
    ]
    for (key, h), row in zip(jobs, run_samples(inputs, samples, seed), strict=True):
        lines[key]["hands"][h] = row
    return {
        "samples": samples,
        "seed": seed,
        "button": OPENER,
        "folds": FOLDS,
        "assumption": (
            "BTN 一律補到 12bb。小盲跟注時兩盲都補到 12bb，此時只比兩盲是假設，沒有邊池。"
            "小盲推時兩盲都到 14bb。三家直接發到河牌，沒有重算後續策略或獎金 EV。"
        ),
        "lines": lines,
    }
