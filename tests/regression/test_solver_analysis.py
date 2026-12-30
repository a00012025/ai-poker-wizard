"""Solver action walking and multiway node selection."""

import pytest

from src.solver.analyze_hand import analyze_hand_full
from tests.regression.solver_hands import (
    analyze,
    hand,
    offline_analyzer,
    options,
    street,
)


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("cards,flop,turn,bet,key", [
    ("66", "Js6h5s", "Kc", ("CO", "R6.6", 6.6), None),
    ("AKs", "As7d2c", "Tc", ("CO", "X"), "cards"),
])
def test_chip_ev_multi_street(cards, flop, turn, bet, key):
    result = analyze(
        "CO", cards, 30, "F-F-F-F-R2-F-F-C",
        street(flop, ("BB", "X"), ("CO", "R2", 2.), key=key),
        street(turn, ("BB", "X"), bet, key=key),
    )
    assert result["solutions"][0] is not None
    assert result["hero_position"] == "CO"
    assert result["hero_hand"] == cards
    assert not result["is_icm"] and not result["stacks"]
    assert {"flop", "turn"} <= result["street_states"].keys()
    compact = result["text_compact"]
    assert all(token in compact for token in ("Flop:", "Turn:", "🎯"))
    assert "Preflop" in result["text"] and "Flop" in result["text"]


@pytest.mark.gtow
@pytest.mark.integration
def test_chip_ev_3way_cold_call_fallback():
    result = analyze("HJ", "K9s", 100, "F-F-F-R2-R6-F-F-C-C", players=8)
    assert result["hero_spots"][1]["street"] == "preflop"
    assert result["solutions"][1] is not None
    assert "cold caller" in result["text"].lower()


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("case,header", [
    pytest.param(hand(
        "SB", None, "F-F-F-F-R2.1-R7-F-R18-C",
        street("4dKc9h", ("SB", "X"), ("BTN", "R12", 12.), ("SB", "F")),
        players=7, hero_hand="TsTc", hero_starting_stack=20.4,
    ), "Facing 4-bet", id="H3427"),
    pytest.param(hand(
        "UTG", 23.4, "R2-F-F-F-F-R5-F-C",
        street("5dTc9d", ("SB", "R3.5", 3.5), ("UTG", "C", 3.5)),
        street("4d", ("SB", "R18.9", 18.9), ("UTG", "F")),
        players=7, hero_hand="QsTs", hero_starting_stack=23.4,
        player_stacks=[41.9, 6.7, 57.7, 18.9, 28.7, 16.4, 14.9],
    ), "Facing 3-bet", id="H3431"),
])
def test_seven_max_reraise_uses_hero_call_node(case, header):
    result = analyze_hand_full(case)
    facing = result["hero_spots"][1]
    assert facing["street"] == "preflop" and facing["taken_code"] == "C"
    assert result["solutions"][1] is not None
    compact = result["text_compact"]
    assert header in compact and "Hero call" in compact
    if case["hero_position"] == "UTG":
        assert facing["solver_hero_pos"] == "UTG+1"
        prefix = facing["params"]["preflop_actions"]
        assert "R7.1" in prefix and not prefix.endswith("-C")
        assert "此手牌 0% 到達此節點" not in compact
        assert "cold call" not in result["text"].lower()


@pytest.mark.integration
@pytest.mark.parametrize("live", [False, pytest.param(True, marks=pytest.mark.gtow)])
def test_preflop_pending_facing_allin_uses_allin_effective_depth(monkeypatch, live):
    analyze = analyze_hand_full if live else offline_analyzer(monkeypatch)
    result = analyze(hand(
        "UTG", 37.8, "R2-F-F-AI19.9-F-F-F-F", hero_hand="6s6c", hero_starting_stack=39.3,
        player_stacks=[17.9, 30.8, 6.4, 10.9, 9.1, 25.7, 71.9, 37.3],
    ))
    preflop_spots = result["hero_spots"]
    assert preflop_spots[0]["params"]["gametype"] == "MTTGeneral"
    assert preflop_spots[1]["params"]["gametype"] == "MTTMRonlyGeneral"
    if not live:
        return
    compact = result["text_compact"]
    assert "6♠️6☘️" in compact and "6♠️6☘️" in result["text"]
    assert "20bb" in compact and "Facing all-in" in compact
    assert result["solutions"][1] is not None
    assert preflop_spots[0]["params"]["depth"] == 40.125
    assert preflop_spots[1]["params"]["depth"] == 20.125
    caveat = preflop_spots[1]["depth_caveat"]
    assert "20bb" in caveat and "40bb" in caveat and caveat in compact
    assert "RAI" in preflop_spots[1]["params"]["preflop_actions"]


