"""Numeric evidence and street-specific verdicts in coaching replies."""

import pytest

from src.coach import teaching as ct
from tests.regression.coach_fixtures import _low_spr_88_context


@pytest.fixture
def size_digest():
    return ct.build_teaching_digest(_low_spr_88_context())


def test_grounded_betting_history_can_include_more_than_four_numbers(size_digest):
    size_digest["allowed_bb"] = [2, 4, 6, 8, 10, 12]
    audit = ct.audit_draft(
        "實際下注歷程為 2.0bb、4.0bb、6bb、8bb、10bb、12bb；這些尺寸供對照。",
        size_digest,
    )
    assert not any("numeric" in v for v in audit.violations)
    unsupported = ct.audit_draft(
        "實際下注歷程為 2.0bb、4.0bb、6bb、8bb、10bb、13bb；這些尺寸供對照。",
        size_digest,
    )
    assert "unsupported numeric claim 13bb" in unsupported.violations


def test_advice_against_deviation_does_not_call_actual_check_wrong(size_digest):
    decision = size_digest["decisions"][0]
    decision["street"] = "turn"
    decision["actual_action"] = {"code": "X", "frequency": .79}
    decision["ev_loss_pot"] = 0
    audit = ct.audit_draft(
        "solver 讓 BB 的 Turn range 幾乎全部 check，而這手是 range 偏下段的 A 高、兩頭順子聽牌，沒有必要在這裡主動偏離整體節奏。",
        size_digest,
    )
    assert "verdict mismatch turn:in-mix-called-error" not in audit.violations
    wrong = ct.audit_draft("Turn check 是錯誤的，應該下注。", size_digest)
    assert "verdict mismatch turn:in-mix-called-error" in wrong.violations


@pytest.mark.parametrize("negation", ["沒有", "並未", "未", "無"])
def test_negated_preflop_deviation_is_not_an_error(size_digest, negation):
    decision = size_digest["decisions"][0]
    decision["street"] = "preflop"
    decision["actual_action"] = {"code": "C", "frequency": 1.0}
    decision["ev_loss_pot"] = 0
    audit = ct.audit_draft(
        f"這個 hand class 在此 preflop 節點幾乎純跟注，實戰{negation}偏離。",
        size_digest,
    )
    assert not any("verdict mismatch" in v for v in audit.violations)


@pytest.mark.parametrize("street, token", [("preflop", "preflop"), ("preflop", "翻牌前"), ("flop", "flop")])
def test_preflop_and_flop_verdicts_have_distinct_streets(size_digest, street, token):
    from copy import deepcopy

    decision = size_digest["decisions"][0]
    decision["street"] = "preflop"
    decision["actual_action"] = {"code": "C", "frequency": 1.0}
    decision["ev_loss_pot"] = 0
    flop = deepcopy(decision)
    flop["street"] = "flop"
    size_digest["all_decisions"] = [decision, flop]
    audit = ct.audit_draft(f"{token} 跟注是錯誤的，應該下注。", size_digest)
    assert f"verdict mismatch {street}:in-mix-called-error" in audit.violations
    other = "flop" if street == "preflop" else "preflop"
    assert f"verdict mismatch {other}:in-mix-called-error" not in audit.violations
