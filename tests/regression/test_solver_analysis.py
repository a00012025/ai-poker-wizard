"""Solver action walking and multiway node selection."""

import pytest

from src.solver.analyze_hand import analyze_hand_full
from tests.regression.solver_hands import hand, offline_analyzer, street


def _analyze(seat, cards, depth, line, *streets, players=None, **extra):
    return analyze_hand_full(hand(seat, depth, line, *streets, hero_hand=cards, players=players, **extra))



@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("cards,flop,turn,bet,key", [
    ("66", "Js6h5s", "Kc", ("CO", "R6.6", 6.6), None),
    ("AKs", "As7d2c", "Tc", ("CO", "X"), "cards"),
])
def test_chip_ev_multi_street(cards, flop, turn, bet, key):
    result = _analyze(
        "CO", cards, 30, "F-F-F-F-R2-F-F-C",
        street(flop, ("BB", "X"), ("CO", "R2", 2.), key=key),
        street(turn, ("BB", "X"), bet, key=key),
    )
    assert result["solutions"][0] is not None
    assert result["hero_position"] == "CO"
    assert result["hero_hand"] == cards
    assert not result["is_icm"] and not result["stacks"]
    assert {"flop", "turn"} <= result["street_states"].keys()


@pytest.mark.gtow
@pytest.mark.integration
def test_chip_ev_3way_cold_call_fallback():
    result = _analyze("HJ", "K9s", 100, "F-F-F-R2-R6-F-F-C-C", players=8)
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
    result = _analyze(position, cards, 30, line, *streets)
    assert "多人底池" in result["text"] and villain in result["text"]
    assert "Flop" in result["text"]
    assert any(sol for spot, sol in zip(result["hero_spots"], result["solutions"]) if spot["street"] == "flop")


