#!/usr/bin/env python3
"""Audit and repair every drill_queue row against its ledger decisions.

Default is a transactionally rolled-back audit. ``--fix`` commits only when
every source decision needed for a visible/open row can be resolved.
"""
from __future__ import annotations

import argparse
import asyncio
import json

if __package__:
    from . import cli_runtime
else:
    import cli_runtime

if __name__ == "__main__":
    cli_runtime.configure()

from src.gtow.owner_token import bootstrap_owner_db_token
from src.training.queue_audit import audit_and_repair


async def _run(fix: bool) -> int:
    bootstrap_owner_db_token()
    async with cli_runtime.connection() as conn:
        summary = await audit_and_repair(conn, fix=fix)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 2 if summary["unresolved"] else 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--fix", action="store_true",
                        help="commit canonical queue rows; default rolls back")
    args = parser.parse_args()
    return asyncio.run(_run(args.fix))


if __name__ == "__main__":
    raise SystemExit(main())
