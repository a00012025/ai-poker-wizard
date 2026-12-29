"""A numerical exception never permits bypassing the solver response checks."""

from copy import deepcopy

import pytest

from src.solver.strategy import combo_index_for_hand
from src.study.replayed_equity import replay_reviewed

BB = 0.533522784629127
PARAMS = dict(
    gametype="MTTGeneral",
    depth=30.125,
    board="Ah6d4h",
    preflop_actions="F-F-F-F-F-R2.1-F-R8.2-C",
    flop_actions="X",
    turn_actions="",
)


def snapshot():
    seats = []
    for name, cards, reach, eq in [
        ("BB", "AsKc", 0.00002, 0.53352279),
        ("BTN", "KsQc", 0.8, 0.466464943),
    ]:
        i = combo_index_for_hand(cards)
        row = dict(player={"position": name}, range=[0.0]*1326, hand_eqs=[None]*1326, total_eq=eq)
        row["range"][i] = reach
        row["hand_eqs"][i] = eq
        seats.append(row)
    return {
        "game":{"board": "Ah6d4h", "active_position":"BTN"},
        "action_solutions":[{"action":{"code":"X"}, "evs":[1.45], "strategy":[0.55]}],
        "players_info":seats,
    }


def calculation(query):
    assert query == {
        "board":"Ah6d4h", "players":{"BB":[["AsKc", 0.00002]], "BTN":[["KsQc", 0.8]]}
    }
    return {
        "BB":{"equity":BB, "hands":{"AsKc":BB}},
        "BTN":{"equity":1-BB, "hands":{"KsQc":1-BB}},
    }


def test_keep_raw_for_replay_and_change_only_showdown_values_in_the_teaching_copy():
    raw = snapshot()
    original = deepcopy(raw)
    result = replay_reviewed(raw, PARAMS, calculation)
    assert raw == original
    assert result["action_solutions"] == raw["action_solutions"]
    assert result["reportedEquity"] == {"BB":0.53352279, "BTN":0.466464943}
    for source, row, ratio in zip(raw["players_info"], result["players_info"], (BB, 1-BB), strict=True):
        assert row["range"] == source["range"]
        assert row["total_eq"] == ratio
        assert [v for v in row["hand_eqs"] if v is not None] == [ratio]


@pytest.mark.parametrize("change", [
    {"depth":20.125}, {"gametype":"other"}, {"board":"As6d4h"},
    {"preflop_actions":"R2-C"}, {"flop_actions":"R1.8"}, {"turn_actions":"X"}
])
def test_unknown_solver_lines_are_unchanged_for_the_existing_strict_validator(change):
    raw = snapshot()
    assert replay_reviewed(raw, PARAMS | change, pytest.fail) is raw


