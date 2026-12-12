"""Regression tests extracted from the legacy monolithic suite."""

import json
import logging
import os

from tests.regression.harness import REPO_ROOT

import pytest

pytestmark = pytest.mark.ocr

# ── OCR Pipeline Tests ──


@pytest.mark.parametrize("width,expected", [(300, 600), (600, 600), (700, 700)])
def test_ocr_preprocess(width, expected):
    import numpy as np
    from src.ocr.ocr_utils import preprocess_for_ocr

    image = np.zeros((400, width, 3), dtype=np.uint8)
    gray = preprocess_for_ocr(image)
    assert gray.ndim == 2 and gray.shape[1] == expected


def test_ocr_n8_table_and_panel():
    """A tracked replay exercises the divider and both regions on every checkout."""
    import cv2
    from src.ocr.region_detector import detect_regions
    from src.ocr.panel_parser import parse_panel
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
    from src.ocr.region_detector import detect_regions
    from src.ocr.panel_parser import parse_panel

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
    from src.ocr.panel_parser import _resolve_allin_attribution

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
    from src.ocr.panel_parser import _resolve_allin_attribution

    raw = [
        {"type": "opponent", "position": "SB", "action": "Check",
         "size": None, "player_name": "V"},
        {"type": "hero", "position": "BB", "action": "Bet", "size": 5.0},
        {"type": "opponent", "position": "SB", "action": "Call",
         "size": 5.0, "player_name": "V"},
    ]
    out = _resolve_allin_attribution(raw)
    assert out == raw, "no all-in → resolver is a no-op"


def test_ocr_collapse_preflop_raise_jam():
    """H2878: two overlays must not shift the real BB call to another seat."""
    from src.ocr.panel_parser import _collapse_preflop_raise_jam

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

    # A positioned jam and a standalone jam are genuine actions.
    villain_jam = [
        {"type": "opponent", "player_name": "opener", "action": "Raise", "position": "CO", "size": 2.0},
        {"type": "opponent", "player_name": None, "action": "All-In", "position": "BTN", "size": None},
    ]
    out2 = _collapse_preflop_raise_jam(villain_jam)
    assert len(out2) == 2, "positioned jam is not an overlay — kept"
    assert out2[0]["action"] == "Raise", "opener raise left intact"

    # Negative: a standalone jam with no preceding raise (first aggressor)
    # must not be folded into a fold entry.
    standalone = [
        {"type": "opponent", "player_name": "u", "action": "Fold", "position": "UTG", "size": None},
        {"type": "hero", "player_name": None, "action": "All-In", "position": None, "size": None},
    ]
    out3 = _collapse_preflop_raise_jam(standalone)
    assert len(out3) == 2, "no preceding raise — jam kept"
    assert out3[1]["action"] == "All-In", "standalone jam preserved"


@pytest.mark.integration
def test_ocr_h3429_win_sticker_corner_rank_reads_pocket_twos():
    from src.ocr.n8_parser import parse_n8_screenshot

    result = parse_n8_screenshot((REPO_ROOT / "tests/fixtures/ocr/H3429.jpeg").read_bytes())
    assert result["confidence"] > 0
    assert result["hand"]["hero_hand"] == "2h2c"
    assert result["hand"]["hero_position"] and result["hand"]["preflop_actions"]
    assert result["card_confidence"] == result["confidence_parts"]["card_confidence"]


