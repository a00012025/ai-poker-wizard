"""34bb BB facing the small blind's 4bet shove over a 10bb raise."""

import json
from math import hypot
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
OPEN = "k10088-SB"
RAISE = "k10088-BB-SB"
JAM = "response-10088-R5-R10"
CALL = "response-10088-push"


@pytest.fixture(scope="module")
def nodes():
    return {
        k: n
        for name in ("knockouts", "lesson-actions")
        for k, n in json.loads((ROOT / f"{name}.json").read_bytes()).items()
        if k.startswith(("k10088-", "response-10088-"))
    }


def test_180_left_pko_is_a_prize_table_and_does_not_accept_plain_icm(nodes):
    from src.study.bunching import _check

    check = (
        "SB",
        "F-F-F-F-F-F",
        2.5,
        "MTTGeneral_ICMPKO8m1000PTBUBBLE180PT",
        [22, 26, 28, 38, 24, 32, 36, 34],
    )
    _check(nodes[OPEN], *check)
    with pytest.raises(ValueError):
        _check(nodes[OPEN] | {"mode": "ICM"}, *check)


def test_observed_shoves_include_both_sb_actions_and_separate_all_unknown_combos(nodes):
    from src.study.covering_blind import profile

    spot, unknown, missing_bb = profile(nodes)
    assert [f["Q9o"] for f in spot.folds] == [1, 1, 1, 0.0001, 1, 0]
    assert spot.pot == 69
    assert spot.shoves["K7o"] == pytest.approx(0.5112 * 0.8029)
    assert spot.shoves["66"] == pytest.approx(0.4694 * 0.9963)
    assert spot.shoves["AA"] == unknown["AA"] == 0
    assert spot.shoves["Q2o"] == 0
    assert unknown["Q2o"] == pytest.approx(0.0029)
    assert sum(bool(x) for x in unknown.values()) == 10
    assert missing_bb == pytest.approx(0.0608)


@pytest.mark.integration
def test_six_uniform_folds_preserve_equity_with_known_likelihood(nodes):
    from src.study.bunching import Profile, _seat_study

    # Make each of the six actions an independent 50% fold on every holding.
    # Its likelihood is exactly 1/64, irrespective of BB's hand and the board.
    hands = nodes[OPEN]["hands"]
    shoves = {h: float(h == "AA") for h in hands}
    folds = [dict.fromkeys(hands, 0.5)] * 6
    case = Profile("SB", JAM, CALL, 69, [], [], shoves, folds)
    ids = ["k10088-" + s for s in ("UTG", "UTG+1", "LJ", "HJ", "CO", "BTN")]
    data = _seat_study(
        case,
        ["Q9o"],
        ids,
        24,
        4,
        100,
        1045,
        False,
        track_mass=True,
        track_splits=True,
    )
    row = data["hands"]["Q9o"]
    assert row["reach"]["rate"] == pytest.approx(1 / 64)
    assert row["steps"][-1]["equity"] == pytest.approx(row["base"])


@pytest.mark.parametrize(
    "key,changes",
    [
        ("k10088-UTG+1", {"parent": None}),
        ("k10088-CO", {"hands": {}}),
        ("k10088-BTN", {"stage": "BUBBLE152PT"}),
        (OPEN, {"bounties": [None] * 8}),
        (RAISE, {"line": ["F-F-F-F-F-F-R3", "", ""]}),
        (JAM, {"pot": 15}),
        (CALL, {"parent": RAISE}),
        (CALL, {"pot": 46}),
    ],
)
def test_price_history_position_and_bounty_are_specific_to_the_table(
    nodes, key, changes
):
    from src.study.covering_blind import profile

    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | changes})


@pytest.mark.parametrize("key,hand", [(JAM, "K7o"), (CALL, "Q9o")])
@pytest.mark.parametrize("remove", [True, False])
def test_validate_reaching_mass_even_for_a_hand_that_will_fold(
    nodes, key, hand, remove
):
    from src.study.covering_blind import profile

    hands = nodes[key]["hands"].copy()
    original = hands.pop(hand)
    if not remove:
        hands[hand] = original | {"reach": 12}
    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | {"hands": hands}})


def test_bounds_correct_the_missing_fraction_for_unequal_fold_likelihoods(nodes):
    from src.study.covering_blind import profile, sensitivity

    spot, unknown, _ = profile(nodes)
    row = {
        "base": 0.35,
        "steps": [{"folds": 6, "equity": 0.34}],
        "reach": {"rate": 0.1, "margin": 0.001},
    }
    absent = {"rate": 0.2, "margin": 0.003}
    r = sensitivity("Q9o", spot.shoves, unknown, row, absent)
    known = 122.50284122
    missing = 0.0865
    assert r["knownCombos"] == pytest.approx(known)
    assert r["missingCombos"] == pytest.approx(missing)
    assert r["baseShare"] == pytest.approx(missing / (known + missing))
    p = 2 * missing / (known + 2 * missing)
    assert r["foldedShare"] == pytest.approx(p)
    assert r["foldedBounds"] == pytest.approx([0.34 * (1 - p), 0.34 * (1 - p) + p])
    assert r["shareMargin"] == pytest.approx(
        p * (1 - p) * hypot(0.001 / 0.1, 0.003 / 0.2)
    )


@pytest.mark.integration
def test_published_sensitivity_does_not_promote_the_unknown_replies_to_observed_shoves(
    nodes,
):
    from src.study.covering_blind import profile

    d = json.loads((ROOT / "content/pko/covering-blind-folds.json").read_bytes())
    spot, _, _ = profile(nodes)
    assert (d["open"], d["raise"], d["jam"], d["decision"]) == (OPEN, RAISE, JAM, CALL)
    assert d["pot"] == spot.pot == d["call"] + 45
    assert d["call"] == 24
    assert d["folds"] == [
        "k10088-" + s for s in ("UTG", "UTG+1", "LJ", "HJ", "CO", "BTN")
    ]
    assert d["combos"] == pytest.approx(132.30618696)
    assert d["missingCombos"] == pytest.approx(0.0952)
    assert d["missingHands"]["Q2o"] == pytest.approx(0.0348)
    assert d["missingBB"] == pytest.approx(0.0608)
    assert d["batches"] * d["perBatch"] == 10_240_000
    expected = {
        "Q9o": 0.0865,
        "K5o": 0.0883,
        "K9o": 0.0952,
        "A7o": 0.0952,
        "ATs": 0.0883,
        "AJs": 0.0922,
    }
    assert d["hands"].keys() == expected.keys()
    for h, x in d["hands"].items():
        assert [p["folds"] for p in x["steps"]] == [4, 6]
        step = x["steps"][-1]
        assert step["win"] + step["split"] / 2 == pytest.approx(step["equity"])
        assert x["base"] + step["runout"] + step["composition"] == pytest.approx(
            step["equity"]
        )
        assert (
            step["margin"] > 0
            and step["runoutMargin"] > 0
            and step["compositionMargin"] > 0
        )
        r = x["sensitivity"]
        assert r["missingCombos"] == pytest.approx(expected[h])
        assert 0 < r["shareMargin"] < r["foldedShare"]
        for key, eq in (("base", x["base"]), ("folded", step["equity"])):
            lo, hi = r[key + "Bounds"]
            assert lo < eq < hi
            assert hi - lo == pytest.approx(r[key + "Share"])