@pytest.mark.parametrize("stack,expected", [
    (32, 30.125), (50, 50.125), (7, 7.125), (3.2, 3.125), (100, 100.125), (15, 14.125),
])
def test_chip_ev_depth_mapping(stack, expected):
    from src.gtow.api import nearest_depth

    assert nearest_depth(stack) == expected


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("position,cards,line,villain,streets", [
    ("BB", "ATo", "R2-F-F-F-F-F-C-C", "UTG", [
        street("JsTc3h", ("SB", "X"), ("BB", "X"), ("UTG", "R2", 2.), ("SB", "F"), ("BB", "C")),
        street("6c", ("BB", "X"), ("UTG", "R5", 5.), ("BB", "F")),
    ]),
    ("SB", "AcTc", "F-F-F-R2-F-F-C-C", "HJ", [
        street("Td4h4c", ("SB", "X"), ("BB", "X"), ("HJ", "R2", 2.),
               ("SB", "R6", 6.), ("BB", "F"), ("HJ", "F")),
    ]),
])
def test_three_way_flop_keeps_solver_after_fold(position, cards, line, villain, streets):
    result = analyze(position, cards, 30, line, *streets)
    assert "多人底池" in result["text"] and villain in result["text"]
    assert "Flop" in result["text"]
    assert any(sol for spot, sol in zip(result["hero_spots"], result["solutions"]) if spot["street"] == "flop")


@pytest.mark.gtow
@pytest.mark.integration
def test_multiway_check_raise_then_unsized_shove():
    result = analyze(
        "UTG+1", "9h9c", 20, "F-R2-F-F-F-C-F-C",
        street("6s7h6h", ("BB", "X"), ("UTG+1", "R", 2.5), ("BTN", "F"),
               ("BB", "R", 8.7), ("UTG+1", "C")),
        street("3c", ("BB", "AI"), ("UTG+1", "C")),
    )
    assert "多人底池" in result["text"]
    assert "RAI" not in result["final_actions"]["flop_actions"]
    assert any(sol for spot, sol in zip(result["hero_spots"], result["solutions"]) if spot["street"] == "flop")
    # GTOW can return 204 on this terminal node. Never replace the shove with a check.
    turn = next(spot for spot in result["hero_spots"] if spot["street"] == "turn")
    assert turn["params"]["turn_actions"] == "RAI"
    assert result["final_actions"]["turn_actions"] == "RAI-C"


@pytest.mark.parametrize("hero,depth,line,streets", [
    ("SB", 10, "F-R2-C-F-F-F-AI10-F", []),  # No flop to simplify.
    ("BTN", 30, "R2-F-F-F-C-R5.5-F-F-C-F", [street("7d5d4s", ("UTG", "X"), ("BTN", "X"))]),
])
def test_multiway_without_a_multiway_flop_keeps_real_node(hero, depth, line, streets):
    from src.hands.multiway import _simplify_multiway

    case = hand(hero, depth, line, *streets)
    assert _simplify_multiway(case, hero, "MTTGeneral", depth + .125) == (line, depth + .125, "", None)


def test_h2890_rematch_stale_bet_before_next_street():
    from src.solver.recovery import rematch_actions

    def lookup(**params):
        assert params["depth"] == 35.125
        if params["board"] == "Ts8d8h":
            assert params["flop_actions"] == ""
            grid = options(("X", 0, None), ("R5", 5, .25), ("R10", 10, .5))
        else:
            assert params["flop_actions"] == "R5-C"
            grid = options(("R8", 8, .25))
        return {"next_actions": {"available_actions": grid}}

    params = dict(gametype="MTTGeneral", depth=35.125, preflop_actions="F-F-F-R2.2-F-F-R8.3-F-C",
                  flop_actions="R4.25-C", turn_actions="R7")
    assert rematch_actions(params, ["Ts8d8h", "Ts8d8hAs"], lookup) == {
        "flop_actions": "R5-C", "turn_actions": "R8", "river_actions": "",
    }


