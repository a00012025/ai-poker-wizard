"""Tool schemas, session context and card display."""

import pytest


def test_coach_tool_registry_translates_provider_neutral_schemas_for_openai():
    """The GPT tool registry preserves every solver tool with JSON Schema types."""
    from src.coach.tools import coach_tool_specs

    specs = {spec.name: spec for spec in coach_tool_specs(False)}
    assert {"query_coach_facts", "query_gto", "query_next_actions", "evaluate_hand"} <= specs.keys()
    tool = specs["query_gto"].as_openai_tool()
    assert tool["type"] == "function"
    assert tool["parameters"]["type"] == "object"
    assert tool["parameters"]["properties"]["street"]["type"] == "string"

    db_specs = {spec.name for spec in coach_tool_specs(True)}
    assert {
        "lookup_hand", "get_training_plan", "get_progress",
        "query_ledger_summary", "query_ledger_hands",
    }.issubset(db_specs), "GPT follow-ups must retain every ledger/session tool"


@pytest.mark.integration
def test_compact_evidence_context_labels_facing_villain_action():
    """The GPT context carries deterministic bet/raise semantics, not raw R only."""
    from src.coach.context import compact_evidence

    context = {
        "hero_position": "SB",
        "hero_hand": "32s",
        "hand": {"hero_position": "SB", "hero_hand": "3h2h", "effective_bb": 30},
        "hero_spots": [{"street": "river"}, {
            "street": "river", "taken_code": "F", "action_desc": "fold",
            "params": {"river_actions": "X-R4"},
            "street_actions_before_hero": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R", "size": 4},
            ],
        }],
        "solutions": [None, {"game": {"board": "9c7h4c2sKh"}}],
        "street_states": {"river": {"board": "9c7h4c2sKh"}},
        "final_actions": {"river_actions": "X-R4-F"},
    }
    text = compact_evidence(context, "H-test")
    assert "decision river#2" in text and "decision river#1" not in text
    assert "facing_villain_action=bet_to_4bb" in text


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


@pytest.mark.parametrize("text", [
    "同花: AJs, A9s, QJs, Q9s, Q8s, Q7s, Q6s, Q5s, Q4s, Q3s",
    "同花: AJs, A9s\n順子: QJs, QJo\n兩對: ATs, KTs",
])
def test_telegram_preserves_all_hand_examples(text):
    from src.telegram_bot.delivery import _format_for_telegram

    assert text in _format_for_telegram(text)


@pytest.mark.parametrize("text,expected", [
    ("堅果花聽牌", "堅果同花聽牌"),
    ("梅花聽牌", "梅花聽牌"),
    ("Q♠7♠ A♦K♣ J♥T♥", "Q♠️7♠️ A🔷K☘️ J♥️T♥️"),
    ("Q7s、AKo、AA", "Q7s、AKo、AA"),
    ("沿前街低頻路線才少量到達，結論只限這個深度、牌面與 action line。", "沿前街低頻路線才少量到達，結論只限這個深度、牌面與 action line。"),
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
