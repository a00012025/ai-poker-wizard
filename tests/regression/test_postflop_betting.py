import pytest

from tests.regression.solver_hands import hand as solver_hand, offline_analyzer, options as available_actions, street


def test_sized_allin_raise_never_normalizes_to_call(monkeypatch):
    from src.solver import analyze_hand

    actions = [{"action": {"code": code, "betsize": size, "allin": False}}
               for code, size in [("C", 2), ("R5", 5)]]
    monkeypatch.setattr(analyze_hand, "get_next_actions",
                        lambda **kw: {"next_actions": {"available_actions": actions}})
    line = analyze_hand._normalize_preflop_actions("F-F-F-R2-AI2.521-F-C", "MTTGeneral", 17.125)
    assert line.split("-")[4] == "R5"


@pytest.mark.parametrize("actions,bet,pot,options,expected", [
    pytest.param([("C", "4.65", None), ("R13.85", "13.85", "0.3297491"), ("RAI", "26.7", "0.7903226")],
                 17.625, 16.5, {"target_pct": 0.75}, "RAI", id="raise-increment"),
    pytest.param([("R1.8", "1.8", "0.375"), ("R3", "3", "0.625")],
                 2.4, 4.8, {}, "R3", id="midpoint-rounds-up"),
    pytest.param([("R8.3", "8.3", "0.375"), ("R15", "15", "0.75"), ("RAI", "16.65", "0.90")],
                 16.642, 22.189, {"allow_allin_snap": False}, "R15", id="explicit-non-shove"),
    pytest.param([("R13.7", "13.7", "0.830303"), ("R20.6", "20.6", "1.248485")],
                 14, 12.6, {"allow_allin_snap": False}, "R20.6", id="different-physical-pot"),
])
def test_size_mapping_preserves_pot_fraction(actions, bet, pot, options, expected):
    from src.hands.betting import _find_action_by_pot_pct
    available = available_actions(*actions)
    assert _find_action_by_pot_pct(available, bet, pot, **options) == expected


def test_actual_pot_uses_physical_table_not_padded_solver_seats():
    """A 5-max hand padded to MTTGeneral's 8 seats still has only five antes.
    Over-counting three phantom antes shifts check-raise sizing (2b6c62db)."""
    from src.hands.betting import _compute_preflop_pot
    assert round(_compute_preflop_pot(
        "R2-F-F-F-C", 40, num_players=5, ante_per_player=0.129), 3) == 5.145


def test_postflop_exact_combo_evs_keep_rare_nonzero_range():
    """Rare exact combos below the old 0.5% display cutoff still have valid
    solver EV arrays and are graded by GTOW (d8622ce7)."""
    from src.hands.hh_deviation_check import _get_action_evs_postflop
    idx = 17
    rng = [0.0] * 1326
    rng[idx] = 0.00012
    fold = [0.0] * 1326
    call = [0.0] * 1326
    call[idx] = 15.315
    solution = {
        "players_info": [{"player": {"position": "SB"}, "range": rng}],
        "action_solutions": [
            {"action": {"code": "F"}, "evs": fold},
            {"action": {"code": "C"}, "evs": call},
        ],
    }
    assert _get_action_evs_postflop(solution, "AJo", "SB", combo_idx=idx) == {"F": 0.0, "C": 15.315}


def _h3660():
    flop = street("Td5c7c", ("SB", "R7.9", 7.9), ("HJ", "R42.8", 42.8), ("SB", "C", 20.9))
    flop["actions"][1]["allin"] = True
    return solver_hand("SB", 70, "F-F-R2-F-F-R7-F-C", flop, players=7, hero_hand="JhJc",
                       hero_starting_stack=35.8, player_stacks=[13.9, 94.5, 42.1, 44.6, 73.6, 78.7, 102.8])


