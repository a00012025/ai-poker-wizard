"""Regression tests extracted from the legacy monolithic suite."""

import json

from regression_tests.harness import (
    REPO_ROOT,
    SCRIPTS_DIR,
    assert_eq,
    assert_in,
    assert_not_in,
    assert_true,
)

import pytest

pytestmark = pytest.mark.ocr


def test_h3967_hero_card_under_win_sticker_is_seven_diamonds():
    import cv2
    from ocr.classifier.infer import CardClassifier
    from ocr.table_parser import _classify_hero_crops

    crop = cv2.imread(str(SCRIPTS_DIR / 'test_fixtures' / 'h3967_hero_7d.png'))
    cards, confidence, _, _ = _classify_hero_crops([crop], CardClassifier())
    assert cards == ['7d']
    assert confidence >= 0.70


def test_h3967_effective_stack_uses_reconstructed_hero_binding():
    from ocr.n8_parser import _compute_effective_bb

    with open(SCRIPTS_DIR / 'test_fixtures' / 'h3967_effbb_input.json') as f:
        hand = json.load(f)
    effective, hero_start, _ = _compute_effective_bb(
        hand['columns'], hand['hero_stack'], hand['hero_position'],
        hand['stacks'], hand['named_stacks'],
    )
    assert hero_start == 39.7
    assert effective == 39.7


def test_h3974_bb_check_contests_sb_limp_depth():
    """BB's preflop check keeps SB's limp contested on later streets."""
    from ocr.n8_parser import _compute_effective_bb

    with open(SCRIPTS_DIR / 'test_fixtures' / 'h3974_effbb_input.json') as f:
        hand = json.load(f)
    effective, hero_start, _ = _compute_effective_bb(
        hand['columns'], hand['hero_stack'], hand['hero_position'],
        hand['stacks'], hand['named_stacks'],
    )
    assert hero_start == 12.1
    assert effective == 12.1

def test_board_unknown_suits_are_canonicalized_before_api():
    """Text parses must not leak unknown board suits like 5x to GTOW.



    Regression for a 422 on:
      board=5c7c9c5x after user wrote "579r ... turn 5".
    """
    from analyze_hand import _canonicalize_board_streets

    streets, notes = _canonicalize_board_streets([
        {"board": "579r", "actions": []},
        {"card": "5x", "actions": []},
    ])

    assert_eq(streets[0]["board"], "5c7d9h", "579r becomes legal rainbow flop")
    assert_eq(streets[1]["card"], "5s", "bare/unknown paired turn gets legal unused suit")
    full_board = streets[0]["board"] + streets[1]["card"]
    assert_not_in("x", full_board.lower(), "GTOW board params must never contain x")
    assert_in("579r → 5☘️7🔷9♥️", "; ".join(notes))
    assert_in("5x → 5♠️", "; ".join(notes))


def test_postflop_allin_resolution_preserves_sized_hero_backjam():
    """OCR: a sized hero all-in must not be collapsed onto villain's raise.

    Regression for H3442: Natural8 renders hero's back-jam as a yellow
    "Raise 16.4 BB" row plus a red "All-In" badge.  The same-side collapse
    correctly turns that into a sized hero All-In, but the final all-in
    attribution pass then treated every nameless All-In as a badge and
    attached it to BB's prior raise, fabricating "hero fold".
    """
    from ocr.panel_parser import _resolve_allin_attribution

    entries = [
        {"type": "opponent", "position": "BB", "action": "Check", "size": None},
        {"type": "hero", "position": "BB", "action": "Bet", "size": 1.8},
        {"type": "opponent", "position": "BB", "action": "Raise", "size": 4.8},
        {"type": "hero", "position": "BB", "action": "All-In", "size": 16.4},
        {"type": "opponent", "position": "BB", "action": "Fold", "size": None},
    ]

    resolved = _resolve_allin_attribution(entries)
    assert_eq([e["action"] for e in resolved],
              ["Check", "Bet", "Raise", "All-In", "Fold"])
    assert_eq(resolved[3]["type"], "hero")
    assert_eq(resolved[3]["size"], 16.4)
    assert_eq(resolved[4]["type"], "opponent")


def test_corner_ocr_does_not_override_confident_ace():
    """OCR: EasyOCR misreads the Ace corner glyph as '4' (H2878).

    The corner-OCR cross-check exists to rescue confident CNN face-card
    hallucinations (H3429: 2 read as K), but it must never let a corner '4'
    override a CNN that is certain the card is an Ace.
    """
    from ocr.table_parser import _corner_rank_overrides

    # H2878: CNN certain it's an Ace; corner OCR misreads it as '4'. Keep A.
    assert_true(not _corner_rank_overrides("A", 1.00, "4"),
                "corner '4' must not override a confident CNN Ace (H2878)")
    # H3429-style: CNN confidently hallucinated a face card; corner rescues it.
    assert_true(_corner_rank_overrides("K", 0.99, "2"),
                "corner OCR must still rescue a CNN face-card hallucination")
    # Ordinary disagreement still defers to the corner reading.
    assert_true(_corner_rank_overrides("Q", 0.80, "K"),
                "corner OCR should override a non-Ace CNN rank")


def test_corner_ocr_override_requires_cnn_top2_support():
    """OCR: corner OCR must not invent ranks absent from the CNN top-2.

    Precision-push regressions TM5867169951/TM5920473278/TM5962778472 had
    EasyOCR confidently read clean corners as A/4/4 while the CNN top-2 did
    not contain those ranks.  H3429 remains covered because the true 2 is the
    CNN runner-up under a WIN sticker.
    """
    from ocr.table_parser import _corner_rank_supported_by_cnn_top2

    assert_true(
        _corner_rank_supported_by_cnn_top2(
            "2", [("K", 0.985), ("2", 0.009)]
        ),
        "H3429-style corner rescue should stay enabled",
    )
    assert_true(
        not _corner_rank_supported_by_cnn_top2(
            "4", [("Q", 0.999), ("J", 0.0006)]
        ),
        "Q→4 EasyOCR hallucination must not override a strong CNN Q",
    )
    assert_true(
        not _corner_rank_supported_by_cnn_top2(
            "A", [("8", 0.862), ("3", 0.104)]
        ),
        "8→A EasyOCR hallucination must not override when A is absent top-2",
    )


