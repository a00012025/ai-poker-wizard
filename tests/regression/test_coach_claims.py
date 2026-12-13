"""Verify hand notation."""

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
