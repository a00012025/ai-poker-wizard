"""Six folds follow different paths when the 4bb or 6bb opener moves."""

import json
from math import comb
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")


@pytest.fixture(scope="module")
def nodes():
    return json.loads((ROOT / "depths.json").read_bytes())


def test_fold_likelihoods_follow_the_hj_shove(nodes):
    from src.study.jam_small import profile

    case = profile(nodes)
    assert (case.jam, case.decision, case.pot) == ("c4-HJ", "c4-BB-HJ", 9.5)
    assert case.shoves["Q9o"] == 1
    assert [p["Q9o"] for p in case.folds] == [1, 1, 1, 1, 1, 0]
    assert [p["Q8s"] for p in case.folds] == [0, 0.005, 0, 1, 1, 0]
    assert [p["33"] for p in case.folds] == [0, 0, 0, 1, 0, 0]


@pytest.mark.parametrize(
    ("key", "change"),
    [
        ("c4-HJ", {"parent": "c4-UTG"}),
        ("d4-HJ-CO-2jam", {"parent": "c4-LJ"}),
        ("d4-HJ-BTN-2jam", {"line": ["F-F-F-RAI-C", "", ""]}),
        ("d4-HJ-SB-2jam", {"hands": {}}),
        ("c4-BB-HJ", {"pot": 7}),
        ("c4-BB-HJ", {"hands": {}}),
    ],
)
def test_require_correct_pot_and_uninterrupted_fold_history(nodes, key, change):
    from src.study.jam_small import profile

    with pytest.raises(ValueError):
        profile({**nodes, key: {**nodes[key], **change}})


@pytest.mark.integration
def test_bunching_study_matches_four_hands_and_real_fold_order():
    data = json.loads((ROOT / "content/preflop/jam-small-bunching.json").read_bytes())
    assert (data["call"], data["pot"], data["boards"]) == (3, 9.5, 1_712_304)
    assert data["folds"] == [
        "c4-UTG",
        "c4-UTG+1",
        "c4-LJ",
        "d4-HJ-CO-2jam",
        "d4-HJ-BTN-2jam",
        "d4-HJ-SB-2jam",
    ]
    assert data["batches"] * data["perBatch"] >= 1_000_000
    assert set(data["hands"]) == {"94s", "93s", "83s", "63s"}
    for case in data["hands"].values():
        assert [s["folds"] for s in case["steps"]] == [4, 6]
        for step in case["steps"]:
            assert step["equity"] == pytest.approx(
                case["base"] + step["composition"] + step["runout"]
            )
            assert 0 < step["margin"] < 0.002
    eight = data["hands"]["83s"]
    final = eight["steps"][-1]
    assert final["equity"] + final["margin"] < 3 / 9.5 < eight["base"]
    assert data["fixedOpponent"] == "AKo"
    assert set(data["duel"]) == {"83s", "63s"}
    for duel in data["duel"].values():
        hit = duel["hits"]
        assert hit["base"] == pytest.approx(1 - comb(42, 5) / comb(48, 5))
        assert hit["rate"] + hit["margin"] < hit["base"]
    # A lower chance to pair either card can coincide with higher total equity.
    low, high = (data["duel"][h] for h in ("63s", "83s"))
    assert low["hits"]["rate"] < high["hits"]["rate"]
    assert low["steps"][-1]["equity"] > high["steps"][-1]["equity"]


@pytest.mark.parametrize(
    "seat,after,shoves,fold_jack,fold_king",
    [
        ("UTG", 6, 0, [1] * 6, [1] * 6),
        ("UTG+1", 5, 0, [1] * 6, [1] * 6),
        ("CO", 2, 1, [1, 1, 1, 0, 1, 1], [1, 1, 1, 0, 1, 0]),
        ("BTN", 1, 1, [1, 1, 1, 0, 0, 0], [1, 1, 1, 0, 0, 0]),
    ],
)
def test_six_blind_price_moves_the_opener_and_the_folds_after_them(
    nodes, seat, after, shoves, fold_jack, fold_king
):
    from src.study.jam_small import profile

    spot = profile(nodes, depth=6, pusher=seat)
    assert (spot.jam, spot.decision, spot.pot) == (f"c6-{seat}", f"c6-BB-{seat}", 13.5)
    assert len(spot.late) == after and spot.late[-1] == f"d6-{seat}-SB-2jam"
    assert spot.shoves["87s"] == shoves
    assert [row["J8s"] for row in spot.folds] == fold_jack
    assert [row["K9o"] for row in spot.folds] == fold_king


