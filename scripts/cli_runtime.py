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


def stream_progress(logger):
    logger.setLevel(logging.INFO)
    logger.addHandler(logging.StreamHandler(sys.stdout))
    logger.propagate = False


@asynccontextmanager
async def connection():
    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
    try:
        yield conn
    finally:
        await conn.close()
