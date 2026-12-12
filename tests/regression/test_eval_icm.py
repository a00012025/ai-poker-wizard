"""Hand evaluation, street reconstruction and ICM stack selection."""

import json
import logging

import pytest

from src.hands import parsing as hand_parsing
from src.hands.eval import evaluate
from src.ocr import image_rules as image_hand_rules
from src.solver import icm_range, queries as solver_queries
from src.solver.analyze_hand import analyze_hand_full
from src.solver.gto_formatter import format_hand_detail
from tests.regression.solver_hands import hand as _hand, street


@pytest.mark.parametrize("hand,board,made,labels", [
    ("T8o", "8hTc2sAc", "two_pair", ("兩對", "T", "8")),
    ("T7s", "8c9d4hJc", "straight", ("順子",)),
    ("AA", "Kh5d2c", "overpair", ("超對",)),
    ("66", "Kh6d2c", "set", ("暗三條",)),
    ("JhTc", "KhQdKd", "high_card", ("J",)),  # H2671
    ("JTo", "KhQdKd3h2s", "high_card", ()),
    ("KhQs", "KdQc2h2d", "two_pair", ()),
    ("ATo", "Jc7cQcJs9c", "ace_high", ()),
    ("AcTh", "Jc7cQcJs9c", "flush", ()),
    ("Qh5c", "KhKsQd", "second_pair", ()),
    ("9h8c", "KhKs2d3c", "high_card", ()),
])
def test_made_hand_counts_only_hero_contribution(hand, board, made, labels):

    result = evaluate(hand, board)
    assert result["made_hand"] == made
    for label in labels:
        assert label in result["made_hand_label"]


@pytest.mark.parametrize("hand,board,made,draw", [
    ("KQo", "8hTc2sAc", "king_high", "gutshot"),
    ("AhKh", "8h3hTc", "ace_high", "nut_flush_draw"),
    ("9h8c", "7hTc2s", "high_card", "oesd"),
    ("AhKh", "Ah3hTc", "top_pair", "nut_flush_draw"),
    ("Ac7c", "7h5c4c", "top_pair", "nut_flush_draw"),
    ("KQo", "8hTc2sAcJd", "straight", None),
])
def test_draws_end_on_river(hand, board, made, draw):

    result = evaluate(hand, board)
    assert result["made_hand"] == made
    if draw:
        assert draw in result["draws"]
    else:
        assert result["draws"] == []


def test_hand_eval_showdown_rank_key_distinguishes_pairs_in_same_solver_bucket():
    """Current-street comparison separates KK from JJ against QJ on A-T-9-Q."""
    from src.hands.eval import showdown_rank_key

    board = "AsTh9dQc"
    hero = showdown_rank_key("QdJd", board)
    assert showdown_rank_key("KcKh", board) > hero
    assert showdown_rank_key("JcJh", board) < hero


def test_hand_eval_preflop_empty():
    """Hand eval: no board = empty result."""
    r = evaluate("AKo", "")
    assert r["made_hand"] == ""
    assert r["draws"] == []
    assert r["full_label"] == ""


def test_standalone_board_override():
    ctx = dict(gametype="MTTGeneral", depth=30.125, preflop_actions="F-F-F-R2-F-F-F-C")
    params = solver_queries.build_query_params(
        ctx, "turn", board_override="QhTd3c3s", flop_override="X-R1.15-C",
        turn_override="X", river_override=None)
    assert params["board"] == "QhTd3c3s"
    assert params["flop_actions"] == "X-R1.15-C"
    assert params["turn_actions"] == "X"


