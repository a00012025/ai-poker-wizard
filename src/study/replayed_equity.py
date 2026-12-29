"""Reproduce only independently audited exceptions to the HU equity identities."""

from math import isclose

from src.study.equity import _legal_combos
from src.study.deals import _verify_total

_LEAD_50 = ("MTTGeneral", 50.125, "F-F-F-F-F-R2.3-F-C", "7d6c5c9c", "X-R3.35-C", "R2.55")
_LEAD_20 = ("MTTMRonlyGeneral", 20.125, "F-F-F-F-F-R2-F-C", "7d6c5c9c", "X-R1.8-C", "R4.55")
_SHOVE_50 = ("MTTGeneral", 50.125, "F-F-F-F-F-R2.3-F-R9.8-C", "7d6c5c9c", "R5.3-C", "RAI")
_RAISE_80 = ("MTTGeneral", 80.125, "F-F-F-F-R2.3-F-F-C", "As7d2c4h", "X-R2-R7.55-C", "R26.5-RAI")
# The same nine-high straight flush has a different reported equity and
# reach for each depth and line. No row is interchangeable with another.
_STRAIGHT_FLUSH = {
    _SHOVE_50: (1.00000119, 1.0),
    _LEAD_50: (1.00000632, 0.448000013828),
    _LEAD_20: (1.00000197, 0.340000003576),
}

# Each entry locks the unaltered source and the independently enumerated
# probability. Unknown discrepancies continue to fail the normal validation.
# Audit all 990 flop runouts or 44 rivers per compatible pair, including splits.
_REVIEWED = {
    # 22,035 LJ/UTG+1 pairs x 990 runouts. Also verified all 318 hands
    # with eval7. Only the action after this 1.5bb bet sums to 1.000001175.
    ("MTTGeneral", 30.125, "F-R2.1-R6.3-F-F-F-F-F-C", "4d3h2h", "X-R1.5", ""): (
        {"LJ": 0.600487731, "UTG+1": 0.399513444},
        {"LJ": 0.6004877003931065, "UTG+1": 0.3995122996068934},
    ),
    # 64,529 HJ/CO pairs x 990 runouts, also checked with eval7 including ties.
    # At 1.4bb the two source equities add up to 0.999997742.
    ("MTTGeneral", 35.125, "F-F-F-R2.2-C-F-F-F", "QhTd4h", "R1.4", ""): (
        {"HJ": 0.557689928, "CO": 0.442307814},
        {"HJ": 0.5576899051197516, "CO": 0.4423100948802492},
    ),
    # 106,086 pairs x 44 rivers. After two checks, the reported total is
    # 1.000049162. BB Ac9c wins 0.77948528943 including split pots.
    ("MTTGeneral", 30.125, "F-F-F-F-F-R2.1-F-C", "Ah6d4h2h", "X-X", ""): (
        {"BTN": 0.533806385, "BB": 0.466242777},
        {"BTN": 0.5338064628253448, "BB": 0.46619353717465273},
    ),
    # 66,798 compatible pairs before the button acts.
    ("MTTGeneral", 30.125, "F-F-F-F-F-R2.1-F-R8.2-C", "Ah6d4h", "X", ""): (
        {"BB": 0.53352279, "BTN": 0.466464943},
        {"BB": 0.533522784629127, "BTN": 0.466477215370873},
    ),
    # Same 66,798 pairs after the 1.8bb bet, with different reach weights.
    # The provider totals here sum to 0.999987769, unlike the prior node.
    ("MTTGeneral", 30.125, "F-F-F-F-F-R2.1-F-R8.2-C", "Ah6d4h", "X-R1.8", ""): (
        {"BB": 0.48407797, "BTN": 0.515909799},
        {"BB": 0.48407795223872757, "BTN": 0.5159220477612715},
    ),
    # 64,503 pairs. Both aggregate values pass the usual sum tolerance,
    # but KcJc and As4s cross the 41.5% and 49.5% rounding boundaries.
    ("MTTGeneral", 30.125, "F-F-F-F-F-R2.1-F-R8.2-C", "QhQd6h", "X-R1.8", ""): (
        {"BB": 0.39302475, "BTN": 0.606975949},
        {"BB": 0.3930247570389588, "BTN": 0.6069752429610407},
    ),
    # 66,419 compatible pairs after BTN bets 1.8bb. The reported equities
    # sum to 1.000001473. Keep the exact action line and both original values.
    ("MTTGeneral", 30.125, "F-F-F-F-F-R2.1-F-R8.2-C", "KhTd5h", "X-R1.8", ""): (
        {"BB": 0.394985746, "BTN": 0.605015727},
        {"BB": 0.39498424224897327, "BTN": 0.6050157577510262},
    ),
    # 118,803 pairs on the turn. BB's original weighted hand average
    # 0.41901499966324723 and reported total round to different fifth places.
    ("MTTMRonlyGeneral", 20.125, "F-F-F-F-F-R2-F-C", "Ad6s2h9c", "X-R3-C", "X-R6.3"): (
        {"BTN": 0.580985024, "BB": 0.419015},
        {"BTN": 0.5809850240915049, "BB": 0.41901497590849474},
    ),
    # 36,232 pairs × 44 rivers after CO bets 22.25bb. Both all-hand
    # enumerations (410 combos, eval7 and replay) agree. The original
    # sum of 1.000001092 is outside the standard tolerance.
    ("MTTGeneral", 100.125, "F-F-F-F-R2.3-R8-F-F-R21-C", "7d6c5c9c", "X-X", "R22.25"): (
        {"CO": 0.53938758, "BTN": 0.460613512},
        {"CO": 0.539387531886517, "BTN": 0.46061246811348355},
    ),
    # 142,053 legal pairs × 44 rivers after LJ bets 5.4bb. The original
    # sum is 1.000001052. All 846 hand equities also agree with eval7.
    ("MTTGeneral", 35.125, "F-F-R2.2-F-F-F-F-C", "9h7h3dQd", "X-R1.95-C", "X-R5.4"): (
        {"LJ": 0.59256219, "BB": 0.407438862},
        {"LJ": 0.5925622006379343, "BB": 0.40743779936206637},
    ),
    # 15,306 pairs after BB shoves in the 3bet pot. The totals pass
    # but BTN's 8c7c exceeds 1. Verified all 305 hands with eval7.
    _SHOVE_50: (
        {"BB": 0.49255183, "BTN": 0.507447925},
        {"BB": 0.49255190990277775, "BTN": 0.507448090097222},
    ),
    # 276,438 pairs after BB leads 2.55bb. The source totals sum to
    # 0.999998668. KdJc crosses the 26.5% boundary on exact enumeration.
    _LEAD_50: (
        {"BB": 0.557726886, "BTN": 0.442271782},
        {"BB": 0.5577267704277908, "BTN": 0.44227322957220955},
    ),
    # 123,506 pairs after BB leads 4.55bb. The totals pass the sum check,
    # but BTN's 8c7c exceeds the individual upper bound.
    _LEAD_20: (
        {"BB": 0.566357872, "BTN": 0.433641223},
        {"BB": 0.5663579138932665, "BTN": 0.43364208610673294},
    ),
    # The source Ad7s equity misses the 161.5bb all-in payoff by
    # 0.00007333bb. All 807 hands verified with eval7, 149,009 pairs × 44 rivers.
    _RAISE_80: (
        {"CO": 0.502597441, "BB": 0.497402437},
        {"CO": 0.5025974834357582, "BB": 0.497402516564242},
    ),
}
_FIELDS = ("gametype", "depth", "preflop_actions", "board", "flop_actions", "turn_actions")


