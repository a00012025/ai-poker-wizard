import pytest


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
    available = [{"action": {"code": code, "betsize": size, "betsize_by_pot": ratio,
                             "allin": code == "RAI"}} for code, size, ratio in actions]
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


def test_postflop_allin_caps_effective_bb_by_hero_stack():
    """H3660: a flop shove hero contests bounds the effective stack.

    The pre-flop all-in cap ignores post-flop streets, so the raw effective_bb
    (here the max_raise*10 = 70 fallback) survived and solved hero's ~35bb spot
    at 80bb.  The post-flop cap bounds it by hero's stack (35.8) and the shove
    size — but only on a street hero actually contests."""
    from src.hands.depth import _postflop_allin_effective_bb
    hand = {
        "hero_position": "SB", "hero_starting_stack": 35.8, "effective_bb": 70.0,
        "streets": [{"board": "Td5c7c", "actions": [
            {"position": "SB", "action": "R7.9", "size": 7.9},
            {"position": "HJ", "action": "R42.8", "size": 42.8, "allin": True},
            {"position": "SB", "action": "C", "size": 20.9}]}],
    }
    # min(hero_stack 35.8, shove 42.8) = 35.8 — even though hero's own call lost
    # its all-in flag, the villain's flagged shove still bounds the depth.
    assert _postflop_allin_effective_bb(hand, "SB") == 35.8
    # No post-flop all-in → no cap (non-all-in hands untouched).
    calm = {**hand, "streets": [{"board": "Td5c7c", "actions": [
        {"position": "SB", "action": "R7.9", "size": 7.9},
        {"position": "HJ", "action": "C", "size": 7.9}]}]}
    assert _postflop_allin_effective_bb(calm, "SB") is None, (
        "a hand with no post-flop shove must not be capped"
    )
    # A shove between others on a street hero folded out of must not bind hero.
    not_heros = {**hand, "streets": [{"board": "Td5c7c", "actions": [
        {"position": "HJ", "action": "R42.8", "size": 42.8, "allin": True},
        {"position": "CO", "action": "C", "size": 42.8, "allin": True}]}]}
    assert _postflop_allin_effective_bb(not_heros, "SB") is None, (
        "an all-in hero didn't contest must not bound hero's depth"
    )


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
@pytest.mark.gtow
def test_analyze_flop_allin_solved_at_hero_stack_not_deep_fallback():
    """H3660 end-to-end: a flop shove hero calls solves at hero's ~35bb, not the
    80bb tree the max_raise*10 effective_bb fallback leaves in place.

    In the 80bb tree the villain's 42.8 flop shove looks like a normal raise, so
    the solver offered hero a re-jam (87%) vs flat-call (12%) and the coach read
    hero's forced call as '最關鍵的錯誤是跟注而非 all-in'.  At hero's real depth
    facing the all-in is a pure Call/Fold — no phantom shove option to regret."""
    from src.solver.analyze_hand import analyze_hand_full
    result = analyze_hand_full({
        "gametype": "MTTGeneral", "hero_hand": "JhJc",
        "effective_bb": 70.0, "hero_position": "SB", "players_at_table": 7,
        "hero_starting_stack": 35.8,
        "player_stacks": [13.9, 94.5, 42.1, 44.6, 73.6, 78.7, 102.8],
        "preflop_actions": "F-F-R2-F-F-R7-F-C",
        "streets": [{"board": "Td5c7c", "actions": [
            {"position": "SB", "action": "R7.9", "size": 7.9},
            {"position": "HJ", "action": "R42.8", "size": 42.8, "allin": True},
            {"position": "SB", "action": "C", "size": 20.9, "allin": True}]}],
    })
    assert result["depth"] == 35.125, f"flop shove must solve at hero's stack depth, got {result['depth']}"
    for s in (s for s in result["hero_spots"] if s["street"] == "flop"):
        assert float(s["params"]["depth"]) == 35.125, "every flop node must query the shove-depth tree"


@pytest.mark.integration
@pytest.mark.gtow
def test_first_bet_pot_pct_includes_ante():
    """H3432 計入 ante 後，3.6 / 5.4 最接近 55% 底池，As6d 應以跟注為主。"""
    from src.solver.fidelity import own_decisions
    from src.solver.analyze_hand import analyze_hand_full

    hand = {
        "gametype": "MTTGeneral",
        "hero_hand": "As6d",
        "hero_position": "BB",
        "effective_bb": 15.1,
        "hero_starting_stack": 15.1,
        "players_at_table": 7,
        "preflop_actions": "F-F-F-F-R2-F-C",
        "streets": [
            {"board": "3c5d7c", "actions": [
                {"action": "X", "position": "BB"},
                {"size": 3.6, "action": "R3.6", "position": "BTN"},
                {"size": 3.6, "action": "C", "position": "BB"},
            ]},
        ],
    }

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