def test_corner_ocr_can_rescue_low_conf_overlapped_card():
    """OCR: shifted corner OCR can rescue an overlapped low-confidence crop.

    TM5900728345's right hero card crop included the neighboring T♦ on the
    left edge; the CNN read 3♣ at low confidence while shifted corner OCR read
    the true 8 at 1.0.  This rescue must stay narrower than the false A/4
    corner reads guarded by the top-2-support test above.
    """
    from ocr.table_parser import _corner_rank_can_override

    assert_true(
        _corner_rank_can_override(
            cnn_rank="3",
            cnn_conf=0.765,
            corner_rank="8",
            corner_conf=1.0,
            rank_top2=[("3", 0.765), ("6", 0.074)],
        ),
        "low-confidence CNN + perfect shifted corner OCR should override",
    )
    assert_true(
        not _corner_rank_can_override(
            cnn_rank="8",
            cnn_conf=0.862,
            corner_rank="A",
            corner_conf=0.958,
            rank_top2=[("8", 0.862), ("3", 0.104)],
        ),
        "moderate-confidence CNN plus imperfect unsupported corner OCR is unsafe",
    )


def test_board_corner_override_blocks_confident_cnn_ace():
    """OCR: board corner OCR must not flip a confident CNN board rank.

    H2565: river A♥ — CNN A@0.91 — was overwritten by EasyOCR's Ace-glyph→"4"
    corner read (the naive "corner_conf >= 0.90" board rule had no CNN-support
    guard the hero path already used).  The bad board 4h then collided with the
    hero's correct 4h and conflict resolution rewrote the hero to Ah6d.  Block
    the override when the CNN is confident and the corner rank is absent from
    the CNN top-2; keep the WIN-sticker rescue when the CNN is unsure (verified
    zero-change across the 7,183-image corpus).
    """
    from ocr.table_parser import _board_corner_override_allowed

    # H2565: confident CNN Ace, corner "4" not in CNN top-2 → keep the CNN.
    assert_true(
        not _board_corner_override_allowed(
            cnn_rank="A", cnn_conf=0.908, corner_rank="4",
            corner_conf=0.942, rank_top2=[("A", 0.908), ("K", 0.091)],
        ),
        "corner '4' must not override a confident CNN board Ace (H2565)",
    )
    # WIN-sticker rescue: CNN near-random, corner confident → still override.
    assert_true(
        _board_corner_override_allowed(
            cnn_rank="4", cnn_conf=0.188, corner_rank="Q",
            corner_conf=0.942, rank_top2=[("4", 0.188), ("2", 0.163)],
        ),
        "low-confidence CNN board read must still defer to a clean corner",
    )
    # Corner rank present in the CNN top-2 → legitimate rescue, override stays.
    assert_true(
        _board_corner_override_allowed(
            cnn_rank="K", cnn_conf=0.985, corner_rank="2",
            corner_conf=0.95, rank_top2=[("K", 0.985), ("2", 0.009)],
        ),
        "corner rescue supported by the CNN top-2 must still override",
    )


def test_postflop_allin_resolution_still_attaches_sticker_only_badge():
    """OCR: sticker-only All-In fragments still belong to the prior raise.

    Regression coverage for H3441's opposite case: BB's all-in badge was
    OCR-classified as a nameless hero-looking red sticker.  With no size and
    no position, it is a badge for the immediately previous BB raise, not a
    separate hero jam.
    """
    from ocr.panel_parser import _resolve_allin_attribution

    entries = [
        {"type": "opponent", "position": "BB", "action": "Check", "size": None},
        {"type": "hero", "position": "BB", "action": "Bet", "size": 1.3},
        {"type": "opponent", "position": "BB", "action": "Raise", "size": 12.5},
        {"type": "hero", "position": None, "action": "All-In", "size": None},
        {"type": "opponent", "position": None, "action": "Fold", "size": None},
    ]

    resolved = _resolve_allin_attribution(entries)
    assert_eq([e["action"] for e in resolved],
              ["Check", "Bet", "All-In", "Fold"])
    assert_eq(resolved[2]["type"], "opponent")
    assert_eq(resolved[2]["size"], 12.5)
    assert_eq(resolved[3]["type"], "hero")


def test_dup_allin_badge_on_call_keeps_call_size():
    """OCR: a bare All-In badge on hero's own Call must keep the call size.

    H3462 river: villain bets 13.6, hero calls all-in for their last 6.8bb.
    N8 stamps a red "All-In" badge on the call sticker, which OCR splits into
    a trailing same-side All-In entry (size=None, no name). Dropping it keeps
    the 6.8 call so hero's starting stack reconstructs to ~19bb; without the
    drop the sizeless badge wipes hero_street and effective_bb collapsed
    19→12bb. The call stays a Call (hero called for less than the bet — not a
    jam); only bet/raise badges promote to All-In.
    """
    from ocr.panel_parser import _collapse_dup_allin_badge

    entries = [
        {"type": "hero", "position": None, "action": "Check", "size": None},
        {"type": "opponent", "position": "CO", "action": "Bet", "size": 13.6},
        {"type": "hero", "position": "BB", "action": "Call", "size": 6.8},
        {"type": "hero", "position": None, "action": "All-In", "size": None},
    ]

    cleaned = _collapse_dup_allin_badge(entries)
    assert_eq([e["action"] for e in cleaned], ["Check", "Bet", "Call"],
              "bare All-In badge dropped, call preserved")
    assert_eq(cleaned[2]["action"], "Call", "calling all-in stays a Call")
    assert_eq(cleaned[2]["size"], 6.8, "call size must survive")


