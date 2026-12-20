"""Cold deliveries use durable ledger progress instead of a resident subprocess."""

from contextlib import asynccontextmanager
import json
import subprocess
import sys
from types import SimpleNamespace
from unittest.mock import AsyncMock
from uuid import uuid4

import pytest


def test_ingest_modules_require_no_native_drivers():
    subprocess.run(
        [
            sys.executable,
            "-BS",
            "-c",
            """
from src.ledger import archive, worker_ingest
from src.ledger.ingest import _ts
with archive.bind(object()):
    assert archive.cloud()
assert _ts('2026-03-01T01:00:00Z').isoformat() == '2026-02-28T17:00:00+00:00'
""",
        ],
        check=True,
    )


@pytest.mark.integration
def test_queued_ingest_keeps_pending_details_and_isolates_owner(postgres):
    from src.gtow.api import request_scope
    from src.ledger.worker_ingest import run
    from tests.regression.ledger_fixtures import _archive

    replay, detail = _archive("eef0b07b")

    async def scenario(conn):
        await conn.execute("""
            CREATE TEMP TABLE gtow_ingest_requests(id uuid PRIMARY KEY, user_id bigint, mode text,
              status text DEFAULT 'pending', requested_at timestamptz DEFAULT now(), started_at timestamptz,
              heartbeat_at timestamptz, finished_at timestamptz, progress text, result text,
              status_chat_id bigint, status_message_id bigint, ingest_cursor jsonb);
            CREATE TEMP TABLE ledger_hands(user_id bigint DEFAULT 42,gtow_hand_id text, PRIMARY KEY(user_id,gtow_hand_id), played_at timestamptz,
              tournament_id text,tournament_name text,tournament_buyin real,file_name text,site text,
              position text,hero_hand text,boards text,pot_type text,total_players int,preflop_depth_bb real,
              total_ev_loss_bb real,total_ev_loss_pct_pot real,avg_gto_score real,winloss_bb real,
              hand_correctness text,solution_status text,detail_status text,source text DEFAULT 'online',
              detail_fetched boolean,raw_path text,session_id bigint);
            CREATE TEMP TABLE ledger_decisions(user_id bigint DEFAULT 42,gtow_hand_id text,source text,spot_leaf text,spot_parent text,
              played_depth_bb real,approx_flags jsonb,excluded boolean,discarded boolean,
              street text,decision_idx int,grader text,gtow_texture text,depth_band text,position text,
              pot_type text,facing text,solver_depth_bb real,taken_code text,best_code text,correctness text,
              ev_loss_bb real,ev_loss_pct_pot real,taken_freq real,freq_diff real,gto_score real,hand_eq real,
              pot_bb real,gametype text,strategy_context text,confidence real,played_at timestamptz,
              spot_category text,spot_keys jsonb,hero_cat text,villain_cat text,ip_oop text,flop_seq text,
              turn_seq text,eff_stack text,board_suit text,board_conn text,board_paired text,limp_origin boolean,
              UNIQUE(user_id,gtow_hand_id,street,decision_idx));
            CREATE TEMP TABLE ledger_archive(user_id bigint DEFAULT 42,kind text,hand_id text,payload bytea, PRIMARY KEY(user_id,kind,hand_id));
            CREATE TEMP TABLE ledger_sessions(id bigserial PRIMARY KEY,started_at timestamptz,ended_at timestamptz,
              duration_min real,tournaments jsonb,max_concurrent_tables int,hands_count int);
        """)

        @asynccontextmanager
        async def acquire():
            yield conn

        pool = SimpleNamespace(
            acquire=acquire,
            fetch=conn.fetch,
            fetchval=conn.fetchval,
            fetchrow=conn.fetchrow,
            execute=conn.execute,
        )
        env = SimpleNamespace(OWNER_CHAT_ID="999")
        owner_id = uuid4()
        other_id = uuid4()
        await conn.execute(
            "INSERT INTO gtow_ingest_requests(id,user_id,mode) VALUES($1,7,'full')", other_id
        )
        calls = []

        async def analyze(method, url, **kwargs):
            calls.append(method)
            if method == "POST":
                offset = kwargs["json"]["pagination"]["offset"]
                if len(calls) == 1:
                    broken = [{"hand_id": "corrupt", "played_at": "not-a-date"}]
                    return SimpleNamespace(status_code=200, json=lambda: dict(items=broken, total=2))
                items = [
                    dict(hand_id=key, played_at="2026-11-03T18:44:00Z", total_ev_loss=1)
                    for key in ("a", "b")
                ] + [replay]
                return SimpleNamespace(
                    status_code=200, json=lambda: dict(items=items[offset : offset + 1], total=3)
                )
            if url.endswith("/" + replay["hand_id"] + "/"):
                return SimpleNamespace(status_code=200, json=lambda: detail)
            if url.endswith("/a/"):
                return SimpleNamespace(status_code=204)
            return SimpleNamespace(
                status_code=400, json=lambda: dict(code="VALIDATION_ERROR", detail="Incorrect actions")
            )

        services = SimpleNamespace(tg=AsyncMock(return_value={"message_id": 7}), analyze=analyze)
        event = {"kind": "ingest"}
        with request_scope(42, lambda *a: pytest.fail("unexpected solver call")):
            await run(pool, env, services, event, uid=42)
            await run(pool, env, services, dict(request_id=str(other_id)), uid=42)
            assert not calls
            services.tg.assert_not_awaited()
            assert (
                await conn.fetchval("SELECT status FROM gtow_ingest_requests WHERE user_id=7")
                == "pending"
            )
            await conn.execute(
                "INSERT INTO gtow_ingest_requests(id,user_id,mode) VALUES($1,42,'full')", owner_id
            )
            for _ in range(20):
                prior = event
                event = await run(pool, env, services, event, uid=42)
                if len(calls) == 1:
                    assert not await conn.fetchval("SELECT count(*) FROM ledger_archive")
                    services.tg.assert_not_awaited()
                elif len(calls) == 2:
                    assert services.tg.await_args.args[0] == "sendMessage"
                if not event:
                    break
                assert event["kind"] == "ingest"
                json.dumps(event)
            assert not event
            await run(pool, env, services, prior, uid=42)
        row = await conn.fetchrow(
            "SELECT status,result FROM gtow_ingest_requests WHERE id=$1", owner_id
        )
        assert row["status"] == "done", row
        assert "新增手牌：3" in row["result"] and "已隔離：1" in row["result"]
        assert all(call.args[1]['chat_id'] == 42 for call in services.tg.await_args_list)
        assert calls.count("GET") == 3
        assert await conn.fetchval("SELECT count(*) FROM ledger_archive") == 4
        assert await conn.fetchval("SELECT sum(hands_count) FROM ledger_sessions") == 3
        assert await conn.fetchval("SELECT count(*) FROM ledger_decisions") == 6
        loss = await conn.fetchval(
            "SELECT ev_loss_bb FROM ledger_decisions WHERE street='river' AND decision_idx=1"
        )
        assert round(loss, 4) == 22.6627
        assert (
            await conn.fetchval("SELECT detail_status FROM ledger_hands WHERE gtow_hand_id='a'")
            == "pending"
        )
        assert (
            await conn.fetchval("SELECT detail_status FROM ledger_hands WHERE gtow_hand_id='b'")
            == "skipped_invalid_actions"
        )

    postgres(scenario)


