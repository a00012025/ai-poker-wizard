import asyncio
from datetime import datetime, timedelta, timezone
from unittest.mock import ANY, AsyncMock

import pytest

from src.live import flow as live_flow
from src.telegram_bot import queue as bot_queue
from src.training import queue_sources

from .examples import _mk_result

pytestmark = pytest.mark.telegram


@pytest.mark.integration
def test_queue_page_runtime_uses_source_isolated_ev_order(live_bot):
    def source(hand, street, ev):
        return {"hand_id": hand, "street": street, "decision_idx": 0, "ev_loss_bb": ev}

    queue = [
        {"id": 1, "status": "prescribed", "source": "online", "total_ev_loss_bb": 10,
         "source_hands": [source("o1", "preflop", 5), source("o3", "flop", 1),
                          source("l1", "preflop", 4)]},
        {"id": 2, "status": "pending", "source": "live", "total_ev_loss_bb": 0.2,
         "source_hands": [source("l2", "turn", 0.2)]},
        {"id": 3, "status": "prescribed", "source": "online", "total_ev_loss_bb": 4,
         "source_hands": [source("o2", "flop", 4)]},
    ]
    ledger = [{"gtow_hand_id": key, "source": "online" if key.startswith("o") else "live"}
              for key in ("o1", "o2", "o3", "l1", "l2")]
    bot, _, _ = live_bot
    bot.db.pool.fetch = AsyncMock(side_effect=[queue, ledger])
    rows, total, page = asyncio.run(bot_queue._fetch_queue_page(bot, 0))
    assert [row["id"] for row in rows] == [1, 3, 2]
    assert [row["track_ev_loss_bb"] for row in rows] == [6.0, 4.0, 0.2]
    assert (total, page) == (3, 0)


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


def test_queue_feed_qex_submenu_callback_data():
    from src.training import queue_feed as qf

    base = dict(decision_idx=0, hero_cat="SB", villain_cat="BB", ip_oop="OOP", position="SB")
    decs = [
        dict(base, id=71, gtow_hand_id="TM586000071", street="river", spot_category="river",
             spot_leaf="river:SRP:SBvBB:OOP:[b-c|x-b-c]:vs_bet", ev_loss_bb=22.7),
        dict(base, id=70, gtow_hand_id="TM586000070", street="flop", spot_category="flop",
             spot_leaf="flop:SRP:SBvBB:OOP:[b-c]:first_to_act", ev_loss_bb=0.,
             taken_freq=.023, correctness="INACCURACY"),
    ]
    rows = qf.qex_submenu(decs, 123456)
    assert rows[0]["callback_data"] == "qad2:123456:TM586000070:flop:0"  # flop first
    assert rows[1]["callback_data"] == "qad2:123456:TM586000071:river:0"
    assert all(len(r["callback_data"]) <= 64 for r in rows)
    assert all(len(r["text"]) <= 60 for r in rows)
    assert all(term not in rows[0]["text"] for term in
                    ("2.3%", "低頻分支", "主要策略", "GTO 頻率", "EV 差小", "打對"))
    assert "bb" not in rows[0]["text"]
    assert "損失 22.7bb" in rows[1]["text"]


@pytest.mark.integration
def test_live_add_menu_round_trip_preserves_colonated_hand_id(callback):
    bot, update, context, click = callback
    hand_id = "live:2026-07-24:abc"
    session = _mk_result(3)
    session["hands"][2]["hand_id"] = hand_id
    live_flow.load_session.return_value = {"chat_id": 99, "result": session}
    bot.db.pool.fetch = AsyncMock(return_value=[{
        "id": 70, "gtow_hand_id": hand_id, "street": "flop", "decision_idx": 0,
        "spot_category": "flop", "spot_leaf": "flop:SRP:BBvBTN:OOP:[x-b-c]:vs_bet",
        "hero_cat": "BB", "villain_cat": "BTN", "ip_oop": "OOP", "position": "BB",
        "ev_loss_bb": 0.4,
    }])
    click("lvadd:77:2")
    live_flow.load_session.assert_awaited_once_with(ANY, 77)
    update.callback_query.answer.assert_awaited_once()
    sql, key = bot.db.pool.fetch.await_args.args
    assert key == hand_id
    assert all(condition in sql for condition in ("source='live'", "NOT excluded", "NOT discarded"))
    sent = context.bot.send_message.await_args
    assert sent.args[0] == 99 and "Hand 3" in sent.args[1]
    button = sent.kwargs["reply_markup"]["inline_keyboard"][0][0]
    assert button["callback_data"] == f"qad2:0:{hand_id}:flop:0"
    bot._queue_add_manual = AsyncMock()
    click(button["callback_data"])
    bot._queue_add_manual.assert_awaited_once_with(update, context, (hand_id, "flop", 0))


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


@pytest.mark.integration
@pytest.mark.parametrize("plan", [False, True])
def test_queue_clear_refreshes_only_the_originating_card(live_bot, plan):
    from types import SimpleNamespace

    bot, update, _ = live_bot
    bot.db.pool.execute = AsyncMock()
    bot.db.pool.fetch = AsyncMock(return_value=[])
    data = "qcl:17:0:completed:plan" if plan else "qcl:17:0:mistake"
    markup = {"inline_keyboard": [[{"text": "完成", "callback_data": data}]]}
    query = update.callback_query = SimpleNamespace(
        data=data, message=SimpleNamespace(reply_markup=markup), answer=AsyncMock(),
        edit_message_text=AsyncMock(), edit_message_reply_markup=AsyncMock(),
    )
    asyncio.run(bot_queue.handle_queue_button(bot, update, None))
    assert bot.db.pool.execute.await_args.args[1:] == (17, "completed" if plan else "mistake")
    query.answer.assert_awaited_once()
    if plan:
        query.edit_message_text.assert_not_awaited()
        revised = query.edit_message_reply_markup.await_args.kwargs["reply_markup"]
        assert "✅" in revised["inline_keyboard"][0][0]["text"]
    else:
        query.edit_message_reply_markup.assert_not_awaited()
        assert "已清空" in query.edit_message_text.await_args.args[0]
