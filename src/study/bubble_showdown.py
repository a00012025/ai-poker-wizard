"""Showdown estimates with actual folds at the bubble, including uncalled chips."""

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import (
    BUBBLE_GAME,
    BUBBLE_PKO_GAME,
    QUARTER_GAME,
    Profile,
    _check,
    _seat_study,
    _strategy,
    _validate_jam,
)

BUBBLE_EARLY = ["ai20-" + seat for seat in POSITION_ORDER[:4]]
BUBBLE_HANDS = ("33", "44", "55", "A2o", "A3o", "QJs")
BUBBLE_STACKS = [50, 18, 22, 24, 16, 12, 14, 4]
BUBBLE_REJAMS = ("44", "66", "A2o", "A9o", "Q9s")
CALLER_HANDS = ("88", "99", "ATo", "AJo", "A9s", "KQs")
COVERED_EARLY = ["t11618-" + seat for seat in POSITION_ORDER[:4]]
COVERED_HANDS = ("65s", "54s", "K9o", "T8o", "Q5s", "Q4s", "98o", "96s", "64s", "76s")
COVERED_STACKS = [24, 18, 22, 50, 4, 12, 14, 16]
BUTTON_RETURN_HANDS = ("K9o", "K9s", "AKo", "88", "A8s")
SHORT_BLIND_STACKS = [45, 50, 35, 25, 40, 20, 10, 15]
SHORT_BLIND_HANDS = ("66", "77", "88", "A7s", "A9o", "KJs", "QJs")
SHORT_BOUNTY_HANDS = ("44", "55", "66", "KTs", "QJs", "KJs")


def button_return_profile(nodes, icm):
    """BB has 16bb but can only put the button's remaining 10bb at risk."""
    game = BUBBLE_GAME if icm else "MTTGeneral_8m"
    prefix = "t11618-" if icm else "f7965-"
    keys = [prefix + seat for seat in POSITION_ORDER[:6]]
    sb = "br-t11618-BTN-R2" if icm else "ft-7965-BTN-SB-R2"
    jam = "bub-11618-BTN-BB-R2" if icm else "ft-7965-BTN-BB-R2"
    decision = ("br-t11618" if icm else "return-7965") + "-BTN-R2-F-R12"
    actions = ["F"] * 5 + ["R2", "F", "R12"]
    for i, key in enumerate(keys + [sb, jam, decision]):
        actor = POSITION_ORDER[i] if i < 8 else "BTN"
        pot = 2.5 if i < 6 else 4.5 if i < 8 else 15.5
        _check(nodes[key], actor, "-".join(actions[:i]), pot, game, COVERED_STACKS)
        parent = jam if i == 8 else keys[min(i - 1, 5)] if i else None
        if nodes[key]["parent"] != parent:
            raise ValueError(f"Unexpected path to {key}")
    opened = _strategy(nodes[keys[-1]], "R2", include_reach=True)
    _validate_jam(nodes, jam, decision, BUTTON_RETURN_HANDS, "R12")
    for h in BUTTON_RETURN_HANDS:
        if not opened[h]:
            raise ValueError(f"BTN never opens {h} to 2bb")
    folds = [_strategy(nodes[k], "F") for k in keys[:5] + [sb]]
    weights = _strategy(nodes[jam], "R12", include_reach=True)
    return Profile("BB", jam, decision, 25.5, [sb], [], weights, folds)


def button_return_study(nodes, *, batches=128, per_batch=80000, seed=20261230, verify=False):
    """Compare identical button prices and stacks using each strategy's own six folds."""
    result = {}
    for icm, label in enumerate(("chip", "bubble")):
        spot = button_return_profile(nodes, icm)
        opener = nodes[spot.jam]["parent"]
        folds = [opener.removesuffix("BTN") + seat for seat in POSITION_ORDER[:5]] + spot.late
        result[label] = _seat_study(
            spot, BUTTON_RETURN_HANDS, folds, 10, batches, per_batch,
            seed + 2 * icm * len(BUTTON_RETURN_HANDS), verify, opener=opener, track_splits=True,
        )
    return result


def _bubble_line(
    nodes, size, *, early=BUBBLE_EARLY, opener="ai20-CO", stacks=BUBBLE_STACKS,
    late=None, bb=None, game=BUBBLE_GAME,
):
    if late is None:
        btn = f"br-{opener}-R{size}"
        late = [btn, btn + "-F"]
    decision = bb or late[-1] + "-F"
    actions = ["F"] * len(early) + [f"R{size}"] + ["F"] * len(late)
    if len(actions) != len(POSITION_ORDER) - 1:
        raise ValueError("Every earlier seat must have a strategy before BB acts")
    for i, key in enumerate([*early, opener, *late, decision]):
        _check(
            nodes[key], POSITION_ORDER[i], "-".join(actions[:i]),
            2.5 if i <= len(early) else 2.5 + size, game, stacks,
        )
        parent = early[i - 1] if 0 < i <= len(early) else opener if i > len(early) else None
        if nodes[key]["parent"] != parent:
            raise ValueError(f"Wrong fold or open at {key}")
    folds = [_strategy(nodes[key], "F") for key in [*early, *late]]
    return opener, late, decision, folds


