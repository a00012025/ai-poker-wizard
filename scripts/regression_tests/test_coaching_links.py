"""Regression tests extracted from the legacy monolithic suite."""

import asyncio

from regression_tests.harness import (
    assert_eq,
    assert_in,
    assert_not_in,
    assert_true,
)

import pytest

from spot_categorizer import (
    categorize_postflop_action,
    categorize_preflop,
    categorize_spot,
    classify_board_texture,
    compute_pot_type,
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


@pytest.mark.parametrize("line,expected", [
    ("CO-R", "SRP"),
    ("HJ-R-BTN-F-SB-F", "SRP"),
    ("LJ-R-BTN-RR-SB-F", "3bet"),
    ("CO-R-BB-RR", "3bet"),
    ("CO-R-BB-RR-CO-RRR", "4bet"),
    ("LJ-R-CO-C-BTN-RR", "squeezed"),
    ("UTG-C-UTG+1-C-BTN-R", "iso"),
    ("UTG-C-SB-C", "limp"),
    ("", "unopened"),
])
def test_pot_type_from_line_key(line, expected):
    assert compute_pot_type(line) == expected


# ── Follow-up Parse Guard Tests ──

def test_followup_question_not_parsed_as_hand():
    """Follow-up questions should not be treated as new hands when context exists."""
    from gemini_session import GeminiSessionManager
    session = GeminiSessionManager.__new__(GeminiSessionManager)
    # Simulate existing hand context
    session.hand_contexts = {123: {"hero_position": "HJ", "hero_hand": "JTs"}}
    # Follow-up questions should NOT look like new hands
    followups = [
        "hero turn bet 83% 的範圍有哪些",
        "對手 check-raise 的範圍是什麼？",
        "如果 flop 用 33% pot 下注會怎樣？",
        "BB 在 turn 的策略",
        "為什麼 solver 建議 check",
        "這手牌的 EV 是多少",
    ]
    for q in followups:
        result = session._text_looks_like_hand(q)
        assert_eq(result, False, f"Follow-up should NOT look like a hand: {q!r}")
    # Hand ID reference followed by "BB" position should NOT match the
    # effective-bb regex (H2672 bug: "H2672 BB ..." was parsed as "2672 bb").
    assert_eq(session._text_looks_like_hand("H2672 BB 在河牌的小額下注範圍是什麼？"),
              False, "H2672 BB question should not look like a new hand")
    assert_eq(session._text_looks_like_hand("H2489 hero 的翻牌範圍"),
              False, "Hxxx hero question should not look like a new hand")
    # ICM stack-distribution follow-up: digits like 37/42/76 in stack lists
    # must NOT be treated as poker hands (production timeout on 2026-05-30).
    icm_followup = (
        "那 icm final table 剩餘 7 人，stack size 分布從 utg 開始為 "
        "12,14,37,15,42,11,7 這時當 hj raise hero co call/raise/all in range 如何"
    )
    assert_eq(session._text_looks_like_hand(icm_followup), False,
              "ICM stack-distribution follow-up should not look like a new hand")
    # Bare non-pair digit token (e.g., "76" without s/o suffix) plus an
    # action word should NOT count as a hand — proper hand notation requires
    # a suit/offsuit marker for non-pairs.
    assert_eq(session._text_looks_like_hand("對手 76 持有 raise 範圍"),
              False, "Bare '76' (no s/o suffix) should not look like a hand")
    # Numeric pairs (22-99) and suited/offsuit digit pairs are still hands.
    assert_eq(session._text_looks_like_hand("hero 77 raise"),
              True, "Numeric pair '77' + action is a hand description")
    assert_eq(session._text_looks_like_hand("hero 76s raise"),
              True, "Suited digit pair '76s' + action is a hand description")


def test_real_hand_description_parsed():
    """Real hand descriptions should still be parsed even with existing context."""
    from gemini_session import GeminiSessionManager
    session = GeminiSessionManager.__new__(GeminiSessionManager)
    session.hand_contexts = {123: {"hero_position": "HJ", "hero_hand": "JTs"}}
    hands = [
        "有效 30bb, hero CO open raise, BB call, flop Qs7h2d",
        "50bb hero UTG TT raise, BTN 3bet all in",
        "hero BTN AKs raise 2.5bb, SB 3bet 8bb, hero call",
        "25bb CO open, hero BB AQo 該 3bet 還是 call",
    ]
    for h in hands:
        result = session._text_looks_like_hand(h)
        assert_eq(result, True, f"Hand description should look like a hand: {h!r}")


def test_openai_text_parse_keeps_action_order_repair():
    """The provider response still passes through deterministic seat repair."""
    import asyncio
    import json
    import logging
    from types import SimpleNamespace
    from gemini_session import GeminiSessionManager

    captured = {}

    class Client:
        async def generate_text(self, prompt, **kwargs):
            captured.update(kwargs)
            captured["prompt"] = prompt
            return SimpleNamespace(output_text=json.dumps({"hand": {
                "gametype": "MTTGeneral", "players_at_table": 8,
                "effective_bb": 14, "hero_position": "BTN", "hero_hand": "77",
                # Deliberately reproduce H3876's model-authored seat shift.
                "preflop_actions": "F-R2-F-F-AI14-F-F-F",
                "preflop_events": [
                    {"actor": "UTG+1", "action": "R2"},
                    {"actor": "BTN", "action": "AI14"},
                ],
                "streets": [],
            }}))

    session = GeminiSessionManager.__new__(GeminiSessionManager)
    session.client = Client()
    session.parse_model = "gpt-6-luna"
    session.parse_reasoning = "high"
    session.hand_contexts = {}
    session._logger = logging.getLogger("gemini36-parse-config")

    hand = asyncio.run(session._parse_hand(
        556028753, "Eff 14bb +1 raise hero btn all in 77"))

    assert_eq(captured["model"], "gpt-6-luna")
    assert_eq(captured["reasoning_effort"], "high")
    assert_eq(hand["hero_hand"], "77")
    assert_eq(hand["hero_position"], "BTN")
    assert_eq(hand["preflop_actions"], "F-R2-F-F-F-AI14-F-F")


def test_openai_text_parse_repairs_unstated_mtt_table_size_and_hero_shove_query():
    """Historical H3882 and H3874 remain usable with smaller model outputs."""
    from gemini_session import GeminiSessionManager

    shove = {
        "gametype": "MTTGeneral", "players_at_table": 8,
        "hero_position": "UTG", "hero_hand": "KTs", "effective_bb": 12,
        "preflop_events": [], "preflop_actions": "F-F-F-F-F-F-F-F",
    }
    GeminiSessionManager._normalize_text_action_tokens(
        shove, "Eff 12bb utg kts 要 all in 嗎"
    )
    assert_eq(shove["preflop_actions"], "AI-F-F-F-F-F-F-F")
    shove["preflop_actions"] = "-------"
    GeminiSessionManager._normalize_text_action_tokens(
        shove, "Eff 12bb utg kts 要 all in 嗎"
    )
    assert_eq(shove["preflop_actions"], "AI-F-F-F-F-F-F-F")

    six_seat_guess = {
        "gametype": "MTTGeneral", "players_at_table": 6,
        "hero_position": "BB", "hero_hand": "AA", "effective_bb": 60,
        "preflop_events": [
            {"actor": "LJ", "action": "R2"},
            {"actor": "CO", "action": "C"},
            {"actor": "BTN", "action": "C"},
            {"actor": "BB", "action": "R11"},
            {"actor": "LJ", "action": "F"},
            {"actor": "CO", "action": "F"},
            {"actor": "BTN", "action": "C"},
        ],
        "preflop_actions": "R2-F-C-C-F-R11-F-F-C",
        "streets": [{"board": "Ks9s2c", "actions": ""}],
    }
    GeminiSessionManager._normalize_text_action_tokens(
        six_seat_guess,
        "Eff 60bb lj raise 2bb co call btn call hero bb raise 11bb "
        "lj fold co fold btn call\nKs9s2c hero c bet strategy?",
    )
    assert_eq(six_seat_guess["players_at_table"], 8)
    assert_eq(six_seat_guess["preflop_actions"], "F-F-R2-F-C-C-F-R11-F-F-C")
    explicit_six_max = {
        "gametype": "MTTGeneral", "players_at_table": 6,
        "hero_position": "LJ", "hero_hand": "AsKs",
        "preflop_actions": "R2-F-F-F-F-F", "streets": [],
    }
    GeminiSessionManager._normalize_text_action_tokens(
        explicit_six_max, "6-max MTT hero LJ open AsKs"
    )
    assert_eq(explicit_six_max["players_at_table"], 6)


def test_free_form_strategy_candidates_are_not_replayed_as_taken_actions():
    from gemini_session import GeminiSessionManager

    hand = {
        "players_at_table": 8, "hero_position": "BTN", "hero_hand": "77",
        "preflop_events": [{"actor": "UTG+1", "action": "R2"}],
        # Decision-node prefix produced by the semantic parser. Hero has not
        # taken either candidate from "call 還是 all-in".
        "preflop_actions": "F-R2-F-F-F",
        "streets": [],
    }
    GeminiSessionManager._normalize_text_action_tokens(
        hand, "14bb BTN 77 面對 +1 open，應該 call 還是 all in？")

    assert_eq(hand["preflop_actions"], "F-R2-F-F-F")


def test_cbet_strategy_question_is_not_parsed_as_orphan_call():
    """H3882: ``c bet strategy?`` names a range query, not Hero calling."""
    import asyncio
    import json
    import logging
    from types import SimpleNamespace
    from gemini_session import GeminiSessionManager

    class Client:
        async def generate_text(self, prompt, **_kwargs):
            return SimpleNamespace(output_text=json.dumps({"hand": {
                "gametype": "MTTGeneral", "players_at_table": 8,
                "effective_bb": 60, "hero_position": "BB",
                "no_hero_hand": True,
                "preflop_events": [
                    {"actor": "LJ", "action": "R2"},
                    {"actor": "CO", "action": "C"},
                    {"actor": "BTN", "action": "C"},
                    {"actor": "BB", "action": "R11"},
                    {"actor": "LJ", "action": "F"},
                    {"actor": "CO", "action": "F"},
                    {"actor": "BTN", "action": "C"},
                ],
                "streets": [{"board": "Ks9s2c", "actions": [
                    {"position": "BB", "action": "C"},
                ]}],
            }}))

    session = GeminiSessionManager.__new__(GeminiSessionManager)
    session.client = Client()
    session.parse_model = "gpt-6-luna"
    session.parse_reasoning = "high"
    session.hand_contexts = {}
    session._logger = logging.getLogger("cbet-range-parse")

    hand = asyncio.run(session._parse_hand(
        556028753,
        "Eff 60bb lj raise 2bb co call btn call hero bb raise 11bb "
        "lj fold co fold btn call\nKs9s2c hero c bet strategy?",
    ))

    assert_eq(hand["hero_hand"], "")
    assert_eq(hand["streets"][0]["actions"], [])


@pytest.mark.gtow
def test_query_gto_h2643_redundant_overrides():
    """H2643 river follow-up: LLM sent redundant overrides (including a
    7-position preflop from a 7-max hand). The cached context has 8-position
    preflop (MTTGeneral 8-max padding). Should: (1) auto-pad leading F's,
    (2) detect overrides match played line, (3) return cached river
    range — NOT hit the API with a malformed preflop and get no data.
    """
    from analyze_hand import analyze_hand_full
    from gemini_session import GeminiSessionManager

    hand_json = {
        "streets": [
            {"board": "3d3sJd", "actions": [
                {"action": "X", "position": "BB"},
                {"size": 1.1, "action": "R1.1", "position": "LJ"},
                {"size": 1.1, "action": "C", "position": "BB"}]},
            {"card": "7c", "actions": [
                {"action": "X", "position": "BB"},
                {"size": 3.8, "action": "R3.8", "position": "LJ"},
                {"size": 3.8, "action": "C", "position": "BB"}]},
            {"card": "Ks", "actions": [
                {"action": "X", "position": "BB"},
                {"action": "X", "position": "LJ"}]},
        ],
        "gametype": "MTTGeneral",
        "hero_hand": "AdQd",
        "effective_bb": 15.9,
        "hero_position": "LJ",
        "preflop_actions": "F-R2-F-F-F-F-C",  # 7-max (will be padded to 8)
        "players_at_table": 7,
        "hero_starting_stack": 31.9,
    }

    ctx = analyze_hand_full(hand_json)
    # Sanity: analyze_hand padded preflop to 8 positions
    assert_eq(len(ctx["preflop_actions"].split("-")), 8,
              "analyze_hand should pad 7-max preflop to 8 for MTTGeneral")

    session = GeminiSessionManager.__new__(GeminiSessionManager)
    session.hand_contexts = {1: ctx}
    session.pending_images = {}
    session.last_hand_ids = {}
    session.db = None

    import logging as _l
    session._logger = _l.getLogger("test_h2643_redundant")
    session._logger.setLevel(_l.WARNING)  # quiet during tests

    # Exact LLM call that failed in production on 2026-04-09 for H2643
    args = {
        "street": "river",
        "position": "LJ",
        "board_override": "3d3sJd7cKs",
        "flop_actions_override": "X-R1.1-C",
        "turn_actions_override": "X-R4.25-C",
        "river_actions_override": "X",
        "preflop_actions_override": "F-R2-F-F-F-F-C",  # 7 positions
    }

    result = session._execute_query_gto(1, args)

    assert_not_in(
        "沒有 solver 數據", result,
        "H2643 fix: redundant overrides should hit cache, not return empty"
    )
    # Should show the cached river range by action
    assert_in("All-in", result, "Should show the All-in action in the result")
    assert_in("Check", result, "Should show the Check action in the result")


def test_overrides_match_played_line_helper():
    """Unit test for the _overrides_match_played_line helper used by Fix B."""
    from gemini_session import GeminiSessionManager

    mgr = GeminiSessionManager.__new__(GeminiSessionManager)

    cached_params = {
        "gametype": "MTTGeneral",
        "depth": 17.125,
        "preflop_actions": "F-F-R2-F-F-F-F-C",
        "board": "3d3sJd7cKs",
        "flop_actions": "X-R1.1-C",
        "turn_actions": "X-R4.25-C",
        "river_actions": "X",
    }

    # Exact match (all overrides match)
    assert_true(mgr._overrides_match_played_line(
        cached_params,
        preflop_override="F-F-R2-F-F-F-F-C",
        board_override="3d3sJd7cKs",
        flop_override="X-R1.1-C",
        turn_override="X-R4.25-C",
        river_override="X",
        depth_override=None,
    ), "exact match should return True")

    # Partial (only preflop + board provided, rest None → should match)
    assert_true(mgr._overrides_match_played_line(
        cached_params,
        preflop_override="F-F-R2-F-F-F-F-C",
        board_override="3d3sJd7cKs",
        flop_override=None,
        turn_override=None,
        river_override=None,
        depth_override=None,
    ), "partial overrides (None for unspecified) should match")

    # Mismatch: different board
    assert_true(not mgr._overrides_match_played_line(
        cached_params,
        preflop_override=None,
        board_override="AhKhQh",  # wrong
        flop_override=None,
        turn_override=None,
        river_override=None,
        depth_override=None,
    ), "different board should not match")

    # Mismatch: different flop actions
    assert_true(not mgr._overrides_match_played_line(
        cached_params,
        preflop_override=None,
        board_override=None,
        flop_override="X-X",  # wrong
        turn_override=None,
        river_override=None,
        depth_override=None,
    ), "different flop actions should not match")

    # Depth mismatch
    assert_true(not mgr._overrides_match_played_line(
        cached_params,
        preflop_override=None,
        board_override=None,
        flop_override=None,
        turn_override=None,
        river_override=None,
        depth_override=30.125,  # wrong
    ), "different depth should not match")


def test_extract_followups_strips_from_text():
    """Extract FOLLOWUP lines from coaching response and store separately."""
    from gemini_session import GeminiSessionManager as GeminiSession
    text = (
        "*Preflop*\n好的分析\n\n"
        "FOLLOWUP: Turn 上對手的範圍是什麼？\n"
        "FOLLOWUP: 如果我在 turn 跟注，河牌來 K♣，BB 下注半池，該怎麼打？\n"
        "FOLLOWUP: 這手牌的 EV 如何？"
    )
    clean, followups = GeminiSession.extract_followups(text)
    assert_eq(len(followups), 3, "should extract 3 followup questions")
    assert_true("FOLLOWUP" not in clean, "clean text should not contain FOLLOWUP lines")
    assert_eq(followups[0], "Turn 上對手的範圍是什麼？", "first followup content")
    # Full-width colon variant
    text2 = "分析內容\nFOLLOWUP：全形冒號問題？"
    clean2, followups2 = GeminiSession.extract_followups(text2)
    assert_eq(len(followups2), 1, "should handle full-width colon")
    assert_true("FOLLOWUP" not in clean2, "clean text should not contain full-width FOLLOWUP")
    # Markdown/bullet variants should also be removed from user-visible text.
    text_md = "分析內容\n- **FOLLOWUP:** 如果 CO 3-bet all-in 要跟哪些牌？"
    clean_md, followups_md = GeminiSession.extract_followups(text_md)
    assert_eq(followups_md, ["如果 CO 3-bet all-in 要跟哪些牌？"],
              "should strip bullet+bold FOLLOWUP marker")
    assert_true("FOLLOWUP" not in clean_md, "markdown followup marker should not leak")
    # No followups
    text3 = "普通分析文字，沒有 followup"
    clean3, followups3 = GeminiSession.extract_followups(text3)
    assert_eq(clean3, text3, "text without followups unchanged")
    assert_eq(len(followups3), 0, "no followups extracted")


def test_extract_followups_drops_unanswerable_generated_buttons():
    """Underspecified future lines and false-premise mix questions stay hidden."""
    from gemini_session import GeminiSessionManager as GeminiSession

    text = (
        "分析內容\n"
        "FOLLOWUP: 如果河牌是空白牌怎麼打？\n"
        "FOLLOWUP: 77 為什麼混合 call/all-in，什麼情況選 all-in？\n"
        "FOLLOWUP: BB 在 flop 的下注範圍有哪些？"
    )
    clean, followups = GeminiSession.extract_followups(text)
    assert_eq(followups, ["BB 在 flop 的下注範圍有哪些？"])
    assert_not_in("FOLLOWUP", clean)

    all_bad = (
        "分析內容\n"
        "FOLLOWUP: 如果河牌是空白牌怎麼打？\n"
        "FOLLOWUP: 77 混合 call/all-in，什麼情況選 all-in？"
    )
    clean_bad, followups_bad = GeminiSession.extract_followups(all_bad)
    assert_eq(followups_bad, [])
    assert_eq(clean_bad, "分析內容",
              "rejected markers must never leak into visible coach text")


def _followup_bot_stub(contexts):
    """A bare PokerWizardBot wired to a session stub exposing extract_followups."""
    from telegram_bot.bot import PokerWizardBot
    from gemini_session import GeminiSessionManager as GeminiSession
    bot = PokerWizardBot.__new__(PokerWizardBot)
    bot.session_manager = type("SessionStub", (), {
        "hand_contexts": contexts,
        "extract_followups": staticmethod(GeminiSession.extract_followups),
    })()
    return bot


@pytest.mark.telegram
def test_finalize_followups_recovers_leaked_lines():
    """Follow-up answers whose FOLLOWUP lines leaked become buttons, not raw text.

    Regression: the plain-chat follow-up path (_chat) never ran
    extract_followups, so FOLLOWUP: lines surfaced as visible text instead of
    inline buttons. _finalize_followups is the send-time safety net.
    """
    ctx = {
        # Initial analysis already emitted its button set on this hand.
        "hand": {"hero_position": "BB", "hero_hand": "JJ"},
        "_followup_sent": True,
    }
    bot = _followup_bot_stub({5: ctx})

    response = (
        "JJ 在這裡用來抓詐唬，66 用來詐唬。\n\n"
        "FOLLOWUP: BB 在 flop 面對這個 all-in 的跟注範圍是什麼？\n"
        "FOLLOWUP: 如果 Hero 在 flop 跟注，turn 9s，BB 下注半池，該怎麼打？\n"
        "FOLLOWUP: 為什麼像 KJs 這種頂對，跟注頻率遠高於 all-in？"
    )
    clean, markup = bot._finalize_followups(5, response)

    assert_true("FOLLOWUP" not in clean,
                "leaked FOLLOWUP lines must be stripped from visible text")
    assert_true(markup is not None,
                "recovered followups should re-render as buttons")
    assert_eq(len(markup.inline_keyboard), 3,
              "three recovered questions → three buttons")
    assert_eq(markup.inline_keyboard[0][0].callback_data, "fq:0",
              "buttons use short callback IDs, not Chinese text")
    assert_in("flop", markup.inline_keyboard[0][0].text,
              "button shows the recovered question text")


@pytest.mark.telegram
def test_finalize_followups_noop_when_already_clean():
    """Already-extracted responses pass through unchanged, keeping prior followups."""
    ctx = {
        "hand": {"hero_position": "CO", "hero_hand": "AKs"},
        "followup_questions": ["問題一？", "問題二？", "問題三？"],
    }
    bot = _followup_bot_stub({9: ctx})

    response = "乾淨的分析文字，沒有任何 followup 標記。"
    clean, markup = bot._finalize_followups(9, response)

    assert_eq(clean, response, "clean text is unchanged")
    assert_true(markup is not None, "existing followups still render buttons")
    assert_eq(len(markup.inline_keyboard), 3, "three stored questions → three buttons")


@pytest.mark.telegram
def test_resilient_status_skips_duplicate_edits():
    """H3815: repeated tool statuses must not hit Telegram again.

    Telegram rejects an identical edit as ``Message is not modified``.  The
    retry wrapper treated that response as transient and added seconds of
    delay for every parallel tool call.
    """
    from telegram_bot.bot import _ResilientStatus

    class FakeMessage:
        def __init__(self):
            self.edits = []

        async def edit_text(self, text, **kwargs):
            self.edits.append((text, kwargs))

    async def run_case():
        raw = FakeMessage()
        status = _ResilientStatus(raw)
        await status.edit_text("⏳ 判斷牌型...")
        await status.edit_text("⏳ 判斷牌型...")
        return raw

    raw = asyncio.run(run_case())
    assert_eq(len(raw.edits), 1, "identical status edit should be a no-op")


@pytest.mark.telegram
def test_followup_markup_for_no_hero_uses_callback_ids():
    """Telegram follow-ups: no-hero range spots still get buttons without truncating callback data."""
    from telegram_bot.bot import PokerWizardBot

    bot = PokerWizardBot.__new__(PokerWizardBot)
    long_q = "如果 CO 3-bet all-in，我們應該用哪些牌跟注，哪些牌改成 4-bet all-in？"
    ctx = {
        "hand": {
            "hero_position": "HJ",
            "hero_hand": "AA",
            "no_hero_hand": True,
        },
        "followup_questions": [long_q],
    }
    bot.session_manager = type("SessionStub", (), {"hand_contexts": {123: ctx}})()

    markup = bot._build_followup_markup(123)

    assert_true(markup is not None, "no-hero range analysis should still render follow-up buttons")
    button = markup.inline_keyboard[0][0]
    assert_eq(button.text, long_q, "button text should show the full question")
    assert_eq(button.callback_data, "fq:0", "callback_data should be an ID, not truncated Chinese text")
    assert_eq(ctx["_followup_buttons"]["0"], long_q, "full question should be stored in context")


@pytest.mark.telegram
@pytest.mark.chat_contract
def test_followup_button_marks_question_as_authoritative_followup():
    """H3865: Telegram button questions must carry explicit follow-up intent
    into the session manager instead of being reclassified from their text.
    """
    import logging
    from telegram_bot.bot import PokerWizardBot

    question = "HJ ATo 採取 Limp 後，面對 BTN all-in 的 exact combo 策略是什麼？"
    calls = []

    class FakeMessage:
        async def edit_text(self, *args, **kwargs):
            return None

        async def delete(self):
            return None

    class FakeQuery:
        data = "fq:0"

        async def answer(self):
            return None

        async def edit_message_reply_markup(self, **kwargs):
            return None

    class FakeTelegramBot:
        async def send_message(self, *args, **kwargs):
            return FakeMessage()

    class FakeSession:
        hand_contexts = {42: {"_followup_buttons": {"0": question}}}
        pending_images = {}

        async def send_message(self, *args, **kwargs):
            calls.append((args, kwargs))
            return ""

    bot = PokerWizardBot.__new__(PokerWizardBot)
    bot.log = logging.getLogger("regression-h3865-button-boundary")
    bot.session_manager = FakeSession()

    async def fake_token(_user_id):
        return "token"

    bot._get_user_refresh_token = fake_token
    update = type("Update", (), {
        "callback_query": FakeQuery(),
        "effective_chat": type("Chat", (), {"id": 42})(),
        "effective_user": type("User", (), {"id": 7})(),
    })()
    context = type("Context", (), {"bot": FakeTelegramBot()})()

    asyncio.run(bot.handle_followup_button(update, context))

    assert_eq(len(calls), 1, "button invokes the session exactly once")
    assert_eq(calls[0][0][:2], (42, question), "full stored question is forwarded")
    assert_eq(calls[0][1].get("force_followup"), True,
              "button boundary must bypass hand parsing")


@pytest.mark.telegram
def test_gto_link_lives_on_summary_card_not_coaching():
    """"Open in GTO Wizard" button rides the 📋 summary card, not the coaching reply."""
    from telegram_bot.bot import PokerWizardBot

    bot = PokerWizardBot.__new__(PokerWizardBot)
    ctx = {
        "hand": {"hero_position": "BB", "hero_hand": "85s"},
        "followup_questions": ["BB 在 turn 的 check-raise 範圍是什麼？"],
    }
    bot.session_manager = type("SessionStub", (), {"hand_contexts": {7: ctx}})()
    # Avoid the network resolver — pin the deep-link URL.
    bot._build_gto_solution_url = lambda c: "https://app.gtowizard.com/solutions?x=1"

    # Summary card: a single GTO Wizard link button, no follow-up buttons.
    link_markup = bot._build_gto_link_markup(7)
    assert_true(link_markup is not None, "summary card should carry the GTO link")
    assert_eq(len(link_markup.inline_keyboard), 1, "summary card has exactly one button row")
    btn = link_markup.inline_keyboard[0][0]
    assert_in("GTO Wizard", btn.text)
    assert_eq(btn.url, "https://app.gtowizard.com/solutions?x=1")

    # Coaching reply (image flow): follow-up buttons only, no GTO link.
    coach_markup = bot._build_followup_markup(7, include_gto_link=False)
    assert_true(coach_markup is not None, "coaching reply still renders follow-up buttons")
    texts = [b.text for row in coach_markup.inline_keyboard for b in row]
    assert_true(all("GTO Wizard" not in t for t in texts),
                "coaching reply must NOT carry the GTO Wizard link")


@pytest.mark.telegram
def test_gto_link_markup_none_without_url():
    """No deep-link buildable → no summary-card button (graceful)."""
    from telegram_bot.bot import PokerWizardBot

    bot = PokerWizardBot.__new__(PokerWizardBot)
    ctx = {"hand": {"hero_position": "BB", "hero_hand": "85s"}}
    bot.session_manager = type("SessionStub", (), {"hand_contexts": {9: ctx}})()
    bot._build_gto_solution_url = lambda c: None
    assert_true(bot._build_gto_link_markup(9) is None,
                "no URL → no markup, never raises")


# ── Lane A2: EV loss + DeviationMeta + aggression direction tests ──

from leak_service import (  # noqa: E402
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
    assert_eq(pick_best_ev_action({"R2": 10.0, "C": 9.0, "F": 8.0}), "R2")
    assert_eq(pick_best_ev_action({}), None)
    assert_eq(pick_best_ev_action(None), None)


def test_deviation_meta_to_jsonb_excludes_none():
    dm = DeviationMeta(villain_pos="HJ", pot_type="SRP")
    d = dm.to_jsonb()
    assert_eq(d, {"villain_pos": "HJ", "pot_type": "SRP"})
    assert_true("aggression_direction" not in d)


def test_deviation_meta_from_jsonb_none():
    dm = DeviationMeta.from_jsonb(None)
    assert_eq(dm, DeviationMeta())
    dm2 = DeviationMeta.from_jsonb({})
    assert_eq(dm2, DeviationMeta())


def test_deviation_meta_round_trip():
    original = DeviationMeta(
        villain_pos="HJ",
        preflop_line_key="LJ-R-HJ-C",
        pot_type="SRP",
        aggression_direction="too_aggressive",
        gtow_type="SRP",
        gtow_hero_role="aggressor",
        gto_dominant_action="R2",
        gto_best_ev_action="R2",
    )
    restored = DeviationMeta.from_jsonb(original.to_jsonb())
    assert_eq(restored, original)


def test_deviation_meta_from_jsonb_ignores_unknown():
    """Unknown keys in JSONB should not crash from_jsonb."""
    dm = DeviationMeta.from_jsonb({"villain_pos": "BTN", "future_field": 42})
    assert_eq(dm.villain_pos, "BTN")


def test_aggression_direction_aligned():
    assert_eq(classify_aggression_direction("R2", "R2"), "aligned")
    assert_eq(classify_aggression_direction("F", "F"), "aligned")


def test_aggression_direction_too_passive():
    # X (check) when GTO wants to bet/raise.
    assert_eq(classify_aggression_direction("X", "R2"), "too_passive")
    assert_eq(classify_aggression_direction("C", "R3"), "too_passive")
    assert_eq(classify_aggression_direction("F", "AI"), "too_passive")


def test_aggression_direction_too_aggressive():
    assert_eq(classify_aggression_direction("R2", "X"), "too_aggressive")
    assert_eq(classify_aggression_direction("AI", "C"), "too_aggressive")
    assert_eq(classify_aggression_direction("R3", "F"), "too_aggressive")


def test_aggression_direction_mixed():
    # Two aggressive actions, different sizings → "mixed".
    assert_eq(classify_aggression_direction("R2", "R3"), "mixed")
    assert_eq(classify_aggression_direction("R2", "AI"), "mixed")


def test_aggression_direction_missing():
    assert_eq(classify_aggression_direction(None, "R2"), None)
    assert_eq(classify_aggression_direction("R2", None), None)


def test_map_spot_to_gtow_preflop():
    cases = {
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
        assert_eq(actual, expected, msg=f"preflop spot {spot}")


def test_map_spot_to_gtow_postflop():
    # SRP pot, hero is the aggressor (cbet_ip) → (SRP, aggressor).
    assert_eq(
        map_spot_to_gtow("cbet_ip", "SRP", "flop", hero_is_pf_aggressor=True),
        ("SRP", "aggressor"),
    )
    # 3bet pot, hero is the caller → (3bet, caller).
    assert_eq(
        map_spot_to_gtow("facing_cbet_oop", "3bet", "flop", hero_is_pf_aggressor=False),
        ("3bet", "caller"),
    )
    # 4bet pot collapses to 3bet flop type.
    assert_eq(
        map_spot_to_gtow("cbet_oop", "4bet", "flop", hero_is_pf_aggressor=True),
        ("3bet", "aggressor"),
    )
    # Squeezed pot.
    assert_eq(
        map_spot_to_gtow("cbet_ip", "squeezed", "flop", hero_is_pf_aggressor=True),
        ("Squeeze", "aggressor"),
    )


def test_map_spot_to_gtow_unknown():
    # Unknown preflop spot category → (None, None).
    assert_eq(
        map_spot_to_gtow("nonsense_spot", None, "preflop", hero_is_pf_aggressor=False),
        (None, None),
    )


# ── Lane B: GTOW trainer URL builder tests ──

from urllib.parse import urlparse, parse_qs
from gtow_trainer_url import (
    build_trainer_url,
    snap_depth,
    SpotNotSupportedError,
)


@pytest.mark.parametrize("depth,expected", [
    (10, 10), (20, 20), (30, 30), (100, 100), (22.4, 20), (22.6, 25),
    (15.5, 14), (5, 10), (150, 100), (30.125, 30), (11, 10),
])
def test_snap_depth(depth, expected):
    assert snap_depth(depth) == expected


@pytest.mark.parametrize("spot,action", [
    ("open_raise", "RFI"),
    ("facing_3bet", "vs3bet"),
    ("possible_squeeze", "possibleSqueeze"),
    ("hero_3bet", "3bet"),
    ("vs_squeeze", "vsSqueeze"),
])
def test_preflop_trainer_url(spot, action):
    url = build_trainer_url(spot, "preflop", 20)
    assert url.startswith("https://app.gtowizard.com/practice/trainer?")
    qs = parse_qs(urlparse(url).query)
    assert qs["fh_actions"] == [action]
    assert qs["fh_start_spot"] == ["preflop"]
    assert qs["fh_trainer_game_speed"] == ["turbo"]
    assert qs["fh_trainer_learning_mode"] == ["on"]
    assert qs["fh_trainer_session"] == ["100"]
    assert qs["fh_trainer_hero_range"] == ["on"]
    assert qs["gmff_variant"] == ["no_limps"]
    assert qs["solution_type"] == ["gwiz"]


def test_apply_trainer_defaults_upgrades_existing_url():
    from gtow_trainer_url import apply_trainer_defaults
    old = ("https://app.gtowizard.com/practice/trainer?gametype=MTTGeneral"
           "&fh_actions=RFI"
           "&fh_trainer_game_speed=normal&fh_trainer_mode=stop_after_action")
    qs = parse_qs(urlparse(apply_trainer_defaults(old)).query)
    assert_eq(qs["fh_actions"], ["RFI"])
    assert_eq(qs["fh_trainer_game_speed"], ["turbo"])
    assert_eq(qs["fh_trainer_learning_mode"], ["on"])
    assert_eq(qs["fh_trainer_session"], ["100"])
    assert_eq(qs["fh_trainer_mode"], ["stop_end_of_street"])
    assert_eq(qs["gmff_variant"], ["with_limps"])
    non_trainer = "https://app.gtowizard.com/solutions?gametype=MTTGeneral"
    assert_eq(apply_trainer_defaults(non_trainer), non_trainer)


def test_mtt_trainer_urls_replace_no_limp_filter_but_cash_does_not_get_one():
    from gtow_trainer_url import apply_trainer_defaults, build_drill_url

    stale = ("https://app.gtowizard.com/practice/trainer?gametype=MTTGeneral"
             "&fh_actions=RFI&fh_hero=SB&gmff_variant=no_limps")
    upgraded = parse_qs(urlparse(apply_trainer_defaults(stale)).query)
    assert_eq(upgraded["fh_hero"], ["SB"])
    assert_eq(upgraded["gmff_variant"], ["with_limps"])

    other_mtt = parse_qs(urlparse(build_drill_url(
        "vsOpen", "preflop", 20, ["BB"], opponent_positions=["BTN"],
        gametype="MTTGeneral")).query)
    assert_eq(other_mtt["gmff_variant"], ["no_limps"])

    cash = parse_qs(urlparse(build_drill_url(
        "RFI", "preflop", 100, ["SB"], gametype="Cash6m50zGeneral"
    )).query)
    assert_true("gmff_variant" not in cash)


def test_build_url_depth_snapped():
    qs = parse_qs(urlparse(build_trainer_url("open_raise", "preflop", 22.4)).query)
    assert qs["depth"] == qs["depth_list"] == ["20.125"]


def test_build_url_unknown_preflop_spot_raises():
    with pytest.raises(SpotNotSupportedError):
        build_trainer_url("made_up_spot", "preflop", 20)


@pytest.mark.parametrize("street,pot", [
    ("flop", "SRP"), ("flop", "3bet"), ("flop", "squeezed"), ("flop", "4bet"),
    ("turn", "SRP"), ("flop", None), ("flop", "weirdpot"),
])
def test_postflop_requires_custom_spot(street, pot):
    with pytest.raises(SpotNotSupportedError):
        build_trainer_url("cbet_ip", street, 30, pot_type=pot)


# ── Lane B2: GTOW /solutions strategy URL builder tests ──

import gtow_solution_url as _gsu
from gtow_solution_url import (
    build_solution_url,
    build_last_node_url,
    canonical_board_through_street,
    enumerate_hero_decisions,
)

# Resolver result that reproduces the hand-verified H3476 reference URL.
_H3476_RESOLVED = {
    "preflop_actions": "F-F-R2.3-F-F-F-F-C",
    "flop_actions": "X-R2-C",
    "turn_actions": "X-R8.4",
    "river_actions": "",
    "history_spot": 13,
    "depth": 40.0,
    "gametype": "MTTGeneral",
}
_H3476_URL = (
    "https://app.gtowizard.com/solutions"
    "?gametype=MTTGeneral&depth=40.125"
    "&gmfft_sort_key=0&gmfft_sort_order=desc"
    "&solution_type=gwiz&gmfs_solution_tab=ai_sols&soltab=strategy"
    "&preflop_actions=F-F-R2.3-F-F-F-F-C&history_spot=13"
    "&gmff_favorite=false&board=8h7d2hAh"
    "&flop_actions=X-R2-C&turn_actions=X-R8.4"
)


def test_solution_url_matches_h3476_reference():
    """build_solution_url: exact match to the hand-verified H3476 URL"""
    url = build_solution_url(_H3476_RESOLVED, "8h7d2hAh")
    assert_eq(url, _H3476_URL)


def test_solution_url_canonical_flop_rank_descending():
    """_canonical_flop: flop reordered rank-descending, suits follow rank"""
    assert_eq(_gsu._canonical_flop("7d8h2h"), "8h7d2h")
    # Paired flop: grouped by rank, suit order shdc — verified by hand against
    # GTOW (a KhKd5c link opens to the correct node).
    assert_eq(_gsu._canonical_flop("2c2d2h"), "2h2d2c")
    assert_eq(_gsu._canonical_flop("AhKsQd"), "AhKsQd")
    assert_eq(_gsu._canonical_flop("2h3h4h"), "4h3h2h")


def test_solution_url_board_truncated_to_decision_street():
    """canonical_board_through_street: turn node excludes a dealt river card"""
    hand = {"streets": [
        {"board": "7d8h2h", "actions": []},
        {"card": "Ah", "actions": []},
        {"card": "Ks", "actions": []},
    ]}
    assert_eq(canonical_board_through_street(hand, "preflop"), "")
    assert_eq(canonical_board_through_street(hand, "flop"), "8h7d2h")
    assert_eq(canonical_board_through_street(hand, "turn"), "8h7d2hAh")
    assert_eq(canonical_board_through_street(hand, "river"), "8h7d2hAhKs")


def test_solution_url_preflop_node_has_no_board():
    """build_solution_url: preflop node omits board / postflop action params"""
    resolved = {
        "preflop_actions": "F-F-R2.3-F-F-F-F-C", "flop_actions": "",
        "turn_actions": "", "river_actions": "", "history_spot": 8,
        "depth": 40.0, "gametype": "MTTGeneral",
    }
    url = build_solution_url(resolved, "")
    qs = parse_qs(urlparse(url).query)
    assert_true("board" not in qs, "preflop URL must not carry a board param")
    assert_true("flop_actions" not in qs, "preflop URL must not carry flop_actions")
    assert_eq(qs["history_spot"], ["8"])


def test_solution_url_includes_river_actions():
    """build_solution_url: river_actions emitted when present"""
    resolved = dict(_H3476_RESOLVED, river_actions="X-C", history_spot=15)
    url = build_solution_url(resolved, "8h7d2hAhKs")
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["river_actions"], ["X-C"])
    assert_eq(qs["board"], ["8h7d2hAhKs"])


def test_solution_url_matches_river_reference():
    """build_solution_url: core params match a hand-verified river URL

    Reference (clicked in GTOW): a 20bb river node, hero faces a river X.
    Param ORDER differs from ours (GTOW emits board first, adds depth_list)
    so we compare via parse_qs — pinning the 5-card board ordering
    (flop rank-desc + turn + river) and the river_actions param name.
    """
    resolved = {
        "preflop_actions": "F-F-F-F-F-F-R3-C", "flop_actions": "X-R2.1-C",
        "turn_actions": "X-X", "river_actions": "X", "history_spot": 14,
        "depth": 20.0, "gametype": "MTTGeneral",
    }
    url = build_solution_url(resolved, "Jh8d2c6hJd")
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["board"], ["Jh8d2c6hJd"], "5-card board ordering")
    assert_eq(qs["depth"], ["20.125"])
    assert_eq(qs["history_spot"], ["14"])
    assert_eq(qs["preflop_actions"], ["F-F-F-F-F-F-R3-C"])
    assert_eq(qs["flop_actions"], ["X-R2.1-C"])
    assert_eq(qs["turn_actions"], ["X-X"])
    assert_eq(qs["river_actions"], ["X"])
    assert_eq(qs["soltab"], ["strategy"])


def test_solution_url_no_preflop_raises():
    """build_solution_url: empty preflop line → ValueError"""
    try:
        build_solution_url({"preflop_actions": "", "depth": 40.0}, "")
    except ValueError:
        return
    raise AssertionError("expected ValueError for empty preflop_actions")


def test_solution_url_cash_depth_no_125_suffix():
    """build_solution_url: non-MTT gametype keeps a plain depth (no .125)"""
    resolved = {
        "preflop_actions": "R2.5-C", "flop_actions": "", "turn_actions": "",
        "river_actions": "", "history_spot": 2, "depth": 100.0,
        "gametype": "Cash6m",
    }
    url = build_solution_url(resolved, "")
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["depth"], ["100"])


