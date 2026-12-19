import asyncio
import json
import sqlite3
from datetime import datetime, timezone
from unittest.mock import ANY, AsyncMock

import pytest

from scripts import live_flow as cli
from src.gtow import solution_url as gtow_solution_url
from src.ledger.spot_taxonomy import walk_spots_from_parsed
from src.live import flow as live_flow
from src.live.parser import parse_block
from src.live.report import (
    PER_PAGE,
    _hand_desc_line,
    render_session_page,
    session_page_buttons,
)

from .examples import _mk_hand, _mk_result

pytestmark = pytest.mark.telegram


def test_live_report_marks_only_repaired_hand_line_and_refusal_echo():
    """Repairs are auditable as exact diffs, never a vague header marker."""
    result = _mk_result(3)
    notes = ["hero_hand Jd7d→Qd7d", "flop Jc9d3h→Qc9d3h"]
    result["hands"][0]["repairs"] = [*notes, "HU pot 動作歸屬修補"]
    result["hands"][2].update(ok=False, error="literal_conflict", refusal=["river 出現重複牌"])
    html = render_session_page(result)[0]
    repaired, rest = html.split("Hand 2")
    assert "無明顯偏差：" not in html and "已自動校正" not in html
    assert "校正：翻後 HU 動作歸屬校正" in repaired
    for note in notes:
        assert note in repaired and note not in rest
    assert "river 出現重複牌" in rest and "重傳" in rest


@pytest.mark.integration
def test_recent_session_reopens_at_first_page_and_tracks_new_message(callback):
    bot, update, context, click = callback
    result = dict(_mk_result(PER_PAGE + 1), date="2026-07-31")
    session = {"id": 42, "session_key": "live:2026-07-31:x", "chat_id": 99,
               "message_id": 777, "page": 1,
               "created_at": datetime(2026, 7, 31, 10, tzinfo=timezone.utc)}
    bot.db.pool.fetch = AsyncMock(return_value=[{
        "id": 42, "created_at": session["created_at"], "date": result["date"],
        "hands": PER_PAGE + 1, "mistakes": 0,
    }])
    update.message.text = "/lives"
    asyncio.run(bot.live_sessions_command(update, context))
    sql, chat_id, limit = bot.db.pool.fetch.await_args.args
    assert (chat_id, limit) == (99, 8)
    assert "WHERE chat_id=$1" in sql and "ORDER BY created_at DESC" in sql
    reply = update.message.reply_text.await_args
    assert "7/31" in reply.args[0] and f"{PER_PAGE + 1} 手" in reply.args[0]
    button = reply.kwargs["reply_markup"].inline_keyboard[0][0]
    assert button.callback_data == "lvs:42"
    live_flow.load_session.return_value = dict(session, result=result)
    context.bot.send_message.return_value.message_id = 888
    click(button.callback_data)
    live_flow.load_session.assert_awaited_once_with(ANY, 42)
    update.callback_query.answer.assert_awaited_once()
    sent = context.bot.send_message.await_args
    assert sent.args[0] == 99 and "第 1/2 頁" in sent.args[1]
    assert any(b.callback_data == "lvpg:42:1"
               for row in sent.kwargs["reply_markup"].inline_keyboard for b in row)
    live_flow.set_session_message.assert_awaited_once_with(ANY, 42, 888)


@pytest.mark.integration
def test_page_navigation_does_not_overwrite_a_concurrent_hand_correction(callback):
    bot, update, _, click = callback
    stale = _mk_result(PER_PAGE + 1)
    live_flow.load_session.return_value = {"id": 42, "chat_id": 99, "result": stale}
    update.callback_query.edit_message_text = AsyncMock()
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    db.execute("CREATE TABLE live_sessions(id INTEGER, chat_id INTEGER, page INTEGER, result_json TEXT)")
    corrected = json.dumps(_mk_result(PER_PAGE + 2))
    db.execute("INSERT INTO live_sessions VALUES (42, 99, 0, ?)", (corrected,))
    db.execute("INSERT INTO live_sessions VALUES (43, 98, 0, ?)", (corrected,))

    async def execute(sql, *args):
        return db.execute(sql, {str(i): v for i, v in enumerate(args, 1)}).fetchone()

    pool = bot.db.pool
    pool.fetchrow = pool.execute = AsyncMock(side_effect=execute)
    click("lvpg:42:1")
    assert tuple(db.execute("SELECT page, result_json FROM live_sessions WHERE id=42").fetchone()) == (1, corrected)
    assert pool.fetchrow.await_count + live_flow.load_session.await_count == 1
    assert f"{PER_PAGE + 2} 手" in update.callback_query.edit_message_text.await_args.args[0]
    click("lvpg:43:1")
    assert db.execute("SELECT page FROM live_sessions WHERE id=43").fetchone()[0] == 0
    update.callback_query.edit_message_text.assert_awaited_once()
    db.close()
    assert "第 2/2 頁" in update.callback_query.edit_message_text.await_args.args[0]


