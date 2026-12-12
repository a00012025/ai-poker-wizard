"""Action-line groupings and street tags used for online statistics."""


import pytest

from src.ledger.spot_taxonomy import (
    board_suit,
    classify_preflop,
    eff_stack_cat,
    ip_oop,
    pos_cat,
    walk_spots,
)
from tests.regression.ledger_fixtures import _archive, _point


@pytest.mark.parametrize("hero,prior,category,parent,leaf", [
    ("BTN", [("UTG", "F"), ("LJ", "F"), ("HJ", "F"), ("CO", "F")],
     "RFI", "BTN_RFI", None),
    ("BTN", [("UTG", "F"), ("LJ", "F"), ("HJ", "R2.5")],
     "vsOpen", "BTN_vsOpen", "BTN_vsOpen_MP"),
    ("BTN", [("HJ", "R2.5"), ("CO", "C")],
     "vsRaiseCall", "LP_vsRaiseCall", "LP_vsRaiseCall_vMP_IP"),
    ("CO", [("CO", "R2.5"), ("BTN", "F"), ("SB", "R9"), ("BB", "F")],
     "vs3bet", "LP_vs3bet", "LP_vs3bet_vSB_IP"),
    ("CO", [("CO", "R2.5"), ("BTN", "F"), ("SB", "F"), ("BB", "R9")],
     "vs3bet", "LP_vs3bet", "LP_vs3bet_vBB_IP"),
    ("BB", [("CO", "R2.5"), ("BTN", "R8"), ("SB", "F")],
     "vs3bet", "BB_vs3bet", "BB_vs3bet_vLP_OOP"),
    ("HJ", [("UTG", "R2"), ("HJ", "C"), ("CO", "F"), ("BTN", "F"), ("SB", "F"), ("BB", "R9"), ("UTG", "F")],
     "vsSqueeze", "MPflat_vsSqueeze", "MPflat_vsSqueeze_vBB_IP"),
    ("HJ", [("HJ", "R2"), ("CO", "C"), ("BTN", "F"), ("SB", "F"), ("BB", "R9")],
     "vsSqueeze", "MP_vsSqueeze", "MP_vsSqueeze_vBB_IP"),
    ("BB", [("SB", "C")], "discarded", "discarded:faced_limp", None),
    ("SB", [("HJ", "F"), ("CO", "F"), ("BTN", "F"), ("SB", "C"), ("BB", "R3")],
     "discarded", "discarded:hero_limped", None),
])
def test_spot_taxonomy_preflop_lines(hero, prior, category, parent, leaf):
    result = classify_preflop(hero, prior, 8)
    assert (result["category"], result["l1"], result["l2"]) == (category, parent, leaf)


def test_spot_taxonomy_categories():
    assert (pos_cat("UTG+2"), pos_cat("HJ")) == ("EP", "MP")
    assert (board_suit("Kh6h4h"), board_suit("Kh6s4h")) == ("monotone", "two_tone")
    assert [eff_stack_cat(bb) for bb in (60, 30, 12)] == ["large", "medium", "short"]


def test_spot_taxonomy_ip_oop_uses_global_position_order():
    """Absent seats never change button-relative order, except SB is BTN heads-up."""
    from itertools import combinations

    assert ip_oop("SB", "BB", 2) == "IP"
    assert ip_oop("BB", "SB", 2) == "OOP"
    order = ["SB", "BB", "UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN"]
    for npl in range(3, 10):
        for first, last in combinations(order, 2):
            assert ip_oop(first, last, npl) == "OOP"
            assert ip_oop(last, first, npl) == "IP"


@pytest.mark.integration
def test_spot_taxonomy_7max_utg1_vs_sb_repro():
    """Production 5/27 QsTs: 7-max UTG+1 opens, SB 3bets, hero calls;
    SB acts first on flop/turn, so hero is IP on every affected leaf."""

    def gp(street, pos, code, selected=False):
        result = _point(street.upper(), pos, code)
        actions = [dict(selected=True, correctness="BEST_MOVE", ev_loss=0)] if selected else []
        result["analysis_solved"] = dict(available_actions=actions)
        return result

    detail = {"game_analysis": {"warning_status": "OK", "game_points": [
        gp("preflop", "UTG+1", "R2", True), gp("preflop", "LJ", "F"),
        gp("preflop", "HJ", "F"), gp("preflop", "CO", "F"),
        gp("preflop", "BTN", "F"), gp("preflop", "SB", "R5"),
        gp("preflop", "BB", "F"), gp("preflop", "UTG+1", "C", True),
        gp("flop", "SB", "R3.5"), gp("flop", "UTG+1", "C", True),
        gp("turn", "SB", "RAI"), gp("turn", "UTG+1", "F", True),
    ]}}
    row = {"hand_id": "ip-repro", "player_position": "UTG+1", "total_players": 7,
           "pot_type": "3bet", "preflop_game_depth": 25.125,
           "solution_status": "OK", "boards": ["Tc9d5d4d"]}
    spots = list(walk_spots(row, detail))
    assert spots[1]["leaf"] == "EP_vs3bet_vSB_IP"
    assert spots[2]["leaf"] == "flop:3bet:EPvSB:IP:vs_bet"
    assert spots[3]["leaf"] == "turn:3bet:EPvSB:IP:[b-c]:vs_bet"


@pytest.mark.integration
def test_spot_taxonomy_walk_fixture():
    spots = list(walk_spots(*_archive("eef0b07b")))
    assert len(spots) == 6
    assert spots[0]["leaf"] == "SB_RFI"
    assert spots[1]["leaf"] == "flop:SRP:SBvBB:OOP:first_to_act"
    riv = spots[-1]
    assert riv["leaf"] == "river:SRP:SBvBB:OOP:[b-c|x-b-c]:vs_bet"
    assert round(riv["ev_loss_bb"], 3) == 22.663
    assert riv["tags"]["board_suit"] == "monotone"
