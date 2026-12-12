"""Teaching focus, grounded verdicts and fallback answers."""

import json

import pytest

import coach_teaching as ct
from coach_decisions import render_decision_evidence
import coach_ranges as ranges
import coach_responses as responses
import gto_formatter as gf
from regression_tests.harness import SCRIPTS_DIR
from regression_tests.coach_fixtures import (
    response_solution,
    _aa_two_tone_suit_solution,
    _live_qdjd_turn_jam_context,
    _h3818_like_context,
    _low_spr_88_context,
    _h3840_showdown_value_context,
    _h3841_mistake_focus_context,
    _value_size_context,
    _h3835_multi_decision_context,
    _h3855_range_job_context,
    _pure_aggression_after_check_context,
)


def test_live_qdjd_turn_jam_names_both_ranges_and_calling_math():
    """The coach must explain HJ's actual jam, not CO's unrelated range."""
    digest = ct.build_teaching_digest(_live_qdjd_turn_jam_context())
    decision = digest["decisions"][0]
    facing = decision["facing_action_range"]
    assert (facing["actor"], facing["street"], facing["action_label"]) == ("HJ", "turn", "all-in")
    assert [row["hand_class"] for row in facing["representative_classes"][:4]] == ["77", "99", "A8s", "A2s"]
    assert "三條" in [row["label"] for row in facing["main_categories"]]
    assert "堅果同花聽牌" in [row["label"] for row in facing["draw_categories"]]

    math = decision["allin_calling_math"]
    assert math["required_equity"] == 0.32
    assert math["combo_equity"] == 0.263
    assert not math["has_enough_equity"]

    fallback = ct.render_fallback(digest)
    assert all(token in fallback for token in ("HJ", "CO", "QdJd", "32%", "26%"))
    audit = ct.audit_draft(fallback, digest)
    assert audit.ok, f"{audit.violations}: {fallback}"


def _digest_with_responses(context):
    def load(params):
        return context["responses"][params.get("turn_actions") or params["flop_actions"]]

    return ct.build_teaching_digest(context, response_loader=load)


def test_h3855_coaching_explains_action_jobs_and_check_tradeoff():
    """H3855: replace frequency narration with grounded range/action reasons."""
    digest = _digest_with_responses(_h3855_range_job_context())
    assert [row["street"] for row in digest["decisions"]] == ["flop", "turn"]

    flop, turn = digest["decisions"]
    assert flop["action_range_profile"]["shape"] == "merged"
    assert flop["aggression_job"]["combo_job"] == "semi_bluff"
    assert flop["aggression_job"]["value_targets"] == []
    assert "JJ" in flop["aggression_job"]["bluff_targets"]
    assert "JJ" in flop["aggression_job"]["indifferent_targets"]
    assert flop["causal_mechanisms"][0]["id"] == "grounded_aggression_job"

    assert turn["action_range_profile"]["shape"] == "polar"
    assert turn["action_range_profile"]["value_threshold"] == "兩對、set 為主要價值端"
    assert turn["aggression_job"]["combo_job"] == "hybrid"
    assert "JJ" in turn["aggression_job"]["value_targets"]
    assert "KK" in turn["aggression_job"]["bluff_targets"]
    assert "KTs" in turn["aggression_job"]["protection_targets"]
    assert "AJo" in turn["aggression_job"]["indifferent_targets"]
    assert turn["check_story"]["free_card"]
    assert turn["causal_mechanisms"][0]["id"] == "grounded_check_job"

    fallback = ct.render_fallback(digest)
    assert "*Flop*" in fallback
    assert "*Turn*" in fallback
    assert "merged／線性" in fallback
    fallback_audit = ct.audit_draft(fallback, digest)
    assert fallback_audit.ok, fallback_audit.violations


def test_coach_teaching_ignores_numerical_noise_in_better_hand_folds():
    """A microscopic solver fold must not become 'the straight folds'."""
    bucket = {
        "share": 0.0000087,
        "mass": 0.0057,
        "classes": [{"hand_class": "86o", "mass": 0.0030}],
        "categories": [{"label": "順子", "mass": 0.0038}],
    }
    assert responses._target_names(bucket) == []


