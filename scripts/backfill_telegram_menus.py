"""Regenerate Telegram menus from stored reports, without solver or bot calls."""
import argparse
import asyncio
import json
import logging
import os
import sys

import asyncpg
from dotenv import load_dotenv

from src.ledger.scorecard import backfill_plan_menus
from src.live.menu_backfill import backfill_live_menus


async def main() -> int:
    jobs = {"live": backfill_live_menus, "plan": backfill_plan_menus}
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", choices=jobs, help="Process one report type instead of both.")
    parser.add_argument("--apply", action="store_true", help="Write menus. Default is a read-only preview.")
    args = parser.parse_args()
    load_dotenv()
    logging.disable(logging.CRITICAL)
    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
    failed = False
    try:
        for name, job in jobs.items():
            if args.only and args.only != name:
                continue
            if args.apply:
                counts = await job(conn, apply=True)
            else:
                async with conn.transaction(readonly=True):
                    counts = await job(conn)
            print(json.dumps({"report": name, "apply": args.apply, **counts}), flush=True)
            failed |= bool(counts["invalid"] or counts["conflict"])
    finally:
        await conn.close()
    return int(failed)


if __name__ == "__main__":
    try:
        sys.exit(asyncio.run(main()))
    except Exception as exc:
        # Database errors can include row data and connection details.
        sys.exit(f"Menu backfill failed ({type(exc).__name__})")
