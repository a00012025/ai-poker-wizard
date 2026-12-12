"""Solver action walking and multiway node selection."""

import pytest

from analyze_hand import analyze_hand_full


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("cards,flop,turn,bet,flop_key,turn_key", [
    ("66", "Js6h5s", "Kc", {"action": "R6.6", "size": 6.6}, "board", "card"),
    ("AKs", "As7d2c", "Tc", {"action": "X"}, "cards", "cards"),
])
def test_chip_ev_multi_street(cards, flop, turn, bet, flop_key, turn_key):
    # The parser can return "cards" for both streets.
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "hero_position": "CO",
        "hero_hand": cards,
        "preflop_actions": "F-F-F-F-R2-F-F-C",
        "streets": [
            {flop_key: flop, "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R2", "size": 2.0},
            ]},
            {turn_key: turn, "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", **bet},
            ]},
        ],
    })
    assert result["solutions"][0] is not None
    assert result["hero_position"] == "CO"
    assert result["hero_hand"] == cards
    assert not result["is_icm"] and not result["stacks"]
    assert {"flop", "turn"} <= result["street_states"].keys()


@pytest.mark.gtow
@pytest.mark.integration
def test_chip_ev_3way_cold_call_fallback():
    """Chip EV: 3-way cold call preflop falls back to HU for hero's second decision."""
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "players_at_table": 8,
        "effective_bb": 100,
        "hero_position": "HJ",
        "hero_hand": "K9s",
        "preflop_actions": "F-F-F-R2-R6-F-F-C-C",
        "streets": [],
    })
    preflop_spots = [s for s in result["hero_spots"] if s["street"] == "preflop"]
    assert len(preflop_spots) >= 2, f"expected 2 preflop spots, got {len(preflop_spots)}"
    # Second spot should have a solution (HU fallback)
    second_sol = result["solutions"][1]
    assert second_sol is not None, "second preflop spot should have HU fallback solution"
    # Should mention multiway approximation
    assert "cold caller" in result["text"].lower()


@pytest.mark.gtow
@pytest.mark.integration
def test_preflop_continuation_spot_for_facing_4bet_call():
    """H3427: hero's preflop call facing a 4-bet must be its own solver node."""

    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "hero_hand": "TsTc",
        "hero_position": "SB",
        "preflop_actions": "F-F-F-F-R2.1-R7-F-R18-C",
        "players_at_table": 7,
        "hero_starting_stack": 20.4,
        "streets": [
            {"board": "4dKc9h", "actions": [
                {"action": "X", "position": "SB"},
                {"size": 12.0, "action": "R12", "position": "BTN"},
                {"action": "F", "position": "SB"},
            ]},
        ],
    })
    facing = result["hero_spots"][1]
    assert facing["street"] == "preflop"
    assert facing["taken_code"] == "C"
    assert result["solutions"][1] is not None
    assert "Facing 4-bet" in result["text_compact"]
    assert "Hero call" in result["text_compact"]


@pytest.mark.gtow
@pytest.mark.integration
def test_preflop_pending_facing_allin_uses_allin_effective_depth():
    """H3428: initial-round AI action reopens a visible 20bb facing-all-in node."""

    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "hero_hand": "6s6c",
        "effective_bb": 37.8,
        "hero_position": "UTG",
        "player_stacks": [17.9, 30.8, 6.4, 10.9, 9.1, 25.7, 71.9, 37.3],
        "preflop_actions": "R2-F-F-AI19.9-F-F-F-F",
        "players_at_table": 8,
        "hero_starting_stack": 39.3,
    })

    compact = result["text_compact"]
    preflop_spots = result["hero_spots"]
    assert "6♠️6☘️" in compact and "6♠️6☘️" in result["text"]
    assert "20bb" in compact and "Facing all-in" in compact
    assert result["solutions"][1] is not None
    assert preflop_spots[1]["params"]["depth"] == 20.125
    assert "RAI" in preflop_spots[1]["params"]["preflop_actions"]