def test_coach_teaching_names_non_flush_air_folds_separately():
    """Flop protection wording distinguishes folding air from flush draws."""
    decision = {
        "opponent_response_profile": {
            "actor": "BB",
            "targets": {"folds_worse_with_equity": {"categories": [
                {"category": "no_made_hand", "label": "未成牌"},
                {"category": "ace_high", "label": "A 高"},
                {"category": "king_high", "label": "K 高"},
            ]}},
            "indifferent": {},
            "unpaired_response": {
                "non_flush": {"mass": 100, "fold": 0.70},
                "flush_draw": {"mass": 20, "continue": 0.70, "raise": 0.10},
            },
        },
        "hero_role": {"made_hand": "overpair", "live_draws": []},
    }
    story = responses._aggression_job_story(decision)
    assert "沒有同花聽牌的未成牌、A 高與 K 高" in story["fold_pressure_summary"]
    assert "同花聽牌則多數繼續" in story["interpretation"]


def test_coach_teaching_surfaces_two_tone_pair_suit_selector():
    """A material AA suit split becomes a cautious, grounded coaching fact."""
    solution, player_info = _aa_two_tone_suit_solution()
    story = ranges.same_class_suit_story(solution, player_info, "AsAh")
    assert story is not None
    assert story["suit_card"] == "Ad"
    assert story["with_suit_aggression"] > 0.85
    assert story["without_suit_aggression"] < 0.20
    assert not story["hero_has_suit_card"]
    assert "雙方塊同花聽牌" in story["interpretation"]
    assert "後門 A-high 同花潛力" in story["interpretation"]


def test_pure_solver_bet_after_check_is_range_context_and_never_justifies_check():
    """H3856: a zero-frequency check cannot receive a fabricated check story."""
    digest = _digest_with_responses(_pure_aggression_after_check_context())
    decision = digest["decisions"][0]
    assert decision["actual_action"]["code"] == "X"
    assert decision["actual_action"]["frequency"] == 0.0
    assert decision["preferred_action"]["code"] == "R15.85"
    assert decision["preferred_action"]["frequency"] == 1.0
    assert decision["check_story"] is None
    assert decision["aggressive_branch_is_preferred"]
    assert not decision["aggression_job"]["is_alternative"]
    assert decision["causal_mechanisms"][0]["id"] == "grounded_aggression_job"


    fallback = ct.render_fallback(digest)
    assert all(token in fallback for token in ("Turn", "50%", "QdJd", "JJ", "87s", "value"))
    assert {"JJ", "87s"} <= set(decision["aggression_job"]["value_targets"])
    assert "過牌的理由" not in fallback
    assert "免費保留" not in fallback
    assert ct.audit_draft(fallback, digest).ok, fallback


