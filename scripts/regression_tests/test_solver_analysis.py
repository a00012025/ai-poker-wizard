"""Solver action walking, range formatting, and grading regressions."""

import pytest


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("cards,flop,turn,bet,flop_key,turn_key", [
    ("66", "Js6h5s", "Kc", {"action": "R6.6", "size": 6.6}, "board", "card"),
    ("AKs", "As7d2c", "Tc", {"action": "X"}, "cards", "cards"),
])
def test_chip_ev_multi_street(cards, flop, turn, bet, flop_key, turn_key):
    from analyze_hand import analyze_hand_full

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
    from analyze_hand import analyze_hand_full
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
    from analyze_hand import analyze_hand_full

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
    from analyze_hand import analyze_hand_full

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
    from analyze_hand import analyze_hand_full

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


def test_chip_ev_depth_mapping():
    """Chip EV: depth maps to nearest available solver depth."""
    from gto_api import nearest_depth
    assert nearest_depth(32) == 30.125
    assert nearest_depth(50) == 50.125
    assert nearest_depth(7) == 7.125
    assert nearest_depth(3.2) == 3.125
    assert nearest_depth(100) == 100.125
    assert nearest_depth(15) == 14.125


# ── Multiway Simplification Tests ──


@pytest.mark.gtow
@pytest.mark.integration
def test_multiway_3way_fold_on_flop():
    """Multiway: 3-way pot where one folds on flop simplifies to heads-up."""
    from analyze_hand import analyze_hand_full
    # UTG raise, SB call, BB call → 3-way to flop
    # Flop: SB checks, BB checks, UTG bets, SB folds, BB calls → heads-up
    # Turn: BB checks, UTG bets, BB folds
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "hero_position": "BB",
        "hero_hand": "ATo",
        "preflop_actions": "R2-F-F-F-F-F-C-C",
        "streets": [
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
        ],
    })
    # Should have multiway simplification note
    assert "多人底池" in result["text"], "should note multiway simplification"
    assert "UTG" in result["text"]
    # Flop and turn should have solver data (not "無 solver 數據")
    assert "Flop" in result["text"]
    flop_solutions = [s for s, spot in zip(result["solutions"], result["hero_spots"])
                      if spot["street"] == "flop" and s is not None]
    assert len(flop_solutions) > 0, "flop should have solver data after multiway simplification"


@pytest.mark.gtow
@pytest.mark.integration
def test_multiway_3way_check_raise_on_flop():
    """Multiway: 3-way pot with check-raise on flop matches correctly (not all-in)."""
    from analyze_hand import analyze_hand_full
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
def test_multiway_all_fold_to_hero_raise():
    """Multiway: 3-way pot where everyone folds to hero's flop raise simplifies to HU."""
    from analyze_hand import analyze_hand_full
    # HJ raise, SB call, BB call → 3-way
    # Flop T44: SB x, BB x, HJ bet, SB raise, BB fold, HJ fold
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "hero_position": "SB",
        "hero_hand": "AcTc",
        "preflop_actions": "F-F-F-R2-F-F-C-C",
        "streets": [
            {"board": "Td4h4c", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "R2", "size": 2.0},
                {"position": "SB", "action": "R6", "size": 6.0},
                {"position": "BB", "action": "F"},
                {"position": "HJ", "action": "F"},
            ]},
        ],
    })
    assert "多人底池" in result["text"], "should note multiway simplification"
    assert "HJ" in result["text"]
    # Flop should have solver data for SB's check and facing-bet decisions
    flop_solutions = [s for s, spot in zip(result["solutions"], result["hero_spots"])
                      if spot["street"] == "flop" and s is not None]
    assert len(flop_solutions) > 0, "flop should have solver data when villain folds to hero raise"


@pytest.mark.parametrize("hands,expected", [
    ([(r * 2, 1, 6) for r in "23456789TJQKA"], "22+"),
    ([(r * 2, 1, 6) for r in "234"], "22-44"),
    ([(f"A{r}s", 1, 4) for r in "KQJT98765432"], "AXs"),
    ([(f"K{r}o", 1, 12) for r in "QJT9876543"], "K3o+"),
    ([(f"Q{r}s", 1, 4) for r in "234"], "Q2s-Q4s"),
    ([("K2o", 0.28, 12)], "K2o(28%)"),
])
def test_range_notation(hands, expected):
    from gto_formatter import _compress_range

    assert _compress_range(hands) == expected