@pytest.mark.gtow
@pytest.mark.integration
def test_seven_max_padded_utg_facing_3bet_spot_from_sb():
    """H3431: 7-max UTG maps to solver UTG+1 and must expose the SB 3-bet call node."""

    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "hero_hand": "QsTs",
        "effective_bb": 23.4,
        "hero_position": "UTG",
        "player_stacks": [41.9, 6.7, 57.7, 18.9, 28.7, 16.4, 14.9],
        "preflop_actions": "R2-F-F-F-F-R5-F-C",
        "players_at_table": 7,
        "hero_starting_stack": 23.4,
        "streets": [
            {"board": "5dTc9d", "actions": [
                {"size": 3.5, "action": "R3.5", "position": "SB"},
                {"size": 3.5, "action": "C", "position": "UTG"},
            ]},
            {"card": "4d", "actions": [
                {"size": 18.9, "action": "R18.9", "position": "SB"},
                {"action": "F", "position": "UTG"},
            ]},
        ],
    })

    facing = result["hero_spots"][1]
    assert facing["street"] == "preflop" and facing["taken_code"] == "C"
    assert facing["solver_hero_pos"] == "UTG+1"
    prefix = facing["params"]["preflop_actions"]
    assert "R7.1" in prefix and not prefix.endswith("-C")
    assert result["solutions"][1] is not None
    compact = result["text_compact"]
    assert "Facing 3-bet" in compact and "Hero call" in compact
    assert "此手牌 0% 到達此節點" not in compact
    assert "cold call" not in result["text"].lower()


@pytest.mark.parametrize("stack,expected", [
    (32, 30.125), (50, 50.125), (7, 7.125), (3.2, 3.125), (100, 100.125), (15, 14.125),
])
def test_chip_ev_depth_mapping(stack, expected):
    from gto_api import nearest_depth

    assert nearest_depth(stack) == expected


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("position,cards,line,villain,streets", [
    ("BB", "ATo", "R2-F-F-F-F-F-C-C", "UTG", [
        {"board": "JsTc3h", "actions": [
            {"position": "SB", "action": "X"},
            {"position": "BB", "action": "X"},
            {"position": "UTG", "action": "R2", "size": 2.0},
            {"position": "SB", "action": "F"},
            {"position": "BB", "action": "C"},
        ]},
        {"card": "6c", "actions": [
            {"position": "BB", "action": "X"},
            {"position": "UTG", "action": "R5", "size": 5.0},
            {"position": "BB", "action": "F"},
        ]},
    ]),
    ("SB", "AcTc", "F-F-F-R2-F-F-C-C", "HJ", [
        {"board": "Td4h4c", "actions": [
            {"position": "SB", "action": "X"},
            {"position": "BB", "action": "X"},
            {"position": "HJ", "action": "R2", "size": 2.0},
            {"position": "SB", "action": "R6", "size": 6.0},
            {"position": "BB", "action": "F"},
            {"position": "HJ", "action": "F"},
        ]},
    ]),
])
def test_three_way_flop_keeps_solver_after_fold(position, cards, line, villain, streets):
    result = analyze_hand_full({
        "gametype": "MTTGeneral", "effective_bb": 30,
        "hero_position": position, "hero_hand": cards,
        "preflop_actions": line, "streets": streets,
    })
    assert "多人底池" in result["text"] and villain in result["text"]
    assert "Flop" in result["text"]
    assert any(sol is not None for spot, sol in zip(result["hero_spots"], result["solutions"])
               if spot["street"] == "flop")


