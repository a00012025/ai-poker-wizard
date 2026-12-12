"""Evidence verification, tool schemas and card display."""

import pytest
from src.coach.evidence import EvidenceBundle, audit_evidence_answer


def test_coach_tool_registry_translates_provider_neutral_schemas_for_openai():
    """The GPT tool registry preserves every solver tool with JSON Schema types."""
    from src.coach.tools import coach_tool_specs

    specs = {spec.name: spec for spec in coach_tool_specs(False)}
    assert "query_coach_facts" in specs
    assert "query_gto" in specs
    assert "query_next_actions" in specs
    assert "evaluate_hand" in specs
    tool = specs["query_gto"].as_openai_tool()
    assert tool["type"] == "function"
    assert tool["parameters"]["type"] == "object"
    assert tool["parameters"]["properties"]["street"]["type"] == "string"

    db_specs = {spec.name for spec in coach_tool_specs(True)}
    assert {
        "lookup_hand", "get_training_plan", "get_progress",
        "query_ledger_summary", "query_ledger_hands",
    }.issubset(db_specs), "GPT follow-ups must retain every ledger/session tool"


def test_evidence_audit_rejects_invented_combo_number_and_category():
    """Generic follow-up prose cannot invent range members, percentages or hand types."""
    bundle = EvidenceBundle()
    bundle.add_text(
        "query_gto", {"street": "turn"},
        "BTN turn bet range：頂對 40%；KQs check 80%",
    )
    audit = audit_evidence_answer(
        "BTN 用 AA 下注 73%，因為它是 set。", bundle, ["E1.1"],
        require_refs=True,
    )
    assert not audit.ok
    joined = " | ".join(audit.violations)
    assert "AA" in joined
    assert "73%" in joined
    assert "set" in joined


@pytest.mark.parametrize("fact,claim,violation", [
    ("board=7h5c4c；A7s 下注 87%", "這是濕潤牌面，所以 A7s 下注 87%。", "濕潤"),
    ("此節點沒有可量化頻率", "對手會棄牌 73%。", "73%"),
    ("solver 動作：下注1.5 80%", "面對 1.3 的下注，這手跟注。", "action number"),
    ("HJ 的 90–100% equity 頂端區域較多；這不是 literal nuts",
     "所以 HJ 有 nut advantage、這手是 nuts。", "literal nuts"),
    ("HJ 的同花、set較多\nGTOW removal metrics：blocker 方向 unfavorable",
     "這手 blocks 同花，所以適合詐唬。", "blocker target"),
    ("92s：equity 74%；solver 動作：跟注 100%", "這手 EV 最高的路線是跟注。", "EV ranking"),
    ("92s：solver 動作跟注 100%", "跟注是為了保留對手下注範圍。", "induced-action"),
    ("A6s：加注 54% | 棄牌 42% | 跟注 2%", "如果不想加注，就直接 fold。", "personalized"),
], ids=["texture", "no-numbers", "size", "nuts", "blocker", "ev", "induce", "mix"])
def test_evidence_rejects_unsupported_claim(fact, claim, violation):
    bundle = EvidenceBundle()
    bundle.add_text("query_coach_facts", {}, fact)
    refs = [f"E1.{i}" for i in range(1, len(fact.splitlines()) + 1)]
    audit = audit_evidence_answer(claim, bundle, refs, require_refs=True)
    assert not audit.ok
    assert any(violation in error for error in audit.violations), audit.violations


def test_evidence_audit_requires_causal_gate_for_category_to_action_join():
    """More sets in a range do not alone prove the betting range is strong."""
    bundle = EvidenceBundle()
    bundle.add_text(
        "query_coach_facts", {},
        "因果優先序：exact combo mixed strategy；次要機制：range equity guardrail\n"
        "可辨認強牌類別：CO 的set較多",
    )
    answer = "CO 有較多 set，因此讓整體下注 range 有足夠強度。"
    audit = audit_evidence_answer(answer, bundle, ["E1.1"], require_refs=True)
    assert "unconditioned range category" in " | ".join(audit.violations)

    supported = EvidenceBundle()
    supported.add_text(
        "query_coach_facts", {},
        "因果優先序：exact combo；次要機制：range 頂端與強端的厚度\n"
        "可辨認強牌類別：CO 的順子、set較多",
    )
    allowed = audit_evidence_answer(
        "CO 有較多順子與 set，因此可讓部分底端聽牌加注。",
        supported, ["E1.1"], require_refs=True,
    )
    assert allowed.ok, "explicit strong-end causal card should authorize the join"


