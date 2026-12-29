"""25bb squeezes, including a flat caller's shove over the 8.1bb raise."""

import json
from copy import deepcopy
from math import sqrt
from pathlib import Path

import pytest


@pytest.fixture(scope="module")
def data():
    from src.study.squeeze_quarter import KEYS

    nodes = {}
    for name in ("nodes", "duels", "depths", "continuations", "lesson-actions"):
        path = Path("cloudflare/study") / f"{name}.json"
        source = json.loads(path.read_bytes())
        nodes.update({k: source[k] for k in KEYS if k in source})
    return nodes


def test_folded_flats_stay_in_pot_and_calling_blind_already_posted():
    from src.study.squeeze_quarter import value

    # The 2.1bb flat stays in the heads-up pot. If called, only 22.9bb more
    # is put in. The opener never pays their first 2.1bb twice.
    heads = value(53.6, 0, 0.5, 0)
    assert heads == pytest.approx(3.9)
    assert value(54.1, 1, 0, 1 / 3) == pytest.approx(77 / 3 - 22.9)
    assert value(54.6, 0.1, 0.4, 0.2) == pytest.approx(
        0.9 * 54.6 * 0.4 + 0.1 * 77.5 * 0.2 - 22.9
    )
    for invalid in [1.1, -0.01, float("nan")]:
        with pytest.raises(ValueError):
            value(53.6, invalid, 0.4, 0.2)


@pytest.mark.parametrize(
    "seat,flat,aa", [("CO", "HJ", 0.715), ("SB", "CO", 0.82), ("BB", "HJ", 0.638)]
)
def test_first_flat_is_not_counted_twice(data, seat, flat, aa):
    from src.study.squeeze_quarter import paths, ranges

    keys = paths(seat)
    assert data[keys[-1]]["actor"] == flat
    game = ranges(data, seat)
    assert len(game.folds) == 5
    assert sum(x["AA"] for x in game.reply.values()) == pytest.approx(aa)
    assert game.reply["C"]["AA"] == pytest.approx(aa)
    assert game.unknown["AA"] == 0


@pytest.mark.parametrize("case", ["pot", "next", "fold", "missing", "jam"])
def test_reject_wrong_seat_price_and_partial_fold_histories(data, case):
    from src.study.squeeze_quarter import paths, ranges

    keys = paths("BB")
    tests = {"pot": -2, "next": -1, "fold": 6, "missing": 1, "jam": 7}
    key = keys[tests[case]]
    node = deepcopy(data[key])
    if case == "pot":
        node["pot"] = 31.7
    if case == "next":
        node["line"][0] = node["line"][0][:-1] + "F"
    if case == "fold":
        node["parent"] = keys[0]
    if case == "missing":
        del node["hands"]["AA"]
    if case == "jam":
        node["actions"][-1]["jam"] = False
    with pytest.raises(ValueError):
        ranges(data | {key: node}, "BB")


def test_jam_cost_is_computed_only_for_bb_after_all_other_seats_fold(data):
    from src.study.squeeze_quarter import BEHIND, jam_ranges, paths, ranges

    game = jam_ranges(data, ranges(data, "BB"))
    assert sum(r["99"] for r in game.opener.values()) == pytest.approx(1)
    assert game.second["F"]["C"]["AA"] == pytest.approx(0.638)
    assert game.second["C"]["C"]["AA"] == pytest.approx(0.638)
    assert game.second["F"]["C"] != game.second["C"]["C"]
    invalid = {**data, BEHIND: data[paths("BB")[-1]]}
    with pytest.raises(ValueError):
        jam_ranges(invalid, ranges(data, "BB"))


def test_hj_only_shoves_tt_plus_and_aqs_and_utg_keeps_unknown_sevens(data):
    from src.study.squeeze_quarter import backjam_ranges

    spot = backjam_ranges(data)
    assert len(spot.folds) == 5
    # HJ's latest action already accounts for the original 2.1bb flat.
    assert {h: w for h, w in spot.jam.items() if w} == pytest.approx(
        {"AA": 0.638, "KK": 0.256, "QQ": 0.206, "JJ": 0.166, "TT": 0.146, "AQs": 0.912},
        abs=1e-6,
    )
    assert {h: w for h, w in spot.reply["C"].items() if w} == {"AA": 0.65}
    assert {h: w for h, w in spot.unknown.items() if w} == {"77": 0.004}
    assert spot.reply["F"]["77"] == spot.reply["C"]["77"] == 0
    assert spot.reply["F"]["99"] == pytest.approx(0.282)
    assert spot.reply["F"]["88"] == pytest.approx(0.048)
    # Both refinements must survive even though the seat and hand are identical.
    assert spot.differences["sq25-BB-R8.1-UTG:AQo"] == [12, 11.976]
    assert spot.differences["sq25-BB-R8.1-UTG-C-RAI-C:AQo"] == [3.81603264, 3.816]
    assert spot.differences["sq25-BB-R8.1-UTG-C-RAI:77"] == [0.276, 0.264]


