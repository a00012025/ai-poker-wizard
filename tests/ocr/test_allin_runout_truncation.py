"""Only streets with decisions can contribute cards to the solver board."""

import pytest

from src.ocr.n8_actions import _build_streets


def _hero(action, size=None):
    return {"type": "hero", "action": action, "size": size}


def _other(position, action, size=None):
    return {"type": "opponent", "position": position, "action": action, "size": size}


@pytest.mark.parametrize("players,flop,turn,board,play_turn", [
    (["HJ", "BB"], [_hero("all-in", 7.3), _other("BB", "call")], [], "5s Qh Th 7h 2d", False),
    (["BTN", "SB"], [_other("SB", "all-in", 10), _hero("call")], [_hero("check")], "9s 6d 7s Kc", False),
    (["HJ", "BB"], [_hero("check"), _other("BB", "bet", 2), _hero("call")],
     [_hero("check"), _other("BB", "check")], "5s Qh Th 7h", True),
])
def test_flop_allin_closes_runout_even_with_phantom_turn(players, flop, turn, board, play_turn):
    cards = board.split()
    columns = [{"name": "flop", "entries": flop}, {"name": "turn", "entries": turn},
               {"name": "river", "entries": []}]
    streets = _build_streets(columns, cards, "LJ HJ CO BTN SB BB".split(),
                             hero_position=players[0], active_positions=players)
    assert streets[0]["board"] == "".join(cards[:3])
    assert "card" not in streets[0]
    assert [street["card"] for street in streets[1:]] == (cards[3:] if play_turn else [])


def test_sized_allin_keeps_solver_code_and_commitment():
    """H3459: a call facing a shove has no raise option."""
    entries = [_other("SB", "All-In", 17.1), _hero("Call", 17.1)]
    players = ["SB", "BTN"]
    turn, = _build_streets([{"name": "Turn", "entries": entries}], "Qs Qd 5d 3c".split(),
                            players, hero_position="BTN", active_positions=players)
    jam, call = turn["actions"]
    assert jam["action"] == "R17.1" and jam["allin"] is True
    assert call["action"] == "C" and "allin" not in call


def test_cold_caller_fold_cannot_belong_to_bettor():
    """H3531: BB's fold was misread as a second SB action."""
    entries = [_other("SB", "Bet", 3.6), _other("SB", "Fold"), _hero("Call", 3.6)]
    flop, = _build_streets([{"name": "Flop", "entries": entries}], "Th 2c 6h".split(),
                            "UTG UTG+1 MP MP1 CO BTN SB BB".split(),
                            hero_position="CO", active_positions=["CO", "SB", "BB"])
    assert [(row["position"], row["action"]) for row in flop["actions"]] == [
        ("SB", "R3.6"), ("BB", "F"), ("CO", "C"),
    ]
