"""Replaying the 26/13/18 PKO final with a 40bb main pot and 10bb side pot."""

import json
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")


@pytest.fixture(scope="module")
def nodes():
    return {
        k: v
        for f in ("field-tables", "final-actions", "lesson-actions")
        for k, v in json.loads((ROOT / f"{f}.json").read_bytes()).items()
        if k.startswith(("f17581-", "ft-17581-", "return-17581-"))
    }


def test_only_button_shoves_and_short_blind_calls_filter_the_live_opponents(nodes):
    from src.study.covered_final import ranges

    spot = ranges(nodes)
    assert [r["A8o"] for r in spot.folds] == [0.4001, 0, 0.6667, 0.0377, 0]
    assert spot.button["KTs"] == 0.2717
    assert spot.small["KTs"] == 0.9655
    assert spot.button["44"] == 1
    assert spot.small["44"] == 0


@pytest.mark.parametrize(
    "key,change",
    [
        ("f17581-HJ", {"gametype": "MTTGeneral_ICM8m1000PTFT"}),
        ("f17581-LJ", {"stacks": [24, 27, 16, 14, 22, 26, 18, 13]}),
        ("f17581-CO", {"bounties": []}),
        ("f17581-BTN", {"hands": {}}),
        ("ft-17581-BTN-SB-R18", {"line": ["F-F-F-F-F-R2", "", ""]}),
        ("return-17581-BTN-R18-C", {"parent": "f17581-BTN"}),
        ("return-17581-BTN-R18-C", {"pot": 20.5}),
        ("return-17581-BTN-R18-C", {"hands": {}}),
    ],
)
def test_only_the_full_matching_final_table_chain_can_be_replayed(nodes, key, change):
    from src.study.covered_final import ranges

    with pytest.raises(ValueError):
        ranges({**nodes, key: {**nodes[key], **change}})


@pytest.mark.integration
def test_bb_can_lose_the_main_and_keep_the_side_against_the_opener(nodes):
    from src.study.covered_final import study

    # BB folds 88 in the published solution. Force only the *opponents*
    # to 44 and AA respectively. Reversing the pools breaks this comparison.
    sample = nodes.copy()
    for key, only in [("f17581-BTN", "44"), ("ft-17581-BTN-SB-R18", "AA")]:
        n = nodes[key]
        hands = {}
        for h, row in n["hands"].items():
            freq = [0] * len(n["actions"])
            freq[-1 if h == only else 0] = 1
            hands[h] = {**row, "freq": freq}
        sample[key] = {**n, "hands": hands}
    for mode in study(sample, samples=3000, seed=42)["hands"]["88"].values():
        assert mode["main"] < 0.25
        assert mode["side"] > 0.75
        assert mode["sideOnly"] > 0.5


@pytest.mark.integration
def test_both_fold_assumptions_replay_for_all_six_hands(nodes):
    from src.study.covered_final import study

    published = json.loads((ROOT / "content/pko/covered-final-equity.json").read_bytes())
    fresh = study(nodes, samples=25000, seed=1008)
    assert (published["mainPot"], published["sidePot"], published["call"]) == (40, 10, 17)
    assert published["samples"] == 4_000_000
    assert set(published["hands"]) == {"A9o", "AJo", "88", "99", "ATs", "KQs"}
    for h, result in published["hands"].items():
        assert set(result) == {"base", "folded"}
        for mode, row in result.items():
            assert row["zero"] + row["sideOnly"] + row["sideSplitOnly"] == pytest.approx(
                row["loss"]
            )
            assert row["win"] <= row["main"] <= row["side"] <= 1 - row["zero"] + 1e-8
            replay = fresh["hands"][h][mode]
            for key in ("main", "side", "zero"):
                assert 0 < row["margin95"][key] <= 0.000491
                assert abs(replay[key] - row[key]) < 3 * replay["margin95"][key]
