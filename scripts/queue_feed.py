#!/usr/bin/env python3
import argparse
import asyncio

if __package__:
    from . import cli_runtime as cli
else:
    import cli_runtime as cli

if __name__ == "__main__":
    cli.configure()

from src.training import queue_feed as queue


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scan", action="store_true", help="scan the online window and enqueue")
    ap.add_argument("--refresh-review-links", action="store_true",
                    help="rebuild persisted review links from real Analyze actions")
    ap.add_argument("--refresh-trainer-links", action="store_true",
                    help="rebuild persisted Trainer links from source decisions")
    ap.add_argument("--all-statuses", action="store_true",
                    help="with either refresh command, include cleared rows")
    ap.add_argument("--window-days", type=int, default=queue.QUEUE_SCAN_WINDOW_DAYS)
    ap.add_argument("--dry-run", action="store_true", help="print candidates, no DB writes")
    a = ap.parse_args()
    if not (a.scan or a.refresh_review_links or a.refresh_trainer_links):
        print("usage: queue_feed.py --scan [--window-days 60] [--dry-run] | "
              "--refresh-review-links [--all-statuses] | "
              "--refresh-trainer-links [--all-statuses]")
        raise SystemExit(1)
    async with cli.connection() as conn:
        if a.refresh_review_links:
            print("review-link refresh:", await queue.refresh_review_links(conn, a.all_statuses))
        elif a.refresh_trainer_links:
            print("live pot-line backfill:", await queue.backfill_live_preflop_pot_lines(conn))
            print("trainer-link refresh:", await queue.refresh_trainer_links(conn, a.all_statuses))
        else:
            result = await queue.scan_online(conn, window_days=a.window_days, dry_run=a.dry_run)
            _print_scan(result, a.dry_run)


def _print_scan(res: dict, dry_run: bool) -> None:
    print(f"\n== online scan since {res['since'].astimezone(queue.TPE):%Y-%m-%d} "
          f"({'DRY-RUN' if dry_run else 'committed'}) ==")
    print(f"drill candidates: {len(res['drill'])}")
    for it in res["drill"]:
        print(f"  🎯 {it['spot_leaf']}  n={len(it['source_hands'])} "
              f"total={it['total_ev_loss_bb']:.1f}bb  "
              f"{'url' if it['drill_url'] else 'NO-URL'}  — {it['label']}")
    print(f"review candidates: {len(res['review'])}")
    for it in res["review"]:
        print(f"  🔍 {it['ref_hand_id']}  total={it['total_ev_loss_bb']:.1f}bb  "
              f"— {it['label']}")
    if not dry_run:
        print(f"enqueue tally: {res['tally']}")
        print(f"review-link refresh: {res['refresh']}")
        print(f"trainer-link refresh: {res['trainer_refresh']}")


if __name__ == "__main__":
    asyncio.run(main())
