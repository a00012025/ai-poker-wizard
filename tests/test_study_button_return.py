"""Heads-up equity after the button opens and faces a big blind shove."""

import json
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")


@pytest.fixture(scope="module")
def nodes():
    return {
        key: row
        for source in ["field-tables", "final-actions", "tournament", "lesson-actions"]
        for key, row in json.loads((ROOT / f"{source}.json").read_bytes()).items()
        if key.startswith(
            (
                "f7965-",
                "ft-7965-",
                "return-7965-",
                "t11618-",
                "bub-11618-",
                "br-t11618-",
            )
        )
    }


@pytest.mark.parametrize("icm", [False, True])
def test_blind_already_put_in_one_and_button_already_put_in_two(nodes, icm):
    from src.study.bubble_showdown import button_return_profile

    spot = button_return_profile(nodes, icm)
    assert spot.pot == 25.5
    assert nodes[spot.decision]["pot"] == 15.5
    assert spot.jam == ("bub-11618-BTN-BB-R2" if icm else "ft-7965-BTN-BB-R2")
    assert [nodes[k]["actor"] for k in spot.late] == ["SB"]
    assert len(spot.folds) == 6
    assert spot.shoves["AKo"] == (0 if icm else 1)
    assert spot.folds[-1]["K9s"] == pytest.approx(0.2071 / 0.9999 if icm else 0)


@pytest.mark.parametrize(
    ("key", "field", "value"),
    [
        ("f7965-CO", "parent", "f7965-LJ"),
        ("ft-7965-BTN-SB-R2", "line", ["F-F-F-F-F-RAI", "", ""]),
        ("ft-7965-BTN-BB-R2", "parent", "f7965-HJ"),
        ("return-7965-BTN-R2-F-R12", "pot", 19.5),
        ("return-7965-BTN-R2-F-R12", "hands", {}),
    ],
)
def test_100_percent_call_only_means_the_hand_reaches_this_exact_open(
    nodes, key, field, value
):
    from src.study.bubble_showdown import button_return_profile

    with pytest.raises(ValueError):
        button_return_profile({**nodes, key: {**nodes[key], field: value}}, False)


@pytest.mark.integration
def test_conditioning_on_six_folds_moves_k9o_below_price_but_not_k9s(nodes):
    from src.study.bubble_showdown import button_return_profile

    data = json.loads((ROOT / "content/icm/button-return-folds.json").read_bytes())
    for icm, label in enumerate(("chip", "bubble")):
        case = button_return_profile(nodes, icm)
        results = data[label]
        assert results["decision"] == case.decision
        assert results["jam"] == case.jam
        assert results["pot"] == case.pot
        assert results["call"] == 10
        assert results["batches"] * results["perBatch"] >= 1_000_000
        assert [nodes[k]["actor"] for k in results["folds"]] == [
            "UTG",
            "UTG+1",
            "LJ",
            "HJ",
            "CO",
            "SB",
        ]
        for hand in results["hands"].values():
            assert [x["folds"] for x in hand["steps"]] == [4, 6]
            for row in hand["steps"]:
                assert row["equity"] == pytest.approx(
                    hand["base"] + row["composition"] + row["runout"]
                )
                assert row["equity"] == pytest.approx(row["win"] + 0.5 * row["split"])
                assert row["win"] + row["split"] + row["loss"] == pytest.approx(1)
    price = 10 / 25.5
    suited, off = [data["chip"]["hands"][h] for h in ["K9s", "K9o"]]
    first, last = off["steps"]
    assert last["equity"] + last["margin"] < price < first["equity"] - first["margin"]
    assert price < suited["steps"][-1]["equity"]
    for h in ("88", "AKo"):
        raw = data["chip"]["hands"][h]
        exact = nodes[data["chip"]["decision"]]["hands"][h]["ev"][1]
        folded_gap = abs(raw["steps"][-1]["equity"] * 25.5 - 10 - exact)
        base_gap = abs(raw["base"] * 25.5 - 10 - exact)
        assert 0.01 < folded_gap < 0.04 < base_gap
