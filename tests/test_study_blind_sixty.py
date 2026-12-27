"""Six open folds, SB 4bb, BB 11bb, SB all in for 60bb."""

import json
from math import comb
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
JAM = "br-c60-SB-R4-R11"
CALL = JAM + "-RAI"


@pytest.fixture(scope="module")
def nodes():
    return {
        key: n
        for name in ("depths", "blinds", "branches")
        for key, n in json.loads((ROOT / f"{name}.json").read_bytes()).items()
        if key.startswith(("c60-", "br-c60-SB-"))
    }


def test_sixty_weights_the_open_once_and_drops_the_20bb_four_bet(nodes):
    from src.study.blind_sixty import profile

    spot = profile(nodes)
    assert (spot.seat, spot.jam, spot.decision, spot.pot) == ("SB", JAM, CALL, 121)
    assert [w["87s"] for w in spot.folds] == [0.796, 0.6, 0.09, 0, 0, 0]
    assert all(w["T9s"] == 0 for w in spot.folds)
    assert len(spot.shoves) == 169
    assert spot.shoves["AA"] == spot.shoves["KK"] == spot.shoves["AKs"] == 0
    assert spot.shoves["AQo"] == pytest.approx(3.432 / 12 * 0.76923)
    assert spot.shoves["44"] == pytest.approx(0.696 / 6)


@pytest.mark.parametrize(
    ("key", "change"),
    [
        ("c60-HJ", {"gametype": "MTTMRonlyGeneral"}),
        ("c60-BTN", {"parent": "c60-UTG"}),
        ("c60-SB", {"line": ["F-F-F-F-F", "", ""]}),
        ("br-c60-SB-R4", {"parent": "c60-BTN"}),
        (JAM, {"pot": 15}),
        (CALL, {"pot": 71}),
        (CALL, {"hands": {}}),
    ],
)
def test_reject_a_different_game_line_or_final_price(nodes, key, change):
    from src.study.blind_sixty import profile

    with pytest.raises(ValueError):
        profile({**nodes, key: {**nodes[key], **change}})


@pytest.mark.parametrize(("key", "hand"), [(JAM, "AQo"), (JAM, "KK"), (CALL, "T9s")])
def test_unaccounted_reraise_weight_is_not_zero(nodes, key, hand):
    from src.study.blind_sixty import profile

    hands = dict(nodes[key]["hands"])
    hands.pop(hand)
    with pytest.raises(ValueError):
        profile({**nodes, key: {**nodes[key], "hands": hands}})


@pytest.mark.parametrize(("key", "code"), [("c60-SB", "R4"), ("br-c60-SB-R4", "R11")])
def test_blinds_have_chips_left_after_the_first_two_raises(nodes, key, code):
    from src.study.blind_sixty import profile

    actions = [
        a | {"jam": True} if a["code"] == code else a for a in nodes[key]["actions"]
    ]
    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | {"actions": actions}})


@pytest.mark.integration
def test_fold_conditioning_reverses_the_order_of_two_connectors():
    data = json.loads((ROOT / "content/preflop/blind-sixty-folds.json").read_bytes())
    assert (data["decision"], data["jam"]) == (CALL, JAM)
    assert (data["pot"], data["call"], data["boards"]) == (121, 49, 1_712_304)
    assert data["batches"] * data["perBatch"] >= 10_000_000
    assert set(data["hands"]) == {"AJo", "T9s", "98s", "87s"}
    for h in data["hands"].values():
        assert [s["folds"] for s in h["steps"]] == [4, 6]
        for step in h["steps"]:
            assert 0 < step["margin"] < 0.001
            assert step["equity"] == pytest.approx(
                h["base"] + step["composition"] + step["runout"]
            )
    high, low = (data["hands"][h] for h in ("T9s", "87s"))
    assert high["base"] < low["base"]
    a, b = high["steps"][-1], low["steps"][-1]
    assert a["equity"] - a["margin"] > b["equity"] + b["margin"]
    assert a["runout"] > b["runout"]
    assert data["fixedOpponent"] == "AQo"
    high, low = (data["duel"][h] for h in ("T9s", "87s"))
    hit = 1 - comb(42, 5) / comb(48, 5)
    assert high["hits"]["base"] == low["hits"]["base"] == hit
    assert high["hits"]["rate"] - high["hits"]["margin"] > hit
    assert low["hits"]["rate"] + low["hits"]["margin"] < hit
    assert high["base"] < low["base"]
    a, b = high["steps"][-1], low["steps"][-1]
    assert a["equity"] - a["margin"] > b["equity"] + b["margin"]
    assert a["equity"] + a["margin"] < high["base"]