def test_evidence_audit_rejects_exact_combo_action_from_class_average():
    """A9s aggregate frequencies cannot be attributed to A♦9♦."""
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=BTN Ad9d")
    bundle.add_text(
        "query_gto", {}, "A9s：Call 83% | Raise 17%",
    )
    audit = audit_evidence_answer(
        "A♦9♦ 主要 call 83%。", bundle, ["E2.1"], require_refs=True,
    )
    assert "exact combo action" in " | ".join(audit.violations)

    exact = EvidenceBundle()
    exact.add_text("current_hand", {}, "hero=BTN Ad9d")
    exact.add_text(
        "query_gto", {}, "A♦9♦（A9s）\n策略: Call 82% | Raise 17%",
    )
    allowed = audit_evidence_answer(
        "A♦9♦ 主要 call 82%。", exact, ["E2.1", "E2.2"], require_refs=True,
    )
    assert allowed.ok


def test_evidence_audit_rejects_exact_action_from_zero_reach_notice():
    """A low-reach notice proves absence, not an exact-combo recommendation."""
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=UTG+1 Ad8d")
    bundle.add_text(
        "query_coach_facts", {},
        "A♦8♦（A8s）：在 GTO 中此線極少出現（頻率近 0），數據參考性低",
    )
    bundle.add_text(
        "query_gto", {},
        "Exact combo 在此 solver node 沒有可用的 range／strategy；"
        "不可把下方 hand-class 平均直接套用到這個花色。\n"
        "UTG+1 整體 Fold 8.4% / Call 91.6%",
    )
    audit = audit_evidence_answer(
        "A♦8♦ 應以 call 為主，solver 顯示 call 91.6%。",
        bundle, ["E2.1", "E3.1", "E3.2"], require_refs=True,
    )
    assert "exact combo action" in " | ".join(audit.violations)

    honest = audit_evidence_answer(
        "A♦8♦ 在這個節點無法可靠判定該 call 或 fold；exact combo 沒有可用策略。",
        bundle, ["E2.1", "E3.1"], require_refs=True,
    )
    assert honest.ok, "an explicit refusal is not an action recommendation"


def test_evidence_audit_binds_hand_class_action_to_local_not_node_totals():
    """Whole-range Call 91.6% cannot be renamed as an A8s class average."""
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=UTG+1 Ad8d")
    bundle.add_text(
        "query_gto", {},
        "UTG+1 整體 Fold: 8.4%\nUTG+1 整體 Call: 91.6%\n"
        "【UTG+1 A♦8♦（A8s）】\n"
        "Exact combo 在此 solver node 沒有可用的 range／strategy",
    )
    bad = audit_evidence_answer(
        "A8s 類別平均主要 call 91.6%，但 A♦8♦ 無法可靠判定。",
        bundle, ["E2.1", "E2.2", "E2.3"], require_refs=True,
    )
    assert "hand-class action attributed" in " | ".join(bad.violations)

    local = EvidenceBundle()
    local.add_text(
        "query_gto", {},
        "【BTN A9s】\nRange 頻率 80%\n策略:\nCall 82%\nRaise 18%",
    )
    good = audit_evidence_answer(
        "A9s 主要 call 82%。", local, ["E1.1", "E1.4"], require_refs=True,
    )
    assert good.ok, str(good.violations)


@pytest.mark.parametrize("hand, evidence, claim, violation, allowed", [
    (
        "hero=SB 3h2h; taken=F",
        "3♥2♥：在 GTO 中此線極少出現（頻率近 0），數據參考性低",
        "3♥2♥ 實戰 fold 是合理的。", "unavailable exact combo",
        "3♥2♥ 實戰選擇 fold，但現有資料無法判定正確或錯誤。",
    ),
    (
        "hero=UTG+1 Ad8d",
        "對手採取 all-in 後的 action-conditioned range：overpair 29%",
        "A♦8♦ 在這裡 solver 指定 fold。", "exact combo action", None,
    ),
    (
        "decision flop#1: taken=R1; actions_before=X\n"
        "decision flop#2: taken=RAI; actions_before=X-R1-R3.75",
        "9♥2♥：solver 動作跟注 100%",
        "check-raise 到 1bb 後應該跟注。", "action-line label", None,
    ),
    (
        "hero=SB 3h2h\ndecision river#2: taken=F; actions_before=X-R4; facing_villain_action=bet_to_4bb",
        "3♥2♥：在 GTO 中此線極少出現（頻率近 0）",
        "3♥2♥ 面對 river 加注至 4bb 無法可靠判定。", "facing action semantics",
        "3♥2♥ 面對 river 下注 4bb 無法可靠判定。",
    ),
], ids=["zero-reach", "villain-only", "check-raise", "bet-vs-raise"])
def test_verdict_requires_evidence_for_the_actual_hand_and_action(hand, evidence, claim, violation, allowed):
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, hand)
    bundle.add_text("query_coach_facts", {}, evidence)
    audit = audit_evidence_answer(claim, bundle, ["E2.1"], require_refs=True)
    assert any(violation in error for error in audit.violations)
    if allowed:
        assert audit_evidence_answer(allowed, bundle, ["E2.1"], require_refs=True).ok


