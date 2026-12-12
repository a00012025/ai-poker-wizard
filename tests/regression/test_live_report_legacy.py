"""Rendering old live_sessions must not change data used by subsequent resends."""

import copy

from src.live.report import render_session_page


def test_legacy_off_tree_warning_is_display_only():
    hand = {
        "idx": 1, "ok": True,
        "dec_rows": [{"street": "preflop", "decision_idx": 0,
                      "approx_flags": ["no_ev"], "taken_freq": 0}],
        "decisions": [{"street": "preflop", "idx": 0, "taken": "Call", "best": "Fold",
                       "severity": "❓", "ev_loss": None, "discarded": False}],
    }
    session = {"hands": [hand], "totals": {"hands": 1, "decisions": 1}}
    saved = copy.deepcopy(session)
    html, _, _ = render_session_page(session)
    assert "❌" in html and "Call" in html and "Fold" in html
    assert session == saved
