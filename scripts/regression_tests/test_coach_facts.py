"""Regression tests extracted from the legacy monolithic suite."""

import json
import logging

from regression_tests.harness import (
    SCRIPTS_DIR,
    assert_eq,
    assert_in,
    assert_not_in,
    assert_true,
)

import pytest

import coach_facts as cf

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
    """coach_facts: class->combo-index grouping covers all 1326 and 169 classes."""
    groups = cf._class_to_combo_indices()
    assert_eq(len(groups), 169, "169 classes")
    assert_eq(sum(len(v) for v in groups.values()), 1326, "all combos grouped")
    assert_eq(len(groups["AA"]), 6, "AA has 6 combos")
    assert_eq(len(groups["AKs"]), 4, "AKs has 4 combos")
    assert_eq(len(groups["AKo"]), 12, "AKo has 12 combos")


def test_h3817_text_hu_unlabelled_actions_follow_postflop_order():
    """H3817: in HJ-vs-BTN HU, bare postflop actions are written in action
    order. HJ is OOP, so ``2c b9 call / Kc b12 fold`` means Hero leads both
    streets; a legal-but-wrong LLM parse must not flip every action to BTN.
    """
    import gemini_session as gs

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

    gs.GeminiSessionManager._normalize_text_action_tokens(hand)

    assert_eq(
        [[(a["position"], a["action"]) for a in street["actions"]]
         for street in hand["streets"]],
        [
            [("HJ", "X"), ("BTN", "X")],
            [("HJ", "R9"), ("BTN", "C")],
            [("HJ", "R12"), ("BTN", "F")],
        ],
    )


def test_h4048_explicit_co_open_survives_text_parse():
    """H4048: CO's stated r2 must survive an LLM line that omitted it."""
    import gemini_session as gs

    hand = {
        "gametype": "MTTGeneral", "tournament_type": "icm",
        "players_at_table": 8, "effective_bb": 17,
        "hero_position": "BTN", "hero_hand": "AQo",
        "player_stacks": [None, None, None, None, 24, 17, None, None],
        "preflop_actions": "F-F-F-F-F-AI17-F-F",
    }
    raw = ("Icm 10% avg 19bb Co has 24bb hero btn has 17bb\n"
           "Co r2 hero btn all in AQo")

    gs.GeminiSessionManager._normalize_text_action_tokens(hand, raw)

    assert_eq(hand["preflop_actions"], "F-F-F-F-R2-AI17-F-F")


def test_h4048_structured_icm_shortcut_keeps_co_open():
    """The production ICM shortcut must preserve the complete played line."""
    import gemini_session as gs

    raw = ("Icm 10% avg 19bb Co has 24bb hero btn has 17bb\n"
           "Co r2 hero btn all in AQo")
    hand = gs.GeminiSessionManager._parse_structured_icm_range_query(raw)

    assert_true(hand is not None)
    assert_eq(hand["hero_hand"], "AQo")
    assert_eq(hand["player_stacks"], [None, None, None, None, 24, 17, None, None])
    assert_eq(hand["preflop_actions"], "F-F-F-F-R2-AI17-F-F")


def test_text_action_tokens_track_folds_across_streets():
    """Text action replay removes a folded seat before the next street."""
    import gemini_session as gs

    hand = {
        "players_at_table": 8, "hero_position": "CO", "hero_hand": "AsKs",
        "preflop_actions": "F-F-F-F-R2-C-F-C",
        "streets": [
            {"board": "Qc7d2h", "actions": "X-X-R3-F-C"},
            {"card": "4s", "actions": "X-R8-C"},
        ],
    }

    gs.GeminiSessionManager._normalize_text_action_tokens(hand)

    assert_eq(
        [[a["position"] for a in street["actions"]]
         for street in hand["streets"]],
        [["BB", "CO", "BTN", "BB", "CO"], ["CO", "BTN", "CO"]],
    )


def test_text_action_tokens_heads_up_bb_acts_first_postflop():
    """At a true two-player table, BB is OOP and acts before SB/BTN."""
    import gemini_session as gs

    hand = {
        "players_at_table": 2, "hero_position": "SB", "hero_hand": "AhKd",
        "preflop_actions": "R2-C",
        "streets": [{"board": "Qs7h2d", "actions": "X-R2-C"}],
    }

    gs.GeminiSessionManager._normalize_text_action_tokens(hand)

    assert_eq(
        [a["position"] for a in hand["streets"][0]["actions"]],
        ["BB", "SB", "BB"],
    )


def test_h3870_text_replays_events_and_restores_missing_flop_check():
    """H3870: semantic events survive a shifted model-authored action string.
    The BB hero must remain in the hand; otherwise analysis appends a ghost
    call and sends illegal ``RAI-F-C-C`` to GTOW.
    """
    import gemini_session as gs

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

    gs.GeminiSessionManager._normalize_text_action_tokens(hand, user_text)

    assert_eq(hand["preflop_actions"], "R2-F-F-F-F-F-C-C")
    assert_eq(
        [[(a["position"], a["action"]) for a in street["actions"]]
         for street in hand["streets"]],
        [
            [("SB", "X"), ("BB", "R2.5"), ("UTG", "F"), ("SB", "C")],
            [("SB", "X"), ("BB", "X")],
            [("SB", "AI"), ("BB", "F")],
        ],
    )