@pytest.mark.parametrize("confidence,cards,low", [(.4307, ["Ah", "As"], True), (.92, ["Kh", "Jc"], False)])
def test_h3473_ocr_hints_preserve_structure_without_anchoring_uncertain_cards(confidence, cards, low):

    structure = {"gametype": "MTTGeneral", "hero_position": "BTN", "preflop_actions": "F-F-R2-F-F-C-F-F"}
    hand = dict(structure, hero_hand="".join(cards))
    board = ["7s", "Td", "7d", "Qh", "9d"]
    hints, partial, uncertain = image_hand_rules.vision_ocr_context({
        "card_confidence": confidence,
        "hand": hand,
        "hints": {"board_cards": board, "hero_cards": cards, "partial_hand": hand.copy()},
    }, min_card_conf=.70)
    assert uncertain is low
    assert hints["board_cards"] == board
    assert structure.items() <= partial.items()
    if low:
        assert not image_hand_rules.can_keep_ocr_abstain_after_cards_only(
            confidence_abstain_with_ocr=True, hero_hand_present=True, cards_need_fallback=True,
            original_hero_hand="AhAs", vision_hero_hand=None,
        )
        assert "hero_cards" not in hints and "hero_cards_low_confidence" in hints
        for candidate in (partial, hints["partial_hand"]):
            assert "hero_hand" not in candidate and candidate["hero_hand_low_confidence"]
    else:
        assert hints["hero_cards"] == cards
        assert partial["hero_hand"] == hints["partial_hand"]["hero_hand"] == "KhJc"


def _turn(code="R2"):
    return street("6d", ("BB", "X"), ("BTN", code, 2), ("BB", "F"))


def _collapsed():
    return dict(street="turn", board="5s5h6c6d", actions=_turn()["actions"])


def test_split_turn_preserves_actions_and_leaves_normal_flop_intact():
    from src.hands.input import _fix_collapsed_streets

    normal = street("Js6h5s", ("BB", "X"), ("BTN", "R2", 2))
    assert _fix_collapsed_streets([normal]) == [normal]
    flop, turn = _fix_collapsed_streets([_collapsed()])
    assert flop["board"] == "5s5h6c" and not flop["actions"]
    assert turn["card"] == "6d" and turn["actions"] == _turn()["actions"]


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("key,preflop,streets", [
    ("postflop_actions", "F-F-F-F-F-R2-F-C", [street("5s5h6c", ("BB", "X"), ("BTN", "X")), _turn("R")]),
    ("streets", "F-F-F-F-F-R2.1-F-C", [_collapsed()]),
    ("streets", "F-F-F-F-F-R2.1-F-C", [street("5s5h6c"), _turn()]),
])
def test_turn_after_checked_or_omitted_flop(key, preflop, streets):
    hand = dict(gametype="MTTGeneral", effective_bb=60, hero_position="BTN",
                hero_hand="J8o", preflop_actions=preflop)
    hand[key] = streets
    result = analyze_hand_full(hand)
    assert "Turn" in result["text"] and "BTN" in result["text"]
    if key == "postflop_actions":
        assert "Flop" in result["text"]
    else:
        assert "無 solver 數據" not in result["text"]
        assert result["final_actions"]["flop_actions"] == "X-X"


@pytest.mark.gtow
@pytest.mark.integration
def test_single_check_turn_infers_check_through():
    """H2565 needs a second turn check to reach BB's river decision."""
    hand = _hand("BB", 21.8, "F-F-R2-F-F-F-C",
                 street("2dQh4c", ("BB", "X"), ("BB", "C", 1.8)),
                 street("Qd", ("BB", "X")),
                 street("Ah", ("BB", "X"), ("HJ", "R3", 3), ("BB", "C", 3)), players=7)
    result = analyze_hand_full(dict(hand, hero_hand="6d4h"))
    assert result["final_actions"]["turn_actions"] == "X-X"
    river = next(i for i, spot in enumerate(result["hero_spots"]) if spot["street"] == "river")
    assert result["solutions"][river] is not None


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("turn,terminal", [("AI", True), ("R7", False)])
def test_only_called_shoves_end_turn_replay(turn, terminal):
    # 13.9 - 2 - 4 leaves 7.9bb. Betting 7bb leaves a real river decision.
    hand = _hand("CO", 13.9, "F-F-R2-F-F-C",
                 street("Qh9hAc", ("BB", "R4", 4), ("CO", "C")),
                 street("7h", ("BB", turn, 7.9 if terminal else 7), ("CO", "C")),
                 street("4s", ("BB", "X"), ("CO", "X")), players=6)
    result = analyze_hand_full(dict(hand, hero_hand="QdJh"))
    actions = result["final_actions"]
    assert actions["turn_actions"].endswith("-C")
    assert actions["river_actions"] == ("" if terminal else "X-X")


