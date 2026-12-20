"""Known folded hands are conditional observations, not extra dead money."""

from copy import deepcopy
import json
from pathlib import Path

import pytest

FOLDER = Path("cloudflare/study")


@pytest.fixture(scope="module")
def nodes():
    raw = {}
    for name in ("nodes", "duels"):
        raw.update(json.loads((FOLDER / f"{name}.json").read_bytes()))
    return {key: n for key, n in raw.items() if n["depth"] == 30 and n["mode"] == "ChipEV"}


def test_the_known_folds_depend_on_the_shover_and_the_unseen_blinds_stay_unknown(nodes):
    from src.study.bunching import profiles

    btn, sb, bb = profiles(nodes)
    assert [p.pot for p in (btn, sb, bb)] == [62.5, 62, 61.5]
    assert btn.late == [] and btn.missing == ["SB", "BB"]
    assert sb.late == [btn.jam] and sb.missing == ["BB"]
    assert bb.late == [btn.jam, sb.jam] and bb.missing == []
    assert nodes[bb.decision]["actor"] == "CO"
    # Per physical 99 holding. The source reaches 6.03 effective combos.
    assert btn.shoves["99"] == pytest.approx(6.03 * 0.53731 / 6)
    assert btn.shoves["AQo"] == pytest.approx(0.84)


def test_cold_action_slots_are_line_specific_and_ambiguous_tables_are_rejected(nodes):
    from src.study.bunching import profiles

    # Stand-in for the missing SB response to the button shove, not the
    # original pre-shove small blind decision on this very same table.
    cold = dict(nodes["d30-CO-SB-2"], line=["F-F-F-F-R2.1-RAI", "", ""], pot=34.6)
    btn, sb, bb = profiles({**nodes, "cold": cold})
    assert btn.late == ["cold"] and btn.missing == ["BB"]
    assert "cold" not in sb.late + bb.late
    with pytest.raises(ValueError):
        profiles({**nodes, "cold": cold, "second": cold})


@pytest.mark.parametrize("problem", ["actor", "line", "pot", "mixed", "partial", "range", "tree"])
def test_never_substitute_another_spot_or_an_incomplete_fold_range(nodes, problem):
    from src.study.bunching import profiles

    data = {**nodes}
    key = "d30-CO-BTN-3jam" if problem in ("line", "pot") else "c30-LJ"
    n = data[key] = deepcopy(nodes[key])
    if problem == "actor":
        n["actor"] = "HJ"
    if problem == "line":
        n["line"][0] = "F-F-F-F-R2.1-RAI-F-C"
    if problem == "pot":
        n["pot"] -= 0.5
    if problem == "mixed":
        n["stacks"][0] = 31
    if problem == "partial":
        del n["hands"]["22"]
    if problem == "range":
        n["hands"]["AA"]["freq"][0] = 1.1
    if problem == "tree":
        n["gametype"] = "MTTMRonlyGeneral"
    with pytest.raises(ValueError):
        profiles(data)


def test_ratio_error_uses_batch_influences_not_the_variance_of_unweighted_means():
    from src.study.bunching import ratio

    # Overall ratio is 0.5. The two residuals at that ratio are +0.5 and -0.5.
    # Standard error = sample_sd(residuals) / sqrt(2) / mean(weight).
    assert ratio([1, 1], [1, 3]) == pytest.approx((0.5, 0.25))
    with pytest.raises(ValueError):
        ratio([0, 0], [0, 0])


