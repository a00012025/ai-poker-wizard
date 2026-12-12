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


def test_h3828_river_allin_uses_cumulative_investment_for_effective_bb():
    """H3828: a river shove size is street-local, not the starting stack.

    HJ invested 2bb pre-flop, 1.3bb on the flop, 2bb on the turn, then shoved
    6.4bb on the river.  Treating only the final 6.4bb as the whole effective
    stack selected the 6bb tree, whose post-flop node has no solution.  The
    contested stack is the cumulative 11.7bb and must select the 12bb tree.
    """
    from src.hands.depth import (
        nearest_depth,
        _postflop_allin_effective_bb,
        POSITION_ORDER,
    )
    hand = {
        "hero_position": "BB", "hero_starting_stack": 39.5,
        "effective_bb": 11.7, "players_at_table": 7,
        "preflop_actions": "F-F-R2-F-F-F-C",
        "streets": [
            {"board": "TdJs6h", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "R1.3", "size": 1.3},
                {"position": "BB", "action": "C", "size": 1.3},
            ]},
            {"card": "Ts", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "R2", "size": 2.0},
                {"position": "BB", "action": "C", "size": 2.0},
            ]},
            {"card": "7c", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "R6.4", "size": 6.4,
                 "allin": True},
                {"position": "BB", "action": "C", "size": 6.4},
            ]},
        ],
    }
    effective = _postflop_allin_effective_bb(hand, "BB")
    assert effective == 11.7
    assert nearest_depth(effective) == 12.125
    # Production pads 7-max MTT hands onto the 8-max solver tree before this
    # helper runs; the explicitly supplied solver order must preserve the actor.
    padded = {**hand, "preflop_actions": "F-" + hand["preflop_actions"]}
    assert _postflop_allin_effective_bb(padded, "BB", POSITION_ORDER) == 11.7


def test_h3838_terminal_call_for_less_recovers_missing_effective_stack():
    """H3838: do not turn a missing OCR stack into ``open_size * 10``.

    The WIN overlay hid hero's displayed 1.1bb, so OCR correctly abstained from
    emitting ``effective_bb``.  The terminal river action is still decisive:
    hero shoved 53.2 and BB called all-in for 52.1 after both had already put
    2.5 pre-flop, 2 on the flop, and 12 on the turn.  BB's cumulative 68.6bb
    contribution is the binding effective stack and selects the 60bb tree.
    """
    from src.hands.depth import (
        nearest_depth,
        _postflop_allin_effective_bb,
        _resolve_missing_effective_bb,
    )

    hand = {
        "gametype": "MTTGeneral", "hero_hand": "4d4c",
        "hero_position": "LJ", "players_at_table": 8,
        "preflop_actions": "F-F-R2.5-F-F-F-F-C",
        "streets": [
            {"board": "Qh3h4s", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "R2", "size": 2.0},
                {"position": "BB", "action": "C", "size": 2.0},
            ]},
            {"card": "9s", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "R12", "size": 12.0},
                {"position": "BB", "action": "C", "size": 12.0},
            ]},
            {"card": "3d", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "R53.2", "size": 53.2,
                 "allin": True},
                {"position": "BB", "action": "C", "size": 52.1},
            ]},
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
        "streets": [{"board": "Qs7h2d", "actions": [
            {"position": "BB", "action": "X"},
            {"position": "CO", "action": "R2", "size": 2.0},
            {"position": "BB", "action": "C", "size": 2.0},
        ]}],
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
def test_analyze_open_node_keeps_deep_depth_under_allin_override():
    """D1d: an all-in that reopens to hero no longer drags the OPEN node to jam
    depth. Hero UTG opens (39bb stack), an early seat jams 19.9bb: the open spot
    queries the deep (40bb) tree, the facing spot the 20bb jam tree, and the
    facing section carries a range-mismatch caveat naming both depths."""
    from src.solver.analyze_hand import analyze_hand_full
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "hero_hand": "6s6c",
        "effective_bb": 37.8,
        "hero_position": "UTG",
        "player_stacks": [17.9, 30.8, 6.4, 10.9, 9.1, 25.7, 71.9, 37.3],
        "preflop_actions": "R2-F-F-AI19.9-F-F-F-F",
        "players_at_table": 8,
        "hero_starting_stack": 39.3,
    })
    preflop_spots = [s for s in result["hero_spots"] if s["street"] == "preflop"]
    # open node now plays the deep tree (hero's own stack), NOT the 20bb jam
    assert preflop_spots[0]["params"]["depth"] == 40.125
    assert preflop_spots[0]["params"]["gametype"] == "MTTGeneral"
    # facing node still queries the jam-depth tree
    assert preflop_spots[1]["params"]["depth"] == 20.125
    assert preflop_spots[1]["params"]["gametype"] == "MTTMRonlyGeneral"
    # facing spot carries the range-mismatch caveat naming both depths
    assert preflop_spots[1].get("depth_caveat"), (
        f"expected caveat, got {preflop_spots[1].get('depth_caveat')}"
    )
    assert "20bb" in preflop_spots[1]["depth_caveat"]
    assert "40bb" in preflop_spots[1]["depth_caveat"]
    # and it reaches the user-facing compact output
    assert "此節點以 20bb 樹查詢" in result["text_compact"]
