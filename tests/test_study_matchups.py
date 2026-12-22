import json
from copy import deepcopy
from pathlib import Path
from types import SimpleNamespace

import pytest


@pytest.mark.parametrize(
    "opener,caller,first",
    [("UTG", "CO", "UTG"), ("BTN", "SB", "SB"), ("CO", "BB", "BB"), ("SB", "BB", "SB")],
)
def test_first_flop_actor(opener, caller, first):
    from src.study.matchups import order

    assert order(opener, caller)[0] == first


def test_do_not_switch_20bb_tree_or_publish_partial_reports():
    from src.study.matchups import matchup

    calls = []

    def fetch(owner, kind, params):
        calls.append(params)
        return {"status": "done", "solutions": []}

    result = matchup(
        SimpleNamespace(fetch=fetch),
        1,
        {
            "depth": 20,
            "opener": "BTN",
            "defender": "BB",
            "pot": "SRP",
            "gametype": "MTTGeneral",
            "line": "F-F-F-F-F-R2-F-C",
            "potBb": 5.5,
        },
        {},
    )
    assert calls[0]["gametype"] == "MTTGeneral"
    assert result["oop"]["status"] == "incomplete"
    assert "groups" not in result["oop"]


def test_short_stack_jam_is_a_small_bet():
    from src.study.flops import summarize

    rows = [
        {
            "board": "Ah7s2c",
            "frequencies": {"X": 0.4, "RAI": 0.6},
            "players": [{"position": "SB", "eq": 0.5, "ev": 1}],
        }
    ]
    assert summarize(rows, "SB", 28, remaining=7)["small"] == 60
    assert summarize(rows, "SB", 28, remaining=12)["small"] == 0


def test_30bb_reuses_only_identical_existing_flop_pair():
    from src.study.matchups import saved

    reports = {
        "30-CO-bb": {
            "url": "https://app.gtowizard.com/solutions?preflop_actions=F-F-F-F-R2.1-F-F-C",
            "tree": "MTTGeneral",
            "groups": {},
        }
    }
    line = {
        "depth": 30,
        "opener": "CO",
        "gametype": "MTTGeneral",
        "line": "F-F-F-F-R2.1-F-F-C",
    }
    assert saved(reports, line, False)["url"] == reports["30-CO-bb"]["url"]
    assert saved(reports, {**line, "line": "F-F-F-F-R2.1-F-C-F"}, False) is None
    assert saved(reports, {**line, "gametype": "MTTMRonlyGeneral"}, False) is None


def test_rounded_provider_frequencies_cannot_imply_negative_large_bets():
    from src.study.flops import summarize

    rows = [
        {
            "board": "3h3d3c",
            "frequencies": {"X": 0.999951, "R1": 0.000051},
            "players": [{"position": "SB", "eq": 0.5, "ev": 1}],
        }
    ]
    group = summarize(rows, "SB", 6)
    assert group["bet"] >= group["small"]


@pytest.mark.parametrize(
    "depth,opener,expected",
    [
        (10, "BTN", "MTTMRonlyGeneral"),
        (20, "CO", "MTTMRonlyGeneral"),
        (25, "UTG", "MTTMRonlyGeneral"),
        (20, "SB", "MTTGeneral"),
        (30, "HJ", "MTTGeneral"),
    ],
)
def test_reject_stale_limp_tree(depth, opener, expected):
    from src.study.matchups import current_tree

    assert current_tree({"depth": depth, "opener": opener, "gametype": expected})
    other = "MTTMRonlyGeneral" if expected == "MTTGeneral" else "MTTGeneral"
    assert not current_tree({"depth": depth, "opener": opener, "gametype": other})


def test_depth_examples_skip_non_target_pots_and_blind_jams():
    from src.study.matchups import selected_paths

    def node(line, *codes):
        return {
            "line": [line, "", ""],
            "actions": [{"code": k, "freq": 0.5, "jam": k == "RAI"} for k in codes],
            "gametype": "MTTMRonlyGeneral",
        }

    base = {
        "c10-BTN": node("F-F-F-F-F", "R2"),
        "c10-SB": node("F-F-F-F-F-F", "RAI"),
        "c10-HJ": node("F-F-F", "R2"),
        "c10-CO": node("F-F-F-F", "RAI"),
        "d10-BTN-BB-2": node("F-F-F-F-F-R2-F", "C"),
        "d10-HJ-BTN-2": node("F-F-F-R2-F", "C", "RAI"),
    }
    result = list(selected_paths([10], base, lambda **kwargs: pytest.fail(str(kwargs))))
    assert [(r["line"], r["pot"]) for r in result] == [("F-F-F-F-F-R2-F-C", "SRP")]


