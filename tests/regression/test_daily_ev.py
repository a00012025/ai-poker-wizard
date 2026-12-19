import pytest


@pytest.mark.integration
def test_family_review_uses_owner_online_evidence_with_minimum_clean_sample(postgres, monkeypatch):
    from src.training.daily_ev import review_losses

    monkeypatch.setenv("OWNER_CHAT_ID", "7")

    async def scenario(conn):
        assert await review_losses(conn, 8) == {}
        await conn.execute("""
            CREATE TEMP TABLE ledger_hands (gtow_hand_id text, source text);
            INSERT INTO ledger_hands VALUES ('a','online'), ('b','live');
            CREATE TEMP TABLE ledger_decisions (
                spot_category text, hero_cat text, villain_cat text, played_depth_bb real,
                ev_loss_bb real, gtow_hand_id text DEFAULT 'a', source text DEFAULT 'online',
                strategy_context text DEFAULT 'chipev', spot_leaf text DEFAULT 'leaf',
                excluded bool DEFAULT false, discarded bool DEFAULT false,
                confidence real DEFAULT 1, played_at timestamptz DEFAULT now(),
                pot_type text, ip_oop text, flop_seq text);
            INSERT INTO ledger_decisions (spot_category,hero_cat,villain_cat,played_depth_bb,ev_loss_bb)
            SELECT 'RFI', CASE WHEN n <= 40 THEN 'EP' ELSE 'LP' END,NULL,25,
                   CASE WHEN n <= 40 THEN 0 ELSE 1 END FROM generate_series(1,50) n;
            INSERT INTO ledger_decisions (spot_category,hero_cat,villain_cat,ev_loss_bb)
            SELECT 'vsOpen','BB','SB',0.5 FROM generate_series(1,50);
            INSERT INTO ledger_decisions (spot_category,hero_cat,villain_cat,pot_type,ip_oop,ev_loss_bb)
            SELECT 'flop','LP','BB','SRP','IP',0.25 FROM generate_series(1,50);
            INSERT INTO ledger_decisions (spot_category,hero_cat,villain_cat,ev_loss_bb)
            SELECT category,hero,villain,0.5 FROM generate_series(1,50),
               (VALUES ('vsOpen','BB','LP'),('vsRaiseCall','SB','LP'),('vsSqueeze','MP','BB')) t(category,hero,villain);
            INSERT INTO ledger_decisions (spot_category,pot_type,flop_seq,ev_loss_bb)
            SELECT 'turn','SRP',seq,0.25 FROM generate_series(1,25),
               (VALUES ('x-b-c'),('b-c')) t(seq);
            INSERT INTO ledger_decisions (spot_category,hero_cat,villain_cat,played_depth_bb,ev_loss_bb)
            SELECT 'RFI','EP',NULL,30,1 FROM generate_series(1,49);
            INSERT INTO ledger_decisions (spot_category,hero_cat,played_depth_bb,ev_loss_bb,
                source,gtow_hand_id,excluded,discarded,confidence,played_at,strategy_context)
            SELECT 'RFI','EP',30,1,source,hand,x,d,c,now()-age*interval '1 day',context
            FROM (VALUES ('live','b',false,false,1,0,'chipev'),
                         ('online','b',false,false,1,0,'chipev'),
                         ('online','a',true,false,1,0,'chipev'),
                         ('online','a',false,true,1,0,'chipev'),
                         ('online','a',false,false,0.7,0,'chipev'),
                         ('online','a',false,false,1,91,'chipev'),
                         ('online','a',false,false,1,0,'icm')) t(source,hand,x,d,c,age,context)
        """)
        assert await review_losses(conn, 7) == {
            "short_rfi": (20, 50), "bvb_preflop": (50, 50), "ip_blinds": (25, 50),
            "turn_bc": (25, 50), "bb": (50, 50), "squeeze": (50, 50),
        }

    postgres(scenario)
