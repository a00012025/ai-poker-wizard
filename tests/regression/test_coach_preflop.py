"""Preflop decisions and range-only coaching."""

import pytest

from src.coach import teaching as ct
from src.coach.audit import audit_draft
from tests.regression.coach_fixtures import (
    _preflop_node,
    _h3944_zero_preflop_range_context,
)


def _eight_seats():
    return [{"position": pos} for pos in ("UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB")]


def test_h3944_zero_reach_keeps_only_grounded_range_in_fallback():
    """H3944: AJs is absent, but the LJ node still has useful range evidence."""
    digest = ct.build_teaching_digest(_h3944_zero_preflop_range_context())
    decision = digest["all_decisions"][0]
    assert decision["preflop_range_only"]
    fallback = ct.render_fallback(digest)
    assert "77+~" in fallback and "Fold（21 combos）" not in fallback
    assert audit_draft(fallback, digest).ok
    assert audit_draft("LJ call range 包含 88。HJ all-in range 包含 AKo、AQs。", digest).ok


def test_range_only_explains_zero_reach_from_previous_solver_call_without_repeating_disclaimer():
    """H3944: explain the 100% prior call and keep useful current ranges."""
    context = _h3944_zero_preflop_range_context()
    previous_solution = _preflop_node("LJ", "AJs", 35.7, [
        ("F", 0, 0, 0.34, 0), ("C", 0, 1, 0.46, 0), ("R6.1", 0.6, 0, 0, 0.035),
    ])
    previous_solution["game"]["players"] = _eight_seats()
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
    assert "Preflop ①" in fallback and "0.46bb" in fallback
    assert "整手沒有實質 EV 損失" not in fallback
    assert "不能判定 call/fold" not in fallback
    assert "solver 對 AJs 是 Call 100%" in fallback
    assert "LJ 面對 UTG open 的整體 call range" in fallback
    assert audit_draft(fallback, digest).ok, fallback

    answer = "前一個 LJ 面對 UTG open 時，solver 對 AJs 是 100% call；因此這條策略不會走到 HJ all-in 節點。LJ 整體 call 範圍是 77+~、AKs、AKo；HJ all-in range 是 AKo、AA、JJ、KK、QQ、AKs、AQs。"
    answer_audit = audit_draft(answer, digest)
    assert answer_audit.ok, answer_audit.violations


@pytest.mark.parametrize("claim,unsupported", [
    ("AJs 這裡可以跟注 HJ all-in。", True),
    ("AJs 這裡跟注 EV 比 fold 好，而且這是面對 HJ all-in 的回答；"
     "目前雖然標成沒有 exact-combo 策略，但我仍然判定跟注比較賺。", True),
    ("UTG open 後，AJs 面對 HJ all-in 跟注 EV 比 fold 好。", True),
    ("AJs 沒有個別策略；這裡跟注 EV 比較好。", True),
    ("AJs 面對 HJ all-in 這裡跟注 EV 是 0.32bb，這個回應已由 solver 評分。", True),
    ("這手 AJs 應該棄牌：更根本的是，LJ 對 UTG open 本來就該 100% 跟注。", True),
    ("AJs 這裡可以繼續防守 HJ all-in。", True),
    ("接著你面對 HJ all-in、UTG 棄牌，可以參考兩個不同決策點的範圍。", False),
    ("AJs 面對 UTG open 原本 solver call 100%；但面對 HJ all-in 這個 node 沒有 exact-combo 策略。", False),
    ("AJs 這裡沒有 exact-combo 策略，不能判定是否繼續防守 HJ all-in。", False),
])
def test_zero_reach_blocks_advice_but_allows_observations_and_prior_actions(claim, unsupported):
    # H3944. An allowed number alone cannot justify assigning an EV to this hand.
    decision = {"hero_hand": "AJs", "hero": "LJ", "street": "preflop",
                "preflop_range_only": True, "range_plan": {"facing_bet": True}}
    audit = audit_draft(claim, {"all_decisions": [decision], "allowed_bb": [.32]})
    assert ("range-only exact response claim" in audit.violations) == unsupported
    if "不能判定" in claim:
        assert audit.ok


def test_range_only_can_reference_verified_earlier_preflop_actor():
    context = _h3944_zero_preflop_range_context()
    context["solutions"][0]["game"]["players"] = _eight_seats()
    digest = ct.build_teaching_digest(context)
    audit = audit_draft(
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

    assert answer.index("Preflop ①") < answer.index("Preflop ②")
    assert all(term in answer for term in ("AKo", "85%", "15%"))
    assert "缺少可用" not in answer
    assert audit_draft(answer, digest).ok


def test_h4020_preflop_review_explains_range_role_without_repeating_verdict():
    actions = [
        ("F", 0, 0, 0, 0.708),
        ("C", 0, 0.737, 0.241, 0.088),
        ("R6", 0.63, 0.086, 0.239, 0.029),
        ("RAI", 0, 0.176, 0.240, 0.176),
    ]
    prefix = "F-F-F-F-F-R2.1"
    node = _preflop_node("SB", "QJo", 4.6, actions, reach=0.998)
    node["game"]["players"] = _eight_seats()
    digest = ct.build_teaching_digest({
        "hero_position": "SB",
        "hero_hand": "QJo",
        "preflop_actions": prefix + "-C-F",
        "hero_spots": [{"street": "preflop", "params": {"preflop_actions": prefix}}],
        "solutions": [node],
    })

    answer = ct.render_fallback(digest)

    assert all(term in answer for term in ("73.7%", "8.8%", "EV 接近", "BTN", "QJo", "預設"))
    assert "call 正確" not in answer
    assert audit_draft(answer, digest).ok
