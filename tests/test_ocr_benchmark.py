"""Benchmark replay counts unreadable images separately from incorrect cards."""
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
def test_replay_benchmark_limits_to_split_and_separates_failed_reads(tmp_path, monkeypatch):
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

    predictions = tmp_path / "records.jsonl"
    predictions.write_text("".join(json.dumps({
        "hand_id": hid, "hand": dict(hand, hero_hand=cards, players_at_table=4)
    }) + "\n" for hid, cards in (("exact", "4s5h"), ("bad", "5h4c"))))
    monkeypatch.setattr(sys, "argv", [
        "ocr_benchmark", "--replay", str(predictions), "--concurrency", "1", "--split", str(split),
        "--ground-truth", str(labels), "--images", str(tmp_path), "--out", str(tmp_path),
    ])
    assert asyncio.run(ocr_benchmark.main()) == 0
    summary = json.loads((tmp_path / "summary.json").read_text())
    assert summary["paired"] == 3 and summary["scored"] == 2
    assert summary["field_accuracy"]["table_size"] == "100.000%"
    assert summary["parse_failed"] == summary["critical_error"] == summary["hand_exact"] == 1
    failures = {r["hand_id"] for r in map(json.loads, (tmp_path / "diffs.jsonl").read_text().splitlines())}
    assert failures == {"fail", "bad"}


@pytest.mark.integration
def test_snapshot_guard_cannot_pass_an_unreadable_image(monkeypatch):
    from scripts.snapshot_test import run_layer1_ocr
    from types import SimpleNamespace
    from src.openai_parse_provider import OpenAIParseProvider

    async def unreadable(self, image, mime_type, prompt, **kwargs):
        assert image == b"JPEG" and mime_type == "image/jpeg"
        return SimpleNamespace(output_text="{}")

    monkeypatch.setenv("OPENAI_API_KEY", "offline-test")
    monkeypatch.setattr(OpenAIParseProvider, "generate_image", unreadable)
    ok, message = run_layer1_ocr({"image_data": b"JPEG", "expected_json": {"hero_hand": "Ad2c"}})
    assert not ok and "no hand" in message.lower()
