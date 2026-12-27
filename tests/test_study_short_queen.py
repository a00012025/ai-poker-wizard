"""KQs can jam as a counterfactual even from the seat where it always flats."""

import json
from copy import deepcopy
from pathlib import Path

import pytest

STUDY = Path("cloudflare/study")


@pytest.fixture(scope="module")
def nodes():
    return {
        key: value
        for path in ("depths", "branches", "continuations", "lesson-actions")
        for key, value in json.loads((STUDY / f"{path}.json").read_bytes()).items()
        if value["depth"] == 25
    }


@pytest.mark.parametrize(
    ("seat", "early", "hands", "call_ako", "call_ajo"),
    [
        ("UTG", ["d25-UTG-UTG+1-2", "d25-UTG-LJ-2"], 19, 0.156, 0),
        ("LJ", ["c25-UTG", "c25-UTG+1"], 18, 0.076, 0.39 * 0.24103),
    ],
)
def test_hj_response_uses_final_reach_once_and_six_same_line_folds(
    nodes, seat, early, hands, call_ako, call_ajo
):
    from src.study.short_queen import profile

    spot = profile(nodes, seat)
    assert spot.folds == early + [f"short-{seat}-HJ-six-{p}" for p in ("CO", "BTN", "SB", "BB")]
    assert spot.raise_id == f"d25-{seat}-HJ-2"
    assert len(nodes[spot.reply]["hands"]) == hands
    folded, called, unknown = spot.ranges
    assert called["AKo"] == pytest.approx(call_ako)
    assert called["AJo"] == pytest.approx(call_ajo)
    assert folded["AJo"] + called["AJo"] == pytest.approx(0.38 if seat == "UTG" else 0.39)
    assert all(not w for w in unknown.values())
    assert not folded["AA"]
    assert folded["KQo"] == pytest.approx(0.29 if seat == "UTG" else 0.406)
    assert not folded["KQs"] and not called["KQs"]


@pytest.mark.parametrize(
    ("key", "changes"),
    [
        ("short-LJ-HJ-six-BB", {"actor": "SB"}),
        ("short-LJ-HJ-six-BTN", {"line": ["F-F-R2.1-R6.3-F", "", ""]}),
        ("short-LJ-HJ-six-CO", {"parent": "d25-UTG-HJ-2"}),
        ("c25-UTG+1", {"pot": 4.6}),
        ("x-MTTMRonlyGeneral-25.0-F-F-R2.1-R6.1-F-F-F-F", {"pot": 11.2}),
        ("br-x-MTTMRonlyGeneral-25.0-F-F-R2.1-R6.1-F-F-F-F-RAI", {"parent": "c25-LJ"}),
    ],
)
def test_a_different_tree_or_price_cannot_condition_the_hijack(nodes, key, changes):
    from src.study.short_queen import profile

    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | changes}, "LJ")


@pytest.mark.parametrize("bad", ["missing", "reach", "mix"])
def test_no_missing_or_double_weighted_hands(nodes, bad):
    from src.study.short_queen import profile

    key = "br-d25-UTG-HJ-2-R6.1-F-F-F-F-RAI"
    changed = deepcopy(nodes[key])
    if bad == "missing":
        del changed["hands"]["77"]
    elif bad == "reach":
        changed["hands"]["AJo"]["reach"] *= 0.38
    else:
        changed["hands"]["88"]["freq"][0] = 0
    with pytest.raises(ValueError):
        profile(nodes | {key: changed}, "UTG")


def test_saved_estimates_have_two_strata_and_keep_the_call_pot(nodes):
    from src.study.short_queen import profile

    data = json.loads((STUDY / "content/preflop/short-return-queen.json").read_bytes())
    assert data["batches"] * data["perBatch"] >= 10_000_000
    for seat in ("UTG", "LJ"):
        spot = profile(nodes, seat)
        case = data[seat]
        assert case["folds"] == spot.folds
        assert case["raise"] == spot.raise_id
        assert case["reply"] == spot.reply
        row = case["hands"]["KQs"]
        assert row["missing"] == 0
        assert row["foldLower"] == row["foldUpper"] == row["foldKnown"]
        assert row["equityVsCalls"] == pytest.approx(row["winVsCalls"] + row["splitVsCalls"] / 2)
        assert row["equityVsFolds"] > row["equityVsCalls"]
        assert row["baseVsCalls"] + row["composition"] + row["runout"] == pytest.approx(
            row["equityVsCalls"]
        )
        assert 0 < row["margin95"]["composition"] < 0.0001
        assert 0 < row["margin95"]["runout"] < 0.0001
        assert 0 < row["margin95"]["foldKnown"] < 0.001
        assert 0 < row["margin95"]["equityVsCalls"] < 0.001
        assert nodes[case["reply"]]["pot"] + 18.9 == 52.5