@pytest.mark.gtow
@pytest.mark.integration
def test_multiway_3way_check_raise_on_flop():
    """Multiway: 3-way pot with check-raise on flop matches correctly (not all-in)."""
    # UTG+1 raise, BTN call, BB call → 3-way
    # Flop: BB checks, UTG+1 bets 2.5, BTN folds, BB raises 8.7, UTG+1 calls
    # Turn: BB all-in, UTG+1 calls
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 20,
        "hero_position": "UTG+1",
        "hero_hand": "9h9c",
        "preflop_actions": "F-R2-F-F-F-C-F-C",
        "streets": [
            {"board": "6s7h6h", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "UTG+1", "action": "R", "size": 2.5},
                {"position": "BTN", "action": "F"},
                {"position": "BB", "action": "R", "size": 8.7},
                {"position": "UTG+1", "action": "C"},
            ]},
            {"card": "3c", "actions": [
                {"position": "BB", "action": "AI"},
                {"position": "UTG+1", "action": "C"},
            ]},
        ],
    })
    assert "多人底池" in result["text"]
    # BB's raise should NOT match all-in (RAI) — 8.7bb is a raise, not an all-in
    assert "solver code: RAI" not in result["text"], "BB's 8.7bb raise should not match all-in"
    # Flop should have solver data.  The turn shove is a legal terminal node,
    # but GTOW exposes only next-actions (F/C with no frequencies) there and
    # spot-solution returns 204.  Preserve the real RAI line rather than the
    # old false-positive test behavior where unsized AI became X and happened
    # to fetch an unrelated check node.
    flop_solutions = [s for s, spot in zip(result["solutions"], result["hero_spots"])
                      if spot["street"] == "flop" and s is not None]
    assert len(flop_solutions) > 0, "flop should have solver data"
    turn_spots = [spot for spot in result["hero_spots"]
                  if spot["street"] == "turn"]
    assert turn_spots, "turn call decision should still be represented"
    assert turn_spots[-1]["params"]["turn_actions"] == "RAI"
    assert result["final_actions"]["turn_actions"] == "RAI-C"


@pytest.mark.integration
def test_multiway_coldcaller_folds_preflop_keeps_real_squeeze_node():
    """A continuation fold that leaves HU is already a solved real GTOW node."""
    from hand_multiway import _simplify_multiway
    from gto_api import nearest_depth
    hand = {
        # UTG opens, CO calls, BTN squeezes, UTG calls, CO folds -> UTG/BTN HU.
        "preflop_actions": "R2-F-F-F-C-R5.5-F-F-C-F",
        "effective_bb": 30, "players_at_table": 8,
        "streets": [{"board": "7d5d4s", "actions": [
            {"position": "UTG", "action": "X"},
            {"position": "BTN", "action": "X"},
        ]}],
    }
    pf, depth, note, positions = _simplify_multiway(
        hand, "BTN", "MTTGeneral", nearest_depth(30))
    assert pf == hand["preflop_actions"]
    assert depth == nearest_depth(30)
    assert note == ""
    assert positions is None


@pytest.mark.gtow
@pytest.mark.integration
def test_rederive_postflop_codes_remaps_stale_bet():
    """H2890: stale R4.25 at 35bb silently returned the opponent's root strategy."""
    from analyze_hand import _rederive_postflop_codes
    from gto_api import get_next_actions

    params = {
        "gametype": "MTTGeneral", "depth": 35.125,
        "preflop_actions": "F-F-F-R2.2-F-F-R8.3-F-C",
    }
    nf, nt, nr = _rederive_postflop_codes(
        params, "Ts8d8h", "Ts8d8hAs", "",
        "R4.25", "", "",
    )
    assert nf != "R4.25", "stale 30bb bet code R4.25 must be remapped"
    response = get_next_actions(**params, board="Ts8d8h", flop_actions="")
    assert nf in {a["action"]["code"] for a in response["next_actions"]["available_actions"]}
    assert nt == nr == ""


@pytest.mark.gtow
@pytest.mark.integration
def test_chip_ev_percentage_size_analysis():
    """ChipEV: analysis handles percentage-based bet sizes without errors."""
    from analyze_hand import analyze_hand
    result = analyze_hand({
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "hero_position": "BB",
        "hero_hand": "J9o",
        "preflop_actions": "F-R2-F-F-F-F-F-C",
        "streets": [
            {"board": "2h8cTc", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "UTG+1", "action": "R", "size": 40},
                {"position": "BB", "action": "C"},
            ]},
            {"card": "7s", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "UTG+1", "action": "R", "size": 50},
                {"position": "BB", "action": "C"},
            ]},
            {"card": "9h", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "UTG+1", "action": "X"},
            ]},
        ],
    })
    assert "Flop" in result
    assert "Turn" in result
    assert "River" in result
    # Solver code lines should not show RAI for the 40%/50% bets
    assert "solver code: RAI" not in result, "Percentage bets should not match all-in"


