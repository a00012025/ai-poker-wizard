"""Solver-backed checks for analysis of noisy OCR hands."""

import pytest

from src.solver.analyze_hand import analyze_hand_full

pytestmark = [pytest.mark.ocr, pytest.mark.gtow, pytest.mark.integration]


def _street(cards, *actions):
    rows = []
    for position, code, *size in actions:
        row = {"position": position, "action": code}
        if size:
            row["size"] = size[0]
        rows.append(row)
    return {"board" if len(cards) == 6 else "card": cards, "actions": rows}


def _analyze(position, cards, depth, preflop, *streets, **extra):
    return analyze_hand_full({
        "gametype": "MTTGeneral",
        "hero_position": position,
        "hero_hand": cards,
        "effective_bb": depth,
        "preflop_actions": preflop,
        "streets": list(streets),
        **extra,
    })


def test_multiway_simplification_remaps_dropped_opponent_bets():
    result = _analyze(
        "SB", "AsTc", 52.5, "F-R2-F-F-C-C",
        _street("5d6cAd", ("SB", "X"), ("BB", "X"), ("HJ", "R2.3", 2.3), ("SB", "C", 2.3),
                ("HJ", "C", 2.3)),
        _street("5s", ("SB", "X"), ("BB", "X"), ("HJ", "R10.3", 10.3), ("SB", "C", 10.3),
                ("HJ", "F")),
        _street("9s", ("SB", "X"), ("SB", "F")),
        players_at_table=6,
        hero_starting_stack=72.3,
    )
    _assert_solved(result, "flop", decision=1)
    _assert_solved(result, "turn")


def test_6max_lj_open_qjo_is_raise():
    result = _analyze(
        "LJ", "QsJd", 33, "R2.2-F-C-F-F-C",
        _street("6c2dTs", ("BB", "X"), ("LJ", "X"), ("CO", "X")),
        _street("Ad", ("BB", "X"), ("LJ", "R4", 4), ("CO", "F"), ("BB", "C", 4)),
        players_at_table=6,
        player_stacks=[66.5, 31, 107.5, 48, 36.9, 10.8, 25.3],
    )
    assert result["preflop_actions"].startswith("F-F-R")
    assert "RAISE" in result["text"]
    assert "Fold: 100.0%" not in result["text"] or "【LJ QJo】" not in result["text"]


def test_preflop_facing_open_uses_effective_stack_not_hero_stack():
    result = _analyze(
        "BTN", "AsKs", 30, "R2-F-F-F-F-R7-F-F-C",
        players_at_table=8,
        hero_starting_stack=50,
        player_stacks=[30, 40, 40, 40, 40, 50, 40, 40],
    )
    assert result["hero_spots"][0]["params"]["depth"] == 30.125, (
        "facing an open uses the 30bb opponent-bound node, not hero's 50bb stack"
    )


def test_bb_check_option_normalized_to_x():
    result = _analyze(
        "SB", "Kh2s", 58, "F-F-F-F-C-C",
        _street("4sTcJs", ("SB", "X"), ("BB", "R2", 2), ("SB", "C", 2)),
        players_at_table=6,
    )
    _assert_solved(result, "flop")
    assert result["preflop_actions"].endswith("-X")


def test_postflop_size_parsed_from_action_string():
    result = _analyze(
        "UTG", "KQo", 14.9, "R2-F-F-F-F-F-C-C",
        _street("8s7dAh", ("SB", "X"), ("BB", "X"), ("UTG", "R2.4"), ("SB", "C"), ("BB", "F")),
        _street("5h", ("SB", "X"), ("UTG", "R10.5"), ("SB", "C")),
    )
    # Flop hero action should be a bet (R*), not check (X)
    flop_spot = [s for s in result["hero_spots"] if s["street"] == "flop"][0]
    assert flop_spot["taken_code"].startswith("R"), (
        f"Flop taken_code should be R* not {flop_spot['taken_code']}"
    )
    _assert_solved(result, "turn")


