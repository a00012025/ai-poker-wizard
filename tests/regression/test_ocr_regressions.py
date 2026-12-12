"""Regression tests extracted from the legacy monolithic suite."""

import json

from tests.regression.harness import REPO_ROOT, FIXTURES_DIR

import pytest

pytestmark = pytest.mark.ocr


@pytest.mark.parametrize("fixture,expected", [
    ("h3967", "7d"), ("h2810", "Qc"), ("h2810", "Js"), ("h2829", "Qc"),
    ("h3473", "Jc"),  # $1.25 bounty above a folded card
])
@pytest.mark.integration
def test_hero_card_with_overlay(fixture, expected):
    import cv2
    from src.ocr.classifier.infer import CardClassifier
    from src.ocr.hero_cards import _classify_hero_crops

    crop = cv2.imread(str(FIXTURES_DIR / f"{fixture}_hero_{expected.lower()}.png"))
    cards, confidence, _, _ = _classify_hero_crops([crop], CardClassifier())
    assert cards == [expected]
    assert confidence >= 0.70


@pytest.mark.parametrize("fixture,expected", [
    ("h3967", 39.7),  # reconstructed hero stack binds
    ("h3974", 12.1),  # BB check keeps the SB limp contested
])
def test_effective_stack_matches_reconstructed_hero(fixture, expected):
    from src.ocr.effbb import _compute_effective_bb

    path = FIXTURES_DIR / f"{fixture}_effbb_input.json"
    hand = json.loads(path.read_text())
    effective, hero_start, _ = _compute_effective_bb(
        hand["columns"], hand["hero_stack"], hand["hero_position"],
        hand["stacks"], hand["named_stacks"],
    )
    assert effective == hero_start == expected


def test_board_unknown_suits_are_canonicalized_before_api():
    """GTOW rejects an unknown turn suit even when the flop was rainbow."""
    from src.hands.input import _canonicalize_board_streets

    streets, notes = _canonicalize_board_streets([
        {"board": "579r", "actions": []},
        {"card": "5x", "actions": []},
    ])
    assert streets[0]["board"] == "5c7d9h"
    assert streets[1]["card"] == "5s"
    assert all(any(token in note for note in notes) for token in ("579r", "5x"))


@pytest.mark.parametrize("board,top2,corner,confidence,override", [
    # Hero: reject Ace glyph confusion even with CNN support (H2878).
    (False, [("A", 1.00), ("4", 0.0)], "4", 1.0, False),
    (False, [("K", 0.985), ("2", 0.009)], "2", 0.99, True),  # H3429
    (False, [("Q", 0.80), ("K", 0.15)], "K", 0.99, True),
    (False, [("Q", 0.999), ("J", 0.0006)], "4", 1.0, False),
    (False, [("8", 0.862), ("3", 0.104)], "A", 0.958, False),
    (False, [("3", 0.765), ("6", 0.074)], "8", 1.0, True),  # overlapped crop
    # Board: a false 4h on the river also corrupted the hero hand (H2565).
    (True, [("A", 0.908), ("K", 0.091)], "4", 0.942, False),
    (True, [("4", 0.188), ("2", 0.163)], "Q", 0.942, True),
    (True, [("K", 0.985), ("2", 0.009)], "2", 0.95, True),
])
def test_corner_rank_override(board, top2, corner, confidence, override):
    from src.ocr.card_rank import _board_corner_override_allowed, _corner_rank_can_override

    decide = _board_corner_override_allowed if board else _corner_rank_can_override
    assert decide(
        cnn_rank=top2[0][0], cnn_conf=top2[0][1],
        corner_rank=corner, corner_conf=confidence, rank_top2=top2,
    ) is override


@pytest.mark.parametrize("action,size,expected", [
    ("Call", 6.8, "Call"),  # H3462: hero called for less
    ("Bet", 15.5, "All-In"),  # H2852: badge promotes the sized bet
])
def test_dup_allin_badge_preserves_commitment(action, size, expected):
    from src.ocr.panel_parser import _collapse_dup_allin_badge

    previous = [
        {"type": "hero", "position": None, "action": "Check", "size": None},
        {"type": "opponent", "position": "CO", "action": "Bet", "size": 13.6},
    ] if action == "Call" else []
    entries = previous + [
        {"type": "hero", "position": "BB", "action": action, "size": size},
        {"type": "hero", "position": None, "action": "All-In", "size": None},
    ]
    cleaned = _collapse_dup_allin_badge(entries)
    assert cleaned[:-1] == previous
    assert (cleaned[-1]["action"], cleaned[-1]["size"]) == (expected, size)


