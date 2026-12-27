"""Check-only diagnostics do not turn into unconditional full-flop reports."""

import json
from copy import deepcopy
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import pytest

from scripts.study_equity import _cache_path
from src.post_session.aggregate_report import _flop_key
from src.solver.strategy import combo_index_for_hand
from src.study.matchup_replay import InvalidReport, depth_worklist, replay
from tests import test_study_matchup_replay as aggregate
from tests import test_study_matchups as matchups
from tests.test_study_priced_replies import raw_node

boards = aggregate.boards
depth_tables = matchups.depth_tables

LINE = {
    "depth": 50,
    "opener": "BTN",
    "defender": "BB",
    "pot": "3bet",
    "potBb": 21.1,
    "line": "F-F-F-F-F-R2.3-F-R9.8-C",
    "gametype": "MTTGeneral",
}
KEY = "50/3bet/BTN/BB"
MISSING = ("Kd9h6h", "KhJh8h")


@pytest.fixture(scope="module")
def nodes():
    ids = {"c50-BTN", "c50-BB-BTN", "d50-BTN-BB-3"}
    return {
        key: row
        for file in ("duels", "nodes")
        for key, row in json.loads(
            (aggregate.STUDY / (file + ".json")).read_bytes()
        ).items()
        if key in ids
    }


@pytest.fixture(scope="module")
def partial(boards):
    # A 12-flop orbit and a 4-flop orbit are absent. IP checks just the
    # remaining 1,140 monotone flops. Exclude 16 physical boards, not two.
    unseen = {_flop_key(b) for b in MISSING}
    packet = aggregate.proof([b for b in boards if _flop_key(b) not in unseen], 1, LINE)
    packet["result"] = {"status": "incomplete"}
    raw = packet["response"]
    for totals in (raw["action_totals"], raw["filtered_action_totals"]):
        for row, n in zip(totals, (1140, 20944)):
            row.update(frequency=round(n / 22084, 6), solved_action_count=1753)
    return packet


def spot(board):
    data = dict(raw_node(board=board, check=0), hands_locked=None, hand_solve=None)
    game = aggregate.game_point(0, LINE)[0]["game"]
    data["game"] = dict(game, board=board, is_hand_spot_substitute=False)
    for p in data["players_info"]:
        p["total_combos"] = 1
        if p["player"]["position"] == "LJ":
            p["player"]["position"] = "BTN"
    for a in data["action_solutions"]:
        a["action"]["next_position"] = "BTN"
        a["total_combos"] = a["total_frequency"]
    return data


def request(board):
    return {
        "depth": 50.125,
        "board": board,
        "gametype": "MTTGeneral",
        "preflop_actions": LINE["line"],
        "flop_actions": "",
        "turn_actions": "",
    }


@pytest.fixture
def sample(partial):
    base = [
        dict(
            LINE,
            oop={"actor": "BB", "groups": {"all": {}}},
            ip={"actor": "BTN", "status": "incomplete"},
        )
    ]
    return [[LINE, 1]], base, deepcopy(partial), {b: spot(b) for b in MISSING}


def run(sample, nodes):
    from src.study.check_reach import supplement

    jobs, base, packet, spots = sample

    def load(**params):
        return (
            spots.get(params["board"]) if params == request(params["board"]) else None
        )

    return supplement(jobs, base, nodes, {1: packet}.get, load)


def _unpriced(boards, line, missing):
    packet = aggregate.proof(boards, 1, line)
    packet["result"] = {"status": "incomplete"}
    absent = {_flop_key(b) for b in missing}
    for row in packet["response"]["solutions"]:
        if _flop_key(row["name"]) in absent:
            for player in row["player_solutions"]:
                player.update(ev=None, eq=None, eqr=None)
    return packet


def test_unreached_boards_can_have_actions_but_no_player_values(sample, nodes, boards):
    # 17bb UTG vs BB, IP after check. Both action fields are present even when
    # player totals omit boards on which the opponent never checks.
    expected, gaps = run(sample, nodes)
    assert expected and not gaps
    packet = _unpriced(boards, LINE, MISSING)
    raw = packet["response"]
    sample[2].update(packet)
    assert run(sample, nodes) == (expected, {})

    # The action footer uses all 22,100 flops, even the two excluded orbits.
    for field in ("action_totals", "filtered_action_totals"):
        raw[field][0]["frequency"] = round(1140 / 22084, 6)
    assert run(sample, nodes) == ({}, {1: "unverified"})


