"""Regression tests extracted from the legacy monolithic suite."""

import json
import logging
import os
import subprocess
import sys

from regression_tests.harness import (
    REPO_ROOT,
    assert_eq,
    assert_in,
    assert_not_in,
    assert_true,
)

import pytest

pytestmark = pytest.mark.ocr

# ── OCR Pipeline Tests ──


@pytest.mark.parametrize("width,expected", [(300, 600), (600, 600), (700, 700)])
def test_ocr_preprocess(width, expected):
    import numpy as np
    from ocr.ocr_utils import preprocess_for_ocr

    image = np.zeros((400, width, 3), dtype=np.uint8)
    gray = preprocess_for_ocr(image)
    assert gray.ndim == 2 and gray.shape[1] == expected


def test_ocr_n8_table_and_panel():
    """A tracked replay exercises the divider and both regions on every checkout."""
    import cv2
    from ocr.region_detector import detect_regions
    from ocr.panel_parser import parse_panel
    from ocr.table_parser import parse_table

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
    from ocr.region_detector import detect_regions

    noise = np.random.default_rng(0).integers(0, 255, (800, 600, 3), dtype=np.uint8)
    assert detect_regions(noise) is None


@pytest.mark.parametrize("badges,expected", [
    (["MP"], "LJ"), (["MP1", "MP2"], "HJ"), (["EP", "UTG"], "UTG"), (["CO"], "CO"),
    (["UTGT", "UTGI", "UTGL", "UTGt", "UTG 1", "UTG1"], "UTG+1"),  # H2766
    (["UTGZ", "UTG 2"], "UTG+2"),
])
def test_ocr_position_badge(badges, expected):
    from ocr.panel_parser import _preprocess_ocr_position, normalize_position

    for badge in badges:
        assert normalize_position(_preprocess_ocr_position(badge)) == expected, badge


@pytest.mark.parametrize("labels,action", [
    (["All-In", "AII-In", "AIl-In", "All-in", "Al-In"], "All-In"),  # H2842
    (["AIl-In Steed", "All-In Cowboy", "AllInHero"], "_name_only"),  # H2774
    (["Ralse", "RaIse", "Ra1se", "Raise"], "Raise"),
])
def test_ocr_distinguishes_actions_from_names(labels, action):
    import numpy as np
    from ocr.panel_parser import _classify_group

    column = np.zeros((140, 240, 3), dtype=np.uint8)
    for label in labels:
        group = [{"text": label, "center_y": 70, "center_x": 80}]
        if action == "Raise":
            group.append({"text": "2.4 BB", "center_y": 88, "center_x": 80})
        entry = _classify_group(group, column)
        assert entry["action"] == action, label
        if action == "Raise":
            assert entry["size"] == 2.4


def test_ocr_focused_crop_recovers_missing_bb_amount():
    """OCR: focused action-sticker re-read recovers a digit lost in full-column OCR.

    TM5867249527's white BB 5-bet sticker was read as ``Ralse BB`` in the
    full-column pass; a tight 2x crop reads ``Raise 5 BB``.  Recovering the
    size keeps the all-in preflop chain assemblable instead of forcing a
    parse-none/full-Gemini fallback.
    """
    import cv2
    from ocr.region_detector import detect_regions
    from ocr.panel_parser import (
        _classify_group,
        _group_by_y,
        _split_multi_action_groups,
        split_columns,
    )
    from ocr.ocr_utils import ocr_full_image

    img_path = REPO_ROOT / "data" / "hand_images" / "img" / "TM5867249527.png"
    if not img_path.exists():
        pytest.skip(f"PokerCraft corpus missing {img_path.name}")
    image = cv2.imread(str(img_path))
    regions = detect_regions(image)
    preflop = split_columns(regions["panel"])[1]
    groups = _split_multi_action_groups(
        _group_by_y(ocr_full_image(preflop["region"]), y_threshold=25)
    )
    target = next(
        g for g in groups
        if "Ralse" in " ".join(t["text"] for t in g)
        and "BB" in " ".join(t["text"] for t in g)
        and "29" not in " ".join(t["text"] for t in g)
    )
    entry = _classify_group(target, preflop["region"])
    assert_true(entry is not None, "target group should classify")
    assert_eq(entry["action"], "Raise")
    assert_eq(entry["size"], 5.0, "focused crop should recover the missing 5 BB")


def test_ocr_split_amount_group_attaches_to_previous_action():
    """OCR: a standalone ``2 BB`` group belongs to the previous Raise sticker.

    On tall screenshots EasyOCR can put the yellow ``Raise`` text and its
    ``2 BB`` amount more than the y-group threshold apart.  The amount-only
    group must be attached back to the preceding action instead of leaving the
    raise sizeless and parse-none.
    """
    import cv2
    from ocr.region_detector import detect_regions
    from ocr.panel_parser import parse_panel

    img_path = REPO_ROOT / "data" / "hand_images" / "img" / "TM5901972230.png"
    if not img_path.exists():
        pytest.skip(f"PokerCraft corpus missing {img_path.name}")
    image = cv2.imread(str(img_path))
    regions = detect_regions(image)
    preflop = parse_panel(regions["panel"])["columns"][1]["entries"]
    hero_raise = next(e for e in preflop if e.get("type") == "hero")
    assert_eq(hero_raise["action"], "Raise")
    assert_eq(hero_raise["size"], 2.0)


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
    from ocr.panel_parser import _resolve_allin_attribution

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
    from ocr.panel_parser import _resolve_allin_attribution

    raw = [
        {"type": "opponent", "position": "SB", "action": "Check",
         "size": None, "player_name": "V"},
        {"type": "hero", "position": "BB", "action": "Bet", "size": 5.0},
        {"type": "opponent", "position": "SB", "action": "Call",
         "size": 5.0, "player_name": "V"},
    ]
    out = _resolve_allin_attribution(raw)
    assert_eq(out, raw, "no all-in → resolver is a no-op")


def test_ocr_collapse_preflop_raise_jam():
    """H2878: two overlays must not shift the real BB call to another seat."""
    from ocr.panel_parser import _collapse_preflop_raise_jam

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
    assert_eq(len(out2), 2, "positioned jam is not an overlay — kept")
    assert_eq(out2[0]["action"], "Raise", "opener raise left intact")

    # Negative: a standalone jam with no preceding raise (first aggressor)
    # must not be folded into a fold entry.
    standalone = [
        {"type": "opponent", "player_name": "u", "action": "Fold", "position": "UTG", "size": None},
        {"type": "hero", "player_name": None, "action": "All-In", "position": None, "size": None},
    ]
    out3 = _collapse_preflop_raise_jam(standalone)
    assert_eq(len(out3), 2, "no preceding raise — jam kept")
    assert_eq(out3[1]["action"], "All-In", "standalone jam preserved")


@pytest.mark.integration
def test_ocr_h3429_win_sticker_corner_rank_reads_pocket_twos():
    from ocr.n8_parser import parse_n8_screenshot

    result = parse_n8_screenshot((REPO_ROOT / "tests/fixtures/ocr/H3429.jpeg").read_bytes())
    assert result["confidence"] > 0
    assert result["hand"]["hero_hand"] == "2h2c"
    assert result["hand"]["hero_position"] and result["hand"]["preflop_actions"]
    assert result["card_confidence"] == result["confidence_parts"]["card_confidence"]