def test_raise_facing_bet_names_protection_and_indifferent_targets():
    """A raise over a bet explains which worse-equity hands are denied."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "RAI"
    response = response_solution("SB", "Js9h3c", [
        ("AsKd", 1.0, "ace_high", "no_draw", {"F": 1.0}),
        ("QhTh", 1.0, "king_high", "oesd", {"F": 0.5, "C": 0.5}),
        ("JcTc", 1.0, "top_pair", "no_draw", {"C": 1.0}),
    ], {"F": 0.5, "C": 0.5})
    digest = ct.build_teaching_digest(context, response_loader=lambda params: response)
    decision = digest["decisions"][0]
    job = decision["aggression_job"]
    assert job["combo_job"] == "hybrid"
    assert not job["is_alternative"]
    assert "AKo" in job["protection_targets"]
    assert "QTs" in job["protection_targets"]
    assert "QTs" in job["value_targets"]
    assert "QTs" in job["indifferent_targets"]


def test_coach_teaching_h3835_covers_decisions_in_action_order():
    """Every Hero decision is explained in order; deeper teaching stays selective."""
    context = _h3835_multi_decision_context()
    digest = ct.build_teaching_digest(context)
    decisions = digest["all_decisions"]
    assert [row["coverage_label"] for row in decisions] == [
        "Preflop", "Flop ①", "Flop ②", "Turn", "River",
    ]
    assert [row["actual_action"]["code"] for row in decisions] == ["C", "X", "R5", "R7", "RAI"]
    assert [row["ev_loss_bb"] for row in decisions] == [0.0] * 5
    assert len(digest["decisions"]) == 2, "correct hands may offer two teaching candidates"
    fallback = ct.render_fallback(digest)
    positions = [fallback.index(f"{row['coverage_label']}：") for row in digest["all_decisions"]]
    assert positions == sorted(positions), "fallback should follow the action line"
    fallback_audit = ct.audit_draft(fallback, digest)
    assert fallback_audit.ok, str(fallback_audit.violations)


def test_correct_check_raise_node_beats_bare_check_for_coaching_focus():
    """A check-raise must outrank the bare check earlier on the same street."""
    context = _h3835_multi_decision_context()
    context["hero_spots"] = context["hero_spots"][:4]
    context["solutions"] = context["solutions"][:4]

    digest = ct.build_teaching_digest(context)

    assert [row["coverage_label"] for row in digest["decisions"]] == ["Flop ②", "Turn"], (
        "flop response raise and turn bet should replace the bare flop check"
    )
    assert digest["decisions"][0]["actual_action"]["code"] == "R5"


def test_coach_teaching_h3841_focuses_on_mistake_and_explains_equity_source():
    """H3841: the missed turn shove, not a correct flop, owns the explanation."""
    digest = ct.build_teaching_digest(_h3841_mistake_focus_context())
    assert [row["coverage_label"] for row in digest["decisions"]] == ["Turn"]
    decision = digest["decisions"][0]
    assert decision["preferred_action"]["code"] == "RAI"
    assert decision["hero_role"]["made_hand"] == "no_made_hand"
    assert "同花聽牌" in decision["hero_role"]["draw_summary"]
    assert "卡順聽牌" in decision["hero_role"]["draw_summary"]
    assert decision.get("draw_aggression") is not None
    assert decision["causal_mechanisms"][0]["id"] == "draw_equity_aggressive_allocation"


    fallback = ct.render_fallback(digest)
    assert "同花聽牌" in fallback
    assert "卡順聽牌" in fallback
    assert "未成牌" in fallback
    assert "all-in" in fallback
    assert "Flop：check 正確" in fallback
    fallback_audit = ct.audit_draft(fallback, digest)
    assert fallback_audit.ok, str(fallback_audit.violations)


def test_coach_teaching_h3840_explains_showdown_value_against_draws():
    """H3840: bottom pair calls because it still leads verified unmade draws."""
    digest = ct.build_teaching_digest(_h3840_showdown_value_context())
    decision = digest["decisions"][0]
    showdown = decision.get("showdown_value")
    assert showdown is not None
    assert showdown["unpaired_draw_share"] >= 0.30
    assert "卡順聽牌" in showdown["draw_labels"]
    assert "兩頭順子聽牌" in showdown["draw_labels"]
    assert decision["causal_mechanisms"][0]["id"] == "made_hand_showdown_buffer"

    fallback = ct.render_fallback(digest)
    assert "仍領先" in fallback
    assert "未成牌" in fallback
    assert "順" in fallback
    assert "不需要領先整個下注 range" in fallback
    assert ct.audit_draft(fallback, digest).ok


def test_coach_teaching_keeps_off_tree_hero_decision_visible_and_neutral():
    """A 0%-reach Hero action is still a decision, but has no EV verdict."""
    context = _h3835_multi_decision_context()
    hero_idx = gf.combo_index_for_hand("9c3c")
    turn_solution = context["solutions"][3]
    turn_solution["players_info"][0]["range"][hero_idx] = 0.0

    digest = ct.build_teaching_digest(context)
    assert len(digest["all_decisions"]) == 5
    turn = digest["all_decisions"][3]
    assert turn["coverage_label"] == "Turn"
    assert turn.get("off_tree"), "Turn must be represented as off-tree"
    assert "無法判定對錯" in turn["coverage_verdict"]

    fallback = ct.render_fallback(digest)
    assert "Turn" in fallback
    assert "off-tree" in fallback
    assert "無法判定對錯" in fallback
    assert ct.audit_draft(fallback, digest).ok

    freeform_misgrade = "轉牌 all-in 正確，整手打得很好；river 的混合策略也可以接受。"
    misgrade_audit = ct.audit_draft(freeform_misgrade, digest)
    assert "off-tree decision graded turn" in misgrade_audit.violations


def test_coach_teaching_h3818_keeps_range_and_blocker_roles_separate():
    """H3818 shape: nut-region capacity is primary; negative blocker stays secondary."""
    digest = ct.build_teaching_digest(_h3818_like_context())
    decision = digest["decisions"][0]
    assert decision["hero_role"]["range_band"] == "range 底端"
    assert decision["hero_role"]["made_hand_label"] == "未成牌"
    assert decision["blocker"]["direction"] == "unfavorable"
    assert decision["blocker"]["same_class_suit_sensitivity"] == "high"
    assert decision["causal_mechanisms"][0]["id"] == "strong_hand_structure"
    assert decision["size_structure"] is not None, "larger size is more polarized"

    assert not ct.audit_draft("QdJs blocks JT nuts。", digest).ok


def test_coach_teaching_low_spr_vulnerable_pair_selects_equity_denial():
    """Low-SPR 88: range-EQ deficit is a guardrail; denial explains the jam."""
    digest = ct.build_teaching_digest(_low_spr_88_context())
    decision = digest["decisions"][0]
    assert decision["hero_role"]["made_hand"] == "third_pair"
    assert decision["preferred_action"]["code"] == "RAI"
    assert decision["range_equity"]["use"] == "prevents_bad_inference"
    assert decision["equity_denial"] is not None
    assert decision["equity_denial"]["effective_spr"] < 0.4
    assert decision["causal_mechanisms"][0]["id"] == "low_spr_equity_denial"
    assert decision["causal_mechanisms"][0]["evidence_tier"] == "B_within_node_structure"
    assert "半詐唬" in decision["causal_mechanisms"][0]["forbidden_inferences"]
    assert decision["node_context"]["hero_preflop_role"] == "caller"
    assert decision["node_context"]["villain_preflop_role"] == "3bettor"
    assert decision["node_context"]["hero_relative_position"] == "IP"


def test_coach_teaching_normalizes_gtow_fullhouse_alias():
    """GTOW's fullhouse spelling participates in Chinese labels and polar sizing."""
    player_info = {
        "hand_categories": [{
            "name": "fullhouse", "index": 0, "total_frequency": 0.25,
            "actions_total_combos": {"RAI": 10},
        }],
    }
    assert ranges._category_shares(player_info) == {"full_house": 0.25}
    assert ranges.action_composition(player_info, "RAI") == {"full_house": 1.0}
    assert ranges.MADE_ZH[ranges.normalize_category("fullhouse")] == "葫蘆"