def test_enumerate_hero_decisions_action_indices():
    """enumerate_hero_decisions: per-street hero action indices, in play order"""
    context = {
        "hero_spots": [
            {"street": "preflop"}, {"street": "flop"},
            {"street": "flop"}, {"street": "turn"},
        ],
        "solutions": [{"action_solutions": []}] * 4,
    }
    assert_eq(enumerate_hero_decisions(context),
              [("preflop", 0), ("flop", 0), ("flop", 1), ("turn", 0)])


def test_enumerate_hero_decisions_skips_dataless_spots():
    """enumerate_hero_decisions: spots without a solution are skipped"""
    context = {
        "hero_spots": [{"street": "preflop"}, {"street": "flop"}],
        "solutions": [{"action_solutions": []}, None],
    }
    assert_eq(enumerate_hero_decisions(context), [("preflop", 0)])


def test_build_last_node_falls_back_to_earlier_node():
    """build_last_node_url: off-tree last node falls back to nearest earlier"""
    hand = {"streets": [
        {"board": "7d8h2h", "actions": []},
        {"card": "Ah", "actions": []},
    ]}
    context = {
        "hand": hand,
        "hero_spots": [{"street": "flop"}, {"street": "turn"}],
        "solutions": [{"action_solutions": []}, {"action_solutions": []}],
    }

    def stub(_hand, street, action_index):
        if (street, action_index) == ("turn", 0):
            raise ValueError("off-tree size")
        return {
            "preflop_actions": "F-F-R2.3-F-F-F-F-C", "flop_actions": "X-X",
            "turn_actions": "", "river_actions": "", "history_spot": 10,
            "depth": 40.0, "gametype": "MTTGeneral",
        }

    url = build_last_node_url(context, _resolver=stub)
    assert_true(url is not None, "should fall back to the flop node")
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["flop_actions"], ["X-X"])
    assert_eq(qs["board"], ["8h7d2h"])  # turn card excluded — fell back to flop


