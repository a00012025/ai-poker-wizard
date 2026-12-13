"""Image parsing and vision fallback decisions."""

import json
import logging
import os

import pytest

from tests.regression.harness import REPO_ROOT

pytestmark = pytest.mark.ocr

# ── OCR Pipeline Tests ──


@pytest.mark.parametrize("width,expected", [(300, 600), (600, 600), (700, 700)])
def test_ocr_preprocess(width, expected):
    import numpy as np

    from src.ocr.ocr_utils import preprocess_for_ocr

    image = np.zeros((400, width, 3), dtype=np.uint8)
    gray = preprocess_for_ocr(image)
    assert gray.ndim == 2 and gray.shape[1] == expected


@pytest.mark.integration
def test_ocr_n8_table_and_panel():
    """A tracked replay exercises the divider and both regions on every checkout."""
    import cv2

    from src.ocr.panel_parser import parse_panel
    from src.ocr.region_detector import detect_regions
    from src.ocr.table_parser import parse_table

    image = cv2.imread(str(REPO_ROOT / "tests/snapshots/H2491/input.jpeg"))
    regions = detect_regions(image)
    assert 0.3 < regions["divider_y"] / image.shape[0] < 0.6
    columns = parse_panel(regions["panel"])["columns"]
    assert len(columns) == 5
    assert any(entry["type"] == "hero" for entry in columns[1]["entries"])
    table = parse_table(regions["table"])
    assert table["board_cards"][:3] == ["6c", "Qs", "8d"]
    assert table["table_color"] == "green"


def test_ocr_region_detection_returns_none_for_non_n8():
    import numpy as np

    from src.ocr.region_detector import detect_regions

    noise = np.random.default_rng(0).integers(0, 255, (800, 600, 3), dtype=np.uint8)
    assert detect_regions(noise) is None


@pytest.mark.parametrize("badges,expected", [
    (["MP"], "LJ"), (["MP1", "MP2"], "HJ"), (["EP", "UTG"], "UTG"), (["CO"], "CO"),
    (["UTGT", "UTGI", "UTGL", "UTGt", "UTG 1", "UTG1"], "UTG+1"),  # H2766
    (["UTGZ", "UTG 2"], "UTG+2"),
])
def test_ocr_position_badge(badges, expected):
    from src.ocr.panel_parser import _preprocess_ocr_position, normalize_position

    for badge in badges:
        assert normalize_position(_preprocess_ocr_position(badge)) == expected, badge


@pytest.mark.parametrize("labels,action", [
    (["All-In", "AII-In", "AIl-In", "All-in", "Al-In"], "All-In"),  # H2842
    (["AIl-In Steed", "All-In Cowboy", "AllInHero"], "_name_only"),  # H2774
    (["Ralse", "RaIse", "Ra1se", "Raise"], "Raise"),
])
def test_ocr_distinguishes_actions_from_names(labels, action):
    import numpy as np

    from src.ocr.panel_parser import _classify_group

    column = np.zeros((140, 240, 3), dtype=np.uint8)
    for label in labels:
        group = [{"text": label, "center_y": 70, "center_x": 80}]
        if action == "Raise":
            group.append({"text": "2.4 BB", "center_y": 88, "center_x": 80})
        entry = _classify_group(group, column)
        assert entry["action"] == action, label
        if action == "Raise":
            assert entry["size"] == 2.4


@pytest.mark.parametrize("hand_id,size", [
    ("TM5867249527", 5),  # missing amount recovered by the focused crop
    ("TM5901972230", 2),  # split amount row reattached to the hero
])
def test_preflop_raise_recovers_amount(hand_id, size):
    import cv2

    from src.ocr.panel_parser import parse_panel
    from src.ocr.region_detector import detect_regions

    image = REPO_ROOT / "data" / "hand_images" / "img" / f"{hand_id}.png"
    if not image.exists():
        pytest.skip(f"PokerCraft corpus missing {image.name}")
    regions = detect_regions(cv2.imread(str(image)))
    preflop = parse_panel(regions["panel"])["columns"][1]["entries"]
    raises = [(e.get("type"), e.get("size")) for e in preflop if e.get("action") == "Raise"]
    if hand_id == "TM5901972230":
        assert ("hero", size) in raises
    else:
        assert ("opponent", size) in raises