def test_ocr_bails_when_raise_size_missing():
    """OCR: _assemble_hand returns hand=None when any preflop raise/bet
    entry has size=None.

    Regression for H2823: panel cell "Raise 7 BB" had its size lost in
    OCR. _action_to_code silently substituted the "R2" min-raise default,
    which corrupted _compute_preflop_pot (5.5bb instead of 15.5bb), and
    _find_action_by_pot_pct mapped the next 8bb flop bet to RAI (145%
    of the fake pot). flop_actions ended up "X-RAI-C" — the solver tree
    treated that as terminal so turn/river dropped out and the API
    rejected the spot-solution call. Returning None forces full OpenAI
    fallback which can re-read the panel.
    """
    from src.ocr.n8_parser import _assemble_hand
    table_result = {
        "board_cards": ["9s", "Ad", "7s"],
        "hero_cards": ["Ac", "4c"],
        "hero_card_conf": 0.95,
        "hero_card_details": [],
        "table_color": "green",
        "action_entries": [
            {"type": "opponent", "position": "UTG", "action": "Fold", "size": None},
            {"type": "opponent", "position": "UTG+1", "action": "Fold", "size": None},
            {"type": "hero", "position": "HJ", "action": "Raise", "size": 2.2},
            {"type": "opponent", "position": "CO", "action": "Raise", "size": None},  # missing
            {"type": "opponent", "position": "BTN", "action": "Fold", "size": None},
        ],
    }
    columns = [
        {"name": "Pre-Flop", "pot": 2.6, "entries": table_result["action_entries"]},
        {"name": "Flop", "pot": 16.6, "entries": []},
    ]
    hand, conf_parts, _diagnostics = _assemble_hand(table_result, columns)
    assert hand is None, f"_assemble_hand should return None when a raise has no size; got {hand}"
    assert conf_parts["ocr_confidence"] == 0.0, "ocr_confidence should be zeroed when a raise size is missing"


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


def test_locate_hero_white_recovers_win_sticker_pair():
    """OCR: _locate_hero_white isolates the white card bodies past a saturated
    WIN sticker that fragments the bright-blob localizer.

    Synthetic table: two white cards low-center with an orange sticker over
    their lower half (the live failure mode, e.g. H3436/H3454). The card body
    is high-value/low-saturation; the sticker is saturated, so whiteness
    masking + an aggressive close rebuilds the full pair rectangle.
    """
    import numpy as np
    from src.ocr import hero_cards
    table = np.full((400, 300, 3), 45, np.uint8)  # dark felt
    # pair low-center, inside the [0.55:1.0, 0.24:0.72] whiteness window
    table[248:356, 100:148] = (255, 255, 255)      # left card (white)
    table[248:356, 152:200] = (255, 255, 255)      # right card (white)
    table[330:356, 100:200] = (0, 140, 255)        # orange WIN sticker (BGR)
    crops = hero_cards._locate_hero_white(table)
    assert len(crops) == 2, "must locate a two-card pair past the sticker"
    assert hero_cards._hero_pair_healthy(crops), "recovered pair must have healthy geometry"


def test_locate_hero_white_divider_mode_picks_bottom_clipped_pair():
    """OCR: in divider mode _locate_hero_white searches a band straddling the
    divider and picks the BOTTOM-most pair — recovering hero cards clipped by
    the table/panel split while rejecting the board cards that sit higher.

    Dominant residual cause (TM5863068198/TM5866746802): hero pair clipped by
    the divider (lower half in the panel) renders ~69px tall; the table-only
    search saw only the board. Regression for the floor (these real pairs are
    ~69px, just under the old 70px floor) and for bottom-most selection.
    """
    import numpy as np
    from src.ocr import hero_cards
    H, W, divider_y = 500, 300, 330
    img = np.full((H, W, 3), 45, np.uint8)
    # decoy "board" pair-shaped blob higher up (wider), inside the band:
    img[200:266, 75:205] = (255, 255, 255)              # w130 h66, bottom=266
    # hero pair lower, small (~68px) and straddling the divider:
    img[300:368, 105:150] = (255, 255, 255)             # left card
    img[300:368, 155:195] = (255, 255, 255)             # right card  -> w90 h68
    crops = hero_cards._locate_hero_white(img, divider_y=divider_y)
    assert len(crops) == 2, "divider mode must locate the clipped pair"
    assert hero_cards._hero_pair_healthy(crops), "~68px clipped pair must pass (floor 60, not 70)"
    total_w = crops[0].shape[1] + crops[1].shape[1]
    assert ((total_w < 115)), (f"must pick the bottom hero pair (~96px) not the wider board "
                f"decoy (~136px); got width {total_w}")


