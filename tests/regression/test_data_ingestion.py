"""Benchmark corpus title labels and deterministic splits."""

import io
import json

import pytest
from PIL import Image

from src.ocr.title_ocr import read_title_id
from tests.regression.harness import REPO_ROOT


@pytest.mark.parametrize("filename,valid,expected", [
    ("title_correct_TM5963540471.png", None, "TM5963540471"),
    ("title_mislabeled_file_TM5880084315.png", {"TM5880084269", "TM5880084315"}, "TM5880084269"),
])
def test_title_majority_identifies_hand_even_if_filename_is_wrong(filename, valid, expected):
    image = (REPO_ROOT / "tests" / "fixtures" / filename).read_bytes()
    hand_id, votes, total = read_title_id(image, valid=valid)
    assert hand_id == expected and votes * 2 > total


def test_blank_title_is_not_guessed():
    buf = io.BytesIO()
    Image.new("RGB", (640, 900)).save(buf, "PNG")
    assert read_title_id(buf.getvalue())[0] is None


def test_card_split_preserves_tournaments_without_hand_leakage(tmp_path):
    from collections import Counter
    from src.ocr.split import build_split

    path = tmp_path / "ground_truth.jsonl"
    tournaments = {f"{t}-{i}": t for t, size in enumerate((9, 10, 20), 1) for i in range(size)}
    path.write_text("".join(
        json.dumps({"hand_id": h, "ground_truth": {"tournament_id": t}}) + "\n"
        for h, t in tournaments.items()
    ))
    split = build_split(path)
    assert Counter(h for key in ("train", "val", "test") for h in split[key]) == Counter(tournaments.keys())
    assert Counter(tournaments[h] for h in split["train"]) == {1: 9, 2: 8, 3: 16}
    for key in ("val", "test"):
        assert Counter(tournaments[h] for h in split[key]) == {2: 1, 3: 2}