@pytest.mark.parametrize("stickers,expected", [
    pytest.param([
        ("SB", "Bet", 11), (None, "All-In", 22), ("BB", "Call", 11),
    ], [("opponent", "SB", "All-In", 11), ("hero", None, "Call", 11)], id="H2881"),
    pytest.param([
        ("BB", "All-In", 23.2), ("BB", "Call", 17.5), (None, "All-In", 23.2),
    ], [("opponent", "BB", "All-In", 23.2), ("hero", None, "Call", 17.5)], id="H2896"),
    pytest.param([
        (None, "All-In", 11), ("SB", "Call", 11),
    ], [("hero", None, "All-In", 11), ("opponent", "SB", "Call", 11)], id="hero-shoves"),
    pytest.param([
        ("BTN", "Bet", 8), ("", "All-In", None), (None, "Fold", None),
    ], [("opponent", "BTN", "All-In", 8), ("hero", None, "Fold", None)], id="hero-folds"),
])
def test_allin_badge_does_not_change_actor_or_amount(stickers, expected):
    from src.ocr.panel_allin import _resolve_allin_attribution

    raw = [
        {"type": "hero" if pos is None else "opponent", "position": pos or None,
         "action": action, "size": size}
        for pos, action, size in stickers
    ]
    for entry in raw:
        if entry["position"] and (entry is raw[0] or raw[0]["type"] == "hero"):
            entry["player_name"] = "Villain"
    result = _resolve_allin_attribution(raw)
    assert [(e["type"], e.get("position"), e["action"], e["size"]) for e in result] == expected


def test_resolve_allin_attribution_normal_line_untouched():
    """panel_parser: a normal bet/call line with no all-in must pass
    through the resolver completely unchanged (no over-collapsing)."""
    from src.ocr.panel_allin import _resolve_allin_attribution

    raw = [
        {"type": "opponent", "position": "SB", "action": "Check",
         "size": None, "player_name": "V"},
        {"type": "hero", "position": "BB", "action": "Bet", "size": 5.0},
        {"type": "opponent", "position": "SB", "action": "Call",
         "size": 5.0, "player_name": "V"},
    ]
    out = _resolve_allin_attribution([dict(row) for row in raw])
    assert out == raw


def test_ocr_collapse_preflop_raise_jam():
    """H2878: two overlays must not shift the real BB call to another seat."""
    from src.ocr.panel_allin import _collapse_preflop_raise_jam

    entries = [
        {"type": "opponent", "player_name": "Papito alva .", "action": "Fold", "position": "UTG", "size": None},
        {"type": "opponent", "player_name": "AKSyang8899", "action": "Fold", "position": "LJ", "size": None},
        {"type": "opponent", "player_name": "bronice", "action": "Raise", "position": "CO", "size": 3.5},
        {"type": "hero", "player_name": None, "action": "All-In", "position": None, "size": None},
        {"type": "opponent", "player_name": "Robl297", "action": "Fold", "position": "BTN", "size": None},
        {"type": "opponent", "player_name": "DCP1975", "action": "Raise", "position": "SB", "size": 11.1},
        {"type": "hero", "player_name": None, "action": "All-In", "position": None, "size": None},
        {"type": "hero", "player_name": None, "action": "Call", "position": "BB", "size": 10.1},
    ]
    out = _collapse_preflop_raise_jam(entries)
    assert len(out) == 6
    assert [(e["position"], e["size"], e["player_name"]) for e in out
            if e["action"] == "All-In"] == [("CO", 3.5, "bronice"), ("SB", 11.1, "DCP1975")]
    assert (out[-1]["type"], out[-1]["action"], out[-1]["position"]) == ("hero", "Call", "BB")


@pytest.mark.parametrize("prior,position", [("Raise", "BTN"), ("Fold", None)])
def test_standalone_or_positioned_jam_is_a_real_action(prior, position):
    from src.ocr.panel_allin import _collapse_preflop_raise_jam

    rows = [
        {"type": "opponent", "player_name": "opener", "action": prior, "position": "CO",
         "size": 2.0 if prior == "Raise" else None},
        {"type": "opponent" if position else "hero", "action": "All-In", "position": position, "size": None},
    ]
    assert [row["action"] for row in _collapse_preflop_raise_jam(rows)] == [prior, "All-In"]


