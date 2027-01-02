import asyncio
import json
from types import SimpleNamespace
from unittest.mock import ANY, AsyncMock, MagicMock, Mock

import pytest

from src.gtow import api as gto_api
from src.live import flow as live_flow
from src.live.flow import overwrite_hand, resend_entry_can_replace
from src.live.report import render_session_page
from src.telegram_bot.markup import BadRequest
from src.training import queue_sources

from .examples import _mk_hand, _mk_result, _resend_dec_row

pytestmark = pytest.mark.telegram


@pytest.mark.parametrize("excluded, graded", [(None, 1), (True, 0), (False, 1)])
def test_resend_preserves_number_and_recomputes_graded_count(excluded, graded):
    result = _mk_result(3)
    replacement = _mk_hand(1, sev="❌")
    if excluded is not None:
        replacement["dec_rows"] = [_resend_dec_row(excluded=excluded, ev=0.5)]
    out = live_flow.splice_hand(result, 1, replacement)
    assert out["hands"][1]["idx"] == 2
    assert out["hands"][1]["decisions"][0]["severity"] == "❌"
    assert out["totals"]["mistakes"] == 1
    assert out["totals"]["graded"] == graded
    if excluded:
        assert not out["queue"]


@pytest.mark.integration
@pytest.mark.parametrize("added_by,has_other,rebuild", [
    ("auto", True, "new"), ("auto", True, "old"), ("auto", True, None),
    ("auto", True, RuntimeError("solver unavailable")),
    ("live", False, None), ("manual", False, None),
])
def test_remove_source_hand_reconciles_drill(monkeypatch, added_by, has_other, rebuild):
    from src.training import queue_feed as qf

    kept = [{"hand_id": "keep-hand", "ev_loss_bb": 0.35}] if has_other else []
    sources = [{"hand_id": "old-hand", "ev_loss_bb": 0.25}, *kept]
    conn = AsyncMock()
    conn.fetch.return_value = [{
        "id": 1, "kind": "drill", "added_by": added_by, "drill_url": "old",
        "depth_scope": "all", "source_hands": json.dumps(sources) if has_other else sources,
    }]
    builder = AsyncMock(side_effect=rebuild) if isinstance(rebuild, Exception) else AsyncMock(return_value=rebuild)
    monkeypatch.setattr(qf, "queue_drill_url_from_sources", builder)
    asyncio.run(qf.remove_source_hand(conn, "old-hand"))

    conn.fetch.assert_awaited_once_with(ANY, "old-hand")
    conn.execute.assert_awaited_once()
    sql, row_id, *args = conn.execute.await_args.args
    assert row_id == 1
    if not kept and added_by == "live":
        builder.assert_not_awaited()
        for field in ("clear_reason='resend'", "source_hands='[]'::jsonb", "n_sources=0",
                      "drill_url=NULL", "gtow_drill_id=NULL"):
            assert field in sql
        return

    builder.assert_awaited_once_with(conn, kept, depths=queue_sources.depths_for_scope("all"))
    assert "gtow_drill_id=NULL" not in sql
    assert json.loads(args[0]) == kept
    assert args[1:3] == [0.35 if kept else 0, len(kept)]
    assert ("gtow_training_started_at=NULL" in sql) == (rebuild == "new")
    assert ("gtow_baseline_totals=NULL" in sql) == (rebuild == "new")
    if rebuild == "new":
        assert "depth_scope=$6" in sql and args[3:] == ["new", "all"]
    elif rebuild == "old":
        assert args[3:] == ["old"]
    else:
        assert "drill_url=" not in sql and not args[3:]


@pytest.mark.parametrize("failed", [True, False])
def test_offrange_message_distinguishes_failed_retries(failed):
    result = _mk_result(1)
    result["hands"][0]["decisions"] = [{
        "street": "flop", "ev_loss": None, "severity": "❓", "taken": "C",
        "ungraded_reason": "offrange", "discarded": False, "depth_escalation_failed": failed,
    }]
    html = render_session_page(result)[0]
    assert ("升格評分失敗" in html) == failed
    assert "已嘗試升一格近似，仍無範圍" not in html