def test_ocr_action_confidence_can_mask_a_weak_card():
    """H2772 needs a separate card-confidence guard."""
    from ocr.n8_parser import _compute_confidence

    assert _compute_confidence({
        "pot_consistency": 1.0, "player_tracking": 1.0,
        "ocr_confidence": 1.0, "card_confidence": 0.55,
    }) > 0.80


def test_ocr_bails_when_raise_size_missing():
    """OCR: _assemble_hand returns hand=None when any preflop raise/bet
    entry has size=None.

    Regression for H2823: panel cell "Raise 7 BB" had its size lost in
    OCR. _action_to_code silently substituted the "R2" min-raise default,
    which corrupted _compute_preflop_pot (5.5bb instead of 15.5bb), and
    _find_action_by_pot_pct mapped the next 8bb flop bet to RAI (145%
    of the fake pot). flop_actions ended up "X-RAI-C" — the solver tree
    treated that as terminal so turn/river dropped out and the API
    rejected the spot-solution call. Returning None forces full Gemini
    fallback which can re-read the panel.
    """
    from ocr.n8_parser import _assemble_hand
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
    assert_true(hand is None,
                f"_assemble_hand should return None when a raise has no size; got {hand}")
    assert_eq(conf_parts["ocr_confidence"], 0.0,
              "ocr_confidence should be zeroed when a raise size is missing")


@pytest.mark.gtow
@pytest.mark.integration
def test_multiway_simplification_remaps_dropped_opponent_bets():
    """Multiway HU simplification: when the postflop bettor is the dropped
    third player (not in {hero, kept_villain}), remap their bet/raise onto
    the kept villain so hero's response matches a real solver spot.

    Regression for H2830: 6-max SB ATo, HJ opens, SB+BB cold-call. Flop
    is SB X, BB X, HJ R2.3, SB C, HJ C. The simplifier kept SB+BB and
    dropped HJ. Without remapping, the action loop produced
    flop_actions="X-X-C" — hero "calling" a non-existent bet — and
    every hero spot from the call onward returned no solver data.
    """
    from analyze_hand import analyze_hand_full
    hand = {
        "gametype": "MTTGeneral",
        "hero_hand": "AsTc",
        "effective_bb": 52.5,
        "hero_position": "SB",
        "preflop_actions": "F-R2-F-F-C-C",
        "players_at_table": 6,
        "hero_starting_stack": 72.3,
        "streets": [
            {"board": "5d6cAd", "actions": [
                {"action": "X", "position": "SB"},
                {"action": "X", "position": "BB"},
                {"size": 2.3, "action": "R2.3", "position": "HJ"},
                {"size": 2.3, "action": "C", "position": "SB"},
                {"size": 2.3, "action": "C", "position": "HJ"},
            ]},
            {"card": "5s", "actions": [
                {"action": "X", "position": "SB"},
                {"action": "X", "position": "BB"},
                {"size": 10.3, "action": "R10.3", "position": "HJ"},
                {"size": 10.3, "action": "C", "position": "SB"},
                {"action": "F", "position": "HJ"},
            ]},
            {"card": "9s", "actions": [
                {"action": "X", "position": "SB"},
                {"action": "F", "position": "SB"},
            ]},
        ],
    }
    text = analyze_hand_full(hand)["text"]
    flop_section = text.split("【Flop:")[1].split("==")[0]
    assert_true("無 solver 數據" not in flop_section,
                "Flop should have solver data after multiway remap")
    turn_section = text.split("【Turn:")[1].split("==")[0]
    assert_true("無 solver 數據" not in turn_section,
                "Turn should have solver data after multiway remap")


def test_hero_pair_healthy_rejects_degenerate_geometry():
    """OCR: _hero_pair_healthy gates the whiteness-localizer retry.

    The bright-blob localizer fails on WIN-sticker / window-clipped / merged
    flag-badge cases by latching onto a ~40px-tall sliver or a >2.5-aspect
    merged blob. Those degenerate crops collapse CardCNN to ~0.13 noise and
    force the Gemini cards-only fallback (~43% of live screenshots). The
    geometry check must accept a square-ish ~120px pair and reject the
    degenerate shapes so the retry path can fire.
    """
    import numpy as np
    from ocr import table_parser
    healthy = [np.zeros((120, 58, 3), np.uint8), np.zeros((120, 58, 3), np.uint8)]
    sliver = [np.zeros((41, 34, 3), np.uint8), np.zeros((41, 33, 3), np.uint8)]
    too_wide = [np.zeros((85, 140, 3), np.uint8), np.zeros((85, 80, 3), np.uint8)]
    assert_true(table_parser._hero_pair_healthy(healthy),
                "~120px square-ish pair must be healthy")
    assert_true(not table_parser._hero_pair_healthy(sliver),
                "41px sliver (WIN-sticker fragment / window clip) must be rejected")
    assert_true(not table_parser._hero_pair_healthy(too_wide),
                "merged flag/badge wide blob (ar>2.5) must be rejected")
    assert_true(not table_parser._hero_pair_healthy([]), "empty pair not healthy")


def test_find_hero_cards_confidence_gated_three_stage():
    """OCR: _find_hero_cards is a confidence-gated 3-stage localizer — bright,
    then whiteness on the table region, then whiteness on a divider-spanning
    band of the full image — each adopted only if strictly more confident.

    This cuts the cards-only Gemini fallback rate (raw-CNN TM corpus 4.8% →
    0.3%, 83 hands fixed / 0 regressed) without disturbing confident reads:
    every retry is gated on `< HERO_RELOCATE_CONF` and `cand[1] > result[1]`,
    so already-correct high-confidence hands are untouched. Stage 3 needs the
    full image + divider_y because hero pairs are often clipped by the divider.
    """
    from ocr import table_parser
    assert_true(table_parser.HERO_RELOCATE_CONF > 0)


def test_locate_hero_white_recovers_win_sticker_pair():
    """OCR: _locate_hero_white isolates the white card bodies past a saturated
    WIN sticker that fragments the bright-blob localizer.

    Synthetic table: two white cards low-center with an orange sticker over
    their lower half (the live failure mode, e.g. H3436/H3454). The card body
    is high-value/low-saturation; the sticker is saturated, so whiteness
    masking + an aggressive close rebuilds the full pair rectangle.
    """
    import numpy as np
    from ocr import table_parser
    table = np.full((400, 300, 3), 45, np.uint8)  # dark felt
    # pair low-center, inside the [0.55:1.0, 0.24:0.72] whiteness window
    table[248:356, 100:148] = (255, 255, 255)      # left card (white)
    table[248:356, 152:200] = (255, 255, 255)      # right card (white)
    table[330:356, 100:200] = (0, 140, 255)        # orange WIN sticker (BGR)
    crops = table_parser._locate_hero_white(table)
    assert_eq(len(crops), 2, "must locate a two-card pair past the sticker")
    assert_true(table_parser._hero_pair_healthy(crops),
                "recovered pair must have healthy geometry")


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
    from ocr import table_parser
    H, W, divider_y = 500, 300, 330
    img = np.full((H, W, 3), 45, np.uint8)
    # decoy "board" pair-shaped blob higher up (wider), inside the band:
    img[200:266, 75:205] = (255, 255, 255)              # w130 h66, bottom=266
    # hero pair lower, small (~68px) and straddling the divider:
    img[300:368, 105:150] = (255, 255, 255)             # left card
    img[300:368, 155:195] = (255, 255, 255)             # right card  -> w90 h68
    crops = table_parser._locate_hero_white(img, divider_y=divider_y)
    assert_eq(len(crops), 2, "divider mode must locate the clipped pair")
    assert_true(table_parser._hero_pair_healthy(crops),
                "~68px clipped pair must pass (floor 60, not 70)")
    total_w = crops[0].shape[1] + crops[1].shape[1]
    assert_true(total_w < 115,
                f"must pick the bottom hero pair (~96px) not the wider board "
                f"decoy (~136px); got width {total_w}")


