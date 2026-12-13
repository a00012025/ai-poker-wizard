"""Map played actions to positions, line keys, EV loss and practice categories."""

import pytest

from src.ledger.spot_categorizer import (
    categorize_postflop_action,
    categorize_preflop,
    categorize_spot,
    classify_board_texture,
    compute_pot_type_from_preflop,
    compute_preflop_line_key,
    map_spot_to_gtow,
)


@pytest.mark.parametrize("actions,hero,seats,index,expected", [
    ("F-F-F-F-R2-F-F-C", "CO", 8, 0, "open_raise"),
    ("R2-F-F-F-F-F-F-F", "UTG", 8, 0, "open_raise"),
    ("R2-F-F-F-C-F-F-F", "CO", 8, 0, "facing_open"),
    ("F-F-F-F-R2-F-F-R8-C", "CO", 8, 1, "facing_3bet"),
    ("F-R2-C-F-R8-F-F-F", "CO", 8, 0, "squeeze"),
    ("F-F-F-F-R2-F-F-R8-R20-R50", "BB", 8, 1, "facing_4bet"),
    ("F-F-F-F-F-F-C-X", "BB", 8, 0, "limp_pot"),
    ("F-F-R2-F-F-F", "CO", 6, 0, "open_raise"),
    ("", "UTG", 8, 0, "open_raise"),
    ("F-F-F-F-R2-C-F-F", "BTN", 8, 0, "facing_open"),
    ("F-F-F-F-R2-C-F-F", "BB", 8, 0, "possible_squeeze"),
    ("F-F-R2-F-C-F-F-F", "SB", 8, 0, "possible_squeeze"),
    ("F-F-R2-F-F-R8-F-F", "BTN", 8, 0, "hero_3bet"),
    ("F-F-F-F-R2-F-F-R8", "BB", 8, 0, "hero_3bet"),
    ("F-F-R2-F-C-R8-F-F", "LJ", 8, 1, "vs_squeeze"),
    ("F-F-F-F-R2-C-F-R8", "CO", 8, 1, "vs_squeeze"),
    ("R2-F-F-F-F-F-F-F", "UTG+1", 8, 0, "facing_open"),
    ("F-F-R2-F-F-F-F-F", "HJ", 8, 0, "facing_open"),
])
def test_categorize_preflop(actions, hero, seats, index, expected):
    assert categorize_preflop(actions, hero, seats, action_index=index) == expected


@pytest.mark.parametrize("street,hero,prior,preflop,expected", [
    ("flop", "BB", [], "F-F-F-F-R2-F-F-R8-C", "cbet_oop"),
    ("flop", "BB", [("BB", "X"), ("CO", "R3")], "F-F-F-F-R2-F-F-C", "check_raise"),
    ("flop", "BTN", [("BB", "R3")], "F-F-F-F-F-R2-F-R8-C", "facing_cbet_ip"),
    ("turn", "BB", [], "F-F-F-F-R2-F-F-C", "probe"),
    ("flop", "BB", [], "F-F-F-F-R2-F-F-C", "probe"),
])
def test_categorize_postflop(street, hero, prior, preflop, expected):
    actions = [{"position": pos, "action": act} for pos, act in prior]
    assert categorize_postflop_action(street, hero, actions, preflop, 8) == expected


@pytest.mark.parametrize("board,expected", [
    ("Ks6h6s", "paired"), ("AhAdKs", "paired"), ("AhKh6h6d", "paired"),
    ("Ks9s3s", "monotone"), ("AhKhQh", "monotone"),
    ("Ks9s3h", "wet"), ("Jh9c8d", "wet"), ("7h8cTd", "wet"),
    ("2h3c4d", "wet"), ("2h3c5d", "wet"), ("8h2c3d", "wet"),
    ("Ah8c2d", "dry"), ("Qd9h4s", "dry"), ("Kd7h2s", "dry"),
    (None, None), ("", None),
])
def test_board_texture(board, expected):
    assert classify_board_texture(board) == expected


def test_heads_up_small_blind_acts_last_postflop():
    assert categorize_postflop_action("flop", "SB", [], "R2-C", 2) == "cbet_ip"
    assert categorize_postflop_action("flop", "BB", [], "R2-R8-C", 2) == "cbet_oop"
    assert categorize_postflop_action("flop", "SB", [], "F-F-F-F-F-F-R2-C", 8) == "cbet_oop"