def test_h3874_text_repairs_explicit_suited_class_suffix():
    """H3874: an explicit ``kts`` literal must beat Flash's ``KTo`` drift."""
    import gemini_session as gs

    hand = {
        "gametype": "MTTGeneral", "players_at_table": 8,
        "effective_bb": 12, "hero_position": "UTG", "hero_hand": "KTo",
        "preflop_actions": "AI-F-F-F-F-F-F-F",
    }

    repaired = gs.GeminiSessionManager._repair_text_hero_hand_literal(
        hand, "Eff 12bb utg kts 要 all in 嗎",
    )

    assert_eq(repaired, "KTs")
    assert_eq(hand["hero_hand"], "KTs")


@pytest.mark.parametrize("literal", ["Ac8c", "Ac 8c"])
def test_h3945_text_preserves_explicit_hero_combo(literal):
    from gemini_session import GeminiSessionManager

    hand = {"hero_position": "BB", "hero_hand": "A8s"}
    text = (
        f"Eff 23bb utg r2 hj call btn call hero bb call {literal}\n"
        "6c7d5s x x b6 fold call fold\nJs x x\n7c all in call"
    )
    assert GeminiSessionManager._repair_text_hero_hand_literal(hand, text) == "Ac8c"
    assert hand["hero_hand"] == "Ac8c"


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
    from gemini_session import GeminiSessionManager

    hand = {"hero_position": "BB", "hero_hand": "A8s", **extra}
    assert GeminiSessionManager._repair_text_hero_hand_literal(hand, text) is None
    assert hand["hero_hand"] == "A8s"


@pytest.mark.integration
def test_h3874_full_range_query_keeps_hand_detail_and_queues_chart(hctx):
    """A range follow-up may include ``hand`` without losing range text/image."""
    from gemini_session import GeminiSessionManager

    manager = GeminiSessionManager.__new__(GeminiSessionManager)
    manager.hand_contexts = {3874: hctx}
    manager.pending_images = {}
    manager._logger = logging.getLogger("test-h3874-range")

    result = manager._execute_query_gto(3874, {
        "street": "flop",
        "position": "CO",
        "hand": "KdJh",
        "include_range": True,
    })

    assert_in("策略分佈", result, "full action ranges must remain in tool output")
    assert_in("K🔷J♥️", result, "exact combo detail must remain alongside the range")
    pending = manager.pending_images.get(3874) or []
    assert_eq(len(pending), 1, "range follow-up must queue one 13x13 chart")
    assert_true(len(pending[0][0]) > 100, "queued chart is a real PNG")


def test_coach_facts_extract_tokens():
    """coach_facts: extract_combo_tokens finds hands in Chinese prose, skips noise."""
    toks = cf.extract_combo_tokens("對手 AJo 會棄牌，但 66 和 AhKh 跟注，頂對價值。")
    assert_in("AJo", toks)
    assert_in("66", toks)
    assert_in("AhKh", toks)
    none = cf.extract_combo_tokens("BB 在 BTN 的 EV 很高")
    assert_true("BB" not in none and "EV" not in none, "positions/terms not combos")
    # percentages and bet sizes must NOT be read as pairs
    pct = cf.extract_combo_tokens("棄牌 88% | 跟注 22%，下注2.75 底池")
    assert_true("88" not in pct and "22" not in pct and "75" not in pct,
                f"numbers leaked as combos: {pct}")
    # lowercase user hands are caught and normalized; English filler is not
    low = cf.extract_combo_tokens("但為什麼 jj call 66，hero fold ato a9o")
    assert_in("JJ", low)
    assert_in("66", low)
    assert_in("ATo", low)
    assert_in("A9o", low)
    assert_true("AT" not in cf.extract_combo_tokens("check at the turn"),
                "lowercase English 'at' not a hand")


def test_expand_range_tokens():
    """coach_facts: compressed range notation expands to member classes so the
    initial-verdict whitelist covers interior members (Q3s in Q2s-Q4s)."""
    assert_eq(cf._expand_range_tokens("防守 Q2s-Q4s 這段"), {"Q2s", "Q3s", "Q4s"})
    assert_eq(cf._expand_range_tokens("口袋對 22-55"), {"22", "33", "44", "55"})
    plus = cf._expand_range_tokens("3bet TT+")
    assert_eq(plus, {"TT", "JJ", "QQ", "KK", "AA"})
    a_suited = cf._expand_range_tokens("A2s+ 全下")
    assert_true("A2s" in a_suited and "AKs" in a_suited and len(a_suited) == 12)
    assert_true("AAs" not in a_suited)
    k_off = cf._expand_range_tokens("K9o+")
    assert_eq(k_off, {"K9o", "KTo", "KJo", "KQo"})
    assert_eq(cf._expand_range_tokens("下注 2-3 bb 都可以"), set())