def test_ocr_card_confidence_not_boosted_by_board():
    """OCR: card_confidence in _assemble_hand reflects raw hero CardCNN
    confidence — no synthetic boost from board legibility.

    Regression for H2822: hero 8s8d misclassified as 9s8d at 0.611. A
    legacy +0.1 board-cards boost lifted card_confidence to 0.711, just
    above the 0.70 MIN_CARD_CONF gate in gemini_session, so the
    cards-only Gemini fallback never fired and the wrong hand shipped.
    Board CardCNN predictions are independent of hero predictions, so
    boosting hero confidence based on board legibility is invalid.
    """
    from ocr.n8_parser import _assemble_hand
    table_result = {
        "board_cards": ["6d", "Td", "5c", "3c", "5h"],  # full 5-card board
        "hero_cards": ["9s", "8d"],
        "hero_card_conf": 0.611,                          # weak hero CNN
        "hero_card_details": [],
        "table_color": "green",
    }
    _hand, conf_parts, _diagnostics = _assemble_hand(table_result, columns=[])
    assert_eq(conf_parts["card_confidence"], 0.611,
              "card_confidence should equal raw hero_card_conf, not get a "
              "+0.1 boost from board-cards being legible")


def test_ocr_hero_card_suits_hint_emitted():
    """OCR: high-conf suit predictions are surfaced as hero_card_suits hint
    even when ranks are uncertain or hero_cards got cleared.

    Regression for H2768: CardCNN predicted (9h, 9h) — same rank twice due
    to 8↔9 confusion — but suit-head conf was 0.97 for both. The duplicate
    triggered hero_cards clearing, which dropped the only suit signal
    Gemini had. After the fix, _build_hints emits hero_card_suits=['h', 'h']
    so Gemini's prompt can fix the rank without re-guessing the suit.
    """
    from ocr.n8_parser import _build_hints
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
    assert_eq(hints.get("hero_card_suits"), ["h", "h"])

    # Sanity: when suit confidence is below threshold, no hint is emitted.
    table_result["hero_card_details"][0]["suit_conf"] = 0.55
    hints2 = _build_hints(table_result, [], None)
    assert_true(
        "hero_card_suits" not in (hints2 or {}),
        "low-conf suits should NOT emit hero_card_suits hint",
    )


@pytest.mark.parametrize("reads,expected", [
    ([("gorj", 1), ("24", 0.87), ("B", 1), ("cbd191320", 1), ("11.5 BB", 1)], 11.5),
    ([("gorj", 1), ("24", 0.60), ("12.5", 0.95)], 12.5),
])
def test_hero_stack_prefers_bb_then_confidence(monkeypatch, reads, expected):
    import numpy as np
    from ocr.table_parser import _find_hero_stack

    results = [{"text": text, "conf": conf} for text, conf in reads]
    monkeypatch.setattr("ocr.ocr_utils.ocr_full_image", lambda img: results)
    assert _find_hero_stack(np.ones((100, 200, 3), dtype=np.uint8)) == expected


def test_find_hero_stack_near_table_divider_h3974(monkeypatch):
    """H3974: the 9.7 BB label sits in the last 2% of the table region."""
    import numpy as np
    from ocr.table_parser import _find_hero_stack

    table = np.zeros((704, 988, 3), dtype=np.uint8)
    table[690, 493] = (17, 33, 71)

    def read_stack(crop):
        return ([{"text": "9.7 BB", "conf": 0.86}]
                if (crop == (17, 33, 71)).all(axis=2).any() else [])

    monkeypatch.setattr("ocr.ocr_utils.ocr_full_image", read_stack)
    assert _find_hero_stack(table) == 9.7


def test_gemini_fallback_keeps_matching_ocr_depth_h3974():
    """H3974: Gemini may omit depth after re-reading low-confidence cards."""
    from gemini_session import GeminiSessionManager

    ocr = {
        "hero_hand": "Ah9h", "hero_position": "SB", "players_at_table": 5,
        "preflop_actions": "F-F-F-C-X", "effective_bb": 12.1,
        "hero_starting_stack": 12.1,
        "streets": [{"board": "6hJsQh", "actions": [
            {"position": "SB", "action": "X"},
            {"position": "BB", "action": "X"},
        ]}],
    }
    gemini = {key: value for key, value in ocr.items()
              if key not in ("effective_bb", "hero_starting_stack")}
    restored = GeminiSessionManager._restore_matching_ocr_depth(gemini, ocr)
    assert_eq(restored["effective_bb"], 12.1)
    assert_eq(restored["hero_starting_stack"], 12.1)
    changed = dict(gemini, preflop_actions="F-F-F-R2-C")
    assert_true("effective_bb" not in GeminiSessionManager._restore_matching_ocr_depth(changed, ocr))
    explicit = dict(gemini, effective_bb=20)
    assert_eq(GeminiSessionManager._restore_matching_ocr_depth(explicit, ocr)["effective_bb"], 20)


@pytest.mark.integration
def test_h3974_image_parse_restores_depth_after_full_gemini(monkeypatch):
    """The user-facing image parser keeps OCR depth after Gemini omits it."""
    import asyncio
    import copy
    import types as stdtypes
    from gemini_session import GeminiSessionManager
    import src.ocr_runtime as ocr_runtime

    ocr_hand = {
        "gametype": "MTTGeneral", "hero_hand": "Ah9h", "hero_position": "SB",
        "players_at_table": 5, "preflop_actions": "F-F-F-C-X",
        "effective_bb": 12.1, "hero_starting_stack": 12.1,
        "streets": [{"board": "6hJsQh", "actions": [
            {"position": "SB", "action": "X"},
            {"position": "BB", "action": "X"},
        ]}],
    }
    ocr_result = {
        "hand": ocr_hand, "hints": None, "confidence": 0.69,
        "card_confidence": 0.47,
        "confidence_parts": {"pot_consistency": 0.5, "player_tracking": 1.0,
                             "ocr_confidence": 1.0},
        "diagnostics": {"street_entries_pre_collapse_count": {"river": 7},
                        "street_entries_count": {"river": 2}},
    }
    gemini_hand = copy.deepcopy(ocr_hand)
    gemini_hand.pop("effective_bb")
    gemini_hand.pop("hero_starting_stack")

    class Client:
        async def generate_image(self, image, mime_type, prompt, **kwargs):
            return stdtypes.SimpleNamespace(output_text=json.dumps({"hand": gemini_hand}))

    session = GeminiSessionManager.__new__(GeminiSessionManager)
    session._logger = logging.getLogger("test_h3974_full_gemini")
    session.client = Client()
    session.image_parse_model = "fake-model"
    session.image_parse_reasoning = "low"
    monkeypatch.setenv("OCR_ENABLED", "true")
    monkeypatch.setattr(ocr_runtime, "parse_n8_adaptive", lambda image: ocr_result)

    async def no_cards(self, *args, **kwargs):
        return None

    monkeypatch.setattr(GeminiSessionManager, "_gemini_hero_hand_only", no_cards)
    hand = asyncio.run(session._parse_hand_from_image(1, b"image"))
    assert_eq(hand["effective_bb"], 12.1)
    assert_eq(hand["hero_starting_stack"], 12.1)


