"""Rebuild archived Telegram pages without changing hand data or another user's session."""
import json

import pytest

from src.live import report
from .examples import _mk_result

pytestmark = pytest.mark.integration


def test_rebuild_historical_reports_is_idempotent_and_rejects_wrong_owner_and_bad_data(postgres):
    async def scenario(conn):
        from src.live.menu_backfill import backfill_live_menus

        await conn.execute("""CREATE TEMP TABLE live_sessions(
            id bigint PRIMARY KEY, user_id bigint, chat_id bigint, result_json jsonb)""")
        archive = _mk_result(report.PER_PAGE + 1)
        stale = dict(_mk_result(1), telegram_menu={"pages": [{"text": "wrong report"}]})
        invalid = _mk_result(2)
        invalid["hands"][0]["idx"] = 2
        records = [(1, 7, 7, archive), (2, 8, 8, stale), (3, 8, 7, archive),
                   (4, 7, 7, invalid), (5, 8, 8, {"hands": []})]
        await conn.executemany("INSERT INTO live_sessions VALUES($1,$2,$3,$4)",
                               [(sid, uid, chat, json.dumps(row)) for sid, uid, chat, row in records])

        async def snapshots():
            return [json.loads(row["result_json"]) for row in await conn.fetch(
                "SELECT result_json FROM live_sessions ORDER BY id")]

        before = await snapshots()
        dry = await backfill_live_menus(conn)
        assert dry["pending"] == 2 and dry["invalid"] == 3 and dry["updated"] == 0
        assert await snapshots() == before
        first = await backfill_live_menus(conn, apply=True)
        assert first["updated"] == 2 and first["invalid"] == 3
        saved = await snapshots()
        assert saved[2:] == before[2:]
        for sid, result in enumerate(saved[:2], 1):
            assert result == dict(before[sid - 1], telegram_menu=report.telegram_menu(result, sid))
        again = await backfill_live_menus(conn, apply=True)
        assert again["current"] == 2 and again["updated"] == 0

    postgres(scenario)


def test_backfill_does_not_install_buttons_for_an_obsolete_report(postgres):
    async def scenario(conn):
        from src.live.menu_backfill import backfill_live_menus

        await conn.execute("""CREATE TEMP TABLE live_sessions(
            id bigint PRIMARY KEY, user_id bigint, chat_id bigint, result_json jsonb)""")
        await conn.execute("INSERT INTO live_sessions VALUES(1,7,7,$1)", json.dumps(_mk_result(2)))
        corrected = _mk_result(1)

        class ConcurrentEdit:
            async def fetch(self, *args):
                rows = await conn.fetch(*args)
                if rows:
                    await conn.execute("UPDATE live_sessions SET result_json=$1", json.dumps(corrected))
                return rows

            fetchval = conn.fetchval

        counts = await backfill_live_menus(ConcurrentEdit(), apply=True)
        assert counts["conflict"] == 1 and counts["updated"] == 0
        assert json.loads(await conn.fetchval("SELECT result_json FROM live_sessions")) == corrected

    postgres(scenario)


def test_menu_cli_defaults_to_read_only_and_only_emits_totals(postgres_dsn):
    import asyncio
    import os
    import subprocess
    import sys

    import asyncpg

    async def setup():
        conn = await asyncpg.connect(postgres_dsn)
        try:
            await conn.execute("""
                CREATE TABLE live_sessions(id bigint, user_id bigint, chat_id bigint, result_json jsonb);
                CREATE TABLE scorecards(id bigint, user_id bigint, week text, data_json jsonb);
                INSERT INTO scorecards VALUES (1, 987654321, '2026-W51', '{}')
            """)
            await conn.execute("""
                INSERT INTO live_sessions SELECT id,987654321,987654321,$1 FROM generate_series(1,11) id
            """, json.dumps(dict(_mk_result(1), private="hand-data")))
        finally:
            await conn.close()

    def run(*args):
        proc = subprocess.run(
            [sys.executable, "-m", "scripts.backfill_telegram_menus", *args],
            env={**os.environ, "SUPABASE_CONN": postgres_dsn},
            check=True, text=True, capture_output=True,
        )
        assert not proc.stderr and "987654321" not in proc.stdout and "hand-data" not in proc.stdout
        return {row["report"]: row for row in map(json.loads, proc.stdout.splitlines())}

    asyncio.run(setup())
    preview = run()
    assert preview["live"]["pending"] == 11 and preview["plan"]["pending"] == 1
    live = run("--apply", "--only", "live")
    assert live["live"]["updated"] == 11 and "plan" not in live
    applied = run("--apply")
    assert applied["live"]["current"] == 11 and applied["plan"]["updated"] == 1
