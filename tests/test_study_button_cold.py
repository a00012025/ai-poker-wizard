"""BB 4bet jam over a BTN open and SB three-bet with 152 players left."""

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
        if k.startswith(("t11618-", "br-t11618-BTN-R2"))
    }


def test_reply_ranges_do_not_mix_up_button_fold_and_button_call(nodes):
    from src.study.button_cold import profile

    btn, sb, folds = profile(nodes)
    assert len(folds) == 5
    assert btn[0]["KQo"] == pytest.approx(0.0777)
    assert sb[0]["A9o"] > 0.4 and not sb[1]["A9o"]
    assert 0 < sb[1]["TT"] < 0.6
    for seat in (btn, sb):
        assert seat[1]["AA"] == 1
        assert seat[0]["AA"] == 0


@pytest.mark.parametrize(
    ("node", "change"),
    [
        ("t11618-LJ", {"parent": "t11618-UTG"}),
        ("br-t11618-BTN-R2-R4", {"pot": 7.5}),
        ("br-t11618-BTN-R2-R4", {"hands": {}}),
        ("br-t11618-BTN-R2-R4-R14", {"parent": "br-t11618-BTN-R2"}),
        ("br-t11618-BTN-R2-R4-R14-F", {"line": ["F-F-F-F-F-R2-R4-R14-C", "", ""]}),
    ],
)
def test_missing_hero_or_inconsistent_sequence_is_rejected(nodes, node, change):
    from src.study.button_cold import profile

    with pytest.raises(ValueError):
        profile({**nodes, node: {**nodes[node], **change}})


def test_estimator_normalizes_after_summing_masses_not_per_hidden_deal():
    from src.study.button_cold import summary

    # Two equally likely hidden deals leave very different legal mass.
    # Both-fold lower rates are 1/2 and 0. Their average would be 25%.
    r = summary([(2, 2, 1, 1, 1), (8, 5, 0, 2, 4)])
    assert r["bothLower"] == pytest.approx(0.1)
    assert r["bothUpper"] == pytest.approx(0.3)
    assert r["bothKnown"] == pytest.approx(1 / 7)
    assert r["missing"] == pytest.approx(0.3)
    assert r["buttonFold"] == pytest.approx(0.5)
    assert r["smallAfterButton"] == pytest.approx(0.2)


@pytest.mark.integration
def test_no_conflicting_cards_and_no_assumed_fold_for_unknown_replies(nodes):
    from src.study.bunching import compiled
    from src.study.button_cold import simulate

    def weights(**cases):
        return {h: cases.get(h, 0) for h in nodes["t11618-BTN"]["hands"]}

    btn = [
        weights(**{"AQs": 1, "66": 0.5}),
        weights(**{"66": 0.5}),
        weights(**{"44": 1}),
    ]
    sb = [weights(AQs=1), weights(), weights()]
    folds = [weights(**{h: 1}) for h in ("AA", "22", "33", "55", "77")]
    with compiled("button_cold") as exe:
        data = simulate(
            btn, sb, folds, hero="AQs", seed=77, batches=4, per_batch=40, exe=exe
        )
    # SB's three possible AQs leave BTN two AQs, six 66, six unknown 44.
    # After an earlier pair of aces is removed, only SB can still have AQs.
    for row, total, known, lower, upper in (
        (data["base"], 14, 8, 5, 11),
        (data["folded"], 12, 6, 3, 9),
    ):
        assert row["bothLower"] == pytest.approx(lower / total)
        assert row["bothUpper"] == pytest.approx(upper / total)
        assert row["bothKnown"] == pytest.approx(lower / known)
        assert row["missing"] == pytest.approx(6 / total)
        assert row["smallAfterButton"] == 1


@pytest.mark.integration
def test_published_both_fold_bounds_and_conditional_denominators():
    data = json.loads((ROOT / "content/icm/button-cold-folds.json").read_bytes())
    hands = data["hands"]
    assert set(hands) == {
        "44",
        "55",
        "66",
        "77",
        "88",
        "99",
        "TT",
        "KQo",
        "AJo",
        "KQs",
        "AJs",
    }
    assert data["batches"] * data["perBatch"] >= 1_000_000
    for lines in hands.values():
        assert lines["base"]["bothLower"] > lines["folded"]["bothUpper"]
        for r in lines.values():
            assert r["bothLower"] == pytest.approx(
                r["buttonFold"] * r["smallAfterButton"]
            )
            assert r["bothLower"] == pytest.approx(r["bothKnown"] * (1 - r["missing"]))
            assert 0 < r["bothUpper"] - r["bothLower"] <= r["missing"] < 0.001
        assert 0 < lines["folded"]["margin95"]["bothLower"] < 0.0002
    assert hands["66"]["folded"]["bothLower"] > 0.5
    assert hands["99"]["folded"]["bothUpper"] < hands["TT"]["folded"]["bothLower"] < 0.5
    assert hands["KQo"]["folded"]["bothLower"] > hands["AJo"]["folded"]["bothUpper"]
    assert hands["66"]["base"]["bothLower"] == pytest.approx(0.529517, abs=1e-6)
    assert hands["99"]["base"]["bothLower"] == pytest.approx(0.5101404, abs=1e-6)