@pytest.mark.integration
@pytest.mark.parametrize("image,cards", [
    ("ocr/H3429.jpeg", "2h2c"),
    ("h2894_th9h_win_mask.png", "Th9h"),
])
def test_win_sticker_preserves_corner_rank_and_suit(image, cards):
    from src.ocr.n8_parser import parse_n8_screenshot

    result = parse_n8_screenshot((REPO_ROOT / "tests/fixtures" / image).read_bytes())
    assert result["hand"]["hero_hand"] == cards
    assert result["confidence"] > 0
    if cards == "Th9h":
        assert result["confidence"] >= 0.95
    assert result["hand"]["hero_position"] and result["hand"]["preflop_actions"]
    assert result["card_confidence"] == result["confidence_parts"]["card_confidence"]


def test_ocr_bails_when_raise_size_missing():
    """H2823: defaulting an unreadable raise to 2bb corrupts the postflop pot."""
    from src.ocr.n8_parser import _assemble_hand

    entries = [
        {"type": "opponent", "position": "UTG", "action": "Fold"},
        {"type": "hero", "position": "HJ", "action": "Raise", "size": 2.2},
        {"type": "opponent", "position": "CO", "action": "Raise", "size": None},
    ]
    hand, parts, _ = _assemble_hand({"hero_cards": ["Ac", "4c"]}, [{"name": "Pre-Flop", "entries": entries}])
    assert hand is None and parts["ocr_confidence"] == 0


@pytest.mark.parametrize("height,widths,healthy", [
    (120, (58, 58), True),
    (41, (34, 33), False),  # WIN sticker sliver
    (85, (140, 80), False),  # merged badge
    (0, (), False),
])
def test_hero_pair_geometry(height, widths, healthy):
    import numpy as np

    from src.ocr.hero_cards import _hero_pair_healthy

    crops = [np.zeros((height, width, 3), np.uint8) for width in widths]
    assert _hero_pair_healthy(crops) == healthy


@pytest.mark.parametrize("divider", [None, 330])
def test_locate_hero_white_recovers_obscured_pair(divider):
    import numpy as np

    from src.ocr import hero_cards

    table = np.full((400 if divider is None else 500, 300, 3), 45, np.uint8)
    if divider is None:  # H3436/H3454: orange WIN sticker
        table[248:356, 100:148] = table[248:356, 152:200] = 255
        table[330:356, 100:200] = (0, 140, 255)
    else:  # TM5863068198/TM5866746802: clipped pair below a wider decoy
        table[200:266, 75:205] = 255
        table[300:368, 105:150] = table[300:368, 155:195] = 255
    crops = hero_cards._locate_hero_white(table, divider_y=divider)
    assert len(crops) == 2 and hero_cards._hero_pair_healthy(crops)
    assert sum(c.shape[1] for c in crops) < 115


def test_ocr_card_confidence_not_boosted_by_board():
    """H2822: a legible board cannot lift a weak hero read above the fallback gate."""
    from src.ocr.n8_parser import _assemble_hand

    table = {"board_cards": "6d Td 5c 3c 5h".split(), "hero_cards": ["9s", "8d"], "hero_card_conf": 0.611}
    _, parts, _ = _assemble_hand(table, [])
    assert parts["card_confidence"] == 0.611


@pytest.mark.parametrize("confidence,expected", [(0.97, ["h", "h"]), (0.55, None)])
def test_reliable_suit_hints_survive_rejected_ranks(confidence, expected):
    """H2768: duplicate ranks clear hero cards but can still supply suit hints."""
    from src.ocr.n8_parser import _build_hints

    details = [{"rank": "9", "suit": "h", "suit_conf": c} for c in (confidence, 0.97)]
    hints = _build_hints({"hero_cards": [], "hero_card_details": details}, [], None) or {}
    if expected:
        assert hints["hero_card_suits"] == expected
    else:
        assert "hero_card_suits" not in hints


@pytest.mark.parametrize("reads,expected", [
    ([("gorj", 1), ("24", 0.87), ("B", 1), ("cbd191320", 1), ("11.5 BB", 1)], 11.5),
    ([("gorj", 1), ("24", 0.60), ("12.5", 0.95)], 12.5),
])
def test_hero_stack_prefers_bb_then_confidence(monkeypatch, reads, expected):
    import numpy as np

    from src.ocr.table_parser import _find_hero_stack

    results = [{"text": text, "conf": conf} for text, conf in reads]
    monkeypatch.setattr("src.ocr.ocr_utils.ocr_full_image", lambda img: results)
    assert _find_hero_stack(np.ones((100, 200, 3), dtype=np.uint8)) == expected