def test_compress_range_full_call_range():
    """BB calls a 10bb SB shove with pure runs plus a mixed K2o."""
    from gto_formatter import _compress_range

    hands = [(r * 2, 1, 6) for r in "23456789TJQKA"]
    for high, kickers in {"A": "KQJT98765432", "K": "QJT98765432", "Q": "56789TJ",
                          "J": "789T", "T": "89", "9": "8"}.items():
        hands.extend((high + low + "s", 1, 4) for low in kickers)
    for high, kickers in {"A": "KQJT98765432", "K": "3456789TJQ", "Q": "89TJ",
                          "J": "9T", "T": "9"}.items():
        hands.extend((high + low + "o", 1, 12) for low in kickers)
    hands.append(("K2o", 0.28, 12))
    result = _compress_range(hands)
    for token in ("22+", "AXs", "KXs", "AXo", "K3o+", "K2o(28%)", "Q5s+", "J7s+", "T8s+", "Q8o+"):
        assert token in result


@pytest.mark.parametrize("frequency,token", [(0.99, "22+~"), (0.85, "JJ(85%)")])
def test_pair_run_marks_nearly_pure_and_separates_mixed(frequency, token):
    from gto_formatter import _compress_range

    hands = [(r * 2, 1, 6) for r in "23456789TQKA"]
    result = _compress_range(hands + [("JJ", frequency, 6 * frequency)])
    assert token in result
    if frequency >= .9:
        assert result == token
    else:
        assert "22+" not in result


def test_compress_range_highfreq_suited_marker():
    """Range compression: a ≥90% suited hand merges as pure but its token gets ~."""
    from gto_formatter import _compress_range
    # A9s/A8s/A4s/A2s pure, A7s at 92% → merges (no longer "(92%)") but marked
    hands = [
        ("A9s", 1.0, 4), ("A8s", 1.0, 4), ("A7s", 0.92, 3.68),
        ("A4s", 1.0, 4), ("A2s", 1.0, 4),
    ]
    result = _compress_range(hands)
    assert "A7s~" in result
    assert "A7s(92%)" not in result


@pytest.mark.integration
def test_normalize_preflop_raise_never_snaps_to_complete(monkeypatch):
    """A hero raise must resolve to a raise size, never the Complete/limp (C)
    action — even when Complete's size (1bb) is numerically closer than the
    only raise (3.5bb). H4: SB opened 96o to 2bb, R2 snapped to C, so the open
    was mis-scored as a GTO limp (✅ 93.5%) and the flop went no_solution."""
    import hh_deviation_check as hd
    avail = [
        {"action": {"code": "F", "betsize": "0"}},
        {"action": {"code": "C", "betsize": "1.0"}},
        {"action": {"code": "R3.5", "betsize": "3.5"}},
        {"action": {"code": "RAI", "betsize": "40.0", "allin": True}},
    ]
    monkeypatch.setattr(hd, "get_next_actions", lambda **kw: {"next_actions": {"available_actions": avail}})
    assert hd._normalize_preflop_action("R2", "MTTGeneral", 40.125, "F-F-F-F-F-F", "") == "R3.5"