def test_build_last_node_returns_none_when_nothing_builds():
    """build_last_node_url: None when every decision node fails to build"""
    context = {
        "hand": {"streets": [{"board": "7d8h2h", "actions": []}]},
        "hero_spots": [{"street": "flop"}],
        "solutions": [{"action_solutions": []}],
    }

    def always_fail(_hand, _street, _idx):
        raise ValueError("nope")

    assert_true(build_last_node_url(context, _resolver=always_fail) is None)


def test_build_last_node_none_when_no_decisions():
    """build_last_node_url: None when context has no hero decisions"""
    assert_true(build_last_node_url({"hand": {}, "hero_spots": [], "solutions": []}) is None)


def _h3639_spot_context():
    """H3639 context with each hero_spot carrying analyze_hand's snapped codes."""
    return {
        "hand": {"streets": [{"board": "9c9s5c"}, {"card": "Ks"}, {"card": "2c"}]},
        "hero_spots": [
            {"street": "preflop", "params": {
                "preflop_actions": "F-F", "depth": 20.125, "gametype": "MTTGeneral"}},
            {"street": "flop", "params": {
                "preflop_actions": "F-F-R2-F-F-F-F-C", "board": "9c9s5c",
                "flop_actions": "X", "turn_actions": "", "river_actions": "",
                "depth": 20.125, "gametype": "MTTGeneral"}},
            {"street": "turn", "params": {
                "preflop_actions": "F-F-R2-F-F-F-F-C", "board": "9c9s5cKs",
                "flop_actions": "X-R1.4-C", "turn_actions": "X", "river_actions": "",
                "depth": 20.125, "gametype": "MTTGeneral"}},
            {"street": "river", "params": {
                "preflop_actions": "F-F-R2-F-F-F-F-C", "board": "9c9s5cKs2c",
                "flop_actions": "X-R1.4-C", "turn_actions": "X-X", "river_actions": "R3",
                "depth": 20.125, "gametype": "MTTGeneral"}},
        ],
        "solutions": [{"action_solutions": []}] * 4,
    }


