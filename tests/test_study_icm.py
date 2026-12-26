from copy import deepcopy

import pytest

from src.study.icm import configuration, table_summary


def field_example():
    seats = ['16.125', '24.125', '16.125', '50.125', '12.125', '14.125', '4.125', '4.125']
    return {
        "name": "MTTGeneral_ICM8m1000PTBUBBLE152PT",
        "players": 8,
        "info": {
            "tournament_players": 1000, "players_remaining": 12, "ante": .125,
            "tournament_data": {"tournament_structure": {"id": "regular"}},
        },
        "game_modes": [{
            "id": 11, "is_subscribed": True, "stacks": seats,
            "info": {"stacks_type": "ASYMMETRIC_FAR",
                     "all_stacks": seats + ["3.99", "4.125", "2.90", "16.125"]},
        }],
    }


def test_off_table_comparison_removes_each_seat_once_and_uses_the_prefold_ante():
    from src.study.icm import bubble_fields

    row = bubble_fields([field_example()], {"t11"})["t11"]
    assert row["outside"] == 4
    assert row["shorter"] == [3, 4, 3, 4, 3, 3, 2, 2]
    assert row["shortest"] == [2.9, 3.99, 4.125, 16.125]
    assert row["underThree"] == 1


def test_reject_unknown_stacks_or_a_different_payout_schedule():
    from src.study.icm import bubble_fields

    family = field_example()
    broken = deepcopy(family)
    broken["game_modes"][0]["info"]["all_stacks"][3] = "5.0"
    with pytest.raises(ValueError):
        bubble_fields([broken], {"t11"})
    other = deepcopy(family)
    other["game_modes"][0]["id"] = 12
    other["info"]["tournament_data"]["tournament_structure"]["id"] = "turbo"
    with pytest.raises(ValueError):
        bubble_fields([family, other], {"t11", "t12"})
    with pytest.raises(ValueError):
        bubble_fields([family], {"t11", "t12"})


def test_ordered_pairs_do_not_mirror_or_fill_unknown_risk():
    family = {
        "name": "MTTGeneral_ICM8m1000PTFT",
        "players": 8,
        "info": {
            "format": "icm",
            "players_remaining": 8,
            "tournament_phase": "FT",
            "tournament_players": 1000,
        },
    }
    mode = {"id": 1, "stacks": ["30.125"] * 8, "info": {"stacks_type": "SYMMETRIC"}}
    table = configuration(family, mode)
    data = {
        "bubble_factors": [
            {
                "position": "BB",
                "versus_positions": [
                    {"position": "UTG", "bubble_factor": 1.4, "risk_premium": 0.08}
                ],
            }
        ]
    }
    summary = table_summary(table, data, family, mode)
    assert summary["bf"][56] == 1.4 and summary["rp"][56] == 0.08
    assert summary["bf"][7] is None and summary["bf"][0] is None
    assert summary["stacks"] == [30] * 8
    assert table["track"] == "equal"


def test_trajectory_keeps_all_seats_fixed_through_the_three_bubble_stages():
    import json
    from pathlib import Path

    from src.study.icm import prefix

    tables = json.loads(Path("cloudflare/study/icm.json").read_text())
    for track in ("equal", "near", "far"):
        group = [t for t in tables if t["track"] == track]
        assert len({tuple(t["stacks"]) for t in group}) == 1
        assert {t["remaining"] for t in group} == {
            750,
            500,
            250,
            180,
            160,
            152,
            100,
            50,
            24,
            16,
            8,
        }
    assert {
        prefix(t)
        for t in tables
        if t["track"] == "equal" and t["remaining"] in (152, 250, 8)
    } == {"i15", "i25", "ift"}


def test_open_jam_and_minraise_defenses_use_actual_tournament_sizes():
    from src.study.icm import openings

    n = {
        "actions": [
            {"code": "F", "freq": 0.6, "jam": False},
            {"code": "R2", "freq": 0.3, "jam": False},
            {"code": "R20", "freq": 0.1, "jam": True},
        ]
    }
    assert list(openings(n)) == [("", "R2"), ("-jam", "R20")]


def test_chip_comparison_requires_identical_ordered_stacks_not_just_the_average():
    from src.study.icm import benchmarks

    row = {
        "track": "far",
        "id": "tABC",
        "remaining": 8,
        "stage": "FT",
        "field": 1000,
        "shape": "ASYMMETRIC_FAR",
        "stacks": [45, 50, 35, 25, 40, 20, 10, 15],
    }
    stacks = [str(d + 0.125) for d in row["stacks"]]
    mode = {"stacks": stacks, "is_subscribed": True, "info": {}}
    family = {"name": "MTTGeneral_8m", "players": 8, "info": {}, "game_modes": [mode]}
    assert next(iter(benchmarks([row], [family])))["gametype"] == "MTTGeneral_8m"
    assert not list(benchmarks([dict(row, stacks=row["stacks"][::-1])], [family]))