@pytest.mark.parametrize("above,owner", [(220, "opponent"), (0, "hero")])
def test_centered_allin_badge_owner(above, owner):
    """H3577 and H2842 differ only by the white sticker above the badge."""
    import numpy as np
    from src.ocr.panel_parser import _classify_group

    region = np.zeros((260, 160, 3), dtype=np.uint8)
    region[120:140, 60:140] = (40, 40, 200)
    region[96:117, :] = above
    group = [{
        "text": "All-In", "center_x": 90, "center_y": 130,
        "x_min": 73, "y_min": 120, "x_max": 121, "y_max": 140,
    }]
    entry = _classify_group(group, region)
    assert (entry["action"], entry["type"]) == ("All-In", owner)


def test_build_streets_tags_sized_allin():
    """OCR: a sized villain all-in keeps R{size} but is tagged ``allin``.

    The action code must stay ``R17.1`` so solver action-matching and golden
    snapshots are unchanged, while the explicit flag tells analyze_hand the
    bettor is committed (so a caller is calling an all-in, not facing a
    raisable bet). H3459 turn.
    """
    from src.ocr.n8_actions import _build_streets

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
    assert turn[0]["action"] == "R17.1", "sized all-in keeps absolute raise code"
    assert turn[0]["allin"] == True, "villain all-in must be tagged"
    assert turn[1]["action"] == "C", "hero call code unchanged"
    assert "allin" not in turn[1], "a plain call is not an all-in"


def test_build_streets_multiway_fold_not_attributed_to_the_bettor():
    """OCR: a multiway cold-caller's fold must not land on the bettor's seat.

    H3531 (3-way flop, hero CO vs SB vs BB): SB bets, BB folds, hero calls.
    N8's per-row reconciliation/order-inference tagged BB's fold to SB (the
    bettor), giving the impossible 'SB bet then SB fold'. That broke the
    multiway→HU collapse (flop_actions became R2-F instead of R2-C) and dropped
    every post-flop solver node. A fold can never belong to a seat that already
    acted this street; it must be reassigned to the first un-acted opponent.
    """
    from src.ocr.n8_actions import _build_streets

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
    assert flop[0]["position"] == "SB", "the bettor stays SB"
    assert flop[1]["action"] == "F", "second action is the fold"
    assert flop[1]["position"] == "BB", "fold reassigned off the bettor to BB"
    assert flop[2]["position"] == "CO", "hero call stays CO"


def test_effective_bb_opp_shove_called_uses_investment_not_misread_stack():
    """Opp shoves all-in, hero calls in full → eff_bb = opp's investment.

    H3514: BB (Gao zU) shoved 5.8bb on the river and hero (BTN) called. The
    BB's tiny remaining stack (~0) was OCR-misread as the 18.9bb pot chips,
    so the name/heuristic branch produced effective_bb ≈ 27-29bb. When the
    last action is hero's call covering an explicit opponent all-in, the
    opponent is committed (display ≈ 0) so their starting stack must come
    from their total investment (opp_perm), giving the real ~8.8bb effective.
    """
    from src.ocr.effbb import _compute_effective_bb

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
    assert hero_start == 34.7, "hero starting stack = display 25.9 + invested 8.8"
    assert eff == 8.8, "eff_bb = BB's full investment (all-in), not misread stack"


@pytest.fixture(scope="module")
def effbb_hands():
    """Decode the evaluation corpus once. The parser only reads these inputs."""
    with (REPO_ROOT / "data/effbb_cache/cache.jsonl").open(encoding="utf-8") as cache:
        hands = (json.loads(line) for line in cache if line.strip())
        return {hand["hand_id"]: hand for hand in hands}


def _effbb(hand):
    from src.ocr.effbb import _compute_effective_bb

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
    from tests.regression.effbb_metrics import bucket_match

    hand = effbb_hands[hid]
    eff, _, _ = _effbb(hand)
    assert bucket_match(eff, hand["gt"]["effective_bb"])


@pytest.mark.parametrize("hid", ["TM5875510185", "TM5873208901", "TM5863941844"])
def test_effbb_abstain_or_correct_on_divergence(effbb_hands, hid):
    from tests.regression.effbb_metrics import bucket_match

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
    from tests.regression.effbb_metrics import depth_bucket

    eff, _, _ = _effbb(effbb_hands[hid])
    assert depth_bucket(eff) == bucket


def test_effbb_consensus_resolves_shorter_opener(effbb_hands):
    from tests.regression.effbb_metrics import depth_bucket

    eff, _, confidence = _effbb(effbb_hands["TM5862907992"])
    assert depth_bucket(eff) == 17
    assert confidence >= 0.7


