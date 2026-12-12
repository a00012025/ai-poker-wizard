from src.training import queue_sources
import asyncio
from datetime import datetime, timezone
from unittest.mock import ANY, AsyncMock

from src.live import flow as live_flow
import pytest

from src.telegram_bot import queue as bot_queue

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


def test_queue_feed_dedupe_and_reopen():
    """§5.2 idempotency primitives: entry_key identity, Python-side diff that
    only adds fresh entries' EV, and the re-open route (merge / insert / skip)."""
    from datetime import datetime, timedelta, timezone

    e = {"hand_id": "h1", "street": "flop", "decision_idx": 0,
         "ev_loss_bb": 0.5, "src": "online"}
    assert queue_sources.entry_key(e) == ("h1", "flop", 0)
    assert queue_sources.entry_key({**e, "src": "live", "ev_loss_bb": 0.7}) == queue_sources.entry_key(e)  # same semantic decision, not two EV samples
    existing = [e]
    incoming = [dict(e), {"hand_id": "h2", "street": "turn", "decision_idx": 1,
                          "ev_loss_bb": 0.3, "src": "online"}]
    fresh, add_ev = queue_sources.diff_new_entries(existing, incoming)
    assert len(fresh) == 1                                    # h1 deduped
    assert fresh[0]["hand_id"] == "h2"
    assert add_ev == 0.3                                      # only NEW ev added
    assert queue_sources.diff_new_entries(existing, [dict(e)]) == ([], 0.0)  # nothing new -> noop
    # dedupe within a single incoming batch
    assert len(queue_sources.dedupe_entries([dict(e), dict(e)])) == 1
    assert len(queue_sources.dedupe_entries([dict(e), {**e, "src": "live"}])) == 1
    # re-open routing
    c = datetime(2026, 7, 1, tzinfo=timezone.utc)
    assert queue_sources.reopen_decision(True, None, []) == "merge"     # open row exists
    assert queue_sources.reopen_decision(False, None, []) == "insert"   # never seen
    assert queue_sources.reopen_decision(False, c, [c + timedelta(days=1)]) == "skip"   # 1 new < 2
    assert queue_sources.reopen_decision(False, c, [c + timedelta(days=1),
                                            c + timedelta(days=2)]) == "insert"  # >=2 new
    assert queue_sources.reopen_decision(False, c, [c - timedelta(days=1)]) == "skip"   # pre-clear only


def test_queue_feed_qex_submenu_callback_data():
    """qex sub-menu: stable decision keys in callback_data (never the spot_leaf
    string — 64-byte limit), street order, and only material EV loss appears.
    Solver frequency / BEST_MOVE metadata belongs in Study, not this picker."""
    from src.training import queue_feed as qf
    decs = [
        {"id": 71, "gtow_hand_id": "TM586000071", "street": "river", "decision_idx": 0, "spot_category": "river",
         "spot_leaf": "river:SRP:SBvBB:OOP:[b-c|x-b-c]:vs_bet", "hero_cat": "SB",
         "villain_cat": "BB", "ip_oop": "OOP", "position": "SB", "ev_loss_bb": 22.7},
        {"id": 70, "gtow_hand_id": "TM586000070", "street": "flop", "decision_idx": 0, "spot_category": "flop",
         "spot_leaf": "flop:SRP:SBvBB:OOP:[b-c]:first_to_act", "hero_cat": "SB",
         "villain_cat": "BB", "ip_oop": "OOP", "position": "SB", "ev_loss_bb": 0.0,
         "taken_freq": 0.023, "correctness": "INACCURACY"},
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
    live_flow.load_session.return_value = {"result": session}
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
    button = sent.kwargs["reply_markup"].inline_keyboard[0][0]
    assert button.callback_data == f"qad2:0:{hand_id}:flop:0"
    bot._queue_add_manual = AsyncMock()
    click(button.callback_data)
    bot._queue_add_manual.assert_awaited_once_with(update, context, 0, (hand_id, "flop", 0))


def test_queue_feed_review_and_manual_items():
    """Review label (combo w/ suits + spot + ⚠近似), review URL fallback, and the
    manual drill item (kind/added_by/source, ev may be 0)."""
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
    decisions = [
        {"street": "preflop", "decision_idx": 0, "taken_freq": 1.0},
        {"street": "flop", "decision_idx": 0, "taken_freq": 0.023},
        {"street": "turn", "decision_idx": 0, "taken_freq": 0.01},
        {"street": "river", "decision_idx": 0, "taken_freq": 0.0},
    ]
    anchor = qf.low_frequency_anchor(decisions, "river", 0)
    assert (anchor["street"], anchor["decision_idx"]) == ("flop", 0)
    assert qf.low_frequency_anchor(decisions[:1], "preflop", 0) is None
    assert qf.low_frequency_anchor(
        [{"street": "flop", "decision_idx": 0, "taken_freq": 0.051}],
        "turn", 0) is None
