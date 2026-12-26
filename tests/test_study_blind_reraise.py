"""A known blind holding matters both before and after the isolation raise."""

import json
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")


@pytest.fixture(scope="module")
def nodes():
    return {
        k: n
        for f in ("lesson-actions", "tournament")
        for k, n in json.loads((ROOT / f"{f}.json").read_bytes()).items()
        if k.startswith(("t11618-", "bub-11618-", "br-t11618-"))
    }


@pytest.mark.parametrize(
    ("name", "opponent", "hand", "weight", "missing"),
    [
        ("five", "SB", "54s", 0.2055 * 0.976, 0.0364),
        ("a8vsOpen", "SB", "A7o", 1, 0),
        ("a8vsLimp", "SB", "QQ", 0.5752 * 0.7233, 0.0444),
        ("seven", "SB", "QQ", 0.5752 * 0.2767, 0.0444),
        ("k9vsCall", "BB", "K2o", 0.636 * 0.0569, 0.1376),
        ("k9vsJam", "BB", "K2o", 0.636 * 0.9427, 0.1376),
    ],
)
def test_previous_action_occurs_once_per_seat(
    nodes, name, opponent, hand, weight, missing
):
    from src.study.blind_reraise import profile

    case = profile(nodes, name)
    assert case.spot.seat == opponent
    assert case.spot.shoves[hand] == pytest.approx(weight, abs=0.000001)
    assert case.missing == pytest.approx(missing)
    assert len(case.spot.folds) == 6
    assert case.spot.folds[-1]["K5s"] == nodes["t11618-BTN"]["hands"]["K5s"]["freq"][0]


@pytest.mark.parametrize(
    ("id_", "change"),
    [
        ("t11618-CO", {"parent": "t11618-LJ"}),
        ("br-t11618-SB-R2p5-R5", {"parent": "t11618-SB"}),
        ("br-t11618-SB-R2p5-R5-R14", {"pot": 19}),
        ("br-t11618-SB-R2p5-R5-R14", {"hands": {}}),
    ],
)
def test_only_blind_path_with_six_folds_exact_price_and_reached_hero(
    nodes, id_, change
):
    from src.study.blind_reraise import profile

    with pytest.raises(ValueError):
        profile({**nodes, id_: {**nodes[id_], **change}}, "five")


def test_wrong_previous_raise_rate_cannot_be_silently_accepted(nodes):
    from src.study.blind_reraise import profile

    key = "br-t11618-SB-R2p5-R5"
    node = nodes[key]
    hands = {**node["hands"], "54s": {**node["hands"]["54s"], "reach": 4}}
    with pytest.raises(ValueError):
        profile({**nodes, key: {**node, "hands": hands}}, "five")


@pytest.mark.integration
def test_only_the_heads_up_deck_without_folds_clears_the_chip_price():
    data = json.loads((ROOT / "content/icm/blind-reraise-folds.json").read_bytes())
    assert (data["call"], data["pot"]) == (9, 29)
    assert data["missingCombos"] < 0.04
    assert data["combos"] == pytest.approx(37.37, abs=0.01)
    assert set(data["hands"]) == {"Q5o", "J6o", "K2o"}
    for hand in data["hands"].values():
        step = hand["steps"][-1]
        assert step["equity"] + step["margin"] < 9 / 29 < hand["base"]
    for key in ["five", "a8vsLimp", "a8vsOpen", "k9vsCall", "k9vsJam", "seven"]:
        sample = data if key == "five" else data[key]
        assert sample["batches"] * sample["perBatch"] >= 1_000_000
        assert [k.split("-")[-1] for k in sample["folds"]] == [
            "UTG",
            "UTG+1",
            "LJ",
            "HJ",
            "CO",
            "BTN",
        ]
        for hand in sample["hands"].values():
            assert [s["folds"] for s in hand["steps"]] == [4, 6]
            for s in hand["steps"]:
                assert s["equity"] == pytest.approx(
                    hand["base"] + s["composition"] + s["runout"]
                )
                assert s["equity"] == pytest.approx(s["win"] + s["split"] / 2)
                assert s["win"] + s["split"] + s["loss"] == pytest.approx(1)
        if key in {"k9vsCall", "seven"}:
            assert sample["pot"] == 13
            assert sample["checkdown"] and "jam" not in sample
        else:
            assert not sample["checkdown"]
            assert sample["pot"] == 29
    assert data["k9vsJam"]["call"] == 8
    assert data["a8vsOpen"]["call"] == 13
    assert data["a8vsLimp"]["call"] == 11