@pytest.mark.integration
def test_coach_teaching_advanced_equity_buckets_quantify_range_and_size_shape():
    """Advanced buckets expose top-end ownership and relative size polarization."""
    def buckets(top, strong, middle, weak):
        return [
            {"name": "hands_90_100", "total_frequency": top},
            {"name": "hands_80_90", "total_frequency": strong},
            {"name": "hands_70_80", "total_frequency": 0.0},
            {"name": "hands_60_70", "total_frequency": middle / 2},
            {"name": "hands_50_60", "total_frequency": middle / 2},
            {"name": "hands_25_50", "total_frequency": weak / 2},
            {"name": "hands_0_25", "total_frequency": weak / 2},
        ]

    hero = {"equity_buckets_advanced": buckets(0.12, 0.28, 0.30, 0.30)}
    villain = {"equity_buckets_advanced": buckets(0.03, 0.17, 0.40, 0.40)}
    structure = ranges.range_structure("HJ", "BB", hero, villain)
    assert structure is not None
    assert structure["nut_region"]["owner"] == "HJ"
    assert structure["nut_region"]["label"] == "90–100% equity 頂端區域"
    assert structure["nut_region"]["gap"] > 0.08

    solution = {
        "action_solutions": [
            {
                "action": {"code": "R2", "betsize_by_pot": 0.25},
                "total_frequency": 0.60,
                "equity_buckets_advanced": buckets(0.05, 0.20, 0.50, 0.25),
            },
            {
                "action": {"code": "R8", "betsize_by_pot": 1.00},
                "total_frequency": 0.20,
                "equity_buckets_advanced": buckets(0.20, 0.20, 0.15, 0.45),
            },
        ],
    }
    size = ranges.size_structure(solution, {"hand_categories": []})
    assert size is not None
    assert size["evidence_source"] == "advanced_equity_buckets"
    assert size["larger_profile"]["strong"] > size["smaller_profile"]["strong"]
    assert size["larger_profile"]["weak"] > size["smaller_profile"]["weak"]
    assert size["larger_profile"]["middle"] < size["smaller_profile"]["middle"]

    import coach_causal_rules as rules

    mechanisms = rules.select_causal_mechanisms({
        "range_plan": {
            "facing_bet": False,
            "frequencies": {"X": 0.5},
            "strength": "mixed",
        },
        "range_evidence": [],
        "range_equity": {"use": "omit"},
        "range_structure": structure,
    })
    assert mechanisms[-1]["id"] == "top_equity_region_structure"

    conflicting = dict(structure)
    conflicting["strong_region"] = dict(structure["strong_region"], owner="BB")
    assert not rules._aligned_top_equity_structure({"range_structure": conflicting})


