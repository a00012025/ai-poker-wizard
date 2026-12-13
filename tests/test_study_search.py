"""Subscribed MTT library matching with provider-shaped offline examples."""

import pytest

from src.post_session.solution_search import (
    SolutionSearch, find_mode, mode_spot, search_solver_solutions,
)


def family(name, players, *modes, **info):
    return {"format": "MTT", "variant": "NLHOLDEM", "players": players, "name": name,
            "info": {"ante": .125, "format": "chipev", **info}, "game_modes": list(modes)}


def mode(identifier, *stacks, depth="20.125", **info):
    return {"id": identifier, "depth": depth, "stacks": list(stacks) or None,
            "is_subscribed": True, "info": info}


@pytest.mark.parametrize("players,name", [
    (3, "MTTGeneral_3m"), (4, "MTTGeneral_4m"), (5, "MTTGeneral_5m"),
    (6, "MTT6mSimple"), (7, "MTTGeneral_7m"), (8, "MTTGeneral_8m"), (9, "MTTGeneralV2"),
])
def test_native_seat_count_and_order_round_trip(players, name):
    raw = [f"{i}.125" for i in range(20, 20 + players)]
    catalog = [family(name, players, mode(77, *raw, postflop_players=0))]
    query = SolutionSearch(players=players, solution_size="single")
    row, = search_solver_solutions(catalog, query)["solutions"]
    assert len(row["positions"]) == players
    assert row["stacks_bb"]["BB"] == 19 + players
    assert row["spot"]["gametype"] == name
    assert row["spot"]["stacks"] == "-".join(raw)
    assert row["spot"]["mode_id"] == 77
    assert mode_spot(*find_mode(catalog, 77)) == row["spot"]
    assert not search_solver_solutions(catalog, SolutionSearch(players=2))["solutions"]


@pytest.mark.parametrize("name,size", [("MTTHUGeneral", "multi"), ("MTTHUGeneralSimpleAI", "single")])
def test_hu_half_blind_depths_without_stack_strings(name, size):
    catalog = [family(name, 2, mode(1), mode(2, depth="14.625"), format="hu")]
    result = search_solver_solutions(catalog, SolutionSearch(
        players=2, effective_bb=14.5, solution_size=size, limit=1))
    assert result["matched_count"] == 2
    row, = result["solutions"]
    assert row["positions"] == ["SB", "BB"]
    assert row["spot"]["solver_depth"] == 14.625
    assert row["spot"]["effective_bb"] == 14.5 and row["spot"]["stacks"] == ""


def test_search_and_direct_id_lookup_share_visibility_and_subscription_rules():
    catalog = [
        family("MTTGeneral", 8, mode(1, hidden=True), mode(2) | {"is_subscribed": False}),
        family("MTTGeneral", 8, mode(3), hidden=True),
        family("MTTGeneral", 8, mode(4)) | {"variant": "PLO"},
        family("MTTGeneral", 8, mode(5)) | {"format": "Cash"},
        family("MTTGeneral", 8, mode(6, "20.125")),
        family("MTTGeneral", 8),
    ]
    result = search_solver_solutions(catalog, SolutionSearch())
    assert result["status"] == "no_solution" and not result["solutions"]
    assert all(find_mode(catalog, i) is None for i in range(1, 7))


def test_limp_variant_cannot_be_silently_swapped_at_same_depth():
    catalog = [family("MTTGeneral", 8, mode(1), variant="with_limps"),
               family("MTTMRonlyGeneral", 8, mode(2), variant="no_limps")]
    result = search_solver_solutions(catalog, SolutionSearch(limps=False))
    row, = result["solutions"]
    assert row["spot"]["gametype"] == "MTTMRonlyGeneral"


def test_known_seat_cover_and_signed_deltas_rank_nearest_preserving_match_first():
    catalog = [family("MTTGeneral_3m", 3,
                      mode(1, "20.125", "20.125", "20.125", stacks_type="SYMMETRIC"),
                      mode(2, "30.125", "17.125", "11.125", stacks_type="ASYMMETRIC_FAR"))]
    query = SolutionSearch(players=3, target_stacks={"BTN": 21, "BB": 19})
    first, second = search_solver_solutions(catalog, query)["solutions"]
    assert first["spot"]["mode_id"] == 2
    assert first["stack_delta_bb"] == {"BTN": 9, "BB": -8}
    assert first["cover_mismatches"] == [] and second["cover_mismatches"] == [["BTN", "BB"]]
    assert search_solver_solutions(catalog, SolutionSearch(players=3, stack_type="far"))["matched_count"] == 1
    with pytest.raises(ValueError):
        SolutionSearch(players=3, target_stacks={"CO": 20})


