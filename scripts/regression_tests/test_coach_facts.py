"""Solver-grounded coaching, chart delivery and follow-up selection."""

import asyncio
import json
import logging
from unittest.mock import AsyncMock, Mock

import pytest

import coach_facts as cf
import gto_formatter as gf
from regression_tests.coach_fixtures import _action, _player, _preflop_node
from regression_tests.harness import SCRIPTS_DIR
from src import solver_queries

FIXTURES = SCRIPTS_DIR / "test_fixtures" / "coach_facts"


@pytest.fixture
def hctx():
    return json.loads((FIXTURES / "ctx.json").read_text())


@pytest.fixture
def hero():
    return json.loads((FIXTURES / "hero_node.json").read_text())


@pytest.fixture
def villain():
    return json.loads((FIXTURES / "villain_response_node.json").read_text())


def test_coach_facts_class_groups():
    groups = cf._class_to_combo_indices()
    assert len(groups) == 169, "169 classes"
    assert sum(len(v) for v in groups.values()) == 1326, "all combos grouped"
    assert len(groups["AA"]) == 6, "AA has 6 combos"
    assert len(groups["AKs"]) == 4, "AKs has 4 combos"
    assert len(groups["AKo"]) == 12, "AKo has 12 combos"


@pytest.mark.integration
def test_h3874_full_range_query_keeps_hand_detail_and_queues_chart(hctx, coach_session):
    manager = coach_session
    manager.hand_contexts[3874] = hctx
    result = solver_queries.query_gto(hctx, {
        "street": "flop",
        "position": "CO",
        "hand": "KdJh",
        "include_range": True,
    }, queue_chart=lambda sol, pos: manager._queue_query_range_chart(3874, sol, pos))

    assert "策略分佈" in result, "full action ranges must remain in tool output"
    assert "K🔷J♥️" in result, "exact combo detail must remain alongside the range"
    (image, _), = manager.pending_images[3874]
    assert image.startswith(b"\x89PNG\r\n\x1a\n")


@pytest.mark.parametrize("text, hands", [
    ("對手 AJo 會棄牌，但 66 和 AhKh 跟注，頂對價值。", {"AJo", "66", "AhKh"}),
    ("BB 在 BTN 的 EV 很高", set()),
    ("棄牌 88% | 跟注 22%，下注2.75 底池", set()),
    ("但為什麼 jj call 66，hero fold ato a9o", {"JJ", "66", "ATo", "A9o"}),
    ("check at the turn", set()),
    ("equity 80、percentile 94、percentile 是 94、94 percentile", set()),
    ("94 應該 fold", {"94"}),
])
def test_hand_tokens_exclude_poker_jargon_and_measurements(text, hands):
    assert cf.extract_combo_tokens(text) == hands


def test_expand_range_tokens():
    """coach_facts: compressed range notation expands to member classes so the
    initial-verdict whitelist covers interior members (Q3s in Q2s-Q4s)."""
    assert cf._expand_range_tokens("防守 Q2s-Q4s 這段") == {"Q2s", "Q3s", "Q4s"}
    assert cf._expand_range_tokens("口袋對 22-55") == {"22", "33", "44", "55"}
    plus = cf._expand_range_tokens("3bet TT+")
    assert plus == {"TT", "JJ", "QQ", "KK", "AA"}
    a_suited = cf._expand_range_tokens("A2s+ 全下")
    assert "A2s" in a_suited and "AKs" in a_suited and len(a_suited) == 12
    assert "AAs" not in a_suited
    k_off = cf._expand_range_tokens("K9o+")
    assert k_off == {"K9o", "KTo", "KJo", "KQo"}
    assert cf._expand_range_tokens("下注 2-3 bb 都可以") == set()


@pytest.mark.integration
def test_initial_coaching_without_digest_keeps_heuristic_examples(coach_session):
    coach_session._openai_coach_client = object()
    coach_session.coach_narrator_model = "test-model"
    coach_session.histories = {}
    draft = "Flop 上 JJ 很難讓比你好的牌（Kx、TT）棄牌，所以 check back 較好。"
    coach_session._call_openai_narrator = AsyncMock(return_value=draft)
    assert asyncio.run(coach_session._verified_initial_coaching(
        1, "prompt", {"text_compact": "♠ BTN JJ | 40bb MTT"}, "H3689",
    )) == draft


