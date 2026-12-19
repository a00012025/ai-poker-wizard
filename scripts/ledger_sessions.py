#!/usr/bin/env python3
import asyncio
import sys

if __package__:
    from . import cli_runtime as cli
else:
    import cli_runtime as cli

if __name__ == "__main__":
    cli.configure()

from src.ledger.sessions import rebuild_online


async def main():
    async with cli.connection() as conn:
        count = await rebuild_online(conn)
    print(f"SESSIONS rebuilt: {count}")


if __name__ == "__main__" and "--rebuild" in sys.argv:
    asyncio.run(main())
