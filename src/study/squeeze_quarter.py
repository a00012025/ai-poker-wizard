"""All-in responses after a 2.1bb open and one flat, 25bb stacks.

Openers pay 22.9 more when calling a direct shove. BB faces a different
price after squeezing to 8.1 and seeing UTG call and HJ jam.
"""

from math import hypot, isfinite

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES
from src.study import jam_replies
from src.study.bunching import _check, _observed_reach, _strategy, compiled
from src.study.button_reshove import chip_reply_ranges
from src.study.button_three import SAMPLES, final_choice, simulate
from src.study.squeeze_overcall import BATCHES, Ranges, estimate, folded_blockers

GAMES = {
    "CO": ("UTG+1", "HJ", 31.7),
    "SB": ("UTG+1", "CO", 31.2),
    "BB": ("UTG", "HJ", 30.7),
}
PRICE = 22.9
BB_PRICE = jam_replies.JamPrice(6.7, 24, {"FC": 53.6, "CF": 53.6, "CC": 76.5})
BB_HANDS = ("KJs", "KQs", "AJs", "AQo", "99", "AA")
HANDS = ("88", "99", "TT", "AQo", "AQs", "AJs")
SEED = 25261227


def paths(aggressor):
    opener, caller, _ = GAMES[aggressor]
    first, flat, jam = map(POSITION_ORDER.index, [opener, caller, aggressor])
    line, keys = [], []
    for i, actor in enumerate(POSITION_ORDER):
        if i <= first:
            key = "c25-" + actor
        elif i <= flat:
            key = f"d25-{opener}-{actor}-2"
        elif i < jam:
            key = f"sq-d25-{opener}-{caller}-{actor}"
        elif i == jam:
            key = "x-MTTMRonlyGeneral-25.0-" + "-".join(line)
        else:
            key = f"sq25-{aggressor}-RAI-{actor}"
        keys.append(key)
        line.append({opener: "R2.1", caller: "C"}.get(actor, "F"))
    answer = f"sq25-{aggressor}-RAI-{opener}"
    return [*keys, answer, answer + "-C"]


BEHIND = paths("BB")[-2] + "-F"
EIGHT = "sq25-BB-R8.1-UTG"
BACKJAM_KEYS = paths("BB")[:8] + [
    EIGHT,
    EIGHT + "-C",
    EIGHT + "-C-RAI",
    EIGHT + "-C-RAI-C",
]
BACKJAM_HANDS = ("77", "88", "99")
BACKJAM_PRICE = 25 - 8.1
KEYS = {BEHIND, *BACKJAM_KEYS}.union(*(paths(k) for k in GAMES))


def _line(nodes, keys, opener, caller, squeeze, responses):
    """Check the eight-seat history, including folders, then every live response."""
    moves = {opener: ("R2.1", 4.6), caller: ("C", 6.7), **squeeze}
    seats = [(s, *moves.get(s, ("F", None))) for s in POSITION_ORDER]
    prior, amount = None, 2.5
    history, folds = [], []
    for key, (seat, action, end) in zip(keys, seats + responses, strict=True):
        node = nodes.get(key)
        if not node or node["parent"] != prior:
            raise ValueError(f"Missing or disconnected decision at {key}")
        _check(node, seat, "-".join(history), amount, "MTTMRonlyGeneral", [25] * 8)
        all_in = action == "RAI" or (action == "C" and "RAI" in history)
        if not any(a["code"] == action and a["jam"] == all_in for a in node["actions"]):
            raise ValueError(f"Unexpected wager at {key}")
        if action == "F":
            folds.append(_strategy(node, action))
            if not history:
                prior = key
        else:
            prior, amount = key, end
        history.append(action)
    return folds


def ranges(nodes, aggressor):
    opener, caller, pot = GAMES[aggressor]
    keys = paths(aggressor)
    folds = _line(
        nodes,
        keys,
        opener,
        caller,
        {aggressor: ("RAI", pot)},
        [(opener, "C", round(pot + PRICE, 1)), (caller, "C", None)],
    )
    opened, flat, jam = (
        nodes[keys[POSITION_ORDER.index(s)]] for s in (opener, caller, aggressor)
    )
    final_choice(nodes[keys[-2]], _strategy(opened, "R2.1", include_reach=True), HANDS)
    reply, unknown, differences = chip_reply_ranges(flat, "C", nodes[keys[-1]])
    return Ranges(folds, _strategy(jam, "RAI"), reply, unknown, differences)


def _arrivals(nodes, key, expected, differences, *, allow_missing=False):
    """Use each seat's latest reach once. A reply can refine a rounded prior."""
    node = nodes[key]
    live = dict.fromkeys(expected, 0.0)
    for hand, row in node["hands"].items():
        prior = expected.get(hand)
        live[hand] = _observed_reach(node, hand, prior)
        size = len(_CLASS_INDICES[hand])
        before = prior * size
        if abs(before - row["reach"]) > 1e-8:
            differences[key + ":" + hand] = [round(before, 8), row["reach"]]
    for hand, weight in expected.items():
        if weight and not live[hand] and not (allow_missing and weight < 0.005):
            raise ValueError(f"Missing {node['actor']} response for {hand}")
    return live


