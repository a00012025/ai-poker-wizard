"""Shared environment and connection lifetime for database commands."""
import logging
import os
import sys
from contextlib import asynccontextmanager
from pathlib import Path

import asyncpg
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]


def configure():
    """Load deployment settings before importing modules with environment defaults."""
    sys.path.insert(0, str(ROOT))
    load_dotenv(ROOT / ".env")
    configure_member()


def configure_member():
    from src.ledger.local import member_id

    uid = member_id()
    os.environ["GTOW_USER_ID"] = str(uid)
    if str(uid) != os.getenv("OWNER_CHAT_ID"):
        os.environ["APW_STATELESS"] = "1"
    return uid


def data_root():
    uid = configure_member()
    root = ROOT / "data"
    return root if str(uid) == os.getenv("OWNER_CHAT_ID") else root / "members" / str(uid)


def stream_progress(logger):
    logger.setLevel(logging.INFO)
    logger.addHandler(logging.StreamHandler(sys.stdout))
    logger.propagate = False


@asynccontextmanager
async def connection():
    from src.member_scope import bind_member

    uid = configure_member()
    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
    try:
        async with conn.transaction():
            await bind_member(conn, uid)
            yield conn
    finally:
        await conn.close()
