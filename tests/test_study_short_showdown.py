"""Reconstruct the conditional main pot, not the equity of unfiltered ranges."""

import json
from pathlib import Path

import pytest


ROOT = Path("cloudflare/study")
EIGHT = "x-MTTMRonlyGeneral-8.0-F-F-F-F-R2-F-C"


@pytest.fixture(scope="module")
def nodes():
    return {
        key: row
        for name in ("depths", "continuations", "lesson-actions")
        for key, row in json.loads((ROOT / f"{name}.json").read_bytes()).items()
        if key.startswith(("c8-", "c9-", "d8-", "d9-", "tiny-flat-", "x-MTTMRonlyGeneral-"))
    }


def test_eight_uses_btn_facing_co_and_the_five_reachable_small_blind_classes(nodes):
    from src.study.short_showdown import ranges

    deal = ranges(nodes, 8)
    assert [f["JTs"] for f in deal.folds] == [0, 0, 0, 0, 0.625]
    assert {h: p for h, p in deal.opener.items() if p} == {"A3o": 0.005}
    assert {h: p for h, p in deal.small.items() if p} == pytest.approx(
        {"K6s": 0.39, "K9s": 0.285, "Q8s": 0.915, "QTs": 0.005, "JTs": 1.0}
    )
    assert deal.big["JTs"] == 0
    assert deal.big["K9s"] == pytest.approx(0.585)


def test_nine_conditions_on_opener_call_once_and_preserves_sb_even_if_it_would_fold(nodes):
    from src.study.short_showdown import ranges

    deal = ranges(nodes, 9)
    assert [f["JTs"] for f in deal.folds] == [1, 1, 1, 1, 1]
    assert deal.opener["A9o"] == pytest.approx(0.35 * 0.54)
    assert deal.opener["AA"] == 1
    assert deal.opener["A8o"] == 0
    assert deal.small["A8s"] == pytest.approx(0.515)
    assert deal.big["A8s"] == pytest.approx(0.875)


@pytest.mark.parametrize(
    ("depth", "key", "change"),
    [
        (8, "d8-CO-BTN-2", {"line": ["F-F-F-F-F", "", ""]}),
        (8, EIGHT, {"parent": "d8-CO-BTN-2"}),
        (9, "tiny-flat-UTG-C", {"pot": 20}),
        (9, "d9-UTG-LJ-2", {"hands": {}}),
        (8, "tiny-flat-CO", {"hands": {}}),
    ],
)
def test_do_not_substitute_another_price_or_parent(nodes, depth, key, change):
    from src.study.short_showdown import ranges

    with pytest.raises(ValueError):
        ranges({**nodes, key: {**nodes[key], **change}}, depth)


@pytest.mark.parametrize(
    ("node", "hand", "change"),
    [
        ("tiny-flat-CO", "A3o", {"freq": [0.01, 0.99]}),
        ("tiny-flat-CO-C", "QTs", {"freq": [0.5, 0.5]}),
        ("tiny-flat-UTG", "A9o", {"reach": 12}),
    ],
)
def test_eight_requires_everyone_to_call_and_nine_requires_correct_earlier_reach(
    nodes, node, hand, change
):
    from src.study.short_showdown import ranges

    hands = nodes[node]["hands"]
    updated = {**hands, hand: {**hands[hand], **change}}
    with pytest.raises(ValueError):
        ranges({**nodes, node: {**nodes[node], "hands": updated}}, 8 if "CO" in node else 9)


@pytest.mark.integration
def test_checked_in_deals_replay_even_for_off_strategy_hands(nodes):
    from src.study.short_showdown import study

    verified = study(nodes, samples=20_000, seed=201)
    published = json.loads((ROOT / "content/preflop/short-showdown-equity.json").read_bytes())
    assert published["samples"] == 4_000_000
    scenarios = {
        "8-BB": (25, 7, EIGHT, {"JTs", "QTs", "Q8s", "K9s", "A3o"}),
        "8-SB": (25, 6, "tiny-flat-CO-C", {"K6s", "K9s", "Q8s", "QTs", "JTs"}),
        "9-SB": (28, 7, "tiny-flat-UTG-C", {"A8s", "QJs", "KJs", "JTs", "44"}),
    }
    assert scenarios.keys() == published["lines"].keys() == verified["lines"].keys()
    for key, (pot, cost, decision, heroes) in scenarios.items():
        line = published["lines"][key]
        assert line["mainPot"] == pot and line["cost"] == cost
        assert line["decision"] == decision
        assert set(line["hands"]) == heroes
        for hand, rows in line["hands"].items():
            for mode in ("base", "folded"):
                row = rows[mode]
                margin = row["margin95"]
                assert "side" not in row
                assert row["win"] + row["split"] + row["loss"] == pytest.approx(1)
                assert row["win"] <= row["main"] <= row["win"] + row["split"] / 2 + 1e-7
                assert row["ev"] == pytest.approx(pot * row["main"] - cost, abs=1e-7)
                assert margin["ev"] == pytest.approx(pot * margin["main"], abs=1e-7)
                assert 0 < margin["ev"] < 0.014
                check = verified["lines"][key]["hands"][hand][mode]
                assert abs(row["ev"] - check["ev"]) < 3 * check["margin95"]["ev"]