def test_build_last_node_url_uses_resolved_spot_params_h3639():
    """build_last_node_url: sources snapped codes from spot params, not the API.

    Regression for H3639: with an expired GTOW token the resolver's
    next_actions calls failed and the deep-link fell back to raw 'B'/'X' tokens
    (flop_actions=X-B-C, river_actions=B) that GTOW can't parse → "something
    went wrong". analyze_hand already snapped every action to its GTOW code and
    stored the line on each hero_spot; reuse it so the link is exact and needs
    no live token. The resolver must NOT be called when params are present.
    """
    def boom(*a, **k):
        raise AssertionError("resolver must not run when spot params exist")

    url = build_last_node_url(_h3639_spot_context(), _resolver=boom)
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["preflop_actions"], ["F-F-R2-F-F-F-F-C"])
    assert_eq(qs["flop_actions"], ["X-R1.4-C"])   # not raw X-B-C
    assert_eq(qs["turn_actions"], ["X-X"])
    assert_eq(qs["river_actions"], ["R3"])        # not raw B
    assert_eq(qs["board"], ["9s9c5cKs2c"])        # canonical flop order
    assert_eq(qs["history_spot"], ["14"])         # hero's river decision node


def test_build_last_node_url_preserves_icm_mode_and_stack_distribution_h3868():
    """H3868: an ICM button must open the exact asymmetric ICM solution.

    ICM spot params carry depth as a string plus the solver's complete stack
    distribution.  The old URL builder rejected the string depth, fell back
    to the generic resolver, and emitted MTTGeneral 14bb without ``stacks``.
    """
    ctx = {
        "hand": {
            "gametype": "MTTGeneral", "effective_bb": 14,
            "players_at_table": 8, "hero_position": "HJ",
            "hero_hand": "ATo",
            "preflop_actions": "F-F-F-R2-F-AI14-F-F-C",
            "streets": [],
        },
        "hero_spots": [
            {"street": "preflop", "params": {
                "gametype": "MTTGeneral_ICM8m1000PTPCT25",
                "depth": "25.125",
                "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125",
                "preflop_actions": "F-F-F",
            }},
            {"street": "preflop", "params": {
                "gametype": "MTTGeneral_ICM8m1000PTPCT25",
                "depth": "25.125",
                "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125",
                "preflop_actions": "F-F-F-R2-F-R12-F-F",
            }},
        ],
        "solutions": [{"action_solutions": []}, {"action_solutions": []}],
    }

    def boom(*_args, **_kwargs):
        raise AssertionError("ICM spot params must build without generic fallback")

    url = build_last_node_url(ctx, _resolver=boom)
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["gametype"], ["MTTGeneral_ICM8m1000PTPCT25"])
    assert_eq(qs["depth"], ["25.125"])
    assert_eq(
        qs["stacks"],
        ["25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"],
    )
    assert_eq(qs["preflop_actions"], ["F-F-F-R2-F-R12-F-F"])

    from gtow_solution_url import build_solution_url
    try:
        build_solution_url({
            "gametype": "MTTGeneral_ICM8m1000PTPCT25",
            "depth": "25.125", "preflop_actions": "F-F-F",
        }, "")
    except ValueError:
        pass
    else:
        raise AssertionError("ICM URLs without stacks must be refused, not downgraded")