def test_coach_facts_canonical_forms():
    assert "KJs" in cf.canonical_forms("KsJs")
    assert "KsJs" in cf.canonical_forms("KsJs")
    assert "KT" in cf.canonical_forms("TK")  # rank order normalized


def test_category_frequencies_are_normalized(hero):
    table = cf._category_action_table(hero)
    assert table
    for _, weight, actions in table:
        assert 0 < weight <= 1
        assert sum(actions.values()) == pytest.approx(1, abs=0.05)


@pytest.mark.parametrize("question, expected", [
    ("為什麼這手牌要下注？", "K🔷J♥️"),
    ("為什麼 55 也要下注？", "55"),
])
def test_why_action_uses_named_hand_or_exact_hero_combo(hctx, question, expected):
    facts = cf.fetch_why_action(cf.Ctx(question, hctx))
    assert facts.node_street == "flop"
    assert expected in facts.render()
    assert "%" in facts.render()
    if expected != "55":
        assert "KJo" in facts.render()


def test_coach_facts_prefer_first_street():
    ctx = cf.Ctx(question="x", hand_context={
        "hero_spots": [{"street": "flop"}, {"street": "turn"}],
        "solutions": [{"game": {"board": "FLOP"}}, {"game": {"board": "TURN"}}]})
    assert cf._hero_spot_and_sol(ctx, None, prefer="first")[1]["game"]["board"] == "FLOP"
    assert cf._hero_spot_and_sol(ctx, None, prefer="last")[1]["game"]["board"] == "TURN"


@pytest.mark.integration
def test_h3914_preflop_why_uses_limp_labels_without_fake_equity():
    """H3914: unopened preflop C is Limp and zero equity is not real evidence."""

    def pair(ev, frequencies):
        return {
            "total_combos_available": 6,
            "total_combos": 6,
            "total_frequency": 1.0,
            "hand_ev": ev,
            "hand_eq": 0.0,
            "actions_total_frequencies": frequencies,
            "actions_total_combos": {code: 6 * freq for code, freq in frequencies.items()},
        }

    counters = {
        "AA": pair(5.85, {"C": 1.0}),
        "KK": pair(4.49, {"C": 0.555, "RAI": 0.445}),
    }
    solution = {
        "game": {
            "active_position": "HJ", "board": "",
            "current_street": {"type": "preflop"},
        },
        "players_info": [{
            "player": {"position": "HJ"},
            "range": [1.0] * 169,
            "simple_hand_counters": counters,
        }],
        "action_solutions": [
            {"action": {"code": code}, "strategy": [0.0] * 169}
            for code in ("F", "C", "RAI")
        ],
    }
    context = {
        "hero_position": "HJ",
        "hero_hand": "AA",
        "hand": {"hero_hand": "AA", "no_hero_hand": True},
        "hero_spots": [{
            "street": "preflop", "taken_code": "RAI",
            "params": {"preflop_actions": "F-F-F"},
        }],
        "solutions": [solution],
    }

    facts = cf.fetch_why_action(cf.Ctx(
        question="為什麼 HJ 10bb 的 AA 是 100% Limp，而 KK 只以 44% all-in？",
        hand_context=context,
    ))

    rendered = facts.render()
    assert "HJ 在 Preflop" in rendered
    assert "AA：" in rendered
    assert "Limp 100%" in rendered
    assert "KK：" in rendered
    assert "Limp 56% | 全下 44%" in rendered
    assert "保護 limp range" in rendered
    assert "高牌 A 改善" in rendered
    assert "equity 0%" not in rendered

    detail = gf.format_hand_detail(solution, "AA", "HJ")
    assert "EV: 5.85bb" in detail
    assert "Equity: 0.0%" not in detail

    from coach_evidence import (
        EvidenceBundle,
        audit_evidence_answer,
        render_safe_fallback,
        suppress_exhaustive_hand_lists,
    )

    bundle = EvidenceBundle()
    bundle.add_text("query_coach_facts", {"intent": "why_action"}, rendered)
    bundle.add_text(
        "query_gto", {"hand": "AA"},
        "【HJ 在 Preflop】底池 2.5bb\nFold 72%\nLimp 4%\nEV 5.85bb",
    )
    fallback = render_safe_fallback(bundle)
    assert "保護 limp range" in fallback
    assert "高牌 A 改善" in fallback
    assert "Fold 72%" not in fallback

    concise = (
        "AA 純 Limp。\n"
        "KK 以 Limp 56% 與 all-in 44% 混合。\n"
        "AA 保護 limp range，KK 還要處理高牌 A 改善。"
    )
    assert suppress_exhaustive_hand_lists(concise) == concise
    audit = audit_evidence_answer(
        concise, bundle, bundle.fact_ids, require_refs=True,
    )
    assert audit.ok, str(audit.violations)

    ev_bundle = EvidenceBundle()
    ev_bundle.add_text(
        "query_gto", {"hand": "AA"},
        "【HJ AA】\nEV: 5.85bb\nLimp: 100% EV 5.85bb",
    )
    ev_bundle.add_text(
        "query_gto", {"hand": "KK"},
        "【HJ KK】\nEV: 4.49bb\nLimp: 56% EV 4.49bb\nAll-in: 44% EV 4.49bb",
    )
    bad_ev = audit_evidence_answer(
        "AA 與 KK 兩手的策略 EV 都相同。",
        ev_bundle,
        ev_bundle.fact_ids,
        require_refs=True,
    )
    assert "cross-hand EV equality" in bad_ev.violations


