"""Offline OCR validation must distinguish wrong decisions from fallback."""
import asyncio
import json
import sys

import pytest

from scripts import ocr_benchmark
from src.ocr.comparison import compare


def test_all_in_alias_is_not_scored_as_a_raise():
    fields = compare({"preflop_actions": "F-RAI-C"}, {"preflop_actions": "F-AI-C"})
    assert fields["preflop_sized"] and fields["preflop_types"]


@pytest.mark.integration
def test_local_benchmark_limits_to_split_and_separates_failed_reads(tmp_path, monkeypatch):
    from src.ocr import n8_parser

    labels = tmp_path / "labels.jsonl"
    split = tmp_path / "split.json"
    hand = {"hero_hand": "5h4s", "hero_position": "CO", "preflop_actions": "F", "table_size": 6, "num_players": 4}
    labels.write_text("".join(
        json.dumps({"hand_id": hid, "ground_truth": hand}) + "\n"
        for hid in ("exact", "bad", "fail", "train")
    ))
    split.write_text(json.dumps({"test": ["exact", "bad", "fail"]}))
    for hid in ("exact", "bad", "fail", "train"):
        (tmp_path / f"{hid}.png").write_bytes(hid.encode())

    def parse(image):
        if image == b"fail":
            return {"hand": None, "confidence": 0}
        cards = "4s5h" if image == b"exact" else "5h4c"
        return {"hand": dict(hand, hero_hand=cards, players_at_table=4), "confidence": 1.0, "card_confidence": 1.0}

    monkeypatch.setattr(n8_parser, "parse_n8_screenshot", parse)
    monkeypatch.setattr(sys, "argv", [
        "ocr_benchmark", "--local", "--concurrency", "1", "--split", str(split),
        "--ground-truth", str(labels), "--images", str(tmp_path), "--out", str(tmp_path),
    ])
    assert asyncio.run(ocr_benchmark.main()) == 0
    summary = json.loads((tmp_path / "summary.json").read_text())
    assert summary["paired"] == 3 and summary["scored"] == 2
    assert summary["field_accuracy"]["table_size"] == "100.000%"
    assert summary["parse_failed"] == summary["critical_error"] == summary["hand_exact"] == 1
    failures = {r["hand_id"] for r in map(json.loads, (tmp_path / "diffs.jsonl").read_text().splitlines())}
    assert failures == {"fail", "bad"}