def test_coach_teaching_blocker_frequency_delta_keeps_opponent_card_semantics():
    """Per-card action deltas are conditional on Villain's card, not Hero's hand."""
    solution = {
        "blockers_frequencies": [
            {
                "card": "As",
                "actions": [
                    {"action": "X", "frequency": 0.04},
                    {"action": "R2", "frequency": -0.03},
                ],
            },
            {
                "card": "Qh",
                "actions": [
                    {"action": "X", "frequency": -0.01},
                    {"action": "R2", "frequency": 0.02},
                ],
            },
        ],
    }
    effects = ranges.opponent_card_action_effects(solution, "R2")
    assert effects is not None
    assert effects["semantics"] == "conditional_on_villain_card"
    assert effects["action_code"] == "R2"
    assert effects["largest_effects"][0]["card"] == "As"
    assert effects["largest_effects"][0]["direction"] == "decrease"
    assert effects["largest_effects"][0]["delta"] < 0
    assert "不可解讀成 Hero 手牌" in effects["scope"]


def test_coach_teaching_value_size_uses_exact_class_allocation_without_polar_claim():
    """A pure 44 jam supports class allocation, not invented range polarization."""
    digest = ct.build_teaching_digest(_value_size_context())
    decision = digest["decisions"][0]
    assert decision["hero_role"]["made_hand"] == "full_house"
    assert decision["preferred_action"]["code"] == "RAI"
    assert decision["size_choice"] is not None
    assert decision["size_choice"]["combo_count"] == 3
    assert decision["causal_mechanisms"][0]["id"] == "exact_class_size_allocation"
    assert decision["size_structure"] is None

    fallback = ct.render_fallback(digest)
    assert "同類手牌的尺寸分配" in fallback
    assert "更極化" not in fallback
    fallback_audit = ct.audit_draft(fallback, digest)
    assert fallback_audit.ok, str(fallback_audit.violations)


def test_coach_teaching_fallback_is_short_and_teachable():
    """Audit fallback: selective natural coaching, no raw internal dump."""
    digest = ct.build_teaching_digest(_h3818_like_context())
    answer = ct.render_fallback(digest)
    assert "River bet 58% pot 正確" in answer
    assert "*核心判斷*" not in answer
    assert "*你要記得*" not in answer
    assert "同花" in answer
    assert "percentile" not in answer
    assert "removal" not in answer
    assert "JT" not in answer

    digest["decisions"][0]["blocker"] = None
    digest["decisions"][0]["drivers"]["primary"] = "Hero 這個 combo 的 range 角色與 EV"
    no_blocker_answer = ct.render_fallback(digest)
    assert "blocker" not in no_blocker_answer


def test_coach_teaching_distinguishes_actual_size_from_solver_bucket():
    """A 38% real bet mapped to 58% must retain both labels in coaching."""
    context = _h3818_like_context()
    context["hero_spots"][0]["actual_pot_pct"] = 0.38
    digest = ct.build_teaching_digest(context)
    decision = digest["decisions"][0]

    action = decision["actual_action"]
    assert action["actual_pot_ratio"] == pytest.approx(0.38)
    assert round(action["pot_ratio"] * 100) == 58
    fallback = ct.render_fallback(digest)
    assert fallback.index("38%") < fallback.index("58%")
    audit = ct.audit_draft(fallback, digest)
    assert audit.ok, str(audit.violations)