def test_coach_facts_hero_specific_combo():
    """coach_facts: hero's SPECIFIC combo (AdKd) beats the normalized class (AKs).

    On suit-specific boards the class average is wrong; we must evaluate the combo.
    """
    hc = {"hero_hand": "AKs", "hand": {"hero_hand": "AdKd"}}
    assert cf._hero_hand(hc) == "AdKd", "prefer specific combo from raw hand"
    hc2 = {"hero_hand": "AKs", "hand": {"hero_hand": "AKs"}}
    assert cf._hero_hand(hc2) == "AKs", "fall back to class when no combo"
    hc3 = {"hero_hand": "QQ"}
    assert cf._hero_hand(hc3) == "QQ", "no raw hand -> ctx value"


@pytest.mark.parametrize("reachable", [False, True])
def test_exact_combo_never_borrows_class_strategy_or_zero_equity(reachable):
    idx = gf.combo_index_for_hand("Ks3s")
    player = _player("BB", 0.45, combos=[(idx, 0.55, 0.45)])
    player["simple_hand_counters"] = {
        "K3s": {"actions_total_frequencies": {"C": 0.93, "R4.3": 0.07}, "hand_eq": 0.45}
    }
    if not reachable:
        player["range"][idx] = player["hand_eqs"][idx] = 0
        player["eq_percentile"][idx] = -1
    sol = {
        "game": {"active_position": "BB", "board": "Qd8d3cTh2d"},
        "players_info": [player],
        "action_solutions": [
            _action(idx, "C", None, 0.93, 0.79 if reachable else 0, 0),
            _action(idx, "R4.3", 0.6, 0.07, 0.21 if reachable else 0, 0),
        ],
    }
    assert cf._hero_combo_facts(sol, "BB", "K3s")["actions"]["C"] == 0.93
    exact = cf._hero_combo_facts(sol, "BB", "Ks3s")
    if reachable:
        assert exact["actions"] == pytest.approx({"C": 0.79, "R4.3": 0.21})
    else:
        assert exact["low_weight"] and not exact.get("actions")
        assert cf._hero_eq_vs_range(sol, "BB", "Ks3s") is None


def test_coach_facts_fetch_hand_strength(hctx):
    facts = cf.fetch_hand_strength(cf.Ctx(question="我這手牌算強嗎？", hand_context=hctx))
    assert "equity" in facts.render() and "percentile" in facts.render()


def test_coach_facts_fetch_fold_equity(hctx, villain):
    facts = cf._fetch_fold_equity_from(villain, hctx)
    assert any("棄牌" in ln for ln in facts.lines), "shows fold split"
    actor = cf._acting_position(villain)
    assert facts.chart == (villain, actor)
    _assert_examples_from_range(facts, villain, actor, hctx)
    assert any("加注至" in ln for ln in facts.lines), (
        "an opponent responding aggressively to Hero's bet is raising, not betting"
    )


def test_coach_facts_fetch_villain_range(hctx, hero):
    facts = cf._fetch_villain_range_from(hero, hctx)
    # Only actors have action frequencies. A non-actor chart would be blank.
    assert facts.chart is None
    actor = next(pos for pos in cf._players(hero) if pos != hctx["hero_position"])
    _assert_examples_from_range(facts, hero, actor, hctx)


