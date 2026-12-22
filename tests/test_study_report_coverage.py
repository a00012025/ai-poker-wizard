"""Immutable paired report jobs and restartable prefix checks, entirely offline."""

import json
from collections import Counter
from copy import deepcopy

import pytest

from scripts.study_matchup_replay import main
from src.study.matchup_replay import InvalidReport, depth_worklist, replay
from src.study.matchups import order
from tests import test_study_matchup_replay as aggregate
from tests import test_study_matchups as matchups

depth_tables = matchups.depth_tables
boards = aggregate.boards


def route(row):
    return row["depth"], row["opener"], row["defender"], row["pot"]


def test_coverage_does_not_requeue_previous_reports_including_204s(depth_tables):
    jobs = depth_worklist([], depth_tables, batch="coverage")
    paths = [route(line) for line, _ in jobs[::2]]
    assert len(set(paths)) == len(paths) == 165
    assert Counter(pot for _, _, _, pot in paths) == {
        "SRP": 114,
        "3bet": 36,
        "4bet": 15,
    }
    for (line, first), (other, second) in zip(jobs[::2], jobs[1::2], strict=True):
        assert (first, second) == (0, 1)
        assert line == other
        assert line["depth"] >= 10 and line["depth"] not in (20, 30, 50, 80)
    for old in (False, True):
        previous = depth_worklist([], depth_tables, position_comparisons=old)
        assert set(paths).isdisjoint(route(line) for line, _ in previous)
    assert paths[:3] == [(10, seat, "BB", "SRP") for seat in ("UTG+1", "LJ", "HJ")]
    assert paths[15:18] == [
        (25, "HJ", "SB", "SRP"),
        (25, "HJ", "SB", "3bet"),
        (25, "CO", "SB", "SRP"),
    ]
    assert [(jobs[i][0]["line"], jobs[i][0]["potBb"]) for i in (32, 106, 108, 122)] == [
        ("F-F-F-R2.1-F-F-R6.6-F-C", 15.2),
        ("F-F-F-F-R2.3-F-C-F", 6.6),
        ("F-F-F-F-F-F-R3.5-R9-C", 19),
        ("F-F-F-F-F-F-R4-R12-R27-C", 55),
    ]
    assert all(pot in ("3bet", "4bet") for _, _, _, pot in paths[54:104])
    assert all(pot == "SRP" for _, _, _, pot in paths[104:])


def test_coverage_rejects_a_changed_base_and_a_fake_call_before_writing(depth_tables):
    jobs = depth_worklist([], depth_tables, batch="coverage")
    with pytest.raises(InvalidReport):
        depth_worklist([jobs[0][0]], depth_tables, batch="coverage")
    # Keep the aggregate frequency positive, remove every supporting combo.
    key = "d10-UTG+1-BB-2"
    nodes = depth_tables.copy()
    caller = nodes[key] = deepcopy(nodes[key])
    i = next(i for i, a in enumerate(caller["actions"]) if a["code"] == "C")
    for h in caller["hands"].values():
        h["freq"][i] = 0
    with pytest.raises(InvalidReport):
        depth_worklist([], nodes, batch="coverage")


@pytest.mark.parametrize("through", [0, -2, 107, 332])
def test_checkpoints_are_positive_whole_pairs_inside_the_worklist(
    depth_tables, through
):
    jobs = depth_worklist([], depth_tables, batch="coverage")
    with pytest.raises(InvalidReport):
        replay(jobs, [], depth_tables, {}.get, batch="coverage", through=through)


def no_solution(line, checked):
    params = {
        "gametype": line["gametype"],
        "depth": line["depth"] + 0.125,
        "stacks": "",
        "preflop_actions": line["line"],
        "flop_actions": "X" if checked else "",
        "turn_actions": "",
        "river_actions": "",
        "offset": 0,
        "limit": 99999,
    }
    return {
        "line": line,
        "actor": order(line["opener"], line["defender"])[checked],
        "params": params,
        "response": None,
        "result": {"status": "no_solution"},
    }


@pytest.mark.integration
def test_verify_first_108_without_losing_or_skipping_later_evidence(
    tmp_path, capsys, boards
):
    private = tmp_path / "evidence"
    private.mkdir()
    target = tmp_path / "result.json"
    base = tmp_path / "base.json"
    base.write_text("[]")
    flag = ["--coverage", "--base", str(base)]
    main([*flag, "--plan"])
    jobs = json.loads(capsys.readouterr().out)
    (private / "worklist.json").write_text(json.dumps(jobs))
    args = [
        *flag,
        "--replay-dir",
        str(private),
        "--output",
        str(target),
        "--through",
        "108",
    ]
    for i, (row, role) in enumerate(jobs[:108], 1):
        proof = (
            aggregate.proof(boards, role, row)
            if i in (69, 70)
            else no_solution(row, role)
        )
        (private / f"{i:03}.json").write_text(json.dumps(proof))
    main(args)
    result = json.loads(target.read_text())
    assert [route(x) for x in result] == [(35, "CO", "BTN", "SRP")]
    assert result[0]["oop"]["groups"]["all"]["bet"] == 5.18
    main([*args, "--verify"])
    checkpoint = private / "108.json"
    last = json.loads(checkpoint.read_text())
    checkpoint.unlink()
    with pytest.raises(SystemExit):
        main(args)
    checkpoint.write_text(
        json.dumps(
            dict(last, response={"status": "pending"}, result={"status": "incomplete"})
        )
    )
    with pytest.raises(SystemExit):
        main(args)
    checkpoint.write_text(json.dumps(last))
    # A valid prefix cannot disguise a proof for the wrong role in the tail.
    (private / "109.json").write_text(json.dumps(no_solution(*jobs[109])))
    with pytest.raises(SystemExit):
        main(args)
    assert json.loads(target.read_text()) == result