def test_one_seat_missing_one_metric_does_not_prove_a_zero_check(sample, nodes, boards):
    sample[2].update(aggregate.proof(boards, 1, LINE))
    sample[2]["result"] = {"status": "incomplete"}
    for row in sample[2]["response"]["solutions"]:
        if _flop_key(row["name"]) in {_flop_key(b) for b in MISSING}:
            row["player_solutions"][0]["eq"] = None
    assert run(sample, nodes) == ({}, {1: "unverified"})


@pytest.mark.parametrize("i", [0, -2, 201, 332])
def test_coverage_supplement_rejects_non_ip_job_numbers(depth_tables, i):
    from src.study.check_reach import coverage_supplement

    jobs = depth_worklist([], depth_tables, batch="coverage")
    with pytest.raises(InvalidReport):
        coverage_supplement(jobs, [], depth_tables, [i], None, None)


def test_shared_board_export_rechecks_both_sides_and_uses_requested_order(
    depth_tables, boards
):
    from src.study.check_reach import coverage_comparison

    jobs = depth_worklist([], depth_tables, batch="coverage")
    proofs, points = {}, {}
    for number, board in [(202, "KhJh8h"), (192, "Th9h3h")]:
        line, _ = jobs[number - 1]
        proofs[number - 1] = aggregate.proof(boards, 0, line)
        proofs[number] = _minus_mono(boards, line, board)
        points[board] = _point_on(line, board)

    def load(board, **_):
        return points[board]

    comparison = coverage_comparison(jobs, [], depth_tables, [202, 192], proofs.get, load)
    assert comparison["routes"] == ["40/3bet/BTN/BB", "35/3bet/BTN/BB"]
    assert comparison["groups"]["all"]["n"] == 1753
    assert comparison["groups"]["all"]["count"] == 22092
    assert comparison["groups"]["mono"]["count"] == 1136

    # The first IP report keeps its unreachable orbit with null player values.
    # The other still omits a different orbit. Both must stay out of the comparison.
    proofs[202] = _unpriced(boards, jobs[201][0], ["KhJh8h"])
    retained = coverage_comparison(jobs, [], depth_tables, [202, 192], proofs.get, load)
    assert retained["groups"]["all"]["count"] == 22092
    assert retained == comparison

    proofs[191]["actor"] = "BTN"
    with pytest.raises(InvalidReport):
        coverage_comparison(jobs, [], depth_tables, [202, 192], proofs.get, load)


def _minus_mono(boards, line, board):
    included = [b for b in boards if _flop_key(b) != _flop_key(board)]
    ip = aggregate.proof(included, 1, line)
    ip["result"] = {"status": "incomplete"}
    for field in ("action_totals", "filtered_action_totals"):
        for row, n in zip(ip["response"][field], (1140, 20956), strict=True):
            row.update(frequency=round(n / 22096, 6), solved_action_count=1754)
    return ip


def _point_on(line, board):
    point = spot(board)
    point["game"] = dict(
        aggregate.game_point(0, line)[0]["game"], board=board,
        is_hand_spot_substitute=False,
    )
    return point


def test_coverage_checkpoint_needs_both_reports_and_an_exact_zero_check(
    boards, depth_tables, tmp_path
):
    from scripts.study_check_reach import main

    jobs = depth_worklist([], depth_tables, batch="coverage")
    line, side = jobs[201]
    assert (line["depth"], line["opener"], line["defender"], side) == (
        40, "BTN", "BB", 1
    )
    source = tmp_path / "reports"
    points = tmp_path / "points"
    for folder in (source, points):
        folder.mkdir()
    baseline, preview = tmp_path / "base.json", tmp_path / "result.json"
    baseline.write_text("[]")
    (source / "worklist.json").write_text(json.dumps(jobs))
    oop = aggregate.proof(boards, 0, line)
    (source / "201.json").write_text(json.dumps(oop))
    board = "KhJh8h"
    ip = _minus_mono(boards, line, board)
    (source / "202.json").write_text(json.dumps(ip))
    args = [
        "--coverage-ip", "202", "--require-complete",
        "--replay-dir", str(source), "--points-dir", str(points),
        "--base", str(baseline), "--output", str(preview),
    ]
    with pytest.raises(SystemExit):
        main(args)
    assert not preview.exists()

    params = dict(request(board), depth=40.125, preflop_actions=line["line"])
    point = _point_on(line, board)
    data = {"params": params, "is_null": False, "response": point}
    path = _cache_path(points, params)
    path.write_text(json.dumps(data))
    main(args)
    main([*args, "--verify"])
    finished = preview.read_bytes()
    pair = json.loads(finished)["40/3bet/BTN/BB"]
    assert pair["matchup"]["oop"]["groups"]["all"]["bet"] == 5.18
    assert pair["matchup"]["ip"] == {"status": "incomplete", "actor": "BTN"}
    assert pair["scope"]["groups"]["all"]["count"] == 22096
    assert pair["scope"]["excluded"][0]["board"] == board
    data["params"]["depth"] = 50.125
    path.write_text(json.dumps(data))
    with pytest.raises(SystemExit):
        main([*args, "--verify"])
    data["params"]["depth"] = 40.125
    path.write_text(json.dumps(data))
    (source / "201.json").unlink()
    with pytest.raises(SystemExit):
        main(args)
    assert preview.read_bytes() == finished