def test_find_hero_stack_near_table_divider_h3974(monkeypatch):
    """H3974: the 9.7 BB label sits in the last 2% of the table region."""
    import numpy as np

    from src.ocr.table_parser import _find_hero_stack

    table = np.zeros((704, 988, 3), dtype=np.uint8)
    table[690, 493] = (17, 33, 71)

    def read_stack(crop):
        return ([{"text": "9.7 BB", "conf": 0.86}]
                if (crop == (17, 33, 71)).all(axis=2).any() else [])

    monkeypatch.setattr("src.ocr.ocr_utils.ocr_full_image", read_stack)
    assert _find_hero_stack(table) == 9.7


@pytest.mark.parametrize("changes,depth", [
    ({}, 12.1),
    ({"preflop_actions": "F-F-F-R2-C"}, None),
    ({"effective_bb": 20}, 20),
])
def test_h3974_restore_only_missing_matching_depth(changes, depth):
    from src.ocr.image_rules import restore_matching_ocr_depth

    hand = {"preflop_actions": "F-F-F-C-X", "hero_position": "SB", "players_at_table": 5}
    parsed = restore_matching_ocr_depth(hand | changes, dict(hand, effective_bb=12.1, hero_starting_stack=12.1))
    assert parsed.get("effective_bb") == depth
    if not changes:
        assert parsed["hero_starting_stack"] == depth


def test_h3839_cards_only_crop_keeps_full_suit_area(monkeypatch):
    """H3839: reject a rank-only localizer sliver and use the wide hero crop."""
    import cv2
    import numpy as np

    from src.ocr import hero_cards, region_detector
    from src.ocr import image_rules as image_hand_rules

    image = np.full((200, 300, 3), 40, np.uint8)
    image[110:190, 100:145] = 255
    image[110:190, 150:195] = 255
    ok, encoded = cv2.imencode(".png", image)
    assert ok

    slivers = [np.full((20, 14, 3), 255, np.uint8) for _ in range(2)]
    monkeypatch.setattr(region_detector, "detect_regions", lambda image: {"table": image})
    monkeypatch.setattr(hero_cards, "_locate_hero_cards", lambda table: slivers)
    crop_bytes, mime = image_hand_rules.hero_cards_image_for_micro_read(
        encoded.tobytes(), fallback_mime_type="image/png"
    )

    crop = cv2.imdecode(np.frombuffer(crop_bytes, np.uint8), cv2.IMREAD_COLOR)
    assert mime == "image/png"
    assert crop is not None
    assert crop.shape[0] >= 70, f"rank-only crop leaked through: {crop.shape}"
    assert crop.shape[1] >= 120, f"wide hero context missing: {crop.shape}"


@pytest.mark.parametrize("confidence,cards,safe", [
    (0.68, "Ks2s", False),  # H3839: duplicates turn
    (0.68, "Kc2c", True),
    (0.30, "Kc2c", False),  # Same valid correction, weak classifier evidence.
    (0.39, "Kc2c", True),
    (0.68, "AdAd", False),
])
def test_card_correction_requires_confidence_and_distinct_cards(monkeypatch, confidence, cards, safe):
    from src.ocr.image_rules import cards_only_merge_safe

    monkeypatch.setenv("OCR_CARDS_ONLY_CHANGED_CARD_MIN", "0.38")
    hand = {
        "hero_hand": "Ks2c", "hero_position": "BB", "preflop_actions": "F-F-F-F-C-X",
        "streets": [{"board": "9dQc4h", "actions": []}, {"card": "2s", "actions": []}],
    }
    assert cards_only_merge_safe({"hand": hand, "card_confidence": confidence}, cards) is safe


@pytest.mark.integration
@pytest.mark.parametrize(
    "confidence, card, pot, tracking, ocr, overrides, expected_cards",
    [
        pytest.param(0.88, 0.40, 1.0, 1.0, 0.95, {
            "effective_bb": 63, "player_stacks": [71.5, 90.9, 77.1, 76.5, 62.9, 84.4],
            "streets": [],
        }, "Th2s", id="weak-cards"),
        pytest.param(0.40, 0.30, 0.30, 0.40, 0.50, {}, None, id="weak-structure"),
        pytest.param(0.79, 0.99, 0.50, 0.50, 1.0, {
            "players_at_table": 7, "hero_hand": "8h7c",
            "preflop_actions": "F-F-F-F-R500-F-AI485-F",
        }, "8h7c", id="confidence-abstain"),
    ],
)
def test_field_level_fallback(
    monkeypatch, confidence, card, pot, tracking, ocr, overrides, expected_cards,
):
    """Reread only the cards if OCR can still supply a reliable action line."""
    hand = {
        "gametype": "MTTGeneral", "players_at_table": 6, "hero_position": "SB",
        "hero_hand": "Th4s", "preflop_actions": "F-F-F-F-C-X",
    }
    hand.update(overrides)
    result = {
        "hand": hand.copy(), "hints": None, "confidence": confidence, "card_confidence": card,
        "confidence_parts": {
            "pot_consistency": pot, "player_tracking": tracking,
            "ocr_confidence": ocr, "card_confidence": card,
        },
    }
    parsed = _parse_image(monkeypatch, result, hand, expected_cards)
    if expected_cards:
        assert parsed.items() >= (hand | {"hero_hand": expected_cards}).items()


