"""Strategy formatting, hand indexing, and noise-resistant EV comparisons."""

import pytest

from src.solver import gto_formatter as gf


def test_solver_combo_index_round_trips_both_card_orders():
    from itertools import combinations

    deck = [r + suit for r in "23456789TJQKA" for suit in "cdhs"]
    ordered = sorted(combinations(range(52), 2), key=lambda pair: pair[1])
    for index, (i, j) in enumerate(ordered):
        a, b = deck[i], deck[j]
        assert gf.combo_index_for_hand(a + b) == gf.combo_index_for_hand(b + a) == index
    for invalid in ("A6s", "", "AhAh"):
        assert gf.combo_index_for_hand(invalid) is None


@pytest.mark.parametrize("cards,expected", [
    ("AhKs", "AKo"), ("KsAh", "AKo"), ("6h6s", "66"), ("AhKh", "AKs"),
    ("AKs", "AKs"), ("KAs", "AKs"), ("45o", "54o"), ("54o", "54o"),
    ("45s", "54s"), ("66", "66"),
])
def test_canonical_hand_class(cards, expected):
    assert gf.normalize_hand_name(cards) == expected


@pytest.mark.parametrize("hands,expected", [
    ([(r * 2, 1, 6) for r in "23456789TJQKA"], "22+"),
    ([(r * 2, 1, 6) for r in "234"], "22-44"),
    ([(f"A{r}s", 1, 4) for r in "KQJT98765432"], "AXs"),
    ([(f"K{r}o", 1, 12) for r in "QJT9876543"], "K3o+"),
    ([(f"Q{r}s", 1, 4) for r in "234"], "Q2s-Q4s"),
    ([("K2o", 0.28, 12)], "K2o(28%)"),
])
def test_range_notation(hands, expected):
    assert gf._compress_range(hands) == expected


def test_compress_range_full_call_range():
    """BB calls a 10bb SB shove with pure runs plus a mixed K2o."""

    hands = [(r * 2, 1, 6) for r in "23456789TJQKA"]
    for high, kickers in {"A": "KQJT98765432", "K": "QJT98765432", "Q": "56789TJ",
                          "J": "789T", "T": "89", "9": "8"}.items():
        hands.extend((high + low + "s", 1, 4) for low in kickers)
    for high, kickers in {"A": "KQJT98765432", "K": "3456789TJQ", "Q": "89TJ",
                          "J": "9T", "T": "9"}.items():
        hands.extend((high + low + "o", 1, 12) for low in kickers)
    hands.append(("K2o", 0.28, 12))
    result = gf._compress_range(hands)
    for token in ("22+", "AXs", "KXs", "AXo", "K3o+", "K2o(28%)", "Q5s+", "J7s+", "T8s+", "Q8o+"):
        assert token in result


@pytest.mark.parametrize("frequency,token", [(0.99, "22+~"), (0.85, "JJ(85%)")])
def test_pair_run_marks_nearly_pure_and_separates_mixed(frequency, token):
    hands = [(r * 2, 1, 6) for r in "23456789TQKA"]
    result = gf._compress_range(hands + [("JJ", frequency, 6 * frequency)])
    assert token in result
    if frequency >= .9:
        assert result == token
    else:
        assert "22+" not in result


def test_compress_range_highfreq_suited_marker():
    """Range compression: a ≥90% suited hand merges as pure but its token gets ~."""
    # A9s/A8s/A4s/A2s pure, A7s at 92% → merges (no longer "(92%)") but marked
    hands = [
        ("A9s", 1.0, 4), ("A8s", 1.0, 4), ("A7s", 0.92, 3.68),
        ("A4s", 1.0, 4), ("A2s", 1.0, 4),
    ]
    result = gf._compress_range(hands)
    assert "A7s~" in result
    assert "A7s(92%)" not in result


@pytest.mark.parametrize("raw,street,index,expected", [
    ("AdTh", "river", 1210, "AdTh"), ("AdTh", "preflop", 1210, "ATo"),
    ("ATo", "river", None, "ATo"),
])
def test_coaching_uses_exact_combo_only_postflop(raw, street, index, expected):
    """H3451: AdTh checks 14% on the river, aggregate ATo only 4.6%."""
    from src.hands.report import _hero_hand_for_solver_detail

    assert _hero_hand_for_solver_detail("ATo", raw, street, index) == expected