def test_gto_line_fallback_when_sizing_off_tree():
    result = _analyze(
        "CO", "KQo", 15, "F-F-F-F-R2-F-F-C",
        _street("8s7dAh", ("BB", "X"), ("CO", "R2.4", 2.4), ("BB", "C")),
        _street("5h", ("BB", "X"), ("CO", "R10", 10)),
    )
    _assert_solved(result, "turn")


def test_raise_without_size_maps_to_raise_not_call():
    result = _analyze(
        "HJ", "Th9h", 20, "F-R2-F-F-F-C",
        _street("Jc6d5d", ("BB", "X"), ("HJ", "R1.4", 1.4), ("BB", "R"), ("HJ", "F")),
        players_at_table=6,
    )
    _assert_solved(result, "flop", decision=1)


def test_duplicate_opponent_check_skipped_in_multiway():
    result = _analyze(
        "UTG", "KdQs", 14.9, "R2-F-F-F-F-F-C-C",
        _street("8s7dAd", ("SB", "X"), ("SB", "X"), ("UTG", "R2.4", 2.4), ("SB", "C", 2.4),
                ("BB", "F")),
        _street("5d", ("SB", "X"), ("UTG", "R10.5", 10.5), ("SB", "C", 10.5)),
        players_at_table=8,
    )
    _assert_solved(result, "flop")
    _assert_solved(result, "turn")


def test_infer_missing_hero_call():
    result = _analyze(
        "CO", "Jd8d", 116.1, "F-F-R2.2-F-C-C",
        _street("9cAsJc", ("SB", "R3.2", 3.2), ("BB", "F"), ("CO", "C")),
        _street("Ts", ("SB", "R9.2", 9.2)),
        _street("8c", ("SB", "R40", 40)),
        players_at_table=6,
    )
    _assert_solved(result, "turn")
    _assert_solved(result, "river")


def test_compact_format_preflop():
    result = _analyze(
        "CO", "66", 30, "F-F-F-F-R2-F-F-C",
    )
    compact = result["text_compact"]
    assert "CO 66" in compact and "30bb" in compact
    assert "Preflop" in compact and "GTO:" in compact and "%" in compact
    assert "combos" not in compact.lower() and "底池" not in compact


def test_compact_format_multi_street():
    result = _analyze(
        "CO", "66", 30, "F-F-F-F-R2-F-F-C",
        _street("Js6h5s", ("BB", "X"), ("CO", "R2", 2)),
        _street("Kc", ("BB", "X"), ("CO", "R6.6", 6.6)),
    )
    compact = result["text_compact"]
    assert "Flop:" in compact, "compact should have flop section"
    assert "Turn:" in compact, "compact should have turn section"
    assert "🎯" in compact, "compact should have hand type emoji on postflop"
    # Also verify detailed text still exists for coaching
    assert "Preflop" in result["text"]
    assert "Flop" in result["text"]


def test_compact_format_shows_gto_for_later_decision_points():
    result = _analyze(
        "BB", "JsTc", 99.9, "F-F-F-R2-F-F-C",
        _street("6d8hJd", ("BB", "X"), ("CO", "R1.7", 1.7), ("BB", "R5.2", 5.2), ("CO", "C", 3.5)),
        _street("8d", ("BB", "X"), ("CO", "R7.8", 7.8), ("BB", "C", 7.8)),
        _street("Qc", ("BB", "X"), ("CO", "R23.4", 23.4), ("BB", "F")),
        players_at_table=7,
        hero_starting_stack=99.9,
    )

    compact = result["text_compact"]
    turn, river = compact.split("Turn:", 1)[1].split("River:", 1)
    for section, action in [(turn, "Call"), (river, "Fold")]:
        check = section.index("Hero check")
        explanation = section.index(f"GTO: {action}", check)
        decision = section.index(f"Hero {action.lower()}")
        assert check < explanation < decision