def test_dup_allin_badge_on_bet_promotes_to_allin():
    """OCR: a bare All-In badge on a bet/raise promotes it to All-In (H2852).

    The badge sits on the same player's bet; dropping it but promoting the
    bet to All-In preserves both the wager size (for stack accounting) and
    the all-in label (for the summary).
    """
    from ocr.panel_parser import _collapse_dup_allin_badge

    entries = [
        {"type": "hero", "position": "BB", "action": "Bet", "size": 15.5},
        {"type": "hero", "position": None, "action": "All-In", "size": None},
    ]

    cleaned = _collapse_dup_allin_badge(entries)
    assert_eq([e["action"] for e in cleaned], ["All-In"],
              "badge dropped, bet promoted to All-In")
    assert_eq(cleaned[0]["size"], 15.5, "bet size must survive")


def _allin_badge_region(above_color):
    """Build a synthetic column region with a red All-In badge.

    The badge occupies rows [120:140]; the band the visual disambiguator
    reads (rows [98:116], just above the badge) is painted ``above_color``
    (BGR). Returns (region, group) ready for ``_classify_group``.
    """
    import numpy as np

    region = np.zeros((260, 160, 3), dtype=np.uint8)
    # Red All-In badge sticker (BGR) so _detect_entry_type reads "opponent".
    region[120:140, 60:140] = (40, 40, 200)
    # The sticker the badge sits on, read in the band above the badge.
    region[96:117, :] = above_color
    group = [{
        "text": "All-In", "center_x": 90, "center_y": 130,
        "x_min": 73, "y_min": 120, "x_max": 121, "y_max": 140,
    }]
    return region, group


def test_classify_group_keeps_opponent_allin_badge_over_white_sticker():
    """OCR: a bare All-In badge on villain's raise stays opponent (H3577).

    N8 stamps a red "All-In" badge on the *opponent's* raise sticker when
    villain shoves. The badge OCRs as its own nameless/sizeless entry that
    the HSV detector tags "opponent" (red ≠ yellow). The H2842 rule flipped
    every such bare badge to hero, fabricating a phantom hero shove (sized
    from the following call as villain_raise + call = 22.4 + 14.4 = 36.8)
    and pushing hero's real call onto the opponent. Reading the white
    sticker above the badge vetoes the flip so the badge folds onto
    villain's raise and hero's call survives.
    """
    from ocr.panel_parser import _classify_group

    # White (low-sat, high-value) sticker above => opponent's raise.
    region, group = _allin_badge_region(above_color=(220, 220, 220))
    entry = _classify_group(group, region)
    assert_eq(entry["action"], "All-In", "still an All-In entry")
    assert_eq(entry["type"], "opponent",
              "badge over white opponent sticker must stay opponent")


def test_classify_group_flips_bare_hero_allin_with_no_sticker_above():
    """OCR: a centered bare hero All-In with no sticker above flips to hero.

    Preserves H2842 — hero's own centered red All-In sticker has no white
    (or yellow) sticker rendered directly above it, so the visual read is
    inconclusive and the flip-to-hero default still applies.
    """
    from ocr.panel_parser import _classify_group

    # Dark band above (no opponent sticker) => inconclusive => flip to hero.
    region, group = _allin_badge_region(above_color=(0, 0, 0))
    entry = _classify_group(group, region)
    assert_eq(entry["action"], "All-In", "still an All-In entry")
    assert_eq(entry["type"], "hero",
              "a solo centered hero all-in must still flip to hero")


# ── Calling a villain all-in == committing (PR: fix/allin-call-deviation) ──
# H3459: SB shoves the turn ("Bet 17.1 / All-In"), hero calls.  The solver
# models a deeper 35bb world where 17.1 is just a big bet (Fold/Call/All-in),
# and the compact renderer flagged hero's call ❌ against "GTO建議 all-in".
# But facing a shove, Call and All-in are the same real action — both commit
# every chip to a showdown.  The fix tags the shove and merges its frequency
# into Call so the call is scored as a match, not a deviation.


def test_build_streets_tags_sized_allin():
    """OCR: a sized villain all-in keeps R{size} but is tagged ``allin``.

    The action code must stay ``R17.1`` so solver action-matching and golden
    snapshots are unchanged, while the explicit flag tells analyze_hand the
    bettor is committed (so a caller is calling an all-in, not facing a
    raisable bet). H3459 turn.
    """
    from ocr.n8_parser import _build_streets

    street_cols = [{
        "name": "Turn",
        "entries": [
            {"type": "opponent", "position": "SB", "action": "All-In", "size": 17.1},
            {"type": "hero", "position": None, "action": "Call", "size": 17.1},
        ],
    }]
    streets = _build_streets(
        street_cols, board_cards=["Qs", "Qd", "5d", "3c"],
        pos_order=["SB", "BTN"], hero_position="BTN",
        active_positions=["SB", "BTN"],
    )
    turn = streets[0]["actions"]
    assert_eq(turn[0]["action"], "R17.1", "sized all-in keeps absolute raise code")
    assert_eq(turn[0]["allin"], True, "villain all-in must be tagged")
    assert_eq(turn[1]["action"], "C", "hero call code unchanged")
    assert_true("allin" not in turn[1], "a plain call is not an all-in")


def test_build_streets_multiway_fold_not_attributed_to_the_bettor():
    """OCR: a multiway cold-caller's fold must not land on the bettor's seat.

    H3531 (3-way flop, hero CO vs SB vs BB): SB bets, BB folds, hero calls.
    N8's per-row reconciliation/order-inference tagged BB's fold to SB (the
    bettor), giving the impossible 'SB bet then SB fold'. That broke the
    multiway→HU collapse (flop_actions became R2-F instead of R2-C) and dropped
    every post-flop solver node. A fold can never belong to a seat that already
    acted this street; it must be reassigned to the first un-acted opponent.
    """
    from ocr.n8_parser import _build_streets

    street_cols = [{
        "name": "Flop",
        "entries": [
            {"type": "opponent", "position": "SB", "action": "Bet", "size": 3.6},
            # BB's fold whose badge was misread onto the bettor's SB seat.
            {"type": "opponent", "position": "SB", "action": "Fold"},
            {"type": "hero", "position": None, "action": "Call", "size": 3.6},
        ],
    }]
    streets = _build_streets(
        street_cols, board_cards=["Th", "2c", "6h"],
        pos_order=["UTG", "UTG+1", "MP", "MP1", "CO", "BTN", "SB", "BB"],
        hero_position="CO", active_positions=["CO", "SB", "BB"],
    )
    flop = streets[0]["actions"]
    assert_eq(flop[0]["position"], "SB", "the bettor stays SB")
    assert_eq(flop[1]["action"], "F", "second action is the fold")
    assert_eq(flop[1]["position"], "BB", "fold reassigned off the bettor to BB")
    assert_eq(flop[2]["position"], "CO", "hero call stays CO")


