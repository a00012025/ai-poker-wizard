"""Card classifier training transforms and detection against real screens."""

import json

import pytest

from regression_tests.harness import REPO_ROOT


@pytest.mark.ocr
@pytest.mark.integration
def test_extract_crops_smoke():
    from ocr.classifier.extract_pokercraft_crops import extract_one
    import numpy as np

    hid = "TM5846884226"
    gt_path = REPO_ROOT / "data/pokercraft_corpus/ground_truth/ground_truth.jsonl"
    with gt_path.open() as fh:
        gt_row = next(row["ground_truth"] for row in map(json.loads, fh) if row["hand_id"] == hid)
    img_path = REPO_ROOT / f"data/hand_images/img/{hid}.png"
    result = extract_one(img_path.read_bytes(), gt_row)
    assert len(result["hero_crops"]) == 2
    assert result["hero_labels"] == ["5h", "4s"]
    for crop in result["hero_crops"]:
        assert isinstance(crop, np.ndarray) and crop.shape[0] > 0


def test_extract_hero_labels_match_n8_visual_order():
    from ocr.classifier.extract_pokercraft_crops import _visual_hero_order

    assert _visual_hero_order(["3c", "7c"]) == ["7c", "3c"]
    assert _visual_hero_order(["Ah", "5h"]) == ["Ah", "5h"]
    assert _visual_hero_order(["3d", "3s"]) == ["3s", "3d"]
    assert _visual_hero_order(["7c", "7h"]) == ["7h", "7c"]
    assert _visual_hero_order(["2h", "2d"]) == ["2d", "2h"]


def test_augment_win_sticker_overlays_yellow():
    import numpy as np
    from ocr.classifier.augment import apply_win_sticker

    base = np.full((192, 128, 3), 50, dtype=np.uint8)
    out = apply_win_sticker(base, rng=np.random.default_rng(0), p=1.0)
    yellow_mask = (out[..., 2] > 150) & (out[..., 1] > 150) & (out[..., 0] < 100)
    assert yellow_mask.sum() > 100, f"WIN sticker did not write yellow pixels: {yellow_mask.sum()}"


def test_augment_color_jitter_preserves_dimensions():
    import numpy as np
    from ocr.classifier.augment import color_jitter

    base = np.full((192, 128, 3), 128, dtype=np.uint8)
    out = color_jitter(base, rng=np.random.default_rng(0), strength=0.3)
    assert out.shape == base.shape
    assert out.dtype == np.uint8


@pytest.mark.parametrize("network", ["CardCNNv2", "CardMobileNetV3Small"])
def test_card_classifier_logits(network):
    import torch
    from ocr.classifier import model

    net = model.CardCNNv2() if network == "CardCNNv2" else model.CardMobileNetV3Small(pretrained=False)
    net.eval()
    rank, suit = net(torch.zeros(2, 3, 192, 128))
    assert rank.shape == (2, len(model.RANK_CLASSES))
    assert suit.shape == (2, len(model.SUIT_CLASSES))


@pytest.mark.ocr
@pytest.mark.integration
def test_button_detector_picks_known_fixture_sector():
    import cv2

    from ocr.button_detector import detect_button
    from ocr.region_detector import detect_regions

    img_path = REPO_ROOT / "data/hand_images/img/TM5864550087.png"
    image = cv2.imread(str(img_path))
    regions = detect_regions(image)
    result = detect_button(regions["table"], table_size=8)

    assert result is not None
    seat_idx, conf = result
    assert seat_idx == 6
    assert conf > 0.95
