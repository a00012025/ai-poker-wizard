"""Natural8 screenshots with known OCR confusions and independent hand histories."""
from pathlib import Path

import pytest

from src.ocr.n8_parser import parse_n8_screenshot

pytestmark = pytest.mark.integration
IMAGES = Path(__file__).resolve().parents[2] / "data/hand_images/img"


def _hand(hand_id):
    result = parse_n8_screenshot((IMAGES / f"{hand_id}.png").read_bytes())
    assert result["hand"] is not None
    return result["hand"]


@pytest.mark.parametrize("hand_id,seats,hero,actions", [
    # Seat count includes an unseen BB after folds and excludes repeat decisions.
    ("TM5874599522", 8, "HJ", "F-F-F-F-F-F-F"),
    ("TM5878838656", 8, "HJ", "F-F-F-F-F-F-F"),  # false reaction signal
    ("TM5866594919", 8, "HJ", "F-R2-F-AI22.9-F-F-F-F-F"),  # ninth row
    ("TM5888079289", 8, "CO", "R2-F-F-C-F-F-C-C"),  # misleading button blob
    ("TM5864260610", 6, "CO", "F-R2-F-C-R4.61-F-C-C"),  # LJ acts twice
    ("TM5867350464", 8, "UTG", "F-F-F-F-AI9.66-F-C-F"),  # duplicated blind badge
    ("TM5880084296", 6, "CO", "F-R2.1-AI18.25-F-F-AI27.86-F"),
    ("TM5948149422", 6, "SB", "F-F-F-F-C-AI61.05-F"),  # explicit BB then fold
    ("TM5863596756", 7, "CO", "F-F-F-F-F-R12-F"),  # lone BB badge cannot prove six seats
    ("TM5873873849", 7, "HJ", "F-F-F-F-F-AI12.53-F"),  # duplicate hero marker
    ("TM5875125218", 8, "BTN", "F-F-F-F-F-F-R2-F"),  # folded name collision
    ("TM5873728921", 8, "CO", "R2-F-F-C-AI18.44-F-F-F-F-F"),  # short name fragment
    ("TM5867249597", 6, "LJ", "R2.2-C-F-AI48.27-F-F-F-C"),
    ("TM5896643578", 7, "CO", "F-F-F-R2-R5.5-F-F-AI17.85-F"),
    ("TM5963440627", 8, "UTG+1", "F-F-F-F-F-R3-C-F"),  # folded player's badge
    # Anonymous OCR fragments can invent a call, a check or a whole extra seat.
    ("TM5863942516", 8, "CO", "F-F-F-F-R2-F-F-F"),
    ("TM5875117949", 7, "BTN", "F-F-F-R2-F-C-C"),
    ("TM5875749360", 7, "SB", "F-F-F-F-F-C-X"),
    ("TM5867250087", 6, "LJ", "F-C-F-F-C-X"),
    ("TM5920751539", 8, "SB", "F-F-F-F-R2-F-F-C"),
    # Later players still act after a shove.
    ("TM5866698800", 8, "HJ", "F-F-F-R2.2-C-F-F-AI12.83-AI37.82-C"),
    ("TM5901336584", 4, "SB", "F-AI13.58-AI47.22-F"),
    ("TM5920473286", 6, "BTN", "F-C-F-AI22.7-F-C-C"),
    ("TM5863569047", 8, "SB", "R2-F-C-C-F-F-R11-F-C-F-C"),
])
def test_preflop_seats_and_action_order(hand_id, seats, hero, actions):
    hand = _hand(hand_id)
    assert hand["players_at_table"] == seats
    assert hand["hero_position"] == hero
    assert hand["preflop_actions"] == actions
    if hand_id == "TM5863569047":
        assert hand["hero_hand"] == "KsKc"


@pytest.mark.parametrize("hand_id,cards", [
    # False turn/river conflicts must never override known hole cards.
    ("TM5875583428", {"Kc", "4h"}),
    ("TM5896602760", {"7d", "5s"}),
    ("TM5919864282", {"5h", "4d"}),
    ("TM5920466966", {"Ts", "4h"}),
    # Weaker masked suits must not overwrite raw spades.
    ("TM5913549379", {"Js", "4c"}),
    ("TM5947067895", {"7s", "4s"}),
    ("TM5846885467", {"Kc", "2d"}),  # dim folded cards
    ("TM5864260800", {"6s", "5c"}),  # Q → 6
    ("TM5900728939", {"7c", "6s"}),  # 5 → 6
    ("TM5864409893", {"Td", "7c"}),  # K → T
    ("TM5887576003", {"Kc", "6c"}),  # Q → K
    ("TM5920382283", {"Qd", "Js"}),  # high-margin Q must stay Q
    ("TM5920326093", {"Qc", "9h"}),  # 5 → 9
    ("TM5874042561", {"8c", "4c"}),  # spade/club tie
    ("TM5920381830", {"Jd", "9h"}),  # heart/diamond tie
])
def test_hero_ranks_and_suits(hand_id, cards):
    combo = _hand(hand_id)["hero_hand"]
    assert {combo[:2], combo[2:]} == cards


def test_empty_turn_river_columns_do_not_create_phantom_board_cards():
    flop, = _hand("TM5863485128")["streets"]
    assert "card" not in flop
    assert {flop["board"][i:i + 2] for i in range(0, len(flop["board"]), 2)} == {"Qh", "Th", "5s"}


@pytest.mark.parametrize("hand_id", [
    "TM5846884867", "TM5875362766", "TM5863067643", "TM5867249527", "TM5962883091",
])
def test_allin_and_reaction_seats_match_history(hand_id):
    import json
    from src.ocr.comparison import compare

    hand = _hand(hand_id)
    path = IMAGES.parents[1] / "pokercraft_corpus/ground_truth/ground_truth.jsonl"
    with path.open() as source:
        truth = next(row["ground_truth"] for row in map(json.loads, source) if row["hand_id"] == hand_id)
    fields = compare(hand, truth)
    assert fields["table_size"] and fields["hand_exact_sized"]


@pytest.mark.parametrize("image", [
    IMAGES / "TM5846884903.png",  # swapped SB and BTN
    IMAGES / "TM5913202014.png",  # unpriced raise
    IMAGES / "TM5846885824.png",  # wrong seat count
])
def test_ambiguous_hands_cannot_skip_vision(image):
    result = parse_n8_screenshot(image.read_bytes())
    assert result["confidence"] < 0.80 or result["card_confidence"] < 0.70


def test_false_preflop_board_conflict_keeps_hero_cards():
    assert _hand("TM5846885329")["hero_hand"] == "5h4h"