def test_effective_bb_opp_shove_called_uses_investment_not_misread_stack():
    """Opp shoves all-in, hero calls in full → eff_bb = opp's investment.

    H3514: BB (Gao zU) shoved 5.8bb on the river and hero (BTN) called. The
    BB's tiny remaining stack (~0) was OCR-misread as the 18.9bb pot chips,
    so the name/heuristic branch produced effective_bb ≈ 27-29bb. When the
    last action is hero's call covering an explicit opponent all-in, the
    opponent is committed (display ≈ 0) so their starting stack must come
    from their total investment (opp_perm), giving the real ~8.8bb effective.
    """
    from ocr.n8_parser import _compute_effective_bb

    columns = [
        {"name": "Blinds (Ante)", "pot": None, "entries": [
            {"type": "opp", "action": "sb", "size": 0.5, "player_name": "LetmeinAA"},
            {"type": "opp", "action": "bb", "size": 1.0, "player_name": "Gao zU"},
        ]},
        {"name": "Pre-Flop", "pot": 2.3, "entries": [
            {"type": "opp", "action": "fold", "player_name": "BboySheep"},
            {"type": "opp", "action": "fold", "player_name": "alpaca"},
            {"type": "opp", "action": "fold", "player_name": "Luv2crush"},
            {"type": "opp", "action": "fold", "player_name": "JYNY"},
            {"type": "hero", "action": "raise", "size": 2.0, "player_name": "cbd191320"},
            {"type": "opp", "action": "fold", "player_name": "LetmeinAA"},
            {"type": "opp", "action": "call", "size": 1.0, "player_name": "Gao zU"},
        ]},
        {"name": "Flop", "pot": 5.3, "entries": [
            {"type": "opp", "action": "check", "player_name": "Gao zU"},
            {"type": "hero", "action": "check", "player_name": "cbd191320"},
        ]},
        {"name": "Turn", "pot": 5.3, "entries": [
            {"type": "opp", "action": "bet", "size": 1.0, "player_name": "Gao zU"},
            {"type": "hero", "action": "call", "size": 1.0, "player_name": "cbd191320"},
        ]},
        {"name": "River", "pot": 7.3, "entries": [
            {"type": "opp", "action": "all-in", "size": 5.8, "player_name": "Gao zU"},
            {"type": "hero", "action": "call", "size": 5.8, "player_name": "cbd191320"},
        ]},
    ]
    named_stacks = [
        {"name": "Gao zU", "stack": 18.9},   # MISREAD: pot chips, really ~0
        {"name": "cbd191320", "stack": 25.9},
    ]
    eff, hero_start, _conf = _compute_effective_bb(
        columns, 25.9, "BTN",
        [20.2, 15.4, 18.9, 18.8, 19.1, 55.4, 25.9], named_stacks)
    assert_eq(hero_start, 34.7, "hero starting stack = display 25.9 + invested 8.8")
    assert_eq(eff, 8.8, "eff_bb = BB's full investment (all-in), not misread stack")


@pytest.fixture(scope="module")
def effbb_hands():
    """Decode the evaluation corpus once. The parser only reads these inputs."""
    with (REPO_ROOT / "data/effbb_cache/cache.jsonl").open(encoding="utf-8") as cache:
        hands = (json.loads(line) for line in cache if line.strip())
        return {hand["hand_id"]: hand for hand in hands}


def _effbb(hand):
    from ocr.n8_parser import _compute_effective_bb

    inputs = hand["inputs"]
    return _compute_effective_bb(
        inputs["columns"], inputs["hero_stack"], inputs["hero_position"],
        inputs["stacks"], inputs["named_stacks"],
    )


@pytest.mark.parametrize("hid", [
    "TM5896148353",  # deeply invested hero
    "TM5863067852", "TM5863068088",  # walkover, short seat behind
    "TM5863568780", "TM5863569012",  # unnamed villain located by geometry
    "TM5866911989",  # all-in hero reconstructed from commitments
    "TM5862908042", "TM5863067726", "TM5863067671",  # clean gate passes
    "TM5863575308", "TM5875127705",  # unnamed hero and missing blind credit
    "TM5879715175", "TM5887364784",  # called-shove floor
    "TM5866773503", "TM5873598400", "TM5867329780",  # preflop seats behind
    "TM5866747832", "TM5919864376", "TM5896802248",  # named short seat behind jam
    "TM5866594919",  # misread folder cannot cap hero's uncalled jam
    "TM5963779172", "TM5920068321",  # displayed zero without engine confirmation
])
def test_effbb_matches_solver_bucket(effbb_hands, hid):
    from effbb_metrics import bucket_match

    hand = effbb_hands[hid]
    eff, _, _ = _effbb(hand)
    assert bucket_match(eff, hand["gt"]["effective_bb"])


@pytest.mark.parametrize("hid", ["TM5875510185", "TM5873208901", "TM5863941844"])
def test_effbb_abstain_or_correct_on_divergence(effbb_hands, hid):
    from effbb_metrics import bucket_match

    hand = effbb_hands[hid]
    eff, _, _ = _effbb(hand)
    assert eff is None or bucket_match(eff, hand["gt"]["effective_bb"])