@pytest.mark.gtow
@pytest.mark.integration
def test_chip_ev_percentage_size_analysis():
    result = analyze(
        "BB", "J9o", 30, "F-R2-F-F-F-F-F-C",
        street("2h8cTc", ("BB", "X"), ("UTG+1", "R", 40), ("BB", "C")),
        street("7s", ("BB", "X"), ("UTG+1", "R", 50), ("BB", "C")),
        street("9h", ("BB", "X"), ("UTG+1", "X")),
    )
    assert {"flop", "turn", "river"} <= result["street_states"].keys()
    for key in ("flop_actions", "turn_actions"):
        assert "RAI" not in result["final_actions"][key]


@pytest.mark.parametrize("price, label", [(1, "Limp"), (2, "Call")])
def test_h3471_preflop_labels_distinguish_limp_from_call_and_actual_open(price, label):
    from src.hands.report import _taken_action_label
    from src.solver.gto_formatter import _action_label

    solution = {
        "game": {"current_street": {"type": "preflop"}},
        "action_solutions": [{"action": {"code": "C", "betsize": price}},
                             {"action": {"code": "R2", "betsize_by_pot": 0.29}}],
    }
    assert _action_label("C", solution) == label
    prefix = "F-F-F" if price == 1 else "F-F-R2"
    spot = {"street": "preflop", "params": {"preflop_actions": prefix}}
    assert _taken_action_label("C", solution, spot) == label.lower()
    if price == 1:
        assert _taken_action_label("R2", solution, spot) == "open raise 29% pot"


@pytest.mark.gtow
@pytest.mark.integration
def test_h2873_turn_AA_is_bet_not_check():
    result = analyze(
        "HJ", "Kd4d", 30, "F-F-F-R2-F-F-F-C",
        street("5cJcTd", ("BB", "X"), ("HJ", "R2.5", 2.5), ("BB", "C")),
        street("8d", ("BB", "X"), ("HJ", "R8.5", 8.5), ("BB", "F")),
        players=8,
    )
    turn = next(solution for spot, solution in zip(result["hero_spots"], result["solutions"])
                if spot["street"] == "turn" and solution)
    hj = next(p for p in turn["players_info"] if p["player"]["position"] == "HJ")
    freqs = hj["simple_hand_counters"]["AA"]["actions_total_frequencies"]
    assert freqs.get("X", 0) < .10
    assert sum(freq for code, freq in freqs.items() if code.startswith("R")) > .85


@pytest.mark.gtow
@pytest.mark.integration
def test_missing_solver_data_explains_rare_line():
    result = analyze(
        "UTG+1", "9h9c", 22, "F-R2-F-F-F-C-F-C",
        street("6s7h6h", ("BB", "X"), ("UTG+1", "R2.5", 2.5), ("BB", "R8.7", 8.7), ("UTG+1", "C")),
        street("3c", ("BB", "AI", 9.3), ("UTG+1", "C")),
    )
    text = result["text"]
    # Turn should explain why no solver data (hero's rare flop call)
    assert "無 solver 數據" not in text, "Should explain instead of generic message"
    assert "solver 未計算" in text, "Should mention solver gap due to rare line"
    assert "All-in" in text, "Should mention GTO recommended action"


_H3511_STREETS = [
    street("9sJcQh", ("BB", "X"), ("LJ", "X"), ("CO", "X"), ("BTN", "X")),
    street("Th", ("LJ", "R", 2.6), ("CO", "F"), ("BTN", "C"), ("BB", "F")),
    street("Ac", ("LJ", "X"), ("BTN", "X")),
]