def _assert_examples_from_range(facts, solution, position, hctx):
    counters = cf._players(solution)[position]["simple_hand_counters"]
    examples = cf.extract_combo_tokens("\n".join(facts.lines)) - cf.canonical_forms(cf._hero_hand(hctx))
    assert examples
    assert all(counters[name]["total_frequency"] > 0.01 for name in examples)


def test_villain_range_ignores_wrong_decision_index_and_selects_facing_node():
    """A planner cannot relabel Hero's earlier node as villain's bet range."""

    first = {"game": {"active_position": "SB"}}
    facing = {"game": {"active_position": "SB"}}
    context = {
        "hero_position": "SB",
        "hero_spots": [
            {"street": "river", "street_actions_before_hero": []},
            {"street": "river", "street_actions_before_hero": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R", "size": 4},
            ]},
        ],
        "solutions": [first, facing],
    }
    spot, solution = cf._hero_spot_facing_villain_aggression(
        cf.Ctx(
            question="對手 river 的下注範圍是什麼？",
            hand_context=context,
            decision_index=1,
        ),
        "river",
    )
    assert solution is facing
    assert spot["street_actions_before_hero"][-1]["position"] == "BB"
    assert cf._villain_aggression_label(spot) == "下注至 4bb"

    raised = {"street_actions_before_hero": [
        {"position": "SB", "action": "R", "size": 2},
        {"position": "BB", "action": "R", "size": 6.1},
    ]}
    assert cf._villain_aggression_label(raised) == "加注至 6.1bb"
    assert cf._villain_aggression_label(raised, "SB 加注到 3.75bb 的範圍？") == "加注至實戰 3.75bb（solver 近似節點 6.1bb）"


@pytest.mark.parametrize("evidence,board,prose,violations", [
    ("AJo KsJh", "Ks9s2h", "對手 A高如 AJo 會棄牌，你的 KsJh 領先。", set()),
    ("KsJh", "Ks9s2h", "KsJh 在 Ks9s2h 上是頂對。", set()),
    ("AJo KsJh", "Ks9s2h", "對手 AQo 和 KTs 會棄牌。", {"AQo", "KTs"}),
    ("AJo KdTc", "9h8s2s", "BB 範圍裡有大量 AJo、AQo、ATo 會棄牌。", {"AQo", "ATo"}),
    ("Q9s", "Kc7h2d", "對手 KJs、KTs、QJs、JTs 有 6 outs。", {"KJs", "KTs", "QJs", "JTs"}),
])
def test_coach_flags_only_ungrounded_combos(evidence, board, prose, violations):
    facts = cf.initial_verdict_facts([evidence], {})
    verdict = cf.verify_claims(prose, facts, board)
    assert verdict.ok == (not violations)
    assert set(verdict.violations) == violations


# ── H3639: villain calling-range facing hero's (hypothetical) bet ──────────

def test_coach_facts_hero_bet_size_from_question():
    assert cf._hero_bet_pot_ratio_from_question("面對我的半池下注他會跟嗎") == 0.5
    assert cf._hero_bet_pot_ratio_from_question("如果我下 75% 底池") == 0.75
    assert cf._hero_bet_pot_ratio_from_question("我下三分之一") == 1 / 3
    assert cf._hero_bet_pot_ratio_from_question("超池下注") > 1.0, "overbet > pot"
    assert cf._hero_bet_pot_ratio_from_question("他的範圍是什麼") is None, "no size named → None"


def test_coach_facts_closest_bet_code():
    sol = {"action_solutions": [
        {"action": {"code": "X"}},
        {"action": {"code": "R2.1", "betsize_by_pot": 0.25}},
        {"action": {"code": "R4.15", "betsize_by_pot": 0.5}},
        {"action": {"code": "R8.3", "betsize_by_pot": 1.0}},
    ]}
    assert cf._closest_bet_code(sol, 0.5) == "R4.15"
    assert cf._closest_bet_code(sol, 0.25) == "R2.1"
    # 0.6 target snaps to the 0.5 node (within tol); a far target is off-tree.
    assert cf._closest_bet_code(sol, 0.6) == "R4.15"
    assert cf._closest_bet_code(sol, 3.0) is None, "no bet within tolerance"