@pytest.mark.parametrize("hid", ["TM5875533783", "TM5875583251"])
def test_effbb_overcompute_bounded(effbb_hands, hid):
    hand = effbb_hands[hid]
    eff, _, _ = _effbb(hand)
    assert eff is None or eff <= max(hand["gt"]["stacks_bb"]) * 1.1


def test_effbb_allin_legality_guard(effbb_hands):
    # Hero bets 9bb and folds. An OCR "All-In 1.0" cannot be a legal raise.
    eff, _, _ = _effbb(effbb_hands["TM5878838751"])
    assert eff is None or eff >= 5


@pytest.mark.parametrize("hid, bucket", [
    ("TM5867671391", 30),  # shortest live caller in a multiway pot
    ("TM5863067496", 20),  # uncalled villain shove
])
def test_effbb_shortest_active_opponent(effbb_hands, hid, bucket):
    from effbb_metrics import depth_bucket

    eff, _, _ = _effbb(effbb_hands[hid])
    assert depth_bucket(eff) == bucket


def test_effbb_consensus_resolves_shorter_opener(effbb_hands):
    from effbb_metrics import depth_bucket

    eff, _, confidence = _effbb(effbb_hands["TM5862907992"])
    assert depth_bucket(eff) == 17
    assert confidence >= 0.7


@pytest.mark.parametrize("hid", ["TM5864409682", "TM5866699022"])
def test_effbb_unresolved_layout_straddle_abstains(effbb_hands, hid):
    eff, _, confidence = _effbb(effbb_hands[hid])
    assert eff is None
    assert confidence < 0.7


def test_effbb_structural_gate_blocks_misread_limper(effbb_hands, monkeypatch):
    from effbb_metrics import bucket_match
    from ocr import n8_parser

    hand = effbb_hands["TM5863067607"]
    assert _effbb(hand)[0] is None
    monkeypatch.setattr(n8_parser, "_EFFBB_STRUCTURAL_GATE", False)
    eff, _, _ = _effbb(hand)
    assert eff is not None and not bucket_match(eff, hand["gt"]["effective_bb"])


def test_effbb_precision_and_coverage(effbb_hands, monkeypatch):
    """Evaluate each active hand once per gate setting, including zero stacks."""
    from effbb_metrics import hero_folded_preflop, bucket_match
    from ocr import n8_parser

    active = [
        hand for hand in effbb_hands.values()
        if "inputs" in hand and ((hand.get("gt") or {}).get("effective_bb") or 0) >= 1
        and hero_folded_preflop(hand["gt"]) is False
    ]

    def emitted():
        for hand in active:
            eff, _, confidence = _effbb(hand)
            if eff is not None:
                yield confidence, hand["inputs"]["hero_stack"], bucket_match(
                    eff, hand["gt"]["effective_bb"]
                )

    def precision(rows):
        return 100 * sum(correct for _, _, correct in rows) / len(rows)

    gated = list(emitted())
    monkeypatch.setattr(n8_parser, "_EFFBB_STRUCTURAL_GATE", False)
    baseline = list(emitted())
    coverage = 100 * len(gated) / len(active)
    assert len(gated) < len(baseline)
    assert 64 <= coverage <= 80
    assert 73 <= precision(gated) <= 84
    assert precision(gated) >= precision(baseline) + 1.5

    # Confidence bands should trade coverage for precision.
    mid = [row for row in gated if row[0] >= 0.7]
    high = [row for row in gated if row[0] >= 0.9]
    assert len(high) < len(gated)
    assert precision(mid) >= precision(gated) - 0.5
    assert precision(high) >= precision(mid) - 0.5
    assert precision(high) >= precision(gated) + 1
    assert precision([row for row in gated if row[1] is not None and row[1] <= 0.6]) >= 88


def test_effbb_calibration_features(effbb_hands):
    from ocr.n8_parser import _effbb_last_features

    _effbb(effbb_hands["TM5862908042"])
    assert {
        "confidence", "engine_agrees", "engine_disagrees", "binding_geometry_only",
        "method_straddle", "hero_stack_near_zero", "boundary_dist", "decision_class",
        "n_relevant_opp", "pot_residual", "n_layouts", "layout_buckets",
        "chip_consistent", "chip_repair_found", "chip_residual",
    } <= _effbb_last_features().keys()

    # A hand resolved preflop also has a concrete conservation verdict.
    _effbb(effbb_hands["TM5863485159"])
    features = _effbb_last_features()
    assert isinstance(features["chip_consistent"], bool)
    assert features["chip_residual"] is not None


def test_effbb_bucket_boundary_distance():
    from ocr.n8_parser import _bucket_boundary_distance

    assert _bucket_boundary_distance(27.6) < 0.02  # near the 25/30 boundary
    assert _bucket_boundary_distance(30.0) > 0.05


def test_effbb_layouts_cover_every_position(effbb_hands):
    from ocr import n8_parser as parser

    inputs = effbb_hands["TM5862907992"]["inputs"]
    players = parser._infer_num_players(inputs["columns"], inputs["named_stacks"])
    layouts = parser._enumerate_layouts(
        inputs["named_stacks"], parser._panel_position_names(inputs["columns"]),
        inputs["hero_position"], players, margin=99, max_k=8,
    )
    assert 1 <= len(layouts) <= 8
    for layout in layouts:
        assert inputs["hero_position"] in layout
        assert set(layout) == set(parser.POSITION_ORDERS[players])


def test_engine_infer_blinds():
    """Engine infers SB=0.5/BB=1.0 and a BB-ante from the preflop pot."""
    from ocr import effbb_engine as eng
    sb, bb, ante, ok = eng.infer_blinds(1.5, 6)   # no ante
    assert_eq((sb, bb), (0.5, 1.0)); assert_true(ok and ante == 0.0)
    sb, bb, ante, ok = eng.infer_blinds(2.4, 6)   # 0.9 BB-ante
    assert_true(ok and abs(ante - 0.9) < 0.01, f"ante={ante}")
    _sb, _bb, _ante, ok2 = eng.infer_blinds(99.0, 6)  # absurd → not ok
    assert_true(not ok2, "absurd preflop pot should not reconcile")


