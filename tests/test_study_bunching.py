"""Known folded hands are conditional observations, not extra dead money."""

import json
from copy import deepcopy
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
    out = simulate(
        shoves, [uniform] * 4 + [aces], batches=24, per_batch=2500, seed=715,
        track_splits=True,
    )
    plain, known = out["steps"]
    # Independent eval7 enumeration of all 15 legal 22/AQo combinations
    # against Ac Jd, each with C(48,5) boards. Half the pot on ties.
    assert out["base"] == pytest.approx((8482062 + 952355 / 2) / (15 * 1712304))
    assert out["baseSplit"] == pytest.approx(952355 / (15 * 1712304))
    assert plain["split"] == pytest.approx(out["baseSplit"])
    assert plain["win"] == pytest.approx(8482062 / (15 * 1712304))
    assert plain["splitMargin"] == pytest.approx(0)
    assert known["split"] < plain["split"]
    assert known["win"] + known["split"] + known["loss"] == pytest.approx(1)
    assert known["win"] + 0.5 * known["split"] == pytest.approx(known["equity"])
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


@pytest.mark.parametrize("hero", ["33", "ATo", "KJs", "A5s"])
def test_each_comparison_hand_must_reach_both_the_open_and_every_final_answer(nodes, hero):
    from src.study.bunching import profiles

    assert len(profiles(nodes, hero=hero)) == 3
    for key in ("c30-CO", "d30-CO-SB-3jam"):
        data = {**nodes}
        data[key] = deepcopy(nodes[key])
        if key == "c30-CO":
            data[key]["hands"][hero]["freq"] = [1, 0, 0]
        else:
            del data[key]["hands"][hero]
        with pytest.raises(ValueError):
            profiles(data, hero=hero)


def test_anchored_ratio_corrects_finite_sample_bias_without_assuming_equal_mass():
    from itertools import product

    from src.study.bunching import anchored

    # Two equally likely proposals: (weight=1, loss) or (weight=4, win).
    # Two-sample self-normalization averages 0.65 instead of 0.8. Integrate
    # over an independent accepted deal as well as both ordered proposals.
    mean = 0
    for a, b in product((1, 4), repeat=2):
        values = [w if w == 4 else 0 for w in (a, b)] * 2
        for result, prob in ((0, 0.2), (1, 0.8)):
            estimate, _ = anchored(values, [a, b] * 2, [result, result])
            mean += estimate * prob / 4
    assert mean == pytest.approx(0.8)


@pytest.mark.integration
def test_overcall_probability_conditions_on_all_folds_before_the_caller(nodes):
    from src.study.bunching import compiled, simulate

    hands = nodes["c30-UTG"]["hands"]
    shoves = {h: float(h == "55") for h in hands}
    folds = [dict.fromkeys(hands, p) for p in [.5, .5, .5, .5, .8, .6]]
    with compiled() as exe:
        for behind, expected in [(1, .4), (2, .52)]:
            result = simulate(
                shoves, folds, hero="ATo", batches=4, per_batch=50, seed=4,
                exe=exe, callers_behind=behind,
            )
            assert result["overcall"]["rate"] == pytest.approx(expected, abs=1e-10)


@pytest.mark.integration
def test_other_blockers_change_available_shoving_pairs_and_same_suit_hands(nodes):
    from src.study.bunching import compiled, simulate

    # 33 leaves one 33 and four AQs, ATo and A5s each leave six 33
    # and three AQs. KJs blocks neither. Uniform folds leave equity intact.
    hands = nodes["c30-UTG"]["hands"]
    uniform = dict.fromkeys(hands, 0.5)
    shoves = {h: float(h in ("33", "AQs")) for h in hands}
    with compiled() as exe:
        for hero, p in (("33", 1 / 5), ("ATo", 2 / 3), ("A5s", 2 / 3), ("KJs", 6 / 10)):
            out = simulate(
                shoves, [uniform] * 6, hero=hero, batches=4, per_batch=25, seed=17, exe=exe
            )
            assert out["groups"]["pairs"]["baseShare"] == pytest.approx(p)
            assert out["steps"][1]["equity"] == pytest.approx(out["base"])
            assert out["steps"][1]["margin"] == pytest.approx(0)