def test_build_last_hero_hand_url_reconstructs_icm_params_from_parsed_hand():
    """Persisted live hands must also rebuild the exact ICM review URL."""
    import gtow_action_resolver as resolver_module
    import icm_modes
    from gtow_solution_url import build_last_hero_hand_url

    stacks = "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"
    seen_stacks = []
    old_next = resolver_module.get_next_actions
    old_find = icm_modes.find_icm_params

    def fake_next(**kwargs):
        seen_stacks.append(kwargs.get("stacks"))
        prefix = kwargs.get("preflop_actions") or ""
        if prefix == "F-F-F":
            actions = [{"action": {"code": "R2", "betsize": 2}}]
        elif prefix == "F-F-F-R2-F":
            actions = [{"action": {
                "code": "R12", "betsize": 12, "allin": True}}]
        else:
            actions = []
        return {"next_actions": {"available_actions": actions}}

    resolver_module.get_next_actions = fake_next
    icm_modes.find_icm_params = lambda **_kwargs: {
        "gametype": "MTTGeneral_ICM8m1000PTPCT25",
        "depth": "25.125", "stacks": stacks,
    }
    hand = {
        "gametype": "MTTGeneral", "tournament_type": "icm",
        "phase": "PCT25", "average_stack_bb": 25,
        "players_at_table": 8, "effective_bb": 14,
        "player_stacks": [None, None, None, 28, None, 14, None, None],
        "hero_position": "HJ", "hero_hand": "ATo",
        "preflop_actions": "F-F-F-R2-F-AI14-F-F-C", "streets": [],
    }
    try:
        url = build_last_hero_hand_url(
            hand, [{"street": "preflop", "decision_idx": 1}])
    finally:
        resolver_module.get_next_actions = old_next
        icm_modes.find_icm_params = old_find

    qs = parse_qs(urlparse(url).query)
    assert_true(seen_stacks and all(value == stacks for value in seen_stacks))
    assert_eq(qs["gametype"], ["MTTGeneral_ICM8m1000PTPCT25"])
    assert_eq(qs["stacks"], [stacks])
    assert_eq(qs["preflop_actions"], ["F-F-F-R2-F-R12-F-F"])


