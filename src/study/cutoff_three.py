"""Conditional main and side shares after CO opens 2bb and SB shoves 34bb.

Two perspectives share the public 169-class inputs. CO faces BB's actual
fold or call and always completes to 24bb for the comparison. BB completes
to 34bb and faces CO's response *to that call*. Neither fixed hero's
own final decision is a selection weight. Folded hands never win a pot.
The five earlier folds include the button, which faced the CO open.
"""

from dataclasses import dataclass

from src.hands.position_constants import POSITION_ORDER
from src.study.blind_reraise import _after_action
from src.study.bunching import (
    BUBBLE_GAME,
    BUBBLE_PKO_GAME,
    QUARTER_GAME,
    QUARTER_PKO_GAME,
    _check,
    _strategy,
)
from src.study.button_three import SAMPLES, run_samples

SEED = 937011943
STACKS = [22, 26, 28, 38, 24, 32, 36, 34]
PROFILES = {
    9765: ("i25a", "od-9765-CO-BTN", QUARTER_GAME),
    9370: ("p25", "response-9370-BTN", QUARTER_PKO_GAME),
    11617: ("t11617", "ai30-BTN", BUBBLE_GAME),
    11943: ("k11943", "cold-11943-CO-BTN", BUBBLE_PKO_GAME),
}
HEROES = {"CO": ("QQ", "JJ", "AKs", "AKo", "KQs"), "BB": ("88", "99", "AQo")}


@dataclass
class Ranges:
    small: dict[str, float]
    big: dict[str, dict[str, float]]
    cutoff: dict[str, dict[str, float]]
    folds: list[dict[str, float]]
    missing: float


def keys(table):
    stem, button, _ = PROFILES[table]
    first = [stem + "-" + seat for seat in POSITION_ORDER[:5]]
    cold = f"cold-{table}-CO-"
    small = "ai30-SB" if table == 11617 else cold + "SB"
    return [
        *first,
        button,
        small,
        cold + "jam-BB",
        cold + "jam-back",
        f"response-{table}-last",
    ]


def ranges(nodes, table):
    _, _, game = PROFILES[table]
    ids = keys(table)
    stage = "PCT25" if table in (9765, 9370) else "BUBBLE152PT"
    rows = [nodes[k] for k in ids]
    op, btn, sb, bb, back, last = rows[4:]
    parents = [None, *ids[:8], ids[7]]
    # Two SB exports jump straight back to CO. The intervening BTN fold
    # still changes the sampling distribution and has its own full node.
    if table in (9370, 9765):
        parents[6] = ids[4]
    actions = ["F"] * 4 + ["R2", "F", "R34"]
    lines = ["-".join(actions[:i]) for i in range(8)]
    lines.extend([lines[7] + "-F", lines[7] + "-C"])
    pots = [2.5] * 5 + [4.5, 4.5, 38, 38, 71]
    seats = [*POSITION_ORDER, "CO", "CO"]
    for row, seat, line, pot, parent in zip(
        rows, seats, lines, pots, parents, strict=True
    ):
        _check(row, seat, line, pot, game, STACKS)
        if (
            row["parent"] != parent
            or row["stage"] != stage
            or row["bounties"] != op["bounties"]
        ):
            raise ValueError("Inconsistent table, stage or parent at " + seat)
    if not any(a["code"] == "R34" and a["jam"] for a in sb["actions"]):
        raise ValueError("Expected a shove by the covering small blind")
    for n in (bb, back, last):
        if [a["code"] for a in n["actions"]] != ["F", "C"]:
            raise ValueError("Expected an all-in decision")
        if any(h not in n["hands"] for h in HEROES[n["actor"]]):
            raise ValueError("Missing featured hand")
    folds = [_strategy(n, "F") for n in [*rows[:4], btn]]
    small = _strategy(sb, "R34", include_reach=True)
    opened = _strategy(op, "R2", include_reach=True)
    big = {code: _strategy(bb, code, include_reach=True) for code in ("F", "C")}
    cutoff = {}
    for code in ("F", "C"):
        cutoff[code], missing = _after_action(last, code, opened)
    # The two PKO exports omit 0.004 K4s and 0.0124 87s respectively.
    # Treat neither as a fold nor a call and reject any loss of support.
    allowed = {9370: {"K4s"}, 11943: {"87s"}}.get(table, set())
    absent = {h for h, w in opened.items() if w and h not in last["hands"]}
    expected = {9370: 0.004, 11943: 0.0124}.get(table, 0)
    if absent != allowed or abs(missing - expected) > 1e-8:
        raise ValueError("Unexpected missing opener reply")
    return Ranges(small, big, cutoff, folds, missing)


def study(nodes, *, samples=SAMPLES, seed=SEED):
    jobs, results, tables = [], [], {}
    for table in PROFILES:
        spot = ranges(nodes, table)
        data = {"ids": keys(table), "missingCombos": round(spot.missing, 6)}
        tables[table] = data
        for seat, replies in [("CO", spot.big), ("BB", spot.cutoff)]:
            data[seat] = {}
            for code, weights in replies.items():
                # CO's effective 24bb caps its share. A folded BB leaves its
                # blind, and a folded CO leaves the 2bb it opened.
                main = 73 if code == "C" else 50 if seat == "CO" else 71
                side = 20 if code == "C" and seat == "BB" else 0
                hands = {}
                data[seat][code] = {"mainPot": main, "sidePot": side, "hands": hands}
                for hero in HEROES[seat]:
                    results.append((hands, hero))
                    jobs.append(
                        {
                            "hero": hero,
                            "button": weights,
                            "small": spot.small,
                            "folds": spot.folds,
                            "response": code,
                            "main_only": seat == "CO",
                        }
                    )
    for (hands, hero), row in zip(
        results, run_samples(jobs, samples, seed), strict=True
    ):
        hands[hero] = row
    return {"samples": samples, "seed": seed, "tables": tables}