@pytest.mark.parametrize(
    "case",
    [
        "pot",
        "seat",
        "parent",
        "utg_call",
        "hj_jam",
        "bb_paid",
        "hj_reach",
        "bb_reach",
        "utg_reach",
        "utg_missing",
        "fold",
    ],
)
def test_8p1_squeeze_rejects_bad_histories_or_inconsistent_conditional_mass(data, case):
    from src.study.squeeze_quarter import backjam_ranges

    opener = "sq25-BB-R8.1-UTG"
    hj = opener + "-C"
    bb, utg = hj + "-RAI", hj + "-RAI-C"
    edited = {k: deepcopy(data[k]) for k in (opener, hj, bb, utg, "sq-d25-UTG-HJ-CO")}
    if case == "pot":
        edited[bb]["pot"] += 1
    elif case == "seat":
        edited[utg]["actor"] = "HJ"
    elif case == "parent":
        edited[utg]["parent"] = opener
    elif case == "utg_call":
        edited[hj]["line"][0] = edited[hj]["line"][0][:-1] + "F"
    elif case == "hj_jam":
        edited[hj]["actions"][-1]["jam"] = False
    elif case == "bb_paid":
        edited[bb]["actions"][1]["jam"] = False
    elif case == "hj_reach":
        edited[hj]["hands"]["AA"]["reach"] = 6
    elif case == "bb_reach":
        edited[bb]["hands"]["99"]["reach"] = 6
    elif case == "utg_reach":
        edited[utg]["hands"]["AA"]["reach"] += 0.001
    elif case == "utg_missing":
        del edited[utg]["hands"]["99"]
    else:
        del edited["sq-d25-UTG-HJ-CO"]["hands"]["AA"]
    with pytest.raises(ValueError):
        backjam_ranges(data | edited)


@pytest.fixture(scope="module")
def replay(data):
    from src.study.squeeze_quarter import study

    # Independent seed against the published 4M-deal reconstruction.
    return study(data, samples=32_000, seed=650422)


@pytest.mark.integration
def test_paired_range_replay_keeps_which_player_called_and_which_cards_were_folded(
    replay,
):
    # The second caller has TT+ on two tables and JJ+ on the third.
    for seat, pair, chance, against_one, against_two in (
        ("CO", "TT", 0.0944, 0.5480, 0.1736),
        ("SB", "99", 0.0886, 0.4834, 0.1700),
        ("BB", "AQs", 0.0692, 0.4694, 0.2282),
    ):
        table = replay["tables"][seat]
        second = table["foldedBlockers"]["hands"][pair]
        assert second["missing"] == 0
        assert second["callKnown"] == pytest.approx(chance, abs=0.001)
        for action, share in (("F", against_one), ("C", against_two)):
            row = table["lines"][action]["hands"][pair]["folded"]
            assert row["main"] == pytest.approx(share, abs=0.014)

    # With 99 in the BB, switching the identity of the only caller
    # changes the share by more than six percentage points.
    jam = replay["jam"]["hands"]["99"]["folded"]
    assert jam["mass"] == pytest.approx(
        {"FF": 0.5414, "FC": 0.1865, "CF": 0.2481, "CC": 0.0241}, abs=0.002
    )
    assert jam["share"] == pytest.approx(
        {"FC": 0.439, "CF": 0.3728, "CC": 0.1678}, abs=0.014
    )


