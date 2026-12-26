"""SB calls after a BB cold four-bet. All cards, prices and inputs are local."""

import json
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
FILE = ROOT / "content/icm/blind-cold-equity.json"


@pytest.fixture(scope="module")
def nodes():
    return {
        key: node
        for name in ["tournament", "lesson-actions"]
        for key, node in json.loads((ROOT / f"{name}.json").read_bytes()).items()
        if key.startswith(("t11618-", "br-t11618-BTN-R2"))
    }


def test_button_fold_still_removes_its_cards_but_has_no_showdown_rights():
    from src.study.button_three import summary

    # In order SB, BTN, BB. The middle player outranks both others on
    # three boards. It still cannot win or split the 31bb heads-up pot.
    ranks = {(1, 2, 0): 2, (0, 2, 0): 1, (0, 1, 2): 1}
    out = summary(ranks, response="F")
    assert out["win"] == 0.5
    assert out["split"] == 0.25
    assert out["loss"] == 0.25
    assert out["main"] == 0.625
    assert "side" not in out and "btnWin" not in out


def test_button_must_win_outright_to_condition_side_pot_frequencies():
    from src.study.button_three import summary

    ranks = {
        (1, 2, 0): 2,
        (0, 2, 0): 1,
        (0, 2, 1): 1,
        (1, 1, 0): 1,
        (0, 0, 0): 3,
        (2, 0, 1): 1,
        (0, 1, 1): 1,
    }
    out = summary(ranks, response="C")
    assert out["main"] == 0.25
    assert out["side"] == 0.6
    assert out["sideOnly"] == 0.2
    assert out["sideSplitOnly"] == 0.1
    assert out["zero"] == 0.2
    assert out["btnMain"] == 0.6
    assert out["btnSplit"] == 0.5
    assert out["btnWin"] == 0.4
    assert out["beatGivenBtn"] == 0.5
    assert out["splitGivenBtn"] == 0.25
    assert out["margin95"]["splitGivenBtn"] == pytest.approx(
        1.96 * (0.25 * 0.75 / 4) ** 0.5
    )


def test_root_reach_is_counted_once_and_missing_responses_are_never_folds(nodes):
    from src.study.blind_cold import ranges

    spot = ranges(nodes)
    assert spot.button["C"]["AKo"] == pytest.approx(0.34 * 0.9942)
    assert spot.button["F"]["AKo"] == pytest.approx(0.34 * 0.0058)
    assert spot.button["F"]["A9o"] == pytest.approx(0.0586)
    assert spot.button["C"]["QQ"] == 1
    assert spot.missing == pytest.approx(
        {"K4s": 0.0008, "Q7s": 0.0084, "99": 0.0036, "55": 0.0102}
    )
    for hand in spot.missing:
        assert spot.button["F"][hand] == spot.button["C"][hand] == 0
    assert spot.big["99"] == pytest.approx(0.0269)
    assert spot.big["66"] == pytest.approx(0.9991)
    assert [r["AA"] for r in spot.folds] == [0] * 5


@pytest.mark.parametrize(
    ("suffix", "patch"),
    [
        ("", {"parent": "t11618-HJ"}),
        ("-R4", {"pot": 9}),
        ("-R4-R14", {"line": ["F-F-F-F-F-R2-R14-C", "", ""]}),
        ("-R4-R14-F", {"pot": 31}),
        ("-R4-R14-C", {"hands": {}}),
    ],
)
def test_do_not_mix_sb_decisions_or_borrow_a_different_response(nodes, suffix, patch):
    from src.study.blind_cold import ranges

    key = "br-t11618-BTN-R2" + suffix
    with pytest.raises(ValueError):
        ranges(nodes | {key: nodes[key] | patch})


@pytest.mark.parametrize("replacement", [None, {"reach": 12}, {"freq": [0.1, 0.2]}])
def test_a_newly_missing_or_malformed_button_response_is_not_imputed(
    nodes, replacement
):
    from src.study.blind_cold import ranges

    key = "br-t11618-BTN-R2-R4-R14"
    hands = dict(nodes[key]["hands"])
    if replacement is None:
        del hands["AKo"]
    else:
        hands["AKo"] = hands["AKo"] | replacement
    with pytest.raises(ValueError):
        ranges(nodes | {key: nodes[key] | {"hands": hands}})


@pytest.mark.integration
def test_replay_and_published_pots_agree_for_each_button_action(nodes):
    from src.study.blind_cold import study

    data = json.loads(FILE.read_bytes())
    assert data["samples"] >= 1_000_000
    fresh = study(nodes, samples=20_000, seed=871)
    assert set(data["lines"]) == {"F", "C"}
    for action, line in data["lines"].items():
        assert (line["mainPot"], line["sidePot"]) == (
            (31, 0) if action == "F" else (37, 4)
        )
        assert set(line["hands"]) == {"TT", "AKs", "KK", "AJs"}
        for hand, modes in line["hands"].items():
            for mode in ("base", "folded"):
                row = modes[mode]
                assert row["win"] + row["loss"] + row["split"] == pytest.approx(1)
                if action == "F":
                    assert row["main"] == pytest.approx(row["win"] + row["split"] / 2)
                else:
                    assert row["loss"] == pytest.approx(
                        row["zero"] + row["sideOnly"] + row["sideSplitOnly"]
                    )
                    for prefix, ratio in [
                        ("sideOnly", "beatGivenBtn"),
                        ("sideSplitOnly", "splitGivenBtn"),
                    ]:
                        assert row[prefix] == pytest.approx(
                            row["btnWin"] * row[ratio], abs=2e-8
                        )
                    assert row["btnMain"] + row["main"] <= 1
                check = fresh["lines"][action]["hands"][hand][mode]
                for key, margin in check["margin95"].items():
                    assert abs(row[key] - check[key]) < 3 * (
                        margin + row["margin95"][key]
                    )