def test_coach_teaching_keeps_low_reach_node_with_caveat():
    """Low-reach river: keep useful node facts, but downgrade confidence."""
    context = _h3818_like_context()
    idx = gf.combo_index_for_hand("QdJs")
    context["solutions"][0]["players_info"][0]["range"][idx] = 0.0035
    digest = ct.build_teaching_digest(context)
    assert digest["confidence"] == "medium"
    assert digest["decisions"][0]["confidence"] == "medium"
    assert "少量到達" in digest["decisions"][0]["scope"]


    fallback = ct.render_fallback(digest)
    assert "少量到達" in fallback
    assert "River 是前街低頻線" not in fallback


def test_coach_teaching_ignores_zero_frequency_ev_noise():
    """Coach focus and loss must not use an action outside the solver mix."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "C"
    action_rows = context["solutions"][0]["action_solutions"]
    hero_idx = gf.combo_index_for_hand("8s8d")
    # Fold/call/RAI: all-in has an impossible high EV but is below the same
    # 1% in-mix floor used by the deviation grader.
    action_rows[0]["strategy"][hero_idx] = 0.33
    action_rows[0]["evs"][hero_idx] = -3.0
    action_rows[1]["strategy"][hero_idx] = 0.669
    action_rows[1]["evs"][hero_idx] = -2.62
    action_rows[2]["strategy"][hero_idx] = 0.001
    action_rows[2]["evs"][hero_idx] = 7.30

    digest = ct.build_teaching_digest(context)
    decision = digest["decisions"][0]
    assert decision["preferred_action"]["code"] == "C"
    assert decision["best_action_by_ev"]["code"] == "C"
    assert decision["ev_loss_bb"] == 0.0
    assert decision["equity_denial"] is None


def test_coach_teaching_card_parser_does_not_read_words_as_combos():
    """English prose such as 'exact combo' must not tokenize as AcTc."""
    digest = ct.build_teaching_digest(_low_spr_88_context())
    answer = (
        "*核心判斷*\nFlop fold 是明顯失誤。\n\n"
        "*為什麼*\n這個 exact combo 是脆弱第三對，低 SPR 下應 all-in。\n\n"
        "*你要記得*\n先看這個 combo 的 solver action；只適用目前 node。"
    )
    violations = ct.audit_draft(answer, digest).violations
    assert not violations


def test_coach_teaching_audit_ignores_followup_questions_not_claims():
    """Suggested questions may name hypotheticals; they are not coach claims."""
    digest = ct.build_teaching_digest(_low_spr_88_context())
    with_questions = ct.render_fallback(digest) + (
        "\n\n• 若 Hero 改拿 A♥️8♥️，策略會如何？"
        "\n• SB 哪些牌會面對 all-in 繼續？"
        "\n• 如果 turn 是 K☘️，range 會怎麼調整？"
    )
    audit = ct.audit_draft(with_questions, digest)
    assert audit.ok, str(audit.violations)


def test_coach_teaching_mixed_action_is_frequency_preference_not_error():
    """A meaningful fold/raise mix teaches allocation without reversing verdict."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "F"
    rows = context["solutions"][0]["action_solutions"]
    idx = gf.combo_index_for_hand("8s8d")
    rows[0]["strategy"][idx], rows[0]["evs"][idx] = 0.42, 0.0
    rows[1]["strategy"][idx], rows[1]["evs"][idx] = 0.02, -4.0
    rows[2]["strategy"][idx], rows[2]["evs"][idx] = 0.56, 8.0

    digest = ct.build_teaching_digest(context)
    decision = digest["decisions"][0]
    assert decision["ev_loss_bb"] == 0.0
    mix = decision["mix_strategy"]
    assert mix["actual_frequency"] == 0.42
    assert mix["preferred_frequency"] == 0.56
    assert mix["actual_label"] in mix["mixed_labels"]
    assert "exact_combo_mix" not in {row["id"] for row in decision["causal_mechanisms"]}
    fallback = ct.render_fallback(digest)
    assert "沒有實質 EV 損失" in fallback
    assert ct.audit_draft(fallback, digest).ok


