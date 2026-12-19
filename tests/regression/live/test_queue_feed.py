from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock

import pytest

from src.training import queue_sources

pytestmark = pytest.mark.telegram


def test_same_decision_is_counted_once_across_sources():
    first = dict(hand_id="h1", street="flop", decision_idx=0, ev_loss_bb=.5, src="online")
    replay = dict(first, src="live", ev_loss_bb=.7)
    later = dict(first, decision_idx=1, ev_loss_bb=.3)
    assert queue_sources.entry_key(first) == ("h1", "flop", 0)
    assert queue_sources.diff_new_entries([first], [replay]) == ([], 0.)
    assert queue_sources.diff_new_entries([first], [first, later]) == ([later], .3)
    assert len(queue_sources.dedupe_entries([first, first, replay])) == 1


@pytest.mark.parametrize("opened,days,expected", [
    (True, None, "merge"), (False, None, "insert"),
    (False, [-1, 1], "skip"), (False, [1, 2], "insert"), (False, [-1], "skip"),
])
def test_reopen_needs_two_fresh_hands(opened, days, expected):
    cleared = datetime(2026, 7, 1, tzinfo=timezone.utc) if days else None
    played = [cleared + timedelta(days=d) for d in days or []]
    assert queue_sources.reopen_decision(opened, cleared, played) == expected


@pytest.mark.integration
@pytest.mark.parametrize(("button", "identity"), [
    ("qad2:0:live:2026-07-24:abc:flop:0", ("live:2026-07-24:abc", "flop", 0)),
    ("qad2:12:TM586000071:river:3", ("TM586000071", "river", 3)),
    ("qad:12:71", (71,)),
])
def test_manual_add_looks_up_the_selected_decision_and_rejects_stale_cards(callback, button, identity):
    bot, update, context, click = callback
    bot.db.pool.fetchrow = AsyncMock(return_value=None)
    click(button)
    assert bot.db.pool.fetchrow.await_args.args[1:] == identity
    assert "找不到" in update.callback_query.answer.await_args.args[0]
    context.bot.send_message.assert_not_awaited()
    bot.db.pool.acquire.assert_not_called()


def test_queue_feed_review_and_manual_items():
    from src.training import queue_feed as qf
    row = {"spot_category": "river", "spot_leaf": "river:SRP:SBvBB:OOP:[b-c|x-b-c]:vs_bet",
           "hero_cat": "SB", "villain_cat": "BB", "ip_oop": "OOP", "hero_pos": "SB",
           "hero_hand": "Qh8c", "max_ev": 22.7, "approx_flags": ["chipev_grading"],
           "played_at": datetime(2026, 6, 1, 3, 0, tzinfo=timezone.utc), "ref_hand_id": "abc"}
    lbl = qf.review_label(row)
    assert lbl.startswith("復盤 6/1 Q♥️8☘️ ")                # exact combo in the label
    assert "−22.7bb" in lbl
    assert "⚠近似" not in lbl                                 # no approx flag -> no warn
    assert "⚠近似" in qf.review_label(dict(row, approx_flags=["sizing_snap"]))
    assert "⚠GTO 低頻路線 0.87%" in qf.review_label(dict(
        row, rare_line=True, line_frequency=0.0087))
    assert "⚠GTO 低頻路線 0.000505%" in qf.review_label(dict(
        row, rare_line=True, line_frequency=0.00000505))
    hinted = qf.review_label(dict(row, review_anchor_street="flop"))
    assert "（Flop 走了低頻分支，建議從 Flop 開始看）" in hinted
    # no raw_path -> Study link can't build -> day-range Analyze fallback
    assert qf._review_fallback_url(row).startswith("https://app.gtowizard.com/analyze")
    assert qf._review_fallback_url({"ref_hand_id": "x"}) is None   # no played_at -> no link
    # Normalized UTC storage must render GTOW/Taipei date, not raw UTC or +8h double-shift.
    evening = dict(row, played_at=datetime(2026, 7, 22, 11, 35, tzinfo=timezone.utc))
    assert qf.review_label(evening).startswith("復盤 7/22 Q♥️8☘️ ")
    assert "2026-07-22" in qf._review_fallback_url(evening)
    assert "2026-07-23" not in qf._review_fallback_url(evening)
    dec = {"gtow_hand_id": "h9", "street": "flop", "decision_idx": 1, "spot_category": "flop",
           "spot_leaf": "flop:SRP:BBvLP:OOP:[x-b]:vs_bet", "hero_cat": "BB", "villain_cat": "LP",
           "ip_oop": "OOP", "position": "BB", "pot_type": "SRP", "eff_stack": "medium",
           "ev_loss_bb": 0.0}
    exact = "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot"
    it = qf.manual_drill_item(dec, drill_url=exact)
    assert (it["kind"], it["added_by"], it["source"]) == ("drill", "manual", "manual")
    assert it["ref_hand_id"] == "h9"
    assert it["total_ev_loss_bb"] == 0.0                      # drilling a spot played right
    assert it["drill_url"] == exact
    assert it["label"]
    assert it["source_hands"][0]["src"] == "manual"


def test_queue_feed_low_frequency_review_anchor():
    """A review starts at the earliest prior <=5% hero branch, never at the
    lossy decision itself or a later bottleneck."""
    from src.training import queue_feed as qf
    decisions = [dict(street=street, decision_idx=0, taken_freq=freq)
                 for street, freq in [("preflop", 1.), ("flop", .023), ("turn", .01), ("river", 0.)]]
    anchor = qf.low_frequency_anchor(decisions, "river", 0)
    assert (anchor["street"], anchor["decision_idx"]) == ("flop", 0)
    assert qf.low_frequency_anchor(decisions[:1], "preflop", 0) is None
    assert qf.low_frequency_anchor(
        [{"street": "flop", "decision_idx": 0, "taken_freq": 0.051}],
        "turn", 0) is None