@pytest.mark.parametrize(
    "seat,key,changes",
    [
        ("UTG", "c6-UTG", {"gametype": "MTTMRonlyGeneral"}),
        ("UTG+1", "d6-UTG+1-CO-2jam", {"actor": "LJ"}),
        ("CO", "c6-HJ", {"parent": "c6-UTG+1"}),
        ("CO", "d6-CO-BTN-2jam", {"line": ["F-F-F-F-R2", "", ""]}),
        ("BTN", "d6-BTN-SB-2jam", {"pot": 8.0}),
        ("BTN", "c6-BB-BTN", {"line": ["F-F-F-F-F-RAI-C", "", ""]}),
        ("BTN", "c6-BB-BTN", {"hands": {}}),
    ],
)
def test_six_blinds_reject_minraise_or_sb_overcall(nodes, seat, key, changes):
    from src.study.jam_small import profile

    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | changes}, depth=6, pusher=seat)


@pytest.mark.integration
def test_six_folds_reverse_the_co_eight_seven_call_but_not_the_jack(nodes):
    results = json.loads((ROOT / "content/preflop/tiny-blinds-folds.json").read_bytes())
    seats = ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB"]
    calls = []
    for opener in ["UTG", "UTG+1", "CO", "BTN"]:
        key = f"c6-BB-{opener}"
        sample = results[key]
        assert (sample["decision"], sample["jam"]) == (key, f"c6-{opener}")
        assert (sample["pot"], sample["call"], sample["boards"]) == (13.5, 5, 1_712_304)
        assert [nodes[k]["actor"] for k in sample["folds"]] == [
            s for s in seats if s != opener
        ]
        assert sample["batches"] * sample["perBatch"] == 12_800_000
        by_hand = sample["hands"]
        for hand in ("87s", "J8s", "K9o"):
            before, after = by_hand[hand]["steps"]
            assert (before["folds"], after["folds"]) == (4, 6)
            assert after["equity"] == pytest.approx(
                by_hand[hand]["base"] + after["composition"] + after["runout"]
            )
            assert 0 < after["margin"] < 0.00009
            assert abs(after["equity"] - 5 / 13.5) > after["margin"]
        four, six = by_hand["87s"]["steps"]
        assert four["equity"] - four["margin"] > 5 / 13.5
        calls.append(six["equity"] > 5 / 13.5)
    assert calls == [False, True, False, True]
    co = results["c6-BB-CO"]["hands"]
    assert co["J8s"]["steps"][-1]["equity"] > 5 / 13.5
    # K9o's equity loss is mostly from the opponent mix. For 87s it's the board.
    for hand, main in (("87s", "runout"), ("K9o", "composition")):
        row = co[hand]["steps"][-1]
        other = "composition" if main == "runout" else "runout"
        assert row[main] + row[main + "Margin"] < row[other] - row[other + "Margin"]


@pytest.mark.parametrize(
    "seat,ace_folds,deuce_folds,sb_fold",
    [
        ("CO", [1, 1, 1, 0.995, 1, 1], [1, 0, 0, 0, 1, 1], 1),
        ("BTN", [1, 1, 1, 0.995, 0, 0], [1, 0, 0, 0, 0, 0], 0.76),
    ],
)
def test_nine_blinds_use_only_the_minraise_game(
    nodes, seat, ace_folds, deuce_folds, sb_fold
):
    from src.study.jam_small import profile

    spot = profile(nodes, depth=9, pusher=seat)
    assert spot.pot == 19.5
    assert [row["A2o"] for row in spot.folds] == ace_folds
    assert [row["22"] for row in spot.folds] == deuce_folds
    assert spot.folds[-1]["K9o"] == sb_fold
    key = f"d9-{seat}-SB-2jam"
    with pytest.raises(ValueError):
        profile(
            nodes | {key: nodes[key] | {"gametype": "MTTGeneral"}}, depth=9, pusher=seat
        )


