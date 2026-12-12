#!/usr/bin/env python3
import argparse
import asyncio

if __package__:
    from . import cli_runtime as cli
else:
    import cli_runtime as cli

if __name__ == "__main__":
    cli.configure()

from src.ledger import ingest


async def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--backfill", action="store_true")
    ap.add_argument("--incremental", action="store_true")
    ap.add_argument("--verify", action="store_true")
    ap.add_argument("--backfill-skipped", action="store_true")
    ap.add_argument("--since", default="2026-03-01")
    ap.add_argument("--limit", type=int)
    a = ap.parse_args()
    async with cli.connection() as conn:
        if a.verify:
            api, db = await ingest.hand_counts(conn)
            print(f"VERIFY {'OK' if api == db else 'MISMATCH'} api={api} db={db}")
            return 0 if api == db else 2

        new = known = 0
        if not a.backfill_skipped:
            since = await ingest.incremental_since(conn) if a.incremental else a.since
            if "T" not in since:
                since += "T00:00:00.000Z"
            new, known = await ingest.sweep_list(conn, since)
        detail, decisions, zero, fallback, invalid = await ingest.sweep_detail(
            conn, a.limit, backfill_skipped=a.backfill_skipped)
        print(f"INGEST list={new} detail={detail} decisions={decisions} known={known} "
              f"skipped_zeroloss={zero} skipped_invalid={invalid} reconstruct_fallback={fallback}")
        return 0


if __name__ == "__main__":
    cli.stream_progress(ingest.progress)
    raise SystemExit(asyncio.run(main()))