def replay_reviewed(raw, params, calculate):
    key = tuple(params.get(k) for k in _FIELDS)
    review = _REVIEWED.get(key)
    if not review or not raw:
        return raw
    reported, checked = review
    players = raw["players_info"]
    pos = [p["player"]["position"] for p in players]
    if len(pos) != 2 or dict(zip(pos, (p["total_eq"] for p in players), strict=True)) != reported:
        return raw
    board = params["board"]
    if raw["game"]["board"] != board:
        raise ValueError("Different board for equity replay")
    hands, invalid = {}, {}
    for seat, player in zip(pos, players, strict=True):
        hands[seat] = {hand: (i, weight) for i, hand, weight, _ in _legal_combos(player, board)}
        for hand, (i, reach) in hands[seat].items():
            eq = player["hand_eqs"][i]
            if type(eq) not in (int, float) or not -1e-6 <= eq <= 1.000001:
                invalid[seat, hand] = (eq, reach)
    # Require the exact source cell, then verify the replay gives it every pot.
    locked = _STRAIGHT_FLUSH.get(key)
    expected = {("BTN", "8c7c"): locked} if locked else {}
    if invalid != expected:
        raise ValueError("Invalid provider equity before replay")
    if key == _RAISE_80:
        index, reach = hands["BB"].get("Ad7s", (None, None))
        if reach != 0.0854025483872 or players[pos.index("BB")]["hand_eqs"][index] != 0.928675771:
            return raw

    result = calculate({
        "board": board,
        "players": {s: [[h, w] for h, (_, w) in rows.items()] for s, rows in hands.items()},
    })
    if result.keys() != reported.keys():
        raise ValueError("Different seats in equity replay")
    corrected, rows = [], []
    for seat, player in zip(pos, players, strict=True):
        recomputed = result[seat]
        eq = recomputed["equity"]
        if not isclose(eq, checked[seat], abs_tol=1e-12, rel_tol=0):
            raise ValueError("The original joint distribution no longer reproduces")
        values = recomputed["hands"]
        if values.keys() != hands[seat].keys():
            raise ValueError("Unmatched hand in equity replay")
        cells = player["hand_eqs"].copy()
        row = []
        for hand, (i, reach) in hands[seat].items():
            value = values[hand]
            if type(value) not in (int, float) or not 0 <= value <= 1:
                raise ValueError("Invalid replay equity")
            if (seat, hand) in invalid and value != 1:
                raise ValueError("Expected the reviewed straight flush to win every river")
            if key == _RAISE_80 and seat == "BB" and hand == "Ad7s" and not isclose(
                value, 0.9286760675167377, abs_tol=1e-12, rel_tol=0
            ):
                raise ValueError("The reviewed Ad7s all-in equity no longer reproduces")
            cells[i] = value
            row.append([hand, reach, value])
        rows.append(row)
        corrected.append(dict(player, hand_eqs=cells, total_eq=eq))
    for i, seat in enumerate(pos):
        _verify_total(rows[i], rows[1-i], checked[seat])
    return dict(raw, players_info=corrected, reportedEquity=reported.copy())