def test_live_report_summary_line_breaks_out_severity_buckets():
    result = _mk_result(5)
    hands = result["hands"] = [_mk_hand(1, "❌"), *(_mk_hand(i, "⚠️") for i in range(2, 6))]
    hands[2]["decisions"][0].update(severity="✅", ev_loss=.03, taken_freq=0.)
    hands[3]["decisions"][0].update(severity="❓", ev_loss=None, ungraded_reason="offrange")
    hands[4]["decisions"][0].update(severity="✅", ev_loss=0., best="C", taken_freq=1.)
    html = render_session_page(result)[0]
    counts = next(line for line in html.splitlines() if "❌ 錯誤" in line)
    for label in ("❌ 錯誤 1", "⚠️ 偏差 1", "☑️ 低頻 1", "❓ 無法評分 1", "✅"):
        assert label in counts
    assert "圖例" in html and "近乎無損" in html


@pytest.mark.parametrize("pot,label", [
    ("single_raised", "SRP"), ("squeezed", "Squeeze Pot"), ("3bet", "3B Pot"),
    ("4bet", "4B Pot"), ("limped", "limp"), ("unopened", None),
])
def test_pot_label(pot, label):
    hand = _mk_hand(1)
    hand["hand_row"]["pot_type"] = pot
    title = _hand_desc_line(hand)
    assert "跛入池" not in title
    if label:
        assert label in title
    else:
        assert "unopened" not in title and "未開池" not in title


@pytest.mark.integration
def test_live_9max_utg_call_uses_8max_approx_without_false_checkmark(monkeypatch):
    """Session 20 Hand 8: UTG9 -> UTG is the intended 8-max approximation,
    but ATo call at 0% with no action EV must never render as a standard hand."""
    monkeypatch.setattr(gtow_solution_url, "build_last_hero_hand_url",
                        lambda *_args, **_kwargs: None)
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation", lambda _hand: ({
        ("preflop", 0): {
            "hero_action": "C", "hero_action_label": "Call", "hero_freq": 0.0,
            "gto_action": "F", "gto_action_label": "Fold", "gto_freq": 1.0,
            "all_freqs": {"F": 1.0},
        },
    }, {}))

    result = live_flow.process_batch(
        "Eff 27bb utg9 r2 hero +1 call ATo",
        date_str="2026-08-30", progress=lambda _message: None)
    hand = result["hands"][0]
    parsed = json.loads(hand["hand_row"]["parsed_json"])
    assert parsed["players_at_table"] == 8
    assert parsed["hero_position"] == "UTG+1"
    assert parsed["preflop_actions"] == "R2-C-F-F-F-F-F-F"
    assert hand["decisions"][0]["ungraded_reason"] == "off_tree_action"
    assert hand["decisions"][0]["severity"] == "❌"
    assert hand["dec_rows"][0]["excluded"]
    assert "no_ev" in hand["dec_rows"][0]["approx_flags"]

    # Existing live_sessions payloads have the row flag but not the display
    # reason. Rendering must repair them without requiring another resend.
    hand["decisions"][0]["ungraded_reason"] = None
    hand["decisions"][0]["severity"] = "❓"
    html, _prev, _next = render_session_page(result, 0)
    assert "Hand 1</b> · UTG+1 ATo · 27bb · SRP · ❌" in html
    assert "❌ preflop Call（GTO 0%）→ 建議 Fold（100%）" in html
    assert "EV loss 無法可靠計算" in html
    assert "❓ 無法評分 1" not in html  # The same off-tree action already counts as an error.


