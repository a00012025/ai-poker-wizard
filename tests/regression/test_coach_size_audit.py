"""Numeric evidence and street-specific verdicts in coaching replies."""

import pytest

from src.coach.audit import audit_draft


def _decision(street, action, **facts):
    return {"street": street, "actual_action": {"code": action},
            "range_plan": {"facing_bet": action == "C"}, **facts}


@pytest.mark.parametrize("last,expected", [(12, []), (13, ["unsupported numeric claim 13bb"])])
def test_betting_history_checks_even_the_sixth_amount(last, expected):
    digest = {"allowed_bb": [2, 4, 6, 8, 10, 12]}
    result = audit_draft(f"實際下注歷程為 2.0bb、4.0bb、6bb、8bb、10bb、{last}bb。", digest)
    assert result.violations == expected


@pytest.mark.parametrize("claim,wrong", [
    ("Turn range 幾乎全部 check，沒有必要在這裡主動偏離整體節奏。", False),
    ("Turn check 是錯誤的，應該下注。", True),
])
def test_advice_against_deviation_does_not_call_actual_check_wrong(claim, wrong):
    audit = audit_draft(claim, {"all_decisions": [_decision("turn", "X")]})
    assert ("verdict mismatch turn:in-mix-called-error" in audit.violations) == wrong


@pytest.mark.parametrize("negation", ["沒有", "並未", "未", "無"])
def test_negated_preflop_deviation_is_not_an_error(negation):
    digest = {"all_decisions": [_decision("preflop", "C")]}
    assert audit_draft(f"此 preflop 節點幾乎純跟注，實戰{negation}偏離。", digest).ok


@pytest.mark.parametrize("street,token", [("preflop", "preflop"), ("preflop", "翻牌前"), ("flop", "flop")])
def test_preflop_and_flop_verdicts_have_distinct_streets(street, token):
    digest = {"all_decisions": [_decision("preflop", "C"), _decision("flop", "C")]}
    audit = audit_draft(f"{token} 跟注是錯誤的，應該下注。", digest)
    assert audit.violations == [f"verdict mismatch {street}:in-mix-called-error"]


@pytest.mark.parametrize("claim,errors", [
    ("這手要修正的是 Turn 面對下注後的跟注；前面的 call 與 check 都受 solver 支持，"
     "River 則沒有這手牌的策略對照。", []),
    ("Turn ①：check 正確。Turn ②：call 有實質 EV 損失。River：check 屬 off-tree，無法判定對錯。", []),
    ("Turn 面對下注的 call 受到 solver 支持。River check 正確。",
     ["off-tree decision graded river", "verdict mismatch turn:loss-called-correct"]),
    ("River check 正確，但沒有這手牌的策略對照。", ["off-tree decision graded river"]),
    ("Turn ②：call 正確。", ["verdict mismatch turn:loss-called-correct"]),
])
def test_prior_check_does_not_justify_losing_call_or_off_tree_river(claim, errors):
    digest = {"all_decisions": [
        _decision("turn", "X", coverage_label="Turn ①"),
        _decision("turn", "C", coverage_label="Turn ②", ev_loss_pot=0.04),
        _decision("river", "X", off_tree=True),
    ]}
    assert set(audit_draft(claim, digest).violations) == set(errors)


@pytest.mark.parametrize("street", ["Preflop", "翻牌前"])
def test_preflop_verdict_does_not_grade_unreachable_flop(street):
    digest = {"all_decisions": [_decision("preflop", "C"), _decision("flop", "C", off_tree=True)]}
    assert audit_draft(f"{street} 跟注正確。", digest).ok
    assert not audit_draft("翻牌 跟注正確。", digest).ok


def test_followup_marker_cannot_hide_a_later_unsupported_claim():
    assert not audit_draft("FOLLOWUP: 還能怎麼打？\n實戰損失 123bb。", {}).ok
