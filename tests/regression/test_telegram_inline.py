"""Real Worker SQL against migrated Postgres, with no Telegram or solver connection."""
import asyncio
import subprocess
from pathlib import Path

import asyncpg
import pytest

from src.gtow.api import request_scope
from src.telegram_webhook import pack_state, restore_state
from src.worker_pool import Pool
from src.worker_telegram import run
from tests.regression.test_member_webhook import SQL, migrate
from tests.test_telegram_webhook import _wizard
from tests.test_worker_telegram import Service, env, event


@pytest.mark.e2e
def test_inline_delivery_commits_once_and_preserves_other_chats(postgres_dsn):
    async def exercise():
        conn = await asyncpg.connect(postgres_dsn)
        try:
            await migrate(conn)
            wizard = _wizard()
            wizard.session_manager.histories[10] = [("user", "old")]
            wizard._live_resend_pending[10] = (10, 43, 2)
            await conn.execute("""
                INSERT INTO telegram_sessions(chat_id,user_id,state,live_pending)
                VALUES (10,10,$1,true)
            """, pack_state(wizard, 10))
            await conn.execute("""
                INSERT INTO users(user_id) VALUES (7), (8);
                INSERT INTO telegram_sessions(chat_id,user_id,state)
                    VALUES(7,7,'preserve'),(8,8,'other');
                INSERT INTO live_sessions(id,user_id,chat_id,session_key,result_json)
                    VALUES (71,7,7,'a','{"totals":{"hands":13},"telegram_menu":{
                                "pages":[{"text":"page-1"},{"text":"page-2"}],"reasons":["reason"]}}'),
                           (81,8,8,'a','{"totals":{"hands":8}}');
                INSERT INTO scorecards(user_id,week,data_json)
                    VALUES (7,'2026-W49','{"telegram_menu":{"text":"own plan"}}'),
                           (8,'2026-W49','{"telegram_menu":{"text":"other plan"}}');
                INSERT INTO ledger_sessions(user_id,started_at,ended_at,hands_count)
                    VALUES (7,now()-interval '1 hour',now(),217),
                           (8,now()-interval '1 hour',now(),428);
                INSERT INTO drill_queue(id,user_id,spot_leaf,label,kind,ref_hand_id,total_ev_loss_bb)
                    SELECT i,7,'spot-'||i,'spot-'||i,'review','hand-'||i,12-i
                    FROM generate_series(1,11) AS i;
                UPDATE drill_queue SET status='prescribed' WHERE id=1;
                INSERT INTO drill_queue(id,user_id,spot_leaf,label)
                    VALUES (81,8,'private','其他帳號');
            """)
            script = Path(__file__).with_name("telegram_inline.mjs")
            subprocess.run(["node", str(script), postgres_dsn], check=True)
            assert await conn.fetchval("SELECT bool_and(lease IS NULL) FROM telegram_updates")
            assert await conn.fetchval("SELECT count(*) FROM telegram_updates") == 24
            assert dict(await conn.fetch("""
                SELECT id, clear_reason FROM drill_queue WHERE status='cleared'
            """)) == {1: "completed", 2: "skipped", 11: "mistake"}
            assert await conn.fetchval("SELECT status='pending' FROM drill_queue WHERE id=81")
            assert await conn.fetchval("""
                SELECT cleared_at <= (SELECT touched_at FROM telegram_updates WHERE update_id=20)
                FROM drill_queue WHERE id=11
            """)
            assert await conn.fetchval("SELECT page=1 AND message_id=888 FROM live_sessions WHERE id=71")
            assert await conn.fetchval("SELECT page=0 AND message_id IS NULL FROM live_sessions WHERE id=81")
            assert await conn.fetchval("SELECT state FROM telegram_sessions WHERE chat_id=7") == b"preserve"
            assert await conn.fetchval("SELECT live_pending AND state='other' FROM telegram_sessions WHERE chat_id=8")
            assert await conn.fetchval("SELECT live_pending FROM telegram_sessions WHERE chat_id=9")
            cleared = await conn.fetchrow("SELECT state, live_pending FROM telegram_sessions WHERE chat_id=10")
            restore_state(wizard, 10, cleared["state"])
            assert cleared["live_pending"] and not wizard.session_manager.histories
            assert wizard._live_resend_pending[10] == (10, 43, 2)
            assert await conn.fetchval("SELECT schedule_opted_out AND NOT schedule_enabled FROM users WHERE user_id=7")
            assert not await conn.fetchval("SELECT schedule_opted_out FROM users WHERE user_id=8")

            # The next text reaches a fresh Python Worker. A queue redelivery
            # resumes the same five-hand window without a second status message.
            update = event("Eff 50bb hero bb Qd7d call\n" * 13, 9, 19)
            update["message"]["entities"] = []
            service = Service()
            member = Pool(SQL(conn), "fixture", 9)
            with request_scope(9, lambda *_: pytest.fail("no solving during admission")):
                for _ in range(2):
                    assert await run(member, env, service, update) == {
                        "kind": "live", "update_id": 19, "indices": list(range(5))}
            assert [method for method, _ in service.calls] == ["sendMessage"]
            assert "13 手" in service.calls[0][1]["text"]
            assert not await conn.fetchval("SELECT live_pending FROM telegram_sessions WHERE chat_id=9")
            assert await conn.fetchval("SELECT live_pending FROM telegram_sessions WHERE chat_id=7")
        finally:
            await conn.close()

    asyncio.run(exercise())
