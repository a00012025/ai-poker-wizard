"""Same stack, different folding ranges before the 17bb big blind reshoves."""

import json
from copy import deepcopy
from pathlib import Path

import pytest

STUDY = Path("cloudflare/study")


@pytest.fixture(scope="module")
def nodes():
    return {
        key: value
        for path in ["depths", "branches"]
        for key, value in json.loads((STUDY / f"{path}.json").read_bytes()).items()
        if value["depth"] == 17
    }


@pytest.mark.parametrize(
    ("seat", "expected", "bb77"),
    [
        ("UTG", ["d17-UTG-UTG+1-2", "d17-UTG-LJ-2", "d17-UTG-HJ-2"], 0.995),
        ("UTG+1", ["c17-UTG", "d17-UTG+1-LJ-2", "d17-UTG+1-HJ-2"], 1),
        ("LJ", ["c17-UTG", "c17-UTG+1", "d17-LJ-HJ-2"], 1),
        ("HJ", ["c17-UTG", "c17-UTG+1", "c17-LJ"], 1),
    ],
)
def test_early_folds_and_cold_folds_are_not_interchangeable(nodes, seat, expected, bb77):
    from src.study.short_return import profile

    spot, ids = profile(nodes, seat)
    assert ids == expected + [f"d17-{seat}-{p}-2" for p in ("CO", "BTN", "SB")]
    assert (spot.jam, spot.decision) == (f"c17-BB-{seat}", f"br-c17-BB-{seat}-RAI")
    assert spot.pot - nodes[spot.decision]["pot"] == 15
    assert spot.shoves["77"] == pytest.approx(bb77)
    for key, fold in zip(ids, spot.folds, strict=True):
        assert len(fold) == 169
        for h in ("77", "KJo", "ATs"):
            assert fold[h] == nodes[key]["hands"][h]["freq"][0]


@pytest.mark.parametrize(
    ("key", "changes"),
    [
        ("c17-UTG+1", {"actor": "LJ"}),
        ("d17-LJ-HJ-2", {"line": ["F-F-RAI", "", ""]}),
        ("d17-LJ-SB-2", {"parent": "c17-UTG"}),
        ("c17-BB-LJ", {"pot": 5}),
        ("br-c17-BB-LJ-RAI", {"parent": "c17-LJ"}),
        ("br-c17-BB-LJ-RAI", {"pot": 21.5}),
    ],
)
def test_do_not_mix_six_folds_or_another_price(nodes, key, changes):
    from src.study.short_return import profile

    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | changes}, "LJ")


@pytest.mark.parametrize(
    ("key", "hand"),
    [("d17-LJ-SB-2", "72o"), ("c17-BB-LJ", "55"), ("br-c17-BB-LJ-RAI", "ATs")],
)
def test_no_inference_of_missing_responders(nodes, key, hand):
    from src.study.short_return import profile

    changed = deepcopy(nodes[key])
    del changed["hands"][hand]
    with pytest.raises(ValueError):
        profile(nodes | {key: changed}, "LJ")


def test_the_same_hero_must_reach_the_open_and_the_call(nodes):
    from src.study.short_return import profile

    key = "br-c17-BB-HJ-RAI"
    changed = deepcopy(nodes[key])
    changed["hands"]["77"]["reach"] = 3
    with pytest.raises(ValueError):
        profile(nodes | {key: changed}, "HJ")



def test_saved_shifts_start_from_legal_heads_up_boards_and_finish_after_six_folds(nodes):
    from src.study.short_return import profile

    data = json.loads((STUDY / "content/preflop/short-return-folds.json").read_bytes())
    assert set(data) == {"UTG", "UTG+1", "LJ", "HJ"}
    seeds = set()
    for seat, case in data.items():
        spot, ids = profile(nodes, seat)
        assert case["boards"] == 1_712_304
        assert (case["call"], case["pot"], case["folds"]) == (15, 35.5, ids)
        assert (case["open"], case["jam"], case["decision"]) == (
            "c17-" + seat, spot.jam, spot.decision
        )
        assert case["batches"] * case["perBatch"] >= 10_000_000
        assert set(case["hands"]) == {"77", "ATs"}
        # Protect each hero's primary and direct verification streams.
        for offset in range(4):
            assert case["seed"] + offset not in seeds
            seeds.add(case["seed"] + offset)
        for hand, outcome in case["hands"].items():
            assert [step["folds"] for step in outcome["steps"]] == [4, 6]
            for step in outcome["steps"]:
                assert step["equity"] == pytest.approx(
                    outcome["base"] + step["composition"] + step["runout"]
                )
                for margin in ("margin", "compositionMargin", "runoutMargin"):
                    assert 0 < step[margin] < 0.002
            final = outcome["steps"][-1]
            if hand == "77":
                assert final["equity"] < outcome["base"] - final["margin"]
            else:
                assert final["equity"] > outcome["base"] + final["margin"]
