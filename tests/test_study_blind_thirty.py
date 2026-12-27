"""The 3bb and 3.5bb SB opening menus both offer a 30bb shove after six folds."""

import json
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
GENERAL = "bc30-RAI"
SINGLE = "ap-7979-SB-BB-RAI"


@pytest.fixture(scope="module")
def nodes():
    return {
        key: node
        for source in ("nodes", "blinds", "cold-actions", "approach-actions")
        for key, node in json.loads((ROOT / f"{source}.json").read_bytes()).items()
        if key.startswith(("c30-", "f7979-")) or key in (GENERAL, SINGLE)
    }


@pytest.mark.parametrize(
    "jam,decision,folds,threes,nine",
    [
        ("c30-SB", GENERAL, [0.87, 0.75, 0.096, 0, 0, 0], 0.16, 0.05906 * 11.988 / 12),
        ("f7979-SB", SINGLE, [1, 0.8198, 0.4204, 0, 0, 0], 0.7619, 0.9421),
    ],
)
def test_six_fold_ranges_and_shove_weights_come_from_the_same_game(
    nodes, jam, decision, folds, threes, nine
):
    from src.study.blind_thirty import profile

    spot = profile(nodes, jam)
    assert (spot.jam, spot.decision, spot.pot) == (jam, decision, 61)
    assert [row["JTo"] for row in spot.folds] == pytest.approx(folds, abs=0.0001)
    assert all(len(row) == 169 for row in [*spot.folds, spot.shoves])
    assert spot.shoves["A9o"] == pytest.approx(nine)
    assert spot.shoves["33"] == pytest.approx(threes)
    if decision == GENERAL:
        assert {h for h, p in spot.shoves.items() if p} == {"33", "A2o", "A9o", "K5o"}


@pytest.mark.parametrize(
    "key,changes",
    [
        ("c30-LJ", {"gametype": "MTTGeneral_8m"}),
        ("f7979-CO", {"mode": "ICM"}),
        ("c30-BTN", {"parent": "c30-HJ"}),
        ("c30-SB", {"line": ["F-F-F-F-F", "", ""]}),
        ("f7979-SB", {"actor": "BB"}),
        ("c30-HJ", {"stacks": [30] * 7 + [29]}),
        (GENERAL, {"pot": 31.5}),
        (SINGLE, {"parent": "c30-SB"}),
    ],
)
def test_do_not_substitute_a_different_tree_or_pot(nodes, key, changes):
    from src.study.blind_thirty import profile

    jam = "c30-SB" if key == GENERAL or key.startswith("c30-") else "f7979-SB"
    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | changes}, jam)


@pytest.mark.parametrize(
    "key,action,change",
    [
        ("c30-CO", "R2.1", {"code": "R2"}),
        ("c30-SB", "R3.5", {"code": "R3"}),
        ("f7979-SB", "R3", {"jam": True}),
        ("c30-SB", "RAI", {"freq": 0}),
        (SINGLE, "C", {"jam": False}),
    ],
)
def test_the_alternative_raise_and_all_in_cost_are_verified(nodes, key, action, change):
    from src.study.blind_thirty import profile

    actions = [a | change if a["code"] == action else a for a in nodes[key]["actions"]]
    jam = "c30-SB" if key.startswith("c30-") else "f7979-SB"
    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | {"actions": actions}}, jam)


@pytest.mark.parametrize("key,hand", [("c30-UTG", "K5o"), ("c30-SB", "K5o"), (GENERAL, "T8s")])
def test_small_positive_actions_and_the_bb_response_cannot_be_omitted(nodes, key, hand):
    from src.study.blind_thirty import profile

    hands = dict(nodes[key]["hands"])
    del hands[hand]
    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | {"hands": hands}}, "c30-SB")


@pytest.mark.integration
def test_the_published_replay_separates_board_and_composition_effects():
    data = json.loads((ROOT / "content/preflop/blind-thirty-folds.json").read_bytes())
    assert set(data) == {GENERAL, SINGLE}
    for decision, result in data.items():
        assert (result["decision"], result["boards"], result["call"], result["pot"]) == (
            decision, 1_712_304, 29, 61
        )
        assert len(result["folds"]) == 6
        assert result["batches"] * result["perBatch"] >= 10_000_000
        for hand in ("T8s", "T9s", "22", "33", "44", "JTo", "KJo"):
            replay = result["hands"][hand]
            assert [s["folds"] for s in replay["steps"]] == [4, 6]
            for step in replay["steps"]:
                assert step["equity"] == pytest.approx(
                    replay["base"] + step["composition"] + step["runout"]
                )
                for key in ("margin", "compositionMargin", "runoutMargin"):
                    assert 0 < step[key] < 0.001
            pair = replay["groups"]["pairs"]
            assert 0 < pair["baseShare"] < 1 and 0 < pair["share"] < 1
        gap = result["hands"]["T8s"]["steps"][-1]
        connected = result["hands"]["T9s"]["steps"][-1]
        assert gap["equity"] - gap["margin"] > connected["equity"] + connected["margin"]
        assert connected["equity"] + connected["margin"] < 29 / 61


@pytest.mark.parametrize("step,key", [(0, "composition"), (1, "runout")])
def test_replay_cannot_trade_a_board_effect_for_a_different_opponent_mix(step, key):
    from copy import deepcopy

    from src.study.bunching import verify_sample

    data = json.loads((ROOT / "content/preflop/blind-thirty-folds.json").read_bytes())
    source = data[GENERAL]["hands"]["T9s"]
    replay = deepcopy(source)
    row = replay["steps"][step]
    # Equal and opposite errors leave final equity unchanged. Make the other
    # interval wide enough that only the named component is distinguishable.
    row["composition"] += 0.005
    row["runout"] -= 0.005
    other = "runout" if key == "composition" else "composition"
    row[other + "Margin"] = 0.01
    with pytest.raises(ValueError, match=key):
        verify_sample(source, replay)
