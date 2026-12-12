"""ocr_precision dumps per-hand diagnostics into diffs and a summary."""
from __future__ import annotations

import pytest
import json
import subprocess


@pytest.mark.integration
def test_ocr_precision_writes_diagnostics(tmp_path):
    out = tmp_path / "out"
    subprocess.run(
        [
            "python",
            "scripts/ocr_precision.py",
            "--dump-all",
            "--limit",
            "5",
            "--workers",
            "1",
            "--out",
            str(out),
        ],
        check=True,
    )

    records_path = out / "all_records.jsonl"
    summary_path = out / "summary.json"
    diag_summary_path = out / "diagnostics_summary.json"
    calib_path = out / "calibration_summary.json"

    assert records_path.exists(), "all_records.jsonl missing"
    assert summary_path.exists(), "summary.json missing"
    assert diag_summary_path.exists(), "diagnostics_summary.json missing"
    assert calib_path.exists(), "calibration_summary.json missing"

    found_diag = False
    for line in records_path.read_text().splitlines():
        rec = json.loads(line)
        if rec.get("skipped") or rec.get("error"):
            continue
        assert "diagnostics" in rec, f"missing diagnostics in record: {rec.get('hand_id')}"
        found_diag = True
    assert found_diag

    diag_summary = json.loads(diag_summary_path.read_text())
    for key in (
        "dealer_button_detection_rate",
        "estimate_reaction_signal_rate",
        "pre_collapse_loss_histogram",
        "safe_emit_override_reasons",
    ):
        assert key in diag_summary

    summary = json.loads(summary_path.read_text())
    assert "safe_emit_overrides" in summary
    assert "safe_emit_override_exact" in summary
    assert "safe_emit_override_wrong" in summary
    assert "safe_emit_override_reasons" in summary

    calib = json.loads(calib_path.read_text())
    assert "ece_10bin" in calib
    assert "precision_coverage_curve" in calib


@pytest.mark.integration
def test_ocr_precision_production_bucket(tmp_path):
    """--bucket production_test auto-routes to data/cards_v2/production_v1
    images + gt.jsonl without requiring --images / --ground-truth /
    --split overrides."""
    out = tmp_path / "out"
    subprocess.run(
        [
            "python",
            "scripts/ocr_precision.py",
            "--bucket",
            "production_test",
            "--dump-all",
            "--limit",
            "3",
            "--workers",
            "1",
            "--out",
            str(out),
        ],
        check=True,
    )
    summary = json.loads((out / "summary.json").read_text())
    assert summary.get("paired", 0) >= 1, (
        f"production_test bucket should produce at least one paired hand; "
        f"got summary={summary}"
    )


def test_all_in_alias_is_not_scored_as_a_raise():
    from scripts.ocr_precision import compare

    fields = compare({"preflop_actions": "F-RAI-C"}, {"preflop_actions": "F-AI-C"})
    assert fields["preflop_sized"] and fields["preflop_types"]
