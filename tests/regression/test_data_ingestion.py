"""Dataset labels, classifier calibration and split integrity."""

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


def test_hero_card_colliding_with_board_uses_runner_up():
    from src.ocr.n8_parser import _resolve_hero_board_conflict

    board = ["Kc", "9d", "3h"]
    details = [
        dict(rank="K", suit="c", conf=.6, rank_top2=[("K", .6), ("Q", .35)], suit_top2=[("c", .7), ("d", .2)]),
        dict(rank="A", suit="s", conf=.9, rank_top2=[("A", .9), ("K", .05)], suit_top2=[("s", .9), ("h", .05)]),
    ]
    assert _resolve_hero_board_conflict(board, ["Kc", "As"], hero_details=details) == (board, ["Qc", "As"])


def test_temperature_scaling_lowers_ece():
    """Calibrated softmax should reduce expected calibration error."""
    import torch

    from src.ocr.classifier.calibrate import ece, fit_temperature

    torch.manual_seed(0)
    labels = torch.randint(0, 10, (1000,))
    pred = labels.clone()
    wrong = torch.randperm(1000)[:100]
    pred[wrong] = (pred[wrong] + 1) % 10
    logits = torch.zeros(1000, 10)
    logits.scatter_(1, pred[:, None], 6.0)

    temp = fit_temperature(logits, labels)
    before = ece(torch.softmax(logits, dim=1), labels)
    after = ece(torch.softmax(logits / temp, dim=1), labels)

    assert after < before, f"ECE not reduced: {before} -> {after}"


def test_card_split_preserves_tournaments_without_hand_leakage(tmp_path):
    from collections import Counter
    from src.ocr.classifier.split import build_split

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


@pytest.mark.integration
def test_h3433_large_action_loss_requires_vision():
    from src.ocr.n8_parser import parse_n8_screenshot

    image = REPO_ROOT / "tests" / "snapshots" / "H3433" / "input.jpeg"
    result = parse_n8_screenshot(image.read_bytes())
    diag = result["diagnostics"]
    before = diag["street_entries_pre_collapse_count"]
    after = diag["street_entries_count"]
    assert max(int(count) - int(after.get(street, 0)) for street, count in before.items()) >= 4
    assert result["confidence"] < .80 or result["card_confidence"] < .70