def test_pending_ignores_other_depth_and_stale_tree_without_refetching_checked_rows():
    from src.study.matchups import pending

    a = {
        "depth": 20,
        "gametype": "MTTMRonlyGeneral",
        "line": "F-F-F-F-F-R2-F-C",
        "opener": "BTN",
    }
    b = {**a, "depth": 25}
    assert list(pending([a, b], [dict(a, oop={"status": "incomplete"})])) == [b]
    assert list(pending([a], [dict(a, gametype="MTTGeneral")])) == [a]
    with pytest.raises(ValueError):
        list(pending([dict(a, gametype="MTTGeneral")], []))


def test_missing_depth_roots_never_trigger_other_tree_queries():
    from src.study.matchups import selected_paths

    assert list(selected_paths([25], {}, lambda **q: pytest.fail(str(q)))) == []


@pytest.fixture(scope="module")
def depth_tables():
    study = Path(__file__).resolve().parents[1] / "cloudflare" / "study"
    return {
        key: node
        for name in ("nodes", "depths", "blinds", "branches", "continuations")
        for key, node in json.loads((study / f"{name}.json").read_text()).items()
    }


def test_depth_plan_uses_published_prices_and_only_call_reachable_routes(depth_tables):
    from src.study.matchup_replay import depth_worklist

    jobs = depth_worklist([], depth_tables)
    by_pair = {}
    for (line, first), (peer, second) in zip(jobs[::2], jobs[1::2], strict=True):
        assert line == peer and (first, second) == (0, 1)
        group = (line["opener"], line["defender"], line["pot"])
        by_pair.setdefault(group, []).append(line["depth"])
    all_depths = [40, 60, 100, 25, 35, 17, 14, 12, 10, 6, 7, 8, 9]
    assert list(by_pair.items()) == [
        (("BTN", "BB", "SRP"), all_depths),
        (("SB", "BB", "SRP"), all_depths),
        (("HJ", "BTN", "3bet"), all_depths[:5]),
        (("CO", "BTN", "4bet"), [60, 100]),
    ]
    assert [(jobs[i][0]["line"], jobs[i][0]["potBb"]) for i in (0, 26, 52, 64)] == [
        ("F-F-F-F-F-R2.3-F-C", 6.1),
        ("F-F-F-F-F-F-R3.5-C", 8),
        ("F-F-F-R2.3-F-R6.8-F-F-C", 16.1),
        ("F-F-F-F-R2.3-R8-F-F-R21-C", 44.5),
    ]
    assert jobs[6][0]["gametype"] == "MTTMRonlyGeneral"
    assert jobs[32][0]["gametype"] == "MTTGeneral"


@pytest.mark.parametrize(
    "change", ["open", "call", "jam", "parent", "stack", "duplicate"]
)
def test_depth_reach_requires_both_actions_and_the_actual_parent(depth_tables, change):
    from src.study.matchup_replay import InvalidReport, depth_worklist

    nodes = {k: deepcopy(depth_tables[k]) for k in ("c6-BTN", "d6-BTN-BB-2")}
    jobs = depth_worklist([], nodes)
    assert len(jobs) == 2
    assert depth_worklist([jobs[0][0]], nodes) == []
    caller = nodes["d6-BTN-BB-2"]
    if change in ("open", "call", "jam"):
        if change == "open":
            nodes["c6-BTN"]["actions"][1]["freq"] = 0
        else:
            caller["actions"][1].update(
                {"freq": 0} if change == "call" else {"jam": True}
            )
        assert depth_worklist([], nodes) == []
    else:
        if change == "parent":
            caller["parent"] = "c6-CO"
        elif change == "stack":
            caller["stacks"][1] = 5
        else:
            nodes["competing-caller"] = caller
        with pytest.raises(InvalidReport):
            depth_worklist([], nodes)


