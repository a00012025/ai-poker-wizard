"""GTOW detail fetching, local archives and import job recovery."""


import asyncio
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, Mock

from src.gtow import analyze_api as gapi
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
    from src.ledger import ingest as ledger_ingest

    conn = AsyncMock()
    asyncio.run(ledger_ingest.upsert_hands_batch(conn, [{}, {"detail_status": "complete"}]))
    sql, values = conn.executemany.await_args.args
    columns = sql.split("(", 1)[1].split(")", 1)[0].split(",")
    rows = [dict(zip(map(str.strip, columns), row, strict=True)) for row in values]
    assert [row["detail_status"] for row in rows] == ["pending", "complete"]


@pytest.mark.integration
def test_fetch_details_concurrent_maps_parallelizes_and_bypasses_throttle(monkeypatch):
    """Concurrent detail fetch: returns {hid: detail|None}, actually overlaps
    fetches (peak in-flight > 1, capped at the concurrency), and calls the
    client with throttle=False so the global serial pacer doesn't re-serialize
    the threads."""
    import asyncio
    import threading

    from src.gtow import analyze_api as gapi
    from src.ledger import ingest as ledger_ingest

    overlap = threading.Barrier(2, timeout=5)
    inflight = [0]
    peak = [0]
    lock = threading.Lock()
    seen_throttle = []

    def fake_detail(hid, throttle=True):
        seen_throttle.append(throttle)
        with lock:
            inflight[0] += 1
            peak[0] = max(peak[0], inflight[0])
        if hid in {"h0", "h1"}:
            overlap.wait()
        with lock:
            inflight[0] -= 1
        if hid == "invalid-actions":
            raise gapi.InvalidHandActionsError("incorrect actions")
        return None if hid == "nodata" else {"id": hid}

    monkeypatch.setattr(gapi, "hand_detail", fake_detail)
    monkeypatch.setattr(gapi, "_headers", lambda: {})
    monkeypatch.setattr(ledger_ingest, "_DETAIL_CONCURRENCY", 4)
    monkeypatch.setattr(ledger_ingest, "_DETAIL_MIN_INTERVAL", 0.0)
    hids = [f"h{i}" for i in range(12)] + ["nodata", "invalid-actions"]
    res = asyncio.run(ledger_ingest._fetch_details_concurrent(hids))

    assert len(res) == 14, "every hand mapped"
    assert res["nodata"] is None, "soft-skip surfaces as None"
    assert res["invalid-actions"] is ledger_ingest._INVALID_ACTIONS, (
        "permanent invalid hand is isolated without cancelling the batch"
    )
    assert res["h0"] == {"id": "h0"}, "detail mapped by hid"
    assert peak[0] > 1, f"fetches overlapped (peak={peak[0]})"
    assert peak[0] <= 4, f"capped at concurrency (peak={peak[0]})"
    assert all(t is False for t in seen_throttle), "concurrent fetch bypasses the global throttle"


def test_hand_detail_forwards_throttle_flag(monkeypatch):
    throttle = Mock()
    monkeypatch.setattr(gapi, "_throttle", throttle)
    monkeypatch.setattr(gapi, "_headers", lambda: {})
    monkeypatch.setattr(gapi.requests, "request", Mock(return_value=_response(200)))
    gapi.hand_detail("x", throttle=False)
    throttle.assert_not_called()
    gapi.hand_detail("x")
    throttle.assert_called_once()


def test_incremental_since_uses_watermark_overlap(monkeypatch):
    from datetime import datetime, timezone

    from src.ledger import ingest as li

    conn = AsyncMock()
    conn.fetchval.return_value = datetime(2026, 7, 22, 11, 35, 19, tzinfo=timezone.utc)
    monkeypatch.setattr(li, "_INCREMENTAL_OVERLAP_HOURS", 12)
    assert asyncio.run(li.incremental_since(conn)) == "2026-07-22T07:35:19.000Z"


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

    from src.ledger import ingest as ledger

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


# ── Extension-triggered ingest: per-request token mode ──

def test_ingest_subprocess_keeps_user_identity_but_clears_bot_guard(monkeypatch):
    from src.ledger import ingest_runner

    spawn = AsyncMock()
    spawn.return_value.stdout.readline.return_value = b""
    spawn.return_value.wait.return_value = 0
    monkeypatch.setattr(asyncio, "create_subprocess_exec", spawn)
    rc, _ = asyncio.run(ingest_runner._run_script(
        {"POKER_BOT_PROCESS": "1", "GTOW_USER_ID": "42"}, "scripts/ledger_ingest.py"))
    assert rc == 0
    env = spawn.await_args.kwargs["env"]
    assert env["GTOW_USER_ID"] == "42"
    assert "GTOW_REFRESH_TOKEN" not in env and "POKER_BOT_PROCESS" not in env


