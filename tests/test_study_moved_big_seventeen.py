"""The opener calls 13 or 15 more after the same 17bb BB reshoves."""

import json
from copy import deepcopy
from pathlib import Path

import pytest

STUDY = Path("cloudflare/study")
CO = "contrast-s17687-BB-CO-R15"
BTN = "s17687-BTN-BB3-jam"


@pytest.fixture(scope="module")
def nodes():
    return {
        key: node
        for source in ("benchmarks", "final-actions", "lesson-actions", "tournament")
        for key, node in json.loads((STUDY / f"{source}.json").read_bytes()).items()
        if node["stacks"] == [23, 29, 75, 35, 15, 20, 26, 17]
    }


@pytest.mark.parametrize(
    ("seat", "reply", "pot", "late", "a9s"),
    [
        ("CO", CO, 31.5, ["ft-8014-CO-BTN-R2", "ft-8014-CO-SB-R2"], 0.9998),
        ("BTN", BTN, 35.5, ["ft-8014-BTN-SB-R2"], 0.0016),
    ],
)
def test_six_folds_include_the_cold_folds_after_the_open(nodes, seat, reply, pot, late, a9s):
    from src.study.moved_big_seventeen import profile

    spot = profile(nodes, seat, False)
    assert (spot.decision, spot.pot, spot.late, spot.missing) == (reply, pot, late, [])
    assert len(spot.folds) == 6
    assert all(len(r) == 169 for r in [spot.shoves, *spot.folds])
    assert spot.shoves["A9s"] == pytest.approx(a9s)
    for i, key in enumerate(late, -len(late)):
        for hand in ("J9o", "77", "K9s"):
            actions = nodes[key]["hands"][hand]["freq"]
            assert spot.folds[i][hand] == pytest.approx(actions[0] / sum(actions))


@pytest.mark.parametrize(
    ("key", "changes"),
    [
        ("s17687-LJ", {"actor": "HJ"}),
        ("s17687-CO", {"stacks": [30] * 8}),
        ("ft-8014-CO-BTN-R2", {"line": ["F-F-F-F-RAI", "", ""]}),
        ("ft-8014-CO-SB-R2", {"parent": "s17687-SB"}),
        ("s17687-BB-CO", {"mode": "ICM"}),
        (CO, {"pot": 20.5}),
        (CO, {"parent": "s17687-CO"}),
    ],
)
def test_do_not_mix_other_raises_seats_or_games(nodes, key, changes):
    from src.study.moved_big_seventeen import profile

    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | changes}, "CO", False)


@pytest.mark.parametrize("key", ["ft-8014-CO-SB-R2", "s17687-BB-CO", CO])
def test_no_imputation_when_a_fold_shove_or_response_is_missing(nodes, key):
    from src.study.moved_big_seventeen import profile

    changed = deepcopy(nodes[key])
    changed["hands"].pop("K9s")
    with pytest.raises(ValueError):
        profile(nodes | {key: changed}, "CO", False)


def test_a_rare_open_is_distinct_from_an_absent_or_mispriced_response(nodes):
    from src.study.moved_big_seventeen import profile

    assert nodes[CO]["hands"]["K9s"]["reach"] == pytest.approx(0.1084)
    for key, field, value in [
        ("s17687-CO", "freq", [0, 0, 1]),
        (CO, "reach", 4),
        (CO, "freq", [0, 0]),
    ]:
        changed = deepcopy(nodes[key])
        changed["hands"]["K9s"][field] = value
        with pytest.raises(ValueError):
            profile(nodes | {key: changed}, "CO", False)


def test_the_button_has_three_left_after_calling_but_the_cutoff_is_all_in(nodes):
    from src.study.moved_big_seventeen import profile

    for seat, key in [("CO", CO), ("BTN", BTN)]:
        changed = deepcopy(nodes[key])
        changed["actions"][1]["jam"] = seat != "CO"
        with pytest.raises(ValueError):
            profile(nodes | {key: changed}, seat, False)


