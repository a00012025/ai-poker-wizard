"""Preflop all-in rows must not collapse away later seats."""

import pytest

import cv2

from src.ocr.region_detector import detect_regions
from src.ocr.panel_parser import parse_panel


@pytest.mark.integration
def test_preflop_allin_keeps_later_fold_rows():
    img = cv2.imread("data/hand_images/img/TM5863941940.png")
    panel = parse_panel(detect_regions(img)["panel"])
    preflop = next(col for col in panel["columns"] if col["name"] == "Pre-Flop")
    actions = [entry["action"] for entry in preflop["entries"]]

    assert "All-In" in actions
    assert len(preflop["entries"]) >= 8
    # Regression: the postflop all-in attribution collapse used to keep
    # only the first fold, the shove, and a synthetic responder.
    assert actions.count("Fold") >= 6


def test_duplicate_allin_overlay_does_not_hide_real_hero_fold():
    """TM5846885345. The anonymous sticker repeats the big blind's shove."""
    from src.ocr.panel_entries import _filter_action_entries

    fold = {"type": "hero", "action": "Fold"}
    shove = {"type": "opponent", "action": "All-In", "size": 25.55}
    call = {"type": "opponent", "action": "Call"}
    overlay = {**shove, "type": "hero"}
    assert _filter_action_entries([fold, shove, call, overlay]) == [fold, shove, call]