def test_categorized_range_preserves_mixed_aa_frequency():
    """On 8s9s6d, AA with 4% jams was incorrectly compressed into pure TT+."""
    from src.solver.gto_formatter import _categorize_ranges

    solution = {
        "game": {"board": "8s9s6d"},
        "hand_categories_range": [0] * 1326,
        "players_info": [{
            "player": {"position": "SB"},
            "range": [1.0] * 1326,
            "simple_hand_counters": {"AA": {"actions_total_frequencies": {"RAI": 0.04}}},
        }],
        "action_solutions": [{"action": {"code": "RAI"}, "strategy": [0.04] * 1326}],
    }
    categories, _ = _categorize_ranges(solution, solution["players_info"][0], {"RAI"})["RAI"]
    aces = [(freq, combos) for hands in categories.values() for hand, freq, combos in hands if hand == "AA"]
    assert aces == [(0.04, pytest.approx(6 * 0.04))]


@pytest.mark.gtow
@pytest.mark.integration
def test_analyze_hand_eval_uses_raw_suits():
    hand = _hand("BB", 42, "F-F-R2-F-F-F-F-C",
                 street("Jc7cQc", ("BB", "X"), ("LJ", "R2.5", 2.5), ("BB", "C")),
                 street("Js", ("BB", "X"), ("LJ", "R4.8", 4.8), ("BB", "C")),
                 street("9c", ("BB", "X"), ("LJ", "X")))
    text = analyze_hand_full(dict(hand, hero_hand="AcTh"))["text"]
    assert "同花" in text and "堅果花聽牌" in text


@pytest.mark.gtow
@pytest.mark.integration
def test_format_hand_detail_specific_combo():
    """Formatter: specific combo query (Ah8h) shows that combo's strategy, not aggregated."""
    from src.gtow.api import get_spot_solution

    sol = get_spot_solution(
        gametype="MTTGeneral", depth="100.125",
        preflop_actions="F-F-F-F-R2.3-F-F-C",
        board="Jc4d3s5d",
        flop_actions="X-R2-C",
        turn_actions="X",
    )
    assert sol is not None, "Solution should exist"
    # Specific combo: Ah8h (no flush draw on diamond board)
    text_specific = format_hand_detail(sol, "Ah8h", "CO")
    assert "A♥️8♥️" in text_specific, "Specific combo query should show A♥️8♥️ in output"
    assert "A8s" in text_specific, "Specific combo query should reference parent hand A8s"
    # Compare with aggregated: should be different format
    text_agg = format_hand_detail(sol, "A8s", "CO")
    assert "Range 頻率" in text_agg, "Aggregated query should show Range 頻率 header"


def test_format_hand_detail_omits_class_fallback_for_zero_reach_exact_combo():
    """An absent exact suit is labelled unavailable without class advice."""

    zeroes = [0.0] * 1326
    sol = {
        "game": {"board": "9c7h4c2sKh"},
        "players_info": [{
            "player": {"position": "SB"},
            "range": zeroes,
            "simple_hand_counters": {
                "32s": {
                    "total_combos_available": 3.0,
                    "total_combos": 0.1,
                    "total_frequency": 0.041,
                    "hand_ev": 0.0,
                    "hand_eq": 0.306,
                    "actions_total_frequencies": {"F": 0.833, "C": 0.024},
                    "actions_total_combos": {"F": 0.08, "C": 0.002},
                },
            },
        }],
        "action_solutions": [
            {"action": {"code": code}, "strategy": zeroes}
            for code in ("F", "C")
        ],
    }
    text = format_hand_detail(sol, "3h2h", "SB")
    assert "3♥️2♥️" in text
    assert "Exact combo 在此 solver node 沒有可用" in text
    assert "不可用 hand-class 平均替代" in text
    assert "Range 頻率" not in text


