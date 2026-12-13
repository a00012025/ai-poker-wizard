"""Solver-backed checks for analysis of noisy OCR hands."""

import pytest

from tests.regression.solver_hands import analyze, street

pytestmark = [pytest.mark.gtow, pytest.mark.integration]


def test_6max_lj_open_qjo_is_raise():
    result = analyze(
        "LJ", "QsJd", 33, "R2.2-F-C-F-F-C",
        street("6c2dTs", ("BB", "X"), ("LJ", "X"), ("CO", "X")),
        street("Ad", ("BB", "X"), ("LJ", "R4", 4), ("CO", "F"), ("BB", "C", 4)),
        players=6,
        player_stacks=[66.5, 31, 107.5, 48, 36.9, 10.8, 25.3],
    )
    assert result["preflop_actions"].startswith("F-F-R")
    assert "RAISE" in result["text"]
    assert "Fold: 100.0%" not in result["text"] or "【LJ QJo】" not in result["text"]


def test_bb_check_option_normalized_to_x():
    result = analyze(
        "SB", "Kh2s", 58, "F-F-F-F-C-C",
        street("4sTcJs", ("SB", "X"), ("BB", "R2", 2), ("SB", "C", 2)),
        players=6,
    )
    _assert_solved(result, "flop")
    assert result["preflop_actions"].endswith("-X")


def test_gto_line_fallback_when_sizing_off_tree():
    result = analyze(
        "CO", "KQo", 15, "F-F-F-F-R2-F-F-C",
        street("8s7dAh", ("BB", "X"), ("CO", "R2.4", 2.4), ("BB", "C")),
        street("5h", ("BB", "X"), ("CO", "R10", 10)),
    )
    _assert_solved(result, "turn")


def test_raise_without_size_maps_to_raise_not_call():
    result = analyze(
        "HJ", "Th9h", 20, "F-R2-F-F-F-C",
        street("Jc6d5d", ("BB", "X"), ("HJ", "R1.4", 1.4), ("BB", "R"), ("HJ", "F")),
        players=6,
    )
    _assert_solved(result, "flop", decision=1)


def test_infer_missing_hero_call():
    result = analyze(
        "CO", "Jd8d", 116.1, "F-F-R2.2-F-C-C",
        street("9cAsJc", ("SB", "R3.2", 3.2), ("BB", "F"), ("CO", "C")),
        street("Ts", ("SB", "R9.2", 9.2)),
        street("8c", ("SB", "R40", 40)),
        players=6,
    )
    _assert_solved(result, "turn")
    _assert_solved(result, "river")


def test_compact_format_preflop():
    result = analyze(
        "CO", "66", 30, "F-F-F-F-R2-F-F-C",
    )
    compact = result["text_compact"]
    assert "CO 66" in compact and "30bb" in compact
    assert "Preflop" in compact and "GTO:" in compact and "%" in compact
    assert "combos" not in compact.lower() and "底池" not in compact


def test_compact_format_shows_gto_for_later_decision_points():
    result = analyze(
        "BB", "JsTc", 99.9, "F-F-F-R2-F-F-C",
        street("6d8hJd", ("BB", "X"), ("CO", "R1.7", 1.7), ("BB", "R5.2", 5.2), ("CO", "C", 3.5)),
        street("8d", ("BB", "X"), ("CO", "R7.8", 7.8), ("BB", "C", 7.8)),
        street("Qc", ("BB", "X"), ("CO", "R23.4", 23.4), ("BB", "F")),
        players=7,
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
    result = analyze(
        "BB", "Qh9d", 19.8, "R2-F-F-F-F-C",
        street("4dJd7d", ("BB", "X"), ("LJ", "X")),
        street("Td", ("BB", "X"), ("LJ", "X")),
        street("4c", ("BB", "R1.8", 1.8), ("LJ", "R"), ("BB", "C", 2.2)),
        players=6,
        hero_starting_stack=19.8,
    )

    river = result["text_compact"].split("River:", 1)[1]
    assert "Hero bet 33% pot" in river and "Hero bet 45% pot" not in river
    assert "（無 solver 數據）" in river
    assert "GTO: Call 100%" not in river and "GTO: Fold 99%" not in river


def test_h2905_threeway_overcall_gets_preflop_and_hu_postflop_data():
    result = analyze(
        "CO", "As8s", 8.6, "F-F-R2-C-F-F-C",
        street("JhKs4h", ("BB", "X"), ("HJ", "X"), ("CO", "R2.4", 2.4), ("BB", "F"),
                ("HJ", "C", 2.4)),
        street("5h", ("HJ", "X"), ("CO", "X")),
        street("6d", ("HJ", "R15", 15), ("CO", "F")),
        players=7,
        hero_starting_stack=18.6,
    )

    compact = result["text_compact"]
    assert "多人底池" in compact and "CO vs HJ" in compact and "4-way" not in compact
    preflop, postflop = compact.split("Flop:", 1)
    flop, rest = postflop.split("Turn:", 1)
    for section in (preflop, flop, rest.split("River:", 1)[0]):
        assert "GTO:" in section


def test_h2915_turn_ends_after_hero_call_without_extra_no_solver_node():
    result = analyze(
        "BB", "QcJc", 12.4, "F-F-F-F-R2-C-F-C",
        street("6d4s3c", ("BB", "X"), ("CO", "R2.6", 2.6), ("BB", "C", 2.6)),
        street("Kc", ("BB", "X"), ("CO", "R7.8", 7.8), ("BB", "C", 7.8), ("BB", "R7.8", 7.8)),
        players=8,
        hero_starting_stack=12.4,
    )

    turn_section = result["text_compact"].split("Turn:", 1)[1]
    assert "→ Hero call" in turn_section and "（無 solver 數據）" not in turn_section


def _assert_solved(result, street, decision=0):
    solutions = [
        solution for spot, solution in zip(result["hero_spots"], result["solutions"])
        if spot["street"] == street
    ]
    assert len(solutions) > decision and solutions[decision] is not None, (street, decision)