@pytest.mark.parametrize("board,price,upstream,expected", [
    (
        "KhTd5h",
        {"flop_actions": "X-R1.8"},
        {"BB": 0.394985746, "BTN": 0.605015727},
        {"BB": 0.39498424224897327, "BTN": 0.6050157577510262},
    ),
    (
        "Ah6d4h",
        {"flop_actions": "X-R1.8"},
        {"BB": 0.48407797, "BTN": 0.515909799},
        {"BB": 0.48407795223872757, "BTN": 0.5159220477612715},
    ),
    (
        "QhQd6h",
        {"flop_actions": "X-R1.8"},
        {"BB": 0.39302475, "BTN": 0.606975949},
        {"BB": 0.3930247570389588, "BTN": 0.6069752429610407},
    ),
    (
        "QhTd4h",
        {"depth": 35.125, "preflop_actions": "F-F-F-R2.2-C-F-F-F", "flop_actions": "R1.4"},
        {"HJ": 0.557689928, "CO": 0.442307814},
        {"HJ": 0.5576899051197516, "CO": 0.4423100948802492},
    ),
    (
        "4d3h2h",
        {"depth": 30.125, "preflop_actions": "F-R2.1-R6.3-F-F-F-F-F-C", "flop_actions": "X-R1.5"},
        {"LJ": 0.600487731, "UTG+1": 0.399513444},
        {"LJ": 0.6004877003931065, "UTG+1": 0.3995122996068934},
    ),
    # Independent eval7, 36,232 compatible CO/BTN pairs × 44 rivers.
    (
        "7d6c5c9c",
        {"depth": 100.125, "preflop_actions": "F-F-F-F-R2.3-R8-F-F-R21-C",
         "flop_actions": "X-X", "turn_actions": "R22.25"},
        {"CO": 0.53938758, "BTN": 0.460613512},
        {"CO": 0.5393875318865176, "BTN": 0.46061246811348155},
    ),
    # Independent eval7, 142,053 compatible LJ/BB pairs × 44 rivers.
    (
        "9h7h3dQd",
        {"depth": 35.125, "preflop_actions": "F-F-R2.2-F-F-F-F-C",
         "flop_actions": "X-R1.95-C", "turn_actions": "X-R5.4"},
        {"LJ": 0.59256219, "BB": 0.407438862},
        {"LJ": 0.5925622006379336, "BB": 0.40743779936206637},
    ),
])
def test_reviewed_reply_replay_belongs_only_to_the_selected_price(board, price, upstream, expected):
    raw = snapshot()
    raw["game"].update(board=board, active_position="BB" if "BB" in upstream else list(upstream)[-1])
    params = PARAMS | {"board": board} | price
    for player, (seat, value) in zip(raw["players_info"], upstream.items(), strict=True):
        player["player"]["position"] = seat
        player["total_eq"] = value
    raw["action_solutions"][0]["action"]["code"] = "C"

    def counted(query):
        return {
            name: {"equity": expected[name], "hands": {card: expected[name] for card, _ in rows}}
            for name, rows in query["players"].items()
        }

    checked = replay_reviewed(raw, params, counted)
    assert checked["reportedEquity"] == upstream
    assert {p["player"]["position"]: p["total_eq"] for p in checked["players_info"]} == expected
    assert checked["action_solutions"] == raw["action_solutions"]
    for change in ({"depth": 80.125}, {"board": "7d6c5c9h"}, {"preflop_actions": "F-F-F-F-R2.3-R8-F-F-R20-C"}):
        assert replay_reviewed(raw, params | change, pytest.fail) is raw
    for i in range(2):
        changed = deepcopy(raw)
        changed["players_info"][i]["total_eq"] += 1e-9
        assert replay_reviewed(changed, params, pytest.fail) is changed
    changed = deepcopy(raw)
    changed["players_info"][0]["player"]["position"] = "UTG"
    assert replay_reviewed(changed, params, pytest.fail) is changed
    assert replay_reviewed(raw, params | {"flop_actions": "X-R4.5"}, pytest.fail) is raw
    assert replay_reviewed(raw, params | {"turn_actions": "X-R8.15"}, pytest.fail) is raw


@pytest.mark.parametrize("board,line,upstream,exact", [
    # 106,086 legal hands x 44 rivers. Independent eval7 counts split pots.
    ("Ah6d4h2h", "", {"BTN": 0.533806385, "BB": 0.466242777},
     {"BTN": 0.5338064628253457, "BB": 0.4661935371746542}),
])
def test_checked_flop_turn_reproduces_only_the_reviewed_equity(board, line, upstream, exact):
    params = PARAMS | dict(
        preflop_actions="F-F-F-F-F-R2.1-F-C", board=board, flop_actions="X-X", turn_actions=line,
    )
    raw = snapshot()
    raw["game"].update(board=board, active_position="BTN" if line else "BB")
    for player in raw["players_info"]:
        value = upstream[player["player"]["position"]]
        player.update(total_eq=value, hand_eqs=[value if w else None for w in player["range"]])

    def replay(query):
        return {
            seat: {"equity": exact[seat], "hands": {h: exact[seat] for h, _ in rows}}
            for seat, rows in query["players"].items()
        }

    original = deepcopy(raw)
    result = replay_reviewed(raw, params, replay)
    assert {p["player"]["position"]: p["total_eq"] for p in result["players_info"]} == exact
    assert result["reportedEquity"] == upstream
    assert result["action_solutions"] == original["action_solutions"]
    assert raw == original
    for change in ({"flop_actions": "X-R1.15-C"}, {"turn_actions": "" if line else "X"}):
        assert replay_reviewed(raw, params | change, pytest.fail) is raw
    raw["players_info"][0]["total_eq"] += 1e-9
    assert replay_reviewed(raw, params, pytest.fail) is raw


