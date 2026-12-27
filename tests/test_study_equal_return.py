"""BB faces BTN's 4bet jam. Weight BTN's open before the shove, never twice."""

import json
from copy import deepcopy
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")


@pytest.fixture(scope="module")
def nodes():
    return {
        key: node
        for file in ("knockouts", "lesson-actions")
        for key, node in json.loads((ROOT / f"{file}.json").read_bytes()).items()
        if key.startswith(("t3295-", "k3226-", "response-3295-", "response-3226-"))
    }


def test_opener_mass_and_absent_continuations_do_not_become_pure_jams(nodes):
    from src.study.equal_return import profile

    _, regular, missing = profile(nodes, "t3295")
    assert regular.shoves["KQo"] == pytest.approx(0.5735 * 0.0013)
    assert regular.shoves["66"] == pytest.approx(0.3977 * 0.6207)
    assert regular.shoves["KQs"] == regular.shoves["55"] == 0
    assert missing == pytest.approx(0.0094)
    _, bounty, missing = profile(nodes, "k3226")
    assert bounty.shoves["KQo"] == pytest.approx(0.3211)
    assert bounty.shoves["55"] == pytest.approx(0.5544)
    assert bounty.shoves["KK"] == 0
    assert missing == 0


@pytest.mark.parametrize("stem", ["k3226", "t3295"])
def test_big_blind_replay_observes_the_small_blind_after_the_raise(nodes, stem):
    from src.study.equal_return import profile

    folders, spot, _ = profile(nodes, stem)
    assert folders == [stem + "-" + p for p in ("UTG", "UTG+1", "LJ", "HJ", "CO")] + [
        f"response-{stem[1:]}-small"
    ]
    for source, rates in zip(folders, spot.folds, strict=True):
        assert len(rates) == 169
        assert rates["A6o"] == nodes[source]["hands"]["A6o"]["freq"][0]
    assert spot.pot - nodes[spot.decision]["pot"] == 14
    assert nodes[spot.decision]["hands"]["A6o"]["reach"] == (
        6.5568 if stem == "k3226" else 11.9604
    )


@pytest.mark.parametrize(
    "id,changes",
    [
        ("k3226-CO", {"stage": "FT"}),
        ("k3226-BTN", {"mode": "ICM"}),
        ("k3226-LJ", {"gametype": "MTTGeneral_ICMPKO8m200PTBUBBLE"}),
        ("response-3226-small", {"line": ["F-F-F-F-F-F", "", ""]}),
        ("response-3226-small", {"hands": {}}),
        ("k3226-BB-BTN", {"parent": "k3226-CO"}),
        ("k3226-BTN-BB3", {"pot": 13.5}),
        ("response-3226-king", {"bounties": [None] * 8}),
        ("response-3226-king", {"parent": "k3226-BTN"}),
    ],
)
def test_wrong_table_or_intervening_fold_fails_closed(nodes, id, changes):
    from src.study.equal_return import profile

    with pytest.raises(ValueError):
        profile(nodes | {id: nodes[id] | changes}, "k3226")


@pytest.mark.parametrize(
    "id,hand", [("k3226-BTN-BB3", "KQo"), ("response-3226-king", "55")]
)
def test_both_players_must_arrive_with_their_earlier_holdings(nodes, id, hand):
    from src.study.equal_return import profile

    altered = deepcopy(nodes[id])
    del altered["hands"][hand]
    with pytest.raises(ValueError):
        profile(nodes | {id: altered}, "k3226")


@pytest.mark.integration
def test_six_folds_leave_the_correct_pot_and_separate_bounty_win_from_split(nodes):
    from src.study.equal_return import profile

    rows = json.loads((ROOT / "content/pko/equal-return-folds.json").read_bytes())
    for stem, expected in (("k3226", 122.97), ("t3295", 142.53)):
        source = rows[stem]
        folders, spot, missing = profile(nodes, stem)
        assert source["jam"] == spot.jam
        assert source["folds"] == folders
        assert source["combos"] == pytest.approx(expected, abs=0.005)
        assert source["missingCombos"] == pytest.approx(missing)
        assert source["call"] == 14 and source["pot"] == 41.5
        assert source["boards"] == 1_712_304
        assert source["batches"] * source["perBatch"] == 10_240_000
        for hero, result in source["hands"].items():
            assert nodes[spot.decision]["hands"][hero]["reach"] > 0
            assert [step["folds"] for step in result["steps"]] == [4, 6]
            for step in result["steps"]:
                assert step["win"] + step["loss"] + step["split"] == pytest.approx(1)
                assert step["win"] + step["split"] / 2 == pytest.approx(step["equity"])
                assert result["base"] + step["composition"] + step[
                    "runout"
                ] == pytest.approx(step["equity"])