def test_h3660_only_a_contested_shove_caps_depth_even_without_call_flag():
    from src.hands.depth import _postflop_allin_effective_bb

    hand = _h3660()
    assert _postflop_allin_effective_bb(hand, "SB") == 35.8
    hand["streets"] = [street("Td5c7c", ("SB", "R7.9", 7.9), ("HJ", "C", 7.9))]
    assert _postflop_allin_effective_bb(hand, "SB") is None
    hand["streets"] = [_check_bet_call("Td5c7c", "HJ", 42.8, shove=True)]
    assert _postflop_allin_effective_bb(hand, "SB") is None


def _check_bet_call(card, bettor, bet, *, shove=False, call=None):
    return {
        "board" if len(card) == 6 else "card": card,
        "actions": [
            {"position": "BB", "action": "X"},
            {"position": bettor, "action": f"R{bet}", "size": bet, "allin": shove},
            {"position": "BB", "action": "C", "size": call or bet},
        ],
    }


def test_h3828_river_allin_uses_cumulative_investment_for_effective_bb():
    from src.hands.depth import nearest_depth, _postflop_allin_effective_bb, POSITION_ORDER

    hand = {
        "hero_position": "BB", "hero_starting_stack": 39.5,
        "effective_bb": 11.7, "players_at_table": 7,
        "preflop_actions": "F-F-R2-F-F-F-C",
        "streets": [
            _check_bet_call("TdJs6h", "HJ", 1.3),
            _check_bet_call("Ts", "HJ", 2),
            _check_bet_call("7c", "HJ", 6.4, shove=True),
        ],
    }
    effective = _postflop_allin_effective_bb(hand, "BB")
    assert effective == 11.7
    assert nearest_depth(effective) == 12.125
    padded = {**hand, "preflop_actions": "F-" + hand["preflop_actions"]}
    assert _postflop_allin_effective_bb(padded, "BB", POSITION_ORDER) == 11.7


def test_h3838_terminal_call_for_less_recovers_missing_effective_stack():
    from src.hands.depth import nearest_depth, _postflop_allin_effective_bb, _resolve_missing_effective_bb

    hand = {
        "gametype": "MTTGeneral", "hero_hand": "4d4c",
        "hero_position": "LJ", "players_at_table": 8,
        "preflop_actions": "F-F-R2.5-F-F-F-F-C",
        "streets": [
            _check_bet_call("Qh3h4s", "LJ", 2),
            _check_bet_call("9s", "LJ", 12),
            _check_bet_call("3d", "LJ", 53.2, shove=True, call=52.1),
        ],
    }
    recovered = _postflop_allin_effective_bb(hand, "LJ")
    assert recovered == 68.6
    assert _resolve_missing_effective_bb(hand) == 68.6
    assert nearest_depth(recovered) == 60.125


@pytest.mark.integration
def test_missing_postflop_effective_stack_has_no_raise_times_ten_fallback():
    """Unknown postflop depth must stop rather than fabricate a solver tree."""
    from src.hands.depth import (
        EffectiveStackUnknownError,
        _resolve_missing_effective_bb,
    )

    hand = {
        "hero_position": "CO", "players_at_table": 8,
        "preflop_actions": "F-F-F-F-R2.5-F-F-C",
        "streets": [_check_bet_call("Qs7h2d", "CO", 2)],
    }
    with pytest.raises(EffectiveStackUnknownError):
        _resolve_missing_effective_bb(hand)

    from src.solver.analyze_hand import analyze_hand_full
    blocked = analyze_hand_full({
        **hand,
        "gametype": "MTTGeneral",
        "hero_hand": "AsKd",
    })
    assert blocked["depth"] is None, "fail-closed result queried a solver depth"
    assert blocked["solutions"] == []
    assert "EFFECTIVE_BB" in [i["code"] for i in blocked["validation"]["hard"]]


@pytest.mark.integration
@pytest.mark.parametrize("raw_depth", [None, 70], ids=["missing-depth", "overestimated-depth"])
def test_h3660_repairs_depth_before_validation_and_flop_lookup(monkeypatch, raw_depth):
    case = _h3660()
    case["effective_bb"] = raw_depth
    case["streets"][0]["actions"][-1]["allin"] = True
    result = offline_analyzer(monkeypatch)(case)
    assert result["validation"]["ok"] and not result["validation"]["user_warning"]
    assert result["depth"] == 35.125
    assert {spot["params"]["depth"] for spot in result["hero_spots"] if spot["street"] == "flop"} == {35.125}


