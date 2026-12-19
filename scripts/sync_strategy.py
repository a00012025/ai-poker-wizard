"""Refresh the private post-session strategy index."""

import argparse
from contextlib import closing
import logging
import os

from dotenv import load_dotenv
import psycopg2

from src.strategy.index import refresh
from src.strategy.sources import Sources


def connect():
    return closing(psycopg2.connect(os.environ["SUPABASE_CONN"], connect_timeout=15))


def main():
    sites = ("upswing", "gtowizard")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", choices=sites)
    parser.add_argument("--rebuild", action="store_true", help="Reparse unchanged entries too")
    args = parser.parse_args()
    load_dotenv()
    failed = False
    for site in ([args.site] if args.site else sites):
        try:
            result = refresh(connect, Sources(), site, rebuild=args.rebuild)
        except Exception as exc:
            # Connection exceptions can contain the DSN. Never log provider payloads.
            logging.error("%s refresh aborted (%s)", site, type(exc).__name__)
            failed = True
            continue
        saved = sum(change.article is not None for change in result.changes)
        print(
            f"{site} discovered={len(result.discovered)} indexed={saved} "
            f"excluded_changes={len(result.changes) - saved} failed={len(result.failed)}",
            flush=True,
        )
        failed |= bool(result.failed)
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
