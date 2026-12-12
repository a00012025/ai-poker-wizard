"""Parse hand requests and preserve the requested solver decision."""

import asyncio
import json
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from src.hands import parsing as hand_parsing
from src.solver import queries as solver_queries


@pytest.mark.parametrize("text,new_hand", [
    ("hero turn bet 83% 的範圍有哪些", False),
    ("對手 check-raise 的範圍是什麼？", False),
    ("如果 flop 用 33% pot 下注會怎樣？", False),
    ("BB 在 turn 的策略", False),
    ("為什麼 solver 建議 check", False),
    ("這手牌的 EV 是多少", False),
    ("H2672 BB 在河牌的小額下注範圍是什麼？", False),
    ("H2489 hero 的翻牌範圍", False),
    ("那 icm final table 剩餘 7 人，stack size 分布從 utg 開始為 "
     "12,14,37,15,42,11,7 這時當 hj raise hero co call/raise/all in range 如何", False),
    ("對手 76 持有 raise 範圍", False),
    ("hero 77 raise", True),
    ("hero 76s raise", True),
    ("有效 30bb, hero CO open raise, BB call, flop Qs7h2d", True),
    ("50bb hero UTG TT raise, BTN 3bet all in", True),
    ("hero BTN AKs raise 2.5bb, SB 3bet 8bb, hero call", True),
    ("25bb CO open, hero BB AQo 該 3bet 還是 call", True),
])
def test_distinguish_new_hands_from_followups(text, new_hand):
    assert hand_parsing.text_looks_like_hand(text) is new_hand


def _parse(text, **fields):
    from src.poker_session import PokerSession

    raw = {"gametype": "MTTGeneral", "players_at_table": 8, "streets": [], **fields}
    response = SimpleNamespace(output_text=json.dumps({"hand": raw}))
    generate = AsyncMock(return_value=response)
    session = object.__new__(PokerSession)
    session.client = SimpleNamespace(generate_text=generate)
    session.parse_model = "test-model"
    session.parse_reasoning = "high"
    session.hand_contexts = {}
    session._logger = logging.getLogger(__name__)
    hand = asyncio.run(session._parse_hand(1, text))
    assert generate.await_args.kwargs["model"] == session.parse_model
    assert generate.await_args.kwargs["reasoning_effort"] == session.parse_reasoning
    return hand


@pytest.mark.integration
def test_h3876_parse_repairs_seat_shift():
    hand = _parse(
        "Eff 14bb +1 raise hero btn all in 77",
        effective_bb=14, hero_position="BTN", hero_hand="77",
        preflop_actions="F-R2-F-F-AI14-F-F-F",
        preflop_events=[{"actor": "UTG+1", "action": "R2"}, {"actor": "BTN", "action": "AI14"}],
    )
    assert (hand["hero_hand"], hand["hero_position"]) == ("77", "BTN")
    assert hand["preflop_actions"] == "F-R2-F-F-F-AI14-F-F"


@pytest.mark.integration
@pytest.mark.parametrize("actions", ["F-F-F-F-F-F-F-F", "-------", ""])
def test_h3874_infer_hero_shove_from_question(actions):
    hand = _parse("Eff 12bb utg kts 要 all in 嗎", hero_position="UTG", hero_hand="KTs",
                  effective_bb=12, preflop_events=[], preflop_actions=actions)
    assert hand["preflop_actions"] == "AI-F-F-F-F-F-F-F"


@pytest.mark.integration
def test_empty_action_line_after_open_is_not_an_unopened_shove():
    hand = _parse("Eff 12bb UTG open BTN KTs 要 all in 嗎", hero_position="BTN",
                  hero_hand="KTs", effective_bb=12, preflop_events=[], preflop_actions="")
    assert hand is None or hand["preflop_actions"].startswith("R2-")


@pytest.mark.parametrize("actions", ["F-F-F-F-F-F--", ""])
def test_h4061_unopened_range_fills_empty_seats_without_inventing_cards(actions):
    hand = {"hero_position": "SB", "no_hero_hand": True, "effective_bb": 14,
            "preflop_events": [], "preflop_actions": actions}
    hand_parsing.normalize_text_action_tokens(hand, "有效14bb sb 入池範圍策略")
    assert (hand["hero_hand"], hand["preflop_actions"]) == ("", "F-F-F-F-F-F-F-F")


