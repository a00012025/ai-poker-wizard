"""Directional ICM data must stay bound to the selected tournament stacks."""

import pytest

from src.post_session.pressure import icm_pressure


FAMILY = {
    "name": "MTTGeneral_ICMPKO8m1000PTBUBBLE152PT",
    "players": 8,
    "info": {"format": "icm", "ante": .125, "tournament_type": "pko",
             "tournament_phase": "BUBBLELATE", "players_remaining": 152, "tournament_players": 1000},
}
STACKS = ["100.125", "35.125", "50.125", "15.125", "30.125", "25.125", "20.125", "45.125"]
MODE = {"stacks": STACKS, "info": {"all_stacks": STACKS + ["10.125"] * 144,
                                 "bounties": [350, 125, 175, 50, 125, 100, 75, 150]}}


def _row(hero, villain, bf, premium):
    return {"position": hero, "versus_positions": [
        {"position": hero, "bubble_factor": -1, "risk_premium": -1},
        {"position": villain, "bubble_factor": bf, "risk_premium": premium},
    ]}


def test_pko_pair_preserves_negative_risk_premium_and_reverse_direction():
    data = {
        "players": [{"position": "UTG+1", "stack": "35.125", "bounty": "125"},
                    {"position": "UTG", "stack": "100.125", "bounty": "350", "bounty_in_bb": "14.811"}],
        "bounty_power": .04231732776617954,
        "bubble_factors": [_row("UTG+1", "UTG", 1.5, .1),
                           _row("UTG", "UTG+1", .8470691348325912, -.04139825150109222)],
    }
    result = icm_pressure(data, FAMILY, MODE, "UTG", "UTG+1")
    assert result["status"] == "ok"
    forward, reverse = result["matrix"]
    assert forward == {"hero": "UTG", "villain": "UTG+1", "coverage": "covers",
                       "bubble_factor": .8470691348325912, "risk_premium": -.04139825150109222}
    assert reverse["hero"] == "UTG+1" and reverse["risk_premium"] == .1
    assert reverse["coverage"] == "covered_by"
    assert result["bounty_power"] == data["bounty_power"]
    assert result["players"]["UTG"] == {"stack_bb": 100, "bounty": 350, "bounty_in_bb": 14.811}
    assert result["players"]["SB"]["bounty"] == 75
    field = result["field"]
    assert field["players_remaining"] == field["stacks"]["count"] == 152
    assert field["stacks"]["median_bb"] == 10 and field["stacks"]["max_bb"] == 100


HU = {"players": 2, "info": {"ante": .125, "format": "icm", "players_remaining": 2}}
EQUAL = {"stacks": ["10.125", "10.125"], "info": {}}


@pytest.mark.parametrize(("hero", "expected"), [(None, ["SB", "BB"]), ("BB", ["BB"])])
def test_full_matrix_and_hero_slice_exclude_diagonal(hero, expected):
    data = {"bubble_factors": [_row("SB", "BB", 1, 0), _row("BB", "SB", 1, 0)]}
    result = icm_pressure(data, HU, EQUAL, hero)
    assert result["status"] == "ok"
    assert [row["hero"] for row in result["matrix"]] == expected
    assert all(row["coverage"] == "equal" and row["risk_premium"] == 0 for row in result["matrix"])
    assert result["players"]["BB"]["bounty"] is None
    assert result["field"]["stacks"] is None


@pytest.mark.parametrize(("hero", "villain"), [("SB", "SB"), (None, "SB"), ("CO", None), ("SB", "BTN")])
def test_invalid_seats_do_not_return_full_matrix(hero, villain):
    assert icm_pressure({}, HU, EQUAL, hero, villain)["status"] == "invalid_position"


@pytest.mark.parametrize("premium", [None, -1, float("nan")])
def test_incomplete_pressure_is_explicit_and_never_imputed(premium):
    data = {"bubble_factors": [_row("SB", "BB", 1, 0), _row("BB", "SB", 1, premium)]}
    result = icm_pressure(data, HU, EQUAL)
    assert result["status"] == "partial"
    assert result["missing_pairs"] == [{"hero": "BB", "villain": "SB"}]
    assert len(result["matrix"]) == 1


def test_reject_pressure_for_other_table_stacks():
    data = {"players": [{"position": "SB", "stack": "100.125"}],
            "bubble_factors": [_row("SB", "BB", 1, 0)]}
    assert icm_pressure(data, HU, EQUAL, "SB")["status"] == "stack_mismatch"


def test_same_stacks_with_different_bounties_do_not_share_pressure():
    data = {"players": [{"position": "UTG", "stack": "100.125", "bounty": "125"}],
            "bubble_factors": [_row("UTG", "UTG+1", 1.07, .017)]}
    assert icm_pressure(data, FAMILY, MODE, "UTG", "UTG+1")["status"] == "bounty_mismatch"


@pytest.mark.parametrize("stacks", [[], ["10.125"], ["nan", "9.125"]])
def test_invalid_stack_configuration_cannot_assign_coverage(stacks):
    assert icm_pressure({}, HU, {"stacks": stacks})["status"] == "invalid_solution"
