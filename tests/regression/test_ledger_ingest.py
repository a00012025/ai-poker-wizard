"""GTOW detail fetching, local archives and import job recovery."""


import asyncio
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, Mock

from src.gtow import analyze_api as gapi
from src.ledger import ingest as ledger, ingest_runner
import pytest


def _response(status, **body):
    return SimpleNamespace(status_code=status, content=json.dumps(body).encode(), json=lambda: body)


def test_analyze_api_backoff_then_success():
    request = Mock(side_effect=[_response(429)] * 4 + [_response(200, items=[], total=0)])
    delays = []
    assert gapi.list_hands("2026-02-28", request_fn=request, _sleep=delays.append)["total"] == 0
    assert delays == [2, 4, 8, 16]


@pytest.mark.parametrize("status", [404, 403, 204, 500])
def test_analyze_api_pending_detail(monkeypatch, status):
    monkeypatch.setattr(gapi, "_MAX_RETRIES", 0)
    assert gapi.hand_detail("pending", request_fn=Mock(return_value=_response(status))) is None


def test_analyze_api_list_server_error_is_fatal_after_retries():
    request = Mock(return_value=_response(500))
    with pytest.raises(RuntimeError, match="500"):
        gapi.list_hands("2026-08-29", request_fn=request, _sleep=lambda _: None)
    assert request.call_count > 1


@pytest.mark.parametrize("code,detail,error", [
    ("VALIDATION_ERROR", "Incorrect actions", gapi.InvalidHandActionsError),
    ("VALIDATION_ERROR", "Invalid input", gapi.InvalidHandActionsError),
    ("NO_MORE_PLAYERS", "No more players", gapi.InvalidHandActionsError),
    ("VALIDATION_ERROR", "Bad filter", RuntimeError),
])
def test_analyze_api_invalid_hand_is_distinct_from_other_bad_requests(code, detail, error):
    with pytest.raises(error) as exc:
        gapi.hand_detail("bad", request_fn=Mock(return_value=_response(400, code=code, detail=detail)))
    assert type(exc.value) is error


def test_analyze_api_client_id_persisted(tmp_path):
    from uuid import UUID
    path = tmp_path / "client_id"
    assert str(UUID(gapi.get_client_id(path))) == gapi.get_client_id(path)


def test_ingest_persists_detail_status():
    conn = AsyncMock()
    asyncio.run(ledger.upsert_hands_batch(conn, [{}, {"detail_status": "complete"}]))
    sql, values = conn.executemany.await_args.args
    columns = sql.split("(", 1)[1].split(")", 1)[0].split(",")
    rows = [dict(zip(map(str.strip, columns), row, strict=True)) for row in values]
    assert [row["detail_status"] for row in rows] == ["pending", "complete"]


@pytest.mark.integration
def test_fetch_details_concurrent_maps_parallelizes_and_bypasses_throttle(monkeypatch):
    import threading

    overlap = threading.Barrier(2, timeout=5)
    inflight = peak = 0
    lock = threading.Lock()

    def fake_detail(hid, throttle=True):
        nonlocal inflight, peak
        assert not throttle
        with lock:
            inflight += 1
            peak = max(peak, inflight)
        if hid in {"h0", "h1"}:
            overlap.wait()
        with lock:
            inflight -= 1
        if hid == "invalid-actions":
            raise gapi.InvalidHandActionsError("incorrect actions")
        return None if hid == "nodata" else {"id": hid}

    monkeypatch.setattr(gapi, "hand_detail", fake_detail)
    monkeypatch.setattr(gapi, "_headers", lambda: {})
    monkeypatch.setattr(ledger, "_DETAIL_CONCURRENCY", 4)
    monkeypatch.setattr(ledger, "_DETAIL_MIN_INTERVAL", 0.0)
    hids = [f"h{i}" for i in range(12)] + ["nodata", "invalid-actions"]
    res = asyncio.run(ledger._fetch_details_concurrent(hids))

    assert 1 < peak <= 4
    assert res.pop("nodata") is None
    assert res.pop("invalid-actions") is ledger._INVALID_ACTIONS
    assert res == {hid: {"id": hid} for hid in hids[:12]}


def test_hand_detail_forwards_throttle_flag(monkeypatch):
    throttle = Mock()
    monkeypatch.setattr(gapi, "_throttle", throttle)
    monkeypatch.setattr(gapi, "_headers", lambda: {})
    monkeypatch.setattr("requests.request", Mock(return_value=_response(200)))
    gapi.hand_detail("x", throttle=False)
    throttle.assert_not_called()
    gapi.hand_detail("x")
    throttle.assert_called_once()


