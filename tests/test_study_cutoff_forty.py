"""An effective 30bb all-in starts after four open folds and two later folds."""

import json
from pathlib import Path

import pytest


ROOT = Path("cloudflare/study")
JAM = "ft-7949-CO-BB-R2"
REPLY = "pair-ft-7949-CO-BB-R2-CO-R30"


@pytest.fixture(scope="module")
def nodes():
    return {
        k: n
        for f in ("field-tables", "final-actions", "lesson-actions")
        for k, n in json.loads((ROOT / f"{f}.json").read_bytes()).items()
        if k.startswith(("f7949-", "ft-7949-CO-", "pair-ft-7949-CO-",
                         "f1721", "pair-f1721", "pair-pair-f1721"))
    }


def test_four_unopened_folds_and_two_folds_after_co_each_enter_once(nodes):
    from src.study.cutoff_forty import profile

    case = profile(nodes)
    assert (case.jam, case.decision, case.pot) == (JAM, REPLY, 61.5)
    assert case.shoves["88"] == pytest.approx(0.9979)
    assert case.shoves["66"] == 0
    assert case.shoves["AQo"] == pytest.approx(0.8429)
    assert len(case.folds) == 6
    assert case.late == ["ft-7949-CO-BTN-R2", "ft-7949-CO-SB-R2"]
    for i, key in enumerate(["f7949-UTG", "f7949-UTG+1", "f7949-LJ", "f7949-HJ", *case.late]):
        row = nodes[key]["hands"]["A4o"]
        assert case.folds[i]["A4o"] == pytest.approx(row["freq"][0] / sum(row["freq"]))


@pytest.mark.parametrize(
    ("key", "wrong"),
    [
        ("ft-7949-CO-SB-R2", {"line": ["F-F-F-F-R2", "", ""]}),
        ("ft-7949-CO-BTN-R2", {"parent": "f7949-HJ"}),
        ("f7949-LJ", {"hands": {}}),
        (JAM, {"mode": "ICM"}),
        (JAM, {"stacks": [20, 50, 35, 30, 100, 25, 15, 45]}),
        (REPLY, {"pot": 48.5}),
        (REPLY, {"hands": {}}),
    ],
)
def test_only_the_effective_price_and_all_six_fold_strategies_are_valid(nodes, key, wrong):
    from src.study.cutoff_forty import profile

    with pytest.raises(ValueError):
        profile({**nodes, key: {**nodes[key], **wrong}})


@pytest.mark.integration
def test_preflop_calls_use_the_conditioned_deck_and_its_own_sampling_error():
    data = json.loads((ROOT / "content/final/cutoff-forty-folds.json").read_bytes())
    assert (data["jam"], data["decision"], data["open"]) == (JAM, REPLY, "f7949-CO")
    assert (data["call"], data["pot"]) == (28, 61.5)
    assert data["boards"] == 1_712_304
    assert data["batches"] * data["perBatch"] >= 10_000_000
    threshold = 28 / 61.5
    hands = data["hands"]
    for h in ("JTs", "QJs", "KQs", "T9s", "55", "66", "77", "88"):
        results = hands[h]
        assert [s["folds"] for s in results["steps"]] == [4, 6]
        for s in results["steps"]:
            assert s["equity"] == pytest.approx(results["base"] + s["composition"] + s["runout"])
            assert s["equity"] == pytest.approx(s["win"] + 0.5 * s["split"])
            assert 0 < s["margin"] < 0.00015
    assert hands["T9s"]["base"] > threshold
    for h in ("QJs", "T9s"):
        last = hands[h]["steps"][-1]
        assert last["equity"] + last["margin"] < threshold
    assert hands["JTs"]["steps"][-1]["equity"] > threshold
    for h in ("55", "66"):
        early, last = hands[h]["steps"]
        assert hands[h]["base"] > threshold + 0.01
        assert early["equity"] - early["margin"] > threshold
        assert last["equity"] + last["margin"] < threshold
        assert last["composition"] > 0 and last["runout"] < -0.02
    assert hands["55"]["steps"][-1]["equity"] < hands["66"]["steps"][-1]["equity"]


def test_the_opening_ace_four_tail_is_unreported_not_a_certain_fold(nodes):
    from src.study.cutoff_forty import blind_profile

    spot = blind_profile(nodes)
    assert spot.folds[-2:] == ["ft-7949-CO-BTN-R2", "ft-7949-CO-SB-R2"]
    f, c, u = spot.ranges
    assert [(k, m) for k, m in u.items() if m] == [("A4o", 0.0001)]
    assert f["A4o"] == c["A4o"] == 0
    assert c["55"] == pytest.approx(0.1995)
    assert c["66"] == pytest.approx(0.5599)
    assert c["77"] == c["88"] == 1


