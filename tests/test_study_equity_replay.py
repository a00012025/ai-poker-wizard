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


@pytest.mark.parametrize("board,upstream,expected", [
    (
        "KhTd5h",
        {"BB": 0.394985746, "BTN": 0.605015727},
        {"BB": 0.39498424224897327, "BTN": 0.6050157577510262},
    ),
    (
        "Ah6d4h",
        {"BB": 0.48407797, "BTN": 0.515909799},
        {"BB": 0.48407795223872757, "BTN": 0.5159220477612715},
    ),
    (
        "QhQd6h",
        {"BB": 0.39302475, "BTN": 0.606975949},
        {"BB": 0.3930247570389588, "BTN": 0.6069752429610407},
    ),
])
def test_reviewed_reply_replay_belongs_only_to_the_selected_price(board, upstream, expected):
    raw = snapshot()
    raw["game"].update(board=board, active_position="BB")
    params = PARAMS | {"board": board, "flop_actions": "X-R1.8"}
    for player in raw["players_info"]:
        player["total_eq"] = upstream[player["player"]["position"]]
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
    assert replay_reviewed(raw, params | {"flop_actions": "X-R4.5"}, pytest.fail) is raw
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