@pytest.mark.integration
def test_fold_checks_keep_the_pair_and_offsuit_reversals_distinct(nodes):
    data = json.loads((FOLDER / "fold-checks.json").read_bytes())
    assert set(data) == {"33", "ATo", "A5s", "KJs"}
    for hero, item in data.items():
        assert item["hand"] == hero and set(item["spots"]) == {"BTN", "SB", "BB"}
        for seat, spot in item["spots"].items():
            assert spot["decision"] == f"d30-CO-{seat}-3jam"
            assert not spot["missing"]
            assert [step["folds"] for step in spot["steps"]] == [4, 6]
            final = spot["steps"][-1]
            assert final["equity"] == pytest.approx(
                spot["base"] + final["composition"] + final["runout"]
            )
            assert 0 < final["margin"] < 0.0002
    for hero, seat in (("33", "BTN"), ("ATo", "SB")):
        item = data[hero]
        spot = item["spots"][seat]
        fold, call = nodes[spot["decision"]]["hands"][hero]["ev"]
        assert (spot["base"] * spot["pot"] - item["call"]) * (call - fold) < 0
        end = spot["steps"][-1]
        assert end["equity"] + end["margin"] < item["call"] / spot["pot"]
        # For 33 vs BTN, a better opponent mix cannot compensate for the
        # worse board distribution. ATo vs SB sees the opposite interaction.
        assert end["composition"] * end["runout"] < 0
        assert (end["runout"] < 0) == (hero == "33")


@pytest.fixture(scope="module")
def button_nodes():
    result = {}
    for name in ("approach-actions", "cold-actions"):
        for key, node in json.loads((FOLDER / f"{name}.json").read_bytes()).items():
            if "7979" in key:
                result[key] = node
    return result


def test_button_call_uses_the_2bb_open_and_the_actual_small_blind_fold(button_nodes):
    from src.study.bunching import button_profile

    spot = button_profile(button_nodes)
    assert spot.jam == "ap-7979-BTN-BB-R2"
    assert spot.decision == spot.jam + "-RAI"
    assert spot.pot == 61.5 and button_nodes[spot.decision]["pot"] == 33.5
    assert len(spot.folds) == 6
    assert spot.folds[0]["44"] == 0.4679
    assert spot.folds[-1]["97s"] == pytest.approx(0.624 / 1.0001)
    # The four-decimal action weights for A4o add up to 0.9999.
    # Weighting the shove by 0.9999 again would double count reach.
    assert spot.shoves["A4o"] == pytest.approx(0.1358)
    assert spot.shoves["88"] == 1 and spot.shoves["AKo"] == 0


@pytest.mark.parametrize(
    "key,change",
    [
        ("f7979-CO", {"gametype": "MTTGeneral"}),
        ("f7979-HJ", {"parent": "f7979-UTG"}),
        ("cold-7979-BTN-SB", {"line": ["F-F-F-F-F-R2.1", "", ""]}),
        ("ap-7979-BTN-BB-R2", {"parent": "f7979-CO"}),
        ("ap-7979-BTN-BB-R2-RAI", {"pot": 33.6}),
    ],
)
def test_button_folds_never_mix_the_co_and_button_trees(button_nodes, key, change):
    from src.study.bunching import button_profile

    with pytest.raises(ValueError):
        button_profile({**button_nodes, key: {**button_nodes[key], **change}})


@pytest.mark.parametrize("key", ["f7979-BTN", "ap-7979-BTN-BB-R2-RAI"])
def test_all_studied_button_hands_must_reach_the_exact_replay(button_nodes, key):
    from src.study.bunching import button_profile

    item = deepcopy(button_nodes[key])
    if key == "f7979-BTN":
        item["hands"]["QJs"]["freq"] = [0, 0, 1]
    else:
        del item["hands"]["QJs"]
    with pytest.raises(ValueError):
        button_profile({**button_nodes, key: item})