@pytest.mark.integration
def test_nonallin_turn_bet_never_snaps_to_terminal_allin(monkeypatch):
    """45bb squeeze: a 14bb turn bet must not create a fictitious all-in river."""
    import hh_deviation_check as hd

    calls = []
    def actions(**_params):
        return {"next_actions": {"available_actions": [
            {"action": {"code": "X", "betsize": "0", "allin": False}},
            {"action": {"code": "R11.95", "betsize": "11.95",
                        "betsize_by_pot": "0.25", "allin": False}},
            {"action": {"code": "RAI", "betsize": "27.75",
                        "betsize_by_pot": "0.58", "allin": True}},
        ]}}

    def solution(**params):
        calls.append(params)
        return None

    monkeypatch.setattr(hd, "get_next_actions", actions)
    monkeypatch.setattr(hd, "get_spot_solution", solution)
    monkeypatch.setattr(hd, "_normalize_preflop_action", lambda code, *_a, **_k: code)
    hand = {
        "players_at_table": 8, "effective_bb": 45,
        "hero_position": "BB", "hero_hand": "Kh8s",
        "preflop_actions": "F-F-F-F-F-R2-C-R7-F-C",
        "streets": [
            {"board": "5s8c2c", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R8", "size": 8,
                 "pot_fraction": 0.5},
                {"position": "SB", "action": "C"}]},
            {"card": "7s", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R14", "size": 14,
                 "pot_fraction": 0.42},
                {"position": "SB", "action": "C"}]},
            {"card": "Td", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "X"}]},
        ],
    }
    deviations = hd.check_hand(hand, emit_ungraded=True)
    river = next(d for d in deviations if d["street"] == "river")
    assert river["solver_params"]["turn_actions"] == "X-R11.95-C"
    turn = next(d for d in deviations if d["street"] == "turn")
    assert turn["normalized_action"] == "R11.95"


@pytest.mark.integration
def test_preflop_nonallin_fourbet_does_not_snap_to_allin(monkeypatch):
    """CO 4-bet to 15bb cannot become a shove before BTN's decision."""
    import hh_deviation_check as checker

    monkeypatch.setattr(checker, "get_next_actions", lambda **_params: {
        "next_actions": {"available_actions": [
            {"action": {"code": "F", "betsize": "0"}},
            {"action": {"code": "C", "betsize": "6.9"}},
            {"action": {"code": "RAI", "betsize": "40", "allin": True}},
        ]}})
    raw = checker._normalize_preflop_action(
        "R15", "MTTGeneral", 40.125,
        "F-F-F-F-R2.3-R6.9-F-F")
    assert raw == "R15"


@pytest.mark.integration
def test_bot_preflop_normalizer_preserves_nonallin_fourbet(monkeypatch):
    """The free-text bot and MCP must not turn CO's 15bb 4-bet into RAI."""
    import analyze_hand

    def next_actions(**params):
        prefix = params["preflop_actions"]
        if prefix == "F-F-F-F":
            options = [{"action": {"code": "R2.3", "betsize": "2.3"}}]
        elif prefix == "F-F-F-F-R2.3":
            options = [{"action": {"code": "R6.9", "betsize": "6.9"}}]
        else:
            options = [{"action": {"code": "RAI", "betsize": "40",
                                   "allin": True}}]
        return {"next_actions": {"available_actions": options}}

    monkeypatch.setattr(analyze_hand, "get_next_actions", next_actions)
    line = analyze_hand._normalize_preflop_actions(
        "F-F-F-F-R2.3-R6.9-F-F-R15", "MTTGeneral", 40.125)
    assert line == "F-F-F-F-R2.3-R6.9-F-F-R15"


def test_best_in_mix_excludes_zero_frequency_noise():
    """Recommendation + EV loss must be measured against actions the solver
    actually plays (freq >= 1%), not a 0%-frequency high-EV noise size.
    H2 turn: hero's R1.9 is in the mix (15%), so best-in-mix is R1.9 itself
    (ev_loss 0), not the 0%-frequency R4.75 that made it a phantom ❌."""
    from hh_deviation_check import _best_in_mix
    freqs = {"X": 0.31, "R1.15": 0.52, "R1.9": 0.15, "R3.15": 0.008, "R11.4": 0.007}
    evs = {"X": 2.84, "R1.15": 3.06, "R1.9": 3.31, "R3.15": 3.59,
           "R4.75": 3.83, "R7.1": 2.91, "R11.4": 3.29, "RAI": 2.59}
    best, best_ev = _best_in_mix(freqs, evs, floor=0.01)
    assert best == "R1.9"
    assert abs(best_ev - 3.31) < 1e-9, f"best_ev={best_ev}"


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


def test_h3870_unsized_postflop_allin_maps_to_allin_not_check():
    """H3870: an explicit unsized AI must select RAI instead of zero-size X."""
    from hand_betting import _find_postflop_allin_action

    avail = [
        {"action": {"code": "X", "betsize": "0", "allin": False}},
        {"action": {"code": "R5", "betsize": "5", "allin": False}},
        {"action": {"code": "RAI", "betsize": "8.35", "allin": True}},
    ]
    assert _find_postflop_allin_action(avail, 0) == "RAI"
    assert _find_postflop_allin_action(avail, None) == "RAI"


