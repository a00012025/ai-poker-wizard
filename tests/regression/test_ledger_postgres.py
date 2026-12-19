"""Exercise ledger queries and migrations in a disposable local PostgreSQL container."""
from datetime import datetime, timezone
from pathlib import Path

import asyncpg
import pytest

ROOT = Path(__file__).resolve().parents[2]


pytestmark = pytest.mark.integration


def test_street_migration_upgrades_identity_and_accepts_new_urls(postgres):
    async def exercise(conn):
        await conn.execute('''CREATE TEMP TABLE drill_queue (
            kind text, drill_url text, gtow_settings_hash text,
            gtow_drill_synced_at timestamptz, gtow_training_started_at timestamptz,
            gtow_baseline_totals jsonb)''')
        await conn.execute((ROOT/'supabase/migrations/20260716233000_full_hand_drills.sql').read_text())
        old = 'https://app.gtowizard.com/practice/trainer?fh_trainer_mode=stop_end_of_hand&fh_hero=BTN'
        new = old.replace('stop_end_of_hand','stop_end_of_street')
        await conn.execute("INSERT INTO drill_queue VALUES ('drill',$1,'old',now(),now(),'{}')",old)
        with pytest.raises(asyncpg.CheckViolationError):
            await conn.execute("INSERT INTO drill_queue(kind,drill_url) VALUES ('drill',$1)",new)
        await conn.execute((ROOT/'supabase/migrations/20261031160000_street_drills.sql').read_text())
        row = await conn.fetchrow('SELECT * FROM drill_queue')
        assert row['drill_url'] == new
        assert all(row[key] is None for key in ('gtow_settings_hash','gtow_drill_synced_at',
                                               'gtow_training_started_at','gtow_baseline_totals'))
        await conn.execute("INSERT INTO drill_queue(kind,drill_url) VALUES ('drill',$1)",new)
        with pytest.raises(asyncpg.CheckViolationError):
            await conn.execute("INSERT INTO drill_queue(kind,drill_url) VALUES ('drill',$1)",old)
    postgres(exercise)