@pytest.mark.parametrize("claim", [
    "A♣7♣ equity 80%，因此被分配進下注策略。",
    "這手 equity 80%，同時有改善空間；因此能進入下注 range。",
])
def test_raw_equity_alone_cannot_explain_a_bet(claim):
    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hero=CO Ac7c")
    bundle.add_text("query_coach_facts", {}, "A♣7♣：equity 80%、percentile 94%\nsolver 動作：下注 87% | 過牌 12%")
    audit = audit_evidence_answer(claim, bundle, ["E2.1", "E2.2"], require_refs=True)
    assert any("raw equity" in error for error in audit.violations)


@pytest.mark.integration
def test_compact_evidence_context_labels_facing_villain_action():
    """The GPT context carries deterministic bet/raise semantics, not raw R only."""
    from src.coach.context import compact_evidence

    context = {
        "hero_position": "SB",
        "hero_hand": "32s",
        "hand": {"hero_position": "SB", "hero_hand": "3h2h", "effective_bb": 30},
        "hero_spots": [{
            "street": "river", "taken_code": "F", "action_desc": "fold",
            "params": {"river_actions": "X-R4"},
            "street_actions_before_hero": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R", "size": 4},
            ],
        }],
        "solutions": [{"game": {"board": "9c7h4c2sKh"}}],
        "street_states": {"river": {"board": "9c7h4c2sKh"}},
        "final_actions": {"river_actions": "X-R4-F"},
    }
    text = compact_evidence(context, "H-test")
    assert "facing_villain_action=bet_to_4bb" in text


def test_evidence_safe_fallback_shows_tool_facts_not_internal_context():
    """A failed narrator degrades to useful facts, not hand_id/gametype internals."""
    from src.coach.evidence import EvidenceBundle, render_safe_fallback

    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hand_id=H1\ngametype=MTTGeneral")
    bundle.add_text("query_gto", {}, "BTN call 61%")
    answer = render_safe_fallback(bundle)
    assert "BTN call 61%" in answer
    assert "hand_id" not in answer


def test_range_fallback_returns_coach_summary_not_complete_hand_list():
    """A verifier fallback must stay readable instead of dumping the artifact."""
    from src.coach.evidence import EvidenceBundle, render_safe_fallback

    bundle = EvidenceBundle()
    bundle.add_text("current_hand", {}, "hand_id=H3874\nHero=UTG KTs")
    bundle.add_text(
        "query_gto",
        {"street": "preflop", "position": "UTG", "hand": "KTs",
         "include_range": True},
        "【UTG 在 Preflop 的策略分佈】\n"
        "All-in（97 combos）:\n  55+, A8s+, ATo+, KTs+, KQo\n"
        "Raise（29 combos）:\n  AA(20%), A5s(30%)\n"
        "Limp（93 combos）:\n  22-44, A2s-A7s\n"
        "Fold（1107 combos）:\n  其餘範圍\n"
        "【UTG KTs】\n  Fold 100%",
    )

    answer = render_safe_fallback(bundle)

    assert "教練摘要" in answer
    assert "All-in（97 combos）" in answer
    assert "Fold（1107 combos）" in answer
    assert "55+, A8s+, ATo+, KTs+, KQo" not in answer
    assert "完整 solver 範圍" not in answer


def test_exhaustive_range_text_is_reduced_to_representative_examples():
    from src.coach.evidence import suppress_exhaustive_hand_lists

    answer = suppress_exhaustive_hand_lists(
        "同花 (4 combos, 7%): AJs(33%), A9s(14%), QJs(74%), Q9s(22%), "
        "Q8s(34%), Q7s(5%), Q6s(0%), Q5s(3%)"
    )

    assert "同花 (4 combos, 7%)" in answer
    assert "代表如" in answer
    assert "Q7s" not in answer
    assert "Q6s" not in answer
    assert "Q5s" not in answer


def test_telegram_output_boundary_does_not_rewrite_coaching_content():
    from src.telegram_bot.delivery import _format_for_telegram

    formatted = _format_for_telegram(
        "【BB 的策略分佈】\n"
        "同花: AJs, A9s, QJs, Q9s, Q8s, Q7s, Q6s, Q5s, Q4s, Q3s"
    )

    assert "AJs, A9s, QJs, Q9s" in formatted
    assert "Q7s" in formatted
    assert "Q3s" in formatted

    multiline = _format_for_telegram(
        "同花: AJs, A9s\n順子: QJs, QJo\n兩對: ATs, KTs"
    )
    assert "AJs" in multiline
    assert "QJs" in multiline
    assert "QJo" in multiline
    assert "ATs" in multiline