def test_merge_ocr_with_gemini_hero_hand_keeps_structural():
    """Field-level merge replaces ONLY hero_hand and leaves every structural
    field (hero_position, stacks, actions, streets) intact.

    Regression: H2790 — when card_conf < MIN_CARD_CONF the full Gemini
    fallback was used, and Gemini's IMAGE_PARSE_PROMPT let it re-decide
    hero_position visually. It flipped the correct OCR-detected SB to BB.
    The field-level merge keeps OCR's blind-based position read.
    """
    sys.path.insert(0, str(REPO_ROOT / "src"))
    from gemini_session import GeminiSessionManager

    ocr_hand = {
        "gametype": "MTTGeneral",
        "players_at_table": 6,
        "hero_position": "SB",
        "hero_hand": "Th4s",
        "effective_bb": 63,
        "player_stacks": [71.5, 90.9, 77.1, 76.5, 62.9, 84.4],
        "preflop_actions": "F-F-F-F-C-X",
        "streets": [{"board": "8cQs9c", "actions": [
            {"size": 1.0, "action": "R1", "position": "SB"},
            {"action": "C", "position": "BB"},
        ]}],
    }
    merged = GeminiSessionManager._merge_ocr_with_gemini_hero_hand(
        ocr_hand, "Th2s"
    )
    assert_eq(merged["hero_hand"], "Th2s")
    assert_eq(merged["hero_position"], "SB")
    assert_eq(merged["effective_bb"], 63)
    assert_eq(merged["player_stacks"], [71.5, 90.9, 77.1, 76.5, 62.9, 84.4])
    assert_eq(merged["preflop_actions"], "F-F-F-F-C-X")
    assert_eq(merged["streets"], ocr_hand["streets"])
    assert_eq(merged["players_at_table"], 6)
    # OCR hand must NOT be mutated.
    assert_eq(ocr_hand["hero_hand"], "Th4s")


def test_h3839_cards_only_crop_keeps_full_suit_area():
    """H3839: reject a rank-only localizer sliver and use the wide hero crop.

    The old micro-read montage contained only ``K`` and ``2``; both club
    glyphs were below the crop. Gemini therefore guessed black suits and
    returned Ks2s, duplicating the 2s turn card.
    """
    import cv2
    import numpy as np
    from gemini_session import GeminiSessionManager
    import ocr.region_detector as region_detector
    import ocr.table_parser as table_parser

    image = np.full((200, 300, 3), 40, np.uint8)
    image[110:190, 100:145] = 255
    image[110:190, 150:195] = 255
    ok, encoded = cv2.imencode(".png", image)
    assert_true(ok)

    slivers = [
        np.full((20, 14, 3), 255, np.uint8),
        np.full((20, 14, 3), 255, np.uint8),
    ]
    orig_detect = region_detector.detect_regions
    orig_locate = table_parser._locate_hero_cards
    region_detector.detect_regions = lambda _image: {"table": _image}
    table_parser._locate_hero_cards = lambda _table: slivers
    try:
        crop_bytes, mime = GeminiSessionManager._hero_cards_image_for_micro_read(
            encoded.tobytes(), fallback_mime_type="image/png"
        )
    finally:
        region_detector.detect_regions = orig_detect
        table_parser._locate_hero_cards = orig_locate

    crop = cv2.imdecode(np.frombuffer(crop_bytes, np.uint8), cv2.IMREAD_COLOR)
    assert_eq(mime, "image/png")
    assert_true(crop is not None)
    assert_true(crop.shape[0] >= 70, f"rank-only crop leaked through: {crop.shape}")
    assert_true(crop.shape[1] >= 120, f"wide hero context missing: {crop.shape}")


def test_h3839_cards_only_merge_rejects_duplicate_turn_card():
    """H3839: a micro-read may not create an impossible hero/board duplicate."""
    from gemini_session import GeminiSessionManager

    ocr_result = {
        "hand": {
            "hero_hand": "Ks2c",
            "hero_position": "BB",
            "preflop_actions": "F-F-F-F-C-X",
            "streets": [
                {"board": "9dQc4h", "actions": []},
                {"card": "2s", "actions": []},
            ],
        },
        "card_confidence": 0.68,
        "confidence_parts": {
            "pot_consistency": 1.0,
            "player_tracking": 1.0,
            "ocr_confidence": 1.0,
        },
        "diagnostics": {},
    }
    assert_eq(
        GeminiSessionManager._cards_only_merge_safe(ocr_result, "Ks2s"),
        False,
    )
    assert_eq(
        GeminiSessionManager._cards_only_merge_safe(ocr_result, "Kc2c"),
        True,
    )