@pytest.mark.integration
def test_resend_prompt_and_reply_consume_pending_state_once_without_deadlock(callback):
    bot, update, context, click = callback
    result = _mk_result(2)
    result["hands"][1].update(echo="CO A7s", repairs=["HU pot 動作歸屬修補"])
    live_flow.load_session.return_value = {"chat_id": 99, "result": result}
    bot._live_resend_pending = {}
    click("lvr:42:1")
    live_flow.load_session.assert_awaited_once_with(ANY, 42)
    assert bot._live_resend_pending[99] == (556028753, 42, 1)
    prompt = context.bot.send_message.await_args.args[1]
    assert "Hand 2" in prompt and "CO A7s" in prompt and "翻後 HU 動作歸屬校正" in prompt
    bot._live_pending = set()
    bot._apply_live_resend = AsyncMock()
    bot._touch_user = AsyncMock()
    update.message.text = "Eff 30bb hero co A7s open"
    asyncio.run(asyncio.wait_for(bot.handle_message(update, context), timeout=5))
    bot._apply_live_resend.assert_awaited_once_with(update, context, 42, 1, update.message.text)
    assert 99 not in bot._live_resend_pending


@pytest.mark.integration
def test_overwrite_hand_locks_session_and_updates_ledger_queue_session_atomically():
    result = _mk_result(2)
    result["date"] = "2026-07-24"
    result["hands"][0]["hand_id"] = "old-hand"
    result["telegram_menu"] = {"pages": [{"text": "stale"}]}
    new_entry = _mk_hand(1, sev="✅")
    new_entry["hand_id"] = "new-hand"
    new_entry["hand_row"] = {"gtow_hand_id": "new-hand", "source": "live"}
    new_entry["dec_rows"] = [_resend_dec_row("new-hand")]

    tx = MagicMock()
    conn = SimpleNamespace(
        transaction=lambda: tx,
        fetchrow=AsyncMock(return_value={
            "id": 42, "session_key": "s", "chat_id": 99, "message_id": 777,
            "page": 0, "result_json": json.dumps(result),
        }),
        fetch=AsyncMock(return_value=[]), execute=AsyncMock(), executemany=AsyncMock(), fetchval=AsyncMock(),
    )
    def require_transaction(*args):
        tx.__aenter__.assert_awaited_once()
        tx.__aexit__.assert_not_awaited()
    conn.execute.side_effect = require_transaction
    out = asyncio.run(overwrite_hand(conn, 42, 0, new_entry))

    assert out["ok"], "overwrite succeeds"
    tx.__aexit__.assert_awaited_once()
    query, session_id = conn.fetchrow.await_args.args
    assert session_id == 42 and "FOR UPDATE" in query
    writes = [call.args for call in conn.execute.await_args_list]
    assert any("DELETE FROM ledger_decisions" in sql for sql, *_ in writes)
    assert any("INSERT INTO ledger_hands" in sql for sql, *_ in writes)
    updates = [args for sql, *args in writes if "UPDATE live_sessions" in sql]
    assert len(updates) == 1
    assert updates[0][::2] == [42, 0]
    menu = json.loads(updates[0][1])["telegram_menu"]
    assert menu["pages"][0]["text"] == render_session_page(out["result"])[0]


def test_overwrite_hand_failed_replacement_is_non_destructive():
    conn = Mock()
    out = asyncio.run(live_flow.overwrite_hand(conn, 42, 0, {"ok": False, "error": "parse_failed"}))
    assert not out["ok"] and out["error"] == "replacement_failed"
    conn.transaction.assert_not_called()


def test_ungraded_resend_can_replace_only_an_ungraded_session_hand():
    corrected = {"ok": True, "dec_rows": [_resend_dec_row(excluded=True)]}
    assert resend_entry_can_replace({"ok": False}, corrected)
    assert not resend_entry_can_replace({"ok": True, "dec_rows": [_resend_dec_row()]}, corrected)
    assert resend_entry_can_replace({"ok": True, "dec_rows": [_resend_dec_row(ev=None)]}, corrected)