def test_engine_action_order_assignment_preflop():
    """Engine assigns positions by legal action order, not player_name."""
    from ocr import effbb_engine as eng
    # 6-max, hero HJ opens, folds through. Rows are in UTG-first order.
    streets = {"preflop": [
        {"type": "opponent", "action": "Fold", "player_name": "x", "position": "LJ"},
        {"type": "hero", "action": "Raise", "size": 2.0, "position": "HJ"},
        {"type": "opponent", "action": "Fold", "player_name": "y", "position": "CO"},
        {"type": "opponent", "action": "Fold", "player_name": "z", "position": "BTN"},
        {"type": "opponent", "action": "Fold", "player_name": "w", "position": "SB"},
    ]}
    assigned = eng.assign_positions(
        eng.normalize_streets(streets, "HJ"), 6, "HJ")
    by = {(a.position, a.action) for a in assigned}
    assert_in(("HJ", "raise"), by)
    assert_in(("LJ", "fold"), by)
    assert_in(("SB", "fold"), by)


def _engine_result(hand):
    from ocr import effbb_engine
    from ocr.n8_parser import _engine_streets

    inputs = hand["inputs"]
    streets, pot = _engine_streets(inputs["columns"])
    return effbb_engine.analyze(
        streets, hand["gt"]["num_players"], inputs["hero_position"], pot.get("preflop")
    )


@pytest.mark.parametrize("hid", ["TM5863067496", "TM5880480237"])
def test_engine_shove_ceiling_includes_prior_contributions(effbb_hands, hid):
    from effbb_metrics import bucket_match

    hand = effbb_hands[hid]
    result = _engine_result(hand)
    assert result.rule == "M1"
    assert bucket_match(result.rule_ceiling, hand["gt"]["effective_bb"])


@pytest.mark.parametrize("hid", ["TM5863067852", "TM5863068088"])
def test_engine_walkover_binds_on_seats_behind(effbb_hands, hid):
    from position_constants import POSITION_ORDERS

    hand = effbb_hands[hid]
    order = POSITION_ORDERS[hand["gt"]["num_players"]]
    hero_index = order.index(hand["inputs"]["hero_position"])
    result = _engine_result(hand)
    assert result.rule == "M2"
    assert "BB" in result.relevant_opponents
    assert sorted(result.relevant_opponents) == sorted(order[hero_index + 1:])


def test_engine_multiway_live_set(effbb_hands):
    result = _engine_result(effbb_hands["TM5863067607"])
    assert result.rule == "M3"
    assert result.relevant_opponents == ["SB"]

    # CO called after hero opened and stayed live through the river.
    opponents = _engine_result(effbb_hands["TM5873208532"]).relevant_opponents
    assert "CO" in opponents
    assert set(opponents).isdisjoint({"UTG", "HJ", "BTN", "SB", "BB"})


def test_engine_hu_postflop_order_bb_first():
    """HU (2-handed) postflop the BB acts FIRST (carry-over fix). Preflop the
    SB/BTN acts first; postflop the order flips to ['BB','SB']."""
    from ocr import effbb_engine as eng
    assert_eq(eng._postflop_order(["SB", "BB"], 2), ["BB", "SB"])
    # 3+ handed is unchanged: blinds (SB) lead postflop.
    assert_eq(eng._postflop_order(["LJ", "HJ", "CO", "BTN", "SB", "BB"], 6)[0],
              "SB")


def test_collapse_allin_into_call_merges_shove_frequency():
    """A call facing a shove matches the GTO commit, not a phantom raise.

    With the solver offering Fold 8% / Call 7% / All-in 85% (H3459 turn for
    99), merging the all-in line into Call yields Call 92% / Fold 8%, so the
    top action becomes Call — hero's call is no longer a deviation.
    """
    from analyze_hand import _collapse_allin_into_call

    display_sol = {
        "action_solutions": [
            {"action": {"code": "F"}},
            {"action": {"code": "C"}},
            {"action": {"code": "R27.2", "allin": True}},
        ]
    }
    af = {"F": 0.08, "C": 0.07, "R27.2": 0.85}
    merged = _collapse_allin_into_call(af, display_sol)
    assert_eq(round(merged["C"], 2), 0.92, "call absorbs the all-in frequency")
    assert_eq(round(merged["F"], 2), 0.08, "fold frequency preserved")
    assert_true("R27.2" not in merged, "all-in code folded into call")
    assert_eq(max(merged, key=merged.get), "C", "call is now the top action")


def test_collapse_allin_into_call_noop_without_allin_option():
    """When no solver action is an all-in, frequencies are untouched."""
    from analyze_hand import _collapse_allin_into_call

    display_sol = {
        "action_solutions": [
            {"action": {"code": "X"}},
            {"action": {"code": "R5"}},
        ]
    }
    af = {"X": 0.6, "R5": 0.4}
    assert_eq(_collapse_allin_into_call(af, display_sol), af)


def test_find_action_by_pot_pct_preserves_near_shove_allin():
    """A near-shove opening bet snaps to all-in, not a pot-fraction bucket.

    The solver models a small pot (24.8) but the real multiway pot is inflated
    (60) by dead money from folded cold-callers. Hero shoves ~40bb into a
    43.5bb effective stack. Pure pot-ratio matching computes a 16.5 solver bet
    and snaps to the 1/2-pot bucket (R12.4) — wrong. The all-in guard recognises
    the bet is within 15% of the stack and keeps RAI. Same guard already proven
    in gtow_action_resolver._resolve_one_raise; now shared in the matcher.
    """
    from analyze_hand import _find_action_by_pot_pct

    available = [
        {"action": {"code": "X", "betsize": 0, "betsize_by_pot": 0}},
        {"action": {"code": "R6.2", "betsize": 6.2, "betsize_by_pot": 0.25}},
        {"action": {"code": "R12.4", "betsize": 12.4, "betsize_by_pot": 0.5}},
        {"action": {"code": "RAI", "betsize": 43.5, "betsize_by_pot": 1.754,
                    "allin": True}},
    ]
    code = _find_action_by_pot_pct(available, bet_size=40.0, actual_pot=60.0)
    assert_eq(code, "RAI", "near-shove must keep all-in, not snap to 1/2-pot")