def test_coach_facts_villain_calling_range_hypothetical_node(monkeypatch):
    hctx = {
        "hero_position": "LJ",
        "hero_hand": "Ac8c",
        "hand": {"hero_hand": "Ac8c"},
        "hero_spots": [{
            "street": "turn",
            "taken_code": "X",                       # hero CHECKED the turn
            "params": {
                "gametype": "MTTGeneral", "depth": 20.125,
                "preflop_actions": "F-F-R2-F-F-F-F-C", "board": "9c9s5cKs",
                "flop_actions": "X-R1.4-C", "turn_actions": "X", "river_actions": "",
            },
        }],
        "solutions": [{
            "game": {"active_position": "LJ", "board": "9s9c5cKs",
                     "current_street": {"type": "turn"}},
            "action_solutions": [
                {"action": {"code": "X"}, "total_frequency": 0.15},
                {"action": {"code": "R2.1", "betsize_by_pot": 0.25}, "total_frequency": 0.37},
                {"action": {"code": "R4.15", "betsize_by_pot": 0.5}, "total_frequency": 0.47},
            ],
            "players_info": [
                {"player": {"position": "LJ"}, "range": [0.5] * 1326},
                {"player": {"position": "BB"}, "range": [0.5] * 1326},
            ],
        }],
    }
    response = {
        "game": {"active_position": "BB", "board": "9s9c5cKs"},
        "players_info": [_player("BB", 0.5, hands={"top_pair": 0.3, "ace_high": 0.2})],
        "action_solutions": [
            _action([], code, None, total, 0, 0)
            for code, total in [("F", 0.35), ("C", 0.55), ("R8", 0.10)]
        ],
    }
    top_pair, ace_high = response["players_info"][0]["hand_categories"]
    top_pair["actions_total_frequencies"] = {"C": 0.9, "F": 0.1}
    ace_high["actions_total_frequencies"] = {"F": 0.8, "C": 0.2}
    fetch = Mock(return_value=response)
    monkeypatch.setattr(cf, "get_spot_solution", fetch)
    facts = cf.fetch_fold_equity(cf.Ctx("BB 在 Turn check 後，面對我的半池下注，他的跟注範圍是什麼？", hctx))
    assert fetch.call_args.kwargs["turn_actions"] == "X-R4.15"
    assert facts.chart[1] == "BB"
    assert "棄牌 80%" in facts.render() and "跟注 90%" in facts.render()


def test_unknown_intent_falls_back_without_facts():
    assert cf.fetch_followup_facts(cf.Ctx("天氣如何", {}), "other") is None


def test_coach_facts_sizing(hctx, hero):
    facts = cf._fetch_sizing_from(hero, hctx)
    assert facts.chart == (hero, hctx["hero_position"])
    assert any("%" in ln for ln in facts.lines), "sizes have freqs"


def test_coach_facts_range_shift(hctx):
    out = cf.fetch_range_shift(cf.Ctx(question="轉牌之後牌力怎麼變", hand_context=hctx))
    assert out is None


def test_coach_facts_hypothetical(hero):
    facts = cf._fetch_hypothetical_size_from(hero, target_pot_ratio=0.5)
    assert facts and not facts.note
    far = cf._fetch_hypothetical_size_from(hero, target_pot_ratio=9.9)
    assert far is None or far.note, "off-tree flagged"


