"""BTN finishing a 2bb open against the 14bb small blind shove."""

import json
from copy import deepcopy
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
FILE = ROOT / "content/icm/button-overcall-equity.json"
BIG = "br-t11618-BTN-R2-R14"


@pytest.fixture(scope="module")
def nodes():
    return {
        key: node
        for name in ["tournament", "lesson-actions"]
        for key, node in json.loads((ROOT / f"{name}.json").read_bytes()).items()
        if key.startswith(("t11618-", "br-t11618-BTN-R2"))
    }


def test_two_way_and_three_way_main_shares_exclude_both_blinds_side_pot():
    from src.study.button_three import summary

    # BTN, BB, SB. A folded BB is ignored even when it would have won.
    ranks = {(1, 2, 0): 3, (2, 0, 1): 1, (1, 1, 0): 2, (0, 0, 0): 3, (0, 1, 2): 1}
    folds = summary(ranks, response="F", main_only=True)
    calls = summary(ranks, response="C", main_only=True)
    assert folds["win"] == 0.6
    assert folds["split"] == 0.3
    assert folds["main"] == 0.75
    assert calls["win"] == 0.1
    assert calls["split"] == 0.5
    assert calls["main"] == 0.3
    assert set(folds) == set(calls) == {"main", "win", "split", "loss", "margin95"}


def test_big_blind_frequencies_remain_separate_from_the_button_policy(nodes):
    from src.study.button_overcall import ranges

    spot = ranges(nodes)
    assert spot.small["QQ"] == pytest.approx(0.994)
    assert spot.big["C"]["99"] == pytest.approx(0.3954)
    assert spot.big["F"]["99"] == pytest.approx(0.6046)
    assert spot.big["C"]["AJo"] == pytest.approx(0.8015)
    assert spot.big["C"]["KQo"] == 0
    assert len(spot.folds) == 5


@pytest.mark.parametrize(
    ("key", "field", "value"),
    [
        (BIG, "parent", "t11618-BTN"),
        (BIG + "-F", "pot", 16),
        (BIG + "-C", "parent", "br-t11618-BTN-R2"),
        (BIG + "-C", "line", ["F-F-F-F-F-R2-R4-R14", "", ""]),
        (BIG + "-F", "hands", {}),
    ],
)
def test_both_button_decisions_must_match_the_exact_history(nodes, key, field, value):
    from src.study.button_overcall import ranges

    with pytest.raises(ValueError):
        ranges(nodes | {key: nodes[key] | {field: value}})


def test_a_zero_frequency_call_is_a_valid_exercise_but_wrong_ako_reach_is_not(nodes):
    from src.study.button_overcall import ranges

    key = BIG + "-C"
    update = deepcopy(nodes[key])
    assert update["hands"]["AKo"]["freq"] == [1, 0]
    assert update["hands"]["AKo"]["reach"] == pytest.approx(4.08)
    update["hands"]["AKo"]["reach"] = 12
    with pytest.raises(ValueError):
        ranges(nodes | {key: update})


@pytest.mark.integration
def test_fixed_button_replay_verifies_dead_money_card_removal_and_main_only(nodes):
    from src.study.button_overcall import study

    data = json.loads(FILE.read_bytes())
    assert data["samples"] >= 1_000_000
    fresh = study(nodes, samples=20_000, seed=1427)
    for action, pot in [("F", 26), ("C", 37)]:
        line = data["lines"][action]
        assert line["mainPot"] == pot
        assert line["decision"] == BIG + "-" + action
        assert set(line["hands"]) == {"AKs", "AKo", "QQ", "JJ"}
        for hand, modes in line["hands"].items():
            for mode in ("base", "folded"):
                row = modes[mode]
                assert row["win"] + row["loss"] + row["split"] == pytest.approx(1)
                if action == "F":
                    assert row["main"] == pytest.approx(row["win"] + row["split"] / 2)
                else:
                    assert (
                        row["win"] + row["split"] / 3
                        <= row["main"]
                        <= row["win"] + row["split"] / 2
                    )
                check = fresh["lines"][action]["hands"][hand][mode]
                assert set(check["margin95"]) == {"main", "win", "split", "loss"}
                for key, margin in check["margin95"].items():
                    assert abs(row[key] - check[key]) < 3 * (
                        margin + row["margin95"][key]
                    )
