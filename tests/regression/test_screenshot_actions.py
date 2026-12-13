"""Reconstruct decisions and stack commitments from Natural8 panel rows."""

import pytest

from src.hands.parsing import fix_folded_players
from src.ocr.n8_parser import _assemble_hand

pytestmark = pytest.mark.integration


def _hero(action, size=None):
    return {"type": "hero", "action": action, "size": size}


def _other(position, action="Fold", size=None, name=None):
    return {"type": "opponent", "position": position, "action": action,
            "size": size, "player_name": name}


def _flop_hand(cards, board, preflop, flop, pots, hero_stack=None):
    columns = [
        {"name": name, "entries": rows, "pot": pot}
        for name, rows, pot in zip(("Pre-Flop", "Flop", "Turn", "River"),
                                   (preflop, flop, [], []), pots)
    ]
    table = {"hero_cards": cards, "board_cards": board, "hero_stack": hero_stack}
    hand, _, _ = _assemble_hand(table, columns)
    return hand


def test_h2810_flop_actions_keep_the_reconciled_preflop_position():
    """The third seat at a seven-handed table is HJ despite the OCR label LJ."""
    hand = _flop_hand(
        ["Qc", "Js"], ["Th", "6c", "3c"],
        [_other("UTG"), _other("UTG+1"), _other("LJ", "Raise", 2, "h3scar"),
         _other("CO"), _other("BTN"), _other("SB"), _hero("Call")],
        [_hero("Check"), _other("LJ", "Bet", 1.3, "h3scar"), _hero("Raise", 4.8),
         _other("LJ", "Fold", name="h3scar")],
        (2, 5.5, 8, 8),
    )
    fix_folded_players(hand)
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [
        ("BB", "X"), ("HJ", "R1.3"), ("BB", "R4.8"), ("HJ", "F"),
    ]


@pytest.mark.parametrize("flop_pot,expected", [(5.6, "F-R2.1-F-F-F-C"), (5.4, "F-R2-F-F-F-C")])
def test_h2587_dropped_raise_digit_needs_bb_call_and_matching_pot(flop_pot, expected):
    hand = _flop_hand(
        ["Kc", "9h"], ["7c", "3h", "3s"],
        [_other("UTG"), _other("MP", "Raise", 1), _other("CO"), _other("BTN"),
         _other("SB"), _hero("Call", 1.1)],
        [_hero("Check"), _other("MP", "Check")], (2.4, flop_pot),
    )
    assert hand["preflop_actions"] == expected


def test_h3428_hero_fold_after_both_blinds_is_a_response_to_the_shove():
    entries = [
        _hero("Raise", 2), _other("UTG+1"), _other("LJ"), _other("CO", "All-In", 19.9),
        _other("BTN"), _other("SB"), _other("BB"), _hero("Fold"),
    ]
    hand, _, _ = _assemble_hand(
        {"hero_cards": ["6s", "6c"]},
        [{"name": "Pre-Flop", "entries": entries, "entries_pre_collapse_count": 15}],
    )
    assert hand["players_at_table"] == 7
    assert hand["hero_position"] == "UTG"
    assert hand["preflop_actions"] == "R2-F-F-AI19.9-F-F-F-F"


def test_h2842_called_flop_shove_includes_preflop_open_when_name_ocr_drifts():
    hand = _flop_hand(
        ["Kd", "Jh"], ["7h", "Jc", "5s", "7s", "Kh"],
        [_other("UTG"), _other("UTG+1"), _other("MP"), _other("CO"),
         _other("BTN", "Raise", 3, "player69"), _other("SB"), _hero("Call", 2)],
        [_hero("Check"), _other("BTN", "Bet", 5.6, "player69"), _hero("Raise", 11.1),
         _other("BTN", "All-In", 18.1, "player6g"), _hero("Call", 7)],
        (2.4, 7.4, 43.7, 43.7), hero_stack=4.8,
    )
    assert hand["effective_bb"] == 21.1
    assert hand["hero_starting_stack"] == 25.9
    assert [street.get("board") for street in hand["streets"]] == ["7hJc5s"]


@pytest.mark.parametrize("entries,board,issue", [
    ([_hero("Fold"), *[_other(None) for _ in range(4)]], [], "all_fold_walk_hero_first"),  # TM5963073078
    ([_other(None, "Raise", 2), _other(None, "Call"), _other(None, "Call"), _other(None),
      _other(None, "Call"), _hero("Fold"), _other(None, "Call")],
     ["2c", "3d", "4h"], "seven_max_sb_open_postflop_ambiguous"),  # TM5913201917
])
def test_ambiguous_seats_preserved_only_as_hints(entries, board, issue):
    columns = [{"name": "Pre-Flop", "entries": entries}]
    if board:
        columns.append({"name": "Flop", "entries": [_hero("Check")]})
    table = {"hero_cards": ["Kh", "Jd"], "hero_card_conf": 0.99, "board_cards": board}
    hand, parts, diag = _assemble_hand(table, columns)
    assert hand is not None and parts["ocr_confidence"] == 0
    if board:
        assert hand["hero_position"] == "SB"
    assert issue in diag["preflop_physics_issues"]
