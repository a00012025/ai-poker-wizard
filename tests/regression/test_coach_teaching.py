"""Solver facts exposed by the follow-up coach tools."""

import pytest

from src.coach import explanations, ranges, responses
from src.coach.causal_rules import explanation_priorities
from src.coach.decisions import build_decision_evidence, render_decision_evidence
from src.solver import strategy as solver_strategy
from tests.regression.coach_fixtures import (
    _aa_two_tone_suit_solution,
    _h3818_like_context,
    _h3835_multi_decision_context,
    _h3840_showdown_value_context,
    _h3841_mistake_focus_context,
    _live_qdjd_turn_jam_context,
    _low_spr_88_context,
    _value_size_context,
)


def _decision(context, index=0):
    return build_decision_evidence(context, context["hero_spots"][index], context["solutions"][index])


def test_live_qdjd_turn_jam_names_both_ranges_and_calling_math():
    decision = _decision(_live_qdjd_turn_jam_context())
    assert decision["hero"] == "CO"
    jam = decision["facing_action_range"]
    assert jam["actor"] == "HJ"
    assert all(term in jam["interpretation"] for term in ("三條", "堅果同花聽牌", "77、99、A8s、A2s"))
    call = decision["allin_calling_math"]
    assert call["required_equity"] == pytest.approx(0.32)
    assert call["combo_equity"] == pytest.approx(0.263)
    assert "fold" in call["interpretation"]


@pytest.mark.parametrize("code,masses,shape", [
    ("R5.3", dict(top_pair=34, low_pair=16, set=13, king_high=12, second_pair=11,
                  two_pair=6, underpair=5, no_made_hand=3), "merged／線性"),
    ("R15.85", dict(two_pair=53, low_pair=18, second_pair=10, set=10, top_pair=7,
                    third_pair=1), "明顯偏極化"),
])
def test_h3855_action_shape_uses_the_composition_of_the_selected_bet(code, masses, shape):
    player = {"hand_categories": [
        {"name": name, "actions_total_combos": {code: count}} for name, count in masses.items()
    ]}
    solution = {"action_solutions": [{"action": {"code": code}}]}
    assert responses.action_range_profile(solution, player, code)["shape_label"] == shape


def test_surfaces_two_tone_pair_suit_selector():
    """A material AA suit split becomes a cautious, grounded coaching fact."""
    solution, player_info = _aa_two_tone_suit_solution()
    story = explanations.same_class_suit_story(solution, player_info, "AsAh")
    assert story is not None
    assert "Ad" in story["interpretation"]
    assert story["with_suit_aggression"] > 0.85
    assert story["without_suit_aggression"] < 0.20
    assert "雙方塊同花聽牌" in story["interpretation"]
    assert "後門 A-high 同花潛力" in story["interpretation"]


def test_h3835_check_and_raise_receive_separate_range_explanations():
    context = _h3835_multi_decision_context()
    check = _decision(context, 1)
    raise_ = _decision(context, 2)
    assert check["actual_action"]["code"] == "X"
    assert check["range_equity"]["use"] == "supports_plan"
    assert raise_["actual_action"]["code"] == "R5"
    assert raise_["range_equity"]["use"] != "supports_plan"


def test_h3841_missed_turn_shove_has_two_equity_sources():
    decision = _decision(_h3841_mistake_focus_context(), 1)
    assert set(decision["draw_aggression"]["draw_labels"]) == {"同花聽牌", "卡順聽牌"}
    assert decision["preferred_action"]["code"] == "RAI"
    assert "聽牌" in explanation_priorities(decision)[0]


def test_h3840_explains_showdown_value_against_draws():
    """H3840: bottom pair calls because it still leads verified unmade draws."""
    decision = _decision(_h3840_showdown_value_context())
    showdown = decision.get("showdown_value")
    assert showdown is not None
    assert showdown["unpaired_draw_share"] >= 0.30
    assert "卡順聽牌" in showdown["draw_labels"]
    assert "兩頭順子聽牌" in showdown["draw_labels"]
    assert "攤牌價值" in explanation_priorities(decision)[0]


@pytest.mark.parametrize("hand", ["QJo", "QdJs"])
def test_h3818_postflop_requires_exact_suits_when_parsed_hand_is_missing(hand):
    context = _h3818_like_context()
    del context["hand"]
    context["hero_hand"] = hand
    decision = _decision(context)
    if hand == "QJo":
        assert decision is None
    else:
        assert decision["hero_hand"] == hand