def test_pko_stage_field_and_bounties_are_preserved_together():
    settings = dict(format="icm", tournament_type="pko", tournament_players=1000,
                    tournament_phase="BUBBLELATE", players_remaining=152)
    config = mode(11944, "100.125", "35.125", "50.125", "15.125", "30.125", "25.125",
                  "20.125", "45.125", depth="100.125", avg_stack=40,
                  bounties=[350, 125, 175, 50, 125, 100, 75, 150])
    name = "MTTGeneral_ICMPKO8m1000PTBUBBLE152PT"
    catalog = [family(name, 8, config, **settings),
               family(name, 8, config, **(settings | {"tournament_players": 200})),
               family(name, 8, config, **(settings | {"tournament_phase": "FT"})),
               family(name.replace("PKO", ""), 8, config, **(settings | {"tournament_type": "regular"}))]
    query = SolutionSearch(format="pko", tournament_players=1000, phase="near_bubble")
    row, = search_solver_solutions(catalog, query)["solutions"]
    assert row["spot"]["solver_depth"] == 100.125 and row["spot"]["effective_bb"] == 40
    assert row["spot"]["icm_requested_percent"] == 15.2
    assert row["bounties"]["BB"] == 150
    assert row["stacks_bb"]["CO"] == 30


def test_real_event_is_opt_in_not_a_generic_ft():
    catalog = [family("MTTGeneral_ICM3mWSOP2022EVENT7010000FT", 3,
                      mode(1, "20.125", "15.125", "25.125"),
                      format="icm", tournament_phase="FT", tournament_name="WSOP-2022-EVENT70-10000")]
    args = dict(format="icm", players=3, phase="FT")
    assert not search_solver_solutions(catalog, SolutionSearch(**args))["solutions"]
    result = search_solver_solutions(catalog, SolutionSearch(**args, event="wsop"))
    assert result["solutions"][0]["event"] == "WSOP-2022-EVENT70-10000"


def test_requested_depth_prefers_equal_stacks_over_same_average():
    catalog = [family("MTTGeneralV2", 9,
                      mode(2014, "24.125", "27.125", "20.125", "16.125", "14.125", "22.125",
                           "26.125", "13.125", "18.125", avg_stack=20, depth="24.125"),
                      mode(2121, *(["20.125"] * 9), avg_stack=20))]
    result = search_solver_solutions(catalog, SolutionSearch(players=9, effective_bb=20, limit=1))
    assert result["solutions"][0]["spot"]["mode_id"] == 2121


def test_pko_comparison_uses_only_supplied_bounties_and_omits_missing_values():
    stacks = ["20.125", "40.125", "15.125"]
    catalog = [family("MTTGeneral_ICMPKO3m1000PTFT", 3,
                      mode(1, *stacks), mode(2, *stacks, bounties=[50, 100, 100]),
                      mode(3, *stacks, bounties=[100, 125, 150]),
                      format="icm", tournament_type="pko", tournament_phase="FT")]
    query = SolutionSearch(players=3, format="pko", phase="FT", target_bounties={"BB": 145})
    first, other = search_solver_solutions(catalog, query)["solutions"]
    assert first["bounty_delta"] == {"BB": 5} and other["bounty_delta"] == {"BB": -45}
    with pytest.raises(ValueError):
        SolutionSearch(format="icm", target_bounties={"BB": 145})


def test_partial_stack_fit_measures_only_known_seats_and_flags_broken_ties():
    catalog = [family("MTTGeneral_3m", 3, mode(1, "20.125", "80.125", "25.125"))]
    row, = search_solver_solutions(catalog, SolutionSearch(
        players=3, target_stacks={"BTN": 20, "BB": 20}))["solutions"]
    assert row["stack_fit"] == {"known_seats": 2, "unknown_positions": ["SB"],
                                "mean_absolute_bb": 2.5, "max_absolute_bb": 5,
                                "mean_absolute_fraction": .125}
    assert row["cover_mismatches"] == [["BB", "BTN"]]