@pytest.mark.integration
def test_initial_coaching_does_not_block_heuristic_combo_examples():
    """H3689: initial coaching no longer runs the coarse combo whitelist.

    The draft can mention TT as a generic stronger-hand heuristic without the
    whole analysis being replaced by a fallback warning. Follow-up/range answers
    remain grounded through coach_facts; this test only locks the initial surface.
    """
    import asyncio
    import types as py_types
    from gemini_session import GeminiSessionManager as GSM

    manager = object.__new__(GSM)
    manager._openai_coach_client = object()
    manager.coach_narrator_model = "test-model"
    manager._logger = __import__("logging").getLogger("initial-coach-test")
    manager.histories = {}
    draft = "Flop 上 JJ 很難讓比你好的牌（Kx、TT）棄牌，所以 check back 較好。"

    async def fake_narrator(self, prompt, system, usage_acc=None):
        return draft

    manager._call_openai_narrator = py_types.MethodType(fake_narrator, manager)
    result = asyncio.run(manager._verified_initial_coaching(
        1, "prompt", {"text_compact": "♠ BTN JJ | 40bb MTT"}, "H3689"))

    assert_eq(result, draft)
    assert_not_in("已攔下", result)
    assert_not_in("本次 GTO 資料卡未驗證", result)


def test_coach_facts_canonical_forms():
    """coach_facts: canonical_forms normalizes order + derives class from a combo."""
    assert_in("KJs", cf.canonical_forms("KsJs"))
    assert_in("KsJs", cf.canonical_forms("KsJs"))
    assert_in("KT", cf.canonical_forms("TK"))  # rank order normalized


def test_category_frequencies_are_normalized(hero):
    table = cf._category_action_table(hero)
    assert table
    for _, weight, actions in table:
        assert 0 < weight <= 1
        assert sum(actions.values()) == pytest.approx(1, abs=0.05)


def test_coach_facts_fetch_why_action(hctx):
    """coach_facts: fetch_why_action builds grounded card with hero combo facts."""
    facts = cf.fetch_why_action(cf.Ctx(question="為什麼這手牌要下注？", hand_context=hctx))
    assert_true(facts is not None, "B fetch returns facts")
    assert facts.node_street == "flop"
    assert hctx["hero_hand"] in facts.render()
    assert_true(any("%" in ln for ln in facts.lines), "card has numbers")


def test_coach_facts_prefer_first_street():
    """coach_facts: why-action defaults to the first postflop street, not the river."""
    ctx = cf.Ctx(question="x", hand_context={
        "hero_spots": [{"street": "flop"}, {"street": "turn"}],
        "solutions": [{"game": {"board": "FLOP"}}, {"game": {"board": "TURN"}}]})
    assert_eq(cf._hero_spot_and_sol(ctx, None, prefer="first")[1]["game"]["board"], "FLOP")
    assert_eq(cf._hero_spot_and_sol(ctx, None, prefer="last")[1]["game"]["board"], "TURN")


def test_coach_facts_why_named_hand(hctx):
    """coach_facts: fetch_why_action answers about a named hand from the acting range."""
    facts = cf.fetch_why_action(cf.Ctx(question="為什麼 55 也要下注？", hand_context=hctx))
    assert_true(facts is not None, "named-hand why returns facts")
    assert "55" in facts.render() and "%" in facts.render()


def test_h3914_preflop_why_uses_limp_labels_without_fake_equity():
    """H3914: unopened preflop C is Limp and zero equity is not real evidence."""
    import gto_formatter as gf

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
    assert_in("HJ 在 Preflop", rendered)
    assert_in("AA：", rendered)
    assert_in("Limp 100%", rendered)
    assert_in("KK：", rendered)
    assert_in("Limp 56% | 全下 44%", rendered)
    assert_in("保護 limp range", rendered)
    assert_in("高牌 A 改善", rendered)
    assert_not_in("equity 0%", rendered)

    detail = gf.format_hand_detail(solution, "AA", "HJ")
    assert_in("EV: 5.85bb", detail)
    assert_not_in("Equity: 0.0%", detail)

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
    assert_in("核心判斷", fallback)
    assert_in("為什麼", fallback)
    assert_in("保護 limp range", fallback)
    assert_in("高牌 A 改善", fallback)
    assert_not_in("Fold 72%", fallback)
    assert_not_in("核心資料", fallback)

    concise = (
        "AA 純 Limp。\n"
        "KK 以 Limp 56% 與 all-in 44% 混合。\n"
        "AA 保護 limp range，KK 還要處理高牌 A 改善。"
    )
    assert_eq(suppress_exhaustive_hand_lists(concise), concise)
    audit = audit_evidence_answer(
        concise, bundle, bundle.fact_ids, require_refs=True,
    )
    assert_true(audit.ok, str(audit.violations))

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
    assert_in("cross-hand EV equality", bad_ev.violations)


def test_coach_facts_hero_specific_combo():
    """coach_facts: hero's SPECIFIC combo (AdKd) beats the normalized class (AKs).

    On suit-specific boards the class average is wrong; we must evaluate the combo.
    """
    hc = {"hero_hand": "AKs", "hand": {"hero_hand": "AdKd"}}
    assert_eq(cf._hero_hand(hc), "AdKd", "prefer specific combo from raw hand")
    hc2 = {"hero_hand": "AKs", "hand": {"hero_hand": "AKs"}}
    assert_eq(cf._hero_hand(hc2), "AKs", "fall back to class when no combo")
    hc3 = {"hero_hand": "QQ"}
    assert_eq(cf._hero_hand(hc3), "QQ", "no raw hand -> ctx value")


