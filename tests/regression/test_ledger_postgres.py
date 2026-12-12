"""Exercise ledger queries and migrations in a disposable local PostgreSQL container."""
import asyncio
import shutil
import subprocess
import uuid
from datetime import datetime, timezone
from pathlib import Path

import asyncpg
import pytest

ROOT = Path(__file__).resolve().parents[2]


pytestmark = pytest.mark.integration


@pytest.fixture(scope="module")
def postgres():
    if not shutil.which('docker') or subprocess.run(
            ['docker', 'image', 'inspect', 'postgres:12'], capture_output=True).returncode:
        pytest.skip('local postgres:12 Docker image unavailable')
    name = 'ledger-test-' + uuid.uuid4().hex[:12]
    subprocess.run(['docker','run','-d','--rm','--name',name,
                    '-e','POSTGRES_HOST_AUTH_METHOD=trust','-p','127.0.0.1::5432','postgres:12'],
                   check=True,capture_output=True)
    async def check(scenario):
        port = subprocess.check_output(['docker','port',name,'5432'],text=True).strip().rsplit(':',1)[1]
        for attempt in range(60):
            try:
                conn = await asyncpg.connect(host='127.0.0.1',port=int(port),user='postgres',database='postgres')
                break
            except (OSError, asyncpg.PostgresError):
                if attempt == 59:
                    raise
                await asyncio.sleep(.25)
        try:
            await scenario(conn)
        finally:
            await conn.close()

    try:
        yield lambda scenario: asyncio.run(check(scenario))
    finally:
        subprocess.run(["docker", "rm", "-f", name], check=True, capture_output=True)


def test_street_migration_upgrades_identity_and_accepts_new_urls(postgres):
    async def exercise(conn):
        await conn.execute('''CREATE TABLE drill_queue (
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
            TRAINING_READINESS_SQL, WEEKLY_SQL, _WEEK_DRILL_EVIDENCE_SQL,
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
        assert (await conn.fetchrow(TRAINING_READINESS_SQL))["eligible"] == 3
        evidence = await conn.fetch(_WEEK_DRILL_EVIDENCE_SQL, "big", "online", since)
        assert {e["hand_id"] for e in evidence} == {"b", "g"}
        assert (await fetch_readback(conn, [{"spot_leaf": "big"}], since))["big"]["n"] == 2
        later = since.replace(month=9)
        assert not await conn.fetch(top_hands_sql(later), later)
        assert {row["gtow_hand_id"] for row in await conn.fetch(top_hands_sql())} == {"a", "b", "g"}
        focus = [{"spot_leaf": "big", "source": "live"}]
        assert (await fetch_readback(conn, focus, since))["big"] == {"n": 1, "per100": 3000}
        assert (await fetch_readback(conn, focus, later))["big"] == {"n": 0, "per100": None}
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
            parent, = await lb.hierarchical_leaderboard(db, min_n=1)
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
    from scripts.audit_queue_granularity import _write_group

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