def backjam_ranges(nodes):
    """BB raised to 8.1, UTG called, HJ jammed. UTG can still fold or call."""
    keys = BACKJAM_KEYS
    folds = _line(
        nodes,
        keys,
        "UTG",
        "HJ",
        {"BB": ("R8.1", 13.8)},
        [
            ("UTG", "C", 19.8),
            ("HJ", "RAI", 42.7),
            ("BB", "C", 59.6),
            ("UTG", "C", None),
        ],
    )
    utg, hj, bb, final = (nodes[k] for k in keys[-4:])
    if any(
        [a["code"] for a in n["actions"]] != actions
        for n, actions in (
            (utg, ["F", "C", "RAI"]),
            (hj, ["F", "C", "RAI"]),
            (bb, ["F", "C"]),
            (final, ["F", "C"]),
        )
    ):
        raise ValueError("Unexpected response to the 8.1bb squeeze")
    differences = {}

    def incoming(index, code, end):
        prior = _strategy(nodes[keys[index]], code, include_reach=True)
        return _arrivals(nodes, keys[end], prior, differences)

    opened = incoming(0, "R2.1", -4)
    flat = incoming(3, "C", -3)
    final_choice(bb, incoming(7, "R8.1", -2), BACKJAM_HANDS)
    jam = dict.fromkeys(flat, 0.0)
    for hand, row in hj["hands"].items():
        jam[hand] = flat[hand] * row["freq"][2]
    called = dict.fromkeys(opened, 0.0)
    for hand, row in utg["hands"].items():
        called[hand] = opened[hand] * row["freq"][1]

    # Unlike the initial open, UTG's second choice is shown to five decimals.
    # Without the verified low-weight excerpt, e.g. 77 at 0.004 per combo,
    # keep that mass separate instead of silently assuming a fold.
    last = _arrivals(nodes, keys[-1], called, differences, allow_missing=True)
    reply = {code: dict.fromkeys(last, 0.0) for code in ("F", "C")}
    unknown = dict.fromkeys(last, 0.0)
    for h, weight in called.items():
        if not last[h]:
            unknown[h] = weight
            continue
        if abs(weight - last[h]) > opened[h] * 5e-6 + 1e-9:
            raise ValueError(f"Wrong UTG reach after calling to 8.1bb for {h}")
        for code, rate in zip(("F", "C"), final["hands"][h]["freq"], strict=True):
            reply[code][h] = last[h] * rate
    return Ranges(folds, jam, reply, unknown, differences)


def jam_ranges(nodes, spot):
    """BB alone faces no uncommitted seats behind the two original investors."""
    keys = paths("BB")
    after = nodes[BEHIND]
    _check(after, "HJ", "R2.1-F-F-C-F-F-F-RAI-F", 30.7, "MTTMRonlyGeneral", [25] * 8)
    if after["parent"] != keys[-2] or not after["actions"][-1]["jam"]:
        raise ValueError("Expected HJ's response after UTG folds")
    if any(spot.unknown.values()):
        raise ValueError("Missing a reply after UTG calls")
    differences = {keys[-1]: spot.differences}
    return jam_replies.Ranges(
        folds=spot.folds,
        opener=jam_replies.observed(nodes, keys[0], "R2.1", keys[-2], differences),
        second={
            "F": jam_replies.observed(nodes, keys[3], "C", BEHIND, differences),
            "C": spot.reply,
        },
        differences=differences,
    )


def value(pot, rate, heads, three, *, price=PRICE):
    """Net chips relative to folding when both potential callers owe the same."""
    if not all(isfinite(v) and 0 <= v <= 1 for v in (rate, heads, three)):
        raise ValueError("Invalid probability or equity")
    return (1 - rate) * pot * heads + rate * (pot + price) * three - price


def _price(table, hand, mode, price, *, margin=False):
    mix = table["foldedBlockers"]["hands"] if mode == "folded" else table["blockers"]
    row = mix[hand]
    lines = table["lines"]
    pot, final = (lines[k]["mainPot"] for k in ("F", "C"))
    heads, three = (lines[k]["hands"][hand][mode] for k in ("F", "C"))
    p = row["callKnown"]
    ev = value(pot, p, heads["main"], three["main"], price=price)
    # Missing replies could return nothing or the entire three-way pot.
    low = (1 - row["missing"]) * (ev + price) - price
    result = {"known": ev, "low": low, "high": low + final * row["missing"]}
    if margin:
        # Three independent streams. The unconditioned blocker ratio is exact.
        result["margin95"] = hypot(
            (1 - p) * pot * heads["margin95"]["main"],
            p * final * three["margin95"]["main"],
            (final * three["main"] - pot * heads["main"])
            * row.get("margin95", {}).get("callKnown", 0),
        )
    return result