@pytest.mark.integration
@pytest.mark.gtow
def test_first_bet_pot_pct_includes_ante():
    """H3432. With seven antes, 3.6 into 5.4 maps to R3 and As6d calls."""
    from src.solver.fidelity import own_decisions
    from src.solver.analyze_hand import analyze_hand_full

    hand = solver_hand("BB", 15.1, "F-F-F-F-R2-F-C", _check_bet_call("3c5d7c", "BTN", 3.6),
                       players=7, hero_hand="As6d", hero_starting_stack=15.1)
    r = analyze_hand_full(hand)
    facing, = [node for node in own_decisions(r, hand["hero_hand"])
               if node["street"] == "flop" and node["taken_code"] == "C"]
    assert facing["flop_actions"] == "X-R3"
    assert facing["best_code"] == "C"


def _simplify(hero, depth, preflop, flop, turn=()):
    from src.hands.multiway import _simplify_multiway
    from src.gtow.api import nearest_depth

    def actions(rows):
        return [{"position": pos, "action": code, "size": size} for pos, code, size in rows]

    streets = [{"board": "TdJhQc", "actions": actions(flop)}]
    if turn:
        streets.append({"card": "7c", "actions": actions(turn)})
    hand = {"preflop_actions": preflop, "effective_bb": depth, "players_at_table": 8, "streets": streets}
    return _simplify_multiway(hand, hero, "MTTGeneral", nearest_depth(depth))


@pytest.mark.parametrize("hero,caller,depth,preflop,turn,expected,remaining", [
    ("LJ", "CO", 33, "F-F-R2.2-F-C-F-F-C",
     [("BB", "X", None), ("LJ", "R4", 4), ("CO", "F", None), ("BB", "C", 4)],
     "F-F-R2.2-F-F-F-F-C", "BB"),
    # H3506: the HU decision exists between BB's fold and hero's fold.
    ("HJ", "BTN", 25, "F-F-F-R2-F-C-F-C",
     [("BB", "X", None), ("HJ", "X", None), ("BTN", "R", 2.5), ("BB", "F", None), ("HJ", "F", None)],
     "F-F-F-R2-F-C-F-F", "BTN"),
])
def test_multiway_reaches_heads_up_mid_turn(hero, caller, depth, preflop, turn, expected, remaining):
    flop = [(pos, "X", None) for pos in ("BB", hero, caller)]
    line, _, note, positions = _simplify(hero, depth, preflop, flop, turn)
    assert note and positions == {hero, remaining}
    assert line == expected


@pytest.mark.parametrize("depth", [12, 40])
def test_simplify_multiway_spr_depth_floor(depth):
    from src.hands.multiway import MULTIWAY_SPR_DEPTH_FLOOR
    from src.gtow.api import nearest_depth

    flop = [("LJ", "R2", 2), ("HJ", "C", None), ("CO", "F", None)]
    line, adjusted, _, positions = _simplify("LJ", depth, "F-F-R2-C-C-F-F-F", flop)
    assert positions == {"LJ", "HJ"} and line == "F-F-R2-C-F-F-F-F"
    if depth == 12:
        assert adjusted == nearest_depth(depth)
    else:
        assert MULTIWAY_SPR_DEPTH_FLOOR <= adjusted < nearest_depth(depth)


def test_missing_solver_node_preserves_raise_and_still_maps_reraise(monkeypatch):
    from unittest.mock import Mock
    from src.solver import analyze_hand

    reraise = {"next_actions": {"available_actions": [{"action": {"code": "R7", "betsize": 7}}]}}
    monkeypatch.setattr(analyze_hand, "get_next_actions", Mock(side_effect=[TimeoutError(), reraise]))
    line = analyze_hand._normalize_preflop_actions("F-F-F-F-F-R2.5-F-R6.8", "MTTGeneral", 20.125)
    assert line == "F-F-F-F-F-R2.5-F-R7"
