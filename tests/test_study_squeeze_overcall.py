"""Only the BTN call followed by SB action belongs to these showdowns."""

import json
from math import fsum
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
BTN = "c20-BTN"
SB = "d20-BTN-SB-2"
BB = "sq20-BTN-SB-BB"
DECISION = BB + "-jam"
ANSWER = "pair-" + DECISION + "-SB-C"


@pytest.fixture(scope="module")
def upstream():
    return {
        k: n
        for name in ["nodes", "duels", "squeeze"]
        for k, n in json.loads((ROOT / f"{name}.json").read_bytes()).items()
        if k.startswith("c20-") or k in (SB, BB, DECISION, DECISION + "-F")
    }


@pytest.fixture
def partial(upstream):
    # Deliberately incomplete scenario. It never becomes a production input.
    end = upstream[SB] | {
        "line": ["F-F-F-F-F-R2-C-RAI-C", "", ""],
        "parent": DECISION,
        "pot": 43,
        "actions": [{"code": "F", "jam": False}, {"code": "C", "jam": True}],
        "hands": {
            "AA": {"reach": 2.88, "freq": [0, 1]},
            "K9s": {"reach": 3.408, "freq": [0.75, 0.25]},
            "QJo": {"reach": 2.832, "freq": [1, 0]},
        },
    }
    return upstream | {ANSWER: end}


def test_overcall_bounds_remove_both_blinds_blockers_and_keep_missing_separate():
    from src.study.squeeze_overcall import blockers

    # Fix AKs. BB has 3 combinations of AA. A small blind holding KK
    # leaves all 3, while each of the 3 available AQs leaves only 1.
    # The six unresolved QQ also leave all 3. Weighted joint masses are
    # F = 3*3*0.5, C = 3*1, unknown = 6*3*0.25.
    parts = [{"KK": 0.5}, {"AQs": 1}, {"QQ": 0.25}]
    result = blockers("AKs", parts, {"AA": 1})
    assert result["callKnown"] == pytest.approx(0.4)
    assert result["missing"] == pytest.approx(0.375)
    assert result["callLower"] == pytest.approx(0.25)
    assert result["callUpper"] == pytest.approx(0.625)
    complete = blockers("AKs", parts[:2] + [{}], {"AA": 1})
    assert complete["callLower"] == complete["callKnown"] == complete["callUpper"]
    with pytest.raises(ValueError):
        blockers("AKs", [{"KK": 1}, {"AA": 1}, {}], {"AA": 1})


@pytest.mark.integration
def test_prior_folds_weight_joint_blind_mass_before_dividing(upstream):
    from src.study.bunching import compiled
    from src.study.squeeze_overcall import folded_blockers

    def weights(**rates):
        return {h: rates.get(h, 0) for h in upstream[BTN]["hands"]}

    # BTN holds AQs, BB jams only AQs. UTG's three AA leave BB one AQs
    # and SB zero, while the six KK leave BB three and SB two each.
    # For every legal BB hand SB also has six 66 (half call) and six
    # unresolved 44. The other four folders never touch those ranks.
    folds = [
        weights(AA=1, KK=1),
        *(weights(**{p: 1}) for p in ("22", "33", "55", "77")),
    ]
    parts = [
        weights(**{"66": 0.5}),
        weights(AQs=1, **{"66": 0.5}),
        weights(**{"44": 1}),
    ]
    with compiled("button_cold") as exe:
        base, row = folded_blockers(
            "AQs", parts, weights(AQs=1), folds, seed=8241, per_batch=256, exe=exe
        )
    assert base["callKnown"] == pytest.approx(5 / 8)
    # Calls 3*1*3 + 6*3*5, folds (3*1 + 6*3)*3, unknown (3*1 + 6*3)*6.
    # Averaging per-draw conditional rates instead would give 7/12.
    for key, expected in {
        "callKnown": 99 / 162,
        "callLower": 99 / 288,
        "callUpper": 225 / 288,
        "missing": 126 / 288,
    }.items():
        assert 0 < row["margin95"][key] < 0.002
        assert abs(row[key] - expected) < 3 * row["margin95"][key]


def test_public_squeeze_keeps_initial_weights_and_only_conditional_replies(partial):
    from src.solver.strategy import _CLASS_INDICES
    from src.study.squeeze_overcall import ranges

    spot = ranges(partial)
    assert len(spot.folds) == 5
    assert spot.big["KTs"] == pytest.approx(0.18)
    assert spot.big["AA"] == 0
    assert spot.big["A5o"] == 1
    assert spot.small["C"]["K9s"] == pytest.approx(0.85 * 0.25)
    assert spot.small["F"]["K9s"] == pytest.approx(0.85 * 0.75)
    assert spot.small["C"]["AA"] == pytest.approx(0.48)
    assert spot.small["F"]["QJo"] == pytest.approx(0.235)
    assert spot.small["C"]["K8s"] == spot.small["F"]["K8s"] == 0
    assert spot.unknown["K8s"] == 1
    missing = fsum(len(_CLASS_INDICES[h]) * p for h, p in spot.unknown.items())
    assert missing == pytest.approx(62.18 - 2.88 - 3.4 - 2.82)
    assert partial[ANSWER]["hands"]["K9s"]["reach"] == 3.408
    assert spot.differences["K9s"] == [3.4, 3.408]