def test_coach_facts_why_action_labels_exact_combo_not_only_its_class(hctx):
    """Suit-specific strategy evidence names the combo and its 169 class."""

    raw_combo = (hctx.get("hand") or {}).get("hero_hand")
    facts = cf.fetch_why_action(cf.Ctx(
        question="為什麼這手要這樣打？", hand_context=hctx,
    ))
    assert_true(facts is not None)
    if raw_combo and cf._RE_COMBO.fullmatch(raw_combo):
        assert_in("（", facts.render(), "exact combo should also identify its class")
        assert_not_in(f"  {cf.gf.normalize_hand_name(raw_combo)}：", facts.render())


def test_coach_facts_low_weight_node_sentinel():
    """coach_facts: a combo barely in range (off-strategy line) is not reported
    as '0% equity' — _hero_eq_vs_range returns None and the combo is low_weight."""
    import gto_formatter as gf
    idx = gf.combo_index_for_hand("AdKd")
    rng = [0.0] * 1326
    eqs = [0.0] * 1326
    pctl = [0.0] * 1326
    rng[idx] = 0.0          # essentially not in range here
    eqs[idx] = 0.0
    pctl[idx] = -1.0        # solver "not in range" sentinel
    sol = {"game": {"active_position": "CO", "board": "Qd8d3cTh2d"},
           "players_info": [{"player": {"position": "CO"}, "range": rng,
                             "hand_eqs": eqs, "eq_percentile": pctl,
                             "simple_hand_counters": {}}]}
    hf = cf._hero_combo_facts(sol, "CO", "AdKd")
    assert_true(hf.get("low_weight"), "near-zero weight + neg percentile -> low_weight")
    assert_true(cf._hero_eq_vs_range(sol, "CO", "AdKd") is None,
                "degenerate node -> no misleading equity")


def test_coach_facts_fetch_hand_strength(hctx):
    """coach_facts: fetch_hand_strength reports equity + percentile."""
    facts = cf.fetch_hand_strength(cf.Ctx(question="我這手牌算強嗎？", hand_context=hctx))
    assert_true(facts is not None, "E fetch returns facts")
    assert "equity" in facts.render() and "percentile" in facts.render()


def test_coach_facts_fetch_fold_equity(hctx, villain):
    """coach_facts: fold-equity uses villain response node, all examples grounded."""
    facts = cf._fetch_fold_equity_from(villain, hctx)
    assert_true(facts is not None, "C fetch returns facts")
    assert_true(any("棄牌" in ln for ln in facts.lines), "shows fold split")
    actor = cf._acting_position(villain)
    assert facts.chart == (villain, actor)
    _assert_examples_from_range(facts, villain, actor, hctx)
    assert_true(
        any("加注至" in ln for ln in facts.lines),
        "an opponent responding aggressively to Hero's bet is raising, not betting",
    )


def test_coach_facts_zero_reach_exact_combo_does_not_inherit_class_actions():
    """A missing exact suit must not borrow its 169-class action mix."""
    import gto_formatter as gf

    combo = "3h2h"
    idx = gf.combo_index_for_hand(combo)
    zeroes = [0.0] * 1326
    sol = {
        "game": {"active_position": "SB"},
        "players_info": [{
            "player": {"position": "SB"},
            "range": zeroes,
            "simple_hand_counters": {
                "32s": {
                    "hand_eq": 0.306,
                    "actions_total_frequencies": {"F": 0.833, "C": 0.024, "RAI": 0.142},
                },
            },
        }],
        "action_solutions": [
            {"action": {"code": code}, "strategy": zeroes}
            for code in ("F", "C", "RAI")
        ],
    }
    assert_true(idx is not None)
    exact = cf._hero_combo_facts(sol, "SB", combo)
    assert_true(exact.get("low_weight"))
    assert_true(not exact.get("actions"), "exact combo has no usable strategy")

    aggregate = cf._hero_combo_facts(sol, "SB", "32s")
    assert_eq(aggregate["actions"]["F"], 0.833)


def test_coach_facts_fetch_villain_range(hctx, hero):
    """coach_facts: villain-range composes range composition + hero equity."""
    facts = cf._fetch_villain_range_from(hero, hctx)
    assert_true(facts is not None, "D fetch returns facts")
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
    assert_true(solution is facing)
    assert_eq(spot["street_actions_before_hero"][-1]["position"], "BB")
    assert_eq(cf._villain_aggression_label(spot), "下注至 4bb")

    raised = {"street_actions_before_hero": [
        {"position": "SB", "action": "R", "size": 2},
        {"position": "BB", "action": "R", "size": 6.1},
    ]}
    assert_eq(cf._villain_aggression_label(raised), "加注至 6.1bb")
    assert_eq(
        cf._villain_aggression_label(raised, "SB 加注到 3.75bb 的範圍？"),
        "加注至實戰 3.75bb（solver 近似節點 6.1bb）",
    )