@pytest.mark.parametrize("line,hero,streets,expected", [
    ("F-F-R2-C-C-F-F-C", "BTN", _H3511_STREETS, "F-F-R2-F-C-C-F-C"),
    ("F-F-R2-F-C-C-F-C", "BTN", _H3511_STREETS, "F-F-R2-F-C-C-F-C"),
    # A bet can hide folds. Keep BTN even though only BB and UTG+1 appear.
    ("F-F-F-F-F-C-F-C", "UTG+1", [
        street("6s7h6h", ("BB", "X"), ("UTG+1", "R", 2.5), ("BB", "R", 8.7)),
    ], "F-C-F-F-F-C-F-C"),
])
def test_reconcile_flop_participants(line, hero, streets, expected):
    from src.hands.multiway import _reconcile_preflop_with_streets
    from src.hands.position_constants import POSITION_ORDER

    assert _reconcile_preflop_with_streets(line, streets, hero, POSITION_ORDER) == (expected, line != expected)


@pytest.mark.gtow
@pytest.mark.integration
def test_h3511_multiway_postflop_has_solver_data_and_overcall_preflop():
    result = analyze("BTN", "6h7h", 60, "F-F-R2-C-C-F-F-C", *_H3511_STREETS, players=8)
    assert all(result["solutions"])
    spots = result["hero_spots"]
    assert {spot["street"] for spot in spots} == {"preflop", "flop", "turn", "river"}
    assert spots[0]["params"]["preflop_actions"].endswith("-F-C")


@pytest.mark.integration
@pytest.mark.parametrize("table,line,depth,cards", [
    ({"players_at_table": 6}, "F-F-F-R2-F-C", 30, "AKs"),
    ({"num_players": 7}, "F-F-F-F-R2.0-F-C", 51.8, "AcJh"),
    ({}, "F-F-F-F-F-R2-F-C", 30, "AKs"),
])
def test_bb_defends_against_btn_in_eight_seat_tree(monkeypatch, table, line, depth, cards):
    case = hand("BB", depth, line, players=None, hero_hand=cards, **table)
    result = offline_analyzer(monkeypatch)(case)
    # A misplaced open still has a valid solution, but for the wrong seat.
    prefix = result["hero_spots"][0]["params"]["preflop_actions"].split("-")
    assert prefix[:5] == ["F"] * 5 and prefix[5].startswith("R") and prefix[6:] == ["F"]


@pytest.mark.integration
def test_incomplete_preflop_defaults_to_eight_seats(monkeypatch):
    case = hand("SB", 25, "F-R2-F-F-C-F", hero_hand="88", players=None)
    result = offline_analyzer(monkeypatch)(case)
    assert result["hero_spots"][0]["params"]["preflop_actions"] == "F-R2-F-F-C-F"


@pytest.mark.integration
def test_no_hero_hand_empty_flop_returns_range_strategy(monkeypatch):
    """A board-only range question queries the street root, not zero spots."""
    from src.solver import analyze_hand as ah

    actions = options(("X", 0, None), ("R7.3", 7.3, .25), ("R14.55", 14.55, .5))
    for row, frequency, combos in zip(actions, (.001, .566, .433), (.1, 34, 26), strict=True):
        row.update(total_frequency=frequency, total_combos=combos)
    counters = {
        cards: {"actions_total_frequencies": {code: 1.0}, "actions_total_combos": {code: n}}
        for cards, code, n in (("AA", "R7.3", 6), ("AKs", "R14.55", 4))
    }
    flop_solution = {
        "game": {"active_position": "BB", "board": "Ks9s2c", "pot": "29.1",
                 "bet_display_name": "BET", "current_street": {"type": "FLOP"}},
        "action_solutions": actions,
        "players_info": [{"player": {"position": "BB"}, "simple_hand_counters": counters}],
    }
    analyze = offline_analyzer(monkeypatch)
    monkeypatch.setattr(ah, "get_spot_solution", lambda **p: flop_solution if p.get("board") == "Ks9s2c" else None)
    result = analyze(hand("BB", 60, "F-F-R2-F-C-C-F-R11-F-F-C", street("Ks9s2c"),
                          hero_hand="AA", no_hero_hand=True))
    assert result["no_hero_hand"] and result["hero_hand"] == ""
    assert "Hero: BB" in result["text"] and "Hero: BB AA" not in result["text"]
    assert "♠ BB |" in result["text_compact"] and "🎯" not in result["text_compact"]
    assert "牌型" not in result["text"]
    assert result["hand"]["hero_hand"] == ""
    flop_spot, = [spot for spot in result["hero_spots"] if spot["street"] == "flop"]
    assert flop_spot["solver_hero_pos"] == "BB"
    flop = flop_spot["params"]
    assert flop["board"] == "Ks9s2c" and flop["flop_actions"] == ""
    bet_line = next(line for line in result["text"].splitlines() if "BET 7.3" in line)
    assert "25% pot" in bet_line and "56.6%" in bet_line
    assert "AA" in result["text"] and "AKs" in result["text"]


