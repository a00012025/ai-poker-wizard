"""Fixed-deck and published-node checks for BB vs BTN and SB."""

import json
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
FILE = ROOT / "content/icm/button-three-equity.json"


@pytest.fixture(scope="module")
def nodes():
    return {
        key: node
        for file in ("lesson-actions", "tournament")
        for key, node in json.loads((ROOT / f"{file}.json").read_bytes()).items()
        if key.startswith(("t11618-", "br-t11618-BTN-R1"))
    }


def test_respective_shove_and_flat_weights_are_not_conditioned_a_second_time(nodes):
    from src.study.button_three import cases

    scenarios = cases(nodes)
    assert set(scenarios) == {"R12-R14", "R12-C", "R11.9-R14", "R11.9-C"}
    for key, spot in scenarios.items():
        opened, small = key.split("-")
        assert spot.button["88"] == pytest.approx(0.73 if opened == "R12" else 0.2405)
        assert spot.button["AQs"] == 0
        flat = 0.312 if opened == "R12" else 0.0943
        assert spot.small["AQs"] == pytest.approx(flat if small == "C" else 1 - flat)
        assert spot.decision == "br-t11618-BTN-" + key.replace(".", "p")
        assert len(spot.folds) == 5
        assert [p["AQs"] for p in spot.folds] == [0] * 5


@pytest.mark.parametrize(
    ("key", "change"),
    [
        ("t11618-HJ", {"parent": "t11618-UTG+1"}),
        ("br-t11618-BTN-R12", {"parent": "ai20-BTN"}),
        ("br-t11618-BTN-R11p9-C", {"pot": 26}),
        ("br-t11618-BTN-R12-R14", {"line": ["F-F-F-F-F-R12-C", "", ""]}),
        ("br-t11618-BTN-R11.9", {"hands": {}}),
    ],
)
def test_do_not_borrow_a_different_line_or_fill_in_missing_ranges(nodes, key, change):
    from src.study.button_three import cases

    with pytest.raises(ValueError):
        cases({**nodes, key: {**nodes[key], **change}})


def test_all_tie_patterns_use_the_right_pot_and_conditional_denominator():
    from src.study.button_three import summary

    # Ranks are the number of weaker hands, ordered BB, BTN, SB.
    batch = {
        (2, 1, 0): 1,
        (1, 1, 0): 1,
        (1, 0, 1): 1,
        (0, 0, 0): 3,
        (1, 2, 0): 2,
        (0, 2, 1): 1,
        (0, 2, 0): 1,
        (0, 1, 1): 1,
        (0, 1, 2): 1,
    }
    result = summary(batch)
    assert result["win"] == pytest.approx(1 / 12)
    assert result["split"] == pytest.approx(5 / 12)
    assert result["loss"] == pytest.approx(6 / 12)
    assert result["main"] == pytest.approx(3 / 12)
    assert result["side"] == pytest.approx(6.5 / 12)
    assert result["sideOnly"] == pytest.approx(2 / 12)
    assert result["sideSplitOnly"] == pytest.approx(1 / 12)
    assert result["zero"] == pytest.approx(3 / 12)
    assert result["btnWin"] == pytest.approx(4 / 12)
    assert result["beatGivenBtn"] == 0.5
    assert result["margin95"]["beatGivenBtn"] == pytest.approx(1.96 * 0.5 / 2)
    with pytest.raises(ValueError):
        summary({(0, 0, 0): 3})


@pytest.mark.integration
def test_live_and_folded_cards_are_removed_jointly(nodes):
    from src.study.bunching import compiled
    from src.study.button_three import simulate

    # BB AQs vs two AQs is symmetric among all three seats. If a prior
    # folder has AA all three suited aces can no longer coexist. Replacing
    # one with 44 leaves enough aces for exactly the feasible opponent.
    slots = nodes["t11618-BTN"]["hands"]

    def only(*keys):
        return {k: float(k in keys) for k in slots}

    folds = [only("AA")] + [dict.fromkeys(slots, 1.0)] * 4
    with compiled("button_three") as exe:
        args = {
            "hero": "AQs",
            "small": only("AQs"),
            "folds": folds,
            "samples": 40_000,
            "seed": 77,
            "exe": exe,
        }
        mixed = simulate(button=only("AQs", "44"), **args)
        fixed = simulate(button=only("44"), **args)
        assert mixed["base"]["btnWin"] != fixed["base"]["btnWin"]
        assert abs(mixed["folded"]["main"] - fixed["folded"]["main"]) < 0.01
        equal = simulate(**{**args, "button": only("AQs"), "folds": [folds[1]] * 5})
        for row in equal.values():
            assert row["main"] == pytest.approx(1 / 3, abs=0.01)
            assert row["side"] == pytest.approx(0.5, abs=0.01)
        with pytest.raises(ValueError):
            simulate(button=only("AQs"), **args)


@pytest.mark.integration
def test_joint_weights_include_the_blockers_from_both_opponents(nodes):
    from src.study.bunching import compiled
    from src.study.button_three import simulate

    # BB AQs leaves three AA, six KK and six 22. SB only plays 22 a
    # tenth of the time. The three legal class pairs therefore weigh
    # 3*0.6 : 6*3 : 6*0.6 = 1:10:2. Redrawing only SB after an overlap
    # would put BTN on AA one third of the time instead of one thirteenth.
    uniform = dict.fromkeys(nodes["t11618-BTN"]["hands"], 1.0)
    absent = dict.fromkeys(uniform, 0.0)
    with compiled("button_three") as exe:

        def versus(btn, sb, seed):
            return simulate(
                absent | btn,
                absent | sb,
                [uniform] * 5,
                hero="AQs",
                samples=30_000,
                seed=seed,
                exe=exe,
            )["base"]["side"]

        fixed = [
            versus({b: 1}, {s: 1}, i * 2)
            for i, (b, s) in enumerate([("AA", "22"), ("KK", "AA"), ("KK", "22")])
        ]
        combined = versus({"AA": 1, "KK": 1}, {"AA": 1, "22": 0.1}, 8)
        assert combined == pytest.approx(
            (fixed[0] + 10 * fixed[1] + 2 * fixed[2]) / 13, abs=0.015
        )


@pytest.mark.integration
def test_replay_and_published_probabilities_are_legal_for_each_line(nodes):
    from src.study.button_three import study

    data = json.loads(FILE.read_bytes())
    assert data["samples"] >= 1_000_000
    replay = study(nodes, samples=12_000, seed=93)
    assert set(data["lines"]) == set(replay["lines"])
    for key, spot in data["lines"].items():
        assert spot["mainPot"] == 37
        assert spot["sidePot"] == (4 if key.endswith("R14") else 0)
        assert set(spot["hands"]) == {"AQs", "AKo", "JJ", "TT"}
        for hero, result in spot["hands"].items():
            for mode in ["base", "folded"]:
                row = result[mode]
                assert row["win"] + row["split"] + row["loss"] == pytest.approx(1)
                assert row["win"] <= row["main"] <= row["win"] + row["split"] / 2 + 1e-7
                assert row["sideOnly"] == pytest.approx(
                    row["btnWin"] * row["beatGivenBtn"], abs=2e-7
                )
                assert row["loss"] == pytest.approx(
                    row["sideOnly"] + row["sideSplitOnly"] + row["zero"]
                )
                assert row["main"] <= row["side"]
                assert 0 < row["margin95"]["main"] < 0.001
                check = replay["lines"][key]["hands"][hero][mode]
                for field, margin in check["margin95"].items():
                    assert abs(row[field] - check[field]) < 3 * (
                        margin + row["margin95"][field]
                    )
