"""Unit tests for src.ocr.classifier.*"""
import json
import pytest
from pathlib import Path

import cv2
import numpy as np

from src.ocr.classifier.dataset import (
    CardDataset, INPUT_H, INPUT_W,
)
from src.ocr.classifier.infer import CardClassifier
from src.ocr.classifier.model import RANK_CLASSES, SUIT_CLASSES


def _write_dummy_crop(path: Path, seed: int = 0):
    path.parent.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(seed)
    img = rng.integers(0, 255, (40, 28, 3), dtype=np.uint8)
    cv2.imwrite(str(path), img)


def test_dataset_matches_valid_crops_to_exact_labels(tmp_path):
    for path in ("A/h/H100_hero_0.png", "2/c/H100_board_0.png", "A/h/not_a_valid_name.png"):
        _write_dummy_crop(tmp_path / path)
    dataset = CardDataset(tmp_path, augment=False)
    assert len(dataset) == 2
    labels = set()
    for image, rank, suit in dataset:
        labels.add(RANK_CLASSES[rank] + SUIT_CLASSES[suit])
        assert image.shape == (3, INPUT_H, INPUT_W)
        assert 0 <= image.min() <= image.max() <= 1
    assert labels == {"Ah", "2c"}


def test_missing_checkpoint_preserves_batch_slots(tmp_path, monkeypatch, caplog):
    monkeypatch.setattr("src.ocr.classifier.infer._LOGGED_MISSING", False)
    clf = CardClassifier(ckpt_path=tmp_path / "missing.pt")
    crop = np.zeros((40, 28, 3), dtype=np.uint8)
    unknown = (None, None, 0.0)
    assert clf.classify(crop) == unknown
    assert clf.classify_batch([crop] * 3) == [unknown] * 3
    assert clf.classify_batch([]) == []
    assert CardClassifier(ckpt_path=tmp_path / "missing.pt").classify(crop) == unknown
    assert caplog.text.count("CLASSIFIER_CHECKPOINT_UNAVAILABLE") == 1


def test_tta_variants_include_contrast_and_translations():
    crop = np.full((20, 16, 3), 100, dtype=np.uint8)
    crop[:, 4:8] = 180
    variants = CardClassifier._tta_variants(crop)
    assert all(v.shape == crop.shape for v in variants)
    assert any(np.array_equal(v, crop) for v in variants)
    assert any(v.max() > crop.max() for v in variants)
    assert {2, 6} <= {int(v[0, :, 0].argmax()) for v in variants}


@pytest.mark.integration
def test_deployed_classifier_preserves_batch_order_and_labels():
    from src.ocr.classifier import DEFAULT_META

    assert json.loads(DEFAULT_META.read_text())["class_map"] == {"rank": RANK_CLASSES, "suit": SUIT_CLASSES}
    clf = CardClassifier()
    rng = np.random.default_rng(0)
    crops = [rng.integers(0, 255, (h, w, 3), dtype=np.uint8) for h, w in [(30, 20), (50, 40), (100, 75)]]
    results = clf.classify_batch(crops)
    assert len(results) == len(crops)
    assert results == clf.classify_batch(crops)
    for crop, (rank, suit, confidence) in zip(crops, results):
        assert (rank, suit) == clf.classify(crop)[:2]
        assert rank in RANK_CLASSES and suit in SUIT_CLASSES and 0 <= confidence <= 1


@pytest.mark.integration
def test_train_smoke(tmp_path, monkeypatch):
    """End-to-end: tiny synthetic dataset → 2 epochs → ckpt+meta exist."""
    from src.ocr.classifier.train import train as _train
    for ri, rank in enumerate(RANK_CLASSES):
        for si, suit in enumerate(SUIT_CLASSES):
            for hand in range(3):
                _write_dummy_crop(tmp_path / rank / suit / f"H{hand}_hero_0.png", ri * 12 + si * 3 + hand)
    out_ckpt = tmp_path / "model.pt"
    out_meta = tmp_path / "model.json"
    split_path = tmp_path / "split.json"
    split_path.write_text(json.dumps({
        "train": ["H0", "H1"],
        "val": ["H2"],
        "test": [],
    }))
    _train(
        data_root=tmp_path, split_path=split_path,
        out_ckpt=out_ckpt, out_meta=out_meta,
        epochs=2, batch_size=16, seed=0, device="cpu",
    )
    assert out_ckpt.exists()
    assert out_meta.exists()
    meta = json.loads(out_meta.read_text())
    assert meta["version"] == "mobilenet_v3_small"
    assert "val_acc_rank" in meta
    assert "val_acc_suit" in meta
    assert "data_hash" in meta
    assert len(meta["data_hash"]) == 16
    assert meta["class_map"]["rank"] == RANK_CLASSES
    assert meta["class_map"]["suit"] == SUIT_CLASSES

    from src.ocr.classifier import calibrate
    monkeypatch.setattr("sys.argv", [
        "calibrate", "--data", str(tmp_path), "--split", str(split_path),
        "--ckpt", str(out_ckpt), "--meta", str(out_meta),
    ])
    assert calibrate.main() == 0
    metrics = json.loads(out_meta.read_text())["calibration_ece"]
    for head in ("rank", "suit"):
        assert metrics[f"{head}_after"] <= metrics[f"{head}_before"]
    rank, suit, _ = CardClassifier(out_ckpt).classify(np.zeros((40, 28, 3), dtype=np.uint8))
    assert rank in RANK_CLASSES and suit in SUIT_CLASSES