@pytest.mark.parametrize("size,expected", [
    (26.6, "RAI"), (27.6, "RAI"), (40, "R9.5"), (17.1, "RAI"),
])
def test_fractional_shove_and_integer_percentage(size, expected):
    """H2760 and H2492: overbets beyond the shorter stack remain shoves."""
    from gto_api import find_closest_action_postflop
    avail = [
        {"action": {"code": "X", "betsize": "0.000", "betsize_by_pot": None, "allin": False}},
        {"action": {"code": "R2.5", "betsize": "2.500", "betsize_by_pot": "0.09157509", "allin": False}},
        {"action": {"code": "R9.5", "betsize": "9.500", "betsize_by_pot": "0.34798535", "allin": False}},
        {"action": {"code": "RAI", "betsize": "17.350", "betsize_by_pot": "0.63553114", "allin": True}},
    ]
    assert find_closest_action_postflop(avail, size) == expected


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


# ── Formatter Tests ──


def test_solver_detail_uses_exact_postflop_combo_for_coaching_text():
    """Analyze text: coach data must use exact postflop combo.

    Regression for H3451: compact output used AdTh's exact river strategy
    (check 14%), but the full solver text fed to the coach used aggregate ATo
    (check 4.6%), causing contradictory advice.
    """
    from hand_report import _hero_hand_for_solver_detail

    assert _hero_hand_for_solver_detail("ATo", "AdTh", "river", 1210) == "AdTh", (
        "postflop detail should preserve the exact combo for coach grounding"
    )
    assert _hero_hand_for_solver_detail("ATo", "AdTh", "preflop", 1210) == "ATo", (
        "preflop detail should remain on the 169 hand class"
    )
    assert _hero_hand_for_solver_detail("ATo", "ATo", "river", None) == "ATo", (
        "non-specific hands should keep aggregate display"
    )


@pytest.mark.gtow
@pytest.mark.integration
def test_h3471_preflop_rfi_not_misreported_as_call_vs_raise():
    """Analyze text: H3471 is HJ RFI, not HJ calling a prior raise.

    The solver's unopened 14bb HJ node encodes open-limp as action code C.
    Regression: compact/full text showed only "Call 98%" and no hero
    preflop action line, so the coach hallucinated that HJ faced an open
    raise and called.  The analysis must show Hero's actual open raise
    while ensuring solver C cannot be misread as a call versus a prior raiser.
    """
    from analyze_hand import analyze_hand_full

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
    assert "→ Hero open raise 29% pot ✅" in result["text_compact"]
    assert "GTO: Call 98%" not in result["text_compact"]
    assert "→ Hero limp" not in result["text_compact"]


@pytest.mark.gtow
@pytest.mark.integration
def test_formatter_range_by_action_categorized():
    """Formatter: range_by_action shows hand categories (top pair, trips, etc.)."""
    from gto_api import get_spot_solution
    from gto_formatter import format_range_by_action
    sol = get_spot_solution(gametype="MTTGeneral", depth=20.125,
        preflop_actions="F-R2-F-F-F-F-F-C",
        board="6s7h6h", flop_actions="X-R1.8")
    text = format_range_by_action(sol, "BB")
    # A7s/A7o should be under 頂對 (top pair), not 聽牌
    assert "頂對" in text, "Should categorize top pair hands"
    assert "三條" in text, "Should categorize trips"
    # Draw summary should appear
    assert "聽牌" in text, "Should include draw summary"
    assert "花聽牌" in text, "Should mention flush draws"


@pytest.mark.gtow
@pytest.mark.integration
def test_h2873_turn_AA_is_bet_not_check():
    """Ground truth guard (H2873): on the HJ turn JcTd5c8d, AA is ~100% bet,
    NOT check. The bot must answer range questions from THIS data, never from
    'overpair → pot control' theory. Guards solver wiring + categorization so
    the data feeding the LLM (system-prompt range breakdown) stays correct.
    """
    from analyze_hand import analyze_hand_full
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