@pytest.mark.parametrize("hid", ["TM5864409682", "TM5866699022"])
def test_effbb_unresolved_layout_straddle_abstains(effbb_hands, hid):
    eff, _, confidence = _effbb(effbb_hands[hid])
    assert eff is None
    assert confidence < 0.7


def test_effbb_structural_gate_blocks_misread_limper(effbb_hands):
    assert _effbb(effbb_hands["TM5863067607"])[0] is None


def test_effbb_precision_and_coverage(effbb_hands):
    """Guard precision and coverage on the active-hand corpus, including zero stacks."""
    from tests.regression.effbb_metrics import hero_folded_preflop, bucket_match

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
    coverage = 100 * len(gated) / len(active)
    assert 64 <= coverage <= 80
    assert 73 <= precision(gated) <= 84
    # Retired ungated estimate got 1025 of 1415 emitted depths right.
    assert precision(gated) >= 100 * 1025 / 1415 + 1.5

    # Confidence bands should trade coverage for precision.
    mid = [row for row in gated if row[0] >= 0.7]
    high = [row for row in gated if row[0] >= 0.9]
    assert len(high) < len(gated)
    assert precision(mid) >= precision(gated) - 0.5
    assert precision(high) >= precision(mid) - 0.5
    assert precision(high) >= precision(gated) + 1
    assert precision([row for row in gated if row[1] is not None and row[1] <= 0.6]) >= 88


def test_effbb_layouts_cover_every_position(effbb_hands):
    from src.ocr import effbb as parser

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
    from src.ocr import effbb_engine as eng
    sb, bb, ante, ok = eng.infer_blinds(1.5, 6)   # no ante
    assert (sb, bb) == (0.5, 1.0); assert ok and ante == 0.0
    sb, bb, ante, ok = eng.infer_blinds(2.4, 6)   # 0.9 BB-ante
    assert ok and abs(ante - 0.9) < 0.01, f"ante={ante}"
    _sb, _bb, _ante, ok2 = eng.infer_blinds(99.0, 6)  # absurd → not ok
    assert not ok2, "absurd preflop pot should not reconcile"


def test_engine_action_order_assignment_preflop():
    """Engine assigns positions by legal action order, not player_name."""
    from src.ocr import effbb_engine as eng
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
    assert ("HJ", "raise") in by
    assert ("LJ", "fold") in by
    assert ("SB", "fold") in by


def _engine_result(hand):
    from src.ocr import effbb_engine
    from src.ocr.effbb import _engine_streets

    inputs = hand["inputs"]
    streets, pot = _engine_streets(inputs["columns"])
    return effbb_engine.analyze(
        streets, hand["gt"]["num_players"], inputs["hero_position"], pot.get("preflop")
    )


@pytest.mark.parametrize("hid", ["TM5863067496", "TM5880480237"])
def test_engine_shove_ceiling_includes_prior_contributions(effbb_hands, hid):
    from tests.regression.effbb_metrics import bucket_match

    hand = effbb_hands[hid]
    result = _engine_result(hand)
    assert result.rule == "M1"
    assert bucket_match(result.rule_ceiling, hand["gt"]["effective_bb"])


@pytest.mark.parametrize("hid", ["TM5863067852", "TM5863068088"])
def test_engine_walkover_binds_on_seats_behind(effbb_hands, hid):
    from src.hands.position_constants import POSITION_ORDERS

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
    from src.ocr import effbb_engine as eng
    assert eng._postflop_order(["SB", "BB"], 2) == ["BB", "SB"]
    # 3+ handed is unchanged: blinds (SB) lead postflop.
    assert eng._postflop_order(["LJ", "HJ", "CO", "BTN", "SB", "BB"], 6)[0] == "SB"


@pytest.mark.parametrize("allin,expected", [
    (True, {"F": 0.08, "C": 0.92}),
    (False, {"F": 0.08, "C": 0.07, "R27.2": 0.85}),
])
def test_call_absorbs_only_allin_frequency(allin, expected):
    """H3459: calling a shove and committing the stack are the same decision."""
    from src.hands.report import _collapse_allin_into_call

    frequencies = {"F": 0.08, "C": 0.07, "R27.2": 0.85}
    solution = {"action_solutions": [
        {"action": {"code": "F"}},
        {"action": {"code": "C"}},
        {"action": {"code": "R27.2", "allin": allin}},
    ]}
    assert _collapse_allin_into_call(frequencies, solution) == pytest.approx(expected)