def test_live_report_displays_hand_classes_without_exact_suits():
    result = _mk_result(2)
    result["hands"][0]["hand_row"]["hero_hand"] = "5c5h"
    result["hands"][1]["hand_row"]["hero_hand"] = "Kh8h"
    html, _prev, _next = render_session_page(result, 0)
    assert "<b>Hand 1</b> · CO 55" in html
    assert "<b>Hand 2</b> · CO K8s" in html
    assert "5☘️5♥️" not in html
    assert "K♥️8♥️" not in html


@pytest.mark.integration
def test_live_report_uses_actual_river_bet_not_solver_bucket():
    """The solver may grade an off-tree 10bb bet through its 12.5bb bucket,
    but the report must echo the player's real action, never rewrite history."""
    raw = "Eff 35bb Hj raise hero bb call Kc8c\n\n9cQcTs x b1.5 call\n\nJc x x\n\nAs b10 call\n\nWins"
    hand = parse_block(raw)
    river = next(s for s in walk_spots_from_parsed(hand) if s["street"] == "river" and s["hero_pos"] == "BB")
    assert (river["hero_action_raw"], river["hero_size"]) == ("R10", 10.0)

    # Existing sessions stored the solver size. Recover the played bet at display time.
    result = _mk_result(1)
    result["hands"][0]["hand_row"]["parsed_json"] = json.dumps(hand)
    result["hands"][0]["decisions"] = [
        _decision("river", "R12.5", "BET 12.5bb", "X", "Check", 0.65, 0.65, severity="❌"),
    ]
    html, _prev, _next = render_session_page(result, 0)
    assert "river BET 10bb" in html
    assert "river BET 12.5bb" not in html


@pytest.mark.parametrize("page,nav", [(0, (False, True)), (1, (True, True)), (2, (True, False))])
def test_page_split(page, nav):
    html, prev, following = render_session_page(_mk_result(2 * PER_PAGE + 1), page)
    assert (prev, following) == nav
    assert f"第 {page + 1}/3 頁" in html


@pytest.mark.parametrize("bad", [0, -3])
def test_session_pagination_rejects_non_positive_page_sizes(bad):
    result = _mk_result(1)
    with pytest.raises(ValueError, match="per_page"):
        render_session_page(result, 0, per_page=bad)
    with pytest.raises(ValueError, match="per_page"):
        session_page_buttons(result, session_id=7, page=0, per_page=bad)


def _decision(street, taken, label, best, best_label, loss, frequency, **extra):
    return {
        "street": street, "idx": 0, "taken": taken, "taken_label": label, "best": best,
        "best_label": best_label, "ev_loss": loss, "gto_freq": frequency,
        "discarded": False, "severity": "✅", **extra,
    }


def test_live_report_shows_first_low_frequency_branch_before_offrange():
    result = _mk_result(1)
    hand = result["hands"][0]
    hand["decisions"] = [
        _decision("preflop", "C", "Call", "R8", "Raise 8bb", 0.0, 0.665, taken_freq=0.335),
        _decision("turn", "R3.9", "BET 3.9bb", "R14.75", "BET 14.75bb", 0.0521, 0.537),
        {"street": "river", "ev_loss": None, "severity": "❓", "taken": "R15", "ungraded_reason": "offrange"},
    ]
    hand["dec_rows"] = [{"street": "turn", "decision_idx": 0, "taken_freq": 0.0050000003539}]
    html, _p, _n = render_session_page(result, 0)
    assert "ℹ️ preflop" not in html
    turn = next(line for line in html.splitlines() if "ℹ️ turn" in line)
    for value in ("BET 3.9bb", "0.5%", "BET 14.75bb", "54%", "0.05bb"):
        assert value in turn
    assert "❓ river 起未評分" in html


