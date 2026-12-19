"""Compressed GTOW responses for the account-scoped online ledger."""
import gzip
import json
import os
import re
from contextlib import closing, contextmanager
from contextvars import ContextVar
from pathlib import Path

_pool = ContextVar("ledger_pool", default=None)


@contextmanager
def bind(pool):
    """Route synchronous archive readers to the scoped Hyperdrive adapter."""
    token = _pool.set(pool)
    try:
        yield
    finally:
        _pool.reset(token)


def cloud():
    return _pool.get() is not None or os.getenv("APW_STATELESS") == "1"


def key(path):
    match = re.fullmatch(
        r"data/gtow_raw/(detail/\d{4}-\d{2}|icm_regrade)/([^/]+)\.json\.gz", str(path))
    if match:
        return match[1].split("/")[0], match[2]


def read_detail(path):
    """Synchronous entry for existing solver threads. Never substitute another origin."""
    args = key(path)
    if not args:
        return None
    if (pool := _pool.get()) is not None:
        from pyodide.ffi import run_sync
        kind, hand = args
        return run_sync(fetch(pool, kind, [hand])).get(hand)
    import psycopg2
    from src.ledger.local import member_id

    uid = member_id()
    with closing(psycopg2.connect(os.environ["SUPABASE_CONN"], connect_timeout=10)) as conn:
        with conn.cursor() as cur:
            cur.execute("SET LOCAL ROLE apw_member")
            cur.execute("SELECT set_config('apw.user_id', %s, true)", (str(uid),))
            cur.execute("SELECT payload FROM ledger_archive WHERE kind=%s AND hand_id=%s", args)
            row = cur.fetchone()
            return json.loads(gzip.decompress(row[0])) if row else None


async def fetch(conn, kind, ids):
    if ids is not None and not ids:
        return {}
    rows = await conn.fetch(
        "SELECT hand_id, payload FROM ledger_archive WHERE kind=$1 "
        "AND ($2::text[] IS NULL OR hand_id=ANY($2))", kind, list(ids) if ids is not None else None)
    return {r["hand_id"]: json.loads(gzip.decompress(r["payload"])) for r in rows}


async def save(conn, kind, rows, *, seed=False):
    if not rows:
        return
    conflict = "NOTHING" if seed or kind == "list" else "UPDATE SET payload=excluded.payload"
    await conn.executemany(
        "INSERT INTO ledger_archive (kind, hand_id, payload) VALUES ($1,$2,$3) "
        f"ON CONFLICT (user_id,kind,hand_id) DO {conflict}",
        [(kind, hid, gzip.compress(json.dumps(value, separators=(",", ":")).encode(), mtime=0))
         for hid, value in rows.items()])


def _records(root: Path, kind):
    pattern = {"list": "*.jsonl.gz", "detail": "*/*.json.gz", "icm_regrade": "*.json.gz"}
    for path in sorted((root / kind).glob(pattern[kind])):
        with gzip.open(path, "rt") as stream:
            if kind == "list":
                for line in stream:
                    row = json.loads(line)
                    yield row["hand_id"], row
            else:
                yield path.name.removesuffix(".json.gz"), json.load(stream)


async def seed_archive(conn, root):
    """Idempotent local-to-cloud copy. Existing cloud rows always win."""
    for kind in ("list", "detail", "icm_regrade"):
        batch = {}
        for hid, row in _records(root, kind):
            batch.setdefault(hid, row)
            if len(batch) >= 500:
                await save(conn, kind, batch, seed=True)
                batch.clear()
        await save(conn, kind, batch, seed=True)