@pytest.mark.integration
def test_shover_replay_counts_dead_chips_on_folds_and_only_the_29bb_due_on_calls(nodes):
    data = json.loads((ROOT / "content/final/cutoff-forty-blind.json").read_bytes())
    bb = data["bb"]
    assert (bb["raise"], bb["reply"]) == ("f7949-CO", REPLY)
    assert len(bb["folds"]) == 6
    for h in ("88", "77", "AQo"):
        sample = bb["hands"][h]
        assert 0 < sample["missing"] < 0.00001
        f = sample["foldKnown"]
        assert sample["foldLower"] < f < sample["foldUpper"]
        gain = f * 4.5 + (1 - f) * (61.5 * sample["equityVsCalls"] - 29)
        # Independent uniform-deck replay agrees with the conditioned estimates.
        # The article reports a separate, larger gap to each published shove EV.
        residual = nodes[JAM]["hands"][h]["ev"][-1] - gain
        assert 0.03 < residual < 0.035
        assert sample["missing"] * 61.5 < 0.0002


@pytest.mark.parametrize(
    "table, cap, ako, small",
    [(17214, 45, 0.5193, 15), (17213, 30, 0.1047, 20)],
)
def test_both_prize_tables_use_the_bb_shove_after_a_button_and_small_blind_fold(
    nodes, table, cap, ako, small
):
    from src.study.cutoff_forty import profile

    case = profile(nodes, table)
    assert case.jam == f"pair-f{table}-CO-BB-R2-F-F"
    assert case.decision == f"pair-{case.jam}-CO-R{cap}"
    assert case.pot == 2 * cap + 1.5
    assert case.shoves["AKo"] == pytest.approx(ako)
    assert case.shoves["88"] == case.shoves["AQo"] == 0
    assert len(case.folds) == 6
    assert nodes[case.late[1]]["depth"] == small
    assert case.folds[-1]["K9o"] == 1
    assert case.folds[-1]["KJo"] == pytest.approx(0 if small == 15 else 0.9781)


@pytest.mark.parametrize(
    ("suffix", "wrong"),
    [
        ("UTG", {"unit": "bb"}),
        ("CO", {"stage": "BUBBLE152PT"}),
        ("BB", {"gametype": "MTTGeneral_ICMPKO8m1000PTFT"}),
        ("BB", {"mode": "ChipEV"}),
        ("SB", {"parent": "f17213-CO"}),
        ("BB", {"stacks": [20, 50, 35, 30, 100, 25, 15, 45]}),
        ("CO", {"hands": {}}),
    ],
)
def test_final_table_cannot_import_a_bubble_pko_or_chipev_strategy(nodes, suffix, wrong):
    from src.study.cutoff_forty import profile

    k = {"BB": "pair-f17213-CO-BB-R2-F-F", "SB": "pair-f17213-CO-SB-R2-F"}.get(
        suffix, f"f17213-{suffix}"
    )
    with pytest.raises(ValueError):
        profile({**nodes, k: {**nodes[k], **wrong}}, 17213)


@pytest.mark.integration
def test_six_fold_final_table_estimates_keep_ties_separate_from_win_and_loss(nodes):
    data = json.loads((ROOT / "content/final/cutoff-forty-icm.json").read_bytes())
    assert set(data) == {"17213", "17214"}
    for table, cap in (("17214", 45), ("17213", 30)):
        d = data[table]
        assert (d["call"], d["pot"]) == (cap - 2, 2 * cap + 1.5)
        assert d["batches"] * d["perBatch"] >= 10_000_000
        assert nodes[d["decision"]]["mode"] == "ICM"
        for h in ("AKo", "AQs", "AQo", "TT", "88", "77", "66", "JTs"):
            result = d["hands"][h]
            assert [s["folds"] for s in result["steps"]] == [4, 6]
            for s in result["steps"]:
                assert s["equity"] == pytest.approx(s["win"] + 0.5 * s["split"])
                assert s["win"] + s["split"] + s["loss"] == pytest.approx(1)
                assert 0 < s["margin"] < 0.00015
    assert data["17214"]["hands"]["AKo"]["steps"][-1]["split"] > 0.5
    assert data["17213"]["hands"]["AQs"]["steps"][-1]["equity"] > 0.5
    assert data["17214"]["hands"]["AQs"]["steps"][-1]["equity"] < 0.4