def test_the_a8o_counterfactual_requires_that_the_big_blind_can_shove_it(nodes):
    from src.study.moved_big_seventeen import profile

    original = profile(nodes, "CO", False)
    assert original.shoves["A8o"] == pytest.approx(0.6709)
    jam = deepcopy(nodes[original.jam])
    jam["hands"]["A8o"]["freq"] = [0, 1, 0, 0]
    with pytest.raises(ValueError):
        profile(nodes | {original.jam: jam}, "CO", False)


@pytest.mark.parametrize(
    ("seat", "folds", "decision", "pot"),
    [
        ("CO", ["late-17687-CO-BTN", "late-17687-CO-SB"], "contrast-t17687-BB-CO-R15", 31.5),
        ("BTN", ["late-17687-BTN-SB"], "t17687-BTN-BB3-jam", 35.5),
    ],
)
def test_the_prize_game_conditions_on_its_own_late_folds_only(nodes, seat, folds, decision, pot):
    from src.study.moved_big_seventeen import profile

    spot = profile(nodes, seat, True)
    assert (spot.late, spot.decision, spot.pot, len(spot.folds)) == (folds, decision, pot, 6)
    key = folds[-1]
    with pytest.raises(ValueError):
        profile(nodes | {key: nodes["ft-8014-" + seat + "-SB-R2"]}, seat, True)


@pytest.mark.integration
def test_every_fold_window_uses_the_recorded_call_size_and_a_legal_pair_of_cards(nodes):
    from src.study.moved_big_seventeen import study

    data = json.loads((STUDY / "content/preflop/moved-big-seventeen-folds.json").read_bytes())
    assert data["boards"] == 1_712_304
    assert set(data["spots"]) == {BTN, CO, "t17687-BTN-BB3-jam", "contrast-t17687-BB-CO-R15"}
    # The unconditioned showdown totals are exact, independent of batch size.
    # Replay with tiny batches to catch a changed BB strategy or swapped hands.
    repeat = study(nodes, batches=4, per_batch=80)
    seeds = set()
    for key, spot in data["spots"].items():
        replayed = repeat["spots"][key]
        assert replayed["folds"] == spot["folds"]
        assert replayed["hands"].keys() == spot["hands"].keys()
        reply = nodes[key]
        assert spot["jam"] == reply["parent"]
        assert spot["open"] == nodes[spot["jam"]]["parent"]
        assert len(spot["folds"]) == 6
        assert {nodes[id]["actor"] for id in spot["folds"]} == set(reply["positions"]) - {"BB", reply["actor"]}
        assert spot["pot"] == reply["pot"] + spot["call"] == (31.5 if reply["actor"] == "CO" else 35.5)
        for h, case in spot["hands"].items():
            assert reply["hands"][h]["reach"] > 0
            reference = replayed["hands"][h]
            assert reference["base"] == pytest.approx(case["base"], abs=1e-10)
            assert reference["seed"] == case["seed"]
            if reply["mode"] == "ICM":
                assert reference["baseSplit"] == pytest.approx(case["baseSplit"], abs=1e-10)
            assert case["seed"] not in seeds
            seeds.add(case["seed"])
            assert [r["folds"] for r in case["steps"]] == [4, 6]
            for r in case["steps"]:
                assert 0 < r["margin"] < 0.0002
                assert r["equity"] == pytest.approx(case["base"] + r["composition"] + r["runout"])
                if reply["mode"] == "ICM":
                    assert r["equity"] == pytest.approx(r["win"] + r["split"] / 2)
                    assert r["loss"] + r["split"] + r["win"] == pytest.approx(1)
                    assert r["winMargin"] > 0 and r["lossMargin"] > 0 and r["splitMargin"] > 0
                else:
                    assert r["compositionMargin"] > 0 and r["runoutMargin"] > 0

    co = data["spots"][CO]
    price = 13 / 31.5
    k9 = co["hands"]["K9s"]
    assert k9["steps"][-1]["equity"] + k9["steps"][-1]["margin"] < price < k9["base"]
    assert co["hands"]["A7o"]["steps"][-1]["equity"] < price
    alt = co["withoutA8o"]
    assert alt["seed"] not in seeds and alt["equity"] - alt["margin"] > price
    btn = data["spots"][BTN]["hands"]
    assert btn["K9s"]["steps"][-1]["runout"] < 0 < btn["KTo"]["steps"][-1]["runout"]
