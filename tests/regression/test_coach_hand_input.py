"""Action attribution and explicit user corrections before solver analysis."""

import pytest

from src.hands import parsing as hand_parsing


def test_h3817_text_hu_unlabelled_actions_follow_postflop_order():
    """H3817. Repair legal but reversed HJ-vs-BTN action ownership."""
    hand = {
        "gametype": "MTTGeneral", "players_at_table": 8,
        "effective_bb": 50, "hero_position": "HJ", "hero_hand": "QdJs",
        "preflop_actions": "F-F-F-R2-F-C-F-F",
        "streets": [
            {"board": "6hAc5d", "actions": [
                {"position": "BTN", "action": "X"},
                {"position": "HJ", "action": "X"}]},
            {"card": "2c", "actions": [
                {"position": "BTN", "action": "R", "size": 9},
                {"position": "HJ", "action": "C"}]},
            {"card": "Kc", "actions": [
                {"position": "BTN", "action": "R", "size": 12},
                {"position": "HJ", "action": "F"}]},
        ],
    }

    hand_parsing.normalize_text_action_tokens(hand)

    assert [[(a["position"], a["action"]) for a in street["actions"]]
         for street in hand["streets"]] == [
            [("HJ", "X"), ("BTN", "X")],
            [("HJ", "R9"), ("BTN", "C")],
            [("HJ", "R12"), ("BTN", "F")],
        ]


def test_h4048_both_icm_parsers_keep_co_open():
    raw = "Icm 10% avg 19bb Co has 24bb hero btn has 17bb\nCo r2 hero btn all in AQo"
    hand = hand_parsing.parse_structured_icm_range_query(raw)
    assert hand["hero_hand"] == "AQo"
    assert hand["player_stacks"] == [None, None, None, None, 24, 17, None, None]
    assert hand["preflop_actions"] == "F-F-F-F-R2-AI17-F-F"

    # Independently model the parser omission without borrowing repaired events.
    hand = {
        "gametype": "MTTGeneral", "tournament_type": "icm",
        "players_at_table": 8, "effective_bb": 17,
        "hero_position": "BTN", "hero_hand": "AQo",
        "player_stacks": [None, None, None, None, 24, 17, None, None],
        "preflop_actions": "F-F-F-F-F-AI17-F-F",
    }
    hand_parsing.normalize_text_action_tokens(hand, raw)
    assert hand["preflop_actions"] == "F-F-F-F-R2-AI17-F-F"


@pytest.mark.parametrize("players,hero,line,flop,expected", [
    (2, "SB", "R2-C", "X-R2-C", [["BB", "SB", "BB"]]),
    (8, "CO", "F-F-F-F-R2-C-F-C", "X-X-R3-F-C", [["BB", "CO", "BTN", "BB", "CO"], ["CO", "BTN", "CO"]]),
])
def test_postflop_order_starts_with_bb_and_omits_folded_seats(players, hero, line, flop, expected):
    streets = [{"board": "Qc7d2h", "actions": flop}]
    if players == 8:
        streets.append({"card": "4s", "actions": "X-R8-C"})
    hand = {"players_at_table": players, "hero_position": hero, "hero_hand": "AsKs",
            "preflop_actions": line, "streets": streets}
    hand_parsing.normalize_text_action_tokens(hand)
    assert [[a["position"] for a in street["actions"]] for street in hand["streets"]] == expected


def test_h3870_text_replays_events_and_restores_missing_flop_check():
    """H3870. Restore the missing check without inventing a ghost BB call."""
    user_text = """Eff 14bb utg raise sb call hero bb call JhTd
Ad7dJc x b2.5 fold call
8d x x
Jd all in fold"""
    hand = {
        "gametype": "MTTGeneral", "players_at_table": 8,
        "effective_bb": 14, "hero_position": "BB", "hero_hand": "JhTd",
        "preflop_actions": "R2-F-F-F-F-C-C",
        "preflop_events": [
            {"actor": "UTG", "action": "R2"},
            {"actor": "SB", "action": "C"},
            {"actor": "BB", "action": "C"},
        ],
        "streets": [
            {"board": "Ad7dJc", "actions": [
                {"position": "SB", "action": "R2.5", "size": 2.5},
                {"position": "UTG", "action": "F"},
                {"position": "BTN", "action": "C"},
            ]},
            {"card": "8d", "actions": "X-X"},
            {"card": "Jd", "actions": "AI-F"},
        ],
    }

    hand_parsing.normalize_text_action_tokens(hand, user_text)

    assert hand["preflop_actions"] == "R2-F-F-F-F-F-C-C"
    assert [[(a["position"], a["action"]) for a in street["actions"]]
         for street in hand["streets"]] == [
            [("SB", "X"), ("BB", "R2.5"), ("UTG", "F"), ("SB", "C")],
            [("SB", "X"), ("BB", "X")],
            [("SB", "AI"), ("BB", "F")],
        ]