def test_h3835_zero_reach_turn_has_no_combo_evidence():
    context = _h3835_multi_decision_context()
    hero_idx = solver_strategy.combo_index_for_hand("9c3c")
    turn_solution = context["solutions"][3]
    turn_solution["players_info"][0]["range"][hero_idx] = 0.0

    assert _decision(context, 3) is None


def test_h3818_keeps_range_and_blocker_roles_separate():
    """H3818 shape: nut-region capacity is primary; negative blocker stays secondary."""
    decision = _decision(_h3818_like_context())
    assert decision["hero_role"]["range_band"] == "range 底端"
    assert decision["hero_role"]["made_hand_label"] == "未成牌"
    assert decision["blocker"]["direction"] == "unfavorable"
    assert decision["blocker"]["same_class_suit_sensitivity"] == "high"
    assert "強牌結構" in explanation_priorities(decision)[0]
    assert decision["size_structure"] is not None, "larger size is more polarized"


def test_low_spr_pair_selects_equity_denial_without_preflop_replay(monkeypatch):
    # The postflop board is solved without any preflop action history.
    def unavailable(*args):
        pytest.fail("Unexpected replay")

    monkeypatch.setattr("src.hands.preflop.replay_actors", unavailable)
    decision = _decision(_low_spr_88_context())
    assert decision["hero_role"]["made_hand"] == "third_pair"
    assert decision["preferred_action"]["code"] == "RAI"
    assert decision["range_equity"]["use"] == "prevents_bad_inference"
    assert decision["equity_denial"] is not None
    assert decision["node_context"]["effective_spr"] < 0.4
    assert "equity denial" in explanation_priorities(decision)[0]
    assert decision["node_context"]["hero_relative_position"] == "IP"


def test_normalizes_gtow_fullhouse_alias():
    """GTOW's fullhouse spelling participates in Chinese labels and polar sizing."""
    player_info = {
        "hand_categories": [{
            "name": "fullhouse", "index": 0, "total_frequency": 0.25,
            "actions_total_combos": {"RAI": 10},
        }],
    }
    assert ranges.category_shares(player_info) == {"full_house": 0.25}
    assert ranges.action_composition(player_info, "RAI") == {"full_house": 1.0}
    assert ranges.MADE_ZH[ranges.normalize_category("fullhouse")] == "葫蘆"


@pytest.mark.integration
def test_advanced_equity_buckets_quantify_range_and_size_shape():
    """Advanced buckets expose top-end ownership and relative size polarization."""
    def buckets(top, strong, middle, weak):
        bands = ("90_100", "80_90", "70_80", "60_70", "50_60", "25_50", "0_25")
        shares = (top, strong, 0, middle / 2, middle / 2, weak / 2, weak / 2)
        return [{"name": f"hands_{band}", "total_frequency": share}
                for band, share in zip(bands, shares, strict=True)]

    hero = {"equity_buckets_advanced": buckets(0.12, 0.28, 0.30, 0.30)}
    villain = {"equity_buckets_advanced": buckets(0.03, 0.17, 0.40, 0.40)}
    structure = ranges.range_structure("HJ", "BB", hero, villain)
    assert structure is not None
    assert structure["nut_region"]["owner"] == "HJ"
    assert structure["nut_region"]["label"] == "90–100% equity 頂端區域"
    assert structure["nut_region"]["hero_share"] == pytest.approx(0.12)
    rendered = "\n".join(render_decision_evidence({"hero_role": {}, "scope": "node only", "range_structure": structure}))
    assert "Range 強端 proxy" in rendered and "不是 literal nuts" in rendered

    solution = {"action_solutions": [
        {"action": {"code": code, "betsize_by_pot": ratio},
         "total_frequency": frequency, "equity_buckets_advanced": buckets(*shares)}
        for code, ratio, frequency, shares in [
            ("R2", .25, .60, (.05, .20, .50, .25)),
            ("R8", 1., .20, (.20, .20, .15, .45)),
        ]
    ]}
    size = ranges.size_structure(solution, {"hand_categories": []})
    assert size is not None
    assert (size["larger_size"], size["smaller_size"]) == ("100% pot", "25% pot")
    for action in solution["action_solutions"]:
        action["equity_buckets_advanced"] = hero["equity_buckets_advanced"]
    assert ranges.size_structure(solution, {"hand_categories": []}) is None

    row = {
        "range_plan": {"facing_bet": False, "strength": "mixed"},
        "range_structure": structure,
    }
    assert explanation_priorities(row)[1]
    structure["strong_region"]["owner"] = "BB"
    assert explanation_priorities(row)[1] is None