@pytest.mark.integration
def test_nine_blinds_board_reweighting_reverses_the_two_hands_only_against_button():
    results = json.loads((ROOT / "content/preflop/tiny-blinds-nine.json").read_bytes())
    for seat in ("CO", "BTN"):
        sample = results[f"c9-BB-{seat}"]
        assert (sample["call"], sample["pot"]) == (8, 19.5)
        assert sample["batches"] * sample["perBatch"] == 12_800_000
        ace, pair, king = (sample["hands"][h] for h in ("A2o", "22", "K9o"))
        assert ace["base"] < pair["base"]
        a, p, k = (row["steps"][-1] for row in (ace, pair, king))
        assert a["composition"] < 0 < p["composition"]
        assert p["runout"] < 0 < a["runout"]
        assert max(a["margin"], p["margin"], k["margin"]) < 0.00007
        if seat == "BTN":
            assert a["equity"] - a["margin"] > p["equity"] + p["margin"]
        else:
            assert a["equity"] + a["margin"] < p["equity"] - p["margin"]
            assert k["equity"] + k["margin"] < 8 / 19.5 < king["base"]


@pytest.mark.parametrize(
    "depth,seat,first,deuce,offsuit",
    [
        (2, "UTG+1", "F-RAI-F-F-F-F", 0, 0),
        (2, "CO", "F-F-F-F-RAI-F", 0.01, 0),
        (3, "UTG+1", "F-RAI-F-F-F-F", 0, 0),
        (3, "CO", "F-F-F-F-RAI-F", 0, 1),
    ],
)
def test_tiny_games_keep_five_folds_and_both_sb_outcomes(
    nodes, depth, seat, first, deuce, offsuit
):
    from src.study.jam_small import blind_lines

    case = blind_lines(nodes, depth, seat)
    assert len(case.folds) == 5
    assert nodes[case.small]["line"][0] == first
    assert case.replies["F"]["22"] == deuce
    assert case.replies["F"]["87o"] == offsuit
    assert case.replies["C"]["87o"] == 1 - offsuit
    assert case.replies["C"]["82o"] == 0
    assert case.pots == {"F": 2 * depth + 1.5, "C": 3 * depth + 1}
    # A cold fold with no option to call must not become a three-person pot.
    sb = nodes[case.small]
    altered = sb["actions"][:1] + [sb["actions"][1] | {"jam": False}]
    with pytest.raises(ValueError):
        blind_lines(nodes | {case.small: sb | {"actions": altered}}, depth, seat)


def test_independent_three_way_replay_detects_different_split_counts():
    from src.study.jam_small import verify_blind_lines

    stats = {"main": 0.3, "win": 0.2, "split": 0.2, "loss": 0.6}
    stats["margin95"] = dict.fromkeys(stats, 0.0007)
    observed = {"F": {"hands": {"52o": {"folded": stats}}}}
    wrong = {"F": {"hands": {"52o": {"folded": stats | {"split": 0.17}}}}}
    verify_blind_lines(observed, observed)
    with pytest.raises(ValueError, match="split"):
        verify_blind_lines(observed, wrong)