def test_rare_bet_retry_only_replaces_hero_action():
    """After a depth change, R2 cannot be substituted into a re-mapped R20."""
    from src.solver.recovery import _retry_rare_bet

    previous = {"street": "flop", "taken_code": "R2", "params": {"flop_actions": "X"}}
    solution = {"players_info": [{
        "player": {"position": "CO"},
        "simple_hand_counters": {"AA": {"actions_total_frequencies": {"R2": .02, "R4": .98}}},
    }]}
    params = {"flop_actions": "X-R2-C"}
    retry, best = _retry_rare_bet(params, previous, solution, "CO", "AA")
    assert best == "R4"
    assert retry["flop_actions"] == "X-R4-C"
    assert params["flop_actions"] == "X-R2-C"
    for line in ("X-R20-C", "R2-C"):
        assert _retry_rare_bet({"flop_actions": line}, previous, solution, "CO", "AA") is None


def test_h2830_dropped_seat_bets_replace_remaining_opponents_checks():
    from src.hands.multiway import heads_up_streets

    streets = [
        street("5d6cAd", ("SB", "X"), ("BB", "X"), ("HJ", "R2.3", 2.3), ("SB", "C", 2.3), ("HJ", "C")),
        street("5s", ("SB", "X"), ("BB", "X"), ("HJ", "R10.3", 10.3), ("SB", "C", 10.3), ("HJ", "F")),
    ]
    assert heads_up_streets(streets, {"SB", "BB"}, "SB") == [
        street("5d6cAd", ("SB", "X"), ("BB", "R2.3", 2.3), ("SB", "C", 2.3)),
        street("5s", ("SB", "X"), ("BB", "R10.3", 10.3), ("SB", "C", 10.3)),
    ]


def test_facing_open_uses_opponent_bound_stack():
    from src.hands.depth import _build_hero_spot_depths

    case = hand("BTN", 30, "R2-F-F-F-F-R7-F-F-C", hero_hand="AsKs", hero_starting_stack=50,
                player_stacks=[30, 40, 40, 40, 40, 50, 40, 40])
    depths = _build_hero_spot_depths(case, is_icm=False, is_cash=False)
    assert depths["facing"]["depth"] == "30.125"


@pytest.mark.integration
def test_opponent_node_cannot_grade_hero(monkeypatch):
    """H2759, H2766, H2830: a shortened multiway line can end on the opponent."""
    analyze = offline_analyzer(monkeypatch)
    opponent = {"game": {"active_position": "BB", "board": "Js6h5s", "pot": "5", "bet_display_name": "BET",
                         "current_street": {"type": "FLOP"}}, "action_solutions": [], "players_info": []}
    monkeypatch.setattr("src.solver.analyze_hand.get_spot_solution",
                        lambda **p: opponent if p.get("board") else None)
    result = analyze(hand("CO", 30, "F-F-F-F-R2-F-F-C",
                          street("Js6h5s", ("BB", "X"), ("CO", "X")), hero_hand="AcJh"))
    assert result["hero_spots"][-1]["street"] == "flop"
    assert result["solutions"][-1] is None


def test_open_four_bet_fold_faces_five_bet():
    from src.solver.preflop import preflop_continuations

    spots, _ = preflop_continuations(
        "F-R2-F-F-F-R6.5-F-F-R14-AI45-F".split("-"), 8, 1,
        "UTG+1", "UTG+1", "MTTGeneral", 37, None,
    )
    assert "Facing 5-bet" in spots[-1]["header"]