def test_ocr_card_confidence_not_boosted_by_board():
    """OCR: card_confidence in _assemble_hand reflects raw hero CardCNN
    confidence — no synthetic boost from board legibility.

    Regression for H2822: hero 8s8d misclassified as 9s8d at 0.611. A
    legacy +0.1 board-cards boost lifted card_confidence to 0.711, just
    above the 0.70 MIN_CARD_CONF gate in poker_session, so the
    cards-only OpenAI fallback never fired and the wrong hand shipped.
    Board CardCNN predictions are independent of hero predictions, so
    boosting hero confidence based on board legibility is invalid.
    """
    from src.ocr.n8_parser import _assemble_hand
    table_result = {
        "board_cards": ["6d", "Td", "5c", "3c", "5h"],  # full 5-card board
        "hero_cards": ["9s", "8d"],
        "hero_card_conf": 0.611,                          # weak hero CNN
        "hero_card_details": [],
        "table_color": "green",
    }
    _hand, conf_parts, _diagnostics = _assemble_hand(table_result, columns=[])
    assert ((conf_parts["card_confidence"]) == (0.611)), ("card_confidence should equal raw hero_card_conf, not get a "
              "+0.1 boost from board-cards being legible")


def test_ocr_hero_card_suits_hint_emitted():
    """OCR: high-conf suit predictions are surfaced as hero_card_suits hint
    even when ranks are uncertain or hero_cards got cleared.

    Regression for H2768: CardCNN predicted (9h, 9h) — same rank twice due
    to 8↔9 confusion — but suit-head conf was 0.97 for both. The duplicate
    triggered hero_cards clearing, which dropped the only suit signal
    OpenAI had. After the fix, _build_hints emits hero_card_suits=['h', 'h']
    so OpenAI's prompt can fix the rank without re-guessing the suit.
    """
    from src.ocr.n8_parser import _build_hints
    table_result = {
        "board_cards": ["6d", "Qh", "5d", "Jd", "Qd"],
        "hero_cards": [],   # cleared by hero/board duplicate resolution
        "hero_card_details": [
            {"rank": "9", "rank_conf": 0.62, "suit": "h", "suit_conf": 0.97,
             "conf": 0.62},
            {"rank": "9", "rank_conf": 0.51, "suit": "h", "suit_conf": 0.97,
             "conf": 0.51},
        ],
    }
    hints = _build_hints(table_result, [], None)
    assert hints.get("hero_card_suits") == ["h", "h"]

    # Sanity: when suit confidence is below threshold, no hint is emitted.
    table_result["hero_card_details"][0]["suit_conf"] = 0.55
    hints2 = _build_hints(table_result, [], None)
    assert "hero_card_suits" not in (hints2 or {}), "low-conf suits should NOT emit hero_card_suits hint"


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


@pytest.mark.integration
@pytest.mark.parametrize("vision_changes,depth", [
    ({}, 12.1),
    ({"preflop_actions": "F-F-F-R2-C"}, None),
    ({"effective_bb": 20}, 20),
])
def test_h3974_image_parse_restores_only_missing_matching_depth(monkeypatch, vision_changes, depth):
    """A reread may omit depth, but a different betting line must not inherit it."""
    hand = {
        "gametype": "MTTGeneral", "hero_hand": "Ah9h", "hero_position": "SB",
        "players_at_table": 5, "preflop_actions": "F-F-F-C-X",
        "streets": [{"board": "6hJsQh", "actions": [
            {"position": "SB", "action": "X"},
            {"position": "BB", "action": "X"},
        ]}],
    }
    result = {
        "hand": dict(hand, effective_bb=12.1, hero_starting_stack=12.1),
        "confidence": 0.69, "card_confidence": 0.47,
        "confidence_parts": {"pot_consistency": 0.5, "player_tracking": 1.0,
                             "ocr_confidence": 1.0},
        "diagnostics": {"street_entries_pre_collapse_count": {"river": 7},
                        "street_entries_count": {"river": 2}},
    }
    parsed = _parse_image(monkeypatch, result, hand | vision_changes, None, tried_cards=True)
    assert parsed.get("effective_bb") == depth
    if not vision_changes:
        assert parsed["hero_starting_stack"] == depth