def test_formatter_normalize_hand_name():
    """Formatter: normalize_hand_name handles various input formats."""
    from gto_formatter import normalize_hand_name
    assert normalize_hand_name("AhKs") == "AKo"
    assert normalize_hand_name("KsAh") == "AKo"
    assert normalize_hand_name("6h6s") == "66"
    assert normalize_hand_name("AhKh") == "AKs"
    assert normalize_hand_name("AKs") == "AKs"
    assert normalize_hand_name("KAs") == "AKs"
    assert normalize_hand_name("45o") == "54o"
    assert normalize_hand_name("54o") == "54o"
    assert normalize_hand_name("45s") == "54s"
    assert normalize_hand_name("66") == "66"


def test_formatter_low_rank_first_class_uses_canonical_solver_row():
    """H3638: the user's 45o should resolve to the 54o solver class."""
    from gto_formatter import format_hand_detail, format_spot_compact

    sol = {
        "game": {"current_street": {"type": "preflop"}},
        "action_solutions": [{"action": {"code": "C", "betsize": 2.0}}],
        "players_info": [{
            "player": {"position": "BB"}, "range": [1.0] * 169,
            "simple_hand_counters": {"54o": {
                "total_combos_available": 12, "total_combos": 12, "total_frequency": 1.0,
                "actions_total_frequencies": {"C": 1.0},
            }},
        }],
    }
    full = format_hand_detail(sol, "45o", "BB")
    assert "【BB 54o】" in full and "Call: 100.0%" in full
    assert format_spot_compact(sol, "45o", "BB") == "GTO: Call 100%"


@pytest.mark.parametrize("reach", [0.001, 0.005, 1.0])
def test_formatter_low_range_exact_combo_not_aggregated(reach):
    """H3639: even a rare Ac8c nut flush jams while most A8s combos fold."""
    import gto_formatter as gf

    def row(clubs, other):
        values = [0.0] * 1326
        for suit in "cdh":
            values[gf.combo_index_for_hand(f"A{suit}8{suit}")] = clubs if suit == "c" else other
        return values

    sol = {
        "game": {"board": "9c9s5cKs2c", "current_street": {"type": "river"}},
        "action_solutions": [
            {"action": {"code": "F"}, "strategy": row(0.01, 0.95)},
            {"action": {"code": "RAI", "allin": True, "betsize": 16.6}, "strategy": row(0.99, 0.04)},
        ],
        "players_info": [{
            "player": {"position": "LJ"}, "range": row(reach, 0.044),
            "hand_evs": row(16.9, -0.01),
            "simple_hand_counters": {"A8s": {"actions_total_frequencies": {"F": .945, "RAI": .053}}},
        }],
    }
    idx = gf.combo_index_for_hand("Ac8c")
    full = gf.format_hand_detail(sol, "Ac8c", "LJ")
    assert full == gf.format_hand_detail(sol, "8cAc", "LJ")
    assert "【LJ A☘️8☘️（A8s）】" in full and "All-in 99%" in full
    assert "16.90bb" in full and "Fold: 94" not in full
    assert gf.format_spot_compact(sol, "Ac8c", "LJ", combo_idx=idx) == "GTO: All-in 99%"
    # A malformed index must never pick up the strategy of a different hand.
    assert gf.format_spot_compact(sol, "Ac8c", "LJ", combo_idx=idx - 1326) == ""


@pytest.mark.integration
def test_postflop_class_weights_exclude_blocked_suits_and_rare_combos():
    from gto_formatter import combo_index_for_hand
    from hh_deviation_check import _get_action_evs_postflop, _get_postflop_hand_freqs, _get_hand_ev

    def row(clubs, diamonds, hearts, spades):
        values = [0.] * 1326
        for suit, value in zip("cdhs", (clubs, diamonds, hearts, spades)):
            values[combo_index_for_hand(f"A{suit}8{suit}")] = value
        return values

    evs = row(100, 1, 3, 20)
    solution = {
        "game": {"board": "Ac9d4s"},
        "players_info": [{"player": {"position": "BB"}, "range": row(1, .25, .75, .001), "hand_evs": evs}],
        "action_solutions": [{"action": {"code": "C"}, "strategy": row(.25, 0, 1, .5), "evs": evs}],
    }
    assert _get_hand_ev(solution, "A8s", "BB", False) == 2.5
    assert _get_action_evs_postflop(solution, "A8s", "BB") == {"C": 2.5}
    assert _get_postflop_hand_freqs(solution, "A8s", "BB") == {"C": .75}
    assert _get_action_evs_postflop(solution, "A8s", "BB", combo_index_for_hand("As8s")) == {"C": 20}