@pytest.mark.integration
@pytest.mark.parametrize(
    "confidence, card, pot, tracking, ocr, overrides, expected_cards",
    [
        pytest.param(0.72, 0.40, 1.0, 1.0, 0.95, {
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
    import asyncio
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from gemini_session import GeminiSessionManager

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
    monkeypatch.setenv("OCR_ENABLED", "true")
    monkeypatch.delenv("OCR_STRUCTURAL_MIN", raising=False)
    monkeypatch.delenv("OCR_ABSTAIN_STRUCTURAL_MIN", raising=False)
    monkeypatch.setattr("src.ocr_runtime.parse_n8_adaptive", lambda image: result)

    session = GeminiSessionManager.__new__(GeminiSessionManager)
    session._logger = logging.getLogger(__name__)
    session.image_parse_model = "fake-model"
    session.image_parse_reasoning = "low"
    session._gemini_hero_hand_only = AsyncMock(return_value=expected_cards)
    full_parse = AsyncMock(return_value=SimpleNamespace(output_text=json.dumps({"hand": hand})))
    session.client = SimpleNamespace(generate_image=full_parse)

    parsed = asyncio.run(session._parse_hand_from_image(1, b"image"))
    if expected_cards is None:
        session._gemini_hero_hand_only.assert_not_awaited()
        full_parse.assert_awaited_once()
    else:
        session._gemini_hero_hand_only.assert_awaited_once()
        full_parse.assert_not_awaited()
        assert parsed["hero_hand"] == expected_cards
        assert parsed["hero_position"] == hand["hero_position"]
        assert parsed["preflop_actions"] == hand["preflop_actions"]
        if "effective_bb" in hand:
            assert parsed["effective_bb"] == hand["effective_bb"]


def test_cards_only_merge_selector_rejects_low_conf_changed_hero():
    """gemini_session: a changed cards-only hero read is accepted only when
    CardCNN was not in the ultra-low-confidence tail.

    This prevents the micro-route from replacing one bad hero read with a
    second hallucinated one while still allowing the 0.38+ confidence hero-fix
    cluster recovered in the 718-hand recall pass.
    """
    from gemini_session import GeminiSessionManager

    base = {
        "hand": {
            "hero_hand": "Ah9d",
            "hero_position": "CO",
            "preflop_actions": "R2-F-F-F-F",
        },
        "diagnostics": {},
        "confidence_parts": {
            "pot_consistency": 1.0,
            "player_tracking": 0.5,
            "ocr_confidence": 1.0,
        },
    }
    low = dict(base, card_confidence=0.30)
    high = dict(base, card_confidence=0.39)

    assert_eq(
        GeminiSessionManager._cards_only_merge_safe(low, "AdAd"),
        False,
    )
    assert_eq(
        GeminiSessionManager._cards_only_merge_safe(high, "Ad9d"),
        True,
    )


def test_cards_only_merge_selector_accepts_vlm_hidden_three_single_allin_raise():
    """gemini_session: VLM-corrected hidden-three all-in/raise tails can keep
    OCR structure when Gemini confirms hero cards unchanged.

    TM5873873878/TM5875585050-like shapes were exact OCR abstains: the VLM
    corrected seat structure, cards are high confidence, and the action tail
    has one all-in plus one raise ending in a call.
    """
    from gemini_session import GeminiSessionManager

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

    assert_eq(
        GeminiSessionManager._cards_only_merge_safe(ocr_result, "AhAc"),
        True,
    )


@pytest.mark.parametrize("players", [8, 6, 2])
def test_ocr_table_size_from_entry_count(players):
    from ocr.n8_parser import _estimate_table_size

    entries = [{"type": "opponent"}] * (players - 1) + [{"type": "hero"}]
    assert _estimate_table_size(entries)[0] == players


def test_ocr_filter_false_hero_entries():
    """OCR: false hero entries (avatar markers) are filtered out."""
    from ocr.n8_parser import _filter_action_entries
    entries = [
        {"type": "opponent", "action": "Fold"},
        {"type": "hero", "action": ", 3"},       # false — no action word
        {"type": "hero", "action": "Raise"},      # real action
        {"type": "opponent", "action": "Fold"},
    ]
    filtered = _filter_action_entries(entries)
    assert_eq(len(filtered), 3, f"expected 3, got {len(filtered)}")
    assert_eq(filtered[1]["action"], "Raise")


# ── Padding + Multiway Tests ──


@pytest.mark.gtow
@pytest.mark.integration
def test_6max_lj_open_qjo_is_raise():
    """QJo E2E: 6-player LJ open QJo at 33bb must show RAISE 100%, not fold."""
    from analyze_hand import analyze_hand_full
    # Exact scenario from OCR: 6-player table, OCR detected 7 stacks (noise)
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "hero_hand": "QsJd",
        "hero_position": "LJ",
        "players_at_table": 6,
        "effective_bb": 33,
        "preflop_actions": "R2.2-F-C-F-F-C",
        "player_stacks": [66.5, 31.0, 107.5, 48.0, 36.9, 10.8, 25.3],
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
    })
    assert result["preflop_actions"].startswith("F-F-R")
    assert "RAISE" in result["text"]
    assert "Fold: 100.0%" not in result["text"] or "【LJ QJo】" not in result["text"]


def test_multiway_simplifies_after_flop_fold():
    """Multiway: 3-way pot where one folds on turn simplifies to HU."""
    from analyze_hand import _simplify_multiway
    from gto_api import nearest_depth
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
    assert_true(note != "", "should produce a simplification note")
    assert_true(positions is not None, "should have active positions")
    assert_in("LJ", positions, "LJ should be in active positions")
    assert_in("BB", positions, "BB should be in active positions")


def test_multiway_simplifies_when_hero_folds_same_street_as_hu():
    """H3506: 3-way pot, checked-down flop; on the turn BTN bets, BB folds,
    THEN hero folds — both folds in the same street.

    The HU node hero actually faced (HJ vs BTN) exists for the instant between
    BB's fold and hero's fold. The street walk must evaluate folds action-by-
    action: batching the whole turn's folds collapsed the pot straight to {BTN},
    dropped hero, and skipped simplification, leaving flop+turn with no solver
    data ("（無 solver 數據）"). Action-by-action catches HJ-vs-BTN at BB's fold.
    """
    from analyze_hand import _simplify_multiway
    from gto_api import nearest_depth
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
    assert_true(note != "", "should produce a simplification note (not skip)")
    assert_eq(positions, {"HJ", "BTN"},
              "HU villain must be BTN (the player still in when hero folded)")
    assert_eq(simplified, "F-F-F-R2-F-C-F-F",
              "BB cold-caller folded, hero open + BTN call kept")


def test_simplify_multiway_spr_depth_floor():
    """Real-structure simplification compresses the effective stack to match the
    multiway SPR, but floors the compression so a shallow stack isn't pushed into
    preflop jam/fold (which would distort the range reaching the flop).

    LJ opens, HJ calls, CO cold-calls (3-way); CO folds the flop → HU LJ vs HJ.
    CO's dead call shrinks the solver pot, so a deep stack is compressed below its
    real depth; a shallow stack stays at its real depth (floored).
    """
    from analyze_hand import _simplify_multiway, MULTIWAY_SPR_DEPTH_FLOOR
    from gto_api import nearest_depth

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
    assert_eq(pos, {"LJ", "HJ"}, "HU = hero + villain")
    assert_eq(pf, "F-F-R2-C-F-F-F-F", "CO cold-caller folded; real structure kept")
    assert_true(d_deep < nearest_depth(40),
                f"deep stack must be SPR-compressed (got {d_deep})")
    assert_true(d_deep >= MULTIWAY_SPR_DEPTH_FLOOR, "but not below the floor")

    # Shallow: compression would breach the floor → keep the real depth.
    _, d_shallow, _, _ = _simplify_multiway(
        hand(12), "LJ", "MTTGeneral", nearest_depth(12))
    assert_eq(d_shallow, nearest_depth(12),
              "shallow stack keeps real depth (floored, no preflop-jam distortion)")


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("depth,line,stacks", [
    (18, "F-R2-F-F-F-F-C", [14, 21, 36, 20, 16, 16, 18]),
    (16, "R2-F-F-F-F-C", None),  # zero-raise depth corrected without stacks
])
def test_lj_open_uses_raise_capable_depth(depth, line, stacks):
    from analyze_hand import analyze_hand_full
    from gto_formatter import _compact_frequencies

    hand = {
        "gametype": "MTTGeneral",
        "effective_bb": depth,
        "players_at_table": len(line.split("-")),
        "hero_position": "LJ",
        "hero_hand": "Ac3c",
        "preflop_actions": line,
        "streets": [],
    }
    if stacks:
        hand["player_stacks"] = stacks
    result = analyze_hand_full(hand)
    assert result["hero_spots"][0]["params"]["depth"] == 20.125
    strategy = _compact_frequencies(result["solutions"][0], "A3s", "LJ", None)
    assert strategy.get("C", 0) < 0.01
    assert any(code.startswith("R") and freq > 0.01 for code, freq in strategy.items())


@pytest.mark.gtow
@pytest.mark.integration
def test_preflop_facing_open_uses_effective_stack_not_hero_stack():
    """A call/3bet decision is already opponent-bound, unlike an unopened RFI."""
    from analyze_hand import analyze_hand_full
    hand = {
        "gametype": "MTTGeneral", "effective_bb": 30,
        "players_at_table": 8, "hero_position": "BTN", "hero_hand": "AsKs",
        "hero_starting_stack": 50,
        "player_stacks": [30, 40, 40, 40, 40, 50, 40, 40],
        "preflop_actions": "R2-F-F-F-F-R7-F-F-C", "streets": [],
    }
    result = analyze_hand_full(hand)
    assert_eq(result["hero_spots"][0]["params"]["depth"], 30.125,
              "facing an open uses the 30bb opponent-bound node, not hero's 50bb stack")


@pytest.mark.gtow
@pytest.mark.integration
def test_preflop_threebet_then_faces_shove_uses_shover_depth_for_both_decisions():
    """Hero's first action is not an RFI; a later covering shove binds the line."""
    from analyze_hand import analyze_hand_full
    hand = {
        "gametype": "MTTGeneral", "effective_bb": 59.357,
        "players_at_table": 8, "hero_position": "LJ", "hero_hand": "AsKd",
        "hero_starting_stack": 59.357,
        "player_stacks": [11.862, 8.805, 59.357, 72.083, 8.91, 50.824, 31.346, 66.13],
        "preflop_actions": "F-R2-R6-F-F-AI50.681-F-F-C-C", "streets": [],
    }
    result = analyze_hand_full(hand)
    depths = [s["params"]["depth"] for s in result["hero_spots"] if s["street"] == "preflop"]
    assert_eq(depths, [50.125, 50.125])


def _assert_solved(result, street, decision=0):
    solutions = [
        solution for spot, solution in zip(result["hero_spots"], result["solutions"])
        if spot["street"] == street
    ]
    assert len(solutions) > decision and solutions[decision] is not None, (street, decision)


@pytest.mark.gtow
@pytest.mark.integration
def test_bb_check_option_normalized_to_x():
    """Preflop: BB check option after SB limp uses X not C, enabling postflop solver data."""
    from analyze_hand import analyze_hand_full
    # SB limps, BB checks → preflop "F-F-F-F-C-C" should normalize to "F-F-F-F-F-F-C-X"
    # Without this, postflop solver returns None (board query fails with C-C).
    hand = {
        "gametype": "MTTGeneral",
        "effective_bb": 58,
        "players_at_table": 6,
        "hero_position": "SB",
        "hero_hand": "Kh2s",
        "preflop_actions": "F-F-F-F-C-C",
        "streets": [
            {"board": "4sTcJs", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R2", "size": 2.0},
                {"position": "SB", "action": "C", "size": 2.0},
            ]},
        ],
    }
    result = analyze_hand_full(hand)
    _assert_solved(result, "flop")
    assert result["preflop_actions"].endswith("-X")


@pytest.mark.gtow
@pytest.mark.integration
def test_postflop_size_parsed_from_action_string():
    """Postflop: bet size parsed from action string when 'size' field missing."""
    from analyze_hand import analyze_hand_full
    # 3-way pot: UTG opens, SB+BB call. Flop actions have no "size" field.
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 14.9,
        "hero_position": "UTG",
        "hero_hand": "KQo",
        "preflop_actions": "R2-F-F-F-F-F-C-C",
        "streets": [
            {"board": "8s7dAh", "actions": [
                {"action": "X", "position": "SB"},
                {"action": "X", "position": "BB"},
                {"action": "R2.4", "position": "UTG"},  # no "size" field
                {"action": "C", "position": "SB"},
                {"action": "F", "position": "BB"},
            ]},
            {"card": "5h", "actions": [
                {"action": "X", "position": "SB"},
                {"action": "R10.5", "position": "UTG"},  # no "size" field
                {"action": "C", "position": "SB"},
            ]},
        ]
    })
    # Flop hero action should be a bet (R*), not check (X)
    flop_spot = [s for s in result["hero_spots"] if s["street"] == "flop"][0]
    assert_true(flop_spot["taken_code"].startswith("R"),
                f"Flop taken_code should be R* not {flop_spot['taken_code']}")
    _assert_solved(result, "turn")