def test_queue_leaderboard_and_progress_count_only_eligible_decisions(postgres):
    from src.training import queue_feed
    from src.ledger import session_review
    from src.training.queue_sources import json_list
    from src.ledger.service import progress_sql
    from src.ledger.spot_leaderboard import family_sql

    async def exercise(conn):
        await conn.execute("""
            CREATE TEMP TABLE ledger_decisions (
                gtow_hand_id text, source text, strategy_context text, confidence real,
                excluded boolean, discarded boolean, spot_leaf text, ev_loss_bb numeric,
                played_at timestamptz DEFAULT '2026-08-03', spot_parent text DEFAULT 'family',
                spot_category text DEFAULT 'vsOpen', eff_stack text DEFAULT 'short',
                approx_flags jsonb DEFAULT '{}', hero_cat text, villain_cat text,
                ip_oop text, position text, depth_band text, street text, decision_idx int,
                taken_code text, best_code text, gametype text, solver_depth_bb numeric,
                played_depth_bb numeric
            );
            INSERT INTO ledger_decisions VALUES
                ('a','online','chipev',0.8,false,false,'small',2),
                ('b','online','chipev',1,false,false,'big',6),
                ('c','live','chipev',1,false,false,'big',30),
                ('d','online','chipev',0.79,false,false,'big',30),
                ('e','online','chipev',1,true,false,'big',30),
                ('f','online','chipev',1,false,true,'big',30),
                ('g','online','icm',1,false,false,'big',30)
        """)
        await conn.execute("""
            CREATE TEMP TABLE ledger_hands (gtow_hand_id text, session_id int, source text,
                                            raw_path text, position text);
            INSERT INTO ledger_hands VALUES ('b', 7, 'online', 'hand.gz', 'BB'), ('a', 8, 'online', NULL, NULL);
            ALTER TABLE ledger_hands ADD hero_hand text, ADD preflop_depth_bb numeric;
            CREATE TEMP TABLE drill_queue (kind text, ref_hand_id text);
            UPDATE ledger_decisions SET solver_depth_bb = 30.125 WHERE gtow_hand_id = 'b';
        """)
        since = datetime(2026, 8, 1, tzinfo=timezone.utc)
        drills = await conn.fetch(queue_feed._DRILL_SCAN_SQL, since, 0.1, 1, 3)
        assert [(r["spot_leaf"], r["total_ev"]) for r in drills] == [("big", 6)]
        spot, = await conn.fetch(session_review._TOP_SPOTS_SQL, 7)
        assert spot["spot_leaf"] == "big" and spot["total_ev"] == 6
        assert spot["prescription_scope"] == drills[0]["prescription_scope"] == "medium"
        assert json_list(spot["source_hands"])[0]["raw_path"] == "hand.gz"
        source, = json_list(drills[0]["source_hands"])
        assert source["solver_depth_bb"] == 30.125 and source["eff_stack"] == "short"
        assert drills[0]["source_scopes"] == ["medium"]
        reviews = await conn.fetch(queue_feed._REVIEW_SCAN_SQL, since, 5)
        assert [r["ref_hand_id"] for r in reviews] == ["b"]
        assert reviews[0]["hero_pos"] == "BB"
        await conn.execute("INSERT INTO drill_queue VALUES ('review', 'b')")
        assert not await conn.fetch(queue_feed._REVIEW_SCAN_SQL, since, 5)
        family, = await conn.fetch(family_sql(), 2)
        assert (family["representative_leaf"], family["n"], family["total_ev"]) == ("big", 2, 8)
        assert not await conn.fetch(family_sql(), 3)
        for category, leaf, n, loss in [(None, None, 2, 400), ("vsOpen", "big", 1, 600)]:
            sql, args = progress_sql(category, leaf)
            week, = await conn.fetch(sql, *args, 1)
            assert (week["n"], week["per100"]) == (n, loss)
        from types import SimpleNamespace
        from unittest.mock import AsyncMock
        from src.ledger import spot_leaderboard as lb
        from src.ledger.scorecard import (
            TRAINING_READINESS_SQL, WEEKLY_SQL, _WEEK_EVIDENCE_SQL,
            _honesty, fetch_readback, top_hands_sql,
        )

        await conn.execute("""
            ALTER TABLE ledger_decisions ADD id serial, ADD pot_type text, ADD correctness text;
            ALTER TABLE ledger_hands ADD played_at timestamptz DEFAULT '2026-08-03',
                ADD boards text, ADD total_ev_loss_bb numeric, ADD parsed_json jsonb;
            INSERT INTO ledger_hands(gtow_hand_id, session_id, source)
                VALUES ('c',7,'live'), ('d',7,'online'), ('e',7,'online'),
                       ('f',7,'online'), ('g',7,'online'), ('wrong',7,'live');
            INSERT INTO ledger_decisions(gtow_hand_id,source,strategy_context,confidence,
                                         excluded,discarded,spot_leaf,ev_loss_bb)
                VALUES ('wrong','online','chipev',1,false,false,'big',99);
            UPDATE ledger_decisions SET approx_flags='["chipev_grading","sizing_snap"]'
                WHERE gtow_hand_id='b';
        """)
        # A stale decision source cannot override the hand's actual capture channel.
        weekly, = await conn.fetch(WEEKLY_SQL)
        assert (weekly["n"], weekly["total_bb"]) == (3, 38)
        assert dict(await conn.fetchrow(TRAINING_READINESS_SQL)) == {"eligible": 3, "ready": 0}
        await conn.execute("""
            UPDATE ledger_decisions SET played_depth_bb=50;
            UPDATE ledger_decisions SET spot_leaf=NULL WHERE gtow_hand_id='a';
            UPDATE ledger_decisions SET spot_parent=NULL WHERE gtow_hand_id='g';
        """)
        assert dict(await conn.fetchrow(TRAINING_READINESS_SQL)) == {"eligible": 3, "ready": 1}
        await conn.execute("""
            UPDATE ledger_decisions SET spot_leaf='small' WHERE gtow_hand_id='a';
            UPDATE ledger_decisions SET spot_parent='family' WHERE gtow_hand_id='g';
        """)
        import json
        sources = json.dumps([dict(hand_id=k, street="flop", decision_idx=0) for k in "abcdefg"])
        await conn.execute("UPDATE ledger_decisions SET street='flop', decision_idx=0")
        evidence = await conn.fetch(_WEEK_EVIDENCE_SQL, ["big"], [sources], [None], since, [None])
        assert {e["hand_id"] for e in evidence} == {"b", "g"}
        later = since.replace(month=9)
        assert not await conn.fetch(top_hands_sql(later), later)
        assert {row["gtow_hand_id"] for row in await conn.fetch(top_hands_sql())} == {"a", "b", "g"}
        from unittest.mock import Mock
        focus = [dict(spot_leaf="big", per100=20.0), dict(spot_leaf="big", source="live"),
                 dict(spot_leaf="big", diagnosis_key="family", diagnosis_level="parent")]
        counted = Mock(wraps=conn)
        records = await fetch_readback(counted, focus, since)
        assert [(r["n"], r["current_per100"]) for r in records] == [(2, 1800), (3, 3800 / 3)]
        assert records[0]["prescribed_per100"] == 20.0 and records[0]["spot_leaf"] == "big"
        assert counted.fetch.call_count + counted.fetchrow.call_count == 1
        empty, = await fetch_readback(conn, focus[:1], later)
        assert (empty["n"], empty["current_per100"]) == (0, None)
        summary = await conn.fetchrow(session_review._OVERVIEW_SQL, 7)
        assert (summary["n"], summary["discarded_n"], summary["low_conf_n"]) == (1, 1, 1)
        db = SimpleNamespace(fetch=AsyncMock(wraps=conn.fetch), fetchrow=AsyncMock(wraps=conn.fetchrow),
                             fetchval=AsyncMock(wraps=conn.fetchval))
        assert await _honesty(db) == dict(total=6, chipev_share=1/3, excluded_n=1, discarded_n=1,
                                          sizing_snap_n=1, depth_snap_n=0, low_confidence_n=1)
        assert db.fetchrow.await_count == 1 and not db.fetchval.await_count
        with pytest.MonkeyPatch.context() as patch:
            patch.setattr(lb, "drill_urls_for_item", lambda *_: [])
            patch.setattr(lb, "enrich_drill_ranges", AsyncMock(side_effect=lambda items, **kw: items))
            spots = await lb.leaderboard(db, min_n=1, since=since)
            assert db.fetch.await_count <= 4
            assert [[s["gtow_hand_id"] for s in item["samples"]] for item in spots] == [["b"], ["a"]]
            assert spots[0]["samples"][0]["solver_depth_bb"] == 30.125
            assert spots[0]["samples"][0]["raw_path"] == "hand.gz"
            parent, = await lb.leaderboard(db, min_n=1, family_mean=0.0)
            assert parent["bands"][0]["n"] == 2 and parent["prescription_bands"][0]["n"] == 1
            live, = await lb.leaderboard(db, min_n=1, source="live")
            assert live["samples"][0]["gtow_hand_id"] == "c" and live["bands"][0]["n"] == 1
            assert not await lb.leaderboard(db, min_n=1, since=later)

            await conn.execute("""
                ALTER TABLE ledger_hands ADD raw_text text;
                ALTER TABLE drill_queue ADD spot_leaf text, ADD depth_scope text,
                    ADD cleared_at timestamptz, ADD status text;
                INSERT INTO drill_queue(kind, spot_leaf, depth_scope, status, cleared_at)
                    VALUES ('drill', 'big', 'all', 'cleared', '2026-08-04');
                UPDATE ledger_decisions SET street='preflop', decision_idx=0, spot_category='RFI';
                INSERT INTO ledger_decisions(gtow_hand_id, source, strategy_context, confidence,
                        excluded, discarded, spot_leaf, ev_loss_bb, spot_category, street, decision_idx)
                    SELECT gtow_hand_id, source, strategy_context, confidence, excluded, discarded,
                           spot_leaf, ev_loss_bb, spot_category, street, idx
                    FROM ledger_decisions CROSS JOIN generate_series(1, 2) idx
                    WHERE gtow_hand_id IN ('a', 'b');
            """)
            patch.setattr(queue_feed, "scoped_drill_url", AsyncMock(return_value=None))
            db.fetch.reset_mock()
            db.fetchval.reset_mock()
            picked, = await queue_feed._build_drill_items(db, since)
            assert picked["spot_leaf"] == "small" and picked["total_ev_loss_bb"] == 6
            assert db.fetch.await_count + db.fetchval.await_count <= 5

    postgres(exercise)


