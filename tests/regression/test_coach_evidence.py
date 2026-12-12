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


@pytest.mark.parametrize("fact,claim,violation", [
    ("BTN 頂對 40%；KQs check 80%", "BTN 用 AA 下注 73%。", "AA"),
    ("此節點沒有可量化頻率", "對手會棄牌 73%。", "73%"),
    ("solver 動作：下注1.5 80%", "面對 1.3 的下注，這手跟注。", "action number"),
    ("HJ 的 90–100% equity 頂端區域較多；這不是 literal nuts",
     "所以 HJ 有 nut advantage、這手是 nuts。", "literal nuts"),
    ("92s：equity 74%；solver 動作：跟注 100%", "這手 EV 最高的路線是跟注。", "EV ranking"),
    ("Exact combo 沒有可用策略", "這手實戰 fold 正確。", "unavailable exact combo"),
    ("board=Th9c2c；9h2h 是兩對", "9♥2♥ 在 T♠9♣2♣ 是兩對。", "Ts"),
])
def test_evidence_rejects_unsupported_claim(fact, claim, violation):
    bundle = EvidenceBundle()
    bundle.add_text("query_coach_facts", {}, fact)
    audit = audit_evidence_answer(claim, bundle, ["E1.1"], require_refs=True)
    assert not audit.ok and any(violation in error for error in audit.violations)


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


@pytest.mark.parametrize("text,expected", [
    ("堅果花聽牌", "堅果同花聽牌"),
    ("梅花聽牌", "梅花聽牌"),
    ("Q♠7♠ A♦K♣ J♥T♥", "Q♠️7♠️ A🔷K☘️ J♥️T♥️"),
    ("Q7s、AKo、AA", "Q7s、AKo、AA"),
    ("沿前街低頻路線才少量到達，結論只限這個深度、牌面與 action line。", "沿前街低頻路線才少量到達。"),
])
def test_normalize_terms_preserves_card_classes_and_warnings(text, expected):
    from src.coach.prompts import _normalize_terms

    assert _normalize_terms(text) == _normalize_terms(expected) == expected


@pytest.mark.parametrize("text,expected", [
    ("K♠️T♠️o", "KTo"), ("K♠️T♠️s", "KTs"),
    ("Ad9d 在 Qs9c5d2c；A9s、QQ", "A🔷9🔷 在 Q♠️9☘️5🔷2☘️；A9s、QQ"),
])
def test_display_distinguishes_combos_from_hand_classes(text, expected):
    from src.coach.evidence import display_exact_cards

    assert display_exact_cards(text) == expected


def test_explanatory_language_can_describe_board_texture_without_new_facts():
    bundle = EvidenceBundle()
    bundle.add_text("query_gto", {}, "board=7h5c4c；A7s 下注 87%")
    audit = audit_evidence_answer("這是濕潤牌面，A7s 下注 87%。", bundle, ["E1.1"], require_refs=True)
    assert audit.ok, audit.violations