def short_blind_profile(nodes, *, pko=False):
    """The 15bb blind is covered by BTN in ICM or by CO in the bounty event."""
    if pko:
        prefix, seat, size = "k11969-", "CO", 20
        game, hands = BUBBLE_PKO_GAME, SHORT_BOUNTY_HANDS
        late = ["response-11969-jam-BTN", "response-11969-jam-SB"]
    else:
        prefix, seat, size = "t11601-", "BTN", 15
        game, hands = BUBBLE_GAME, SHORT_BLIND_HANDS
        late = ["fu-11601-BTN-R15-SB"]
    early = [prefix + s for s in POSITION_ORDER[:POSITION_ORDER.index(seat)]]
    jam, late, decision, folds = _bubble_line(
        nodes, size, early=early, opener=prefix + seat, stacks=SHORT_BLIND_STACKS,
        late=late, bb=f"{prefix}BB-{seat}-jam", game=game,
    )
    _validate_jam(nodes, jam, decision, hands, f"R{size}")
    shoves = _strategy(nodes[jam], f"R{size}", include_reach=True)
    # A short blind cannot win the extra five posted to cover the button.
    pot = nodes[decision]["pot"] + 14 - (size - SHORT_BLIND_STACKS[-1])
    return Profile(seat, jam, decision, pot, late, [], shoves, folds)


def short_blind_study(nodes, *, pko=False, batches=128, per_batch=80000, seed=20261227, verify=False):
    spot = short_blind_profile(nodes, pko=pko)
    prefix = spot.jam.removesuffix(spot.seat)
    folds = [prefix + s for s in POSITION_ORDER[:POSITION_ORDER.index(spot.seat)]] + spot.late
    hands = SHORT_BOUNTY_HANDS if pko else SHORT_BLIND_HANDS
    return _seat_study(
        spot, hands, folds, 14, batches, per_batch, seed, verify,
        track_splits=True, track_composition=True,
    )


def bubble_profile(nodes):
    """CO has 16bb, BTN 12bb, SB 14bb and BB 4bb. Only the latter calls."""
    jam, late, decision, folds = _bubble_line(nodes, 14)
    _validate_jam(nodes, jam, decision, BUBBLE_HANDS, "R14")
    # The display includes the 10bb that CO gets back when BTN and SB fold.
    pot = nodes[decision]["pot"] - (14 - BUBBLE_STACKS[-1]) + (BUBBLE_STACKS[-1] - 1)
    shoves = _strategy(nodes[jam], "R14", include_reach=True)
    return Profile("CO", jam, decision, pot, late, [], shoves, folds)


def covered_profile(nodes):
    """BB covers the CO all-in. There is no uncalled excess to return."""
    jam, late, decision, folds = _bubble_line(
        nodes, 4, early=COVERED_EARLY, opener="t11618-CO", stacks=COVERED_STACKS, bb="bub-11618-CO-BB-R4",
    )
    _validate_jam(nodes, jam, decision, COVERED_HANDS, "R4")
    shoves = _strategy(nodes[jam], "R4", include_reach=True)
    return Profile("CO", jam, decision, nodes[decision]["pot"] + 3, late, [], shoves, folds)


def bubble_open_profile(nodes):
    """BB moves in. Only a pure CO call preserves its full opening range."""
    co, late, jam, folds = _bubble_line(nodes, 2)
    decision = jam + "-R4"
    reply = nodes[decision]
    _check(reply, "CO", "F-F-F-F-R2-F-F-R4", 7.5, BUBBLE_GAME, BUBBLE_STACKS)
    _validate_jam(nodes, jam, decision, ["J9o"], "R4")
    if [a["freq"] for a in reply["actions"]] != [0, 1] or any(
        row["freq"][0] or row["freq"][1] <= 0 for row in reply["hands"].values()
    ):
        raise ValueError("A partial call changes the opponent range and the fold payoff")
    calls = _strategy(nodes[co], "R2", include_reach=True)
    return Profile("BB", jam, decision, reply["pot"] + 2, late, [], calls, folds)


def caller_profile(nodes, seat):
    """Condition on CO playing heads up against this caller, with BB folding.

    The outcome is a conditional equity, not the EV of calling. In particular
    the other players can overcall in the real decision.
    """
    if seat not in ("BTN", "SB"):
        raise ValueError("Expected the button or small blind")
    jam, late, _, folds = _bubble_line(nodes, 14)
    btn, sb = late
    caller = btn if seat == "BTN" else sb
    _validate_jam(nodes, jam, caller, CALLER_HANDS, "R14")
    price = nodes[caller]["depth"] - (0.5 if seat == "SB" else 0)
    pot = nodes[caller]["pot"] + price
    if seat == "BTN":
        late = [btn + "-C", btn + "-C-F"]
        _check(nodes[late[0]], "SB", "F-F-F-F-R14-C", pot, BUBBLE_GAME, BUBBLE_STACKS)
        if nodes[late[0]]["parent"] != caller:
            raise ValueError("SB must face a BTN call")
        line = "F-F-F-F-R14-C-F"
    else:
        late = [btn, sb + "-C"]
        line = "F-F-F-F-R14-F-C"
    _check(nodes[late[-1]], "BB", line, pot, BUBBLE_GAME, BUBBLE_STACKS)
    if nodes[late[-1]]["parent"] != caller:
        raise ValueError("BB must face the selected caller")
    folds[4:] = [_strategy(nodes[key], "F") for key in late]
    shoves = _strategy(nodes[jam], "R14", include_reach=True)
    # Once BB folds, only the covering amount and dead money are contested.
    contested = pot - (14 - nodes[caller]["depth"])
    return Profile("CO", jam, caller, contested, late, [], shoves, folds)


