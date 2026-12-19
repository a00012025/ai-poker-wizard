"""Worker browse paths from the Telegram webhook to a migrated, local database."""
import asyncio
import json
import subprocess
from pathlib import Path

import asyncpg
import pytest

from src.ledger.spot_naming import CAT_ZH, ACTION_ZH
from src.training.trainer_url import DEPTH_BAND_DEPTHS
from tests.regression.test_member_webhook import migrate


@pytest.mark.e2e
def test_browse_own_graded_hands_and_queue(postgres_dsn):
    async def exercise():
        conn = await asyncpg.connect(postgres_dsn)
        try:
            await migrate(conn)
            await conn.execute("""
                INSERT INTO users(user_id) VALUES (7),(8);
                INSERT INTO ledger_hands(user_id,gtow_hand_id,source,played_at,position,hero_hand,raw_text)
                VALUES (7,'o1','online',now(),'CO','KK','private raw'),
                       (7,'o2','online',now(),'SB','QQ',NULL),
                       (7,'o3','online',now(),'BTN','TT',NULL),
                       (7,'live:1','live',now(),'BB','ATo','private raw'),
                       (8,'o1','live',now(),'UTG','AA',NULL),
                       (8,'live:1','live',now(),'UTG','AA',NULL),
                       (8,'missing','online',now(),'UTG','AA',NULL);
                INSERT INTO ledger_decisions(user_id,gtow_hand_id,source,street,decision_idx,
                           family,depth_band,spot_category,spot_leaf,position,ev_loss_bb,excluded,discarded)
                SELECT uid,'live:1','live',street,idx,'SRP','15_25',street,
                       street||':SRP:BBvBTN:OOP:[x-b-c]:vs_bet','BB',loss,ex,discard
                FROM (VALUES (7,'river',0,0.43,false,false),(7,'flop',0,0,false,false),
                             (7,'flop',1,2,true,false),(7,'turn',0,3,false,true),
                             (8,'river',1,90,false,false)) AS d(uid,street,idx,loss,ex,discard);
                INSERT INTO live_sessions(id,user_id,chat_id,session_key,result_json)
                VALUES (71,7,7,'a','{"hands":[{"ok":false},{"ok":true,"hand_id":"live:1"}]}');
                INSERT INTO drill_queue(id,user_id,spot_leaf,label,kind,total_ev_loss_bb,source_hands)
                VALUES (1,7,'first','mixed','drill',10,'[
                         {"hand_id":"o3","street":"flop","decision_idx":0,"ev_loss_bb":1},
                         {"hand_id":"o1","street":"flop","decision_idx":0,"ev_loss_bb":5},
                         {"hand_id":"o1","street":"flop","decision_idx":0,"ev_loss_bb":80},
                         {"hand_id":"live:1","street":"river","decision_idx":0,"ev_loss_bb":4},
                         {"hand_id":"missing","street":"river","decision_idx":0,"ev_loss_bb":100}]'),
                       (2,7,'second','live','drill',0.2,'[{"hand_id":"live:1","ev_loss_bb":0.2}]'),
                       (3,7,'third','online','drill',4,'[{"hand_id":"o2","ev_loss_bb":4}]'),
                       (4,7,'fourth','best','drill',7,'[{"hand_id":"o1","ev_loss_bb":7}]');
                UPDATE drill_queue SET status='prescribed' WHERE id IN (1,3);
                INSERT INTO drill_queue(id,user_id,spot_leaf,label,kind,ref_hand_id)
                VALUES (5,7,'review','review','review','live:1'),(6,8,'other','other','review','o1');
            """)
            script = Path(__file__).with_name("telegram_views.mjs")
            labels = {"category": CAT_ZH, "action": ACTION_ZH}
            subprocess.run(["node", str(script), postgres_dsn, json.dumps(labels),
                            json.dumps(DEPTH_BAND_DEPTHS)], check=True)
            assert await conn.fetchval("SELECT bool_and(lease IS NULL) FROM telegram_updates")
            assert await conn.fetchval("SELECT page=0 AND message_id IS NULL FROM live_sessions WHERE id=71")
            assert await conn.fetchval("SELECT count(*) FROM drill_queue") == 6
        finally:
            await conn.close()

    asyncio.run(exercise())