@pytest.mark.integration
def test_button_audit_keeps_only_the_88_pairs_in_the_fixed_opponent_benchmark(button_nodes):
    from math import comb

    from src.study.bunching import button_study

    # The full range keeps two pocket pairs, the benchmark only one.
    data = {**button_nodes}
    bb = data["ap-7979-BTN-BB-R2"] = deepcopy(data["ap-7979-BTN-BB-R2"])
    for name, hand in bb["hands"].items():
        hand["freq"] = [0, 0, 0, 1] if name in ("44", "88") else [1, 0, 0, 0]
        hand["reach"] = 6 if len(name) == 2 else 4 if name.endswith("s") else 12
    example = button_study(data, batches=4, per_batch=80)
    assert example["pot"] == 61.5 and example["call"] == 28
    assert [button_nodes[k]["actor"] for k in example["folds"]] == [
        "UTG",
        "UTG+1",
        "LJ",
        "HJ",
        "CO",
        "SB",
    ]
    against_eights = example["eights"]["44"]["base"]
    assert against_eights == pytest.approx(0.18858304, abs=1e-8)
    # Hero's 44 leaves only one matching pair of fours and six pairs of eights.
    assert example["hands"]["44"]["base"] == pytest.approx((0.5 + 6 * against_eights) / 7)
    assert [x["folds"] for x in example["hands"]["AJo"]["steps"]] == [4, 6]
    for hand, outs in (("44", 2), ("AJo", 6)):
        hits = example["eights"][hand]["hits"]
        assert hits["base"] == pytest.approx(1 - comb(48 - outs, 5) / comb(48, 5))
        assert "hits" not in example["hands"][hand]


@pytest.mark.integration
def test_ranks_absent_from_the_deck_never_appear_on_the_board(button_nodes):
    from src.study.bunching import compiled, simulate

    hands = button_nodes["f7979-UTG"]["hands"]
    uniform = dict.fromkeys(hands, 1)
    folds = [uniform] * 5 + [{h: float(h == "44") for h in hands}]
    options = {
        "hero": "44",
        "folds": folds,
        "batches": 16,
        "per_batch": 10_000,
        "seed": 3,
        "track_hits": True,
    }
    with compiled() as exe:
        # BTN and the last folder between them hold all four fours.
        shoves = {h: float(h == "88") for h in hands}
        hits = simulate(shoves, exe=exe, **options)["hits"]
        assert hits["rate"] == hits["margin"] == 0
        # The fixed benchmark shortcut assumes no rank overlaps with BB.
        shoves["A4o"] = 1
        with pytest.raises(ValueError):
            simulate(shoves, exe=exe, **options)


@pytest.mark.parametrize(
    "section,metric", [("hands", "share"), ("hands", "equity"), ("eights", "rate")]
)
def test_agreeing_total_equity_cannot_hide_a_bad_group_or_board_rate(section, metric):
    from src.study.bunching import verify_sample

    source = json.loads((FOLDER / "button-folds.json").read_bytes())[section]["44"]
    comparison = deepcopy(source)
    group = comparison["hits"] if section == "eights" else comparison["groups"]["aqAk"]
    group[metric] += 0.02
    with pytest.raises(ValueError):
        verify_sample(source, comparison)


@pytest.fixture(scope="module")
def blind_decisions():
    raw = {}
    for name in ("foundations", "branches"):
        raw.update(json.loads((FOLDER / f"{name}.json").read_bytes()))
    return {k: v for k, v in raw.items() if k.startswith(("as20-", "br-as20-"))}


@pytest.fixture(scope="module")
def bubble_decisions():
    raw = {}
    for name in ("foundations", "branches", "lesson-actions", "tournament"):
        raw.update(json.loads((FOLDER / f"{name}.json").read_bytes()))
    return {k: v for k, v in raw.items() if k.startswith((
        "ai20-", "br-ai20-", "t11618-", "br-t11618-", "bub-11618-",
    ))}


