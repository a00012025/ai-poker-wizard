"""Verify hand notation and flag unsupported coaching examples."""

import pytest

from src.coach import claims


@pytest.mark.parametrize("text, hands", [
    ("對手 AJo 會棄牌，但 66 和 AhKh 跟注，頂對價值。", {"AJo", "66", "AhKh"}),
    ("BB 在 BTN 的 EV 很高", set()),
    ("棄牌 88% | 跟注 22%，下注2.75 底池", set()),
    ("但為什麼 jj call 66，hero fold ato a9o", {"JJ", "66", "ATo", "A9o"}),
    ("check at the turn", set()),
    ("這個 exact combo 是脆弱第三對", set()),
    ("equity 80、percentile 94、percentile 是 94、94 percentile", set()),
    ("94 應該 fold", {"94"}),
])
def test_hand_tokens_exclude_poker_jargon_and_measurements(text, hands):
    assert claims.extract_combo_tokens(text) == hands


@pytest.mark.parametrize("text,expected", [
    ("Q2s-Q4s", {"Q2s", "Q3s", "Q4s"}),
    ("22-55", {"22", "33", "44", "55"}),
    ("TT+", {"TT", "JJ", "QQ", "KK", "AA"}),
    ("A2s+", {f"A{rank}s" for rank in "23456789TJQK"}),
    ("K9o+", {"K9o", "KTo", "KJo", "KQo"}),
    ("下注 2-3 bb", set()),
])
def test_solver_range_shorthand_allows_only_member_classes(text, expected):
    assert claims.initial_verdict_facts([text], {}) == expected


@pytest.mark.parametrize("evidence,board,prose,violations", [
    ("KsJs TK", "As7c6c", "JsKs KJs KT As7c A7o KJo", {"KJo"}),
    ("AJo KsJh", "Ks9s2h", "對手 A高如 AJo 會棄牌，你的 KsJh 領先。", set()),
    ("KsJh", "Ks9s2h", "KsJh 在 Ks9s2h 上是頂對。", set()),
    ("AJo KsJh", "Ks9s2h", "對手 AQo 和 KTs 會棄牌。", {"AQo", "KTs"}),
    ("AJo KdTc", "9h8s2s", "BB 範圍裡有大量 AJo、AQo、ATo 會棄牌。", {"AQo", "ATo"}),
    ("Q9s", "Kc7h2d", "對手 KJs、KTs、QJs、JTs 有 6 outs。", {"KJs", "KTs", "QJs", "JTs"}),
])
def test_coach_flags_only_ungrounded_combos(evidence, board, prose, violations):
    facts = claims.initial_verdict_facts([evidence], {})
    verdict = claims.verify_claims(prose, facts, board)
    assert verdict.ok == (not violations)
    assert set(verdict.violations) == violations
