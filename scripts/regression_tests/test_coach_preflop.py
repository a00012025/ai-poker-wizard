"""Preflop decisions and range-only coaching."""

import pytest

import coach_teaching as ct
from regression_tests.coach_fixtures import (
    _preflop_node,
    _h3944_zero_preflop_range_context,
)


def test_coach_teaching_keeps_preflop_range_fact_when_exact_hand_is_zero_reach():
    """H3944: AJs is absent, but the LJ node still has useful range evidence."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())
    decision = digest["all_decisions"][0]
    assert decision.get("preflop_range_only")
    assert ct.audit_draft("LJ call range 包含 88。HJ all-in range 包含 AKo、AQs。", digest).ok


def test_range_only_explains_zero_reach_from_previous_solver_call_without_repeating_disclaimer():
    """H3944: explain the 100% prior call and keep useful current ranges."""
    import copy
    from hh_deviation_check import HAND_TO_169

    context = _h3944_zero_preflop_range_context()
    previous_solution = copy.deepcopy(context["solutions"][0])
    previous_solution["game"]["players"] = [
        {"position": position}
        for position in ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    ]
    idx = HAND_TO_169["AJs"]
    lj = next(
        row for row in previous_solution["players_info"]
        if row["player"]["position"] == "LJ"
    )
    lj["range"][idx] = 1.0
    for action in previous_solution["action_solutions"]:
        action["strategy"] = list(action["strategy"])
        action["evs"] = list(action["evs"])
        action["strategy"][idx] = float(action["action"]["code"] == "C")
        action["evs"][idx] = 0.46 if action["action"]["code"] == "C" else 0.34
    raise_strategy = [0.0] * 169
    raise_evs = [0.0] * 169
    previous_solution["action_solutions"].append({
        "action": {"code": "R6.1", "type": "RAISE", "display_name": "RAISE",
                   "betsize": "6.1", "betsize_by_pot": 0.6},
        "strategy": raise_strategy,
        "evs": raise_evs,
        "total_frequency": 0.035,
    })
    context["hero_spots"].insert(0, {
        "street": "preflop", "solver_hero_pos": "LJ", "taken_code": "R6.1",
        "params": {"preflop_actions": "R2.1-F"},
    })
    context["solutions"].insert(0, previous_solution)

    digest = ct.build_teaching_digest(context)
    fallback = ct.render_fallback(digest)

    assert digest["decisions"][0]["preflop_range_fact"]["previous_action"] == {
        "code": "C", "frequency": 1.0, "opener": "UTG",
    }
    assert digest["all_decisions"][0]["ev_loss_bb"] == pytest.approx(0.46)
    assert "不能判定 call/fold" not in fallback
    assert "solver 對 AJs 是 Call 100%" in fallback
    assert "LJ 面對 UTG open 的整體 call range" in fallback
    assert ct.audit_draft(fallback, digest).ok, fallback

    answer = "前一個 LJ 面對 UTG open 時，solver 對 AJs 是 100% call；因此這條策略不會走到 HJ all-in 節點。LJ 整體 call 範圍是 77+~、AKs、AKo；HJ all-in range 是 AKo、AA、JJ、KK、QQ、AKs、AQs。"
    answer_audit = ct.audit_draft(answer, digest)
    assert answer_audit.ok, answer_audit.violations


def test_coach_teaching_range_only_rejects_exact_response_but_allows_earlier_node_call():
    """H3944: final HJ jam node has no AJs response, but earlier UTG-open node may still be described."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())

    bad = ct.audit_draft("AJs 這裡可以跟注 HJ all-in。", digest)
    assert "range-only exact response claim" in bad.violations

    observed_fold = ct.audit_draft(
        "接著你面對 HJ all-in、UTG 棄牌，可以參考兩個不同決策點的範圍。",
        digest,
    )
    assert "range-only exact response claim" not in observed_fold.violations

    misleading = ct.audit_draft(
        "這手 AJs 應該棄牌：更根本的是，LJ 對 UTG open 本來就該 100% 跟注。",
        digest,
    )
    assert "range-only exact response claim" in misleading.violations

    good = ct.audit_draft(
        "AJs 面對 UTG open 原本 solver call 100%；但面對 HJ all-in 這個 node 沒有 exact-combo 策略。",
        digest,
    )
    assert "range-only exact response claim" not in good.violations


def test_coach_teaching_range_only_fallback_is_self_audited_with_call_range():
    """The deterministic fallback keeps the relevant call range concise."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())
    fallback = ct.render_fallback(digest)

    assert "77+~" in fallback
    assert "Fold（21 combos）" not in fallback
    assert ct.audit_draft(fallback, digest).ok, fallback


def test_coach_teaching_range_only_rejects_continue_defend_response_but_allows_unavailable_caveat():
    """Unknown AJs response cannot be renamed continue/defend advice."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())

    bad = ct.audit_draft("AJs 這裡可以繼續防守 HJ all-in。", digest)
    assert "range-only exact response claim" in bad.violations

    good = ct.audit_draft(
        "AJs 這裡沒有 exact-combo 策略，不能判定是否繼續防守 HJ all-in。",
        digest,
    )
    assert good.ok, good.violations