def test_queue_url_repair_resets_training_but_retains_remote_binding(postgres):
    from src.training.queue_audit import _write_group

    async def exercise(conn):
        await conn.execute("""
            CREATE TEMP TABLE drill_queue (
                id int, spot_leaf text, spot_category text, label text, drill_url text,
                source_hands jsonb, n_sources int, total_ev_loss_bb numeric, status text,
                prescribed_week date, cleared_at timestamptz, clear_reason text, bias_key text,
                bias_direction text, bias_n int, bias_ev_loss_bb numeric, bias_share numeric,
                depth_scope text, gtow_drill_id text, gtow_drill_name text, gtow_settings_hash text,
                gtow_training_started_at timestamptz, gtow_drill_synced_at timestamptz,
                gtow_baseline_totals jsonb);
            INSERT INTO drill_queue (id, gtow_drill_id, gtow_drill_name, gtow_settings_hash,
                                     gtow_training_started_at, gtow_drill_synced_at, gtow_baseline_totals)
            VALUES (7, 'remote', 'BTN', 'old', now(), now(), '{}')
        """)
        item = dict(spot_leaf="BTN_RFI", spot_category="RFI", label="BTN", drill_url="new",
                    source_hands=[], n_sources=0, total_ev_loss_bb=0, bias=None, depth_scope="all")
        await _write_group(conn, 7, item, dict(item, drill_url="old"), "pending")
        row = await conn.fetchrow("SELECT * FROM drill_queue")
        assert (row["gtow_drill_id"], row["gtow_drill_name"], row["drill_url"]) == ("remote", "BTN", "new")
        assert all(row[key] is None for key in ("gtow_settings_hash", "gtow_training_started_at",
                                               "gtow_drill_synced_at", "gtow_baseline_totals"))
    postgres(exercise)