def test_h2902_river_offrange_shows_no_solver_and_actual_bet_pct():
    result = _analyze(
        "BB", "Qh9d", 19.8, "R2-F-F-F-F-C",
        _street("4dJd7d", ("BB", "X"), ("LJ", "X")),
        _street("Td", ("BB", "X"), ("LJ", "X")),
        _street("4c", ("BB", "R1.8", 1.8), ("LJ", "R"), ("BB", "C", 2.2)),
        players_at_table=6,
        hero_starting_stack=19.8,
    )

    compact = result["text_compact"]
    assert "→ Hero bet 33% pot" in compact, "river lead should display actual 1/3-pot size"
    assert "→ Hero bet 45% pot" not in compact, "compact label must not display the nearest solver bucket"
    assert "（無 solver 數據）" in compact, "off-range facing-raise node should show no solver data"
    river_section = compact.split("River:", 1)[1]
    assert "GTO: Call 100%" not in river_section, "must not use zero-range exact combo strategy row"
    assert "GTO: Fold 99%" not in river_section, "must not borrow same-hand aggregate data for off-range node"


def test_h2905_threeway_overcall_gets_preflop_and_hu_postflop_data():
    result = _analyze(
        "CO", "As8s", 8.6, "F-F-R2-C-F-F-C",
        _street("JhKs4h", ("BB", "X"), ("HJ", "X"), ("CO", "R2.4", 2.4), ("BB", "F"),
                ("HJ", "C", 2.4)),
        _street("5h", ("HJ", "X"), ("CO", "X")),
        _street("6d", ("HJ", "R15", 15), ("CO", "F")),
        players_at_table=7,
        hero_starting_stack=18.6,
    )

    compact = result["text_compact"]
    assert "多人底池" in compact, "must note the multiway simplification"
    assert "CO vs HJ" in compact, "must simplify the 3-way HJ+CO+BB pot to the real CO-vs-HJ HU"
    assert "4-way" not in compact, "must not describe this hand as 4-way"
    preflop, postflop = compact.split("Flop:", 1)
    flop, rest = postflop.split("Turn:", 1)
    turn = rest.split("River:", 1)[0]
    for section in (preflop, flop, turn):
        assert "GTO:" in section


def test_h2915_turn_ends_after_hero_call_without_extra_no_solver_node():
    result = _analyze(
        "BB", "QcJc", 12.4, "F-F-F-F-R2-C-F-C",
        _street("6d4s3c", ("BB", "X"), ("CO", "R2.6", 2.6), ("BB", "C", 2.6)),
        _street("Kc", ("BB", "X"), ("CO", "R7.8", 7.8), ("BB", "C", 7.8), ("BB", "R7.8", 7.8)),
        players_at_table=8,
        hero_starting_stack=12.4,
    )

    turn_section = result["text_compact"].split("Turn:", 1)[1]
    assert "→ Hero call" in turn_section, "turn call should still be shown"
    assert "（無 solver 數據）" not in turn_section, (
        "terminal turn call must not be followed by extra no-data node"
    )


def test_no_hero_hand_flag():
    result = _analyze(
        "LJ", "AA", 30, "F-F-R2-F-F-F-F-C",
        _street("Th6c2d", ("BB", "X"), ("LJ", "R2", 2)),
        no_hero_hand=True,
    )
    text = result["text"]
    compact = result["text_compact"]
    # Header should show position without hand
    assert "Hero: LJ" in text, "detailed text should show hero position"
    assert "Hero: LJ AA" not in text, "detailed text should NOT show AA as hero hand"
    # Compact header should not show AA
    assert "♠ LJ |" in compact, "compact should show position without hand"
    assert "♠ LJ AA" not in compact, "compact should NOT show AA"
    # Should not show hand type eval for AA (no 🎯 overpair)
    assert "牌型" not in text, "should not show hand type when no hero hand"
    assert "🎯" not in compact, "compact should not show hand type emoji"
    # Return dict should carry the flag
    assert result["no_hero_hand"], "result should carry no_hero_hand flag"




def _assert_solved(result, street, decision=0):
    solutions = [
        solution for spot, solution in zip(result["hero_spots"], result["solutions"])
        if spot["street"] == street
    ]
    assert len(solutions) > decision and solutions[decision] is not None, (street, decision)
