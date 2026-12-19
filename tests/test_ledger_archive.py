"""Cloud hand replay must work without a persistent filesystem."""
import asyncio
import gzip
import json
from unittest.mock import AsyncMock, MagicMock

import pytest

from src.gtow.reconstruct import load_archived_detail
from src.ledger import ingest


@pytest.mark.integration
def test_cloud_list_survives_recreated_ingest_without_disk(tmp_path, monkeypatch):
    monkeypatch.setenv("APW_STATELESS", "1")
    monkeypatch.setattr(ingest, "RAW", tmp_path)
    item = {"hand_id": "known", "played_at": "2026-06-01T14:00:00Z"}
    monkeypatch.setattr(ingest.gapi, "list_hands", lambda *a, **k: {"items": [item], "total": 1})
    conn = AsyncMock()
    conn.fetch.return_value = [{"gtow_hand_id": "known"}]
    asyncio.run(ingest.sweep_list(conn, item["played_at"]))
    assert not list(tmp_path.iterdir())
    written = conn.executemany.await_args.args[1]
    assert len(written) == 1
    kind, hid, payload = written[0]
    assert (kind, hid, json.loads(gzip.decompress(payload))) == ("list", "known", item)
    from src.ledger import archive
    fresh = AsyncMock()
    fresh.fetch.return_value = [{"hand_id": hid, "payload": payload}]
    assert asyncio.run(archive.fetch(fresh, "list", [hid])) == {hid: item}


@pytest.mark.integration
def test_cloud_replay_distinguishes_icm_copy_and_missing_detail(monkeypatch):
    monkeypatch.setenv("APW_STATELESS", "1")
    monkeypatch.setenv("SUPABASE_CONN", "fake")
    monkeypatch.setenv("GTOW_USER_ID", "72")
    monkeypatch.setenv("OWNER_CHAT_ID", "71")
    connect = MagicMock()
    cursor = connect.return_value.cursor.return_value.__enter__.return_value
    cursor.fetchone.side_effect = [(memoryview(gzip.compress(b'{"id":"x"}')),), None]
    monkeypatch.setattr("psycopg2.connect", connect)
    assert load_archived_detail("data/gtow_raw/icm_regrade/x.json.gz") == {"id": "x"}
    assert cursor.execute.call_args.args[1] == ("icm_regrade", "x")
    assert ("72",) in [call.args[1] for call in cursor.execute.call_args_list if len(call.args) == 2]
    assert load_archived_detail("data/gtow_raw/detail/2026-01/x.json.gz") is None
    assert cursor.execute.call_args.args[1] == ("detail", "x")
    assert load_archived_detail("/etc/passwd") is None


def test_seed_keeps_independent_archives_for_the_same_hand(tmp_path):
    from src.ledger.archive import seed_archive

    for name, data in [
        ("detail/2026-01/x.json.gz", {"source": "detail"}),
        ("icm_regrade/x.json.gz", {"source": "icm_regrade"}),
        ("list/2026-01.jsonl.gz", {"hand_id": "x", "source": "list"}),
    ]:
        path = tmp_path / name
        path.parent.mkdir(parents=True, exist_ok=True)
        with gzip.open(path, "wt") as stream:
            json.dump(data, stream)
    conn = AsyncMock()
    asyncio.run(seed_archive(conn, tmp_path))
    values = {(kind, hand): json.loads(gzip.decompress(body))["source"]
              for call in conn.executemany.await_args_list for kind, hand, body in call.args[1]}
    assert values == {(kind, "x"): kind for kind in ("detail", "list", "icm_regrade")}