def test_20bb_turn_reply_needs_exact_replay_at_the_fifth_decimal_boundary():
    from src.study.deals import _point

    params = dict(
        gametype="MTTMRonlyGeneral", depth=20.125, board="Ad6s2h9c",
        preflop_actions="F-F-F-F-F-R2-F-C", flop_actions="X-R3-C", turn_actions="X-R6.3",
    )
    node = dict(board=params["board"], depth=20, line=[
        params["preflop_actions"], params["flop_actions"], params["turn_actions"],
    ])
    # Compress each seat to its original reach-weighted mean. The reported
    # sum passes, but BB's mean and total straddle the five-place boundary.
    reported = {"BTN": 0.580985024, "BB": 0.419015}
    observed = {"BTN": 0.580985023598728, "BB": 0.41901499966324723}
    # Independent eval7, 118,803 compatible pairs and all 44 rivers per pair.
    exact = {"BTN": 0.5809850240915048, "BB": 0.41901497590849524}
    raw = snapshot()
    raw["game"].update(board=params["board"], active_position="BB")
    raw["action_solutions"][0]["action"]["code"] = "C"
    for p in raw["players_info"]:
        seat = p["player"]["position"]
        p["total_eq"] = reported[seat]
        p["hand_eqs"] = [observed[seat] if w else None for w in p["range"]]
    with pytest.raises(ValueError, match="Joint-deal equity"):
        _point(node, raw)

    def counted(query):
        return {
            seat: {"equity": exact[seat], "hands": {c: exact[seat] for c, _ in rows}}
            for seat, rows in query["players"].items()
        }

    corrected = replay_reviewed(raw, params, counted)
    replay = _point(node, corrected)
    assert replay["players"]["BB"]["equity"] == exact["BB"]
    assert corrected["reportedEquity"] == reported
    assert corrected["action_solutions"] == raw["action_solutions"]
    for change in ({"turn_actions": "X-R6.25"}, {"flop_actions": "X-R1.8"}):
        assert replay_reviewed(raw, params | change, pytest.fail) is raw
    raw["players_info"][0]["total_eq"] += 1e-9
    assert replay_reviewed(raw, params, pytest.fail) is raw


