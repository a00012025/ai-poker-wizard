"""The last BTN decision after two calls to six and the small-blind shove."""

import json
from math import fsum, hypot
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
FILE = ROOT / "content/preflop/squeeze-backjam.json"
BTN = "c20-BTN"
SMALL = "d20-BTN-SB-2"
BIG = "sq20-BTN-SB-BB"
PRICE = BIG + "-raise"
JAM = "pair-" + PRICE + "-SB-C"
CALL = "duo-sq20-BB-backjam"
END = "duo-sq20-BTN-C"


@pytest.fixture(scope="module")
def nodes():
    return {
        key: node
        for name in ("nodes", "duels", "squeeze", "lesson-actions")
        for key, node in json.loads((ROOT / f"{name}.json").read_bytes()).items()
        if key.startswith("c20-") or key in {SMALL, BIG, PRICE, JAM, CALL, END}
    }


def test_use_final_observed_reach_once_and_do_not_filter_hero_by_last_call(nodes):
    from src.study.squeeze_backjam import ranges

    deal = ranges(nodes)
    assert len(deal.folds) == 5
    assert not any(deal.small.missing.values()) and not any(deal.big.missing.values())
    assert deal.small.weights["A8o"] == pytest.approx(2.448 * 0.95098 / 12)
    assert deal.small.weights["A7o"] == pytest.approx(1.872 * 0.08974 / 12)
    assert deal.small.weights["AA"] == pytest.approx(0.48)
    assert deal.big.weights["AA"] == 1
    assert deal.big.weights["55"] == pytest.approx(0.756 / 6)
    assert deal.big.weights["88"] == 0
    assert deal.big.weights["QTs"] == pytest.approx(2.32801088 / 4)
    assert deal.small.weights["K9s"] == 0
    end = nodes[END]
    changed = end["hands"] | {"88": end["hands"]["88"] | {"freq": [1, 0]}}
    assert ranges(nodes | {END: end | {"hands": changed}}) == deal


@pytest.mark.parametrize(
    ("key", "update"),
    [
        ("c20-CO", {"parent": "c20-UTG"}),
        (BTN, {"stacks": [30] * 8}),
        (SMALL, {"pot": 6}),
        (BIG, {"hands": {}}),
        (PRICE, {"line": ["F-F-F-F-F-R2-C-RAI", "", ""]}),
        (JAM, {"parent": BIG}),
        (JAM, {"actions": [{"code": "F"}, {"code": "C"}, {"code": "R20"}]}),
        (CALL, {"pot": 47}),
        (END, {"parent": JAM}),
        (END, {"line": ["F-F-F-F-F-R2-C-R6-C-RAI-F", "", ""]}),
    ],
)
def test_reject_unrelated_actions_even_if_same_blind_has_same_fold_call_options(
    nodes, key, update
):
    from src.study.squeeze_backjam import ranges

    with pytest.raises(ValueError):
        ranges(nodes | {key: nodes[key] | update})


@pytest.mark.parametrize(
    ("key", "hand", "update"),
    [
        (PRICE, "88", {"reach": 5.94}),
        (JAM, "A8o", {"reach": 2.4}),
        (JAM, "A8o", {"freq": [0, 0.04, 0.97]}),
        (CALL, "55", {"reach": 0.822}),
        (CALL, "AA", {"freq": [0, 1.1]}),
        (END, "88", {"reach": 4.1}),
        (END, "66", {"freq": [0.02, 0.99]}),
        (END, "77", {"ev": [None, None]}),
    ],
)
def test_exclude_bad_mass_or_price(nodes, key, hand, update):
    from src.study.squeeze_backjam import ranges

    hands = nodes[key]["hands"]
    changed = hands | {hand: hands[hand] | update}
    with pytest.raises(ValueError):
        ranges(nodes | {key: nodes[key] | {"hands": changed}})