def test_find_action_by_pot_pct_normal_bet_unaffected_by_allin_guard():
    """A genuine pot-fraction bet is unchanged by the all-in guard.

    Hero bets 6.2bb (1/4 pot) into the same tree; nowhere near the 43.5 stack,
    so the guard must not fire and pot-ratio matching still selects R6.2.
    """
    from analyze_hand import _find_action_by_pot_pct

    available = [
        {"action": {"code": "X", "betsize": 0, "betsize_by_pot": 0}},
        {"action": {"code": "R6.2", "betsize": 6.2, "betsize_by_pot": 0.25}},
        {"action": {"code": "R12.4", "betsize": 12.4, "betsize_by_pot": 0.5}},
        {"action": {"code": "RAI", "betsize": 43.5, "betsize_by_pot": 1.754,
                    "allin": True}},
    ]
    code = _find_action_by_pot_pct(available, bet_size=6.2, actual_pot=24.8)
    assert_eq(code, "R6.2", "quarter-pot bet must not be hijacked by all-in guard")


# ── Visual All-In badge attribution (PR: fix/allin-visual-attribution) ──
#
# The red "All-In" sticker carries no name/position/size, so sequence rules
# alone must guess whether a bare badge belongs to the prior raiser (a badge)
# or is a standalone jam by the other player. N8 paints the red badge directly
# on the all-in player's bet/raise sticker, so the rendered color just *above*
# the red badge reveals whose sticker it sits on: yellow=hero, white=opponent.
# Empirically (H3441/H3442 flop crops) the separation is clean (>0.7 vs 0.0).


def _hsv_strip(h, s, v, rows, cols):
    """Build a solid BGR strip from one HSV color (test fixture helper)."""
    import cv2
    import numpy as np
    hsv = np.full((rows, cols, 3), (h, s, v), np.uint8)
    return cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)


def _region_with_band_above(badge_bbox, band_hsv, region_shape=(360, 174)):
    """Synthetic column region: dark everywhere, a colored sticker band just
    above the All-In badge, and a red badge in the badge bbox itself."""
    import numpy as np
    x_min, y_min, x_max, y_max = badge_bbox
    region = np.zeros((region_shape[0], region_shape[1], 3), np.uint8)
    # Sticker band above the badge top (the helper samples y_min-22 .. y_min-4).
    by1, by2 = max(0, y_min - 24), max(0, y_min - 2)
    if by2 > by1:
        region[by1:by2, x_min:x_max] = _hsv_strip(*band_hsv, by2 - by1, x_max - x_min)
    # Red badge in the badge's own row.
    region[y_min:y_max, x_min:x_max] = _hsv_strip(0, 220, 200, y_max - y_min, x_max - x_min)
    return region


_HERO_BAND = (30, 200, 220)       # gold/yellow hero sticker
_OPP_BAND = (0, 12, 235)          # near-white opponent sticker


def test_visual_allin_owner_reads_hero_from_yellow_band_above():
    """Yellow sticker above the red badge => hero owns the All-In."""
    from ocr.panel_parser import _infer_allin_badge_owner
    bbox = (75, 280, 125, 300)
    region = _region_with_band_above(bbox, _HERO_BAND)
    entry = {"action": "All-In", "size": None, "_bbox": bbox}
    owner, conf, evidence = _infer_allin_badge_owner(entry, region)
    assert_eq(owner, "hero", f"evidence={evidence}")
    assert_true(conf >= 0.55, f"expected high confidence, got {conf}")


def test_visual_allin_owner_reads_opponent_from_white_band_above():
    """White sticker above the red badge => opponent owns the All-In (H3441)."""
    from ocr.panel_parser import _infer_allin_badge_owner
    bbox = (75, 280, 125, 300)
    region = _region_with_band_above(bbox, _OPP_BAND)
    entry = {"action": "All-In", "size": None, "_bbox": bbox}
    owner, conf, evidence = _infer_allin_badge_owner(entry, region)
    assert_eq(owner, "opponent", f"evidence={evidence}")
    assert_true(conf >= 0.55, f"expected high confidence, got {conf}")


def test_visual_allin_owner_abstains_when_inconclusive():
    """No clear sticker color above or below => no opinion (fall back to rules)."""
    import numpy as np
    from ocr.panel_parser import _infer_allin_badge_owner
    bbox = (75, 280, 125, 300)
    # All dark except a pure-red badge row — nothing to read color from.
    region = np.zeros((360, 174, 3), np.uint8)
    region[280:300, 75:125] = _hsv_strip(0, 220, 200, 20, 50)
    entry = {"action": "All-In", "size": None, "_bbox": bbox}
    owner, conf, evidence = _infer_allin_badge_owner(entry, region)
    assert_eq(owner, None, f"evidence={evidence}")


def test_visual_allin_owner_requires_bbox_metadata():
    """Without _bbox metadata the helper abstains (backward-compatible)."""
    import numpy as np
    from ocr.panel_parser import _infer_allin_badge_owner
    region = np.zeros((360, 174, 3), np.uint8)
    owner, conf, evidence = _infer_allin_badge_owner({"action": "All-In"}, region)
    assert_eq(owner, None)