@pytest.mark.parametrize("params,reported,locked_row,rest_weight,observed,exact,rest_exact", [
    pytest.param(
        dict(
            gametype="MTTGeneral", depth=50.125, board="7d6c5c9c",
            preflop_actions="F-F-F-F-F-R2.3-F-C", flop_actions="X-R3.35-C", turn_actions="R2.55",
        ),
        {"BB": 0.557726886, "BTN": 0.442271782},
        (1.00000632, 0.448000013828), 0.8,
        (0.5577268866019807, 0.12994043117787393),
        {"BB": 0.5577267704277907, "BTN": 0.44227322957220927},
        0.12994622849233936,
        id="50bb-276438-pairs",
    ),
    pytest.param(
        dict(
            gametype="MTTMRonlyGeneral", depth=20.125, board="7d6c5c9c",
            preflop_actions="F-F-F-F-F-R2-F-C", flop_actions="X-R1.8-C", turn_actions="R4.55",
        ),
        {"BB": 0.566357872, "BTN": 0.433641223},
        (1.00000197, 0.340000003576), 0.8,
        (0.5663578716444061, 0.19293790341671252),
        {"BB": 0.5663579138932672, "BTN": 0.43364208610673294},
        0.19293997017047454,
        id="20bb-123506-pairs",
    ),
    pytest.param(
        dict(
            gametype="MTTGeneral", depth=50.125, board="7d6c5c9c",
            preflop_actions="F-F-F-F-F-R2.3-F-R9.8-C", flop_actions="R5.3-C", turn_actions="RAI",
        ),
        {"BB": 0.49255183, "BTN": 0.507447925},
        (1.00000119, 1.0), 1.0,
        (0.49255183, 0.01489466),
        {"BB": 0.49255190990276365, "BTN": 0.5074480900972232},
        0.0148961801944464,
        id="50bb-bb-3bet-shove-15306-pairs",
    ),
])
def test_turn_bet_replays_only_the_exact_reviewed_straight_flush(
    params, reported, locked_row, rest_weight, observed, exact, rest_exact,
):
    from src.study.deals import _point

    node = dict(board=params["board"], depth=int(params["depth"]), line=[
        params["preflop_actions"], params["flop_actions"], params["turn_actions"],
    ])
    raw = snapshot()
    raw["game"]["board"] = params["board"]
    raw["action_solutions"][0]["action"]["code"] = "C"
    bb, btn = raw["players_info"]
    bb["total_eq"], btn["total_eq"] = reported["BB"], reported["BTN"]
    # Preserve BTN's offending row and compress the rest to reproduce
    # the observed weighted means, which agree with each reported total.
    locked, rest = combo_index_for_hand("8c7c"), combo_index_for_hand("KsQc")
    bb["hand_eqs"][combo_index_for_hand("AsKc")], btn["hand_eqs"][rest] = observed
    btn["range"][rest] = rest_weight
    btn["hand_eqs"][locked], btn["range"][locked] = locked_row
    original = deepcopy(raw)
    with pytest.raises(ValueError, match="Missing or invalid hand equity"):
        _point(node, raw)

    # Independent eval7 totals from every compatible pair × 44 rivers.
    # The nine-high straight flush cannot lose or split on any legal river.
    def counted(query, straight_flush=1.0):
        assert ["8c7c", locked_row[1]] in query["players"]["BTN"]
        return {
            "BB": {"equity": exact["BB"], "hands": {"AsKc": exact["BB"]}},
            "BTN": {"equity": exact["BTN"], "hands": {"KsQc": rest_exact, "8c7c": straight_flush}},
        }

    corrected = replay_reviewed(raw, params, counted)
    assert raw == original
    assert corrected["reportedEquity"] == reported
    assert corrected["action_solutions"] == raw["action_solutions"]
    assert corrected["players_info"][1]["hand_eqs"][locked] == 1.0
    assert _point(node, corrected)["players"]["BTN"]["equity"] == exact["BTN"]

    # A near-win would pass the five-place joint-mean check. Require certainty.
    with pytest.raises(ValueError, match="straight flush"):
        replay_reviewed(raw, params, lambda q: counted(q, 1 - 1e-12))
    for change in ({"turn_actions": "R2.5"}, {"flop_actions": "X-R3-C"}, {"depth": 30.125}):
        assert replay_reviewed(raw, params | change, pytest.fail) is raw
    # The same hand and board at the other reviewed price must not qualify.
    swapped = deepcopy(raw)
    other = swapped["players_info"][1]
    other["hand_eqs"][locked], other["range"][locked] = (
        (1.00000632, 0.448000013828) if node["depth"] == 20 else (1.00000197, 0.340000003576)
    )
    with pytest.raises(ValueError, match="Invalid provider equity"):
        replay_reviewed(swapped, params, pytest.fail)
    for field, index, value in (
        ("hand_eqs", locked, locked_row[0] - 1e-8),
        ("hand_eqs", locked, 1.0),
        ("hand_eqs", rest, locked_row[0]),
        ("range", locked, round(locked_row[1], 3) if locked_row[1] != 1 else 1 - 1e-9),
        ("range", locked, 0.0),
    ):
        altered = deepcopy(raw)
        altered["players_info"][1][field][index] = value
        with pytest.raises(ValueError, match="Invalid provider equity"):
            replay_reviewed(altered, params, pytest.fail)
    btn["total_eq"] += 1e-9
    assert replay_reviewed(raw, params, pytest.fail) is raw