def test_future_turn_discovers_size_then_exact_strategy(monkeypatch):
    hero_hand = "7d7c"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    flop_solution = {
        "game": {"active_position": "BTN", "board": "Qd9h3s"},
        "action_solutions": [{"action": {"code": code}} for code in ("F", "C")],
    }
    turn_solution = {
        "game": {"active_position": "BTN", "board": "Qd9h3s8h"},
        "players_info": [_player("BTN", 0.4, combos=[(hero_idx, 0.2, 0.25)])],
        "action_solutions": [
            _action(hero_idx, "F", None, 1, 1, 0),
            _action(hero_idx, "C", None, 0, 0, -1),
        ],
    }
    context = {
        "hero_position": "BTN",
        "hero_hand": hero_hand,
        "hand": {"hero_hand": hero_hand},
        "hero_spots": [{
            "street": "flop",
            "taken_code": "F",
            "params": {
                "gametype": "MTTGeneral", "depth": 50.125, "stacks": "",
                "preflop_actions": "F-F-F-F-F-R2.3-F-R9.8-C",
                "board": "Qd9h3s", "flop_actions": "R10.55",
                "turn_actions": "", "river_actions": "",
            },
        }],
        "solutions": [flop_solution],
    }
    captured = {}

    def fake_next(**params):
        captured["next"] = params
        return {"next_actions": {"available_actions": [
            {"action": {"code": "X"}},
            {"action": {"code": "R4.2", "betsize_by_pot": 0.10}},
            {"action": {"code": "R10.55", "betsize_by_pot": 0.25}},
            {"action": {"code": "RAI", "betsize_by_pot": 0.70,
                        "allin": True}},
        ]}}

    def fake_solution(**params):
        captured["solution"] = params
        return turn_solution
    monkeypatch.setattr(cf, "get_next_actions", fake_next)
    monkeypatch.setattr(cf, "get_spot_solution", fake_solution)
    facts = cf.fetch_hypothetical(cf.Ctx(
        question="如果我跟注了 flop，轉牌來一張 8♥️，BB 繼續下注半池，"
                 "7♦7♣ 該如何應對？",
        hand_context=context,
    ))
    assert captured["next"]["board"] == "Qd9h3s8h"
    assert captured["next"]["flop_actions"] == "R10.55-C"
    assert captured["solution"]["turn_actions"] == "RAI"
    rendered = facts.render()
    assert "50% pot 不在 solver 樹中" in rendered
    assert "70% pot all-in" in rendered
    assert "7🔷7☘️" in rendered
    assert "棄牌 100%" in rendered


def test_coach_facts_node_url():
    p = cf._parse_gtow_url(
        "https://app.gtowizard.com/solutions?gametype=MTTGeneral&depth=40.125"
        "&board=Ks9s2h&preflop_actions=F-F-R2-F-C-F&flop_actions=X-R1.4")
    assert p["board"] == "Ks9s2h"
    assert p["flop_actions"] == "X-R1.4"


@pytest.fixture
def coach_session():
    from poker_session import PokerSession

    manager = PokerSession.__new__(PokerSession)
    manager.hand_contexts = {1: {"hero_position": "CO", "hero_hand": "KsJh",
                                 "solutions": [{"x": 1}], "hero_spots": []}}
    manager.pending_images = {}
    manager._logger = logging.getLogger("coach-facts-test")
    return manager


@pytest.mark.integration
@pytest.mark.parametrize("intent,question,street", [
    ("why_action", "我 turn 下注範圍應該長怎樣", "turn"),
    ("hand_strength", "我這手牌算強嗎", None),
])
def test_session_routes_grounded_facts(coach_session, monkeypatch, intent, question, street):

    facts = cf.Facts(title="t", lines=["ANSWER"], node_street=street)
    fetch = Mock(return_value=facts)
    monkeypatch.setattr(cf, "fetch_followup_facts", fetch)
    assert coach_session._execute_query_coach_facts(1, question, {"intent": intent}) == facts.render()
    ctx, requested_intent = fetch.call_args.args
    assert (ctx.question, requested_intent) == (question, intent)
    assert coach_session.hand_contexts[1].get("_followup_node_street") == street
    assert not coach_session.pending_images.get(1)


@pytest.mark.integration
def test_session_coach_facts_no_ctx(coach_session):
    out = coach_session._execute_query_coach_facts(999, "為什麼下注", {"intent": "why_action"})
    assert "沒有已分析手牌" in out


@pytest.mark.parametrize("preflop,loss,pot,negligible", [
    (True, 0.05, None, True), (True, 0.02, None, True), (True, 0.20, None, False),
    (False, 0.30, 80, True), (False, 0.30, 4, False), (False, 0.30, None, False),
])
def test_ev_impact_uses_postflop_pot_when_available(preflop, loss, pot, negligible):
    result = gf.classify_ev_impact(loss, is_preflop=preflop, pot_bb=pot)
    assert result["negligible"] is negligible
    if pot:
        assert result["pot_frac"] == pytest.approx(loss / pot)