def test_unreported_blind_combinations_are_bounded_never_filled(nodes):
    from src.study.squeeze_backjam import blockers, ranges

    def omit(key, hand):
        return nodes[key] | {
            "hands": {k: v for k, v in nodes[key]["hands"].items() if k != hand}
        }

    full = blockers("88", ranges(nodes))
    for change in [
        {JAM: omit(JAM, "AA")},
        {CALL: omit(CALL, "AA")},
        {JAM: omit(JAM, "KTs"), CALL: omit(CALL, "55")},
    ]:
        partial = ranges(nodes | change)
        row = blockers("88", partial)
        assert row["missing"] > 0
        assert row["a8oLower"] <= full["a8o"] <= row["a8oUpper"]
    with pytest.raises(ValueError):
        ranges(nodes | {END: omit(END, "88")})
    with pytest.raises(ValueError):
        blockers("88", ranges(nodes | {JAM: omit(JAM, "A8o")}))


def test_pair_of_eights_blocks_half_the_live_ace_eights_but_not_half_their_share(nodes):
    from src.study.squeeze_backjam import blockers, ranges

    deal = ranges(nodes)
    seven, eight = (blockers(h, deal) for h in ("77", "88"))
    assert seven["a8oCombos"] == pytest.approx(2.32799904)
    assert eight["a8oCombos"] == pytest.approx(1.16399952)
    assert seven["joint"]["A7o"] * 2 == pytest.approx(eight["joint"]["A7o"])
    assert seven["joint"]["A8o"] == pytest.approx(2 * eight["joint"]["A8o"])
    assert fsum(seven["joint"].values()) == pytest.approx(94.818118389)
    assert fsum(eight["joint"].values()) == pytest.approx(78.790864936)
    assert eight["a8o"] == pytest.approx(0.2192356238)
    assert seven["a8o"] == pytest.approx(0.3643557733)
    assert eight["a8o"] > seven["a8o"] / 2


@pytest.mark.integration
def test_saved_three_way_shares_match_an_independent_deal_and_base_mixture(nodes):
    from src.study.squeeze_backjam import study

    saved = json.loads(FILE.read_bytes())
    assert saved["samples"] >= 4_000_000
    assert saved["decision"] == END
    assert (saved["mainPot"], saved["cost"]) == (61, 14)
    fresh = study(nodes, samples=25_000, seed=9816)
    assert saved["blockers"] == fresh["blockers"]
    assert saved["blockers"].keys() == {"55", "66", "77", "88", "99"}
    assert saved["lines"].keys() == {"all", "a8o", "withoutA8o"}
    for hero, bounds in saved["blockers"].items():
        assert bounds["missing"] == 0
        p = bounds["a8o"]
        assert p == bounds["a8oLower"] == bounds["a8oUpper"]
        for label, line in saved["lines"].items():
            for mode in ["base", "folded"]:
                row = line["hands"][hero][mode]
                assert row.keys() == {"main", "win", "split", "loss", "margin95"}
                assert row["win"] + row["split"] + row["loss"] == pytest.approx(1)
                assert row["win"] + row["split"] / 3 - 1e-8 <= row["main"]
                assert row["main"] <= row["win"] + row["split"] / 2 + 1e-8
                assert 0 < row["margin95"]["main"] <= 0.00049
                replay = fresh["lines"][label]["hands"][hero][mode]
                assert abs(row["main"] - replay["main"]) < 3 * hypot(
                    row["margin95"]["main"], replay["margin95"]["main"]
                )
        # Only the base experiment has this exact blocker-only mixing weight.
        total, a8, other = (
            saved["lines"][k]["hands"][hero]["base"]
            for k in ["all", "a8o", "withoutA8o"]
        )
        err = hypot(
            total["margin95"]["main"],
            p * a8["margin95"]["main"],
            (1 - p) * other["margin95"]["main"],
        )
        assert abs(total["main"] - p * a8["main"] - (1 - p) * other["main"]) < 3 * err
    # The all-hands ordering reverses within both SB subsets in the base
    # experiment. In folded mode the A8o-only difference is within noise.
    for mode, label, larger in [
        ("base", "all", "77"),
        ("base", "a8o", "88"),
        ("base", "withoutA8o", "88"),
        ("folded", "all", "77"),
        ("folded", "withoutA8o", "88"),
    ]:
        hands = saved["lines"][label]["hands"]
        smaller = "88" if larger == "77" else "77"
        high, low = (hands[h][mode] for h in (larger, smaller))
        assert high["main"] - low["main"] > hypot(
            high["margin95"]["main"], low["margin95"]["main"]
        )