def test_format_hand_detail_uses_169_class_for_preflop_exact_cards():
    """A preflop 169-class solution represents Kh8s through K8o."""

    counters = {"K8o": {
        "total_combos_available": 12.0, "total_combos": 12.0,
        "total_frequency": 1.0, "hand_ev": 0.314,
        "actions_total_frequencies": {"C": 1.0, "R10.3": 0.0},
        "actions_total_combos": {"C": 12.0, "R10.3": 0.0},
    }}
    sol = {
        "game": {"board": ""},
        "players_info": [{"player": {"position": "BB"},
                          "range": [1.0] * 169,
                          "simple_hand_counters": counters}],
        "action_solutions": [{"action": {"code": "C", "display_name": "CALL"},
                              "total_frequency": 1.0},
                             {"action": {"code": "R10.3", "display_name": "RAISE",
                                         "betsize": "10.3"}, "total_frequency": 0.0}],
    }
    detail = format_hand_detail(sol, "Kh8s", "BB")
    assert "K8o" in detail
    assert "169" in detail
    assert "100.0%" in detail
    assert "Exact combo 在此 solver node 沒有可用" not in detail


@pytest.mark.gtow
@pytest.mark.integration
def test_pot_pct_action_matching():
    """API: find_closest_action_by_pot_pct matches by pot percentage, not absolute bb."""
    from src.gtow.api import get_next_actions, find_closest_action, find_closest_action_by_pot_pct

    na = get_next_actions(
        gametype="MTTGeneral", depth=25.125,
        preflop_actions="F-F-R2.1-F-F-C-F-F",
        board="JcTs6d",
    )
    assert na is not None, "next_actions should return data"
    actions = na["next_actions"]["available_actions"]

    # 2.85bb = 50% of 5.7bb (pot without antes) → absolute match picks R2.2 (wrong)
    abs_result = find_closest_action(actions, 2.85)
    assert abs_result == "R2.2", "Absolute match for 2.85bb should be R2.2"

    # 3.35bb = 50% of 6.7bb (pot with antes) → should match R3.7
    pct_result = find_closest_action_by_pot_pct(actions, 3.35)
    assert pct_result == "R3.7", "Pot-pct match for 3.35bb should be R3.7"


@pytest.mark.gtow
@pytest.mark.integration
def test_normalize_pct_flop_override():
    """Session: R50% flop override resolves to correct solver action code."""

    params = {
        "gametype": "MTTGeneral",
        "depth": 25.125,
        "preflop_actions": "F-F-R2.1-F-F-C-F-F",
        "board": "JcTs6dAh",
    }
    result = solver_queries.normalize_override_actions(
        dict(params),
        flop_override="R50%-C",
        turn_override=None,
        river_override=None,
    )
    assert result["flop_actions"] == "R3.7-C", "R50% should resolve to R3.7 (55% pot, nearest to 50%)"


# ── ICM FT Image/Stacks Tests ──


@pytest.mark.gtow
@pytest.mark.integration
def test_icm_ft_5player_at_8max_analysis():
    """ICM FT: 5 players at 8-max FT produces ICM analysis with correct padding."""
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "tournament_type": "icm",
        "phase": "FT",
        "players_at_table": 8,
        "player_stacks": [8, 23, 10, 18, 23],
        "effective_bb": 23,
        "hero_position": "CO",
        "hero_hand": "AKs",
        "preflop_actions": "F-R2-F-F-F",
    })
    assert result["is_icm"]
    assert "ICM8m" in result["gametype"], f"should use ICM8m, got {result['gametype']}"
    assert "用戶籌碼" in result["text"]
    assert "Solver 籌碼" in result["text"]