def test_coach_facts_combo_parser_ignores_bare_labeled_percentile():
    """A narrator writing 'percentile 94' must not invent a 94 hand class."""

    assert_eq(
        cf.extract_combo_tokens(
            "equity 80、percentile 94、percentile 是 94、94 percentile",
        ),
        set(),
    )
    assert_in("94", cf.extract_combo_tokens("94 應該 fold"))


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
    """coach_facts: parse the hero bet size a follow-up posits (半池 → 0.5)."""
    assert_eq(cf._hero_bet_pot_ratio_from_question("面對我的半池下注他會跟嗎"), 0.5)
    assert_eq(cf._hero_bet_pot_ratio_from_question("如果我下 75% 底池"), 0.75)
    assert_eq(cf._hero_bet_pot_ratio_from_question("我下三分之一"), 1 / 3)
    assert_true(cf._hero_bet_pot_ratio_from_question("超池下注") > 1.0, "overbet > pot")
    assert_true(cf._hero_bet_pot_ratio_from_question("他的範圍是什麼") is None,
                "no size named → None")


def test_coach_facts_closest_bet_code():
    """coach_facts: snap a requested pot ratio to a real bet code; off-tree → None."""
    sol = {"action_solutions": [
        {"action": {"code": "X"}},
        {"action": {"code": "R2.1", "betsize_by_pot": 0.25}},
        {"action": {"code": "R4.15", "betsize_by_pot": 0.5}},
        {"action": {"code": "R8.3", "betsize_by_pot": 1.0}},
    ]}
    assert_eq(cf._closest_bet_code(sol, 0.5), "R4.15")
    assert_eq(cf._closest_bet_code(sol, 0.25), "R2.1")
    # 0.6 target snaps to the 0.5 node (within tol); a far target is off-tree.
    assert_eq(cf._closest_bet_code(sol, 0.6), "R4.15")
    assert_true(cf._closest_bet_code(sol, 3.0) is None, "no bet within tolerance")


def test_coach_facts_villain_calling_range_hypothetical_node():
    """coach_facts: hero checked the turn; 'calling range facing my half-pot bet'
    fetches the hypothetical hero-bet node (turn_actions X-R4.15), reads the
    villain's fold/call split, and charts the villain (who acts there). H3639.
    """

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

    captured = {}

    def fake_sol(**p):
        captured.update(p)
        return {
            "game": {"active_position": "BB", "board": "9s9c5cKs",
                     "current_street": {"type": "turn"}},
            "players_info": [
                {"player": {"position": "BB"}, "range": [0.5] * 1326,
                 "hand_categories": [
                     {"index": 0, "name": "top_pair", "total_frequency": 0.30,
                      "actions_total_frequencies": {"C": 0.9, "F": 0.1}},
                     {"index": 1, "name": "ace_high", "total_frequency": 0.20,
                      "actions_total_frequencies": {"F": 0.8, "C": 0.2}},
                 ],
                 "simple_hand_counters": {}},
                {"player": {"position": "LJ"}, "range": [0.5] * 1326},
            ],
            "action_solutions": [
                {"action": {"code": "F"}, "total_frequency": 0.35, "strategy": [0.0] * 1326},
                {"action": {"code": "C"}, "total_frequency": 0.55, "strategy": [0.0] * 1326},
                {"action": {"code": "R8"}, "total_frequency": 0.10, "strategy": [0.0] * 1326},
            ],
        }

    orig = cf.get_spot_solution
    cf.get_spot_solution = fake_sol
    try:
        facts = cf.fetch_fold_equity(cf.Ctx(
            question="BB 在 Turn check 後，面對我的半池下注，他的跟注範圍是什麼？",
            hand_context=hctx))
    finally:
        cf.get_spot_solution = orig

    # Fetched the hypothetical hero-bet node, not hero's check node.
    assert_eq(captured.get("turn_actions"), "X-R4.15", "half-pot hero bet appended")
    assert_true(facts is not None, "fold_equity facts produced")
    assert_true(any("跟注" in ln or "棄牌" in ln for ln in facts.lines),
                "shows the villain's call/fold split")
    # Chart is for the villain, who acts at the response node → will render.
    assert facts.chart[1] == "BB"


def test_unknown_intent_falls_back_without_facts():
    assert cf.fetch_followup_facts(cf.Ctx("天氣如何", {}), "other") is None


def test_coach_facts_sizing(hctx, hero):
    """coach_facts P1: fetch_sizing lists solver bet sizes + frequencies."""
    facts = cf._fetch_sizing_from(hero, hctx)
    assert facts.chart == (hero, hctx["hero_position"])
    assert_true(any("%" in ln for ln in facts.lines), "sizes have freqs")


def test_coach_facts_range_shift(hctx):
    """coach_facts P1: range_shift needs >=2 streets, degrades gracefully."""
    out = cf.fetch_range_shift(cf.Ctx(question="轉牌之後牌力怎麼變", hand_context=hctx))
    assert out is None


def test_coach_facts_hypothetical(hero):
    """coach_facts P1: hypothetical maps requested size to on-tree, rejects off-tree."""
    facts = cf._fetch_hypothetical_size_from(hero, target_pot_ratio=0.5)
    assert facts and not facts.note
    far = cf._fetch_hypothetical_size_from(hero, target_pot_ratio=9.9)
    assert_true(far is None or far.note, "off-tree flagged")