@pytest.mark.integration
def test_followup_why_facts_include_guarded_removal_and_range_structure():
    """The GPT sees blocker/range facts, while the final prompt can stay concise."""
    import coach_facts as cf

    context = _h3818_like_context()
    facts = cf.fetch_followup_facts(
        cf.Ctx(question="river 為什麼這手可以下注？", hand_context=context),
        "why_action", street="river",
    )
    rendered = facts.render()
    assert "GTOW removal metrics" in rendered
    assert "value removal" in rendered
    assert "trash removal" in rendered
    assert "同 hand class 花色敏感度" in rendered
    assert "可辨認強牌類別" in rendered
    assert "HJ 的同花、set較多" in rendered


def test_followup_decision_renderer_labels_top_equity_as_proxy_not_nuts():
    """Advanced equity buckets quantify range tops without claiming literal nuts."""
    lines = render_decision_evidence({
        "hero_role": {}, "drivers": {}, "scope": "node only",
        "range_structure": {
            "nut_region": {
                "owner": "HJ", "label": "90–100% equity 頂端區域",
                "hero_share": 0.20, "villain_share": 0.10,
            },
            "strong_region": {},
        },
    })
    rendered = "\n".join(lines)
    assert "Range 強端 proxy" in rendered
    assert "不是 literal nuts" in rendered


@pytest.mark.integration
def test_followup_why_facts_include_low_spr_equity_denial_guardrail():
    """A vulnerable made-hand jam carries denial evidence, not a range-EQ shortcut."""
    import coach_facts as cf

    context = _low_spr_88_context()
    facts = cf.fetch_followup_facts(
        cf.Ctx(question="flop 為什麼這手要 all-in？", hand_context=context),
        "why_action", street="flop",
    )
    rendered = facts.render()
    assert "Equity denial" in rendered
    assert "脆弱成牌" in rendered
    assert "未成牌與聽牌" in rendered
    assert "Range equity gate=prevents_bad_inference" in rendered
    assert "range 劣勢不能直接翻譯成 fold" in rendered