@pytest.mark.parametrize(
    ("key", "change"),
    [
        ("c20-HJ", {"parent": "c20-UTG"}),
        (BTN, {"stacks": [14] * 8}),
        (SB, {"pot": 4}),
        (BB, {"hands": {}}),
        (DECISION, {"parent": SB}),
        (DECISION, {"hands": {}}),
        (ANSWER, {"pot": 25}),
        (ANSWER, {"line": ["F-F-F-F-F-R2-C-RAI-F", "", ""]}),
        (ANSWER, {"hands": {"K9s": {"reach": 3.42, "freq": [0, 1]}}}),
        (ANSWER, {"hands": {"A5o": {"reach": 0.001, "freq": [1, 0]}}}),
        (ANSWER, {"hands": {"AA": {"reach": 2.88, "freq": [0.9, 0.2]}}}),
    ],
)
def test_inconsistent_actions_or_reach_cannot_be_used_as_the_final_reply(
    partial, key, change
):
    from src.study.squeeze_overcall import ranges

    with pytest.raises(ValueError):
        ranges(partial | {key: partial[key] | change})


def test_the_button_fold_path_cannot_replace_unavailable_overcalls(upstream):
    from src.study.squeeze_overcall import ranges

    with pytest.raises(ValueError, match=ANSWER):
        ranges(upstream)
    with pytest.raises(ValueError):
        ranges(upstream | {ANSWER: upstream[DECISION + "-F"]})


@pytest.mark.integration
def test_hypothetical_calls_keep_folded_sb_cards_and_split_only_the_main_pot(partial):
    from src.study.squeeze_overcall import study

    data = study(partial, samples=25_000, seed=2037)
    assert set(data["blockers"]) == {"K8s", "K9s", "KTs", "A5o"}
    assert data["blockers"]["K9s"]["missing"] > 0.75
    sample = data["foldedBlockers"]["hands"]["K9s"]
    assert sample["missing"] > 0.75
    assert sample["callLower"] < sample["callKnown"] < sample["callUpper"]
    assert sample["callUpper"] - sample["callLower"] == pytest.approx(sample["missing"])
    for action, pot in [("F", 43), ("C", 61)]:
        line = data["lines"][action]
        assert line["mainPot"] == pot
        assert set(line["hands"]) == data["blockers"].keys()
        for modes in line["hands"].values():
            assert set(modes) == {"base", "folded"}
            for row in modes.values():
                assert set(row) == {"win", "split", "loss", "main", "margin95"}
                assert row["win"] + row["split"] + row["loss"] == pytest.approx(1)
                assert 0 < row["margin95"]["main"] < 0.01
                if action == "F":
                    assert row["main"] == pytest.approx(row["win"] + row["split"] / 2)
                else:
                    assert row["win"] + row["split"] / 3 - 1e-8 <= row["main"]
                    assert row["main"] <= row["win"] + row["split"] / 2 + 1e-8
    for mode in ("base", "folded"):
        hu = data["lines"]["F"]["hands"]["K9s"][mode]["main"]
        three = data["lines"]["C"]["hands"]["K9s"][mode]["main"]
        assert hu > 0.35 and three < 0.22


@pytest.mark.integration
def test_published_squeeze_replays_each_observed_overcall_branch(upstream):
    from src.study.squeeze_overcall import study

    published = json.loads(
        (ROOT / "content/preflop/squeeze-overcall.json").read_bytes()
    )
    reply = json.loads((ROOT / "lesson-actions.json").read_bytes())[ANSWER]
    assert len(reply["hands"]) == 27
    assert published["reply"] == ANSWER
    assert published["samples"] >= 4_000_000
    replay = study(upstream | {ANSWER: reply}, samples=40_000, seed=9027)
    expected = {"button": BTN, "small": SB, "big": BB, "decision": DECISION}
    assert {key: published[key] for key in expected} == expected
    for key in ("folds", "reachDifferences", "blockers"):
        assert replay[key] == published[key]
    assert published["reachDifferences"]["QJo"] == [2.82, 2.832]
    assert published["reachDifferences"]["J9s"] == [0.38, 0.376]
    rates = {"K8s": 0.08627, "K9s": 0.08409, "KTs": 0.08759, "A5o": 0.06395}
    assert published["blockers"].keys() == rates.keys()
    folded = published["foldedBlockers"]
    assert folded["batches"] * folded["perBatch"] == published["samples"]
    assert folded["seed"] != replay["foldedBlockers"]["seed"]
    for hand, wanted in rates.items():
        bounds = published["blockers"][hand]
        assert bounds["missing"] == 0
        assert bounds["callLower"] == bounds["callKnown"] == bounds["callUpper"]
        assert bounds["callKnown"] == pytest.approx(wanted, abs=5e-6)
        adjusted = folded["hands"][hand]
        check = replay["foldedBlockers"]["hands"][hand]
        assert adjusted["missing"] == adjusted["margin95"]["missing"] == 0
        assert adjusted["callLower"] == adjusted["callKnown"] == adjusted["callUpper"]
        margin = adjusted["margin95"]["callKnown"]
        assert 0 < margin < 0.00003
        assert adjusted["callKnown"] - margin > bounds["callKnown"]
        assert abs(adjusted["callKnown"] - check["callKnown"]) < 3 * (
            margin + check["margin95"]["callKnown"]
        )
        for action, pot in [("F", 43), ("C", 61)]:
            line = published["lines"][action]
            assert line["mainPot"] == pot
            for mode in ("base", "folded"):
                row = line["hands"][hand][mode]
                check = replay["lines"][action]["hands"][hand][mode]
                assert 0 < row["margin95"]["main"] <= 0.00049
                for key, margin in check["margin95"].items():
                    assert abs(row[key] - check[key]) < 3 * (
                        margin + row["margin95"][key]
                    )