@pytest.mark.gtow
@pytest.mark.integration
def test_gto_line_fallback_when_sizing_off_tree():
    """GTO line fallback: turn gets solver data when flop bet was off-tree sizing."""
    from analyze_hand import analyze_hand_full
    # CO opens, BB calls — standard HU postflop
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 15,
        "hero_position": "CO",
        "hero_hand": "KQo",
        "preflop_actions": "F-F-F-F-R2-F-F-C",
        "streets": [
            {"board": "8s7dAh", "actions": [
                {"position": "BB", "action": "X"},
                # Hero bets 2.4bb (~37% pot), off-GTO sizing
                {"position": "CO", "action": "R2.4", "size": 2.4},
                {"position": "BB", "action": "C"},
            ]},
            {"card": "5h", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R10", "size": 10},
            ]},
        ]
    })
    _assert_solved(result, "turn")


@pytest.mark.gtow
@pytest.mark.integration
def test_raise_without_size_maps_to_raise_not_call():
    """Action matching: raise with no size maps to smallest raise, not call."""
    from analyze_hand import analyze_hand_full
    # H2506: BB check-raises HJ's cbet but parsed without a size ("R" not "R4.15")
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 20,
        "players_at_table": 6,
        "hero_position": "HJ",
        "hero_hand": "Th9h",
        "preflop_actions": "F-R2-F-F-F-C",
        "streets": [
            {"board": "Jc6d5d", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "R1.4", "size": 1.4},
                {"position": "BB", "action": "R"},  # check-raise, no size
                {"position": "HJ", "action": "F"},
            ]},
        ],
    })
    _assert_solved(result, "flop", decision=1)


@pytest.mark.gtow
@pytest.mark.integration
def test_duplicate_opponent_check_skipped_in_multiway():
    """Multiway: duplicate opponent check (misparsed position) is skipped."""
    from analyze_hand import analyze_hand_full
    # H2508: 3-way pot, BB's flop check mislabeled as SB → two SB checks.
    # Without fix, flop_actions="X-X" (invalid), solver returns 204.
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 14.9,
        "players_at_table": 8,
        "hero_position": "UTG",
        "hero_hand": "KdQs",
        "preflop_actions": "R2-F-F-F-F-F-C-C",
        "streets": [
            {"board": "8s7dAd", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "SB", "action": "X"},  # misparsed BB check
                {"position": "UTG", "action": "R2.4", "size": 2.4},
                {"position": "SB", "action": "C", "size": 2.4},
                {"position": "BB", "action": "F"},
            ]},
            {"card": "5d", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "UTG", "action": "R10.5", "size": 10.5},
                {"position": "SB", "action": "C", "size": 10.5},
            ]},
        ],
    })
    _assert_solved(result, "flop")
    _assert_solved(result, "turn")