@pytest.mark.parametrize("size,pot,expected", [
    (40.0, 60.0, "RAI"),  # Dead money inflated the physical pot.
    (6.2, 24.8, "R6.2"),
])
def test_pot_fraction_matching_preserves_near_shove(size, pot, expected):
    from src.hands.betting import _find_action_by_pot_pct

    available = [
        {"action": {"code": "X", "betsize": 0, "betsize_by_pot": 0}},
        {"action": {"code": "R6.2", "betsize": 6.2, "betsize_by_pot": 0.25}},
        {"action": {"code": "R12.4", "betsize": 12.4, "betsize_by_pot": 0.5}},
        {"action": {"code": "RAI", "betsize": 43.5, "betsize_by_pot": 1.754, "allin": True}},
    ]
    assert _find_action_by_pot_pct(available, bet_size=size, actual_pot=pot) == expected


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


@pytest.mark.parametrize("band,expected", [
    (_HERO_BAND, "hero"),
    (_OPP_BAND, "opponent"),
    ((0, 0, 0), None),
])
def test_visual_allin_owner(band, expected):
    from src.ocr.panel_parser import _infer_allin_badge_owner

    bbox = (75, 280, 125, 300)
    entry = {"action": "All-In", "size": None, "_bbox": bbox}
    owner, conf, evidence = _infer_allin_badge_owner(entry, _region_with_band_above(bbox, band))
    assert owner == expected, evidence
    if owner:
        assert conf >= 0.55


def test_visual_allin_owner_requires_bbox_metadata():
    """Without _bbox metadata the helper abstains (backward-compatible)."""
    import numpy as np
    from src.ocr.panel_parser import _infer_allin_badge_owner
    region = np.zeros((360, 174, 3), np.uint8)
    owner, conf, evidence = _infer_allin_badge_owner({"action": "All-In"}, region)
    assert owner == None


@pytest.mark.parametrize("bet,raise_to,jam,band,hero_jams", [
    (1.8, 4.8, 16.4, None, True),  # H3442: a sized hero back-jam
    (1.3, 12.5, None, None, False),  # H3441: bare badge belongs to the raiser
    (1.3, 12.5, None, _HERO_BAND, True),
    (1.3, 12.5, None, _OPP_BAND, False),
])
def test_postflop_allin_attribution(bet, raise_to, jam, band, hero_jams):
    from src.ocr.panel_parser import _resolve_allin_attribution

    bbox = (60, 290, 130, 312)
    region = _region_with_band_above(bbox, band) if band else None
    position = "BB" if jam else None
    entries = [
        {"type": "opponent", "position": "BB", "action": "Check", "size": None},
        {"type": "hero", "position": "BB", "action": "Bet", "size": bet},
        {"type": "opponent", "position": "BB", "action": "Raise", "size": raise_to},
        {"type": "hero", "position": position, "action": "All-In", "size": jam},
        {"type": "opponent", "position": position, "action": "Fold", "size": None},
    ]
    if band:
        entries[3]["_bbox"] = bbox
    resolved = _resolve_allin_attribution(entries, column_region=region)
    expected = [("opponent", "Check", None), ("hero", "Bet", bet)]
    if hero_jams:
        expected.extend([("opponent", "Raise", raise_to), ("hero", "All-In", jam), ("opponent", "Fold", None)])
    else:
        expected.extend([("opponent", "All-In", raise_to), ("hero", "Fold", None)])
    assert [(e["type"], e["action"], e["size"]) for e in resolved] == expected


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
    from src.solver.gto_text_compare import gto_text_matches

    ok, message = gto_text_matches(expected, actual)
    assert ok == matches, message


def test_snapshot_cli_uses_the_same_hermetic_cache_as_regressions():
    """H2494 regression: snapshot golden updates used the root ``.gto_cache``
    while the regression harness read ``tests/snapshots/.gto_cache``. The two
    caches held different solver responses (57% vs 68%), so a freshly updated
    golden failed deterministically in the full suite."""
    from src.solver import analyze_hand
    from src.gtow import cache as gto_cache
    from scripts import snapshot_test

    original = analyze_hand.analyze_hand_full
    original_dir = gto_cache._CACHE_DIR
    try:
        analyze_hand.analyze_hand_full = lambda _hand: {
            "cache_dir": str(gto_cache._CACHE_DIR)
        }
        result = snapshot_test._analyze_snapshot_hand({})
        expected = REPO_ROOT / "tests" / "snapshots" / ".gto_cache"
        assert result["cache_dir"] == str(expected)
        assert gto_cache._CACHE_DIR == original_dir, "snapshot cache override must be restored"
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
    from src.solver.gto_formatter import combo_index_for_hand, format_ev_comparison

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
    assert note is None, f"GTO-approved fold should not show EV loss: {note}"