def test_h3839_cards_only_crop_keeps_full_suit_area(monkeypatch):
    """H3839: reject a rank-only localizer sliver and use the wide hero crop."""
    import cv2
    import numpy as np
    from src.ocr import image_rules as image_hand_rules
    from src.ocr import region_detector
    from src.ocr import hero_cards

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
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from src.poker_session import PokerSession

    monkeypatch.setenv("OCR_ENABLED", "true")
    monkeypatch.delenv("OCR_STRUCTURAL_MIN", raising=False)
    monkeypatch.delenv("OCR_ABSTAIN_STRUCTURAL_MIN", raising=False)
    monkeypatch.setattr("src.ocr.runtime.parse_n8_adaptive", lambda image: result)

    session = PokerSession.__new__(PokerSession)
    session._logger = logging.getLogger(__name__)
    session.image_parse_model = "fake-model"
    session.image_parse_reasoning = "low"
    session.db = None
    responses = [{"hero_hand": expected_cards}] if tried_cards or expected_cards else []
    if not expected_cards:
        responses.append({"hand": hand})
    read = AsyncMock(side_effect=[SimpleNamespace(output_text=json.dumps(r)) for r in responses])
    session.client = SimpleNamespace(generate_image=read)

    parsed = asyncio.run(session._parse_hand_from_image(1, b"image"))
    assert read.await_count == len(responses)
    return parsed


def test_cards_only_merge_selector_accepts_vlm_hidden_three_single_allin_raise():
    """poker_session: VLM-corrected hidden-three all-in/raise tails can keep
    OCR structure when OpenAI confirms hero cards unchanged.

    TM5873873878/TM5875585050-like shapes were exact OCR abstains: the VLM
    corrected seat structure, cards are high confidence, and the action tail
    has one all-in plus one raise ending in a call.
    """
    from src.ocr import image_rules as image_hand_rules

    ocr_result = {
        "hand": {
            "hero_hand": "AhAc",
            "hero_position": "BB",
            "preflop_actions": "F-F-F-F-F-C-R3-AI52-C",
        },
        "card_confidence": 0.999,
        "confidence_parts": {
            "pot_consistency": 1.0,
            "player_tracking": 0.5,
            "ocr_confidence": 0.0,
        },
        "diagnostics": {
            "vlm_recheck_outcome": "corrected",
            "preflop_entries_count": 9,
            "preflop_entries_pre_collapse_count": 16,
            "street_entries_count": {"flop": 0, "turn": 0, "river": 0},
            "street_entries_pre_collapse_count": {
                "flop": 0,
                "turn": 0,
                "river": 3,
            },
        },
    }

    assert image_hand_rules.cards_only_merge_safe(ocr_result, "AhAc") == True


@pytest.mark.parametrize("players", [8, 6, 2])
def test_ocr_table_size_from_entry_count(players):
    from src.ocr.panel_entries import _estimate_table_size

    entries = [{"type": "opponent"}] * (players - 1) + [{"type": "hero"}]
    assert _estimate_table_size(entries)[0] == players


def test_ocr_filter_false_hero_entries():
    """OCR: false hero entries (avatar markers) are filtered out."""
    from src.ocr.panel_entries import _filter_action_entries
    entries = [
        {"type": "opponent", "action": "Fold"},
        {"type": "hero", "action": ", 3"},       # false — no action word
        {"type": "hero", "action": "Raise"},      # real action
        {"type": "opponent", "action": "Fold"},
    ]
    filtered = _filter_action_entries(entries)
    assert len(filtered) == 3, f"expected 3, got {len(filtered)}"
    assert filtered[1]["action"] == "Raise"


# ── Padding + Multiway Tests ──