@pytest.mark.parametrize("outcome", ["ungraded", "failed", "message_gone", "unchanged", "ack_timeout"])
@pytest.mark.integration
def test_live_resend(live_bot, monkeypatch, outcome):
    bot, update, status = live_bot
    result = dict(_mk_result(2), date="2026-07-24")
    result["hands"][1] = {"idx": 2, "ok": False, "error": "parse_failed", "dec_rows": []}
    session = {"id": 42, "chat_id": 99, "message_id": 777, "result": result}
    entry = _mk_hand(2, failed=outcome == "failed")
    if outcome == "ungraded":
        entry["dec_rows"] = [_resend_dec_row(ev=None, excluded=True)]
        entry["decisions"] = [{"street": "preflop", "idx": 0, "leaf": "l", "ev_loss": None,
                               "severity": "❓", "ungraded_reason": "offrange",
                               "discarded": False, "limp_origin": False}]
    elif outcome != "failed":
        entry["dec_rows"] = [_resend_dec_row()]

    bot.session_manager = SimpleNamespace(_openai_coach_client=object())
    identities = []

    def process(block, date, *, create_response=None):
        assert callable(create_response)
        assert (block, date) == ("corrected block", "2026-07-24")
        bot.db.pool.acquire.assert_not_called()
        identities.append(gto_api.current_identity()[2])
        return entry

    async def overwrite(conn, sid, index, new_entry):
        result["hands"][index] = new_entry
        return {"ok": True, "session": session, "result": result, "page": 0}

    monkeypatch.setattr(live_flow, "load_session", AsyncMock(return_value=session))
    monkeypatch.setattr(live_flow, "process_resend_block", process)
    monkeypatch.setattr(live_flow, "overwrite_hand", AsyncMock(side_effect=overwrite))
    if outcome == "ack_timeout":
        update.message.reply_text.side_effect = [status, TimeoutError(), SimpleNamespace(message_id=103)]
    error = {"message_gone": RuntimeError("gone"), "unchanged": BadRequest("Message is not modified")}
    edit = AsyncMock(side_effect=error.get(outcome))
    context = SimpleNamespace(bot=SimpleNamespace(edit_message_text=edit))
    with gto_api.request_scope(update.effective_user.id, Mock()):
        asyncio.run(bot._apply_live_resend(update, context, 42, 1, "corrected block"))

    live_flow.load_session.assert_awaited_once_with(ANY, 42)
    bot._get_user_refresh_token.assert_awaited_once_with(556028753)
    assert identities == [556028753]
    if outcome == "failed":
        live_flow.overwrite_hand.assert_not_awaited()
        status.edit_text.assert_awaited_once_with(live_flow.resend_failure_message(1, entry))
        edit.assert_not_awaited()
        return
    live_flow.overwrite_hand.assert_awaited_once_with(ANY, 42, 1, entry)
    status.delete.assert_awaited_once()
    assert edit.await_args.kwargs["chat_id"] == 99
    assert edit.await_args.kwargs["message_id"] == 777
    reply = update.message.reply_text.await_args.args[0]
    if outcome == "message_gone":
        live_flow.set_session_message.assert_awaited_once_with(ANY, 42, 102)
        assert reply == render_session_page(result, 0)[0]
    else:
        live_flow.set_session_message.assert_not_awaited()
        assert update.message.reply_text.await_count == 2
        assert "Hand 2 已更新" in reply


@pytest.mark.integration
def test_resend_pending_ignores_non_owner_in_shared_chat(callback):
    bot, update, context, _ = callback
    bot._live_resend_pending = {99: (556028753, 42, 1)}
    bot._live_pending = set()
    bot._apply_live_resend = AsyncMock()
    bot._find_hh_hand = AsyncMock(return_value={"hand_id": "hh1", "hero_position": "CO", "hero_hand": "AsKd"})
    bot._analyze_hh_hand = AsyncMock()
    bot.db = None
    update.effective_user = SimpleNamespace(id=123456)
    update.message.text = "not the owner"
    asyncio.run(bot._handle_message_inner(update, context))
    bot._apply_live_resend.assert_not_awaited()
    bot._analyze_hh_hand.assert_awaited_once()
    assert bot._live_resend_pending[99] == (556028753, 42, 1)


@pytest.mark.integration
def test_forwarded_resend_button_cannot_edit_another_chat(callback):
    bot, update, context, click = callback
    live_flow.load_session.return_value = {"chat_id": 100, "result": _mk_result(1)}
    bot._live_resend_pending = {}
    click("lvr:42:0")
    update.callback_query.answer.assert_awaited_once()
    context.bot.send_message.assert_not_awaited()
    assert not bot._live_resend_pending


def test_display_only_session_protects_graded_hands_from_ungraded_correction():
    assert not resend_entry_can_replace(_mk_hand(1, "❌"), _mk_hand(1))


def test_display_ev_cannot_replace_real_ledger_rows_with_an_empty_grade():
    original = {"ok": True, "dec_rows": [_resend_dec_row()]}
    corrected = dict(_mk_hand(1, "❌"), dec_rows=[])
    assert not resend_entry_can_replace(original, corrected)
    assert "沒有可評分決策" in live_flow.resend_failure_message(0, corrected)