@pytest.mark.integration
@pytest.mark.parametrize("seats,range_only", [(6, False), (8, True)])
def test_h3882_cbet_query_repairs_guessed_seats_and_orphan_calls(seats, range_only):
    events = [("LJ", "R2"), ("CO", "C"), ("BTN", "C"), ("BB", "R11"),
              ("LJ", "F"), ("CO", "F"), ("BTN", "C")]
    actions = [{"position": "BB", "action": "C"}] if range_only else ""
    fields = {"no_hero_hand": True} if range_only else {
        "hero_hand": "AA", "preflop_actions": "R2-F-C-C-F-R11-F-F-C",
    }
    hand = _parse(
        "Eff 60bb lj raise 2bb co call btn call hero bb raise 11bb "
        "lj fold co fold btn call\nKs9s2c hero c bet strategy?",
        players_at_table=seats, effective_bb=60, hero_position="BB",
        preflop_events=[{"actor": actor, "action": action} for actor, action in events],
        streets=[{"board": "Ks9s2c", "actions": actions}], **fields,
    )
    assert hand["players_at_table"] == 8
    assert hand["preflop_actions"] == "F-F-R2-F-C-C-F-R11-F-F-C"
    assert hand["hero_hand"] == ("" if range_only else "AA")
    assert hand["streets"][0]["actions"] == []


@pytest.mark.integration
def test_cbet_strategy_preserves_a_call_facing_a_bet():
    hand = _parse(
        "Eff 25bb BTN AA open BB call\nKs9s2c BB bet 2 hero call\n討論 c bet strategy?",
        effective_bb=25, hero_position="BTN", hero_hand="AA",
        preflop_actions="F-F-F-F-F-R2-F-C",
        streets=[{"board": "Ks9s2c", "actions": "R2-C"}],
    )
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [
        ("BB", "R2"), ("BTN", "C"),
    ]


def test_explicit_six_max_preserves_physical_seats():
    hand = {
        "gametype": "MTTGeneral", "players_at_table": 6, "hero_position": "LJ",
        "hero_hand": "AsKs", "preflop_actions": "R2-F-F-F-F-F", "streets": [],
    }
    hand_parsing.normalize_text_action_tokens(hand, "6-max MTT hero LJ open AsKs")
    assert hand["players_at_table"] == 6


def test_free_form_strategy_candidates_are_not_replayed_as_taken_actions():
    hand = {
        "players_at_table": 8, "hero_position": "BTN", "hero_hand": "77",
        "preflop_events": [{"actor": "UTG+1", "action": "R2"}],
        # Decision-node prefix produced by the semantic parser. Hero has not
        # taken either candidate from "call 還是 all-in".
        "preflop_actions": "F-R2-F-F-F",
        "streets": [],
    }
    hand_parsing.normalize_text_action_tokens(
        hand, "14bb BTN 77 面對 +1 open，應該 call 還是 all in？")

    assert hand["preflop_actions"] == "F-R2-F-F-F"


@pytest.mark.integration
@pytest.mark.gtow
def test_query_gto_h2643_redundant_overrides():
    """H2643. Seven physical seats map onto the eight-seat solver tree."""
    from src.solver.analyze_hand import analyze_hand_full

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
    assert len(ctx["preflop_actions"].split("-")) == 8, (
        "analyze_hand should pad 7-max preflop to 8 for MTTGeneral"
    )

    args = {
        "street": "river",
        "position": "LJ",
        "board_override": "3d3sJd7cKs",
        "flop_actions_override": "X-R1.1-C",
        "turn_actions_override": "X-R4.25-C",
        "river_actions_override": "X",
        "preflop_actions_override": "F-R2-F-F-F-F-C",  # 7 positions
    }

    result = solver_queries.query_gto(ctx, args)

    assert "沒有 solver 數據" not in result, "H2643 fix: redundant overrides should hit cache, not return empty"
    # Should show the cached river range by action
    assert "All-in" in result, "Should show the All-in action in the result"
    assert "Check" in result, "Should show the Check action in the result"