def test_evidence_safe_fallback_hides_range_mix_when_exact_combo_is_unavailable():
    """A failed exact-combo narration must not expose range totals as advice."""
    from src.coach.evidence import EvidenceBundle, render_safe_fallback

    bundle = EvidenceBundle()
    bundle.add_text("evaluate_hand", {}, "A♦8♦ 在 turn 是中對")
    bundle.add_text(
        "query_coach_facts", {},
        "A♦8♦（A8s）：在 GTO 中此線極少出現（頻率近 0），數據參考性低",
    )
    bundle.add_text(
        "query_gto", {},
        "UTG+1 整體 Fold: 8.4%\nUTG+1 整體 Call: 91.6%\n"
        "Exact combo 在此 solver node 沒有可用的 range／strategy；"
        "不可用 hand-class 平均替代。",
    )
    answer = render_safe_fallback(bundle)
    assert "Exact combo" in answer
    assert "頻率近 0" in answer
    assert "中對" in answer
    assert "91.6%" not in answer
    assert "8.4%" not in answer


def test_evidence_safe_fallback_prioritizes_causal_facts_over_titles():
    """Even a failed narrator leaves a compact learnable evidence card."""
    from src.coach.evidence import EvidenceBundle, render_safe_fallback

    bundle = EvidenceBundle()
    bundle.add_text(
        "query_coach_facts", {},
        "CO 在 turn 的 solver 決策數據：\n"
        "A6s：equity 15%\n"
        "solver 動作：加注 54% | 棄牌 42% | 跟注 2%\n"
        "Hero range 角色：range 底端的A高，卡順聽牌\n"
        "因果優先序：mixed strategy；次要機制：range 頂端厚度",
    )
    answer = render_safe_fallback(bundle)
    assert "solver 動作" in answer
    assert "因果優先序" in answer
    assert "solver 決策數據：" not in answer


def test_coach_term_normalizer_expands_flush_draw_shorthand_safely():
    """花聽牌 becomes 同花聽牌 without corrupting 梅花聽牌."""
    from src.coach.prompts import _normalize_terms

    assert _normalize_terms("堅果花聽牌") == "堅果同花聽牌"
    assert _normalize_terms("梅花聽牌") == "梅花聽牌"


def test_coach_term_normalizer_canonicalizes_legacy_card_emoji():
    """LLM glyph variants must not leak past the Telegram output boundary."""
    from src.coach.prompts import _normalize_terms

    old = "BB Q♠7♠ 面對 A♦K♣；另一組是 J♥T♥。"
    canonical = "BB Q♠️7♠️ 面對 A🔷K☘️；另一組是 J♥️T♥️。"

    assert _normalize_terms(old) == canonical
    assert _normalize_terms(canonical) == canonical, "normalization is idempotent"
    assert _normalize_terms("Q7s、AKo、AA") == "Q7s、AKo、AA", "169 hand classes remain machine-readable"


def test_h3874_coach_normalizer_repairs_impossible_emoji_hand_class():
    """Two exact-card glyphs followed by s/o are a malformed 169 class."""
    from src.coach.evidence import display_exact_cards

    assert display_exact_cards("UTG K♠️T♠️o 在 12bb fold") == "UTG KTo 在 12bb fold"
    assert display_exact_cards("UTG K♠️T♠️s 在 12bb fold") == "UTG KTs 在 12bb fold"


def test_coach_term_normalizer_removes_scope_boilerplate_but_keeps_low_reach():
    """A useful low-reach warning must not end in generic node boilerplate."""
    from src.coach.prompts import _normalize_terms

    text = (
        "注意此 combo 是沿前街低頻路線才少量到達，"
        "結論只限這個深度、牌面與 action line。"
    )
    normalized = _normalize_terms(text)
    assert normalized == "注意此 combo 是沿前街低頻路線才少量到達。"
    assert "action line" not in normalized


def test_evidence_audit_checks_emoji_board_suits():
    """T♥ in evidence cannot silently become T♠ in Telegram prose."""
    bundle = EvidenceBundle()
    bundle.add_text("query_gto", {}, "board=Th9c2c；9h2h 是兩對")
    audit = audit_evidence_answer(
        "9♥2♥ 在 T♠9♣2♣ 是兩對。", bundle, ["E1.1"], require_refs=True,
    )
    assert not audit.ok
    assert "Ts" in " | ".join(audit.violations)


def test_evidence_display_formats_exact_cards_but_not_hand_classes():
    """The user sees suit glyphs while A9s/QQ remain solver hand classes."""
    from src.coach.evidence import display_exact_cards

    answer = display_exact_cards("Hero Ad9d 在 Qs9c5d2c；class A9s，pair QQ")
    assert "A🔷" in answer
    assert "Q♠️9☘️5🔷2☘️" in answer
    assert "A9s" in answer
    assert "QQ" in answer