def test_multiway_simplifies_after_flop_fold():
    """Multiway: 3-way pot where one folds on turn simplifies to HU."""
    from src.hands.multiway import _simplify_multiway
    from src.gtow.api import nearest_depth
    hand = {
        "preflop_actions": "F-F-R2.2-F-C-F-F-C",
        "effective_bb": 33,
        "streets": [
            {"board": "6c2dTs", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "X"},
                {"position": "CO", "action": "X"},
            ]},
            {"card": "Ad", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "R4", "size": 4.0},
                {"position": "CO", "action": "F"},
                {"position": "BB", "action": "C", "size": 4.0},
            ]},
        ],
    }
    depth = nearest_depth(33)
    simplified, adj_depth, note, positions = _simplify_multiway(
        hand, "LJ", "MTTGeneral", depth
    )
    # Should simplify to LJ vs BB (CO folds on turn)
    assert note != "", "should produce a simplification note"
    assert positions is not None, "should have active positions"
    assert "LJ" in positions, "LJ should be in active positions"
    assert "BB" in positions, "BB should be in active positions"


def test_multiway_simplifies_when_hero_folds_same_street_as_hu():
    """H3506: 3-way pot, checked-down flop; on the turn BTN bets, BB folds,
    THEN hero folds — both folds in the same street.

    The HU node hero actually faced (HJ vs BTN) exists for the instant between
    BB's fold and hero's fold. The street walk must evaluate folds action-by-
    action: batching the whole turn's folds collapsed the pot straight to {BTN},
    dropped hero, and skipped simplification, leaving flop+turn with no solver
    data ("（無 solver 數據）"). Action-by-action catches HJ-vs-BTN at BB's fold.
    """
    from src.hands.multiway import _simplify_multiway
    from src.gtow.api import nearest_depth
    hand = {
        "preflop_actions": "F-F-F-R2-F-C-F-C",  # HJ open, BTN call, BB call
        "effective_bb": 25,
        "players_at_table": 8,
        "streets": [
            {"board": "TdJhQc", "street": "flop", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "X"},
                {"position": "BTN", "action": "X"}]},
            {"card": "7c", "street": "turn", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "X"},
                {"position": "BTN", "action": "R", "size": 2.5},
                {"position": "BB", "action": "F"},
                {"position": "HJ", "action": "F"}]},
        ],
    }
    simplified, adj_depth, note, positions = _simplify_multiway(
        hand, "HJ", "MTTGeneral", nearest_depth(25)
    )
    assert note != "", "should produce a simplification note (not skip)"
    assert positions == {"HJ", "BTN"}, "HU villain must be BTN (the player still in when hero folded)"
    assert simplified == "F-F-F-R2-F-C-F-F", "BB cold-caller folded, hero open + BTN call kept"


def test_simplify_multiway_spr_depth_floor():
    """Real-structure simplification compresses the effective stack to match the
    multiway SPR, but floors the compression so a shallow stack isn't pushed into
    preflop jam/fold (which would distort the range reaching the flop).

    LJ opens, HJ calls, CO cold-calls (3-way); CO folds the flop → HU LJ vs HJ.
    CO's dead call shrinks the solver pot, so a deep stack is compressed below its
    real depth; a shallow stack stays at its real depth (floored).
    """
    from src.hands.multiway import _simplify_multiway, MULTIWAY_SPR_DEPTH_FLOOR
    from src.gtow.api import nearest_depth

    def hand(eff):
        return {
            "preflop_actions": "F-F-R2-C-C-F-F-F",  # LJ open, HJ call, CO cold-call
            "effective_bb": eff,
            "players_at_table": 8,
            "streets": [
                {"board": "Js7d2c", "actions": [
                    {"position": "LJ", "action": "R2", "size": 2.0},
                    {"position": "HJ", "action": "C"},
                    {"position": "CO", "action": "F"}]},
            ],
        }

    # Deep: CO's dead money drops the pot → SPR-compressed below the real depth.
    pf, d_deep, note, pos = _simplify_multiway(
        hand(40), "LJ", "MTTGeneral", nearest_depth(40))
    assert pos == {"LJ", "HJ"}, "HU = hero + villain"
    assert pf == "F-F-R2-C-F-F-F-F", "CO cold-caller folded; real structure kept"
    assert d_deep < nearest_depth(40), f"deep stack must be SPR-compressed (got {d_deep})"
    assert d_deep >= MULTIWAY_SPR_DEPTH_FLOOR, "but not below the floor"

    # Shallow: compression would breach the floor → keep the real depth.
    _, d_shallow, _, _ = _simplify_multiway(
        hand(12), "LJ", "MTTGeneral", nearest_depth(12))
    assert d_shallow == nearest_depth(12), (
        "shallow stack keeps real depth (floored, no preflop-jam distortion)"
    )


