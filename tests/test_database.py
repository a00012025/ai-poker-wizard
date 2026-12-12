"""Startup checks use one catalog read and surface the original database errors."""

import asyncio
from unittest.mock import AsyncMock

import asyncpg
import pytest

from src.database import Database


@pytest.mark.parametrize("missing", [None, "ledger_hands"])
def test_startup_checks_all_required_tables_in_one_read(missing):
    db = Database()
    db.pool = AsyncMock()

    async def catalog(sql, names):
        return [{"table_name": name} for name in names if name != missing]

    db.pool.fetch.side_effect = catalog
    if missing:
        with pytest.raises(RuntimeError, match=missing):
            asyncio.run(db.check_tables())
    else:
        asyncio.run(db.check_tables())
    db.pool.fetch.assert_awaited_once()


def test_startup_propagates_catalog_permission_error():
    db = Database()
    db.pool = AsyncMock()
    db.pool.fetch.side_effect = asyncpg.InsufficientPrivilegeError("catalog access denied")
    with pytest.raises(asyncpg.InsufficientPrivilegeError, match="catalog access denied"):
        asyncio.run(db.check_tables())