@pytest.mark.gtow
@pytest.mark.integration
def test_h3471_preflop_rfi_not_misreported_as_call_vs_raise():
    """H3471: solver C is a limp in an unopened pot, but Hero opened R2."""

    result = analyze_hand_full({
        "streets": [
            {
                "board": "As7cAc",
                "actions": [
                    {"action": "X", "position": "HJ"},
                    {"size": 1.5, "action": "R1.5", "position": "BTN"},
                    {"size": 4.0, "action": "R4", "position": "HJ"},
                    {"size": 2.5, "action": "C", "position": "BTN"},
                ],
            },
            {
                "card": "7h",
                "actions": [
                    {"size": 8.5, "allin": True, "action": "R8.5", "position": "HJ"},
                    {"size": 8.5, "action": "C", "position": "BTN"},
                ],
            },
        ],
        "gametype": "MTTGeneral",
        "hero_hand": "TdTc",
        "effective_bb": 14.5,
        "hero_position": "HJ",
        "player_stacks": [48.8, 16.3, 31.2, 11.0, 57.8],
        "preflop_actions": "R2-F-C-F-F",
        "players_at_table": 5,
        "hero_starting_stack": 14.5,
    })

    assert result["preflop_actions"] == "F-F-F-R2-F-C-F-F"
    assert "Limp: 98.5%" in result["text"]
    assert "GTO: Limp 98%" in result["text_compact"]
    assert "→ 實際行動: HJ R2" in result["text"]
    assert "Hero open raise" in result["text_compact"] and "29% pot" in result["text_compact"]
    assert "GTO: Call 98%" not in result["text_compact"]
    assert "→ Hero limp" not in result["text_compact"]


@pytest.mark.gtow
@pytest.mark.integration
def test_h2873_turn_AA_is_bet_not_check():
    """Ground truth guard (H2873): on the HJ turn JcTd5c8d, AA is ~100% bet,
    NOT check. The bot must answer range questions from THIS data, never from
    'overpair → pot control' theory. Guards solver wiring + categorization so
    the data feeding the LLM (system-prompt range breakdown) stays correct.
    """
    result = analyze_hand_full({
        "gametype": "MTTGeneral", "hero_hand": "Kd4d", "effective_bb": 30,
        "hero_position": "HJ", "preflop_actions": "F-F-F-R2-F-F-F-C",
        "players_at_table": 8,
        "streets": [
            {"board": "5cJcTd", "street": "flop", "actions": [
                {"action": "X", "position": "BB"},
                {"size": 2.5, "action": "R2.5", "position": "HJ"},
                {"action": "C", "position": "BB"}]},
            {"card": "8d", "street": "turn", "actions": [
                {"action": "X", "position": "BB"},
                {"size": 8.5, "action": "R8.5", "position": "HJ"},
                {"action": "F", "position": "BB"}]},
        ],
    })
    turn = next(solution for spot, solution in zip(result["hero_spots"], result["solutions"])
                if spot["street"] == "turn" and solution)
    hj = next(p for p in turn["players_info"] if p["player"]["position"] == "HJ")
    freqs = hj["simple_hand_counters"]["AA"]["actions_total_frequencies"]
    assert freqs.get("X", 0) < .10
    assert sum(freq for code, freq in freqs.items() if code.startswith("R")) > .85


@pytest.mark.gtow
@pytest.mark.integration
def test_missing_solver_data_explains_rare_line():
    """Missing solver data: explains hero's rare action caused solver gap."""
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 22,
        "hero_position": "UTG+1",
        "hero_hand": "9h9c",
        "preflop_actions": "F-R2-F-F-F-C-F-C",
        "streets": [
            {"board": "6s7h6h", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "UTG+1", "action": "R2.5", "size": 2.5},
                {"position": "BB", "action": "R8.7", "size": 8.7},
                {"position": "UTG+1", "action": "C"},
            ]},
            {"card": "3c", "actions": [
                {"position": "BB", "action": "AI", "size": 9.3},
                {"position": "UTG+1", "action": "C"},
            ]},
        ],
    })
    text = result["text"]
    # Turn should explain why no solver data (hero's rare flop call)
    assert "無 solver 數據" not in text, "Should explain instead of generic message"
    assert "solver 未計算" in text, "Should mention solver gap due to rare line"
    assert "All-in" in text, "Should mention GTO recommended action"