def test_coach_facts_future_turn_hypothetical_discovers_size_then_exact_strategy():
    """A generated one-street hypothetical must reach exact-combo strategy.

    Regression: the planner only called query_next_actions for "flop call,
    turn 8h, BB half-pot" and then the coach returned no-data.  The grounded
    resolver now extends the cached flop node, maps the off-tree half-pot bet
    to the nearest real branch, and queries 7d7c at that Hero decision.
    """
    import gto_formatter as gf

    hero_hand = "7d7c"
    hero_idx = gf.combo_index_for_hand(hero_hand)
    flop_solution = {
        "game": {"active_position": "BTN", "board": "Qd9h3s"},
        "action_solutions": [
            {"action": {"code": "F"}, "strategy": [0.0] * 1326},
            {"action": {"code": "C"}, "strategy": [0.0] * 1326},
        ],
        "players_info": [],
    }
    turn_solution = {
        "game": {"active_position": "BTN", "board": "Qd9h3s8h"},
        "players_info": [{
            "player": {"position": "BTN"},
            "range": [1.0] * 1326,
            "hand_eqs": [0.25] * 1326,
            "eq_percentile": [0.20] * 1326,
            "simple_hand_counters": {},
        }],
        "action_solutions": [
            {"action": {"code": "F"}, "strategy": [0.0] * 1326},
            {"action": {"code": "C"}, "strategy": [0.0] * 1326},
        ],
    }
    turn_solution["action_solutions"][0]["strategy"][hero_idx] = 1.0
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

    old_next, old_solution = cf.get_next_actions, cf.get_spot_solution
    cf.get_next_actions, cf.get_spot_solution = fake_next, fake_solution
    try:
        facts = cf.fetch_hypothetical(cf.Ctx(
            question="如果我跟注了 flop，轉牌來一張 8♥️，BB 繼續下注半池，"
                     "7♦7♣ 該如何應對？",
            hand_context=context,
        ))
    finally:
        cf.get_next_actions, cf.get_spot_solution = old_next, old_solution

    assert_true(facts is not None, "future-street hypothetical must resolve")
    assert_eq(captured["next"]["board"], "Qd9h3s8h")
    assert_eq(captured["next"]["flop_actions"], "R10.55-C")
    assert_eq(captured["solution"]["turn_actions"], "RAI")
    rendered = facts.render()
    assert_in("50% pot 不在 solver 樹中", rendered)
    assert_in("70% pot all-in", rendered)
    assert_in("7🔷7☘️", rendered)
    assert_in("棄牌 100%", rendered)


def test_coach_facts_node_url():
    """coach_facts P1: node_url parses GTO Wizard link params."""
    p = cf._parse_gtow_url(
        "https://app.gtowizard.com/solutions?gametype=MTTGeneral&depth=40.125"
        "&board=Ks9s2h&preflop_actions=F-F-R2-F-C-F&flop_actions=X-R1.4")
    assert_eq(p["board"], "Ks9s2h")
    assert_eq(p["flop_actions"], "X-R1.4")


@pytest.fixture
def coach_session():
    from gemini_session import GeminiSessionManager

    manager = GeminiSessionManager.__new__(GeminiSessionManager)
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
    from unittest.mock import Mock

    facts = cf.Facts(title="t", lines=["ANSWER"], node_street=street)
    fetch = Mock(return_value=facts)
    monkeypatch.setattr(cf, "fetch_followup_facts", fetch)
    assert coach_session._execute_query_coach_facts(1, question, {"intent": intent}) == facts.render()
    ctx, requested_intent = fetch.call_args.args
    assert (ctx.question, requested_intent) == (question, intent)
    assert coach_session.hand_contexts[1].get("_followup_node_street") == street
    assert not coach_session.pending_images.get(1)


@pytest.mark.integration
def test_session_coach_facts_no_ctx():
    """gemini_session: query_coach_facts fails honestly without cached hand."""
    from gemini_session import GeminiSessionManager
    mgr = GeminiSessionManager.__new__(GeminiSessionManager)
    mgr.hand_contexts = {}
    out = mgr._execute_query_coach_facts(999, "為什麼下注", {"intent": "why_action"})
    assert_in("沒有已分析手牌", out)


def test_classify_ev_impact_preflop_uses_absolute_bb():
    """Preflop EV impact is judged in absolute bb (≤0.05bb = negligible)."""
    from gto_formatter import classify_ev_impact

    assert_true(classify_ev_impact(0.05, is_preflop=True)["negligible"],
                "preflop 0.05bb sits on the negligible boundary")
    assert_true(classify_ev_impact(0.02, is_preflop=True)["negligible"],
                "preflop 0.02bb is negligible (frequency issue)")
    assert_true(not classify_ev_impact(0.20, is_preflop=True)["negligible"],
                "preflop 0.20bb is not negligible")


def test_classify_ev_impact_postflop_is_pot_relative():
    """Postflop the same bb loss is graded against the pot, not in absolute bb."""
    from gto_formatter import classify_ev_impact

    # 0.30bb is noise in an 80bb pot (0.375% ≤ 0.5%) ...
    big = classify_ev_impact(0.30, is_preflop=False, pot_bb=80.0)
    assert_true(big["negligible"], "0.30bb in an 80bb pot is negligible")
    assert_eq(round(big["pot_frac"] * 100, 3), 0.375, "pot fraction computed")

    # ... but the same 0.30bb is huge in a 4bb pot (7.5% > 0.5%).
    small = classify_ev_impact(0.30, is_preflop=False, pot_bb=4.0)
    assert_true(not small["negligible"], "0.30bb in a 4bb pot is NOT negligible")

    # No pot info → fall back to the absolute bb threshold.
    fb = classify_ev_impact(0.30, is_preflop=False, pot_bb=None)
    assert_true(not fb["negligible"], "no-pot fallback uses the bb threshold")


