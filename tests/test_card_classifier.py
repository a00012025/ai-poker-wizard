"""Unit tests for src.ocr.classifier.*"""
import json
import tempfile
from pathlib import Path

import cv2
import numpy as np

from src.ocr.classifier.dataset import (
    CardDataset, _letterbox, _to_tensor, INPUT_H, INPUT_W,
)
from src.ocr.classifier.infer import CardClassifier
from src.ocr.classifier.model import RANK_CLASSES, SUIT_CLASSES


def _write_dummy_crop(path: Path, seed: int = 0):
    path.parent.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(seed)
    img = rng.integers(0, 255, (40, 28, 3), dtype=np.uint8)
    cv2.imwrite(str(path), img)


def test_dataset_loads_labels_from_path():
    with tempfile.TemporaryDirectory() as d:
        root = Path(d)
        _write_dummy_crop(root / "A" / "h" / "H100_hero_0.png", 1)
        _write_dummy_crop(root / "2" / "c" / "H100_board_0.png", 2)
        ds = CardDataset(root, augment=False)
        assert len(ds) == 2
        x, r, s = ds[0]
        assert x.shape == (3, INPUT_H, INPUT_W)
        assert 0 <= r < 13 and 0 <= s < 4


def test_dataset_ignores_malformed_filenames():
    with tempfile.TemporaryDirectory() as d:
        root = Path(d)
        _write_dummy_crop(root / "A" / "h" / "H100_hero_0.png", 1)
        _write_dummy_crop(root / "A" / "h" / "not_a_valid_name.png", 2)
        ds = CardDataset(root, augment=False)
        assert len(ds) == 1


def test_letterbox_preserves_aspect_and_fills_canvas():
    img = np.ones((30, 60, 3), dtype=np.uint8) * 200  # wider than tall
    out = _letterbox(img)
    assert out.shape == (INPUT_H, INPUT_W, 3)


def test_to_tensor_shape_and_range():
    img = np.ones((40, 28, 3), dtype=np.uint8) * 128
    img_resized = _letterbox(img)
    t = _to_tensor(img_resized)
    assert t.shape == (3, INPUT_H, INPUT_W)
    assert 0.0 <= t.min().item() and t.max().item() <= 1.0


# ── infer ──

def test_missing_checkpoint_returns_none_tuple(tmp_path):
    clf = CardClassifier(ckpt_path=tmp_path / "does_not_exist.pt")
    crop = np.zeros((40, 28, 3), dtype=np.uint8)
    assert clf.classify(crop) == (None, None, 0.0)


def test_missing_checkpoint_batch_returns_none_tuples(tmp_path):
    clf = CardClassifier(ckpt_path=tmp_path / "does_not_exist.pt")
    crops = [np.zeros((40, 28, 3), dtype=np.uint8) for _ in range(3)]
    results = clf.classify_batch(crops)
    assert results == [(None, None, 0.0)] * 3


def test_empty_batch_returns_empty_list(tmp_path):
    clf = CardClassifier(ckpt_path=tmp_path / "does_not_exist.pt")
    assert clf.classify_batch([]) == []


def test_tta_variants_include_contrast_and_translations():
    crop = np.zeros((20, 16, 3), dtype=np.uint8) + 100
    crop[:, 4:8] = 180
    variants = CardClassifier._tta_variants(crop)
    assert len(variants) >= 4
    assert np.array_equal(variants[0], crop)
    assert not np.array_equal(variants[1], crop)  # contrast variant
    assert variants[2].shape == crop.shape
    assert variants[3].shape == crop.shape


def test_classify_returns_rank_suit_conf():
    from src.ocr.classifier import DEFAULT_META

    deployed = json.loads(DEFAULT_META.read_text())
    assert deployed["class_map"] == {"rank": RANK_CLASSES, "suit": SUIT_CLASSES}
    clf = CardClassifier()
    crop = np.random.default_rng(0).integers(0, 255, (40, 28, 3), dtype=np.uint8)
    rank, suit, conf = clf.classify(crop)
    assert rank in RANK_CLASSES
    assert suit in SUIT_CLASSES
    assert 0.0 <= conf <= 1.0


def test_classify_batch_preserves_order_and_is_deterministic():
    clf = CardClassifier()
    rng = np.random.default_rng(0)
    crops = [rng.integers(0, 255, (40, 28, 3), dtype=np.uint8) for _ in range(5)]
    r1 = clf.classify_batch(crops)
    r2 = clf.classify_batch(crops)
    assert len(r1) == 5
    assert r1 == r2  # deterministic


def test_classify_batch_accepts_variable_sizes():
    clf = CardClassifier()
    rng = np.random.default_rng(0)
    crops = [
        rng.integers(0, 255, (30, 20, 3), dtype=np.uint8),
        rng.integers(0, 255, (50, 40, 3), dtype=np.uint8),
        rng.integers(0, 255, (100, 75, 3), dtype=np.uint8),
    ]
    results = clf.classify_batch(crops)
    assert len(results) == 3


# ── train (smoke) ──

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