def test_pair_and_trips_stay_in_made_hand_rows_alongside_a_draw():
    # 6s7h6h. Categories come from the solver data, not the class name.
    combos = {"A7s": "Ac7c", "A6s": "Ad6d", "KQs": "KhQh"}
    pair, trips, draw = (gf.combo_index_for_hand(combo) for combo in combos.values())
    made, draws, reach = [0] * 1326, [0] * 1326, [0.] * 1326
    reach[pair] = reach[trips] = reach[draw] = 1.
    made[pair], made[trips], draws[draw] = 1, 2, 1
    counters = {name: {"actions_total_frequencies": {"C": 1}, "actions_total_combos": {"C": 1}}
                for name in combos}
    solution = {
        "game": {"board": "6s7h6h", "current_street": {"type": "flop"}},
        "players_info": [{"player": {"position": "BB"}, "range": reach, "simple_hand_counters": counters}],
        "hand_categories_range": made, "draw_categories_range": draws,
        "action_solutions": [{
            "action": {"code": "C"}, "strategy": reach,
            "hand_categories": [{"index": 1, "name": "top_pair"}, {"index": 2, "name": "trips"}],
            "draw_categories": [{"index": 1, "name": "flush_draw"}],
        }],
    }
    rows = gf.format_range_by_action(solution, "BB").splitlines()
    for label, value in [("頂對", "A7s"), ("三條", "A6s"), ("聽牌", "花聽牌")]:
        assert any(label in row and value in row for row in rows)


def test_formatter_low_rank_first_class_uses_canonical_solver_row():
    """H3638: the user's 45o should resolve to the 54o solver class."""
    from src.solver.gto_formatter import format_hand_detail, format_spot_compact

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
    from src.hands.hh_deviation_check import (
        _get_action_evs_postflop,
        _get_hand_ev,
        _get_postflop_hand_freqs,
    )
    from src.solver.gto_formatter import combo_index_for_hand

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
    assert _get_postflop_hand_freqs(solution, "A8s", "BB", combo_index_for_hand("As8s")) is None

    from src.solver.gto_formatter import _categorize_ranges
    solution["hand_categories_range"] = [0] * 1326
    solution["draw_categories_range"] = [1] * 1326
    solution["action_solutions"].append({"action": {"code": "R3"}, "strategy": row(1, 1, 0, 1),
                                         "draw_categories": [{"index": 1, "name": "flush_draw"}]})
    ranges = _categorize_ranges(solution, solution["players_info"][0], {"C", "R3"})
    assert ranges["C"] == ({"no_made_hand": [("A8s", 1., .75)]}, {})
    assert ranges["R3"] == ({"no_made_hand": [("A8s", 1., .25)]}, {"flush_draw": .25})


def test_card_display_helper_is_display_only():
    """User-facing exact cards use emoji suits; class hands and malformed tokens
    stay machine-readable/pass-through."""
    from src.hands.card_display import card_to_emoji, cards_to_emoji

    assert card_to_emoji("Ac") == "A☘️"
    assert cards_to_emoji("AcKdQhJs") == "A☘️K🔷Q♥️J♠️"
    assert cards_to_emoji("T9s") == "T9s"
    assert cards_to_emoji("K2o") == "K2o"


def _decision(combo, position, pot, rows):
    idx = gf.combo_index_for_hand(combo)
    solution = {
        "game": {"pot": str(pot)},
        "players_info": [{"player": {"position": position}, "range": [1.] * 1326}],
        "action_solutions": [
            {"action": {"code": code, "betsize": code[1:] if code.startswith("R") else "0"},
             "strategy": [freq] * 1326, "evs": [ev] * 1326}
            for code, freq, ev in rows
        ],
    }
    return solution, gf.normalize_hand_name(combo), position, False, idx


@pytest.mark.integration
def test_formatter_ev_loss_excludes_zero_frequency_noise():
    """An unsupported shove must not turn A6s's mixed call into a 9.92bb mistake."""
    solution, *hero = _decision("Ah6h", "CO", 7.3, [
        ("F", .33, 0.), ("C", .33, -2.62), ("R4.8", .32, -1.5), ("RAI", .001, 7.3),
    ])
    detail = gf.ev_loss_detail(solution, "C", *hero)
    assert detail["best_code"] == "C" and detail["ev_loss"] == 0.
    assert gf.format_ev_comparison(solution, "C", *hero) is None