@pytest.mark.parametrize("query,stacks,hero,depth", [
    ("icm final table 剩餘 7 人, stack size 15/68/35/50/18/10/26 這時 hero hj open range 如何",
     [15, 68, 35, 50, 18, 10, 26], "HJ", 35),
    ("那 icm final table 剩餘 7 人，stack size 分布從 utg 開始為 "
     "12,14,37,15,42,11,7 這時當 hj raise hero co call/raise/all in range 如何",
     [12, 14, 37, 15, 42, 11, 7], "CO", 15),
])
def test_final_table_range_query_maps_hero_to_seat(query, stacks, hero, depth):
    hand = hand_parsing.parse_structured_icm_range_query(query)
    assert hand["player_stacks"] == stacks
    assert hand["players_at_table"] == 7
    assert hand["hero_position"] == hero
    assert hand["effective_bb"] == depth
    assert hand["preflop_actions"] == "F-F-R2-F-F-F-F"
    assert hand["no_hero_hand"] and hand["hero_hand"] == ""
    assert hand["phase"] == "FT"


@pytest.mark.parametrize("average", ["", "avg 25bb, "])
def test_icm_tournament_average_is_not_a_player_stack(average):
    hand = hand_parsing.parse_structured_icm_range_query(
        f"Icm 30% {average}hero has 28bb hj open ATo btn has 14bb all in hero call"
    )
    assert hand["players_at_table"] == 8
    assert hand["phase"] == "30%" and hand["players_remaining_percent"] == 30
    assert hand["hero_position"] == "HJ" and hand["hero_hand"] == "ATo"
    assert hand["player_stacks"] == [None, None, None, 28, None, 14, None, None]
    assert hand["effective_bb"] == 14
    assert hand["preflop_actions"] == "F-F-F-R2-F-AI14-F-F-C"
    if average:
        assert hand["average_stack_bb"] == 25


@pytest.mark.parametrize("stage", ["16.4%", "15.2%", "FT2", "FT3"])
def test_icm_range_query_preserves_exact_stage(stage):
    hand = hand_parsing.parse_structured_icm_range_query(
        f"ICM {stage} stack size 20/18/22/30/25/16/14/12 hero hj open range"
    )
    assert hand["phase"] == stage
    assert hand["hero_position"] == "HJ" and hand["hero_hand"] == ""
    if stage.endswith("%"):
        assert hand["players_remaining_percent"] == float(stage[:-1])
    else:
        assert "players_remaining_percent" not in hand


@pytest.mark.integration
def test_standalone_icm_tool_routes_percent_phase_to_resolver(monkeypatch):
    """Tool-built standalone ICM contexts pass exact percentage phase into icm_modes."""
    from src.solver import icm_modes

    from unittest.mock import Mock

    game = "MTTGeneral_ICM8m1000PTBUBBLE164PT"
    resolve = Mock(return_value=dict(gametype=game, depth="20.125", stacks="-".join(["20.125"] * 8)))
    monkeypatch.setattr(icm_modes, "find_icm_params", resolve)
    ctx = solver_queries.build_standalone_context(dict(
        street="preflop", effective_bb=20, num_players=8, icm_phase="16.4%"))
    assert ctx["gametype"] == game
    resolve.assert_called_once_with(phase="16.4%", player_stacks=[20.0] * 8)