def test_in_mix_preflop_jam_has_zero_actionable_regret():
    sol = _preflop_node("SB", "55", 3.5, [
        ("C", 0, 0.97, 10, 0.97), ("RAI", 0, 0.03, 9.98, 0.03),
    ])
    detail = gf.ev_loss_detail(sol, taken_code="RAI", hero_hand="55", hero_pos="SB", is_preflop=True)
    assert detail["ev_loss"] == 0 and detail["best_code"] == "RAI"
    assert detail["taken_in_mix"] and detail["negligible"]
    assert detail["pot_frac"] is None


def test_format_ev_magnitude_splits_preflop_and_postflop():
    """Magnitude string is bare bb preflop, bb + %pot postflop."""
    pf = gf.format_ev_magnitude({"ev_loss": 0.02, "pot_frac": None})
    assert pf == "0.02bb", "preflop magnitude is bare bb"

    post = gf.format_ev_magnitude({"ev_loss": 0.30, "pot_frac": 0.004})
    assert "% pot" in post, "postflop magnitude includes pot fraction"
    assert "0.30bb" in post, "postflop magnitude includes the bb figure"


@pytest.mark.integration
def test_rehydrate_once_in_a_single_worker(coach_session, monkeypatch):
    """H3515. A restarted bot must restore the hand and use the token off-loop."""
    import threading
    from types import SimpleNamespace
    import analyze_hand

    session = coach_session
    hand = {"hero_position": "BB", "hero_hand": "T9s", "preflop_actions": "F-F-F-F-R2-F-F-C"}
    context = {**hand, "solutions": [{"ok": True}]}
    snapshot = {"hand": hand, "hand_id": "H3515"}
    session.db = SimpleNamespace(get_last_hand=AsyncMock(return_value=snapshot))
    session.last_hand_ids = {}
    calls = []

    def record(stage):
        calls.append((stage, threading.get_ident()))

    def analyze(parsed):
        assert parsed == hand
        record("analyze")
        return context

    monkeypatch.setattr(analyze_hand, "analyze_hand_full", analyze)
    session._setup_user_token = lambda *a, **kw: record("setup")
    session._clear_user_token = lambda *a, **kw: record("clear")
    for _ in range(2):
        assert asyncio.run(session._ensure_hand_context(42, user_id=1, refresh_token="tok"))
        assert session.hand_contexts[42] is context
        assert session.last_hand_ids[42] == "H3515"
    session.db.get_last_hand.assert_awaited_once()
    assert [stage for stage, _ in calls] == ["setup", "analyze", "clear"]
    threads = {thread for _, thread in calls}
    assert len(threads) == 1 and threading.get_ident() not in threads


@pytest.mark.integration
@pytest.mark.parametrize("button,question,depth", [
    (False, "哪些牌是純跟注，不像 K6s 這樣混合 3-bet？", 50),
    (True, "HJ ATo 採取 Limp 後，面對 BTN all-in 的 exact combo 策略是什麼？", 14),
])
def test_hand_like_followup_uses_original_depth(coach_session, button, question, depth):
    """H3815/H3865. Only free text needs parsing and recovery after restart."""

    session = coach_session
    session.model = session.coach_narrator_model = "test"
    session._save_usage = AsyncMock()
    calls = []

    async def parse(*args, **kwargs):
        calls.append("parse")

    async def restore(chat_id, user_id, refresh_token):
        calls.append("restore")
        session.hand_contexts[chat_id] = {"hand": {"effective_bb": 50}}
        return True

    async def answer(chat_id, *args, **kwargs):
        calls.append("answer")
        assert session.hand_contexts[chat_id]["hand"]["effective_bb"] == depth
        return "grounded"

    session._parse_hand = parse
    session._run_followup_chat = answer
    if button:
        session.hand_contexts[42] = {"hand": {"effective_bb": 14}}
    else:
        session._ensure_hand_context = restore

    assert asyncio.run(session.send_message(
        42, question, user_id=42, refresh_token="token", force_followup=button,
    )) == "grounded"
    assert calls == (["answer"] if button else ["parse", "restore", "answer"])


@pytest.mark.integration
def test_rehydrate_needs_both_token_and_database(coach_session):
    from types import SimpleNamespace

    session = coach_session
    session.last_hand_ids = {}
    session.db = SimpleNamespace(get_last_hand=AsyncMock())
    assert not asyncio.run(session._ensure_hand_context(7, user_id=1, refresh_token=None))
    session.db.get_last_hand.assert_not_called()
    session.db = None
    assert not asyncio.run(session._ensure_hand_context(7, user_id=1, refresh_token="tok"))
    assert 7 not in session.hand_contexts