def test_focus_preserves_old_prescriptions_and_only_binds_open_drills(postgres):
    from src.ledger.scorecard import bind_focus_queue_items, focus_history

    async def exercise(conn):
        await conn.execute("""
            CREATE TEMP TABLE coach_focus AS SELECT i AS week, now() - i * interval '1 week' created_at,
                jsonb_build_array(jsonb_build_object('spot_leaf', 'leaf-' || i)) families
                FROM generate_series(0,12) i;
            CREATE TEMP TABLE drill_queue (id int, kind text, status text, spot_leaf text,
                                           depth_scope text DEFAULT 'all', last_added date);
            INSERT INTO drill_queue VALUES (91,'drill','pending','admitted'), (92,'drill','cleared','noise'),
                (93,'review','pending','small'), (94,'drill','prescribed','older'); INSERT INTO drill_queue VALUES
                (95,'drill','pending','older','short');
        """)
        assert [r["diagnosis_key"] for r in await focus_history(conn)] == [f"leaf-{i}" for i in range(13)]
        focus = [dict(spot_leaf=k) for k in ("admitted", "noise", "small", "older")]
        from unittest.mock import Mock
        counted = Mock(wraps=conn)
        await bind_focus_queue_items(counted, focus)
        assert counted.fetch.call_count + counted.fetchrow.call_count == 1
        assert [r.get("queue_id") for r in focus] == [91, None, None, 94]
        assert await conn.fetchval("SELECT count(*) FROM drill_queue") == 5

    postgres(exercise)


def test_ledger_queries_exclude_unrelated_samples_and_cap_results(postgres):
    from unittest.mock import MagicMock
    from src.ledger.service import query_ledger_summary, query_ledger_hands

    async def exercise(conn):
        await conn.execute("""
            CREATE TEMP TABLE ledger_decisions (
                source text, strategy_context text, hero_cat text, excluded bool, discarded bool,
                confidence numeric, spot_category text DEFAULT 'vs3bet', spot_leaf text DEFAULT 'MP_vs3bet_IP',
                spot_parent text DEFAULT 'MP_vs3bet', ev_loss_bb numeric DEFAULT 0.5, correctness text,
                gtow_hand_id serial, played_at timestamptz DEFAULT now());
            INSERT INTO ledger_decisions SELECT 'online','chipev','MP',false,false,0.8 FROM generate_series(1,25);
            INSERT INTO ledger_decisions VALUES
                ('live','chipev','MP',false,false,1), ('online','icm','MP',false,false,1),
                ('online','chipev','MP',false,false,0.79), ('online','chipev','MP',true,false,1),
                ('online','chipev','MP',false,true,1), ('online','chipev','EP',true,false,1);
            ALTER TABLE ledger_decisions ALTER COLUMN gtow_hand_id TYPE text;
            CREATE TEMP TABLE ledger_hands AS SELECT gtow_hand_id, played_at, 'AKs' hero_hand,
                'HJ' AS position, '' boards FROM ledger_decisions;
        """)
        pool = MagicMock()
        pool.acquire.return_value.__aenter__.return_value = conn
        summary = await query_ledger_summary(pool, "vs3bet", "MP")
        assert (summary["excluded_n"], summary["n"], summary["per100"]) == (2, 25, 50)
        assert summary["top_spots"] == [dict(spot="MP_vs3bet", n=25, total_bb=12.5, per100=50)]
        await conn.execute("""
            UPDATE ledger_decisions SET ev_loss_bb=10 WHERE gtow_hand_id::int > 25;
            UPDATE ledger_decisions SET ev_loss_bb=5, played_at=now()-interval '91 days' WHERE gtow_hand_id='1';
        """)
        hands = await query_ledger_hands(pool, "vs3bet", "MP_vs3bet_IP", .5, 90, 20)
        assert len(hands) == 10 and all(h["ev_loss_bb"] == .5 for h in hands)
        assert not await query_ledger_hands(pool, "vs3bet", "MP_vs3bet_IP", 1, 90, 20)

    postgres(exercise)