def test_reversing_the_four_blind_duel_changes_both_the_other_folds_and_the_jam_range(bubble_decisions):
    from src.study.bubble_showdown import covered_profile

    case = covered_profile(bubble_decisions)
    assert case.decision == "bub-11618-CO-BB-R4"
    assert case.pot == 9.5
    assert len(case.folds) == 6
    assert case.shoves["A9o"] == 1 and case.shoves["98s"] == 0
    assert case.shoves["55"] == pytest.approx(.0008)
    assert case.folds[4]["KQs"] == 1 and case.folds[5]["KQs"] == 0
    for seat in ("t11618-HJ", "br-t11618-CO-R4-F", case.decision):
        other = {**bubble_decisions, seat: {**bubble_decisions[seat], "parent": "ai20-CO"}}
        with pytest.raises(ValueError, match="Wrong fold or open"):
            covered_profile(other)


def test_bubble_jam_weights_retain_the_rounded_four_decimal_reach(bubble_decisions):
    from src.study.bubble_showdown import bubble_profile

    shoves = bubble_profile(bubble_decisions).shoves
    assert shoves["87s"] == pytest.approx(.0052, abs=1e-12)
    assert shoves["A2o"] == 0
    assert shoves["33"] == 1
    bad = deepcopy(bubble_decisions)
    bad["ai20-CO"]["hands"]["87s"]["reach"] = 4
    with pytest.raises(ValueError):
        bubble_profile(bad)


@pytest.mark.parametrize(("seat", "suffixes", "pot"), [
    ("BTN", ["-C", "-C-F"], 26.5),
    ("SB", ["", "-F-C"], 30.0),
])
def test_bubble_call_selects_the_folds_after_this_seat_called(bubble_decisions, seat, suffixes, pot):
    from src.study.bubble_showdown import caller_profile

    spot = caller_profile(bubble_decisions, seat)
    assert spot.pot == pot
    assert spot.late == ["br-ai20-CO-R14" + x for x in suffixes]
    assert bubble_decisions[spot.decision]["actor"] == seat
    assert spot.shoves["A9s"] > 0
    for key, fold in zip(spot.late, spot.folds[4:], strict=True):
        row = bubble_decisions[key]["hands"]["AJo"]
        assert fold["AJo"] == pytest.approx(row["freq"][0] / sum(row["freq"]))
    other = "br-ai20-CO-R14-F-F"
    wrong = {**bubble_decisions, spot.late[-1]: bubble_decisions[other]}
    with pytest.raises(ValueError):
        caller_profile(wrong, seat)


@pytest.mark.integration
def test_same_bubble_duel_counts_both_overcards_and_the_two_remaining_fours(bubble_decisions):
    from math import comb

    from src.study.bubble_showdown import bubble_study

    data = bubble_study(bubble_decisions, batches=4, per_batch=80)
    left, right = (data["duel"][k] for k in ("44", "KQo"))
    assert left["base"] + right["base"] == pytest.approx(1)
    assert .52 < left["base"] < .53
    for result, remaining in ((left, 46), (right, 42)):
        assert result["hits"]["base"] == pytest.approx(1 - comb(remaining, 5) / comb(48, 5))
        assert [row["folds"] for row in result["steps"]] == [4, 6]
    short = data["shortCutoff"]
    assert short["fixedOpponent"] == "AJo"
    assert set(short["duel"]) == {"65s", "K9o"}
    for hero, sample in short["duel"].items():
        assert sample["hits"]["base"] == pytest.approx(1 - comb(42, 5) / comb(48, 5))
        assert sample["base"] != short["hands"][hero]["base"]