@pytest.mark.integration
@pytest.mark.parametrize("depth,file", [(2, "two"), (3, "three")])
def test_short_blinds_replay_respects_real_overcall_price_and_split_pots(
    nodes, depth, file
):
    replies = json.loads((ROOT / "lesson-actions.json").read_bytes())
    rows = json.loads((ROOT / f"content/preflop/tiny-blinds-{file}.json").read_bytes())
    for seat in ("UTG+1", "CO"):
        sample = rows[f"c{depth}-{seat}"]
        sb = nodes[sample["small"]]
        assert sample["samples"] == 2_000_000
        assert len(set(sample["folds"])) == 5
        assert sample["call"] == depth - 1
        for action, state in sample["lines"].items():
            bb = (
                replies[f"tiny-{depth}-{seat}-sb-call-BB"]
                if action == "C"
                else nodes[f"c{depth}-BB-{seat}"]
            )
            assert bb["line"][0] == sb["line"][0] + "-" + action
            assert bb["parent"] == (
                sample["small"] if action == "C" else f"c{depth}-{seat}"
            )
            assert bb["actor"] == "BB" and bb["gametype"] == sb["gametype"]
            assert bb["stacks"] == sb["stacks"] == [depth] * 8
            assert bb["pot"] + sample["call"] == state["pot"]
            for hand, pair in state["hands"].items():
                for stats in pair.values():
                    win, split = stats["win"], stats["split"]
                    assert win + split + stats["loss"] == pytest.approx(1)
                    if action == "F":
                        assert stats["main"] == pytest.approx(win + split / 2)
                    else:
                        assert win + split / 3 < stats["main"] < win + split / 2
                    assert stats["margin95"]["main"] < 0.0007
                price = sample["call"] / state["pot"]
                result = pair["folded"]
                ev = bb["hands"][hand]["ev"]
                assert (result["main"] > price) == (ev[1] > ev[0])
                if depth == 3 and action == "C" and hand == "52o":
                    assert result["main"] + result["margin95"]["main"] < price
                    assert (
                        pair["base"]["main"] - pair["base"]["margin95"]["main"] > price
                    )

@pytest.mark.parametrize(
    "depth,btn_jam,small_fold",
    [(2, 1, 0), (3, 1, 0), (4, .63, 1), (5, 0, 1)],
)
def test_moving_button_price_counts_the_sbs_actual_fold(nodes, depth, btn_jam, small_fold):
    from src.study.jam_small import profile

    data = profile(nodes, depth=depth, pusher="BTN")
    assert data.jam == f"c{depth}-BTN"
    assert data.decision == f"c{depth}-BB-BTN"
    assert data.late == [f"d{depth}-BTN-SB-2jam"]
    assert data.pot == 2 * depth + 1.5
    assert data.shoves["T8o"] == btn_jam
    assert len(data.folds) == 6
    assert data.folds[-1]["T8o"] == small_fold
    assert [seat["72o"] for seat in data.folds] == [1] * 6


@pytest.mark.parametrize("edit", [
    {"parent": "c3-CO"},
    {"line": ["F-F-F-F-F-R2", "", ""]},
    {"pot": 4.5},
])
def test_a_limp_a_different_opener_or_a_wrong_price_changes_the_final_fold(nodes, edit):
    from src.study.jam_small import profile

    key = "d3-BTN-SB-2jam"
    with pytest.raises(ValueError):
        profile(nodes | {key: nodes[key] | edit}, depth=3, pusher="BTN")


@pytest.mark.integration
def test_button_shove_needs_the_six_folds_and_a_share_of_ties():
    data = json.loads((ROOT / "content/preflop/tiny-blinds-button.json").read_bytes())
    for d in range(2, 6):
        spot = data[f"c{d}-BB-BTN"]
        assert spot["folds"] == [
            *(f"c{d}-{seat}" for seat in ("UTG", "UTG+1", "LJ", "HJ", "CO")),
            f"d{d}-BTN-SB-2jam",
        ]
        assert (spot["call"], spot["pot"]) == (d - 1, 2 * d + 1.5)
        for hand in spot["hands"].values():
            assert [s["folds"] for s in hand["steps"]] == [4, 6]
            for step in hand["steps"]:
                assert step["win"] + step["split"] + step["loss"] == pytest.approx(1)
                assert step["equity"] == pytest.approx(step["win"] + step["split"] / 2)
                assert step["equity"] == pytest.approx(
                    hand["base"] + step["composition"] + step["runout"]
                )
                assert 0 < step["margin"] < .002
    three = data["c3-BB-BTN"]["hands"]
    last = three["72o"]["steps"][-1]
    assert last["equity"] + last["margin"] < 2 / 7.5 < three["72o"]["base"]
    for hand in ("73o", "82o", "72s"):
        step = three[hand]["steps"][-1]
        assert step["equity"] - step["margin"] > 2 / 7.5
    five = data["c5-BB-BTN"]["hands"]
    high, low = (five[h]["steps"][-1] for h in ("T8o", "87o"))
    assert low["equity"] + low["margin"] < 4 / 11.5 < high["equity"] - high["margin"]