def test_compact_offrange_exact_combo_returns_no_data():
    """Compact formatter: if the exact combo has zero range at a later
    node, do not use either its solver-default row or same-hand aggregate
    counters.

    Regression for H2902 river: Qh9d bet an off-grid/off-mix river size.
    The facing-raise node was unreachable for that exact combo. GTO Wizard
    still returned a misleading raw row ("Call 100%") and aggregate Q9o
    counters ("Fold 99%"), but the user-facing result should be no solver
    data for hero's actual combo/line.
    """
    from src.solver.gto_formatter import combo_index_for_hand, format_ev_comparison, format_spot_compact

    off_idx = combo_index_for_hand("Qh9d")
    in_idx = combo_index_for_hand("Qs9d")
    assert off_idx is not None and in_idx is not None, "fixture combos must index"

    n = 1326
    range_arr = [0.0] * n
    range_arr[in_idx] = 1.0

    fold_strategy = [0.0] * n
    call_strategy = [0.0] * n
    fold_strategy[in_idx] = 0.991
    call_strategy[in_idx] = 0.004
    # Off-range exact combo row is misleading solver noise and must be ignored.
    call_strategy[off_idx] = 1.0

    fold_evs = [0.0] * n
    call_evs = [0.0] * n
    call_evs[in_idx] = -3.5
    call_evs[off_idx] = 9.9  # would hide the mistake if exact off-range row is used

    sol = {
        "game": {
            "board": "Jd7d4dTd4c",
            "current_street": {"type": "river"},
        },
        "players_info": [{
            "player": {"position": "BB"},
            "range": range_arr,
            "simple_hand_counters": {
                "Q9o": {
                    "actions_total_frequencies": {
                        "F": 0.991,
                        "C": 0.004,
                    }
                }
            },
        }],
        "action_solutions": [
            {
                "action": {"code": "F"},
                "strategy": fold_strategy,
                "evs": fold_evs,
                "total_frequency": 0.5,
            },
            {
                "action": {"code": "C"},
                "strategy": call_strategy,
                "evs": call_evs,
                "total_frequency": 0.5,
            },
        ],
    }

    compact = format_spot_compact(sol, "Q9o", "BB", combo_idx=off_idx)
    assert compact == "", "off-range exact combo should format as no solver data"

    ev = format_ev_comparison(
        sol, "C", "Q9o", "BB", is_preflop=False, combo_idx=off_idx)
    assert ev is None, f"off-range exact combo should not produce EV advice, got {ev!r}"


_SNAPSHOTS_DIR = REPO_ROOT / "tests" / "snapshots"
_MANIFEST = json.loads((_SNAPSHOTS_DIR / "manifest.json").read_text())


@pytest.mark.integration
@pytest.mark.parametrize("hand_id", [
    row["hand_id"] for row in _MANIFEST if row["source_type"] == "image" and row["has_image"]
])
def test_snapshot_l1_ocr(hand_id):
    from src.ocr.n8_parser import parse_n8_screenshot
    from scripts.snapshot_test import _compare_parse_fields

    directory = _SNAPSHOTS_DIR / hand_id
    expected = json.loads((directory / "expected.json").read_text())
    result = parse_n8_screenshot((directory / "input.jpeg").read_bytes())
    # Low-confidence parses go to vision instead of reaching the player.
    if float(result.get("confidence", 0)) < float(os.getenv("OCR_MEDIUM_TIER_MIN", "0.80")):
        return
    assert result.get("hand")
    assert not _compare_parse_fields(result["hand"], expected)
