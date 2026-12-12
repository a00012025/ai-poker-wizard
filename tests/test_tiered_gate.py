"""Preserve medium-confidence OCR while collecting disagreement labels."""

import asyncio
import logging
from unittest.mock import AsyncMock

import pytest

from src import image_hand_reader, image_hand_rules


@pytest.mark.parametrize("confidence,checks", [(0.80, 1), (0.95, 0)])
def test_only_medium_confidence_triggers_background_check(monkeypatch, confidence, checks):
    hand = {"hero_position": "BB", "hero_hand": "AcKd", "preflop_actions": "F-F-F-F-F-R2-F-C"}
    result = {"hand": hand.copy(), "confidence": confidence, "card_confidence": 0.98}
    monkeypatch.setattr("src.ocr_runtime.parse_n8_adaptive", lambda _: result)
    monkeypatch.setenv("OCR_ENABLED", "1")
    monkeypatch.setenv("OCR_MEDIUM_TIER_MIN", "0.80")
    monkeypatch.setenv("OCR_FAST_TIER_MIN", "0.95")
    check = AsyncMock()
    read = AsyncMock()

    async def parse():
        parsed = await image_hand_reader.parse_screenshot(
            1, b"image", "", read_cards=read, read_full=read, cross_check=check,
            logger=logging.getLogger(__name__),
        )
        await asyncio.sleep(0)
        return parsed

    parsed = asyncio.run(parse())
    assert hand.items() <= parsed.items()
    assert parsed["__ocr_conf__"] == confidence
    assert check.await_count == checks
    read.assert_not_called()


def test_disagreement_returns_none_when_hero_and_boards_match():
    ocr = {
        "hero_hand": "AcKd",
        "streets": [{"board": "2h3s4d"}, {"card": "5c"}, {"card": "6h"}],
    }
    vision = {
        "hero_hand": "AcKd",
        "streets": [{"board": "2h3s4d"}, {"card": "5c"}, {"card": "6h"}],
    }
    assert image_hand_rules.cards_disagreement(ocr, vision) is None


def test_disagreement_flags_hero_diff():
    ocr = {"hero_hand": "AcKd", "streets": []}
    vision = {"hero_hand": "AcKh", "streets": []}
    d = image_hand_rules.cards_disagreement(ocr, vision)
    assert d == {"hero": {"ocr": "AcKd", "gemini": "AcKh"}}


def test_disagreement_flags_street_diff():
    ocr = {"hero_hand": "AcKd", "streets": [{"board": "2h3s4d"}, {"card": "5c"}]}
    vision = {"hero_hand": "AcKd", "streets": [{"board": "2h3s4d"}, {"card": "5h"}]}
    d = image_hand_rules.cards_disagreement(ocr, vision)
    assert d == {"streets": {"1": {"ocr": "5c", "gemini": "5h"}}}


def test_disagreement_flags_street_count_mismatch():
    """One side has more streets (turn+river vs just turn) — difference
    should be captured, not silently tolerated."""
    ocr = {"hero_hand": "AcKd", "streets": [{"board": "2h3s4d"}]}
    vision = {"hero_hand": "AcKd", "streets": [{"board": "2h3s4d"}, {"card": "5h"}]}
    d = image_hand_rules.cards_disagreement(ocr, vision)
    assert d == {"streets": {"1": {"ocr": "", "gemini": "5h"}}}


def test_disagreement_handles_empty_hands():
    assert image_hand_rules.cards_disagreement({}, {}) is None