def test_spot_categorize_full_hand():
    check = {"position": "BB", "action": "X"}
    hand = {
        "hero_position": "CO", "players_at_table": 8,
        "preflop_actions": "F-F-F-F-R2-F-F-C",
        "streets": [{"board": "Js6h5s", "actions": [check, {"position": "CO", "action": "R3"}]}],
    }
    assert categorize_spot(hand, "preflop") == ("open_raise", None)
    assert categorize_spot(hand, "flop", street_actions_before_hero=[check]) == ("cbet_ip", "wet")


@pytest.mark.parametrize("actions,hero,seats,expected", [
    ("F-F-F-R2-F-F-F-C", "BB", 8, "HJ-R"),
    ("F-F-F-F-R2-F-F-F", "BTN", 8, "CO-R"),
    ("F-F-R2-F-F-R8-F-F", "BB", 8, "LJ-R-BTN-RR-SB-F"),
    ("F-F-R2-F-C-R8-F-F", "SB", 8, "LJ-R-CO-C-BTN-RR"),
    ("C-C-F-F-F-R2-F-F", "SB", 8, "UTG-C-UTG+1-C-BTN-R"),
    ("F-F-F-F-R2-F-F-F", "CO", 8, ""),
    ("F-F-R2-F-R8-F-F-F", "BB", 8, "LJ-R-CO-RR-BTN-F-SB-F"),
    ("F-F-R2-F-F-F-F-F", "BB", 8, "LJ-R"),
    ("F-F-F-F-F-F-F-F", "BB", 8, ""),
    ("F-F-R2-R8-F-F", "SB", 6, "CO-R-BTN-RR"),
    ("F-R2-F", "BTN", 6, "HJ-R"),
])
def test_line_key_stops_before_hero(actions, hero, seats, expected):
    assert compute_preflop_line_key(actions, hero, seats) == expected


def test_line_key_later_decisions():
    # Hero's own raise counts toward the raise level but is excluded from the key.
    assert compute_preflop_line_key("F-F-F-F-R2-F-F-R8-R20", "BB", 8, 1) == "CO-R-CO-RRR"
    # Postflop decisions include the full preflop line.
    assert compute_preflop_line_key("F-R2-F-F-F-C", "HJ", 6, None) == "BB-C"
    assert compute_preflop_line_key("F-R2-F-C-F-F", "BTN", 6, None) == "HJ-R"
    assert "HJ-RR" in compute_preflop_line_key("R2-F-F-R8-F-F-F-F-C", "UTG", 8, None)


@pytest.mark.parametrize("actions,seats,expected", [
    ("F-R2-F-F-F-C", 6, "SRP"),
    ("R2-F-F-F-F-F-C-C", 8, "SRP"),
    ("F-F-F-F-F-AI7-F-C", 8, "SRP"),
    ("F-F-R2-C-AI12-F-F-F-F-F", 8, "squeezed"),
    ("R2-F-F-R8-F-F-F-F-C", 8, "3bet"),
    ("F-F-R2-R8-F-F-F-F-R20", 8, "4bet"),
    ("F-F-R2-F-C-R8-F-F", 8, "squeezed"),
    ("C-F-F-R3-F-F-F-F", 8, "iso"),
    ("F-F-F-F-F-F-F-F", 8, "unopened"),
    ("", 8, "unopened"),
])
def test_pot_type_from_preflop(actions, seats, expected):
    assert compute_pot_type_from_preflop(actions, seats) == expected

from src.ledger.leak_service import (  # noqa: E402
    DeviationMeta,
    compute_ev_loss,
    pick_best_ev_action,
    classify_aggression_direction,
)


@pytest.mark.parametrize("evs,action,expected", [
    ({"R2": 10.5, "X": 10.5}, "R2", 0),
    ({"R2": 10.5, "X": 10.5}, "X", 0),
    ({"R2": 10.5, "X": 10.3}, "X", 0.2),
    ({"R2": 10, "C": 9, "F": 8}, "F", 2),
    ({"F": 0}, "F", 0),
    ({"R2": 0.3, "X": 0.1 + 0.2}, "X", 0),
])
def test_ev_loss(evs, action, expected):
    loss = compute_ev_loss(evs, action)
    assert loss == (pytest.approx(expected, abs=1e-9) if expected else 0)


