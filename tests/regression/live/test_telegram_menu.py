"""Telegram edge responses remain bound to the report revision that produced them."""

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
        result["hands"][1]["decisions"] = [dict(
            street="turn", severity="❓", ev_loss=None, discarded=False, ungraded_reason="offrange",
        )]
        sid = await flow.save_session(conn, "batch", 7, result)
        assert await flow.load_session(conn, sid + 1) is None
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
        assert all(part in menu["reasons"][1] for part in ("H2", "turn", "範圍外"))
        assert menu["reasons"][-1].startswith("H11 · ")
        result = _mk_result(1)
        assert await flow.save_session(conn, "batch", 7, result) == sid
        saved = (await flow.load_session(conn, sid))["result"]
        assert len(saved["telegram_menu"]["pages"]) == 1
        assert len(saved["telegram_menu"]["reasons"]) == 1

    postgres(scenario)