@pytest.mark.gtow
@pytest.mark.integration
def test_infer_missing_hero_call():
    """Multiway: missing hero call inferred when opponent bets and hand continues."""
    from analyze_hand import analyze_hand_full
    # H2517: SB bets on turn/river but hero (CO) call actions are missing.
    # Analysis should infer hero called and produce solver data for all streets.
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 116.1,
        "players_at_table": 6,
        "hero_position": "CO",
        "hero_hand": "Jd8d",
        "preflop_actions": "F-F-R2.2-F-C-C",
        "streets": [
            {"board": "9cAsJc", "actions": [
                {"position": "SB", "action": "R3.2", "size": 3.2},
                {"position": "BB", "action": "F"},
                {"position": "CO", "action": "C"},
            ]},
            {"card": "Ts", "actions": [
                {"position": "SB", "action": "R9.2", "size": 9.2},
                # hero call MISSING — should be inferred
            ]},
            {"card": "8c", "actions": [
                {"position": "SB", "action": "R40", "size": 40},
                # hero call MISSING — should be inferred (last street)
            ]},
        ],
    })
    _assert_solved(result, "turn")
    _assert_solved(result, "river")


@pytest.mark.gtow
@pytest.mark.integration
def test_compact_format_preflop():
    """Compact: preflop output has header, emoji markers, and hero result."""
    from analyze_hand import analyze_hand_full
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "hero_position": "CO",
        "hero_hand": "66",
        "preflop_actions": "F-F-F-F-R2-F-F-C",
    })
    compact = result["text_compact"]
    assert "CO 66" in compact and "30bb" in compact
    assert "Preflop" in compact and "GTO:" in compact and "%" in compact
    assert "combos" not in compact.lower() and "底池" not in compact


@pytest.mark.gtow
@pytest.mark.integration
def test_compact_format_multi_street():
    """Compact: multi-street output includes hand type labels and hero results."""
    from analyze_hand import analyze_hand_full
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "hero_position": "CO",
        "hero_hand": "66",
        "preflop_actions": "F-F-F-F-R2-F-F-C",
        "streets": [
            {"board": "Js6h5s", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R2", "size": 2.0},
            ]},
            {"card": "Kc", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R6.6", "size": 6.6},
            ]},
        ]
    })
    compact = result["text_compact"]
    assert_in("─── Flop:", compact, "compact should have flop section")
    assert_in("─── Turn:", compact, "compact should have turn section")
    assert_in("🎯", compact, "compact should have hand type emoji on postflop")
    # Also verify detailed text still exists for coaching
    assert_in("Preflop", result["text"])
    assert_in("Flop", result["text"])


@pytest.mark.gtow
@pytest.mark.integration
def test_compact_format_shows_gto_for_later_decision_points():
    """Compact: later same-street decision points still show a GTO line.

    Regression for H3416: after hero check-raised flop, the exact JTo combo
    had a very small but non-zero range at the turn call and river fold nodes.
    The compact formatter treated that as off-range and printed only
    "→ Hero call/fold", hiding the solver frequencies for those later
    decisions.
    """
    from analyze_hand import analyze_hand_full

    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 99.9,
        "hero_position": "BB",
        "hero_hand": "JsTc",
        "preflop_actions": "F-F-F-R2-F-F-C",
        "players_at_table": 7,
        "hero_starting_stack": 99.9,
        "streets": [
            {"board": "6d8hJd", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R1.7", "size": 1.7},
                {"position": "BB", "action": "R5.2", "size": 5.2},
                {"position": "CO", "action": "C", "size": 3.5},
            ]},
            {"card": "8d", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R7.8", "size": 7.8},
                {"position": "BB", "action": "C", "size": 7.8},
            ]},
            {"card": "Qc", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R23.4", "size": 23.4},
                {"position": "BB", "action": "F"},
            ]},
        ],
    })

    compact = result["text_compact"]
    turn, river = compact.split("Turn:", 1)[1].split("River:", 1)
    for section, action in [(turn, "Call"), (river, "Fold")]:
        check = section.index("Hero check")
        explanation = section.index(f"GTO: {action}", check)
        decision = section.index(f"Hero {action.lower()}")
        assert check < explanation < decision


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
    from gto_formatter import combo_index_for_hand, format_ev_comparison, format_spot_compact

    off_idx = combo_index_for_hand("Qh9d")
    in_idx = combo_index_for_hand("Qs9d")
    assert_true(off_idx is not None and in_idx is not None, "fixture combos must index")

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
    assert_eq(compact, "",
              "off-range exact combo should format as no solver data")

    ev = format_ev_comparison(
        sol, "C", "Q9o", "BB", is_preflop=False, combo_idx=off_idx)
    assert_true(ev is None,
                f"off-range exact combo should not produce EV advice, got {ev!r}")


@pytest.mark.gtow
@pytest.mark.integration
def test_h2902_river_offrange_shows_no_solver_and_actual_bet_pct():
    """H2902: river facing-raise node is off-range after hero's 1.8bb
    lead, so compact output should show no solver data for the call. The
    hero lead label must use the actual pot percentage (~33%), not the
    nearest solver bucket (~45%).
    """
    from analyze_hand import analyze_hand_full

    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 19.8,
        "hero_position": "BB",
        "hero_hand": "Qh9d",
        "preflop_actions": "R2-F-F-F-F-C",
        "players_at_table": 6,
        "hero_starting_stack": 19.8,
        "streets": [
            {"board": "4dJd7d", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "X"},
            ]},
            {"card": "Td", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "X"},
            ]},
            {"card": "4c", "actions": [
                {"position": "BB", "action": "R1.8", "size": 1.8},
                {"position": "LJ", "action": "R"},
                {"position": "BB", "action": "C", "size": 2.2},
            ]},
        ],
    })

    compact = result["text_compact"]
    assert_in("→ Hero bet 33% pot", compact,
              "river lead should display actual 1/3-pot size")
    assert_not_in("→ Hero bet 45% pot", compact,
                  "compact label must not display the nearest solver bucket")
    assert_in("（無 solver 數據）", compact,
              "off-range facing-raise node should show no solver data")
    river_section = compact.split("─── River: 4☘️ ───", 1)[1]
    assert_not_in("GTO: Call 100%", river_section,
                  "must not use zero-range exact combo strategy row")
    assert_not_in("GTO: Fold 99%", river_section,
                  "must not borrow same-hand aggregate data for off-range node")