@pytest.mark.parametrize("idx,decision,frequency,shown", [
    (1, _decision("preflop", "F", "Fold", "RAI", "All-in 17bb", .052, .95), 0., "0%"),
    (11, _decision("flop", "X", "Check", "R1.5", "BET 1.5bb", 0., .922000050545), .0110000008717, "1.1%"),
])
def test_low_loss_rare_action_reports_frequency_without_claiming_mistake(idx, decision, frequency, shown):
    result = _mk_result(1)
    hand = result["hands"][0]
    hand.update(idx=idx, decisions=[dict(decision, taken_freq=frequency)])
    html = render_session_page(result)[0]
    assert "☑️ 低頻 1" in html
    assert "☑️" in next(line for line in html.splitlines() if f"Hand {idx}" in line)
    line = next(line for line in html.splitlines() if f"☑️ {decision['street']}" in line)
    for value in (decision["taken_label"], shown, decision["best_label"],
                  f"{decision['gto_freq']:.0%}", f"{decision['ev_loss']:.2f}bb"):
        assert value in line


@pytest.mark.parametrize("reason, taken, detail", [
    ("no_solution", "F", "沒有此行動線"),
    ("multiway_unresolved", "X", "無法可靠簡化"),
    ("multiway_structure_recast", "R5", "改變 pot class"),
])
def test_ungraded_flop_explains_exclusion(reason, taken, detail):
    result = _mk_result(1)
    result["hands"][0]["decisions"] = [{
        "street": "flop", "ev_loss": None, "severity": "❓", "taken": taken,
        "ungraded_reason": reason, "discarded": False,
    }]
    html = render_session_page(result)[0]
    line = next(line for line in html.splitlines() if "❓ flop" in line)
    assert detail in line


def test_report_identifies_projected_opponent():
    result = _mk_result(1)
    result["hands"][0]["multiway_projection"] = {"positions": ["UTG+1", "BB"], "label": "UTG+1 vs BB"}
    assert "UTG+1 vs BB" in render_session_page(result)[0]


@pytest.mark.parametrize('raw,phase,percent,expected', [
    ('Icm 9% avg 29bb hero lj AQo', '9%', 9, 'ICM 9%'),
    ('Icm near bubble avg 30bb hero lj AQo', '15.2%', 15.2, 'ICM near bubble (15.2%)'),
    ('Icm FT hero lj AQo', 'FT', None, 'ICM FT'),
])
def test_live_hand_title_shows_icm_stage(raw, phase, percent, expected):
    hand = _mk_hand(7)
    hand['raw'] = raw
    hand['hand_row']['parsed_json'] = json.dumps({
        'tournament_type': 'icm', 'phase': phase,
        'players_remaining_percent': percent,
    })
    title = _hand_desc_line(hand)
    assert "Hand 7" in title and expected in title
    hand["hand_row"]["parsed_json"] = json.dumps({"tournament_type": "chipev", "phase": phase})
    assert "ICM" not in _hand_desc_line(hand)


@pytest.mark.integration
def test_live_json_out_retains_dec_rows_and_still_renders(tmp_path, monkeypatch):
    result = dict(_mk_result(1), date="2026-07-24")
    played = datetime(2026, 7, 24, tzinfo=timezone.utc)
    result["hands"][0]["hand_row"]["played_at"] = played
    result["hands"][0]["dec_rows"] = [dict(ev_loss_bb=.25, created_at=played)]
    path = tmp_path / "report.json"
    monkeypatch.setattr(live_flow, "process_batch", lambda *_: result)
    monkeypatch.setattr("sys.argv", ["live_flow", "--text", "hand", "--dry-run", "--json-out", str(path)])
    asyncio.run(cli.main())
    payload = json.loads(path.read_text())

    hand = payload["hands"][0]
    assert datetime.fromisoformat(hand["hand_row"]["played_at"]) == played
    row, = hand["dec_rows"]
    assert row["ev_loss_bb"] == .25 and datetime.fromisoformat(row["created_at"]) == played
    assert "Hand 1" in render_session_page(payload)[0]