def _backjam(nodes, samples, seed):
    spot = backjam_ranges(nodes)
    price = BACKJAM_PRICE
    single = nodes[BACKJAM_KEYS[-1]]["pot"]
    pots = {"F": single, "C": single + price}
    table = estimate(spot, BACKJAM_HANDS, pots, samples=samples, seed=seed)
    return {
        "keys": BACKJAM_KEYS,
        "seed": seed,
        "price": price,
        "missing": {
            h: w * len(_CLASS_INDICES[h]) for h, w in spot.unknown.items() if w
        },
        "prices": {
            h: {
                mode: _price(table, h, mode, price, margin=True)
                for mode in ("base", "folded")
            }
            for h in BACKJAM_HANDS
        },
        **table,
    }


def replay_backjam(nodes, *, samples=SAMPLES, seed=25008100):
    """Separately sample UTG folds that remove both of BB's remaining set outs.

    The hidden-card kernel estimates P(call) and P(same pair | fold). Independent
    showdown streams keep UTG's two cards out of the deck even on a fold.
    Margins cover sampling error only, not differences from the published EVs.
    """
    spot = backjam_ranges(nodes)
    if any(spot.unknown.values()):
        raise ValueError("Need all UTG replies, including the low-weight 77")
    if not BATCHES <= samples < 2**31:
        raise ValueError(f"Expected at least {BATCHES} samples and fewer than 2^31")
    folded, called = spot.reply["F"], spot.reply["C"]
    pot = nodes[BACKJAM_KEYS[-1]]["pot"]
    decision = nodes[BACKJAM_KEYS[-2]]["hands"]
    hands = {}
    with compiled("button_cold") as deals, compiled("button_three") as boards:
        for i, h in enumerate(("88", "99")):
            start = seed + 8 * i  # two blocker runs and three pairs of board seeds
            other = folded | {h: 0}
            same = dict.fromkeys(folded, 0) | {h: folded[h]}
            call, match = (
                folded_blockers(
                    h,
                    (no, yes, spot.unknown),
                    spot.jam,
                    spot.folds,
                    seed=start + j,
                    per_batch=samples // BATCHES,
                    exe=deals,
                )[1]
                for j, (no, yes) in enumerate(((folded, called), (other, same)))
            )
            p, q = call["callKnown"], match["callKnown"]
            branches = {}
            for j, (name, weights, probability, action) in enumerate(
                (
                    ("foldOther", other, (1 - p) * (1 - q), "F"),
                    ("foldSamePair", same, (1 - p) * q, "F"),
                    ("call", called, p, "C"),
                )
            ):
                result = simulate(
                    weights,
                    spot.jam,
                    spot.folds,
                    hero=h,
                    samples=samples,
                    seed=start + 2 + 2 * j,
                    exe=boards,
                    response=action,
                    main_only=True,
                )["folded"]
                final = pot + (BACKJAM_PRICE if action == "C" else 0)
                branches[name] = {
                    "probability": probability,
                    "equity": result["main"],
                    "netBB": final * result["main"] - BACKJAM_PRICE,
                    "margin95BB": final * result["margin95"]["main"],
                }
            other_ev = branches["foldOther"]["netBB"]
            same_ev = branches["foldSamePair"]["netBB"]
            call_ev = branches["call"]["netBB"]
            fold_ev = (1 - q) * other_ev + q * same_ev
            fold, take = decision[h]["ev"]
            hands[h] = {
                "utg": branches,
                "solverCallMinusFoldBB": round(take - fold, 3),
                "estimatedCallMinusFoldBB": (1 - p) * fold_ev + p * call_ev,
                # Delta method for two ratios and three independent showdowns.
                "margin95BB": hypot(
                    (call_ev - fold_ev) * call["margin95"]["callKnown"],
                    (1 - p) * (same_ev - other_ev) * match["margin95"]["callKnown"],
                    *(v["probability"] * v["margin95BB"] for v in branches.values()),
                ),
            }
    return {"samplesPerBranch": samples, "seed": seed, "hands": hands}


def study(nodes, *, samples=SAMPLES, seed=SEED):
    tables = {}
    for i, (aggressor, (_, _, pot)) in enumerate(GAMES.items()):
        spot = ranges(nodes, aggressor)
        pots = {"F": round(pot + PRICE, 1), "C": round(pot + 2 * PRICE, 1)}
        start = seed + i * len(HANDS) * 5
        result = estimate(spot, HANDS, pots, samples=samples, seed=start)
        prices = {h: _price(result, h, "folded", PRICE) for h in HANDS}
        tables[aggressor] = {
            "keys": paths(aggressor),
            "seed": start,
            "prices": prices,
            **result,
        }
    big = jam_ranges(nodes, ranges(nodes, "BB"))
    start = seed + len(GAMES) * len(HANDS) * 5
    jam = {
        "extraReply": BEHIND,
        "seed": start,
        "differences": big.differences,
        "hands": jam_replies.evaluate(
            big,
            BB_HANDS,
            BB_PRICE,
            samples=samples,
            batches=128,
            per_batch=max(1, samples // 128),
            seed=start,
        ),
    }
    return {
        "price": PRICE,
        "seed": seed,
        "samples": samples,
        "tables": tables,
        "jam": jam,
        # BB's direct shove reserves two response seeds and two seeds for
        # each of its three possible showdowns per hero.
        "backjam": _backjam(nodes, samples, start + 8 * len(BB_HANDS)),
    }
