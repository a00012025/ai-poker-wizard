"""Parsed hands keep source-specific evidence when handed to the coach."""
import pytest

from src.hands.description import describe_hand


@pytest.mark.parametrize("hand_id, live", [(None, False), ("H20", False), ("live:1", True)])
def test_hand_description_keeps_street_order_and_only_live_repairs(hand_id, live):
    hand = dict(hero_position="BTN", hero_hand="AsKs", effective_bb=24.5,
                preflop_actions="R2-C", num_players=5, _repairs=["BB call"], streets=[
                    dict(board="Tc7s4d", actions=[dict(position="BB", action="X")]),
                    dict(card="Jd", actions=[dict(position="BTN", action="B", size=3)]),
                ])
    description = describe_hand(hand, hand_id=hand_id, live=live)
    assert description.index("BB:X") < description.index("J🔷") < description.index("BTN:B")
    assert ("BB call" in description) == live
    assert ("3bb" in description) == live
    assert ("5人" in description) == bool(hand_id)
    if hand_id:
        assert hand_id in description
    assert "A♠️K♠️" in description


def test_range_review_does_not_claim_a_specific_hand():
    hand = dict(hero_position="BB", no_hero_hand=True, preflop_actions="R2-C", effective_bb=40)
    assert "範圍" in describe_hand(hand, hand_id="H34")
    assert "R2-C" in describe_hand(hand)