def test_coach_teaching_fallback_summary_uses_coverage_ev_loss_before_range_only_focus():
    """A range-only selected focus must not hide an earlier known EV loss."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())
    digest["allowed_bb"].append(0.32)
    digest["allowed_percentages"].append(60.0)
    digest["all_decisions"].insert(0, {
        "street": "preflop",
        "coverage_label": "Preflop ①",
        "coverage_verdict": "raise 60% pot 有實質 EV 損失，應偏向 call",
        "coverage_reason": "這個 hand class 在目前 preflop node 幾乎純用 call",
        "ev_loss_bb": 0.32,
        "ev_loss_pot": 0.01,
        "actual_action": {"code": "R6.1", "frequency": 0.0},
        "preferred_action": {"code": "C", "frequency": 1.0, "label": "call"},
        "best_action_by_ev": {"code": "C", "frequency": 1.0, "label": "call"},
        "action_contract": {"frequencies": {"R6.1": 0.0, "C": 1.0}},
        "range_plan": {"facing_bet": False},
    })

    fallback = ct.render_fallback(digest)

    assert "Preflop ①" in fallback
    assert "0.32bb" in fallback
    assert "整手沒有實質 EV 損失" not in fallback


def test_range_only_cannot_compare_unknown_exact_response_ev():
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())
    digest["allowed_bb"].append(0.32)
    for claim in [
        "AJs 這裡跟注 EV 比 fold 好，而且這是面對 HJ all-in 的回答；"
        "目前雖然標成沒有 exact-combo 策略，但我仍然判定跟注比較賺。",
        "UTG open 後，AJs 面對 HJ all-in 跟注 EV 比 fold 好。",
        "AJs 沒有個別策略；這裡跟注 EV 比較好。",
        "AJs 面對 HJ all-in 這裡跟注 EV 是 0.32bb，這個回應已由 solver 評分。",
    ]:
        audit = ct.audit_draft(claim, digest)
        assert "range-only exact response claim" in audit.violations


def test_range_only_can_reference_verified_earlier_preflop_actor():
    context = _h3944_zero_preflop_range_context()
    context["solutions"][0]["game"]["players"] = [
        {"position": position}
        for position in ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    ]
    digest = ct.build_teaching_digest(context)
    audit = ct.audit_draft(
        "UTG 開池、LJ 3bet 後，HJ 的 Preflop all-in range 包含 AKs、AKo。",
        digest,
    )
    assert audit.ok, audit.violations


def test_h4018_fallback_keeps_both_solved_preflop_decisions():
    """An AKo open and four-bet shove both have preflop solver evidence."""
    facing_three_bet = "F-R2.3-R6.9-F-F-F-F-F"
    digest = ct.build_teaching_digest({
        "hero_position": "UTG+1",
        "hero_hand": "AKo",
        "preflop_actions": facing_three_bet + "-RAI",
        "hero_spots": [
            {"street": "preflop", "params": {"preflop_actions": "F"}},
            {"street": "preflop", "params": {"preflop_actions": facing_three_bet},
             "taken_code": "RAI"},
        ],
        "solutions": [
            _preflop_node("UTG+1", "AKo", 2.5, [
                ("F", 0, 0, 0, 0), ("R2.3", 0.37, 1, 2.01, 0),
            ]),
            _preflop_node("UTG+1", "AKo", 11.7, [
                ("F", 0, 0, 0, 0), ("C", 0, 0, 0, 0),
                ("R16", 0.56, 0.15, 4.22, 0), ("RAI", 0, 0.85, 4.22, 0),
            ]),
        ],
    })

    answer = ct.render_fallback(digest)

    assert "Preflop ①" in answer
    assert "Preflop ②" in answer
    assert "AKo" in answer
    assert "85%" in answer
    assert "15%" in answer
    assert "缺少可用" not in answer
    assert ct.audit_draft(answer, digest).ok


def test_h4020_preflop_review_explains_range_role_without_repeating_verdict():
    actions = [
        ("F", 0, 0, 0, 0.708),
        ("C", 0, 0.737, 0.241, 0.088),
        ("R6", 0.63, 0.086, 0.239, 0.029),
        ("RAI", 0, 0.176, 0.240, 0.176),
    ]
    prefix = "F-F-F-F-F-R2.1"
    node = _preflop_node("SB", "QJo", 4.6, actions, reach=0.998)
    node["game"]["players"] = [
        {"position": pos} for pos in ("UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB")
    ]
    digest = ct.build_teaching_digest({
        "hero_position": "SB",
        "hero_hand": "QJo",
        "preflop_actions": prefix + "-C-F",
        "hero_spots": [{"street": "preflop", "params": {"preflop_actions": prefix}}],
        "solutions": [node],
    })

    answer = ct.render_fallback(digest)

    assert "73.7%" in answer
    assert "8.8%" in answer
    assert "EV 接近" in answer
    assert "BTN" in answer
    assert "QJo" in answer
    assert "call 正確" not in answer
    assert "預設" in answer
    assert ct.audit_draft(answer, digest).ok
