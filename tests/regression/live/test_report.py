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
    db.execute("CREATE TABLE live_sessions(id INTEGER, page INTEGER, result_json TEXT)")
    db.execute("INSERT INTO live_sessions VALUES (42, 0, 'corrected')")

    async def execute(sql, *args):
        db.execute(sql, {str(i): v for i, v in enumerate(args, 1)})

    bot.db.pool.execute = execute
    click("lvpg:42:1")
    assert db.execute("SELECT page, result_json FROM live_sessions").fetchone() == (1, "corrected")
    db.close()
    assert "第 2/2 頁" in update.callback_query.edit_message_text.await_args.args[0]


def test_live_report_summary_line_breaks_out_severity_buckets():
    hands = [_mk_hand(i, sev) for i, sev in enumerate(["❌", "⚠️", "⚠️", "⚠️", "⚠️"], 1)]
    hands[2]["decisions"][0].update(severity="✅", ev_loss=0.03, taken_freq=0.0)
    hands[3]["decisions"][0].update(severity="❓", ev_loss=None, ungraded_reason="offrange")
    hands[4]["decisions"][0].update(severity="✅", ev_loss=0.0, best="C", taken_freq=1.0)
    result = {"totals": {"hands": 5, "decisions": 5, "graded": 4,
                         "mistakes": 2, "parse_failed": 0},
              "queue": [], "hands": hands}
    html, _p, _n = render_session_page(result, 0)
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

    # Existing live_sessions payloads have the row flag but not the display
    # reason. Rendering must repair them without requiring another resend.
    hand["decisions"][0]["ungraded_reason"] = None
    hand["decisions"][0]["severity"] = "❓"
    html, _prev, _next = render_session_page(result, 0)
    assert "Hand 1</b> · UTG+1 ATo · 27bb · SRP · ❌" in html
    assert "❌ preflop Call（GTO 0%）→ 建議 Fold（100%）" in html
    assert "EV loss 無法可靠計算" in html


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


def test_live_report_marks_zero_frequency_low_loss_choice_with_checked_box():
    result = _mk_result(1)
    result["hands"][0]["hand_row"].update({
        "hero_hand": "T9s", "position": "SB", "preflop_depth_bb": 17.0,
    })
    result["hands"][0]["decisions"] = [
        _decision("preflop", "F", "Fold", "RAI", "All-in 17bb", 0.052, 0.95),
    ]
    result["hands"][0]["dec_rows"] = [
        {"street": "preflop", "decision_idx": 0, "taken_freq": 0.0},
    ]
    html, _p, _n = render_session_page(result, 0)
    title = next(line for line in html.splitlines() if "Hand 1" in line)
    assert "SB T9s" in title and "17bb" in title and "☑️" in title
    action = next(line for line in html.splitlines() if "☑️ preflop" in line)
    for value in ("Fold", "0%", "All-in 17bb", "95%", "0.05bb"):
        assert value in action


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


def test_live_hand_11_marks_one_percent_flop_check_as_low_frequency():
    result = _mk_result(1)
    hand = result["hands"][0]
    hand["idx"] = 11
    hand["decisions"] = [
        _decision("flop", "X", "Check", "R1.5", "BET 1.5bb", 0.0, 0.922000050545,
                  taken_freq=0.0110000008717),
    ]
    html, _prev, _next = render_session_page(result)
    assert 'Hand 11</b> · CO A7s · 30bb · SRP · ☑️' in html
    assert '☑️ 低頻 1' in html
    assert 'flop Check（GTO 1.1%）' in html
    assert 'EV 差 0.00bb' in html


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
    result = _mk_result(1)
    result["date"] = "2026-07-24"
    result["hands"][0]["hand_row"]["played_at"] = datetime(2026, 7, 24, tzinfo=timezone.utc)
    result["hands"][0]["dec_rows"] = [{
        "gtow_hand_id": "live:2026-07-24:abc",
        "street": "flop",
        "decision_idx": 0,
        "spot_leaf": "SRP::BB::x-facing-bet",
        "ev_loss_bb": 0.25,
        "created_at": datetime(2026, 7, 24, 12, 0, tzinfo=timezone.utc),
    }]

    path = tmp_path / "report.json"
    monkeypatch.setattr(live_flow, "process_batch", lambda *_: result)
    monkeypatch.setattr("sys.argv", ["live_flow", "--text", "hand", "--dry-run", "--json-out", str(path)])
    asyncio.run(cli.main())
    payload = json.loads(path.read_text())

    assert payload["hands"][0].get("hand_row"), "hand_row retained"
    assert payload["hands"][0].get("dec_rows"), "dec_rows retained"
    assert payload["hands"][0]["dec_rows"][0]["ev_loss_bb"] == 0.25
    assert isinstance(payload["hands"][0]["dec_rows"][0]["created_at"], str), (
        "datetime normalized for JSON/session storage"
    )
    html, _prev, _next = render_session_page(payload, 0)
    assert "Hand 1" in html