def test_live_five_handed_icm_review_url_keeps_native_action_width(monkeypatch):
    import gtow_action_resolver
    from gtow_solution_url import build_last_hero_hand_url

    seen = []

    def fake_next(**kwargs):
        seen.append(kwargs["preflop_actions"])
        return {"next_actions": {"available_actions": [
            {"action": {"code": "R2", "betsize": 2}},
        ]}}

    monkeypatch.setattr(gtow_action_resolver, "get_next_actions", fake_next)
    hand = {
        "gametype": "MTTGeneral", "tournament_type": "icm", "phase": "FT",
        "players_at_table": 5, "players_remaining": 5,
        "average_stack_bb": 25, "effective_bb": 28,
        "player_stacks": [32, 6, None, 28, None],
        "hero_position": "SB", "hero_hand": "AQo",
        "preflop_actions": "R2-F-F-AI28-F", "streets": [],
        "_icm_params": {
            "gametype": "MTTGeneral_ICM5m1000PTFT", "depth": "40.125",
            "stacks": "40.125-10.125-25.125-30.125-20.125",
        },
    }

    url = build_last_hero_hand_url(
        hand, [{"street": "preflop", "decision_idx": 0}])
    qs = parse_qs(urlparse(url).query)

    assert_eq(seen, [""])
    assert_eq(qs["gametype"], ["MTTGeneral_ICM5m1000PTFT"])
    assert_eq(qs["preflop_actions"], ["R2-F-F"])
    assert_eq(qs["history_spot"], ["3"])