def _pipeline(monkeypatch, *, verify=(0,), allow_full_sweep=True, fail_stage=None, mode="incremental",
              summary="INGEST list=0 detail=0 decisions=0 skipped=8"):
    from src.ledger import ingest_runner

    statuses = iter(verify)
    calls = []

    async def run(env, *args, on_line=None):
        calls.append(args)
        assert env["GTOW_USER_ID"] == "42" and "GTOW_REFRESH_TOKEN" not in env
        if fail_stage in args:
            return 1, "Traceback ...\ngto_token.TokenExpiredError"
        if "--verify" in args:
            rc = next(statuses)
            return rc, "VERIFY MISMATCH api=10 db=8" if rc else "VERIFY OK"
        if "--backfill" in args:
            return 0, summary if mode == "full" else "INGEST list=2 detail=2 decisions=5 skipped=8"
        return 0, summary if "--incremental" in args else ""

    monkeypatch.setenv("GTOW_REFRESH_TOKEN", "must-not-leak")
    monkeypatch.setattr(ingest_runner, "_run_script", run)
    (result, _) = asyncio.run(ingest_runner.run_pipeline(
        42, AsyncMock(), mode=mode, allow_full_sweep=allow_full_sweep,
    ))
    return result, calls


@pytest.mark.parametrize("summary,message", [
    ("INGEST list=413 detail=241 decisions=490 skipped=170", "新增手牌：413"),
    ("INGEST list=0 detail=0 decisions=0 skipped=413", "歷史手牌都已在資料庫"),
])
@pytest.mark.integration
def test_full_import_goes_straight_to_backfill(monkeypatch, summary, message):
    result, calls = _pipeline(monkeypatch, mode="full", summary=summary)
    assert any("--backfill" in args for args in calls)
    assert all("--incremental" not in args for args in calls)
    assert "全量匯入" in result and message in result
    assert "稍後再點一次" not in result


@pytest.mark.parametrize("verify,allow_sweep", [
    ((0,), True), ((2, 0), True), ((2, 2), True), ((2,), False),
])
@pytest.mark.integration
def test_ingest_pipeline_reconciles_verify_mismatch(monkeypatch, verify, allow_sweep):
    result, calls = _pipeline(monkeypatch, verify=verify, allow_full_sweep=allow_sweep)
    assert sum("--verify" in args for args in calls) == len(verify)
    backfills = [args for args in calls if "--backfill" in args]
    assert len(backfills) == len(verify) - 1
    assert ("對數仍不符" in result) == (verify[-1] == 2)
    assert ("略過全量" in result) == (not allow_sweep)
    assert ("已執行全量補齊" in result) == bool(backfills)
    if backfills:
        assert "--since" not in backfills[0]
        assert "新增手牌：2" in result and "完整分析：2" in result
        assert "決策紀錄：5" in result and "已在資料庫" not in result
    else:
        assert "新增手牌：0" in result and "完整分析：0" in result
        assert "稍後再點一次" in result


@pytest.mark.parametrize("stage,reason", [
    ("--incremental", "TokenExpiredError"),
    ("scripts/backfill_spots.py", "補 spot 分類失敗"),
    ("--verify", "對數檢查失敗"),
])
@pytest.mark.integration
def test_ingest_runner_pipeline_stage_failures_are_loud(monkeypatch, stage, reason):
    with pytest.raises(RuntimeError, match=reason) as exc:
        _pipeline(monkeypatch, fail_stage=stage)
    assert "rc=1" in str(exc.value)


def test_failed_ingest_always_notifies_even_in_silent_mode(monkeypatch):
    from src.ledger import ingest_runner

    bot = AsyncMock()
    monkeypatch.setattr(ingest_runner, "_set", AsyncMock())
    asyncio.run(ingest_runner._finish(object(), bot, 7, 42, ok=False, text="error", notify=False))
    bot.send_message.assert_awaited_once()
    assert ingest_runner._set.await_args.kwargs["status"] == "error"


def test_recent_permanent_mismatch_query_scopes_to_done_24h_markers():
    from src.ledger import ingest_runner

    pool = MagicMock()
    fetch = AsyncMock(side_effect=[True, False])
    pool.acquire.return_value.__aenter__.return_value.fetchval = fetch
    for expected in (True, False):
        assert asyncio.run(ingest_runner._recent_permanent_mismatch(pool, 42)) is expected
        sql, user_id = fetch.await_args.args
        assert user_id == 42
        assert all(s in sql for s in ("status='done'", "24 hours", "全量補齊", "對數仍不符"))


@pytest.mark.integration
def test_ingest_runner_surfaces_only_useful_summary_counts(monkeypatch):
    result, _ = _pipeline(monkeypatch, summary=(
        "INGEST list=12 detail=1 decisions=14 known=8 "
        "skipped_zeroloss=10 skipped_invalid=1 reconstruct_fallback=1"))
    assert "新增手牌：12" in result
    assert "完整分析：1" in result
    assert "決策紀錄：14" in result
    assert "已在資料庫" not in result
    assert "零損失摘要建檔：10" in result
    assert "GTOW 動作資料異常，已隔離：1" in result
    assert "摘要不足" not in result


@pytest.mark.integration
def test_ingest_runner_omits_legacy_skipped_from_user_summary(monkeypatch):
    result, _ = _pipeline(monkeypatch, summary="INGEST list=512 detail=512 decisions=582 skipped=1884")
    assert "512" in result and "582" in result
    assert "skipped" not in result and "1884" not in result