def test_visual_attribution_keeps_sticker_only_hero_jam():
    """Hardening: a sticker-only (sizeless) All-In after an opponent raise is
    KEPT as a hero jam when the sticker above is yellow — sequence rules alone
    would have collapsed it into an opponent all-in.

    This is the gap visual attribution closes: when hero's back-jam size fails
    to OCR, the bare badge looks identical to an opponent all-in badge to the
    sequence rules. The rendered yellow sticker disambiguates it.
    """
    from ocr.panel_parser import _resolve_allin_attribution
    bbox = (60, 290, 130, 312)
    region = _region_with_band_above(bbox, _HERO_BAND, region_shape=(360, 174))
    entries = [
        {"type": "opponent", "position": "BB", "action": "Check", "size": None},
        {"type": "hero", "position": "BB", "action": "Bet", "size": 1.3},
        {"type": "opponent", "position": "BB", "action": "Raise", "size": 12.5},
        {"type": "hero", "position": None, "action": "All-In", "size": None, "_bbox": bbox},
        {"type": "opponent", "position": None, "action": "Fold", "size": None},
    ]
    resolved = _resolve_allin_attribution(entries, column_region=region)
    assert_eq([e["action"] for e in resolved],
              ["Check", "Bet", "Raise", "All-In", "Fold"],
              "hero jam must survive (not collapse onto villain's raise)")
    assert_eq(resolved[2]["action"], "Raise", "villain's raise must stay a raise")
    assert_eq(resolved[3]["type"], "hero", "the All-In belongs to hero")


def test_visual_attribution_collapses_opponent_badge():
    """A sticker-only All-In after an opponent raise with a WHITE sticker above
    is the opponent's all-in badge — collapse it onto their raise (H3441).
    Visual agrees with the existing sequence rule here, so behavior is unchanged.
    """
    from ocr.panel_parser import _resolve_allin_attribution
    bbox = (60, 290, 130, 312)
    region = _region_with_band_above(bbox, _OPP_BAND, region_shape=(360, 174))
    entries = [
        {"type": "opponent", "position": "BB", "action": "Check", "size": None},
        {"type": "hero", "position": "BB", "action": "Bet", "size": 1.3},
        {"type": "opponent", "position": "BB", "action": "Raise", "size": 12.5},
        {"type": "hero", "position": None, "action": "All-In", "size": None, "_bbox": bbox},
        {"type": "opponent", "position": None, "action": "Fold", "size": None},
    ]
    resolved = _resolve_allin_attribution(entries, column_region=region)
    assert_eq([e["action"] for e in resolved],
              ["Check", "Bet", "All-In", "Fold"],
              "opponent's all-in badge must collapse onto their raise")
    assert_eq(resolved[2]["type"], "opponent")
    assert_eq(resolved[2]["size"], 12.5)


@pytest.mark.parametrize("expected, actual, matches", [
    ("EV: 7.57bb\nFold: 42.0%", "EV: 7.57bb\nFold: 42.0%", True),
    ("  EV: 7.57bb | Equity: 64.2%", "  EV: 7.56bb | Equity: 64.2%", True),
    ("  Fold: 42.0%（22 combos）", "  Fold: 42.2%（22 combos）", True),
    ("EV: 7.57bb", "EV: 7.70bb", False),
    ("Fold: 42.0%", "Fold: 43.0%", False),
    ("Fold: 42.0%（22 combos）", "Fold: 42.2%（23 combos）", False),
    ("  Fold: 42.0%（22 combos）", "  Call: 42.0%（22 combos）", False),
    ("a\nb", "a\nb\nc", False),
])
def test_gto_text_compare(expected, actual, matches):
    """Allow small EV/frequency drift while preserving counts, actions and lines."""
    from gto_text_compare import gto_text_matches

    ok, message = gto_text_matches(expected, actual)
    assert ok == matches, message


def test_snapshot_cli_uses_the_same_hermetic_cache_as_regressions():
    """H2494 regression: snapshot golden updates used the root ``.gto_cache``
    while the regression harness read ``tests/snapshots/.gto_cache``. The two
    caches held different solver responses (57% vs 68%), so a freshly updated
    golden failed deterministically in the full suite."""
    import analyze_hand
    import gto_cache
    import snapshot_test

    original = analyze_hand.analyze_hand_full
    original_dir = gto_cache._CACHE_DIR
    try:
        analyze_hand.analyze_hand_full = lambda _hand: {
            "cache_dir": str(gto_cache._CACHE_DIR)
        }
        result = snapshot_test._analyze_snapshot_hand({})
        expected = REPO_ROOT / "tests" / "snapshots" / ".gto_cache"
        assert_eq(result["cache_dir"], str(expected))
        assert_eq(gto_cache._CACHE_DIR, original_dir,
                  "snapshot cache override must be restored")
    finally:
        analyze_hand.analyze_hand_full = original
        gto_cache._CACHE_DIR = original_dir
        gto_cache._mem.clear()


def test_ev_comparison_suppresses_gto_mixed_taken_action():
    """Formatter: do not show EV loss for a solver-approved mixed action.

    Regression for H3441: exact-combo terminal call EV was numerically high,
    but solver strategy folded the combo 93%.  A fold at 93% frequency is not
    an EV-loss punt and must not produce "EV 損失 -5.7bb".
    """
    from gto_formatter import combo_index_for_hand, format_ev_comparison

    combo_idx = combo_index_for_hand("6d6h")
    range_arr = [0.0] * 1326
    range_arr[combo_idx] = 0.1056
    fold_strategy = [0.0] * 1326
    call_strategy = [0.0] * 1326
    fold_evs = [0.0] * 1326
    call_evs = [0.0] * 1326
    fold_strategy[combo_idx] = 0.933
    call_strategy[combo_idx] = 0.067
    call_evs[combo_idx] = 5.65

    solution = {
        "game": {"board": "2c8sJs", "current_street": {"type": "flop"}},
        "players_info": [{
            "player": {"position": "LJ"},
            "range": range_arr,
            "simple_hand_counters": {},
        }],
        "action_solutions": [
            {"action": {"code": "F", "allin": False, "type": "FOLD"},
             "strategy": fold_strategy, "evs": fold_evs},
            {"action": {"code": "C", "allin": True, "type": "CALL", "betsize": "12.000"},
             "strategy": call_strategy, "evs": call_evs},
        ],
    }

    note = format_ev_comparison(
        solution, "F", "66", "LJ", is_preflop=False, combo_idx=combo_idx
    )
    assert_true(note is None, f"GTO-approved fold should not show EV loss: {note}")