def test_blocker_frequency_delta_keeps_opponent_card_semantics():
    """Per-card action deltas are conditional on Villain's card, not Hero's hand."""
    effects = explanations.opponent_card_action_effects({"blockers_frequencies": [
        {"card": "As", "actions": [{"action": "X", "frequency": 0.04}, {"action": "R2", "frequency": -0.03}]},
        {"card": "Qh", "actions": [{"action": "R2", "frequency": 0.02}]},
    ]}, "R2")
    rendered = "\n".join(render_decision_evidence({"opponent_card_effects": effects}))
    assert "Villain 持 As" in rendered and "減少 3.0pp" in rendered
    assert "Villain 持 Qh" in rendered and "增加 2.0pp" in rendered


def test_value_size_uses_exact_class_allocation_without_polar_claim():
    """A pure 44 jam supports class allocation, not invented range polarization."""
    decision = _decision(_value_size_context())
    assert decision["hero_role"]["made_hand"] == "full_house"
    assert decision["preferred_action"]["code"] == "RAI"
    assert decision["size_choice"] is not None
    assert "size allocation" in explanation_priorities(decision)[0]
    assert decision["size_structure"] is None


def test_missed_value_bet_is_distinct_from_a_size_error():
    context = _value_size_context()
    context["hero_spots"][0]["taken_code"] = "X"
    decision = _decision(context)
    assert decision["size_choice"] is None
    assert decision["range_equity"]["use"] == "supports_plan"
    assert decision["preferred_action"]["code"] == "RAI"
    assert decision["ev_loss_bb"] == pytest.approx(4.0)


def test_distinguishes_actual_size_from_solver_bucket():
    """A 38% real bet mapped to 58% must retain both labels in coaching."""
    context = _h3818_like_context()
    context["hero_spots"][0]["actual_pot_pct"] = 0.38
    decision = _decision(context)

    action = decision["actual_action"]
    assert action["actual_pot_ratio"] == pytest.approx(0.38)
    assert round(action["pot_ratio"] * 100) == 58


def test_keeps_low_reach_node_with_caveat():
    """Low-reach river: keep useful node facts, but downgrade confidence."""
    context = _h3818_like_context()
    idx = solver_strategy.combo_index_for_hand("QdJs")
    context["solutions"][0]["players_info"][0]["range"][idx] = 0.0035
    decision = _decision(context)
    assert decision["confidence"] == "medium"
    assert "少量到達" in decision["scope"]


@pytest.mark.parametrize("taken,strategy,best,preferred,loss", [
    pytest.param("C", [(0.33, -3.0), (0.669, -2.62), (0.001, 7.30)],
                 "C", "C", 0.0, id="ignore-zero-frequency-ev-noise"),
    pytest.param("F", [(0.42, 0.0), (0.02, -4.0), (0.56, 8.0)],
                 "F", "RAI", 0.0, id="credit-mixed-action"),
    pytest.param("C", [(0.0, -3.0), (0.0, 7.99), (1.0, 8.0)],
                 "RAI", "RAI", 0.01, id="low-loss-off-mix"),
])
def test_action_scoring_separates_mix_from_ev_loss(taken, strategy, best, preferred, loss):
    decision = _decision(_low_spr_88_context(taken=taken, strategy=strategy))
    assert decision["best_action_by_ev"]["code"] == best
    assert decision["preferred_action"]["code"] == preferred
    assert decision["ev_loss_bb"] == pytest.approx(loss)
    if preferred == "C":
        assert decision["equity_denial"] is None


@pytest.mark.integration
@pytest.mark.parametrize("context,street,terms", [
    (_h3818_like_context, "river", ("value removal", "trash removal", "花色敏感度", "HJ 的同花、set較多")),
    (_low_spr_88_context, "flop", ("Equity denial", "脆弱成牌", "未成牌與聽牌", "prevents_bad_inference")),
])
def test_followup_why_exposes_node_specific_evidence(context, street, terms):
    from src.coach import facts as cf

    question = "River 為什麼這手可以下注？" if street == "river" else "為什麼這手要 all-in？"
    facts = cf.fetch_followup_facts(cf.Ctx(question, context()), "why_action", street=street)
    rendered = facts.render()
    for term in terms:
        assert term in rendered