def test_ev_loss_detail_preflop_negligible_high_freq_call():
    """H3510-style: SB 55 Call 97% vs all-in ~0.02bb apart → negligible mix.

    Both actions are in the solver mix, so the deterministic layer reports
    zero actionable regret and keeps the difference as a frequency preference.
    """
    from gto_formatter import ev_loss_detail
    from hh_deviation_check import HAND_TO_169

    idx = HAND_TO_169["55"]
    call_ev = [0.0] * 169
    jam_ev = [0.0] * 169
    call_strat = [0.0] * 169
    jam_strat = [0.0] * 169
    call_ev[idx] = 10.00
    jam_ev[idx] = 9.98          # all-in is 0.02bb worse than calling
    call_strat[idx] = 0.97
    jam_strat[idx] = 0.03
    rng = [0.0] * 169
    rng[idx] = 1.0

    sol = {
        "game": {"pot": 3.5},
        "players_info": [{"player": {"position": "SB"}, "range": rng}],
        "action_solutions": [
            {"action": {"code": "C"}, "evs": call_ev, "strategy": call_strat},
            {"action": {"code": "RAI", "allin": True},
             "evs": jam_ev, "strategy": jam_strat},
        ],
    }

    d = ev_loss_detail(sol, taken_code="RAI", hero_hand="55",
                       hero_pos="SB", is_preflop=True)
    assert_true(d is not None, "ev_loss_detail returns data")
    assert_eq(round(d["ev_loss"], 2), 0.0, "in-mix action has zero actionable regret")
    assert_eq(d["best_code"], "RAI", "taken in-mix action owns the zero-loss basis")
    assert_true(d["taken_in_mix"], "3% all-in is a solver-supported branch")
    assert_true(d["negligible"], "in-mix preflop action is a frequency issue")
    assert_true(d["pot_frac"] is None, "preflop carries no pot fraction")


def test_format_ev_magnitude_splits_preflop_and_postflop():
    """Magnitude string is bare bb preflop, bb + %pot postflop."""
    from gto_formatter import format_ev_magnitude

    pf = format_ev_magnitude({"ev_loss": 0.02, "pot_frac": None})
    assert_eq(pf, "0.02bb", "preflop magnitude is bare bb")

    post = format_ev_magnitude({"ev_loss": 0.30, "pot_frac": 0.004})
    assert_in("% pot", post, "postflop magnitude includes pot fraction")
    assert_in("0.30bb", post, "postflop magnitude includes the bb figure")


@pytest.mark.integration
def test_rehydrate_once_in_a_single_worker(coach_session, monkeypatch):
    """H3515. A restarted bot must restore the hand and use the token off-loop."""
    import asyncio
    import threading
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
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
    import asyncio
    from unittest.mock import AsyncMock

    session = coach_session
    session.model = session.coach_narrator_model = "test"
    session._text_looks_like_hand = lambda _: True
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
    import asyncio
    from types import SimpleNamespace
    from unittest.mock import AsyncMock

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
    assert_in("board=Ad7h3cQc", turn, "turn link carries flop+turn board")
    assert_not_in("4d", turn, "turn link must not include the river card")
    assert_not_in("turn_actions", turn, "turn decision has no turn action yet")

    river = gs.build_node_url_for_street(context, "river", _resolver=stub)
    assert_in("Ad7h3cQc4d", river, "river link carries the full board")
    assert_in("turn_actions=R3-C", river, "river link carries the turn action")

    assert_true(gs.build_node_url_for_street(context, "preflop", _resolver=stub) is None,
                "no hero decision on a street -> None (caller falls back)")


def test_build_streets_sole_villain_overrides_position_mislabel():
    """Heads-up: the lone live opponent owns every opponent action (H3517).

    N8 tagged a BB 3-bettor's flop bet + turn shove as LJ (a preflop-folded
    seat). _build_streets must attribute them to the only non-hero active
    player (BB), not the noisy per-row label — otherwise _fix_folded_players
    strips them and the turn loses its solver node.
    """
    from ocr.n8_parser import _build_streets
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
    assert_eq(flop[0]["position"], "BB", "lone villain attributed to BB not LJ")
    assert_eq(flop[0]["action"], "R4.5")
    assert_eq(flop[1]["position"], "UTG+1")
    turn = streets[1]["actions"]
    assert_eq(turn[0]["position"], "BB", "turn shove also attributed to BB")
    assert_true(turn[0].get("allin"), "all-in flag preserved")


def test_build_streets_keeps_multiway_inference():
    """3-way: no sole villain → keep the existing per-row position inference."""
    from ocr.n8_parser import _build_streets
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
    assert_true("SB" in poss and "BTN" in poss, "multiway positions preserved")
    assert_eq(poss[2], "CO", "hero action keeps hero position")