@pytest.mark.integration
@pytest.mark.parametrize("taken_ev,common_ev,loss", [
    (3.693223765, 3.44778328, 0.),  # H3964: the rare bet beats both common actions.
    (2., 3.44778328, 1.324491955),
    (2., 0., 0.),  # Disagreement between common actions makes raw EV unreliable.
])
def test_mixed_bet_uses_reliable_common_actions_as_ev_floor(taken_ev, common_ev, loss):
    solution, *hero = _decision("Th9c", "BB", 5.9, [
        ("X", .798, 3.324491955), ("R1.2", .156, common_ev),
        ("R1.95", .029, 3.49769926), ("R3.25", .013, taken_ev), ("RAI", 0., 16.22490995),
    ])
    detail = gf.ev_loss_detail(solution, "R3.25", *hero)
    assert detail["ev_loss"] == pytest.approx(loss)
    assert detail["taken_in_mix"] and detail["negligible"] == (loss == 0.)
    if loss:
        assert detail["best_code"] == "X"
        assert "1.32bb" in gf.format_ev_comparison(solution, "R3.25", *hero)


@pytest.mark.parametrize("size,reach,expected", [
    (169, 1., (.003, "C", .997)),
    (1326, 1., (0., "C", .997)),
    (1326, .001, (.44, "C", .56)),
])
def test_deviation_capture_uses_exact_rows_only_with_reach(size, reach, expected):
    from src.hands.deviation_extract import decision_frequencies

    solution = {
        "players_info": [{"player": {"position": "BB"}, "range": [reach] * size}],
        "action_solutions": [
            {"action": {"code": code}, "strategy": [freq] * size, "total_frequency": total}
            for code, freq, total in [("F", .003, .44), ("C", .997, .56)]
        ],
    }
    assert decision_frequencies(solution, "BB", "AJo", "F", size == 169, 94) == expected


def _solution(position, board, street, combos, counters=None, *, allin=False):
    from src.solver.gto_formatter import combo_index_for_hand

    def vector(column):
        values = [0.0] * 1326
        for combo, row in combos.items():
            values[combo_index_for_hand(combo)] = row[column]
        return values

    call = {"code": "C", "type": "CALL"}
    if allin:
        call.update(allin=True, betsize="12.000")
    return {
        "game": {"board": board, "current_street": {"type": street}},
        "players_info": [{"player": {"position": position}, "range": vector("weight"),
                          "simple_hand_counters": counters or {}}],
        "action_solutions": [
            {"action": {"code": "F", "type": "FOLD"}, "strategy": vector("fold"), "evs": [0.0] * 1326},
            {"action": call,
             "strategy": vector("call"), "evs": vector("call_ev")},
        ],
    }


def test_compact_offrange_exact_combo_returns_no_data():
    """H2902: neither a zero-weight Call 100% nor aggregate Q9o counts give advice."""
    from src.solver.gto_formatter import (
        combo_index_for_hand,
        format_ev_comparison,
        format_spot_compact,
    )

    sol = _solution("BB", "Jd7d4dTd4c", "river", {
        "Qh9d": dict(weight=0, fold=0, call=1, call_ev=9.9),
        "Qs9d": dict(weight=1, fold=0.991, call=0.004, call_ev=-3.5),
    }, {"Q9o": {"actions_total_frequencies": {"F": 0.991, "C": 0.004}}})
    idx = combo_index_for_hand("Qh9d")
    assert format_spot_compact(sol, "Q9o", "BB", combo_idx=combo_index_for_hand("Qs9d"))
    assert format_spot_compact(sol, "Q9o", "BB", combo_idx=idx) == ""
    assert format_ev_comparison(sol, "C", "Q9o", "BB", is_preflop=False, combo_idx=idx) is None


def test_ev_comparison_suppresses_gto_mixed_taken_action():
    """H3441: a 93% fold must not incur a loss despite high raw call EV."""
    from src.solver.gto_formatter import combo_index_for_hand, format_ev_comparison

    sol = _solution("LJ", "2c8sJs", "flop", {"6d6h": dict(weight=0.1056, fold=0.933, call=0.067, call_ev=5.65)}, allin=True)
    idx = combo_index_for_hand("6d6h")
    assert format_ev_comparison(sol, "F", "66", "LJ", is_preflop=False, combo_idx=idx) is None
