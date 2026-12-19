"""Real Worker SQL against migrated Postgres, with no Telegram or solver connection."""
import asyncio
import subprocess
from pathlib import Path

import asyncpg
import pytest

from tests.regression.test_member_webhook import migrate


@pytest.mark.e2e
def test_inline_delivery_commits_once_and_preserves_other_chats(postgres_dsn):
    async def exercise():
        conn = await asyncpg.connect(postgres_dsn)
        try:
            await migrate(conn)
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
            """)
            script = Path(__file__).with_name("telegram_inline.mjs")
            subprocess.run(["node", str(script), postgres_dsn], check=True)
            assert await conn.fetchval("SELECT bool_and(lease IS NULL) FROM telegram_updates")
            assert await conn.fetchval("SELECT count(*) FROM telegram_updates") == 15
            assert await conn.fetchval("SELECT page=1 AND message_id=888 FROM live_sessions WHERE id=71")
            assert await conn.fetchval("SELECT page=0 AND message_id IS NULL FROM live_sessions WHERE id=81")
            assert await conn.fetchval("SELECT state FROM telegram_sessions WHERE chat_id=7") == b"preserve"
            assert await conn.fetchval("SELECT live_pending AND state='other' FROM telegram_sessions WHERE chat_id=8")
            assert await conn.fetchval("SELECT live_pending FROM telegram_sessions WHERE chat_id=9")
            assert await conn.fetchval("SELECT schedule_opted_out AND NOT schedule_enabled FROM users WHERE user_id=7")
            assert not await conn.fetchval("SELECT schedule_opted_out FROM users WHERE user_id=8")
        finally:
            await conn.close()

    asyncio.run(exercise())