def test_icm_no_hero_range_coach_summary_keeps_approximation_context():
    """ICM range coaching: no-hero FT response should be explanatory but deterministic."""

    counters = {
        "AA": dict(actions_total_frequencies={"R2": 1}, actions_total_combos={"R2": 6}),
        "55": dict(actions_total_frequencies={"R2": .32, "F": .68},
                   actions_total_combos={"R2": 1.92, "F": 4.08}),
        "22": dict(actions_total_frequencies={"F": 1}, actions_total_combos={"F": 6}),
    }
    solution = {
        "game": dict(active_position="HJ", board="", current_street={"type": "preflop"},
                     pot=2.375, bet_display_name="RAISE"),
        "action_solutions": [
            dict(action={"code": "F"}, total_frequency=.827, total_combos=1096),
            dict(action={"code": "R2", "betsize": "2", "betsize_by_pot": .30},
                 total_frequency=.173, total_combos=230),
        ],
        "players_info": [{"player": {"position": "HJ"}, "simple_hand_counters": counters}],
    }
    context = {
        "hand": {
            "players_at_table": 7,
            "player_stacks": [15.0, 68.0, 35.0, 50.0, 18.0, 10.0, 26.0],
            "hero_position": "HJ",
        },
        "gametype": "MTTGeneral_ICM7m1000PTFT",
        "icm_solver_average_bb": 30,
        "stacks": "15.125-20.125-30.125-45.125-40.125-10.125-50.125",
        "hero_spots": [{"street": "preflop", "solver_hero_pos": "HJ"}],
        "solutions": [solution],
    }

    text = icm_range.format_icm_range_coach_response(context)

    assert "15 / 68 / 35 / 50 / 18 / 10 / 26" in text
    assert "15 / 20 / 30 / 45 / 40 / 10 / 50" in text
    for label, value in [("均碼", "30bb"), ("差異", "48bb"), ("HJ", "35bb"),
                         ("Fold", "82.7%"), ("RAISE 2", "17.3%")]:
        assert any(label in line and value in line for line in text.splitlines())
    assert "近似" in text
    assert "Discovery:" not in text


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("cards", ["52o", "5s2c"])
def test_icm_ft_5player_analysis(cards):
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "tournament_type": "icm",
        "phase": "FT",
        "player_stacks": [109, 21, 18, 33, 16],
        "players_at_table": 5,
        "effective_bb": 16,
        "hero_position": "BB",
        "hero_hand": cards,
        "preflop_actions": "F-R2-F-F-F",
    })
    assert result["is_icm"]
    assert result["solutions"][0] is not None, "should have preflop solution"
    assert result["hero_position"] == "BB"
    assert result["gametype"].startswith("MTTGeneral_ICM")


@pytest.mark.integration
def test_primary_llm_hand_parser_preserves_literal_percent_over_legacy_bucket():
    import asyncio
    from types import SimpleNamespace
    from src.poker_session import PokerSession

    calls = []
    class Client:
        async def generate_text(self, prompt, **kwargs):
            calls.append(kwargs)
            return SimpleNamespace(output_text=json.dumps({'hand': {
                'gametype': 'MTTGeneral', 'tournament_type': 'icm', 'phase': 'PCT25',
                'players_at_table': 8, 'effective_bb': 14,
                'hero_position': 'HJ', 'hero_hand': 'KcQs',
                'preflop_actions': 'F-F-F-R2-F-F-F-C',
                'streets': [{'board': 'Ts8c3d', 'actions': 'X-X'}],
            }}))
    session = PokerSession.__new__(PokerSession)
    session.client = Client()
    session.parse_model = 'gpt-6-luna'
    session.parse_reasoning = 'high'
    session.hand_contexts = {}
    session._logger = logging.getLogger('icm-exact-percent-parse')
    hand = asyncio.run(session._parse_hand(
        1, 'ICM 16.4% avg 30bb bb has 80bb hero hj has 14bb r2 KcQs bb call\nTs8c3d x x'))
    assert len(calls) == 1
    assert hand['players_remaining_percent'] == 16.4
    assert hand['phase'] == '16.4%'
    assert hand['average_stack_bb'] == 30
    assert hand['player_stacks'] == [None, None, None, 14, None, None, None, 80]