@pytest.mark.gtow
@pytest.mark.integration
def test_missing_solver_data_explains_rare_line():
    """Missing solver data: explains hero's rare action caused solver gap."""
    from analyze_hand import analyze_hand_full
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
    from analyze_hand import analyze_hand_full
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
    from analyze_hand import analyze_hand_full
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


def test_card_display_helper_is_display_only():
    """User-facing exact cards use emoji suits; class hands and malformed tokens
    stay machine-readable/pass-through."""
    from card_display import card_to_emoji, cards_to_emoji

    assert card_to_emoji("Ac") == "A☘️"
    assert cards_to_emoji("AcKdQhJs") == "A☘️K🔷Q♥️J♠️"
    assert cards_to_emoji("T9s") == "T9s"
    assert cards_to_emoji("K2o") == "K2o"


@pytest.mark.integration
def test_formatter_ev_loss_excludes_zero_frequency_noise(monkeypatch):
    """An unsupported shove must not turn A6s's mixed call into a 9.92bb mistake."""
    import gto_formatter as gf
    import hh_deviation_check as hd

    solution = {"action_solutions": [{"action": {"code": "C"}}],
                "game": {"pot": "7.3"}}
    action_evs = {"F": 0.0, "C": -2.62, "R4.8": -1.50, "RAI": 7.30}
    frequencies = {"F": 0.33, "C": 0.33, "R4.8": 0.32, "RAI": 0.001}
    monkeypatch.setattr(hd, "_get_action_evs_postflop", lambda *a, **kw: action_evs)
    monkeypatch.setattr(gf, "_get_action_strategy_frequencies", lambda *a, **kw: frequencies)
    detail = gf.ev_loss_detail(solution, "C", "A6s", "CO", False)
    comparison = gf.format_ev_comparison(solution, "C", "A6s", "CO", False)

    assert detail is not None
    assert detail["best_code"] == "C"
    assert detail["ev_loss"] == 0.0
    assert comparison is None


@pytest.mark.integration
def test_mixed_postflop_action_uses_two_common_sizes_as_ev_floor(monkeypatch):
    """H3964: a 1.3% 55%-pot bet beats both common actions in raw EV.

    An implausible 0%-frequency all-in EV must not make it a 12bb mistake,
    while a different mixed size below both common actions should be graded.
    """
    import gto_formatter as gf
    import hh_deviation_check as hd

    solution = {"action_solutions": [{"action": {"code": "X"}}],
                "game": {"pot": "5.9"}}
    freqs = {"X": 0.798, "R1.2": 0.156, "R1.95": 0.029,
             "R3.25": 0.013, "RAI": 0.0}
    evs = {"X": 3.324491955, "R1.2": 3.44778328,
           "R1.95": 3.49769926, "R3.25": 3.693223765,
           "RAI": 16.22490995}
    monkeypatch.setattr(hd, "_get_action_evs_postflop",
                        lambda *args, **kwargs: evs)
    monkeypatch.setattr(gf, "_get_action_strategy_frequencies",
                        lambda *args, **kwargs: freqs)

    h3964 = gf.ev_loss_detail(solution, "R3.25", "T9o", "BB", False)
    assert h3964["ev_loss"] == 0.0
    assert h3964["negligible"]

    evs["R3.25"] = 2.0
    costly_mix = gf.ev_loss_detail(solution, "R3.25", "T9o", "BB", False)
    assert round(costly_mix["ev_loss"], 3) == 1.324
    assert costly_mix["best_code"] == "X"
    assert not costly_mix["negligible"]
    assert costly_mix["taken_in_mix"]
    assert "EV 損失 1.32bb" in gf.format_ev_comparison(
        solution, "R3.25", "T9o", "BB", False)

    # A large disagreement between the common actions is a sign their raw
    # EV accounting is not comparable; it cannot support a confident grade.
    evs["R1.2"] = 0.0
    unreliable = gf.ev_loss_detail(solution, "R3.25", "T9o", "BB", False)
    assert unreliable["ev_loss"] == 0.0