def test_coach_teaching_audit_rejects_in_mix_action_called_error():
    """A selected solver-supported mix branch cannot be narrated as a leak."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "F"
    rows = context["solutions"][0]["action_solutions"]
    idx = gf.combo_index_for_hand("8s8d")
    rows[0]["strategy"][idx], rows[0]["evs"][idx] = 0.42, 0.0
    rows[1]["strategy"][idx], rows[1]["evs"][idx] = 0.02, -4.0
    rows[2]["strategy"][idx], rows[2]["evs"][idx] = 0.56, 8.0
    digest = ct.build_teaching_digest(context)
    answer = "Flop fold 是小錯誤；這個 combo 應該改用 all-in。"
    assert "verdict mismatch flop:in-mix-called-error" in ct.audit_draft(answer, digest).violations


def test_coach_teaching_low_ev_offmix_action_stays_offmix():
    """Negligible EV loss and solver support are separate deterministic facts."""
    context = _low_spr_88_context()
    context["hero_spots"][0]["taken_code"] = "C"
    rows = context["solutions"][0]["action_solutions"]
    idx = gf.combo_index_for_hand("8s8d")
    rows[0]["strategy"][idx], rows[0]["evs"][idx] = 0.0, -3.0
    rows[1]["strategy"][idx], rows[1]["evs"][idx] = 0.0, 7.99
    rows[2]["strategy"][idx], rows[2]["evs"][idx] = 1.0, 8.0
    digest = ct.build_teaching_digest(context)
    fallback = ct.render_fallback(digest)
    assert "不在可採信的 solver mix" in fallback
    unrelated_fold = fallback.replace(
        "\n\n",
        "\n\n這手第二對不該 fold。",
        1,
    )
    assert "verdict mismatch flop:in-mix-called-error" not in ct.audit_draft(unrelated_fold, digest).violations


def test_coach_audit_separates_prior_actions_from_later_turn_and_river_verdicts():
    """A chronological summary must not transfer earlier solver support to a bad call."""
    import copy
    digest = ct.build_teaching_digest(_h3835_multi_decision_context())
    decisions = digest["all_decisions"]
    turn_call = next(row for row in decisions if row["street"] == "turn")
    turn_check = copy.deepcopy(turn_call)
    turn_check["actual_action"].update(code="X", label="check", frequency=0.5)
    turn_check["ev_loss_pot"] = 0.0
    turn_check["coverage_label"] = "Turn ①"
    turn_call["actual_action"].update(code="C", label="call", frequency=0.0)
    turn_call["ev_loss_pot"] = 0.04
    turn_call["ev_loss_bb"] = 0.32
    turn_call["coverage_label"] = "Turn ②"
    decisions.insert(decisions.index(turn_call), turn_check)
    river = next(row for row in decisions if row["street"] == "river")
    river["off_tree"] = True

    good = (
        "這手要修正的是 Turn 面對下注後的跟注；"
        "前面的 call 與 check 都受 solver 支持，River 則沒有這手牌的策略對照。"
    )
    violations = ct.audit_draft(good, digest).violations
    assert "verdict mismatch turn:loss-called-correct" not in violations
    assert "off-tree decision graded river" not in violations

    numbered = ct.audit_draft(
        "Turn ①：check 正確，solver 最常用這個動作。"
        "Turn ②：call 有實質 EV 損失，應偏向 fold。"
        "River：check 屬 off-tree，這個 combo 0% 到達此節點，無法判定對錯。",
        digest,
    ).violations
    assert "verdict mismatch turn:loss-called-correct" not in numbered

    bad = ct.audit_draft("Turn 面對下注的 call 受到 solver 支持。River check 正確。", digest).violations
    assert "off-tree decision graded river" in bad
    contradictory_river = ct.audit_draft(
        "River check 正確，但沒有這手牌的策略對照。", digest,
    ).violations
    assert "off-tree decision graded river" in contradictory_river
    numbered_bad = ct.audit_draft("Turn ②：call 正確。", digest).violations
    assert "verdict mismatch turn:loss-called-correct" in numbered_bad


def test_h3931_fallback_keeps_scored_decisions_readable_when_model_fails():
    """A failed narrator must not collapse a scored hand to a data-warning line."""
    digest = json.loads(
        (SCRIPTS_DIR / "test_fixtures" / "coach_h3931_digest.json").read_text()
    )
    answer = ct.render_fallback(digest)
    assert "目前缺少可用的 exact-combo solver 對照" not in answer
    assert answer.count("*Turn*") == 1
    assert "0.32bb" in answer
    assert "fourth_pair" not in answer
    assert ct.audit_draft(answer, digest).ok, answer


def test_coach_teaching_single_focus_core_verdict_binds_without_street_word():
    """The core verdict cannot evade auditing by saying '這裡' instead of Turn."""
    digest = ct.build_teaching_digest(_low_spr_88_context())
    answer = "這裡 fold 沒有實質 EV 損失；低 SPR 下仍可繼續。"
    assert "verdict mismatch flop:loss-called-correct" in ct.audit_draft(answer, digest).violations


def test_mcp_evidence_accepts_combos_outside_digest_examples():
    digest = ct.build_teaching_digest(_low_spr_88_context())
    answer = "AcKs 的下注頻率為 38%。"
    assert ct.audit_draft(answer, digest, [answer]).ok
    assert not ct.audit_draft(answer, digest, ["38%"]).ok
    assert not ct.audit_draft(answer, digest, ["AcKs"]).ok


def test_fallback_does_not_explain_value_check_with_unverified_blockers():
    context = _value_size_context()
    context["hero_spots"][0]["taken_code"] = "X"
    answer = ct.render_fallback(ct.build_teaching_digest(context))
    assert "blocker" not in answer.lower()
    assert "4.00bb" in answer and "all-in" in answer


def test_showdown_work_is_limited_to_requested_evidence(monkeypatch):
    import hand_eval
    from unittest.mock import Mock

    rank = Mock(wraps=hand_eval.showdown_rank_key)
    monkeypatch.setattr(hand_eval, "showdown_rank_key", rank)
    context = _h3855_range_job_context()
    ct.build_teaching_digest(context)
    rank.assert_not_called()

    # The check explanation must use the original range, even if the response
    # node no longer contains JJ. Shared combos need only one ranking per board.
    response = context["responses"]["X-R15.85"]
    response["players_info"][0]["range"][gf.combo_index_for_hand("JcJh")] = 0
    turn = _digest_with_responses(context)["decisions"][1]
    assert "JJ" in turn["check_story"]["ahead_of"]
    assert "JJ" not in turn["aggression_job"]["value_targets"]
    assert rank.call_count == len({call.args for call in rank.call_args_list})