def test_build_node_url_for_street_uses_resolved_spot_params():
    """build_node_url_for_street: turn link uses the turn spot's snapped codes."""
    from gtow_solution_url import build_node_url_for_street

    def boom(*a, **k):
        raise AssertionError("resolver must not run when spot params exist")

    url = build_node_url_for_street(_h3639_spot_context(), "turn", _resolver=boom)
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["flop_actions"], ["X-R1.4-C"])
    assert_eq(qs["turn_actions"], ["X"])          # hero's turn decision node
    assert_true("river_actions" not in qs)
    assert_eq(qs["board"], ["9s9c5cKs"])          # flop + turn, canonical


def test_build_last_node_url_falls_back_to_resolver_without_params():
    """build_last_node_url: spots lacking params still resolve via the API path."""
    ctx = {
        "hand": {"streets": [{"board": "7d8h2h"}]},
        "hero_spots": [{"street": "flop"}],   # no params → resolver fallback
        "solutions": [{"action_solutions": []}],
    }

    def stub(_hand, _street, _idx):
        return {"preflop_actions": "R2.3-C", "flop_actions": "X-X",
                "turn_actions": "", "river_actions": "", "history_spot": 4,
                "depth": 40.0, "gametype": "MTTGeneral"}

    url = build_last_node_url(ctx, _resolver=stub)
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["flop_actions"], ["X-X"])
    assert_eq(qs["board"], ["8h7d2h"])


