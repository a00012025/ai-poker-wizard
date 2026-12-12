"""Card classifier training transforms and detection against real screens."""

import json

import pytest

from tests.regression.harness import REPO_ROOT


def test_bright_retry_accepts_narrow_card_pairs():
    import numpy as np
    from src.ocr.hero_cards import _locate_hero_cards

    table = np.zeros((400, 300, 3), dtype=np.uint8)
    table[265:315, 120:178] = 150
    assert len(_locate_hero_cards(table)) == 2


@pytest.mark.ocr
@pytest.mark.integration
def test_bounty_covering_both_cards_cannot_supply_the_second_rank():
    import cv2
    from src.ocr.hero_cards import _find_hero_cards
    from src.ocr.region_detector import detect_regions

    image = cv2.imread(str(REPO_ROOT / "data/hand_images/img/TM5913201429.png"))
    regions = detect_regions(image)
    cards, *_ = _find_hero_cards(regions["table"], image, regions["divider_y"])
    assert cards == ["Jc", "7s"]  # $1.19 above the cards was read as a nine


@pytest.mark.integration
def test_training_crops_preserve_hero_and_five_board_labels():
    from src.ocr.classifier.extract_pokercraft_crops import extract_one

    hand = REPO_ROOT / "tests/snapshots/H2491"
    result = extract_one((hand / "input.jpeg").read_bytes(), json.loads((hand / "expected.json").read_text()))
    assert result["hero_labels"] == ["Ad", "Td"]
    assert result["board_labels"] == ["6c", "Qs", "8d", "6d", "2h"]
    for group, minimum in (("hero", 20), ("board", 10)):
        crops = result[f"{group}_crops"]
        assert len(crops) == len(result[f"{group}_labels"])
        for crop in crops:
            height, width, channels = crop.shape
            assert min(height, width) > minimum and channels == 3


@pytest.mark.ocr
@pytest.mark.integration
def test_pokercraft_labels_follow_visual_order_and_exclude_rabbit_cards():
    from src.ocr.classifier.extract_pokercraft_crops import extract_one

    hid = "TM5846884226"
    gt_path = REPO_ROOT / "data/pokercraft_corpus/ground_truth/ground_truth.jsonl"
    with gt_path.open() as fh:
        gt_row = next(row["ground_truth"] for row in map(json.loads, fh) if row["hand_id"] == hid)
    img_path = REPO_ROOT / f"data/hand_images/img/{hid}.png"
    result = extract_one(img_path.read_bytes(), gt_row)
    assert len(result["hero_crops"]) == 2
    assert result["hero_labels"] == ["5h", "4s"]
    assert len(result["board_crops"]) == 5  # the replay previews 7c and 4d after the flop fold
    assert result["board_labels"] == ["8d", "2s", "7h"]


def test_extract_hero_labels_match_n8_visual_order():
    from src.ocr.classifier.extract_pokercraft_crops import _visual_hero_order

    assert _visual_hero_order(["3c", "7c"]) == ["7c", "3c"]
    assert _visual_hero_order(["Ah", "5h"]) == ["Ah", "5h"]
    assert _visual_hero_order(["3d", "3s"]) == ["3s", "3d"]
    assert _visual_hero_order(["7c", "7h"]) == ["7h", "7c"]
    assert _visual_hero_order(["2h", "2d"]) == ["2d", "2h"]


def test_augment_win_sticker_overlays_yellow():
    import numpy as np
    from src.ocr.classifier.augment import apply_win_sticker

    base = np.full((192, 128, 3), 50, dtype=np.uint8)
    out = apply_win_sticker(base, rng=np.random.default_rng(0), p=1.0)
    yellow_mask = (out[..., 2] > 150) & (out[..., 1] > 150) & (out[..., 0] < 100)
    assert yellow_mask.sum() > 100, f"WIN sticker did not write yellow pixels: {yellow_mask.sum()}"


def test_augment_color_jitter_preserves_dimensions():
    import numpy as np
    from src.ocr.classifier.augment import color_jitter

    base = np.full((192, 128, 3), 128, dtype=np.uint8)
    out = color_jitter(base, rng=np.random.default_rng(0), strength=0.3)
    assert out.shape == base.shape
    assert out.dtype == np.uint8


def test_card_classifier_logits():
    import torch
    from src.ocr.classifier import model

    net = model.CardMobileNetV3Small().eval()
    rank, suit = net(torch.zeros(2, 3, 192, 128))
    assert rank.shape == (2, len(model.RANK_CLASSES))
    assert suit.shape == (2, len(model.SUIT_CLASSES))


@pytest.mark.ocr
@pytest.mark.integration
def test_button_detector_picks_known_fixture_sector():
    import cv2

    from src.ocr.button_detector import detect_button
    from src.ocr.region_detector import detect_regions

    img_path = REPO_ROOT / "data/hand_images/img/TM5864550087.png"
    image = cv2.imread(str(img_path))
    regions = detect_regions(image)
    result = detect_button(regions["table"], table_size=8)

    assert result is not None
    seat_idx, conf = result
    assert seat_idx == 6
    assert conf > 0.95