def test_fix_folded_players_keeps_mislabeled_aggressor_not_orphan_call():
    """_fix_folded_players must not strip a 'folded' player's bet a call needs.

    Defense-in-depth for H3517: an aggressive postflop action attributed to a
    preflop-folded seat, with a later same-street Call/Raise depending on it,
    is a position mislabel — keep it instead of orphaning the call.
    """
    from gemini_session import GeminiSessionManager
    hand = {
        "players_at_table": 8,
        "preflop_actions": "F-R2.2-F-F-F-F-F-R6.5-C",  # LJ folded preflop
        "streets": [
            {"board": "TsTh9h", "actions": [
                {"position": "LJ", "action": "R4.5", "size": 4.5},   # mislabeled villain bet
                {"position": "UTG+1", "action": "C", "size": 4.5}]},
        ],
    }
    GeminiSessionManager._fix_folded_players(hand)
    acts = hand["streets"][0]["actions"]
    assert_eq(len(acts), 2, "load-bearing bet kept; call not orphaned")
    assert_eq(acts[0]["action"], "R4.5")


def test_fix_folded_players_still_drops_passive_ghost():
    """Genuine ghost actions by a folded player are still removed."""
    from gemini_session import GeminiSessionManager
    hand = {
        "players_at_table": 8,
        "preflop_actions": "F-R2.2-F-F-F-F-F-R6.5-C",  # LJ folded
        "streets": [
            {"board": "TsTh9h", "actions": [
                {"position": "LJ", "action": "X"},                 # ghost check by folded LJ
                {"position": "BB", "action": "R3", "size": 3.0},
                {"position": "UTG+1", "action": "C", "size": 3.0}]},
        ],
    }
    GeminiSessionManager._fix_folded_players(hand)
    poss = [a["position"] for a in hand["streets"][0]["actions"]]
    assert_true("LJ" not in poss, "passive ghost by folded player still dropped")
    assert_true("BB" in poss and "UTG+1" in poss, "real actions preserved")


def test_flag_possible_ft_purple_asks_not_assumes():
    """Purple felt flags possible_ft (ask the user); it must not auto-set ICM/FT.

    Regression for H3518: an 8-handed purple table was auto-judged icm/FT.
    """
    from ocr.n8_parser import _flag_possible_ft

    h = {"hero_position": "BTN"}
    _flag_possible_ft(h, "purple")
    assert_true(h.get("possible_ft") is True, "purple → possible_ft hint")
    assert_true("tournament_type" not in h, "purple must NOT auto-set ICM")
    assert_true("phase" not in h, "purple must NOT auto-set FT phase")

    # Green/dark/unknown felt → no FT hint at all.
    for color in ("green", "dark", "unknown", None):
        g = {"hero_position": "BTN"}
        _flag_possible_ft(g, color)
        assert_true("possible_ft" not in g, f"{color} felt → no FT hint")

    # A stronger signal already resolved ICM (user said "FT") → don't override.
    icm = {"hero_position": "BTN", "tournament_type": "icm", "phase": "FT"}
    _flag_possible_ft(icm, "purple")
    assert_true("possible_ft" not in icm, "explicit ICM not downgraded to a hint")


def test_coach_facts_exact_combo_strategy_beats_169_class_average():
    """Suit-sensitive exact combo frequencies must not inherit the class average."""
    import gto_formatter as gf

    idx = gf.combo_index_for_hand("Ks3s")
    call = [0.0] * 1326
    raise_ = [0.0] * 1326
    rng = [0.0] * 1326
    eq = [0.0] * 1326
    percentile = [-1.0] * 1326
    call[idx], raise_[idx], rng[idx], eq[idx], percentile[idx] = 0.79, 0.21, 1.0, 0.45, 0.55
    sol = {
        "game": {"active_position": "BB"},
        "players_info": [{
            "player": {"position": "BB"}, "range": rng,
            "hand_eqs": eq, "eq_percentile": percentile,
            "simple_hand_counters": {"K3s": {
                "actions_total_frequencies": {"C": 0.93, "R4.3": 0.07},
                "hand_eq": 0.45,
            }},
        }],
        "action_solutions": [
            {"action": {"code": "C"}, "strategy": call},
            {"action": {"code": "R4.3"}, "strategy": raise_},
        ],
    }
    facts = cf._hero_combo_facts(sol, "BB", "Ks3s")
    assert_eq(round(facts["actions"]["C"], 2), 0.79)
    assert_eq(round(facts["actions"]["R4.3"], 2), 0.21)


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
    assert_eq(selected["node"], "second")
    _, explicit = cf._hero_spot_and_sol(cf.Ctx(
        question="flop strategy", hand_context=context, decision_index=1,
    ), "flop")
    assert_eq(explicit["node"], "first")
    invalid_spot, invalid_sol = cf._hero_spot_and_sol(cf.Ctx(
        question="flop strategy", hand_context=context, decision_index=3,
    ), "flop")
    assert_true(invalid_spot is None and invalid_sol is None,
                "invalid explicit node identity must not fall back to another decision")


def test_coach_facts_facing_bet_labels_raise_not_bet():
    """R6.8 at a fold/call/raise node is 'raise to', never an opening bet."""

    rendered = cf._fmt_actions(
        {"R6.8": 0.54, "F": 0.42, "C": 0.02}, facing_bet=True,
    )
    assert_in("加注至6.8 54%", rendered)
    assert_not_in("下注6.8", rendered)
