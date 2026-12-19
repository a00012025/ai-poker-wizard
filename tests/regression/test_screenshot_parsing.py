"""Normalize unstructured image actions before the solver consumes them."""

from src.hands import parsing as hand_parsing


def test_normalize_cards_handles_list_of_string_actions():
    """Normalize bare vision tokens before filtering folded players."""
    hand = {
        "players_at_table": 8,
        "hero_position": "BB",
        "hero_hand": "8h5h",
        "preflop_actions": "F-F-R2-F-F-F-F-C",
        "streets": [{
            "board": "5d6dQh",
            "actions": ["X", "R1.4", "R5.2", "F"],
        }],
    }
    hand_parsing.normalize_cards(hand)
    hand_parsing.fix_folded_players(hand)
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [
        ("BB", "X"), ("LJ", "R1.4"), ("BB", "R5.2"), ("LJ", "F"),
    ]