def test_80bb_turn_all_in_replays_only_the_reviewed_ad7s_source_and_price():
    params = dict(
        gametype="MTTGeneral", depth=80.125, board="As7d2c4h",
        preflop_actions="F-F-F-F-R2.3-F-F-C", flop_actions="X-R2-R7.55-C",
        turn_actions="R26.5-RAI",
    )
    reported = {"CO": 0.502597441, "BB": 0.497402437}
    raw = snapshot()
    raw["game"].update(board=params["board"], active_position="BB", pot="117.850")
    bb, co = raw["players_info"]
    co.update(player={"position": "CO"}, total_eq=reported["CO"])
    co["hand_eqs"][combo_index_for_hand("KsQc")] = 0.5025974560230566
    bb.update(total_eq=reported["BB"], range=[0.0]*1326, hand_eqs=[None]*1326)
    locked = combo_index_for_hand("Ad7s")
    bb["range"][locked], bb["hand_eqs"][locked] = 0.0854025483872, 0.928675771
    # Compress the other 436 BB hands into five equal weights, retaining the
    # original 1.961425% joint share of Ad7s. No card overlaps KsQc.
    for hand in ("2h2d", "2s2d", "3d2d", "4d2d", "5d2d"):
        i = combo_index_for_hand(hand)
        bb["range"][i], bb["hand_eqs"][i] = 0.8537408413957073, 0.4887740899894408
    fold, call = 0.000009149999996793667, 106.33121949999999
    raw["action_solutions"] = [
        {"action": {"code": name}, "evs": [0.0]*locked + [ev] + [0.0]*(1325-locked)}
        for name, ev in (("F", fold), ("C", call))
    ]
    original = deepcopy(raw)
    assert abs(161.5 * bb["hand_eqs"][locked] - 43.65 - (call - fold)) > 0.00006

    # Independent eval7 enumeration of 149,009 compatible pairs × 44 rivers.
    exact = {"CO": 0.5025974834357582, "BB": 0.497402516564242}

    def counted(query):
        hands = {h: 0.48877416975981164 for h, _ in query["players"]["BB"]}
        hands["Ad7s"] = 0.9286760675167377
        return {
            "CO": {"equity": exact["CO"], "hands": {"KsQc": exact["CO"]}},
            "BB": {"equity": exact["BB"], "hands": hands},
        }

    checked = replay_reviewed(raw, params, counted)
    result = checked["players_info"][0]
    assert abs(161.5 * result["hand_eqs"][locked] - 43.65 - (call - fold)) < 0.00006
    assert result["range"] == bb["range"]
    assert checked["reportedEquity"] == reported
    assert checked["action_solutions"] == original["action_solutions"]
    assert raw == original

    def stale_hand(query):
        response = counted(query)
        response["BB"]["hands"]["Ad7s"] = bb["hand_eqs"][locked]
        return response

    with pytest.raises(ValueError, match="Ad7s"):
        replay_reviewed(raw, params, stale_hand)
    for change in ({"turn_actions": "R17.6-RAI"}, {"flop_actions": "X-R2-R7.5-C"}, {"depth": 50.125}):
        assert replay_reviewed(raw, params | change, pytest.fail) is raw
    for field in ("range", "hand_eqs"):
        changed = deepcopy(raw)
        changed["players_info"][0][field][locked] += 1e-12
        assert replay_reviewed(changed, params, pytest.fail) is changed
    for i in (0, 1):
        changed = deepcopy(raw)
        changed["players_info"][i]["total_eq"] += 1e-12
        assert replay_reviewed(changed, params, pytest.fail) is changed


def test_a_changed_solver_snapshot_must_be_independently_reviewed_again():
    raw = snapshot()
    raw["players_info"][0]["total_eq"] = 0.53352278
    assert replay_reviewed(raw, PARAMS, pytest.fail) is raw


@pytest.mark.parametrize("error", ["missing", "wrong_average", "substitution", "invalid_response", "nan"])
def test_never_approve_an_incomplete_or_different_enumeration(error):
    raw = snapshot()
    if error == "invalid_response":
        raw["players_info"][0]["hand_eqs"][combo_index_for_hand("AsKc")] = 2

    def wrong(query):
        r = calculation(query)
        if error == "wrong_average":
            r["BB"]["hands"]["AsKc"] = 0.8
        if error == "substitution":
            for player, hand in (("BB","AsKc"),("BTN","KsQc")):
                r[player] = {"equity":0.5,"hands":{hand:0.5}}
        if error == "missing":
            r["BTN"]["hands"].clear()
        if error == "nan":
            r["BB"]["hands"]["AsKc"]=float("nan")
        return r

    with pytest.raises(ValueError):
        replay_reviewed(raw, PARAMS, wrong)

@pytest.mark.integration
def test_raw_provider_reply_survives_a_verified_checkpoint_and_offline_replay(tmp_path, monkeypatch):
    from scripts import study_equity
    from scripts.study_family_points import _Batch, _options
    from src.study.family_points import Point
    from scripts.study_equity import cached_solution
    import json

    raw = snapshot()
    monkeypatch.setattr(study_equity, "enumerate_showdown", calculation)
    args = _options(["--fill","--limit","1","--cache-dir",str(tmp_path)])
    batch = _Batch(args, lambda: lambda params: raw, pytest.fail)
    point = Point("example", "c30-BB3", "aceWet", {
        "depth": 30, "board":"Ah6d4h", "gametype":"MTTGeneral",
        "line": [PARAMS["preflop_actions"],"X",""],
    },False)
    publication = batch.fetch(point)
    assert publication["players_info"][1]["total_eq"] == 1-BB
    batch.persist(point, publication, point.node)
    entry = json.loads(study_equity._cache_path(tmp_path, PARAMS).read_text())
    assert entry["response"] == snapshot()
    assert cached_solution(tmp_path,**PARAMS) == publication