def test_ev_loss_missing_inputs():
    assert compute_ev_loss(None, "R2") is None
    assert compute_ev_loss({}, "R2") is None
    assert compute_ev_loss({"R2": 10.0}, None) is None
    assert compute_ev_loss({"R2": 10.0}, "X") is None


def test_pick_best_ev_action():
    assert pick_best_ev_action({"R2": 10.0, "C": 9.0, "F": 8.0}) == "R2"
    assert pick_best_ev_action({}) == None
    assert pick_best_ev_action(None) == None


def test_deviation_meta_to_jsonb_excludes_none():
    dm = DeviationMeta(villain_pos="HJ", pot_type="SRP")
    d = dm.to_jsonb()
    assert d == {"villain_pos": "HJ", "pot_type": "SRP"}
    assert "aggression_direction" not in d


@pytest.mark.parametrize("played,recommended,direction", [
    ("R2", "R2", "aligned"),
    ("F", "F", "aligned"),
    ("X", "R2", "too_passive"),
    ("C", "R3", "too_passive"),
    ("F", "AI", "too_passive"),
    ("R2", "X", "too_aggressive"),
    ("AI", "C", "too_aggressive"),
    ("R3", "F", "too_aggressive"),
    ("R2", "R3", "mixed"),
    ("R2", "AI", "mixed"),
    (None, "R2", None),
    ("R2", None, None),
])
def test_aggression_direction(played, recommended, direction):
    assert classify_aggression_direction(played, recommended) == direction


def test_map_spot_to_gtow_preflop():
    cases = {
        "nonsense_spot":   (None, None),
        "open_raise":       ("RFI",             "aggressor"),
        "facing_open":      ("vsSRP",           "caller_candidate"),
        "hero_3bet":        ("3bet",            "3bettor"),
        "facing_3bet":      ("vs3bet",          "opener"),
        "facing_4bet":      ("vs4bet",          "3bettor"),
        "squeeze":          ("Squeeze",         "squeezer"),
        "vs_squeeze":       ("vsSqueeze",       "opener"),
        "possible_squeeze": ("possibleSqueeze", "caller_candidate"),
        "limp_pot":         ("vsLimp",          "iso_candidate"),
    }
    for spot, expected in cases.items():
        actual = map_spot_to_gtow(spot, None, "preflop", hero_is_pf_aggressor=False)
        assert actual == expected, f"preflop spot {spot}"


@pytest.mark.parametrize("spot,pot,aggressor,expected", [
    ("cbet_ip", "SRP", True, ("SRP", "aggressor")),
    ("facing_cbet_oop", "3bet", False, ("3bet", "caller")),
    ("cbet_oop", "4bet", True, ("3bet", "aggressor")),
    ("cbet_ip", "squeezed", True, ("Squeeze", "aggressor")),
])
def test_map_spot_to_gtow_postflop(spot, pot, aggressor, expected):
    assert map_spot_to_gtow(spot, pot, "flop", hero_is_pf_aggressor=aggressor) == expected


@pytest.mark.integration
@pytest.mark.parametrize("hero_acted", [True, False])
def test_h2755_facing_donk_survives_analysis(monkeypatch, hero_acted):
    from src.solver import analyze_hand
    from src.ledger.spot_categorizer import categorize_spot

    monkeypatch.setattr(analyze_hand, "get_next_actions", lambda **kw: {"next_actions": {"available_actions": []}})
    monkeypatch.setattr(analyze_hand, "get_spot_solution", lambda **kw: None)
    lead = {"position": "SB", "action": "R4.8", "size": 4.8}
    actions = [lead, {"position": "LJ", "action": "C"}] if hero_acted else [lead]
    hand = {
        "players_at_table": 7, "hero_position": "LJ", "hero_hand": "KsKd",
        "effective_bb": 40, "preflop_actions": "F-R2.2-F-F-F-C-F",
        "streets": [{"board": "JsAsQh", "actions": actions}],
    }
    result = analyze_hand.analyze_hand_full(hand)
    flop, = (s for s in result["hero_spots"] if s["street"] == "flop")
    prior = flop["street_actions_before_hero"]
    assert prior == [lead]
    assert categorize_spot(hand, "flop", street_actions_before_hero=prior) == ("facing_probe", "wet")
    assert categorize_spot(hand, "flop", street_actions_before_hero=[])[0] == "cbet_ip"