def test_position_plan_is_separate_and_selects_main_hijack_price(depth_tables):
    from src.study.matchup_replay import InvalidReport, depth_worklist, replay

    previous = depth_worklist([], depth_tables)
    baseline = [row for row, role in previous if role == 0]
    jobs = depth_worklist(baseline, depth_tables, position_comparisons=True)
    assert len(jobs) == 52
    for (line, role), (peer, other) in zip(jobs[::2], jobs[1::2], strict=True):
        assert line == peer and (role, other) == (0, 1)
        assert line not in baseline
    lines = [row for row, _ in jobs[::2]]
    assert [
        r["depth"] for r in lines if r["pot"] == "SRP" and r["opener"] == "UTG"
    ] == [10, 12, 14, 17, 25, 35, 40, 60, 100]
    assert [r["opener"] for r in lines if r["defender"] == "SB"] == [
        "UTG+1",
        "LJ",
        "CO",
        "BTN",
    ]
    assert [(r["line"], r["potBb"]) for r in lines[-3:]] == [
        ("F-F-F-R2.3-F-F-F-R9.3-C", 20.1),
        ("F-F-F-F-F-R2.3-F-R11.5-C", 24.5),
        ("F-F-F-F-F-R2.3-F-R11.5-R24-C", 49.5),
    ]
    with pytest.raises(InvalidReport):
        replay(jobs, baseline, depth_tables, {}.get, depth_examples=True)
    tampered = deepcopy(jobs)
    for row, _ in tampered[-6:-4]:
        row.update(line="F-F-F-R2.3-F-F-F-R14-C", potBb=29.5)
    with pytest.raises(InvalidReport):
        replay(tampered, baseline, depth_tables, {}.get, position_comparisons=True)


@pytest.mark.parametrize("fault", ["call", "fold", "fold_zero", "other_parent"])
def test_missing_decision_or_wrong_ancestor_cannot_renumber_position_batch(
    depth_tables, fault
):
    from src.study.matchup_replay import InvalidReport, depth_worklist

    nodes = depth_tables.copy()
    if fault == "call":
        del nodes["d10-UTG-BB-2"]
    elif fault == "fold":
        del nodes["d10-UTG-SB-2"]
    elif fault == "fold_zero":
        node = nodes["d10-UTG-SB-2"] = deepcopy(nodes["d10-UTG-SB-2"])
        next(a for a in node["actions"] if a["code"] == "F")["freq"] = 0
    else:
        nodes["other"] = nodes["c10-UTG"]
        nodes["d10-UTG-BB-2"] = {**nodes["d10-UTG-BB-2"], "parent": "other"}
    with pytest.raises(InvalidReport):
        depth_worklist([], nodes, position_comparisons=True)


@pytest.mark.integration
def test_position_batch_warns_off_stdout_and_preserves_fixed_distributions(
    tmp_path, capsys, monkeypatch, depth_tables
):
    from scripts.study_matchup_replay import main

    study = Path(__file__).resolve().parents[1] / "cloudflare" / "study"
    data = tmp_path / "cloudflare/study"
    data.mkdir(parents=True)
    monkeypatch.chdir(tmp_path)
    # An intentionally missing class still has a strategy grid. It must not
    # suppress either report or be mistaken for a hand with zero reach.
    nodes = {
        k: n
        for k, n in depth_tables.items()
        if n["depth"] in (10, 12, 14, 17, 25, 35, 40, 60, 100)
    }
    nodes["c10-UTG"] = deepcopy(nodes["c10-UTG"])
    del nodes["c10-UTG"]["hands"]["AA"]
    (data / "depths.json").write_text(json.dumps(nodes))
    for name in ("nodes", "blinds", "branches", "continuations"):
        (data / f"{name}.json").write_text("{}")
    baseline = [
        m for m in json.loads((study / "matchups.json").read_text()) if m["depth"] == 20
    ]
    prior = {
        k: v
        for k, v in json.loads((study / "report-spread.json").read_text()).items()
        if k.startswith("20/")
    }
    (data / "matchups.json").write_text(json.dumps(baseline))
    (data / "report-spread.json").write_text(json.dumps(prior))
    flag = "--position-comparisons"
    main([flag, "--plan"])
    capture = capsys.readouterr()
    jobs = json.loads(capture.out)
    assert len(jobs) == 52 and "c10-UTG" in capture.err
    with pytest.raises(SystemExit):
        main([flag, "--plan", "--depth-examples"])
    private = tmp_path / "private"
    private.mkdir()
    (private / "worklist.json").write_text(json.dumps(jobs))
    args = [
        flag,
        "--replay-dir",
        str(private),
        "--output",
        "preview.json",
        "--spread-output",
        "spread.json",
    ]
    with pytest.raises(SystemExit):
        main(args)
    args.extend(["--spread-base", str(data / "report-spread.json")])
    main(args)
    assert json.loads(Path("preview.json").read_text()) == baseline
    assert json.loads(Path("spread.json").read_text()) == prior