def test_weekly_queue_batches_evidence_without_merging_tracks_or_repeated_leaves(postgres, monkeypatch):
    from unittest.mock import Mock
    from src.ledger.scorecard import fetch_drill_queue

    async def links(conn, entries, depths):
        return [f"{e['hand_id']}:{e['decision_idx']}" for e in entries]

    monkeypatch.setattr("src.training.queue_solver.queue_drill_urls_from_sources", links)

    async def exercise(conn):
        await conn.execute("""
            CREATE TEMP TABLE ledger_hands (gtow_hand_id text, source text, played_at timestamptz);
            INSERT INTO ledger_hands VALUES
                ('new','online','2026-08-03'), ('old','online','2026-08-01'),
                ('table','live','2026-08-04');
            CREATE TEMP TABLE ledger_decisions (
                gtow_hand_id text, source text, spot_leaf text, ev_loss_bb numeric,
                played_at timestamptz DEFAULT '2026-08-03', street text DEFAULT 'turn',
                decision_idx int DEFAULT 0, excluded boolean DEFAULT false,
                discarded boolean DEFAULT false, confidence real DEFAULT 1);
            INSERT INTO ledger_decisions VALUES
                ('new','online','A',0.1,DEFAULT,DEFAULT,DEFAULT), ('new','online','A',0.7,'2026-08-04','turn',1),
                ('old','online','A',3,'2026-08-01',DEFAULT,DEFAULT), ('table','live','A',5,DEFAULT,DEFAULT,DEFAULT);
            CREATE TEMP TABLE drill_queue (
                id int, kind text, source text, total_ev_loss_bb numeric, ref_hand_id text,
                spot_leaf text DEFAULT 'A', status text DEFAULT 'pending', spot_category text,
                label text, drill_url text, review_anchor_url text, review_anchor_street text,
                n_sources int, prescribed_week text, bias_direction text, bias_n int,
                bias_ev_loss_bb numeric, bias_share real, source_hands jsonb, surfaced_count int,
                last_surfaced_at timestamptz, last_surfaced_week text, depth_scope text);
            INSERT INTO drill_queue VALUES
                (1,'review','online',10,'old',NULL), (2,'drill','online',4,NULL,'A'),
                (3,'drill','live',9,NULL,'A'), (4,'drill','online',6,NULL,'A'),
                (5,'review','online',1,'new',NULL), (6,'drill','online',8,NULL,'absent');
            UPDATE drill_queue SET last_surfaced_at='2026-07-31', surfaced_count=1 WHERE id=4;
            UPDATE drill_queue SET source_hands='[{"hand_id":"table","street":"turn","decision_idx":0}]'
                WHERE id IN (2,3,4);
            UPDATE drill_queue SET source_hands=source_hands ||
                '[{"hand_id":"new","street":"turn","decision_idx":0}]', depth_scope='short' WHERE id=2;
            UPDATE drill_queue SET source_hands=source_hands ||
                '[{"hand_id":"new","street":"turn","decision_idx":1},{"hand_id":"old","street":"turn","decision_idx":0}]', depth_scope='large' WHERE id=4;
        """)
        db = Mock(wraps=conn)
        result = await fetch_drill_queue(db, since=datetime(2026, 8, 3, tzinfo=timezone.utc))
        review, first, second = result["picked"]
        assert [r["id"] for r in result["picked"]] == [5, 4, 2]
        assert review["week_evidence_n"] == 1
        from urllib.parse import unquote
        assert '"hand_id__in":["new"]' in unquote(first["week_analyze_url"])
        assert [s["decision_idx"] for s in first["week_source_hands"]] == [1]
        assert [s["decision_idx"] for s in second["week_source_hands"]] == [0]
        assert (first["week_total_ev_loss_bb"], first["week_n_sources"]) == (.7, 1)
        assert second["week_total_ev_loss_bb"] == .1
        assert first["bucket"] == "relapse"
        assert first["week_drill_urls"] == ["new:1"]
        assert second["week_drill_urls"] == ["new:0"]
        assert db.fetch.call_count + db.fetchval.call_count == 2

    postgres(exercise)