@pytest.mark.integration
def test_bb_call_uses_exact_pairings_and_keeps_unobserved_replies_separate(replay):
    back = replay["backjam"]
    assert back["price"] == 16.9
    assert back["missing"] == {"77": 0.024}
    assert [back["lines"][a]["mainPot"] for a in ("F", "C")] == [59.6, 76.5]
    # Independent enumeration of disjoint UTG/HJ holdings, then every
    # 46-choose-5 board with the UTG cards kept out even when folded.
    for h, fold_mass, share1, share2, with_folds in (
        ("77", 173.5349124792, 0.303654, 0.177904, 0.14368),
        ("88", 170.6261135736, 0.303387, 0.176583, 0.14569),
        ("99", 156.4457189088, 0.299775, 0.171891, 0.15612),
    ):
        base = back["blockers"][h]
        call_mass = 27.713382216
        assert base["callKnown"] == pytest.approx(call_mass / (fold_mass + call_mass))
        late = back["foldedBlockers"]["hands"][h]
        assert late["callKnown"] == pytest.approx(with_folds, abs=0.0025)
        for mode, reply in [("base", base), ("folded", late)]:
            f, c = [back["lines"][a]["hands"][h][mode]["main"] for a in ("F", "C")]
            if mode == "base":
                assert (f, c) == pytest.approx((share1, share2), abs=0.012)
            rate, u = reply["callKnown"], reply["missing"]
            assert u > 0 and reply["callLower"] < rate < reply["callUpper"]
            price = back["prices"][h][mode]
            mean = (1 - rate) * f * 59.6 + rate * c * 76.5 - 16.9
            assert price["known"] == pytest.approx(mean)
            assert price["low"] == pytest.approx((1 - u) * mean - u * 16.9)
            assert price["high"] == pytest.approx(price["low"] + u * 76.5)
            # Delta method in bb. F/C runouts and the folded mass estimate
            # use separate streams, and the exact mass has no sampling error.
            df, dc = [
                back["lines"][a]["hands"][h][mode]["margin95"]["main"]
                for a in ("F", "C")
            ]
            dp = 0 if mode == "base" else late["margin95"]["callKnown"]
            width = sqrt(
                ((1 - rate) * 59.6 * df) ** 2
                + (rate * 76.5 * dc) ** 2
                + ((c * 76.5 - f * 59.6) * dp) ** 2
            )
            assert price["margin95"] == pytest.approx(width)


def test_low_weight_reply_after_bb_call_is_folded_without_rounding_away_the_cards(data):
    from src.study.lesson_actions import include_rare_responses
    from src.study.squeeze_quarter import BACKJAM_KEYS, backjam_ranges

    rare = Path("cloudflare/study/content/preflop/rare-responses.json")
    excerpts = json.loads(rare.read_bytes())
    known = include_rare_responses(data, excerpts)
    last = BACKJAM_KEYS[-1]
    assert known[last]["hands"]["77"]["reach"] == 0.024
    assert "77" not in data[last]["hands"]
    assert known.keys() == data.keys()
    complete = backjam_ranges(known)
    assert not any(complete.unknown.values())
    assert complete.reply["F"]["77"] == 0.004
    assert complete.reply["C"]["77"] == 0
    wrong = deepcopy(excerpts[last])
    wrong["line"] = data[BACKJAM_KEYS[-2]]["line"]
    with pytest.raises(ValueError):
        include_rare_responses(data, {last: wrong})


def test_backjam_breakdown_requires_known_utg_response_even_for_77(data):
    from src.study.squeeze_quarter import replay_backjam

    with pytest.raises(ValueError, match="UTG"):
        replay_backjam(data, samples=32_000)


@pytest.mark.integration
def test_backjam_replay_separates_same_pair_from_other_folds_and_calls(
    capsys, monkeypatch
):
    from scripts.study_squeeze_overcall import main

    def reject_write(*args, **kwargs):
        pytest.fail("A backjam replay must never write a lesson snapshot")

    monkeypatch.setattr(Path, "write_text", reject_write)
    main(["--backjam", "64000"])
    replay = json.loads(capsys.readouterr().out)
    assert replay["samplesPerBranch"] == 64_000
    # Independent 512M weighted deals per BB hand. The probability of seeing
    # UTG fold the remaining pair is unconditional on UTG's last action.
    for hand, same, call, solver, estimate, conditional in (
        ("88", 0.002681, 0.145449, 0.247, 0.2160, (0.8994, -7.8299, -3.6378)),
        ("99", 0.017153, 0.155873, -0.077, 0.0160, (0.9216, -7.9529, -3.9117)),
    ):
        row = replay["hands"][hand]
        assert row["solverCallMinusFoldBB"] == pytest.approx(solver)
        branches = row["utg"]
        assert branches["foldSamePair"]["probability"] == pytest.approx(
            same, abs=0.0004
        )
        assert branches["call"]["probability"] == pytest.approx(call, abs=0.0015)
        assert sum(x["probability"] for x in branches.values()) == pytest.approx(1)
        for name, value in zip(
            ("foldOther", "foldSamePair", "call"), conditional, strict=True
        ):
            part = branches[name]
            pot = 76.5 if name == "call" else 59.6
            assert part["netBB"] == pytest.approx(pot * part["equity"] - 16.9)
            assert abs(part["netBB"] - value) < 3 * part["margin95BB"]
        total = sum(x["probability"] * x["netBB"] for x in branches.values())
        assert row["estimatedCallMinusFoldBB"] == pytest.approx(total)
        assert 0 < row["margin95BB"] < 0.25
        assert abs(total - estimate) < 3 * (row["margin95BB"] + 0.0031)
