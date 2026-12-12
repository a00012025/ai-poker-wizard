"""CLI callers should not need a repo-specific working directory or PYTHONPATH."""
from pathlib import Path
import subprocess
import sys

import pytest


@pytest.mark.integration
def test_hand_cli_rejects_unknown_solution_size_outside_checkout(tmp_path):
    script = Path(__file__).parents[1] / "scripts" / "analyze_hand.py"
    run = subprocess.run([sys.executable, "-E", script, "--json", '{}', "--solution-size", "invalid"],
                         cwd=tmp_path, text=True, capture_output=True)
    assert run.returncode == 2 and "--solution-size" in run.stderr


@pytest.mark.integration
@pytest.mark.parametrize("skipped", [False, True])
def test_ingest_backfill_reports_totals_without_rescanning_skipped_hands(monkeypatch, capsys, skipped):
    import asyncio
    from unittest.mock import AsyncMock
    from scripts import ledger_ingest
    from src.ledger import ingest

    conn = AsyncMock()
    listing = AsyncMock(return_value=(3, 2))
    detail = AsyncMock(return_value=(5, 10, 0, 1, 2))
    monkeypatch.setattr(ingest, "sweep_list", listing)
    monkeypatch.setattr(ingest, "sweep_detail", detail)
    monkeypatch.setattr("asyncpg.connect", AsyncMock(return_value=conn))
    monkeypatch.setenv("SUPABASE_CONN", "offline")
    monkeypatch.setattr(sys, "argv", ["ledger_ingest", "--backfill-skipped" if skipped else "--backfill",
                                    "--since", "2026-03-01", "--limit", "5"])
    assert asyncio.run(ledger_ingest.main()) == 0
    if skipped:
        listing.assert_not_awaited()
    else:
        listing.assert_awaited_once_with(conn, "2026-03-01T00:00:00.000Z")
    detail.assert_awaited_once_with(conn, 5, backfill_skipped=skipped)
    assert f"INGEST list={0 if skipped else 3} detail=5 decisions=10 known={0 if skipped else 2}" in capsys.readouterr().out
    conn.close.assert_awaited_once()


@pytest.mark.integration
def test_e2e_cli_help_needs_no_provider_session(tmp_path):
    script = Path(__file__).parents[1] / "scripts" / "e2e_test.py"
    run = subprocess.run([sys.executable, "-E", script, "--help"], cwd=tmp_path,
                         env={}, text=True, capture_output=True)
    assert run.returncode == 0 and "--image" in run.stdout
