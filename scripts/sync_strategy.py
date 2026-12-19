"""Refresh the private post-session strategy index."""

import argparse
from contextlib import closing
import logging
import os

from dotenv import load_dotenv
import psycopg2

from src.strategy.index import refresh
from src.strategy.sources import Sources
from src.strategy.taxonomy import SITES


def connect():
    return closing(psycopg2.connect(os.environ["SUPABASE_CONN"], connect_timeout=15))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", choices=SITES)
    parser.add_argument("--rebuild", action="store_true", help="Reparse unchanged entries too")
    args = parser.parse_args()
    load_dotenv()
    failed = False
    for site in ([args.site] if args.site else SITES):
        try:
            result = refresh(connect, Sources(), site, rebuild=args.rebuild)
        except Exception as exc:
            # Connection exceptions can contain the DSN. Never log provider payloads.
            logging.error("%s refresh aborted (%s)", site, type(exc).__name__)
            failed = True
            continue
        print(
            f"{site} discovered={len(result.discovered)} indexed={result.indexed} "
            f"excluded_changes={result.excluded} failed={len(result.failed)}",
            flush=True,
        )
        failed |= bool(result.failed)
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
