"""Solver input and report regressions discovered through screenshot analysis."""

import pytest


def test_board_unknown_suits_are_canonicalized_before_api():
    """GTOW rejects an unknown turn suit even when the flop was rainbow."""
    from src.hands.input import _canonicalize_board_streets

    streets, notes = _canonicalize_board_streets([
        {"board": "579r", "actions": []},
        {"card": "5x", "actions": []},
    ])
    assert streets[0]["board"] == "5c7d9h"
    assert streets[1]["card"] == "5s"
    assert all(any(token in note for note in notes) for token in ("579r", "5x"))


@pytest.mark.parametrize("allin,expected", [
    (True, {"F": 0.08, "C": 0.92}),
    (False, {"F": 0.08, "C": 0.07, "R27.2": 0.85}),
])
def test_call_absorbs_only_allin_frequency(allin, expected):
    """H3459: calling a shove and committing the stack are the same decision."""
    from src.hands.report import _collapse_allin_into_call

    frequencies = {"F": 0.08, "C": 0.07, "R27.2": 0.85}
    solution = {"action_solutions": [
        {"action": {"code": "F"}},
        {"action": {"code": "C"}},
        {"action": {"code": "R27.2", "allin": allin}},
    ]}
    assert _collapse_allin_into_call(frequencies, solution) == pytest.approx(expected)


@pytest.mark.parametrize("size,pot,expected", [
    (40.0, 60.0, "RAI"),  # Dead money inflated the physical pot.
    (6.2, 24.8, "R6.2"),
])
def test_pot_fraction_matching_preserves_near_shove(size, pot, expected):
    from src.hands.betting import _find_action_by_pot_pct

    available = [
        {"action": {"code": "X", "betsize": 0, "betsize_by_pot": 0}},
        {"action": {"code": "R6.2", "betsize": 6.2, "betsize_by_pot": 0.25}},
        {"action": {"code": "R12.4", "betsize": 12.4, "betsize_by_pot": 0.5}},
        {"action": {"code": "RAI", "betsize": 43.5, "betsize_by_pot": 1.754, "allin": True}},
    ]
    assert _find_action_by_pot_pct(available, bet_size=size, actual_pot=pot) == expected



@pytest.mark.parametrize("expected, actual, matches", [
    ("EV: 7.57bb\nFold: 42.0%", "EV: 7.57bb\nFold: 42.0%", True),
    ("  EV: 7.57bb | Equity: 64.2%", "  EV: 7.56bb | Equity: 64.2%", True),
    ("  Fold: 42.0%（22 combos）", "  Fold: 42.2%（22 combos）", True),
    ("EV: 7.57bb", "EV: 7.70bb", False),
    ("Fold: 42.0%", "Fold: 43.0%", False),
    ("Fold: 42.0%（22 combos）", "Fold: 42.2%（23 combos）", False),
    ("  Fold: 42.0%（22 combos）", "  Call: 42.0%（22 combos）", False),
    ("a\nb", "a\nb\nc", False),
])
def test_gto_text_compare(expected, actual, matches):
    """Allow small EV/frequency drift while preserving counts, actions and lines."""
    from src.solver.gto_text_compare import gto_text_matches

    ok, message = gto_text_matches(expected, actual)
    assert ok == matches, message