def _split_flow_session(fake_ctx, fake_hand):
    """Build a GeminiSessionManager wired for send_message split-flow tests.

    Bypasses __init__ (which needs a live genai client / API key) and stubs
    every I/O method send_message touches, so the test stays hermetic and
    only exercises the split-response gate.
    """
    import logging as _logging
    import gemini_session as _gs

    sess = _gs.GeminiSessionManager.__new__(_gs.GeminiSessionManager)
    sess._logger = _logging.getLogger("test_split_flow")
    sess.hand_contexts = {}
    sess.histories = {}
    sess.last_hand_ids = {}
    sess.pending_images = {}
    sess.db = None
    sess.model = "test-model"
    sess.parse_model = "test-parse"
    async def _fake_parse(chat_id, user_text, usage_acc=None):
        return fake_hand

    async def _fake_coach(*a, **k):
        return "COACHING REPLY"

    async def _noop(*a, **k):
        return None

    sess._parse_hand = _fake_parse
    sess.coach_parsed_hand = _fake_coach
    sess._save_usage = _noop
    sess._save_snapshot = _noop
    sess.extract_deviations = _noop
    sess._update_snapshot_coaching = _noop
    sess._setup_user_token = lambda *a, **k: None
    sess._clear_user_token = lambda *a, **k: None
    return sess


def _run_split_flow(fake_ctx, fake_hand, user_text):
    """Drive send_message with a recording send_gto_callback; return (sent, result)."""
    import asyncio
    import analyze_hand as _ah

    sess = _split_flow_session(fake_ctx, fake_hand)
    orig = _ah.analyze_hand_full
    _ah.analyze_hand_full = lambda hj: fake_ctx
    sent = []

    async def _cb(text):
        sent.append(text)

    async def _drive():
        return await sess.send_message(
            999, user_text, refresh_token="x", send_gto_callback=_cb)

    try:
        result = asyncio.run(_drive())
    finally:
        _ah.analyze_hand_full = orig
    return sent, result


@pytest.mark.chat_contract
def test_text_split_flow_fires_gto_card_for_concrete_hand():
    """send_message pushes the structured per-street GTO card via
    send_gto_callback before the coaching reply when there's a concrete hero
    hand — the perceived-speed split that mirrors the image pipeline."""
    fake_hand = {
        "hero_position": "HJ", "hero_hand": "Ah7h",
        "preflop_actions": "R2-C-C", "effective_bb": 25,
        "streets": [{"board": "TdJhQc",
                     "actions": [{"position": "HJ", "action": "X"}]}],
    }
    fake_ctx = {
        "text": "FULL GTO TEXT FOR COACH",
        "text_compact": "♠ HJ A7s | 25bb MTT\n─── Preflop ───\nGTO: RAISE 100%",
        "no_hero_hand": False, "hand": fake_hand,
    }
    sent, result = _run_split_flow(fake_ctx, fake_hand, "Eff 25bb hj Ah7h ...")
    assert_eq(len(sent), 1, "GTO summary card should fire exactly once")
    assert_in("─── Preflop ───", sent[0], "card carries text_compact content")
    assert_in("COACHING REPLY", result, "coaching reply still returned after card")


@pytest.mark.chat_contract
def test_text_split_flow_skips_gto_card_for_range_only_query():
    """send_message must NOT push the GTO card for a range-only query
    (no_hero_hand) — there's no per-hand verdict to show, so the split would
    only add a noisy extra message."""
    fake_hand = {
        "hero_position": "HJ", "hero_hand": "", "no_hero_hand": True,
        "preflop_actions": "R2", "effective_bb": 25,
        "streets": [{"board": "TdJhQc",
                     "actions": [{"position": "HJ", "action": "X"}]}],
    }
    fake_ctx = {
        "text": "RANGE TEXT", "text_compact": "RANGE CARD",
        "no_hero_hand": True, "hand": fake_hand,
    }
    sent, _ = _run_split_flow(fake_ctx, fake_hand, "HJ 開牌範圍是什麼")
    assert_eq(len(sent), 0, "no GTO card should fire for a range-only query")


def test_persisted_icm_fold_review_matches_before_hero_decision(monkeypatch):
    import icm_modes
    from gtow_action_resolver import resolve_actions_for_deviation

    class Resolved(Exception):
        pass

    def capture(**kwargs):
        assert kwargs['preflop_actions'] == 'F-F'
        raise Resolved

    monkeypatch.setattr(icm_modes, 'find_icm_params', capture)
    with pytest.raises(Resolved):
        resolve_actions_for_deviation({
            'tournament_type': 'icm', 'phase': 'BUBBLEEARLY',
            'players_at_table': 8, 'hero_position': 'LJ', 'hero_hand': '88',
            'effective_bb': 16, 'average_stack_bb': 30,
            'player_stacks': [None, None, 16, None, None, None, None, 80],
            'preflop_actions': 'F-F-F-F-F-F-F-F',
        }, 'preflop', 0)
