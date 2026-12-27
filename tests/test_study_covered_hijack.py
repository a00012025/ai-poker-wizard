"""Three-way FT responses. Final hero actions must never weight the deal."""

import json
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
PUBLISHED = ROOT / "content/pko/covered-hijack-equity.json"


@pytest.fixture(scope="module")
def nodes():
    return {
        k: v
        for f in ("field-tables", "final-actions", "lesson-actions")
        for k, v in json.loads((ROOT / f"{f}.json").read_bytes()).items()
        if k.startswith(("f17132-", "ft-17132-", "return-17132-", "after17132-"))
    }


def test_conditional_four_decimal_action_masses_only_on_the_matching_pko_game(nodes):
    from src.study.bunching import _strategy

    first = nodes["f17132-UTG+1"]
    assert first["hands"]["A2s"]["freq"] == [0.752, 0.1406, 0.0367, 0.0706]
    assert _strategy(first, "F")["A2s"] == pytest.approx(0.752 / 0.9999)
    assert _strategy(first, "F", include_reach=True)["A2s"] == pytest.approx(0.752)
    with pytest.raises(ValueError):
        _strategy({**first, "gametype": first["gametype"] + "X"}, "F")
    # Exact-looking sums of 1.0000 do not match the published 0.9999 mass.
    row = {**first["hands"]["A2s"], "freq": [0.7521, 0.1406, 0.0367, 0.0706]}
    with pytest.raises(ValueError):
        _strategy({**first, "hands": {**first["hands"], "A2s": row}}, "F")


def test_joint_menu_uses_the_correct_five_folds_and_side_opponent(nodes):
    from src.study.covered_hijack import ranges

    co = ranges(nodes, "short")
    assert co.first["88"] == 1
    assert co.second["88"] == 0
    assert co.second["99"] == 1
    assert co.folds[1]["A2s"] == pytest.approx(0.752 / 0.9999)
    assert [f["AQs"] for f in co.folds[-2:]] == [0.9999, 0.158]
    blinds = ranges(nodes, "blinds")
    assert blinds.first["QJo"] == pytest.approx(0.2151)
    assert blinds.second["88"] == pytest.approx(0.0294)
    assert [f["A7s"] for f in blinds.folds[-2:]] == [0, 0.9997]
    caught = ranges(nodes, "call")
    assert caught.first["88"] == 1
    assert caught.second["88"] == 0.9401
    assert caught.second["99"] == 0


def test_eleven_blind_isolation_keeps_five_and_six_blind_short_stacks_separate(nodes):
    from src.study.covered_hijack import ranges

    co = ranges(nodes, "cutoff")
    btn = ranges(nodes, "button")
    assert co.second["88"] == 1 and btn.second["88"] == 0
    assert co.first["88"] == btn.first["88"] == 1
    assert co.folds[4]["88"] == pytest.approx(0.9992)
    assert btn.folds[4]["88"] == 1


@pytest.mark.parametrize(
    "case,key,change",
    [
        ("short", "f17132-UTG+1", {"gametype": "MTTGeneral_ICM8m1000PTFT"}),
        ("short", "f17132-LJ", {"mode": "ICM"}),
        ("short", "f17132-HJ", {"stacks": [8, 7, 9, 24, 6, 5, 10, 11]}),
        ("short", "ft-17132-HJ-CO-R2", {"stage": "PCT25"}),
        ("short", "return-17132-HJ-R2-R5", {"hands": {}}),
        ("short", "return-17132-HJ-R2-R5-R6-F", {"pot": 9.5}),
        ("blinds", "ft-17132-HJ-BTN-R2", {"hands": {}}),
        ("blinds", "return-17132-HJ-R2-F-F-R10", {"parent": "f17132-HJ"}),
        ("blinds", "return-17132-HJ-R2-F-F-R10-R11", {"hands": {}}),
        ("call", "ft-17132-HJ-CO-R11", {"line": ["F-F-F-R2", "", ""]}),
        ("call", "ft-17132-HJ-SB-R11", {"bounties": []}),
        ("call", "return-17132-HJ-R11-F-F-C", {"pot": 13.5}),
        ("cutoff", "after17132-HJ-CO-11-HJ", {"pot": 20.5}),
        ("button", "after17132-HJ-BTN-11-HJ", {"parent": "return-17132-HJ-R2-R5-F-F"}),
    ],
)
def test_refuse_disconnected_or_incomplete_histories(nodes, case, key, change):
    from src.study.covered_hijack import ranges

    with pytest.raises(ValueError):
        ranges({**nodes, key: {**nodes[key], **change}}, case)


@pytest.mark.integration
def test_every_published_hand_replays_at_an_independent_seed(nodes):
    from src.study.covered_hijack import study

    published = json.loads(PUBLISHED.read_bytes())
    replay = study(nodes, samples=18000, seed=1950)
    expected = {
        "short": (17.5, 2, 4, {"43s", "97o", "Q8o", "A8o", "ATo", "ATs"}),
        "blinds": (31, 2, 9, {"66", "AJo", "AQo", "AJs", "KQs", "QJs"}),
        "call": (31, 2, 10, {"99", "TT", "AQo", "AQs", "AKo", "KQs"}),
        "cutoff": (16.5, 12, 9, {"66", "77", "88", "99", "AQo", "KQs"}),
        "button": (19.5, 10, 9, {"66", "77", "88", "99", "AQo", "KQs"}),
    }
    assert published["samples"] == 4_000_000
    assert set(published["lines"]) == set(expected)
    for k, (main, side, cost, hands) in expected.items():
        current = published["lines"][k]
        assert (current["mainPot"], current["sidePot"], current["call"]) == (main, side, cost)
        assert len(current["folds"]) == 5
        assert set(current["hands"]) == hands
        for hand, modes in current["hands"].items():
            assert set(modes) == {"base", "folded"}
            for mode, row in modes.items():
                assert row["loss"] == pytest.approx(
                    row["zero"] + row["sideOnly"] + row["sideSplitOnly"]
                )
                assert row["win"] <= row["main"] <= row["side"] <= 1 - row["zero"] + 1e-8
                independent = replay["lines"][k]["hands"][hand][mode]
                for name in ("main", "side", "zero"):
                    assert 0 < row["margin95"][name] <= 0.000491
                    assert abs(row[name] - independent[name]) < 3 * independent["margin95"][name]