def test_bubble_replay_charges_bb_only_the_callable_four_blinds(bubble_decisions):
    from src.study.bubble_showdown import bubble_profile

    spot = bubble_profile(bubble_decisions)
    assert spot.pot == 9.5
    assert spot.decision == "br-ai20-CO-R14-F-F"
    assert len(spot.folds) == 6
    assert spot.late == ["br-ai20-CO-R14", "br-ai20-CO-R14-F"]
    for key, fold, ten in zip(spot.late, spot.folds[-2:], (.7866, 0), strict=True):
        assert fold["AA"] == fold["AJo"] == fold["99"] == 0
        assert fold["88"] == fold["KQs"] == 1
        assert fold["ATo"] == pytest.approx(ten)
        assert fold["ATo"] == pytest.approx(bubble_decisions[key]["hands"]["ATo"]["freq"][0])
    bad = deepcopy(bubble_decisions)
    bad[spot.late[1]]["line"][0] = "F-F-F-F-R2-F"
    with pytest.raises(ValueError):
        bubble_profile(bad)


def test_big_blind_can_reuse_terminal_stacks_only_after_the_cutoff_calls_every_shove(
    bubble_decisions,
):
    from src.study.bubble_showdown import bubble_open_profile

    r = bubble_open_profile(bubble_decisions)
    assert r.pot == 9.5
    assert r.jam == 'br-ai20-CO-R2-F-F'
    assert r.decision == 'br-ai20-CO-R2-F-F-R4'
    assert r.shoves['88'] == pytest.approx(.0634)
    assert r.shoves['J9o'] == 1
    assert r.shoves['98s'] == pytest.approx(.0002)
    assert r.shoves['KQo'] == 0
    assert r.folds[4]['88'] == r.folds[5]['88'] == 0
    for field in ('actions', 'hands'):
        bad = deepcopy(bubble_decisions)
        if field == 'actions':
            bad[r.decision]['actions'][1]['freq'] = .999
        else:
            bad[r.decision]['hands']['J9o']['freq'] = [.05, .95]
        with pytest.raises(ValueError):
            bubble_open_profile(bad)


def test_only_the_four_blind_call_is_at_risk_after_six_folds(blind_decisions):
    from src.study.bunching import blind_profile

    spot = blind_profile(blind_decisions)
    assert spot.pot == 9
    assert spot.seat == "SB"
    assert len(spot.folds) == 6
    assert spot.shoves["72o"] == 0
    assert spot.shoves["65o"] == .0001
    assert spot.shoves["54s"] == pytest.approx(.9991)
    assert all(row["72o"] > row["AA"] for row in spot.folds)
    assert spot.decision == "br-as20-BTN-F-R4"


@pytest.mark.parametrize(("key", "field", "value"), [
    ("as20-CO", "stacks", [50, 18, 22, 24, 12, 16, 14, 4]),
    ("br-as20-BTN-F", "parent", "as20-CO"),
    ("br-as20-BTN-F", "mode", "ICM"),
    ("br-as20-BTN-F-R4", "pot", 16),
    ("br-as20-BTN-F-R4", "depth", 14),
])
def test_do_not_replay_another_short_stack_or_an_unmatched_shove(blind_decisions, key, field, value):
    from src.study.bunching import blind_profile

    changed = {**blind_decisions, key: {**blind_decisions[key], field: value}}
    with pytest.raises(ValueError):
        blind_profile(changed)


@pytest.mark.integration
def test_folded_cards_change_the_runout_more_than_the_opponent_mix_for_65o(blind_decisions):
    from src.study.bunching import blind_study

    source = json.loads((FOLDER / "blind-folds.json").read_bytes())
    repeat = blind_study(blind_decisions, batches=4, per_batch=80)
    assert source["pot"] == repeat["pot"] == 9
    assert source["call"] == repeat["call"] == 3
    assert source["folds"] == repeat["folds"]
    assert set(source["hands"]) == set(repeat["hands"])
    for hero, hand in source["hands"].items():
        assert hand["base"] == pytest.approx(repeat["hands"][hero]["base"], abs=1e-10)
        assert [s["folds"] for s in hand["steps"]] == [4, 6]
    result = source["hands"]["65o"]["steps"][-1]
    assert result["runout"] < -.025 < result["composition"] < 0
    assert source["hands"]["K5o"]["steps"][-1]["runout"] > 0
    assert 0 < 9 * result["equity"] - 3 < .1
