"""Resolve local operator identity. Telegram requests supply a verified user."""
import os
from contextlib import closing
from pathlib import Path

import psycopg2
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def _owner_id() -> int | None:
    if owner := os.getenv("OWNER_CHAT_ID"):
        return int(owner)
    if dsn := os.getenv("SUPABASE_CONN"):
        with closing(psycopg2.connect(dsn, connect_timeout=10)) as conn, conn.cursor() as cur:
            cur.execute("SELECT user_id FROM users WHERE is_active LIMIT 2")
            rows = cur.fetchall()
            if len(rows) == 1:
                return int(rows[0][0])
    return None


def bootstrap_owner_db_token() -> bool:
    """Pass only identity to the browser-first credential provider on first use."""
    if os.getenv("GTOW_USER_ID") or os.getenv("GTOW_REFRESH_TOKEN"):
        return True
    try:
        owner = _owner_id()
    except (ValueError, psycopg2.Error):
        return False
    if not owner:
        return False
    os.environ["GTOW_USER_ID"] = str(owner)
    return True


def resolve_owner_db_token() -> tuple[int, str] | None:
    """Only adapters requiring an explicit owner bundle need the refresh field."""
    from src.gtow.credentials import get_synced_credentials

    from src.ledger.local import member_id

    owner = member_id()
    if owner and (refresh := get_synced_credentials(owner).refresh_token):
        return owner, refresh
    return None
