"""Copy an existing local owner archive before moving to stateless processing."""
import asyncio

if __package__:
    from . import cli_runtime as cli
else:
    import cli_runtime as cli

if __name__ == "__main__":
    cli.configure()

from src.ledger.archive import seed_archive


async def main():
    if cli.data_root() != cli.ROOT / "data":
        raise SystemExit("The legacy filesystem archive belongs to OWNER_CHAT_ID")
    root = cli.data_root() / "gtow_raw"
    if not root.is_dir():
        raise SystemExit("No local GTOW archive")
    async with cli.connection() as conn:
        await seed_archive(conn, root)
        rows = await conn.fetch("SELECT kind, count(*) AS n FROM ledger_archive GROUP BY kind")
        for row in rows:
            print(row["kind"], row["n"])


if __name__ == "__main__":
    asyncio.run(main())