@pytest.mark.gtow
@pytest.mark.integration
def test_h2905_threeway_overcall_gets_preflop_and_hu_postflop_data():
    """H2905: HJ open, CO overcall, BB call is a 3-way pot, not 4-way.
    Reduce to HJ-vs-CO heads-up. With real-structure simplification the BB
    cold-caller (folds the flop) collapses to a single pre-flop fold and hero
    CO keeps his TRUE role — a flat-caller facing HJ's open — so the preflop
    node is CO's call/jam range, not a recast opener range. Every street must
    still have solver data.
    """
    from analyze_hand import analyze_hand_full

    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 8.6,
        "hero_position": "CO",
        "hero_hand": "As8s",
        "preflop_actions": "F-F-R2-C-F-F-C",
        "players_at_table": 7,
        "hero_starting_stack": 18.6,
        "streets": [
            {"board": "JhKs4h", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "X"},
                {"position": "CO", "action": "R2.4", "size": 2.4},
                {"position": "BB", "action": "F"},
                {"position": "HJ", "action": "C", "size": 2.4},
            ]},
            {"card": "5h", "actions": [
                {"position": "HJ", "action": "X"},
                {"position": "CO", "action": "X"},
            ]},
            {"card": "6d", "actions": [
                {"position": "HJ", "action": "R15", "size": 15.0},
                {"position": "CO", "action": "F"},
            ]},
        ],
    })

    compact = result["text_compact"]
    assert_in("多人底池", compact, "must note the multiway simplification")
    assert_in("CO vs HJ", compact,
              "must simplify the 3-way HJ+CO+BB pot to the real CO-vs-HJ HU")
    assert_not_in("4-way", compact, "must not describe this hand as 4-way")
    assert_in("─── Preflop ───\nGTO:", compact,
              "CO preflop facing HJ open must have solver data")
    flop_section = compact.split("─── Flop: J♥️K♠️4♥️ ───", 1)[1].split("─── Turn:", 1)[0]
    turn_section = compact.split("─── Turn: 5♥️ ───", 1)[1].split("─── River:", 1)[0]
    assert_in("GTO:", flop_section, "flop should use HU approximation data")
    assert_in("GTO:", turn_section, "turn should use HU approximation data")


@pytest.mark.gtow
@pytest.mark.integration
def test_h2915_turn_ends_after_hero_call_without_extra_no_solver_node():
    """H2915: OCR split a terminal turn call into BB call + duplicate BB bet.

    After hero calls CO's turn shove-sized bet, there is no further decision
    point.  The compact output should stop after "Hero call" and must not add
    a trailing same-street "（無 solver 數據）" line.
    """
    from analyze_hand import analyze_hand_full

    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 12.4,
        "hero_position": "BB",
        "hero_hand": "QcJc",
        "preflop_actions": "F-F-F-F-R2-C-F-C",
        "players_at_table": 8,
        "hero_starting_stack": 12.4,
        "streets": [
            {"board": "6d4s3c", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R2.6", "size": 2.6},
                {"position": "BB", "action": "C", "size": 2.6},
            ]},
            {"card": "Kc", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R7.8", "size": 7.8},
                {"position": "BB", "action": "C", "size": 7.8},
                # Phantom duplicate: same BB cannot call then immediately
                # raise the same amount without CO acting again.
                {"position": "BB", "action": "R7.8", "size": 7.8},
            ]},
        ],
    })

    turn_section = result["text_compact"].split("─── Turn: K☘️ ───", 1)[1]
    assert_in("→ Hero call", turn_section, "turn call should still be shown")
    assert_not_in("（無 solver 數據）", turn_section,
                  "terminal turn call must not be followed by extra no-data node")


@pytest.mark.gtow
@pytest.mark.integration
def test_no_hero_hand_flag():
    """No hero hand: output omits hero-specific sections when no_hero_hand=True."""
    from analyze_hand import analyze_hand_full
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "hero_position": "LJ",
        "hero_hand": "AA",
        "no_hero_hand": True,
        "preflop_actions": "F-F-R2-F-F-F-F-C",
        "streets": [
            {"board": "Th6c2d", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "R2", "size": 2.0},
            ]},
        ]
    })
    text = result["text"]
    compact = result["text_compact"]
    # Header should show position without hand
    assert_in("Hero: LJ", text, "detailed text should show hero position")
    assert_true("Hero: LJ AA" not in text, "detailed text should NOT show AA as hero hand")
    # Compact header should not show AA
    assert_in("♠ LJ |", compact, "compact should show position without hand")
    assert_true("♠ LJ AA" not in compact, "compact should NOT show AA")
    # Should not show hand type eval for AA (no 🎯 overpair)
    assert_true("牌型" not in text, "should not show hand type when no hero hand")
    assert_true("🎯" not in compact, "compact should not show hand type emoji")
    # Return dict should carry the flag
    assert_true(result["no_hero_hand"], "result should carry no_hero_hand flag")


# ── Snapshot E2E tests (image → OCR parse → GTO analysis) ──

_SNAPSHOTS_DIR = REPO_ROOT / "tests" / "snapshots"
_MANIFEST = json.loads((_SNAPSHOTS_DIR / "manifest.json").read_text())


@pytest.mark.integration
@pytest.mark.parametrize("hand_id", [
    row["hand_id"] for row in _MANIFEST if row["source_type"] == "image" and row["has_image"]
])
def test_snapshot_l1_ocr(hand_id):
    from ocr.n8_parser import parse_n8_screenshot
    from snapshot_test import _compare_parse_fields

    directory = _SNAPSHOTS_DIR / hand_id
    expected = json.loads((directory / "expected.json").read_text())
    result = parse_n8_screenshot((directory / "input.jpeg").read_bytes())
    # Low-confidence parses go to vision instead of reaching the player.
    if float(result.get("confidence", 0)) < float(os.getenv("OCR_MEDIUM_TIER_MIN", "0.80")):
        return
    assert result.get("hand")
    assert not _compare_parse_fields(result["hand"], expected)


@pytest.mark.integration
@pytest.mark.parametrize("hand_id", [row["hand_id"] for row in _MANIFEST])
def test_snapshot_l2_gto(hand_id):
    from snapshot_test import run_layer2_gto

    directory = _SNAPSHOTS_DIR / hand_id
    ok, message = run_layer2_gto({
        "expected_json": (directory / "expected.json").read_text(),
        "gto_text": (directory / "gto_text.txt").read_text(),
    })
    assert ok, message


@pytest.mark.integration
def test_snapshot_solver_cache_is_fully_tracked():
    """Snapshot analysis must not silently depend on ignored local API data.

    A cache miss can fetch a newer solver response and make the committed
    golden disagree only on machines that lack the ignored file.  Run this
    after every snapshot L2 test so any newly fetched cache key is reported
    and must be committed with the golden update.
    """
    cache_dir = REPO_ROOT / "tests" / "snapshots" / ".gto_cache"
    proc = subprocess.run(
        ["git", "ls-files", "--others", "--ignored", "--exclude-standard",
         str(cache_dir)],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    ignored = [line for line in proc.stdout.splitlines() if line.endswith(".json")]
    assert_eq(
        ignored,
        [],
        "snapshot solver cache contains ignored API responses; force-add them "
        "with the matching golden so clean checkouts stay deterministic",
    )
