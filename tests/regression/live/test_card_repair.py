import pytest
from src.live.shorthand import repair_card_literals_from_block, split_batch

from .examples import _repair_cards


def test_live_card_literal_repair_locks_raw_ranks():
    fixed, notes = _repair_cards(
        "Eff 50bb u+1 open hero bb Qd7d call\nQ93 x x\n2s b3 c\n9h x b7 f",
        "Jd7d", "Jc9d3h", "3s", "8h",
    )
    flop, turn, river = fixed["streets"]
    assert fixed["hero_hand"] == "Qd7d"
    assert flop["board"][::2] == "Q93"
    assert (turn["card"], river["card"]) == ("2s", "9h")
    for original in ("Jd7d", "Jc9d3h", "3s", "8h"):
        assert any(original in note for note in notes)


def test_class_only_notes_never_gain_invented_suits():
    fixed, _ = _repair_cards(
        "Eff 22bb hero sb r3 AJo bb c\nK36rainbow b2 c\nK x x", "AhJd", "Qh3d6s", "Qd",
    )
    assert fixed["hero_hand"] == "AJo"
    assert fixed["streets"][0]["board"][::2] == "K36"
    assert fixed["streets"][1]["card"][0] == "K"
    preflop, notes = _repair_cards("Hero bb 16bb Qd7d fold", "Qd7d")
    assert preflop["hero_hand"] == "Qd7d" and not notes


@pytest.mark.parametrize("raw, boards", [
    ("Q93 x x\n2s b3 c\n9h x b7 f", ("Qc9d3h", "2s")),
    ("", ("Ah7d2c",)),
    ("Q9 x x", ("Qc9d3h",)),
    ("Qd9h3c x x", ("Qd9h3c",)),
    ("KsJ 2 rainbow b2 c\nA x x\n2 b7 c", ("KsJc2d", "Ac")),
    ("A x x\n2 b7 c", ("KsJc2d", "Ac")),
])
def test_refuse_misaligned_streets_or_duplicate_hero_cards(raw, boards):
    fixed, notes = _repair_cards(f"Eff 50bb u+1 open hero bb Qd7d call\n{raw}", "Qd7d", *boards)
    assert fixed is None and notes


@pytest.mark.parametrize("raw, boards, ranks", [
    ("AK8r x b2 f", ("AK8r",), "AK8"),
    ("AQ3 x b2 c\n9 x x", ("AcQc3c", "9c"), "AQ3"),
    ("QJ2 rainbow x b2 c", ("QJ2 rainbow",), "QJ2"),
])
def test_rank_only_suit_fill_is_rainbow_without_repair_warning(raw, boards, ranks):
    fixed, notes = _repair_cards(f"Eff 20bb hero co open AhTs bb call\n{raw}", "AhTs", *boards)
    flop, *rest = fixed["streets"]
    board = flop["board"]
    assert board[::2] == ranks
    assert len(set(board[1::2])) == 3
    assert "Ah" not in board
    if rest:
        assert rest[0]["card"][1] not in board[1::2]
    assert not notes


def test_multi_token_flop_does_not_shift_turn_and_river():
    fixed, _ = _repair_cards(
        "Eff 30bb Hero utg raise As5s hj call\nKsJ 2 rainbow hero bet 2bb hj call\n"
        "A x x\n2 Hero bet 7bb lj call", "As5s", "KsJc2d", "Ac", "2c",
    )
    flop, turn, river = fixed["streets"]
    assert (flop["board"], turn["card"], river["card"]) == ("KsJc2d", "Ah", "2c")


def test_live_card_literal_repair_accepts_street_labels_and_comments():
    """Owner live notes may include Markdown quote coaching comments and
    street labels. Comments are ignored; 'Flop 8s3s2d' still locks the board."""
    text = ("### TMT 前哨 Day 2\n"
            "Eff 17bb lj raise hero bb call 54o\n"
            "Flop 8s3s2d x lj b1.5 hero raise 5 lj c\n"
            "8d hero all in 10bb Lj fold\n"
            "> Turn should bet 20%?\n"
            "Eff20bb Ac8c Lj open bb call\n"
            "9c9s5c x b1.5 c")
    blocks = split_batch(text)
    assert len(blocks) == 2
    assert ">" not in blocks[0] and "###" not in blocks[0]
    fixed, _ = repair_card_literals_from_block(blocks[0], {
        "players_at_table": 8, "effective_bb": 17,
        "hero_position": "BB", "hero_hand": "65o",
        "preflop_actions": "F-F-R2-F-F-F-F-C",
        "streets": [{"board": "9c4d2h", "actions": []}, {"card": "7d", "actions": []}],
    })
    assert fixed is not None
    assert fixed["hero_hand"] == "54o"
    assert fixed["streets"][0]["board"] == "8s3s2d"
    assert fixed["streets"][1]["card"] == "8d"


def test_live_card_literal_repair_accepts_mixed_suited_flop_token():
    """Flops like 6c4c3 / 4hQh2 mix exact-suit cards with a rank-only card.
    They must still count as the flop literal; otherwise turn/river hints shift
    and create duplicate-card validation failures."""
    block = ("Eff 30bb Lj raise hj call hero bb call 6s5d\n"
             "6c4c3 x lj bet 4bb hero raise 9bb lj call\n"
             "Ad pot 25bb, x lj bet 10bb hero call\n"
             "Jh x x")
    parsed = {
        "players_at_table": 8, "effective_bb": 30,
        "hero_position": "BB", "hero_hand": "6s5d",
        "preflop_actions": "F-F-R2-C-F-F-F-C",
        "streets": [
            {"card": "Ad", "actions": []},
            {"card": "Jh", "actions": []},
            {"card": "Jh", "actions": []},
        ],
    }
    fixed, _ = repair_card_literals_from_block(block, parsed)
    assert fixed is not None
    assert fixed["streets"][0]["board"][0:4] == "6c4c"
    assert fixed["streets"][0]["board"][4] == "3"
    assert fixed["streets"][1]["card"] == "Ad"
    assert fixed["streets"][2]["card"] == "Jh"
