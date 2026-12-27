"""Keep the 10bb SB out of the 15bb BB's side pot, even at a split."""

import json
from math import sqrt
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
FILE = ROOT / "content/icm/blind-overcall-equity.json"
TABLES = {9572: 250, 9524: 180, 11588: 160, 11601: 152}
HANDS = {"88", "99", "TT", "JJ", "77", "AKo", "AQs", "AKs", "AQo", "AJs", "KQs"}
METRICS = {"win", "split", "loss", "sideOnly", "sideSplitOnly", "zero", "main", "side"}


@pytest.fixture(scope="module")
def nodes():
    prefixes = tuple(
        f"{stem}{t}-" for t in TABLES for stem in ("t", "fu-", "response-")
    )
    return {
        k: node
        for f in ("tournament", "further-actions", "lesson-actions")
        for k, node in json.loads((ROOT / f"{f}.json").read_bytes()).items()
        if k.startswith(prefixes)
    }


@pytest.mark.parametrize("table,players", [(9524, 180), (11588, 160)])
def test_four_decimal_icm_masses_only_at_the_exact_bubble_stage(nodes, table, players):
    from src.study.bubble_showdown import SHORT_BLIND_STACKS
    from src.study.bunching import BUBBLE_GAME, _check, _strategy

    game = f"MTTGeneral_ICM8m1000PTBUBBLE{players}PT"
    node = nodes[f"t{table}-BTN"]
    args = ("BTN", "F-F-F-F-F", 2.5)
    _check(node, *args, game, SHORT_BLIND_STACKS)
    _strategy(node, "R15", include_reach=True)
    with pytest.raises(ValueError):
        _check(node, *args, BUBBLE_GAME, SHORT_BLIND_STACKS)
    with pytest.raises(ValueError):
        _check({**node, "unit": "bb"}, *args, game, SHORT_BLIND_STACKS)


def test_five_folds_and_live_hands_use_their_actual_first_action(nodes):
    from src.study.blind_overcall import ranges

    first = ranges(nodes, 9572)
    assert [f["A5o"] for f in first.folds] == [1, 1, 0.8344, 0.4358, 0]
    middle = ranges(nodes, 9524)
    # 46.57% of 88 is raised only to 14.9bb. AQo has 11.9988 initial combos.
    assert middle.button["88"] == pytest.approx(0.5342)
    assert middle.button["AQo"] == pytest.approx(0.4962)
    assert middle.small["55"] == pytest.approx(0.9901)
    last = ranges(nodes, 11601)
    assert [f["76s"] for f in last.folds] == [0.9517, 0.7028, 0.9899, 1, 0]
    assert last.button["AQo"] == 0
    assert last.small["88"] == pytest.approx(0.9322)


@pytest.mark.parametrize(
    "key,change",
    [
        ("t9524-HJ", {"stage": "BUBBLE160PT"}),
        ("t9524-LJ", {"parent": "t9572-UTG+1"}),
        ("t9524-BTN", {"hands": {}}),
        ("fu-9524-BTN-R15-SB", {"line": ["F-F-F-F-F-R14.9", "", ""]}),
        ("fu-9524-BTN-R15-SB", {"pot": 17.4}),
        ("fu-9524-BTN-R15-SB", {"hands": {}}),
        ("response-9524-R15-over", {"parent": "t9524-BTN"}),
        ("response-9524-R15-over", {"pot": 27.5}),
        ("response-9524-R15-over", {"hands": {}}),
    ],
)
def test_refuse_disconnected_or_incomplete_overcalls(nodes, key, change):
    from src.study.blind_overcall import ranges

    with pytest.raises(ValueError):
        ranges({**nodes, key: {**nodes[key], **change}}, 9524)


