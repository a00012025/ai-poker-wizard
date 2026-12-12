"""Preflop all-in rows must not collapse away later seats."""
from __future__ import annotations

import pytest
from pathlib import Path

import cv2

from ocr.region_detector import detect_regions  # noqa: E402
from ocr.panel_parser import parse_panel  # noqa: E402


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


@pytest.mark.integration
@pytest.mark.parametrize("hand_id,position,actions", [
    ("TM5866698800", "HJ", "F-F-F-R2.2-C-F-F-AI12.83-AI37.82-C"),
    ("TM5901336584", "SB", "F-AI13.58-AI47.22-F"),
    ("TM5920473286", "BTN", "F-C-F-AI22.7-F-C-C"),
    ("TM5863569047", "SB", "R2-F-C-C-F-F-R11-F-C-F-C"),
])
def test_preflop_sizes_and_turn_order(hand_id, position, actions):
    from ocr.n8_parser import parse_n8_screenshot

    result = parse_n8_screenshot(Path(f"data/hand_images/img/{hand_id}.png").read_bytes())
    hand = result["hand"]
    assert hand["hero_position"] == position
    assert hand["preflop_actions"] == actions
    if hand_id == "TM5863569047":
        assert hand["hero_hand"] == "KsKc"


def test_duplicate_allin_overlay_does_not_hide_real_hero_fold():
    """TM5846885345. The anonymous sticker repeats the big blind's shove."""
    from ocr.n8_actions import _filter_action_entries

    fold = {"type": "hero", "action": "Fold"}
    shove = {"type": "opponent", "action": "All-In", "size": 25.55}
    call = {"type": "opponent", "action": "Call"}
    overlay = {**shove, "type": "hero"}
    assert _filter_action_entries([fold, shove, call, overlay]) == [fold, shove, call]
