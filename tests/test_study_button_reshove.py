"""Conditional BB/SB replies with the unobserved tails kept explicit."""

import json
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")


@pytest.fixture(scope="module")
def nodes():
    return {
        key: row
        for source in ["field-tables", "final-actions", "tournament", "lesson-actions"]
        for key, row in json.loads((ROOT / f"{source}.json").read_bytes()).items()
        if key.startswith(
            (
                "f7965-",
                "ft-7965-",
                "return-7965-",
                "t11618-",
                "bub-11618-",
                "br-t11618-",
            )
        )
    }


def test_unknown_decisions_are_bounded_instead_of_becoming_folds():
    from src.study.button_reshove import combine

    # Equal legal fold and call weights, but conditioning on the preceding
    # actions makes the folds twice as likely. A tiny group lacks replies.
    data = combine(
        [
            (5, 0.4, 0.005, 0.6, 0.01),
            (5, 0.2, 0.002, 0.3, 0.02),
            (1, 0.1, 0.001, 0.5, 0.03),
        ]
    )
    assert data["foldKnown"] == pytest.approx(2 / 3)
    assert data["missing"] == pytest.approx(0.1 / 3.1)
    assert data["foldLower"] == pytest.approx(2 / 3.1)
    assert data["foldUpper"] == pytest.approx(2.1 / 3.1)
    assert data["equityVsFolds"] == 0.6
    assert data["equityVsCalls"] == 0.3
    assert data["equityVsCallsBounds"] == pytest.approx([0.3 / 1.1, 0.4 / 1.1])
    assert data["equityVsFoldsBounds"] == pytest.approx([1.2 / 2.1, 1.3 / 2.1])
    assert data["margin95"]["foldKnown"] == pytest.approx(
        ((0.025 / 9) ** 2 + (0.02 / 9) ** 2) ** 0.5
    )
    assert data["margin95"]["equityVsFolds"] == 0.01


@pytest.mark.parametrize(
    ("seat", "other", "missing"),
    [
        ("sb", "br-t11618-BTN-R2-R4", 0.0282),
        ("bb", "br-t11618-BTN-R2", 0.1768),
        ("bbChip", "ft-7965-BTN-SB-R2", 0.0674),
    ],
)
def test_fold_conditioning_replays_the_correct_blind_and_rare_actions(
    nodes, seat, other, missing
):
    from src.solver.strategy import _CLASS_INDICES
    from src.study.button_reshove import profile

    spot = profile(nodes, seat)
    assert spot.folds[-1] == other
    assert [nodes[k]["actor"] for k in spot.folds[:5]] == [
        "UTG",
        "UTG+1",
        "LJ",
        "HJ",
        "CO",
    ]
    unknown = spot.ranges[-1]
    assert sum(len(_CLASS_INDICES[h]) * w for h, w in unknown.items()) == pytest.approx(
        missing
    )
    end = nodes[spot.reply]
    for hand, row in end["hands"].items():
        assert spot.ranges[0][hand] + spot.ranges[1][hand] == pytest.approx(
            row["reach"] / len(_CLASS_INDICES[hand])
        )
        assert unknown[hand] == 0


def test_wrong_action_mass_must_not_be_renormalized(nodes):
    from src.study.button_reshove import profile

    key = "br-t11618-BTN-R2-R4-F-R12"
    old = nodes[key]
    hands = {**old["hands"], "AA": {**old["hands"]["AA"], "reach": 5}}
    with pytest.raises(ValueError):
        profile({**nodes, key: {**old, "hands": hands}}, "sb")


@pytest.mark.integration
def test_fold_mass_includes_all_six_folders_once(nodes):
    from src.study.bunching import simulate

    pool = nodes["f7965-UTG"]["hands"]
    r = simulate(
        {h: float(h == "QQ") for h in pool},
        [dict.fromkeys(pool, p) for p in [0.75] * 5 + [0.5]],
        hero="A8s",
        seed=3,
        batches=8,
        per_batch=100,
        track_mass=True,
        track_splits=True,
    )
    assert r["reach"]["rate"] == pytest.approx(0.75**5 * 0.5)
    assert r["reach"]["margin"] == pytest.approx(0, abs=1e-12)


@pytest.mark.integration
def test_published_reshoves_match_the_blind_that_folded_and_bound_every_missing_reply(
    nodes,
):
    from src.study.button_reshove import profile

    data = json.loads((ROOT / "content/icm/button-reshove-folds.json").read_bytes())
    assert data["batches"] * data["perBatch"] >= 1_000_000
    for seat in ("bb", "sb", "bbChip"):
        case = profile(nodes, seat)
        record = data[seat]
        assert record["raise"] == case.raise_id
        assert record["reply"] == case.reply
        assert record["folds"] == case.folds
        for row in record["hands"].values():
            win, split, loss = (row[k + "VsCalls"] for k in ("win", "split", "loss"))
            assert win + split + loss == pytest.approx(1)
            assert win + split / 2 == pytest.approx(row["equityVsCalls"])
            for field in ("winVsCalls", "splitVsCalls", "lossVsCalls"):
                assert 0 < row["margin95"][field] < 0.0002
            assert row["foldUpper"] - row["foldLower"] == pytest.approx(row["missing"])
            assert 0 < row["missing"] < 0.01
            assert row["foldLower"] <= row["foldKnown"] <= row["foldUpper"]
            for key in ("equityVsFolds", "equityVsCalls"):
                lo, hi = row[key + "Bounds"]
                assert lo < row[key] < hi
                assert 0 < row["margin95"][key] < 0.0001
    # With BB already out, even the most generous assignment of every
    # unreported decision to A9o cannot reach K5s's lower fold bound.
    sb, bb = [data[seat]["hands"] for seat in ("sb", "bb")]
    assert sb["A9o"]["foldUpper"] < sb["K5s"]["foldLower"]
    assert bb["K5s"]["foldUpper"] < bb["A9o"]["foldLower"]
    assert sb["K5s"]["equityVsFoldsBounds"][1] < 0.4
    assert bb["K5s"]["equityVsFoldsBounds"][0] > 0.6