def bubble_study(nodes, *, batches=128, per_batch=80000, seed=20261226, verify=False):
    spot = bubble_profile(nodes)
    open_spot = bubble_open_profile(nodes)
    result = _seat_study(
        spot, BUBBLE_HANDS, BUBBLE_EARLY + spot.late, 3,
        batches, per_batch, seed, verify, track_splits=True,
        fixed=(("44", "KQo"), ("KQo", "44")),
    )
    result["againstOpen"] = _seat_study(
        open_spot, BUBBLE_REJAMS, BUBBLE_EARLY + open_spot.late, 2,
        batches, per_batch, seed + 2 * (len(BUBBLE_HANDS) + 2), verify,
        opener=spot.jam, track_splits=True,
    )
    result["callers"] = {}
    offset = 2 * (len(BUBBLE_HANDS) + 2 + len(BUBBLE_REJAMS))
    for seat in ("BTN", "SB"):
        caller = caller_profile(nodes, seat)
        price = nodes[caller.decision]["depth"] - (0.5 if seat == "SB" else 0)
        result["callers"][seat] = _seat_study(
            caller, CALLER_HANDS, BUBBLE_EARLY + caller.late, price,
            batches, per_batch, seed + offset, verify, track_splits=True,
            callers_behind=2 if seat == "BTN" else 1,
        )
        offset += 2 * len(CALLER_HANDS)
    covered = covered_profile(nodes)
    fixed = "AJo"
    if covered.shoves[fixed] != 1:
        raise ValueError("The fixed opponent must actually shove every combination")
    result["shortCutoff"] = _seat_study(
        covered, COVERED_HANDS, COVERED_EARLY + covered.late, 3,
        batches, per_batch, seed + offset, verify, track_splits=True,
        fixed=(("65s", fixed), ("K9o", fixed)),
    )
    result["shortCutoff"]["fixedOpponent"] = fixed
    return result

SYMMETRIC_STAGES = {"PCT25": (9634, QUARTER_GAME), "BUBBLE152PT": (11571, BUBBLE_GAME)}
SYMMETRIC_HANDS = {
    "CO": ("77", "88", "AJo", "ATs", "ATo", "A5s"),
    "BTN": ("66", "77", "88", "ATo", "AJo", "ATs", "A5s", "KJs", "A9o"),
}


def symmetric_return_profile(nodes, stage, seat):
    """All eight players start with 20bb. The same six opponents fold in seat order."""
    tid, game = SYMMETRIC_STAGES[stage]
    hands = SYMMETRIC_HANDS[seat]
    pos = POSITION_ORDER.index(seat)
    prefix = f"ic-{tid}-"
    opener = prefix + seat
    stacks = [20] * 8
    _, late, jam, folds = _bubble_line(
        nodes, 2, early=[prefix + s for s in POSITION_ORDER[:pos]], opener=opener,
        late=[f"{opener}-{s}-R2" for s in POSITION_ORDER[pos + 1:-1]],
        stacks=stacks, bb=opener + "-BB-R2", game=game,
    )
    decision = jam + "-R20"
    _check(nodes[decision], seat, nodes[jam]["line"][0] + "-R20", 23.5, game, stacks)
    _validate_jam(nodes, jam, decision, hands, "R20")
    opened = _strategy(nodes[opener], "R2", include_reach=True)
    if any(not opened[h] for h in hands):
        raise ValueError(f"All selected hands must reach the {seat} raise to 2bb")
    shoves = _strategy(nodes[jam], "R20", include_reach=True)
    return Profile("BB", jam, decision, 41.5, late, [], shoves, folds)


def symmetric_return_study(nodes, *, batches=128, per_batch=80000, seed=20261229, verify=False):
    """Equity first, then the chances of losing the entire stack, tying and winning."""
    results = {}
    for stage in SYMMETRIC_STAGES:
        for seat, hands in SYMMETRIC_HANDS.items():
            spot = symmetric_return_profile(nodes, stage, seat)
            opener = nodes[spot.jam]["parent"]
            prefix = opener.removesuffix(seat)
            early = [prefix + s for s in POSITION_ORDER[:POSITION_ORDER.index(seat)]]
            results[opener] = _seat_study(
                spot, hands, early + spot.late, 18, batches, per_batch, seed, verify,
                opener=opener, track_splits=True, track_composition=True,
            )
            seed += 2 * len(hands)
    return results
