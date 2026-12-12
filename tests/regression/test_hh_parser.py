"""Minimal GGPoker histories. Keep the raw seat, ante and action syntax."""

import pytest

from src.hands.hh_parser import parse_hand


def test_anted_level_uses_big_blind_and_post_ante_stack():
    hand = parse_hand("""Poker Hand #TM5963540471: Tournament #284938542, Level14(400/800(100))
Table '20' 8-max Seat #6 is the button
Seat 1: Hero (8,063 in chips)
Seat 2: A (4,660 in chips)
Seat 3: B (16,567 in chips)
Seat 4: C (40,398 in chips)
Seat 5: D (5,358 in chips)
Seat 6: E (50,149 in chips)
Seat 7: SB (18,017 in chips)
Hero: posts the ante 100
SB: posts the ante 100
SB: posts small blind 400
Hero: posts big blind 800
*** HOLE CARDS ***
Dealt to Hero [9c Th]
A: folds
B: folds
C: folds
D: folds
E: folds
SB: raises 800 to 1,600
Hero: calls 800
*** FLOP *** [3c 6c 7c]
SB: bets 3,200
Hero: raises 3,163 to 6,363 and is all-in
SB: calls 3,163
*** SUMMARY ***""")
    assert (hand["hand_id"], hand["hero_position"], hand["hero_hand"]) == ("TM5963540471", "BB", "9cTh")
    assert hand["effective_bb"] == 10.0  # (8063 - 100) / 800
    assert hand["preflop_actions"] == "F-F-F-F-F-R2.0-C"
    assert hand["streets"][0]["board"] == "3c6c7c"


def test_ante_allin_without_an_action_does_not_make_bb_walk():
    hand = parse_hand("""Poker Hand #TM5901976430: Tournament #280457497, Level16(20,000/40,000(5,000))
Table '73' 8-max Seat #8 is the button
Seat 1: SB (1,318,736 in chips)
Seat 2: Hero (1,283,487 in chips)
Seat 3: A (650,858 in chips)
Seat 4: B (95,921 in chips)
Seat 5: C (1,118,439 in chips)
Seat 6: Short (4,942 in chips)
Seat 7: D (1,033,228 in chips)
Seat 8: E (472,515 in chips)
Short: posts the ante 4,942
Hero: posts the ante 5,000
SB: posts the ante 5,000
SB: posts small blind 20,000
Hero: posts big blind 40,000
*** HOLE CARDS ***
Dealt to Hero [5c Kc]
A: folds
B: folds
C: folds
D: folds
E: folds
SB: raises 100,000 to 140,000
Hero: calls 100,000
*** FLOP *** [Th 8d 9h]
SB: bets 76,787
Hero: folds
*** SUMMARY ***""")
    assert (hand["hand_id"], hand["hero_position"], hand["hero_hand"]) == ("TM5901976430", "BB", "5cKc")
    assert hand["preflop_actions"] == "F-F-F-F-F-R3.5-C"
    assert hand["streets"][0]["board"] == "Th8d9h"


def test_three_handed_button_without_ante():
    hand = parse_hand("""Poker Hand #TM5963540999: Tournament #284938542, Level1(100/200)
Table '20' 3-max Seat #1 is the button
Seat 1: Hero (10,000 in chips)
Seat 2: A (10,000 in chips)
Seat 3: B (10,000 in chips)
A: posts small blind 100
B: posts big blind 200
*** HOLE CARDS ***
Dealt to Hero [Ah Ks]
Hero: raises 200 to 400
A: folds
B: calls 200
*** SUMMARY ***""")
    assert (hand["hero_hand"], hand["hero_position"], hand["effective_bb"]) == ("AhKs", "BTN", 50)


_SAMPLE_HH_EFF_STACK = """\
Poker Hand #TM5600280421: Tournament #264809938, ¥220 Hold'em No Limit - Level8(200/400) - 2026/02/17 15:00:00
Table '2' 8-max Seat #1 is the button
Seat 1: a1234567 (12,000 in chips)
Seat 2: Hero (10,400 in chips)
Seat 3: c3456789 (4,000 in chips)
Seat 4: d4567890 (15,000 in chips)
Seat 5: e5678901 (9,000 in chips)
Seat 6: f6789012 (7,000 in chips)
Seat 7: g7890123 (8,000 in chips)
Seat 8: h8901234 (6,000 in chips)
Hero: posts the ante 40
c3456789: posts the ante 40
a1234567: posts the ante 40
d4567890: posts the ante 40
e5678901: posts the ante 40
f6789012: posts the ante 40
g7890123: posts the ante 40
h8901234: posts the ante 40
Hero: posts small blind 200
c3456789: posts big blind 400
*** HOLE CARDS ***
Dealt to Hero [Qd Tc]
d4567890: folds
e5678901: folds
f6789012: folds
g7890123: folds
h8901234: folds
a1234567: folds
Hero: raises 9,960 to 10,160 and is all-in
c3456789: folds
Uncalled bet (9,760) returned to Hero
*** SUMMARY ***
Total pot 1,120 | Rake 0"""


def test_shorter_blind_caps_effective_stack_after_ante():
    hand = parse_hand(_SAMPLE_HH_EFF_STACK)
    assert hand["hero_position"] == "SB"
    assert hand["hero_chips"] == 10360
    assert hand["effective_bb"] == 9.9
    assert {9.9, 25.9} <= set(hand["stacks_bb"])


_SAMPLE_HH_PARTIAL_ANTE = """\
Poker Hand #TM5600281000: Tournament #264809938, ¥220 Hold'em No Limit - Level10(500/1000(100)) - 2026/02/17 16:00:00
Table '3' 8-max Seat #1 is the button
Seat 1: alpha (20000 in chips)
Seat 2: bravo (15000 in chips)
Seat 3: charlie ({amount} in chips)
Seat 4: Hero (12000 in chips)
Seat 5: echo (8000 in chips)
Seat 6: foxtrot (10000 in chips)
alpha: posts the ante 100
bravo: posts the ante 100
charlie: posts the ante {amount} and is all-in
Hero: posts the ante 100
echo: posts the ante 100
foxtrot: posts the ante 100
bravo: posts small blind 500
charlie: posts big blind 0 and is all-in
*** HOLE CARDS ***
Dealt to Hero [Qd Tc]
Hero: folds
echo: folds
foxtrot: folds
alpha: folds
bravo: folds
*** SUMMARY ***
Total pot {pot} | Rake 0"""


@pytest.mark.parametrize("amount", [30, 80])
def test_hh_parser_partial_ante_allin(amount):
    history = _SAMPLE_HH_PARTIAL_ANTE.format(amount=amount, pot=500 + amount)
    hand = parse_hand(history, include_folds=True)
    assert hand["stacks_bb"][-1] == 0.
    assert 19.9 in hand["stacks_bb"]
    assert hand["avg_stack_chips"] == round((20000 + 15000 + 12000 + 8000 + 10000 - 500) / 6, 1)