def test_grade_action_choice_never_charges_an_in_mix_action():
    """Mixed actions are equilibrium-approved even when raw action EVs disagree."""
    from hh_deviation_check import _grade_action_choice

    freqs = {"F": 0.33, "C": 0.333, "R4.8": 0.324, "RAI": 0.001}
    evs = {"F": 0.0, "C": -2.62, "R4.8": -1.50, "RAI": 7.30}
    recommendation, best_ev, hero_ev, loss = _grade_action_choice(freqs, evs, "C")
    assert recommendation == "C"
    assert best_ev == (-2.62)
    assert hero_ev == (-2.62)
    assert loss == 0.0

    recommendation, best_ev, hero_ev, loss = _grade_action_choice(freqs, evs, "RAI")
    assert recommendation == "C"
    assert best_ev == 0.0
    assert hero_ev == 7.30
    assert loss == 0.0, "negative noisy regret clamps to zero"


def test_grade_action_choice_recommends_dominant_mix_for_off_tree_raise():
    """Session 19 Hand 9: recommend the 55%-frequency 12.5bb raise, not the
    22%-frequency all-in whose raw combo EV is only numerically highest."""
    from hh_deviation_check import _grade_action_choice

    freqs = {"C": 0.22, "R12.5": 0.55, "RAI": 0.219}
    evs = {"C": 8.56, "R5": 9.1637, "R12.5": 9.2848, "RAI": 9.2901}

    recommendation, best_ev, hero_ev, loss = _grade_action_choice(
        freqs, evs, "R5")

    assert recommendation == "R12.5"
    assert best_ev == 9.2901
    assert hero_ev == 9.1637
    assert abs(loss - 0.1264) < 1e-9


@pytest.mark.integration
def test_no_hero_hand_empty_flop_returns_range_strategy():
    """A board-only range question queries the street root, not zero spots."""
    import analyze_hand as ah

    originals = {
        "get_spot_solution": ah.get_spot_solution,
        "_normalize_preflop_actions": ah._normalize_preflop_actions,
    }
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

    ah._normalize_preflop_actions = lambda actions, *_args, **_kwargs: actions
    ah.get_spot_solution = lambda **params: (
        flop_solution if params.get("board") == "Ks9s2c" else None)
    try:
        result = ah.analyze_hand_full({
            "gametype": "MTTGeneral", "effective_bb": 60,
            "players_at_table": 8, "hero_position": "BB",
            "hero_hand": "AA", "no_hero_hand": True,
            "preflop_actions": "F-F-R2-F-C-C-F-R11-F-F-C",
            "streets": [{"board": "Ks9s2c", "actions": []}],
        })
    finally:
        for name, value in originals.items():
            setattr(ah, name, value)

    assert result["hero_hand"] == ""
    assert result["hand"]["hero_hand"] == ""
    flop = [spot for spot in result["hero_spots"] if spot["street"] == "flop"]
    assert len(flop) == 1
    assert flop[0]["params"]["board"] == "Ks9s2c"
    assert flop[0]["params"]["flop_actions"] == ""
    assert "BET 7.3（25% pot）: 56.6%" in result["text"]
    assert "AA" in result["text"]
    assert "AKs" in result["text"]


@pytest.mark.parametrize("action,size,pot_fraction,expected", [
    ("AI", 0, None, "RAI"),
    ("R14", 14, None, "R15"),
    ("R", 0, 0.75, "R20"),
])
def test_postflop_raise_uses_increment_after_call(action, size, pot_fraction, expected):
    from hand_betting import resolve_postflop_raise

    # At a 15bb pot facing 5bb, raising to 14 adds 9 into 20, closest to half pot.
    options = [
        {"action": {"code": "C", "betsize": "5"}},
        {"action": {"code": "R15", "betsize": "15", "betsize_by_pot": "0.5"}},
        {"action": {"code": "R20", "betsize": "20", "betsize_by_pot": "0.75"}},
        {"action": {"code": "RAI", "betsize": "40", "allin": True}},
    ]
    assert resolve_postflop_raise(
        options, action, size, pot_fraction, allin=False,
        pot=15, outstanding=5, invested=0,
    ) == expected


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