def _parse_image(monkeypatch, result, hand, expected_cards, *, tried_cards=False):
    import asyncio
    from unittest.mock import AsyncMock

    from src.ocr.image_reader import parse_screenshot

    monkeypatch.setenv("OCR_ENABLED", "true")
    monkeypatch.delenv("OCR_STRUCTURAL_MIN", raising=False)
    monkeypatch.delenv("OCR_ABSTAIN_STRUCTURAL_MIN", raising=False)
    monkeypatch.setattr("src.ocr.runtime.parse_n8_adaptive", lambda image: result)

    responses = [{"hero_hand": expected_cards}] if tried_cards or expected_cards else []
    if not expected_cards:
        responses.append({"hand": hand})
    read = AsyncMock(side_effect=responses)
    parsed = asyncio.run(parse_screenshot(
        1, b"image", "", mime_type="image/png", read_json=read, db=None, logger=logging.getLogger(__name__),
    ))
    assert read.await_count == len(responses)
    return parsed


@pytest.mark.parametrize("players", [8, 6, 2])
def test_ocr_table_size_from_entry_count(players):
    from src.ocr.n8_preflop import assign_seats

    entries = [{"type": "opponent", "action": "Fold"} for _ in range(players - 1)]
    entries.append({"type": "hero", "action": "Check"})
    order, count, hero, index = assign_seats(entries, None, {})
    assert (len(order), count, hero, index) == (players, players, "BB", players - 1)


@pytest.mark.integration
def test_h3974_full_reread_recovers_omitted_stack(monkeypatch):
    hand = {"hero_hand": "Ah9h", "hero_position": "SB", "players_at_table": 5, "preflop_actions": "F-F-F-C-X"}
    result = {
        "hand": dict(hand, effective_bb=12.1, hero_starting_stack=12.1),
        "confidence": 0.69, "card_confidence": 0.47,
        "confidence_parts": {"pot_consistency": 0.5, "player_tracking": 1.0, "ocr_confidence": 1.0},
        "diagnostics": {"street_entries_pre_collapse_count": {"river": 7}, "street_entries_count": {"river": 2}},
    }
    parsed = _parse_image(monkeypatch, result, hand, None, tried_cards=True)
    assert parsed["effective_bb"] == parsed["hero_starting_stack"] == 12.1


_SNAPSHOTS_DIR = REPO_ROOT / "tests" / "snapshots"
_MANIFEST = json.loads((_SNAPSHOTS_DIR / "manifest.json").read_text())


@pytest.mark.integration
@pytest.mark.parametrize("hand_id", [
    row["hand_id"] for row in _MANIFEST if row["source_type"] == "image" and row["has_image"]
])
def test_snapshot_l1_ocr(hand_id):
    from scripts.snapshot_test import _compare_parse_fields
    from src.ocr.n8_parser import parse_n8_screenshot

    directory = _SNAPSHOTS_DIR / hand_id
    expected = json.loads((directory / "expected.json").read_text())
    result = parse_n8_screenshot((directory / "input.jpeg").read_bytes())
    # Low-confidence parses go to vision instead of reaching the player.
    if float(result.get("confidence", 0)) < float(os.getenv("OCR_MEDIUM_TIER_MIN", "0.80")):
        return
    assert result.get("hand")
    assert not _compare_parse_fields(result["hand"], expected)


def test_cards_only_cannot_repair_too_few_actions():
    from src.ocr.image_rules import cards_only_merge_safe

    result = {
        "hand": {"hero_hand": "AsQd", "hero_position": "CO", "preflop_actions": "F-F"},
        "card_confidence": 1.0,
        "diagnostics": {
            "preflop_physics_issues": ["too_few_initial_actions"],
            "preflop_forced_collapse_repairs": ["stale"],
        },
    }
    assert not cards_only_merge_safe(result, "AsQh")