@pytest.mark.gtow
@pytest.mark.integration
def test_multiway_check_raise_then_unsized_shove():
    result = _analyze(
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


@pytest.mark.integration
def test_multiway_coldcaller_folds_preflop_keeps_real_squeeze_node():
    """A continuation fold that leaves HU is already a solved real GTOW node."""
    from src.hands.multiway import _simplify_multiway
    line = "R2-F-F-F-C-R5.5-F-F-C-F"
    case = hand("BTN", 30, line, street("7d5d4s", ("UTG", "X"), ("BTN", "X")))
    assert _simplify_multiway(case, "BTN", "MTTGeneral", 30.125) == (line, 30.125, "", None)


@pytest.mark.gtow
@pytest.mark.integration
def test_rederive_postflop_codes_remaps_stale_bet():
    """H2890: stale R4.25 at 35bb silently returned the opponent's root strategy."""
    from src.solver.analyze_hand import _rederive_postflop_codes
    from src.gtow.api import get_next_actions

    params = {
        "gametype": "MTTGeneral", "depth": 35.125,
        "preflop_actions": "F-F-F-R2.2-F-F-R8.3-F-C",
    }
    nf, nt, nr = _rederive_postflop_codes(
        params, "Ts8d8h", "Ts8d8hAs", "",
        "R4.25", "", "",
    )
    assert nf != "R4.25", "stale 30bb bet code R4.25 must be remapped"
    response = get_next_actions(**params, board="Ts8d8h", flop_actions="")
    assert nf in {a["action"]["code"] for a in response["next_actions"]["available_actions"]}
    assert nt == nr == ""


@pytest.mark.gtow
@pytest.mark.integration
def test_chip_ev_percentage_size_analysis():
    result = _analyze(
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
    result = _analyze(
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
    result = _analyze(
        "UTG+1", "9h9c", 22, "F-R2-F-F-F-C-F-C",
        street("6s7h6h", ("BB", "X"), ("UTG+1", "R2.5", 2.5), ("BB", "R8.7", 8.7), ("UTG+1", "C")),
        street("3c", ("BB", "AI", 9.3), ("UTG+1", "C")),
    )
    text = result["text"]
    # Turn should explain why no solver data (hero's rare flop call)
    assert "無 solver 數據" not in text, "Should explain instead of generic message"
    assert "solver 未計算" in text, "Should mention solver gap due to rare line"
    assert "All-in" in text, "Should mention GTO recommended action"


@pytest.mark.gtow
@pytest.mark.integration
def test_preflop_only_multiway_allin():
    result = _analyze("SB", "A8s", 10, "F-R2-C-F-F-F-AI10-F")
    assert "近似說明" not in result["text"]
    assert result["hero_spots"][0]["street"] == "preflop"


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
    result = _analyze("BTN", "6h7h", 60, "F-F-R2-C-C-F-F-C", *_H3511_STREETS, players=8)
    assert all(result["solutions"])
    spots = result["hero_spots"]
    assert {spot["street"] for spot in spots} == {"preflop", "flop", "turn", "river"}
    assert spots[0]["params"]["preflop_actions"].endswith("-F-C")


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("table,line,depth,cards", [
    ({"players_at_table": 6}, "F-F-F-R2-F-C", 30, "AKs"),
    ({"num_players": 7}, "F-F-F-F-R2.0-F-C", 51.8, "AcJh"),
    ({}, "F-F-F-F-F-R2-F-C", 30, "AKs"),
])
def test_bb_defends_against_btn_in_eight_seat_tree(table, line, depth, cards):
    result = _analyze("BB", cards, depth, line, **table)
    # Missing padding previously queried a CO open for a seven-handed BTN open.
    prefix = result["hero_spots"][0]["params"]["preflop_actions"].split("-")
    assert prefix[:5] == ["F"] * 5
    assert prefix[5].startswith("R") and prefix[6:] == ["F"]
    assert result["solutions"][0] is not None


@pytest.mark.gtow
@pytest.mark.integration
def test_incomplete_preflop_defaults_to_eight_seats():
    result = _analyze("SB", "88", 25, "F-R2-F-F-C-F")
    assert "UTG+1" in result["text"]
    assert "HJ" not in result["text"]


@pytest.mark.integration
def test_no_hero_hand_empty_flop_returns_range_strategy(monkeypatch):
    """A board-only range question queries the street root, not zero spots."""
    from src.solver import analyze_hand as ah

    flop_solution = {
        "game": {
            "active_position": "BB", "board": "Ks9s2c", "pot": "29.1",
            "bet_display_name": "BET", "current_street": {"type": "FLOP"},
        },
        "action_solutions": [
            {"action": {"code": "X", "betsize": "0", "allin": False,
                         "betsize_by_pot": None},
             "total_frequency": 0.001, "total_combos": 0.1},
            {"action": {"code": "R7.3", "betsize": "7.3", "allin": False,
                         "betsize_by_pot": "0.25"},
             "total_frequency": 0.566, "total_combos": 34.0},
            {"action": {"code": "R14.55", "betsize": "14.55", "allin": False,
                         "betsize_by_pot": "0.50"},
             "total_frequency": 0.433, "total_combos": 26.0},
        ],
        "players_info": [{
            "player": {"position": "BB"},
            "simple_hand_counters": {
                "AA": {"actions_total_frequencies": {"R7.3": 1.0},
                       "actions_total_combos": {"R7.3": 6.0}},
                "AKs": {"actions_total_frequencies": {"R14.55": 1.0},
                        "actions_total_combos": {"R14.55": 4.0}},
            },
        }],
    }

    monkeypatch.setattr(ah, "_normalize_preflop_actions", lambda actions, *a, **kw: actions)
    monkeypatch.setattr(ah, "get_spot_solution", lambda **p: flop_solution if p.get("board") == "Ks9s2c" else None)
    result = ah.analyze_hand_full({
        "gametype": "MTTGeneral", "effective_bb": 60,
        "players_at_table": 8, "hero_position": "BB",
        "hero_hand": "AA", "no_hero_hand": True,
        "preflop_actions": "F-F-R2-F-C-C-F-R11-F-F-C",
        "streets": [{"board": "Ks9s2c", "actions": []}],
    })

    assert result["hero_hand"] == ""
    assert result["hand"]["hero_hand"] == ""
    flop = [spot for spot in result["hero_spots"] if spot["street"] == "flop"]
    assert len(flop) == 1
    assert flop[0]["params"]["board"] == "Ks9s2c"
    assert flop[0]["params"]["flop_actions"] == ""
    bet_line = next(line for line in result["text"].splitlines() if "BET 7.3" in line)
    assert "25% pot" in bet_line and "56.6%" in bet_line
    assert "AA" in result["text"]
    assert "AKs" in result["text"]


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