def test_global_result_cannot_count_an_sb_win_as_a_zero_if_bb_splits_the_side():
    from src.study.blind_overcall import shares
    from src.study.button_three import summary

    # Each rank is the number of weaker players. Physical order here is BB, SB, BTN.
    counts = {
        (0, 2, 0): 1,  # SB > BB = BTN: 5bb to BB
        (0, 2, 1): 2,  # SB > BTN > BB: 0
        (0, 0, 2): 3,  # BTN wins both pots while both blinds tie for last: 0
        (1, 2, 0): 4,  # SB > BB > BTN: 10bb to BB
        (1, 0, 1): 5,  # BB and BTN split both
        (2, 0, 1): 6,  # BB wins both
    }
    row = shares(summary(counts))
    assert set(row) == METRICS | {"margin95"}
    assert set(row["margin95"]) == METRICS
    assert row["main"] == pytest.approx(8.5 / 21)
    assert row["side"] == pytest.approx(13 / 21)
    assert row["sideOnly"] == pytest.approx(4 / 21)
    assert row["sideSplitOnly"] == pytest.approx(1 / 21)
    assert row["zero"] == pytest.approx(5 / 21)


@pytest.mark.integration
def test_only_btn_competes_for_the_side_and_bb_calls_are_not_a_filter(nodes):
    from src.study.blind_overcall import study

    # Leave only 22 at BTN and AA at SB. BB holding 88 folds in the original
    # 152-player solve. A hypothetical call must beat BTN far more often than SB.
    sample = nodes.copy()
    for key, only in [("t11601-BTN", "22"), ("fu-11601-BTN-R15-SB", "AA")]:
        n = nodes[key]
        hands = {}
        for h, row in n["hands"].items():
            freq = [0] * len(n["actions"])
            freq[-1 if h == only else 0] = 1
            hands[h] = {
                **row,
                "reach": 6 if len(h) == 2 else 4 if h[2] == "s" else 12,
                "freq": freq,
            }
        sample[key] = {**n, "hands": hands}
    result = study(sample, samples=4000, seed=73)
    for row in result["lines"]["11601"]["hands"]["88"].values():
        assert row["main"] < 0.25
        assert row["side"] > 0.75
        assert row["sideOnly"] > 0.5


@pytest.mark.integration
def test_all_published_fixed_hands_replay_with_a_different_seed(nodes):
    from src.study.blind_overcall import study

    replay = study(nodes, samples=25_000, seed=6027)
    published = json.loads(FILE.read_bytes())
    assert (published["samples"], published["seed"]) == (4_000_000, 95721500)
    assert (published["mainPot"], published["sidePot"]) == (31, 10)
    assert set(published["lines"]) == {str(t) for t in TABLES}
    for t, remaining in TABLES.items():
        line = published["lines"][str(t)]
        assert line["remaining"] == remaining
        assert line["folds"] == [
            f"t{t}-{s}" for s in ["UTG", "UTG+1", "LJ", "HJ", "CO"]
        ]
        assert line["button"] == f"t{t}-BTN"
        assert line["sb"] == f"fu-{t}-BTN-R15-SB"
        assert line["bb"] == f"response-{t}-R15-over"
        assert set(line["hands"]) == HANDS
        for hand, modes in line["hands"].items():
            assert set(modes) == {"base", "folded"}
            for mode, row in modes.items():
                margin = row["margin95"]
                assert set(margin) == METRICS
                assert row["win"] + row["loss"] + row["split"] == pytest.approx(1)
                assert row["zero"] + row["sideOnly"] + row[
                    "sideSplitOnly"
                ] == pytest.approx(row["loss"])
                assert row["win"] <= row["main"] <= row["win"] + row["split"] / 2 + 1e-8
                assert row["main"] <= row["side"] <= 1 - row["zero"]
                other = replay["lines"][str(t)]["hands"][hand][mode]
                for metric in METRICS:
                    assert 0 <= margin[metric] <= 0.00049
                    if metric not in {"main", "side"}:
                        p = row[metric]
                        half = 1.96 * sqrt(p * (1 - p) / published["samples"])
                        assert margin[metric] == pytest.approx(half, abs=1e-8)
                    if metric in {"main", "side", "zero"}:
                        assert (
                            abs(row[metric] - other[metric])
                            < 3 * other["margin95"][metric]
                        )