def test_followup_sizing_returns_chart_for_requested_street(hctx):
    ctx = cf.Ctx("我這條線下注尺寸要多大", hctx)
    facts = cf.fetch_followup_facts(ctx, "sizing", street="flop")
    assert facts.node_street == "flop"
    assert facts.chart[1] == hctx["hero_position"]


@pytest.mark.integration
def test_session_queues_grounded_range_chart_once(coach_session, monkeypatch, hero):
    actor = hero["game"]["active_position"]
    facts = cf.Facts(title="t", lines=["x"], chart=(hero, actor))
    monkeypatch.setattr(cf, "fetch_followup_facts", lambda *args, **kwargs: facts)

    for question in ("下注尺寸要多大", "同一個 node 再查一次"):
        assert coach_session._execute_query_coach_facts(1, question, {"intent": "sizing"}) == facts.render()
        (image, caption), = coach_session.pending_images[1]
        assert image.startswith(b"\x89PNG\r\n\x1a\n")
        assert actor in caption


def test_build_node_url_for_street_targets_the_named_street():
    """build_node_url_for_street links to hero's decision on that street only.

    H3515: a turn-range answer must deep-link to the turn decision node
    (board flop+turn, no turn action) — not the played-line river node.
    """
    import gtow_solution_url as gs
    context = {
        "hand": {"streets": [{"board": "Ad3c7h", "actions": []},
                             {"card": "Qc", "actions": []},
                             {"card": "4d", "actions": []}],
                 "preflop_actions": "F-R2-F-C-F", "players_at_table": 5},
        "deeplink_raw_preflop": "F-R2-F-C-F",
        "deeplink_raw_players": 5,
        "hero_spots": [{"street": "flop"}, {"street": "turn"}, {"street": "river"}],
        "solutions": [{"action_solutions": []}] * 3,
    }

    def stub(hand, street, ai):
        return {"preflop_actions": "F-F-F-F-R2-F-C-F", "depth": 20.0,
                "gametype": "MTTGeneral", "history_spot": 10,
                "flop_actions": "X-X" if street in ("turn", "river") else "",
                "turn_actions": "R3-C" if street == "river" else ""}

    turn = gs.build_node_url_for_street(context, "turn", _resolver=stub)
    assert "board=Ad7h3cQc" in turn, "turn link carries flop+turn board"
    assert "4d" not in turn, "turn link must not include the river card"
    assert "turn_actions" not in turn, "turn decision has no turn action yet"

    river = gs.build_node_url_for_street(context, "river", _resolver=stub)
    assert "Ad7h3cQc4d" in river, "river link carries the full board"
    assert "turn_actions=R3-C" in river, "river link carries the turn action"

    assert gs.build_node_url_for_street(context, "preflop", _resolver=stub) is None, (
        "no hero decision on a street -> None (caller falls back)"
    )


def test_coach_facts_same_street_selects_actual_later_allin_decision():
    """A flop back-jam question must not read Hero's earlier cbet node."""

    context = {
        "hero_spots": [
            {"street": "flop", "taken_code": "R1"},
            {"street": "flop", "taken_code": "RAI"},
        ],
        "solutions": [{"node": "first"}, {"node": "second"}],
    }
    _, selected = cf._hero_spot_and_sol(cf.Ctx(
        question="為什麼 flop 用 all-in？", hand_context=context,
    ), "flop", prefer="first")
    assert selected["node"] == "second"
    _, explicit = cf._hero_spot_and_sol(cf.Ctx(
        question="flop strategy", hand_context=context, decision_index=1,
    ), "flop")
    assert explicit["node"] == "first"
    invalid_spot, invalid_sol = cf._hero_spot_and_sol(cf.Ctx(
        question="flop strategy", hand_context=context, decision_index=3,
    ), "flop")
    assert invalid_spot is None and invalid_sol is None, (
        "invalid explicit node identity must not fall back to another decision"
    )


def test_coach_facts_facing_bet_labels_raise_not_bet():
    """R6.8 at a fold/call/raise node is 'raise to', never an opening bet."""

    rendered = cf._fmt_actions(
        {"R6.8": 0.54, "F": 0.42, "C": 0.02}, facing_bet=True,
    )
    assert "加注至6.8 54%" in rendered
    assert "下注6.8" not in rendered