@pytest.mark.parametrize("position,parsed,text,expected", [
    pytest.param("UTG", "KTo", "Eff 12bb utg kts 要 all in 嗎", "KTs", id="H3874-suited"),
    *[pytest.param("BB", "A8s", f"Eff 23bb utg r2 hj call btn call hero bb call {literal}\n"
                  "6c7d5s x x b6 fold call fold\nJs x x\n7c all in call", "Ac8c", id=f"H3945-{literal}")
      for literal in ("Ac8c", "Ac 8c")],
])
def test_explicit_hero_hand_overrides_parsed_class(position, parsed, text, expected):
    hand = {"hero_position": position, "hero_hand": parsed}
    assert hand_parsing.repair_text_hero_hand_literal(hand, text) == expected
    assert hand["hero_hand"] == expected


@pytest.mark.parametrize("text,extra", [
    ("hero BB A8s\nAc 8c 4d x x", {}),
    ("hero BB A8s villain Ac8c", {}),
    ("hero BB A8s BTN Ac8c", {}),
    ("hero BB Ac8c or Ah8h", {}),
    ("hero BB Kc8c", {}),
    ("hero BB Ac8c", {"no_hero_hand": True}),
    ("hero BB AcAc", {}),
])
def test_text_combo_repair_does_not_guess_hero_cards(text, extra):

    hand = {"hero_position": "BB", "hero_hand": "A8s", **extra}
    assert hand_parsing.repair_text_hero_hand_literal(hand, text) is None
    assert hand["hero_hand"] == "A8s"


def test_build_streets_sole_villain_overrides_position_mislabel():
    """H3517. A folded LJ cannot own the lone BB’s flop bet and turn shove."""
    from src.ocr.n8_actions import _build_streets
    street_cols = [
        {"name": "Flop", "entries": [
            {"type": "opponent", "position": "LJ", "player_name": "jch_",
             "action": "Bet", "size": 4.5},
            {"type": "hero", "action": "Call", "size": 4.5}]},
        {"name": "Turn", "entries": [
            {"type": "opponent", "position": "LJ", "player_name": "jch_",
             "action": "All-In", "size": 14.3},
            {"type": "hero", "action": "Call", "size": 14.3}]},
    ]
    pos_order = ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    streets = _build_streets(street_cols, ["Ts", "Th", "9h", "4d"], pos_order,
                             hero_position="UTG+1",
                             active_positions=["UTG+1", "BB"])
    flop = streets[0]["actions"]
    assert flop[0]["position"] == "BB", "lone villain attributed to BB not LJ"
    assert flop[0]["action"] == "R4.5"
    assert flop[1]["position"] == "UTG+1"
    turn = streets[1]["actions"]
    assert turn[0]["position"] == "BB", "turn shove also attributed to BB"
    assert turn[0].get("allin"), "all-in flag preserved"


def test_build_streets_keeps_multiway_inference():
    """3-way: no sole villain → keep the existing per-row position inference."""
    from src.ocr.n8_actions import _build_streets
    street_cols = [
        {"name": "Flop", "entries": [
            {"type": "opponent", "position": "SB", "player_name": "a", "action": "Check"},
            {"type": "opponent", "position": "BTN", "player_name": "b", "action": "Bet", "size": 2.0},
            {"type": "hero", "action": "Call", "size": 2.0}]},
    ]
    pos_order = ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    streets = _build_streets(street_cols, ["Ts", "Th", "9h"], pos_order,
                             hero_position="CO",
                             active_positions=["CO", "SB", "BTN"])
    poss = [a["position"] for a in streets[0]["actions"]]
    # Two distinct opponents preserved — the sole-villain override must NOT fire.
    assert "SB" in poss and "BTN" in poss, "multiway positions preserved"
    assert poss[2] == "CO", "hero action keeps hero position"


@pytest.mark.parametrize("actions, expected", [
    ([("LJ", "R4.5"), ("UTG+1", "C")], [("LJ", "R4.5"), ("UTG+1", "C")]),
    ([("LJ", "X"), ("BB", "R3"), ("UTG+1", "C")], [("BB", "R3"), ("UTG+1", "C")]),
])
def test_folded_seat_drops_a_ghost_check_but_keeps_the_bet_that_was_called(actions, expected):
    hand = {
        "players_at_table": 8,
        "preflop_actions": "F-R2.2-F-F-F-F-F-R6.5-C",
        "streets": [{"board": "TsTh9h", "actions": [
            {"position": position, "action": code} for position, code in actions
        ]}],
    }
    hand_parsing.fix_folded_players(hand)
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == expected


@pytest.mark.parametrize("felt", ["purple", "green", "dark", "unknown", None])
def test_h3518_only_purple_suggests_a_final_table(felt):
    from src.ocr.n8_parser import _flag_possible_ft

    hand = {"hero_position": "BTN"}
    _flag_possible_ft(hand, felt)
    assert hand.get("possible_ft") is (True if felt == "purple" else None)
    assert not {"phase", "tournament_type"} & hand.keys()


def test_explicit_final_table_needs_no_hint():
    from src.ocr.n8_parser import _flag_possible_ft

    hand = {"hero_position": "BTN", "tournament_type": "icm", "phase": "FT"}
    _flag_possible_ft(hand, "purple")
    assert "possible_ft" not in hand