@pytest.mark.gtow
@pytest.mark.integration
def test_preflop_only_multiway_allin():
    """Multiway preflop-only: SB all-in should simplify without false corrections."""
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 10,
        "hero_position": "SB",
        "hero_hand": "A8s",
        "preflop_actions": "F-R2-C-F-F-F-AI10-F",
        "streets": [],
    })
    text = result["text"]
    # Should NOT contain correction notes for AI→RAI
    assert "近似說明" not in text, "Should not show false correction note for AI→RAI"
    # Should have some analysis output
    assert len(text) > 10, "Should produce analysis text"


# ── Multiway preflop reconciliation + real-node preflop (H3511) ──

# H3511: "lj raise, co call, hero btn call, bb call" parsed to F-F-R2-C-C-F-F-C
# — the LLM packed callers next to the raiser (HJ & CO call) and FOLDED hero BTN,
# despite BTN checking the flop. The multiway collapse then folded hero pre-flop,
# leaving no post-flop node, so every street printed "（無 solver 數據）".

_H3511_STREETS = [
    {"board": "9sJcQh", "actions": [
        {"position": "BB", "action": "X"}, {"position": "LJ", "action": "X"},
        {"position": "CO", "action": "X"}, {"position": "BTN", "action": "X"}]},
    {"card": "Th", "actions": [
        {"position": "LJ", "action": "R", "size": 2.6},
        {"position": "CO", "action": "F"}, {"position": "BTN", "action": "C"},
        {"position": "BB", "action": "F"}]},
    {"card": "Ac", "actions": [
        {"position": "LJ", "action": "X"}, {"position": "BTN", "action": "X"}]},
]


@pytest.mark.parametrize("line,hero,streets,expected", [
    ("F-F-R2-C-C-F-F-C", "BTN", _H3511_STREETS, "F-F-R2-F-C-C-F-C"),
    ("F-F-R2-F-C-C-F-C", "BTN", _H3511_STREETS, "F-F-R2-F-C-C-F-C"),
    # A bet can hide folds. Keep BTN even though only BB and UTG+1 appear.
    ("F-F-F-F-F-C-F-C", "UTG+1", [{"board": "6s7h6h", "actions": [
        {"position": "BB", "action": "X"},
        {"position": "UTG+1", "action": "R", "size": 2.5},
        {"position": "BB", "action": "R", "size": 8.7},
    ]}], "F-C-F-F-F-C-F-C"),
])
def test_reconcile_flop_participants(line, hero, streets, expected):
    from hand_multiway import _reconcile_preflop_with_streets
    from position_constants import POSITION_ORDER

    assert _reconcile_preflop_with_streets(line, streets, hero, POSITION_ORDER) == (expected, line != expected)


@pytest.mark.gtow
@pytest.mark.integration
def test_h3511_multiway_postflop_has_solver_data_and_overcall_preflop():
    """H3511: restore BTN's missing overcall before collapsing the postflop line."""
    result = analyze_hand_full({
        "gametype": "MTTGeneral", "players_at_table": 8, "effective_bb": 60,
        "hero_position": "BTN", "hero_hand": "6h7h",
        "preflop_actions": "F-F-R2-C-C-F-F-C",  # the buggy LLM parse
        "streets": _H3511_STREETS,
    })
    assert all(result["solutions"])
    spots = result["hero_spots"]
    assert {spot["street"] for spot in spots} == {"preflop", "flop", "turn", "river"}
    assert spots[0]["params"]["preflop_actions"].endswith("-F-C")


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("table,line,depth,cards", [
    ({"players_at_table": 6}, "F-F-F-R2-F-C", 30, "AKs"),
    ({"num_players": 7}, "F-F-F-F-R2.0-F-C", 51.8, "AcJh"),
    ({}, "F-F-F-F-F-R2-F-C", 30, "AKs"),
])
def test_bb_defends_against_btn_in_eight_seat_tree(table, line, depth, cards):
    result = analyze_hand_full({
        **table, "gametype": "MTTGeneral", "effective_bb": depth,
        "hero_position": "BB", "hero_hand": cards, "preflop_actions": line,
    })
    # Missing padding previously queried a CO open for a seven-handed BTN open.
    prefix = result["hero_spots"][0]["params"]["preflop_actions"].split("-")
    assert prefix[:5] == ["F"] * 5
    assert prefix[5].startswith("R") and prefix[6:] == ["F"]
    assert result["solutions"][0] is not None


