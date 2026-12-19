"""Telegram edge responses remain bound to the report revision that produced them."""
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.live import flow, report
from .examples import _mk_hand, _mk_result

pytestmark = pytest.mark.integration


def test_saved_menu_covers_all_pages_and_reasons_and_replaces_stale_session(postgres):
    async def scenario(conn):
        await conn.execute("""
            CREATE TEMP TABLE live_sessions (
                id bigserial PRIMARY KEY, chat_id bigint, user_id bigint DEFAULT 7,
                message_id bigint, session_key text, result_json jsonb,
                UNIQUE(user_id,session_key))
        """)
        result = _mk_result(report.PER_PAGE + 1)
        result["hands"][0] = _mk_hand(1, failed=True)
        sid = await flow.save_session(conn, "batch", 7, result)
        stored = await flow.load_session(conn, sid)
        menu = stored["result"]["telegram_menu"]
        assert len(menu["pages"]) == 2
        for page, payload in enumerate(menu["pages"]):
            assert payload == {
                "text": report.render_session_page(result, page)[0],
                "parse_mode": "HTML", "disable_web_page_preview": True,
                "reply_markup": {"inline_keyboard": report.session_page_buttons(result, sid, page)},
            }
        assert menu["reasons"][0] == "H1 · " + report._failure_help(result["hands"][0])[0]
        assert menu["reasons"][-1].startswith("H11 · ")
        result = _mk_result(1)
        assert await flow.save_session(conn, "batch", 7, result) == sid
        saved = (await flow.load_session(conn, sid))["result"]
        assert len(saved["telegram_menu"]["pages"]) == 1
        assert len(saved["telegram_menu"]["reasons"]) == 1

    postgres(scenario)


@pytest.mark.parametrize("concurrent", [False, True])
def test_old_worker_report_appears_before_menu_backfill_and_never_reverts_edits(postgres, live_bot, concurrent):
    async def scenario(conn):
        await conn.execute("""
            CREATE TEMP TABLE live_sessions (
                id bigint PRIMARY KEY, chat_id bigint, message_id bigint, result_json jsonb)
        """)
        bot, update, _ = live_bot
        bot.db.pool = conn
        bot.request_scoped = True
        uid = update.effective_chat.id
        old = _mk_result(2)
        await conn.execute("INSERT INTO live_sessions VALUES (42,$1,NULL,$2)", uid, json.dumps(old))
        update.callback_query = SimpleNamespace(data="lvs:42", answer=AsyncMock())
        async def send(chat_id, text, **options):
            assert chat_id == uid
            assert text == report.render_session_page(old)[0]
            assert (await flow.load_session(conn, 42))["result"] == old
            if concurrent:
                await conn.execute("UPDATE live_sessions SET result_json=$1", json.dumps(_mk_result(1)))
            return SimpleNamespace(message_id=900)

        api = SimpleNamespace(send_message=AsyncMock(side_effect=send))
        await bot.handle_live_button(update, SimpleNamespace(bot=api))
        sent = api.send_message.await_args.args[1]
        assert sent == report.render_session_page(old)[0]
        current = (await flow.load_session(conn, 42))["result"]
        if concurrent:
            assert current == _mk_result(1)
        else:
            assert current["telegram_menu"]["pages"][0]["text"] == sent

    postgres(scenario)