def test_private_delivery_preserves_budget_for_queue_and_telegram():
    import asyncio
    from src.gtow.worker import Provider

    async def scenario():
        fetch = AsyncMock(return_value=SimpleNamespace(status=200, text=AsyncMock(return_value="{}")))
        provider = Provider(fetch, {"expiry": 9999999999999, "token": "test"})
        provider.request_limit = 2
        await provider.read("https://api.gtowizard.com/v4/spot/", {}, 10, False)
        await provider.write_practice("GET", "/drills/?with_totals=true", None)
        with pytest.raises(RuntimeError):
            await provider.read("https://api.gtowizard.com/v4/spot/", {}, 10, False)
        assert fetch.await_count == 2

    asyncio.run(scenario())


@pytest.mark.integration
def test_ft_run_selects_pending_decisions_and_preserves_context(postgres):
    from src.ledger import icm_regrade

    async def scenario(conn):
        await conn.execute("""
            CREATE TEMP TABLE ledger_hands(gtow_hand_id text,tournament_id text,played_at timestamptz,
                total_players int,source text, total_ev_loss_bb real, total_ev_loss_pct_pot real,
                avg_gto_score real, hand_correctness text, raw_path text, tournament_name text,
                position text, hero_hand text);
            CREATE TEMP TABLE ledger_decisions(gtow_hand_id text,street text,source text,
                decision_idx int,approx_flags jsonb,strategy_context text);
            INSERT INTO ledger_hands(gtow_hand_id,tournament_id,played_at,total_players,source,total_ev_loss_bb)
              VALUES ('prior','a','2026-06-01',8,'online',1),('ft','a','2026-06-02',9,'online',2),
                     ('final','a','2026-06-03',8,'online',1),('private','a','2026-06-04',9,'live',3);
            INSERT INTO ledger_decisions VALUES
              ('prior','preflop','online',0,'[]','chipev'),
              ('ft','flop','online',0,'[]','chipev'),
              ('final','preflop','online',0,'["archive_icm_regraded"]','icm'),
              ('private','flop','live',0,'[]','chipev');
        """)
        assert await icm_regrade.pending_ft_hands(conn) == ["ft"]
        await icm_regrade.grade_one(conn, "ft", None)
        assert await icm_regrade.pending_ft_hands(conn) == []
        flags = await conn.fetchrow(
            "SELECT strategy_context,approx_flags FROM ledger_decisions WHERE gtow_hand_id='ft'"
        )
        assert flags["strategy_context"] == "icm_postflop_chipev"
        assert "ft_postflop_chipev_approx" in json.loads(flags["approx_flags"])
        assert await conn.fetchval("SELECT total_ev_loss_bb FROM ledger_hands WHERE source='live'") == 3

    postgres(scenario)