@pytest.mark.integration
@pytest.mark.parametrize("override,cached", [
    ({}, True),
    ({"preflop_actions_override": "F-R2-F-F-F-F-C", "board_override": "3d3sJd7cKs",
      "flop_actions_override": "X-R1.1-C", "turn_actions_override": "X-R4.25-C",
      "river_actions_override": "X"}, True),  # H2643, 7-max
    ({"preflop_actions_override": "F-F-R2-F-F-F-F-C", "board_override": "3d3sJd7cKs"}, True),
    ({"board_override": "AhKhQh"}, False),
    ({"flop_actions_override": "X-X"}, False),
    ({"effective_bb": 30}, False),
    ({"river_actions_override": ""}, False),  # rewind to street start
])
def test_followup_uses_only_the_requested_decision(monkeypatch, override, cached):
    from src.gtow import api as gto_api

    params = {
        "gametype": "MTTGeneral", "depth": 17.125,
        "preflop_actions": "F-F-R2-F-F-F-F-C", "board": "3d3sJd7cKs",
        "flop_actions": "X-R1.1-C", "turn_actions": "X-R4.25-C", "river_actions": "X",
    }
    context = {
        **params, "street_states": {"river": params},
        "hero_spots": [{"street": "river"}, {"street": "river", "params": params}],
        "solutions": [{"node": "earlier"}, {"node": "played"}],
    }
    monkeypatch.setattr("src.solver.gto_formatter.format_action_summary", lambda solution: solution["node"])
    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **params: {"node": "fresh"})
    monkeypatch.setattr(gto_api, "get_next_actions", lambda **params: pytest.fail("cache miss"))
    answer = solver_queries.query_gto(context, {"street": "river", "decision_index": 2, **override})
    assert answer == ("played" if cached else "fresh")


@pytest.mark.parametrize("tool", ["query_gto", "query_next_actions"])
def test_preflop_rewind_uses_first_seat_instead_of_played_line(monkeypatch, tool):
    requests = []
    monkeypatch.setattr("src.gtow.api.get_spot_solution", lambda **p: requests.append(p))
    monkeypatch.setattr("src.gtow.api.get_next_actions", lambda **p: requests.append(p) or {})
    context = {"gametype": "MTTGeneral", "depth": 30.125, "preflop_actions": "F-F-R2-F-C"}
    args = {"street": "preflop", "position": "UTG", "preflop_actions_override": ""}
    getattr(solver_queries, tool)(context, args)
    assert requests[-1]["preflop_actions"] == ""


@pytest.mark.integration
@pytest.mark.chat_contract
def test_free_text_shove_keeps_distinct_stacks_without_inventing_icm():
    hand = _parse(
        "+1 all in 13bb lj has 50bb call hero co has 65bb all in ako",
        effective_bb=13, hero_position="CO", hero_hand="AKo",
        tournament_type="icm",
        preflop_events=[{"actor": "UTG+1", "action": "AI13"},
                        {"actor": "LJ", "action": "C"},
                        {"actor": "CO", "action": "AI65"}],
    )
    assert hand.get("tournament_type") != "icm"
    assert hand["player_stacks"] == [None, 13, 50, None, 65, None, None, None]
    assert hand["preflop_actions"] == "F-AI13-C-F-AI65-F-F-F"


@pytest.mark.integration
def test_text_snapshot_releases_provider_on_parse_failure(monkeypatch):
    import openai
    from scripts.snapshot_test import run_layer1_text

    clients = []

    def connect(**kwargs):
        create = AsyncMock(side_effect=RuntimeError("unavailable"))
        client = SimpleNamespace(responses=SimpleNamespace(create=create), close=AsyncMock())
        clients.append(client)
        return client

    monkeypatch.setenv("OPENAI_API_KEY", "offline")
    monkeypatch.setattr(openai, "AsyncOpenAI", connect)
    ok, error = run_layer1_text({"user_input": "UTG opens 2bb", "parsed_json": "{}"})
    assert not ok and "unavailable" in error
    assert clients and all(c.close.await_count == 1 for c in clients)


def test_hand_evaluation_prefers_explicit_board_then_latest_known_cards():
    from src.coach.data_tools import evaluate_hand
    from src.hands.eval import evaluate

    flop, turn = "2h3s4d", "2h3s4d5c"
    context = {"street_states": {"flop": {"board": flop}, "turn": {"board": turn}, "river": {}}}
    assert evaluate("AcKd", turn)["full_label"] in evaluate_hand(context, {"hand": "AcKd"})
    assert evaluate("AcKd", flop)["full_label"] in evaluate_hand(context, {"hand": "AcKd", "board": flop})
