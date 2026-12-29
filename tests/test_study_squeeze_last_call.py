"""HJ acts last after a 50bb squeeze. Every other seat except SB has folded."""

import json
from pathlib import Path

import pytest


@pytest.fixture(scope="module")
def nodes():
    result = {}
    for name in ("nodes", "duels", "branches", "lesson-actions"):
        source = json.loads((Path("cloudflare/study") / f"{name}.json").read_bytes())
        result.update({k: n for k, n in source.items() if n["depth"] == 50})
    return result


def test_opener_fold_keeps_the_later_reach_exactly_once(nodes):
    from src.study.squeeze_last_call import profile

    folds, jam, _ = profile(nodes, "UTG+1")
    # QJo opened 9.3 combos in the rounded first decision. All 9.312
    # combos in the response fold. AQs folds only 99% after the open.
    assert folds["UTG+1"]["QJo"] == pytest.approx(9.312 / 12)
    assert folds["UTG+1"]["AQs"] == pytest.approx(0.99)
    assert folds["UTG+1"]["AA"] == 0
    assert folds["BB"]["JJ"] == 0
    assert jam["AQs"] == pytest.approx(0.535)


@pytest.mark.parametrize("problem", ["BB", "opener", "price", "other_line"])
def test_incomplete_or_unrelated_actions_cannot_replace_six_folds(nodes, problem):
    from src.study.squeeze_last_call import profile

    prefix = "course-sq50-UTG-HJ-SB-jam-"
    table = nodes.copy()
    if problem == "BB":
        del table[prefix + "BB"]
    elif problem == "opener":
        key = prefix + "open"
        hands = table[key]["hands"].copy()
        del hands["AA"]
        table[key] = table[key] | {"hands": hands}
    elif problem == "price":
        table[prefix + "flat"] = table[prefix + "flat"] | {"pot": 56.5}
    else:
        table[prefix + "flat"] = nodes["course-sq50-UTG+1-HJ-SB-jam-flat"]
    with pytest.raises(ValueError):
        profile(table, "UTG")


@pytest.mark.integration
def test_last_call_report_separates_solver_delta_from_conditional_showdown(capsys):
    from scripts.study_bunching import main

    main(["--last-call"])
    report = json.loads(capsys.readouterr().out)
    assert report.keys() == {"UTG", "UTG+1"}
    for opener, first_fold, base, solver, estimate in [
        ("UTG", "UTG+1", 0.4608035785, -0.092, 0.4391),
        ("UTG+1", "UTG", 0.4495773637, 0.253, -0.7762),
    ]:
        row = report[opener]
        assert row["folds"] == [first_fold, "LJ", "CO", "BTN", "BB", opener]
        assert row["batches"] * row["perBatch"] == 4_500_000
        assert row["baseEquity"] == pytest.approx(base, abs=1e-9)
        assert row["solverCallMinusFoldBB"] == pytest.approx(solver)
        assert row["callBB"] == 47.7 and row["potBB"] == 104.3
        expected = row["equity"] * 104.3 - 47.7
        assert row["estimatedCallMinusFoldBB"] == pytest.approx(expected)
        margin = row["margin95BB"]
        assert 0 < margin < 0.05
        assert margin == pytest.approx(104.3 * row["equityMargin95"])
        # Independent earlier simulation with weighted folded cards, ±0.003bb.
        assert abs(expected - estimate) < 3 * (margin + 0.003)