def test_archived_hand_14_shows_rare_checks_before_offrange_without_scoring():
    result = _mk_result(1)
    hand = result["hands"][0]
    hand.update(idx=14, decisions=[
        _decision("flop", "X", "Check", "R1.1", "Bet 1.1bb", None, None),
        _decision("turn", "X", "Check", "R2.9", "Bet 2.9bb", None, None),
        _decision("river", "X", "Check", None, None, None, None, ungraded_reason="offrange"),
    ])
    hand["hand_row"].update(hero_hand="AsKc", parsed_json={"_single_stack_note": "CO 30→32bb、BB 10→11bb"})
    hand["dec_rows"] = [
        {"street": street, "decision_idx": 0, "ev_loss_bb": loss, "taken_freq": freq,
         "excluded": True, "approx_flags": ["single_stack_approximation"]}
        for street, loss, freq in [("turn", .0893, 0), ("flop", 0, .0119737), ("river", None, None)]
    ]
    before = json.dumps(result)
    html = render_session_page(result)[0]
    assert json.dumps(result) == before
    assert "低頻 2" not in html and "CO 30→32bb" in html
    assert "近似 1" in html and "其餘標準" not in html
    for street, freq, bet, loss in [("flop", "1.2%", "1.1bb", "0.00bb"),
                                    ("turn", "0%", "2.9bb", "0.09bb")]:
        line = next(line for line in html.splitlines() if f"☑️ {street} Check" in line)
        assert all(value in line for value in (freq, bet, loss))
    assert html.index("☑️ flop") < html.index("☑️ turn") < html.index("❓ river 起未評分")


@pytest.mark.parametrize("other,marker", [("✅", "≈"), ("⚠️", "⚠️"), ("❌", "❌")])
def test_hand_2_ato_snapped_river_is_review_only_and_preserves_other_errors(other, marker):
    result = _mk_result(2)
    hand = result["hands"][1] = _mk_hand(2, other)
    hand["hand_row"].update(position="BB", hero_hand="ATo", preflop_depth_bb=24)
    hand["dec_rows"] = [dict(street="river", decision_idx=0, excluded=True,
                             ev_loss_bb=.4348, approx_flags=["sizing_snap"], taken_code="R6")]
    hand["decisions"].append(dict(
        street="river", idx=0, severity="❓", ev_loss=.4348, discarded=False,
        taken="R6", taken_label="BET 3bb", taken_freq=0, best="X", best_label="Check",
        gto_freq=.9999956547666262, ungraded_reason=None,
    ))
    original = json.dumps(result)
    html = render_session_page(result)[0]
    counts = html.splitlines()[1]
    assert "下注尺寸近似 1" in counts
    assert ("❌ 錯誤 1" in counts) == (other == "❌")
    assert f"Hand 2</b> · BB ATo · 24bb · SRP · {marker}" in html
    river = next(line for line in html.splitlines() if "river" in line)
    assert all(part in river for part in ("≈", "BET 3bb", "6bb", "Check", "100%", "估算", "0.43bb", "不計分"))
    assert json.dumps(result) == original


@pytest.mark.integration
@pytest.mark.parametrize("data", ["lvs:42", "qpg:0", "qex:12", "qsrc:12", "daily:plan"])
def test_menu_delivery_does_not_wait_for_slow_callback_ack(callback, data):
    from types import SimpleNamespace
    from src.telegram_bot import daily

    bot, update, context, _ = callback
    update.effective_user = update.effective_chat
    query = update.callback_query
    query.data = data
    delivered = asyncio.Event()

    async def notify(*args, **kwargs):
        delivered.set()
        return SimpleNamespace(message_id=101)

    async def ack(*args, **kwargs):
        await delivered.wait()

    query.answer.side_effect = ack
    query.edit_message_text = AsyncMock(side_effect=notify)
    context.bot.send_message.side_effect = notify
    bot.db.pool.fetch = AsyncMock(return_value=[])
    bot.db.pool.fetchrow = AsyncMock(return_value={
        "kind": "review", "ref_hand_id": None, "label": "review", "source_hands": []})
    live_flow.load_session.return_value = {"id": 42, "chat_id": 99, "result": _mk_result(1)}
    handler = daily.show(bot, update, context) if data.startswith("daily:") else bot.handle_live_button(update, context)
    asyncio.run(asyncio.wait_for(handler, 2))
    assert delivered.is_set()
    query.answer.assert_awaited_once()


@pytest.mark.integration
def test_repeated_queue_page_acknowledges_unchanged_menu(callback):
    from src.telegram_bot.markup import BadRequest

    bot, update, context, _ = callback
    query = update.callback_query
    query.data = "qpg:0"
    query.edit_message_text = AsyncMock(side_effect=BadRequest("Message is not modified"))
    bot.db.pool.fetch = AsyncMock(return_value=[])
    asyncio.run(bot.handle_live_button(update, context))
    query.answer.assert_awaited_once()
    context.bot.send_message.assert_not_awaited()