def test_incremental_since_uses_watermark_overlap(monkeypatch):
    from datetime import datetime, timezone


    conn = AsyncMock()
    conn.fetchval.return_value = datetime(2026, 7, 22, 11, 35, 19, tzinfo=timezone.utc)
    monkeypatch.setattr(ledger, "_INCREMENTAL_OVERLAP_HOURS", 12)
    assert asyncio.run(ledger.incremental_since(conn)) == "2026-07-22T07:35:19.000Z"


def test_gtow_wall_clock_z_stores_utc_but_archives_by_taipei_month():
    from src.ledger.ingest import _ts, raw_paths

    raw = "2026-07-01T00:30:00Z"
    normalized = _ts(raw)
    assert normalized.isoformat() == "2026-06-30T16:30:00+00:00"
    for timestamp in (raw, normalized):
        listing, detail = raw_paths("abc-123", timestamp)
        assert str(detail).endswith("data/gtow_raw/detail/2026-07/abc-123.json.gz")
        assert str(listing).endswith("data/gtow_raw/list/2026-07.jsonl.gz")


@pytest.mark.integration
@pytest.mark.parametrize("sweep", ["list", "detail"])
def test_known_hand_repairs_missing_archive_without_duplicate(tmp_path, monkeypatch, sweep):
    import gzip
    from datetime import datetime, timezone


    row = {"hand_id": "known-h1", "played_at": "2026-07-22T19:35:19Z",
           "player_position": "BB", "total_players": 6, "preflop_game_depth": 30.125,
           "solution_status": "OK", "total_ev_loss": 1.25, "hero_hand": "AsKd",
           "pot_type": "Preflop", "boards": [""]}
    hand_id = row["hand_id"]
    conn = AsyncMock()
    conn.transaction = MagicMock()
    conn.fetch.return_value = [{
        "gtow_hand_id": hand_id,
        "played_at": datetime(2026, 7, 22, 11, 35, tzinfo=timezone.utc),
    }]
    monkeypatch.setattr(ledger, "RAW", tmp_path)
    page = Mock(return_value={"items": [row], "total": 1})
    monkeypatch.setattr(ledger.gapi, "list_hands", page)

    if sweep == "list":
        for _ in range(2):
            assert asyncio.run(ledger.sweep_list(conn, "2026-07-01T00:00:00.000Z")) == (0, 1)
        conn.executemany.assert_not_awaited()
    else:
        page.side_effect = [
            {"items": [{"hand_id": f"other-{i}"} for i in range(500)], "total": 501},
            {"items": [row], "total": 501},
        ]
        monkeypatch.setattr(ledger, "_fetch_details_concurrent", AsyncMock(return_value={hand_id: None}))
        assert asyncio.run(ledger.sweep_detail(conn, limit=None)) == (0, 0, 0, 0, 0)
        assert [call.args[2] for call in page.call_args_list] == [0, 500]

    path, _ = ledger.raw_paths(hand_id, row["played_at"])
    with gzip.open(path, "rt") as archive:
        assert [json.loads(line)["hand_id"] for line in archive] == [hand_id]


@pytest.mark.integration
def test_recent_permanent_mismatch_query_scopes_to_done_24h_markers(postgres):
    async def scenario(conn):
        await conn.execute("""
            CREATE TEMP TABLE gtow_ingest_requests (
                user_id bigint, status text, finished_at timestamptz, result text
            );
            INSERT INTO gtow_ingest_requests VALUES
              (42, 'done', now() - interval '23 hours', '全量補齊，對數仍不符'),
              (43, 'error', now(), '全量補齊，對數仍不符'),
              (43, 'done', now(), '全量補齊'),
              (43, 'done', now(), '對數仍不符'),
              (43, 'done', now() - interval '24 hours', '全量補齊，對數仍不符');
        """)
        assert await ingest_runner.recent_mismatch(conn, 42)
        assert not await ingest_runner.recent_mismatch(conn, 43)

    postgres(scenario)


def test_ingest_summary_reports_recovered_and_invalid_hands_without_internal_counts():
    counts = dict(list=12, detail=1, decisions=14, known=8, skipped=1884,
                  skipped_zeroloss=10, skipped_invalid=1, reconstruct_fallback=1)
    result, notify = ingest_runner.format_outcome(counts, False, False, None, False)
    assert notify
    for expected in ("新增手牌：12", "完整分析：1", "決策紀錄：14", "零損失摘要建檔：10", "已隔離：1"):
        assert expected in result
    for hidden in ("已在資料庫", "摘要不足", "skipped", "1884"):
        assert hidden not in result