@pytest.mark.gtow
@pytest.mark.integration
def test_incomplete_preflop_defaults_to_eight_seats():
    result = analyze_hand_full({
        "gametype": "MTTGeneral", "effective_bb": 25,
        "hero_position": "SB", "hero_hand": "88",
        "preflop_actions": "F-R2-F-F-C-F",
    })
    assert "UTG+1" in result["text"]
    assert "HJ" not in result["text"]


@pytest.mark.integration
def test_no_hero_hand_empty_flop_returns_range_strategy(monkeypatch):
    """A board-only range question queries the street root, not zero spots."""
    import analyze_hand as ah

    flop_solution = {
        "game": {
            "active_position": "BB", "board": "Ks9s2c", "pot": "29.1",
            "bet_display_name": "BET", "current_street": {"type": "FLOP"},
        },
        "action_solutions": [
            {"action": {"code": "X", "betsize": "0", "allin": False,
                         "betsize_by_pot": None},
             "total_frequency": 0.001, "total_combos": 0.1},
            {"action": {"code": "R7.3", "betsize": "7.3", "allin": False,
                         "betsize_by_pot": "0.25"},
             "total_frequency": 0.566, "total_combos": 34.0},
            {"action": {"code": "R14.55", "betsize": "14.55", "allin": False,
                         "betsize_by_pot": "0.50"},
             "total_frequency": 0.433, "total_combos": 26.0},
        ],
        "players_info": [{
            "player": {"position": "BB"},
            "simple_hand_counters": {
                "AA": {"actions_total_frequencies": {"R7.3": 1.0},
                       "actions_total_combos": {"R7.3": 6.0}},
                "AKs": {"actions_total_frequencies": {"R14.55": 1.0},
                        "actions_total_combos": {"R14.55": 4.0}},
            },
        }],
    }

    monkeypatch.setattr(ah, "_normalize_preflop_actions", lambda actions, *a, **kw: actions)
    monkeypatch.setattr(ah, "get_spot_solution", lambda **p: flop_solution if p.get("board") == "Ks9s2c" else None)
    result = ah.analyze_hand_full({
        "gametype": "MTTGeneral", "effective_bb": 60,
        "players_at_table": 8, "hero_position": "BB",
        "hero_hand": "AA", "no_hero_hand": True,
        "preflop_actions": "F-F-R2-F-C-C-F-R11-F-F-C",
        "streets": [{"board": "Ks9s2c", "actions": []}],
    })

    assert result["hero_hand"] == ""
    assert result["hand"]["hero_hand"] == ""
    flop = [spot for spot in result["hero_spots"] if spot["street"] == "flop"]
    assert len(flop) == 1
    assert flop[0]["params"]["board"] == "Ks9s2c"
    assert flop[0]["params"]["flop_actions"] == ""
    bet_line = next(line for line in result["text"].splitlines() if "BET 7.3" in line)
    assert "25% pot" in bet_line and "56.6%" in bet_line
    assert "AA" in result["text"]
    assert "AKs" in result["text"]


def test_rare_bet_retry_only_replaces_hero_action():
    """After a depth change, R2 cannot be substituted into a re-mapped R20."""
    from analyze_hand import _retry_rare_bet

    previous = {"street": "flop", "taken_code": "R2", "params": {"flop_actions": "X"}}
    solution = {"players_info": [{
        "player": {"position": "CO"},
        "simple_hand_counters": {"AA": {"actions_total_frequencies": {"R2": .02, "R4": .98}}},
    }]}
    params = {"flop_actions": "X-R2-C"}
    retry, best = _retry_rare_bet(params, previous, solution, "CO", "AA")
    assert best == "R4"
    assert retry["flop_actions"] == "X-R4-C"
    assert params["flop_actions"] == "X-R2-C"
    for line in ("X-R20-C", "R2-C"):
        assert _retry_rare_bet({"flop_actions": line}, previous, solution, "CO", "AA") is None