def test_certified_scope_is_not_a_repaired_report(sample, nodes):
    jobs, base, packet, _ = sample
    assert replay(jobs, base, nodes, {1: packet}.get) == (base, {1: "incomplete"})
    rows, gaps = run(sample, nodes)
    assert gaps == {}
    item = rows[KEY]
    assert item["line"] == LINE["line"] and item["gametype"] == LINE["gametype"]
    assert item["actor"] == "BTN" and item["oop"] == "BB"
    assert "BOARD" in item["url"] and parse_qs(urlparse(item["url"]).query)[
        "flop_actions"
    ] == ["X"]
    groups = dict(item["groups"])
    all_flops = groups.pop("all")
    assert len(groups) == 13
    assert all_flops["count"] == sum(r["count"] for r in groups.values()) == 22084
    assert all_flops["n"] == sum(r["n"] for r in groups.values()) == 1753
    assert (all_flops["bet"], all_flops["small"], all_flops["eq"], all_flops["ev"]) == (
        94.84,
        0,
        50,
        10.55,
    )
    assert groups["mono"]["count"] == 1140 and groups["mono"]["bet"] == 0
    assert {e["board"] for e in item["excluded"]} == set(MISSING)
    for row in item["excluded"]:
        assert (
            row["count"] == (4 if row["board"] == "KhJh8h" else 12) and row["eq"] == 50
        )
        assert row["family"] in groups and row["board"] in row["url"]
        assert parse_qs(urlparse(row["url"]).query)["preflop_actions"] == [LINE["line"]]
        assert row["actions"] == [
            {"bb": 1.9, "jam": False, "freq": 0.6},
            {"bb": 3.15, "jam": False, "freq": 0.4},
        ]
    assert "private-source-only" not in json.dumps(rows)
    assert replay(jobs, base, nodes, {1: packet}.get) == (base, {1: "incomplete"})


def test_equity_imbalance_is_reported_and_kept_in_means_but_not_used_as_an_example(
    sample, nodes
):
    raw = sample[2]["response"]
    for board, equity in (("2c2d2h", 0.53387), ("3c3d3h", 0.51)):
        source = next(r for r in raw["solutions"] if r["name"] == board)
        source["player_solutions"][1]["eq"] = equity
    for field in ("player_totals", "filtered_player_totals"):
        raw[field][1]["eq"] = 0.5 + 4 * (0.03387 + 0.01) / 22084
    rows, gaps = run(sample, nodes)
    assert not gaps
    assert rows[KEY]["diagnostics"] == {
        "overOne": [
            {
                "board": "2c2d2h",
                "family": "trips",
                "ip": 53.387,
                "oop": 50,
                "sum": 103.387,
            }
        ],
        "maxOther": {
            "board": "3c3d3h",
            "family": "trips",
            "ip": 51,
            "oop": 50,
            "sum": 101,
        },
    }
    groups = rows[KEY]["groups"]
    assert groups["trips"]["eq"] == 50.34
    assert groups["trips"]["board"] == "3c3d3h"
    assert groups["all"]["board"] != "2c2d2h"