@pytest.mark.integration
def test_exact_all_ins_and_known_depletion_with_constant_and_selective_folds(nodes):
    from src.study.bunching import simulate

    # After removing Ac Jd there are six 22 and nine AQo. Conditional on a
    # folded AA there are three ways to hold AA against 22 but one vs AQo.
    # The following three folds are uniform and must not alter that ratio.
    hands = nodes["c30-UTG"]["hands"]
    uniform = dict.fromkeys(hands, 0.5)
    shoves = {h: float(h in ("AQo", "22")) for h in hands}
    aces = {h: float(h == "AA") for h in hands}
    out = simulate(shoves, [uniform] * 4 + [aces], batches=24, per_batch=2500, seed=715)
    plain, known = out["steps"]
    # Independent eval7 enumeration of all 15 legal 22/AQo combinations
    # against Ac Jd, each with C(48,5) boards. Half the pot on ties.
    assert out["base"] == pytest.approx((8482062 + 952355 / 2) / (15 * 1712304))
    assert [plain["folds"], known["folds"]] == [4, 5]
    assert plain["equity"] == pytest.approx(out["base"])
    assert plain["margin"] == pytest.approx(0)
    pairs = out["groups"]["pairs"]
    assert pairs["baseShare"] == pytest.approx(0.4)
    assert pairs["share"] == pytest.approx(2 / 3, abs=0.025)
    assert known["equity"] > out["base"]
    assert known["equity"] == pytest.approx(out["base"] + known["composition"] + known["runout"])
    assert known["margin"] > 0


@pytest.mark.integration
def test_published_estimates_match_the_legal_paths_with_independent_mc_crosscheck(nodes):
    from src.study.bunching import profiles

    data = json.loads((FOLDER / "bunching.json").read_bytes())
    merged = {**nodes, **json.loads((FOLDER / "branches.json").read_bytes())}
    assert data["hand"] == "AJo"
    assert data["call"] == 27.9 and data["boards"] == 1712304
    assert data["early"] == ["c30-UTG", "c30-UTG+1", "c30-LJ", "c30-HJ"]
    assert set(data["spots"]) == {"BTN", "SB", "BB"}
    # These are proportions from a separate uniform-deal experiment with
    # actual folded-card likelihoods (12.8M draws, seed 20261221). Compare
    # the four folds known in every branch and the BB's complete six.
    checks = {"BTN": (0.44730, 0.00060), "SB": (0.47171, 0.00048), "BB": (0.48259, 0.00053)}
    for profile in profiles(merged):
        spot = data["spots"][profile.seat]
        assert spot["jam"] == profile.jam and spot["decision"] == profile.decision
        assert spot["pot"] == profile.pot
        assert spot["late"] == profile.late and spot["missing"] == profile.missing
        assert len(spot["late"]) + len(spot["missing"]) == 2
        assert spot["steps"][0]["folds"] == 4
        assert spot["steps"][-1]["folds"] == 6 - len(spot["missing"])
        mean, half_width = checks[profile.seat]
        assert abs(spot["steps"][0]["equity"] - mean) < 3 * half_width
        for step in spot["steps"]:
            assert 0 < step["margin"] < 0.0002
            assert step["equity"] == pytest.approx(
                spot["base"] + step["composition"] + step["runout"], abs=2e-7
            )
    bb = data["spots"]["BB"]
    assert abs(bb["steps"][-1]["equity"] - 0.48894) < 3 * 0.00077
    assert bb["groups"]["pairs"]["share"] < bb["groups"]["pairs"]["baseShare"]
    assert bb["groups"]["pairs"]["equity"] > bb["groups"]["pairs"]["baseEquity"]


@pytest.mark.parametrize("problem", ["parent", "answer", "price", "reach", "blocked", "weight"])
def test_expected_opener_and_price_belong_to_the_exact_decision(nodes, problem):
    from src.study.bunching import profiles

    data = {**nodes}
    decision = "d30-CO-BB-3jam"
    end = data[decision] = deepcopy(nodes[decision])
    if problem == "parent":
        end["parent"] = "d30-CO-SB-2"
    if problem == "answer":
        end["actions"].reverse()
    if problem == "price":
        end["hands"]["AJo"]["ev"][0] = float("nan")
    if problem == "reach":
        del end["hands"]["AJo"]
    if problem == "blocked":
        end["hands"]["AJo"]["reach"] = 0
    if problem == "weight":
        shoving = data["c30-BB-CO"] = deepcopy(nodes["c30-BB-CO"])
        shoving["hands"]["AJo"]["reach"] = 42
    with pytest.raises(ValueError):
        profiles(data)