@pytest.mark.parametrize(
    "case",
    [
        "absent",
        "substitute",
        "warning",
        "pending",
        "locked",
        "wrong_board",
        "raise",
        "total",
        "combos",
        "thin",
        "equity",
        "dead_parent",
        "no_check",
        "wrong_price",
        "wrong_combo_count",
        "tournament",
        "unknown",
    ],
)
def test_every_missing_orbit_needs_zero_reach_even_below_the_display_threshold(
    case, sample, nodes
):
    spots = sample[3]
    raw = spots[MISSING[0]]
    game = raw["game"]
    x, bet, big = raw["action_solutions"]
    if case == "absent":
        del spots[MISSING[0]]
    elif case == "substitute":
        game["is_hand_spot_substitute"] = True
    elif case == "warning":
        raw["warning"] = "not exact"
    elif case == "pending":
        raw["status"] = "calculating"
    elif case == "locked":
        raw["hands_locked"] = ["AA"]
    elif case == "wrong_board":
        game["board"] = MISSING[1]
    elif case == "raise":
        x["action"]["code"] = "F"
    elif case == "total":
        x["total_frequency"] = 1e-9
    elif case == "combos":
        x["total_combos"] = 1e-9
    elif case == "thin":
        # Hide a real check on a hand that never appears in the reader.
        p = raw["players_info"][0]
        i, j = map(combo_index_for_hand, ["AhQh", "Tc9c"])
        p["range"][i], p["range"][j] = 0.999, 0.001
        x["strategy"][j], big["strategy"][j] = 1e-9, 1 - 1e-9
        bet["total_frequency"] = bet["total_combos"] = 0.999
        big["total_frequency"] = big["total_combos"] = 0.001
    elif case == "equity":
        for p, value in zip(raw["players_info"], [0.9, 0.1]):
            p["total_eq"] = value
    elif case == "dead_parent":
        game["players"][0]["current_stack"] = "49"
    elif case == "no_check":
        raw["action_solutions"].pop(0)
    elif case == "wrong_combo_count":
        raw["players_info"][1]["total_combos"] = 2
    elif case == "tournament":
        bet["tournament_evs_converter"] = 1.1
    elif case == "wrong_price":
        bet["action"]["betsize"] = 1.91
    else:
        x["total_combos"] = False
    rows, pending = run(sample, nodes)
    assert rows == {} and set(pending) == {1}


@pytest.mark.parametrize(
    "case",
    [
        "totals",
        "metrics",
        "header",
        "role",
        "status",
        "duplicate",
        "wrong_line",
        "tampered_weight",
    ],
)
def test_partial_body_is_bound_to_the_exact_request_and_own_weighted_totals(
    case, sample, nodes
):
    packet = sample[2]
    data = packet["response"]
    if case == "totals":
        for field in ("action_totals", "filtered_action_totals"):
            data[field][0]["frequency"] = round(1140 / 22100, 6)
    elif case == "metrics":
        for field in ("player_totals", "filtered_player_totals"):
            data[field][0]["eq"] = 0.55
    elif case == "header":
        data["game_point"]["is_edited"] = True
    elif case == "role":
        packet["params"]["flop_actions"] = ""
    elif case == "status":
        data["status"] = "in_progress"
    elif case == "duplicate":
        data["solutions"][1] = deepcopy(data["solutions"][0])
    elif case == "wrong_line":
        packet["params"]["preflop_actions"] = LINE["line"].replace("2.3", "2.1")
    else:
        for field in ("action_totals", "filtered_action_totals"):
            data[field][0]["solved_action_count"] = 1755
    rows, pending = run(sample, nodes)
    assert rows == {} and set(pending) == {1}


def test_wrong_preflop_path_rejected_before_receiving_any_private_reports(
    sample, nodes
):
    broken = deepcopy(nodes)
    broken["d50-BTN-BB-3"]["line"][0] = LINE["line"][:-2].replace("2.3", "2.2")
    with pytest.raises(InvalidReport):
        run(sample, broken)


@pytest.mark.integration
def test_cli_matches_only_the_exact_flop_cache_and_guards_the_public_inputs(
    sample, nodes, tmp_path, monkeypatch
):
    from scripts.study_check_reach import main

    monkeypatch.chdir(tmp_path)
    source = tmp_path / "aggregate"
    checked = tmp_path / "points"
    web = Path("cloudflare/study")
    for d in (web, source, checked):
        d.mkdir(parents=True)
    for k in ("duels", "nodes", "depths", "blinds"):
        (web / (k + ".json")).write_text(json.dumps(nodes if k == "duels" else {}))
    baseline = tmp_path / "base.json"
    jobs, base, packet, spots = sample
    baseline.write_text(json.dumps(base))
    (source / "worklist.json").write_text(json.dumps(jobs))
    (source / "001.json").write_text(json.dumps(packet))
    path = tmp_path / "preview.json"
    args = [
        "--replay-dir",
        str(source),
        "--points-dir",
        str(checked),
        "--base",
        str(baseline),
        "--output",
        str(path),
    ]
    for b, raw in spots.items():
        _cache_path(checked, request(b)).write_text(
            json.dumps({"is_null": False, "response": raw})
        )
    main(args)
    result = path.read_bytes()
    assert set(json.loads(result)) == {KEY}
    main(args + ["--verify"])
    for target in (
        source / "unsafe.json",
        checked / "other.json",
        baseline,
        web / "matchups.json",
        web / "report-spread.json",
    ):
        with pytest.raises(SystemExit):
            main(args + ["--output", str(target)])
    _cache_path(checked, request(MISSING[1])).unlink()
    for mode in ([], ["--verify"]):
        with pytest.raises(SystemExit):
            main(args + mode)
    assert path.read_bytes() == result
