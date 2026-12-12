"""OCR action reconstruction, confidence gates and field-level repair."""

import pytest
from src.hands import parsing as hand_parsing


def test_resolve_hero_board_conflict_unresolvable_clears_hero():
    """H2758. An impossible duplicate should trigger a new card read and preserve the board."""
    from src.ocr.n8_parser import _resolve_hero_board_conflict

    board = ["Qs", "Qd", "2d", "Ah", "5c"]
    hero = ["As", "Qs"]  # Qs unresolvable (no common OCR swap for Q)

    new_board, new_hero = _resolve_hero_board_conflict(board, hero)
    assert new_board == board, "board must be preserved"
    assert new_hero == [], "hero must be cleared on unresolvable conflict"


@pytest.mark.parametrize("river,duplicates", [("Ks", ["Ks"]), ("As", [])])
def test_h2914_only_duplicate_runouts_require_full_vision(river, duplicates):
    from src.ocr.n8_parser import _duplicate_known_cards

    hand = {
        "hero_hand": "3s3h",
        "streets": [{"board": "KhJsKs"}, {"card": "Ad"}, {"card": river}],
    }
    assert _duplicate_known_cards(hand) == duplicates


@pytest.mark.parametrize("last,depth", [("R6", 20), ("AI5", 8)])
def test_short_allin_is_legal_but_decreasing_raise_is_not(last, depth):
    from src.ocr.n8_actions import _validate_preflop_bet_physics

    issues = _validate_preflop_bet_physics(f"F-F-R8-F-{last}-F-F-C", 8, effective_bb=depth)
    if last == "R6":
        assert any("non_monotone_raise" in issue for issue in issues)
    else:
        assert issues == []


def test_open_raise_one_bb_is_snapped_before_physics():
    """Only repair R1 on an unopened pot."""
    from src.ocr.n8_actions import (
        _repair_implausible_open_raise_sizes,
        _validate_preflop_bet_physics,
    )

    repaired, repairs = _repair_implausible_open_raise_sizes(
        "F-F-F-R1-C-F-F"
    )
    assert repaired == "F-F-F-R2-C-F-F"
    assert repairs and repairs[0].startswith("open_raise_min_snap@3")
    assert _validate_preflop_bet_physics(repaired, 7) == []

    still_bad, repairs = _repair_implausible_open_raise_sizes(
        "R2-F-F-R1-F-AI12.85-F-AI15.02-F-C"
    )
    assert still_bad == "R2-F-F-R1-F-AI12.85-F-AI15.02-F-C"
    assert repairs == []
    assert any(
            "non_monotone_raise" in issue
            for issue in _validate_preflop_bet_physics(still_bad, 8)
        ), "post-raise R1 must remain a physics reject"


@pytest.mark.parametrize("actions,seats,loss,expected,repairs", [
    ("F-F-R320-F-F-F-AI2-F", 8, 2, "F-F-R320-F-F-F-AI2-F-F", ["append_prior_fold_after_ai@6"]),
    ("F-R3-F-F-F-AI12.25-C", 7, 7, "F-R3-F-F-F-AI12.25-F-C", ["insert_remaining_fold_after_ai@5"]),
    ("R2.1-F-F-AI27.7-F-C", 6, 12, "R2.1-F-F-AI27.7-F-C", []),
])
def test_missing_allin_reaction_fold_only_with_low_fragment_loss(actions, seats, loss, expected, repairs):
    from src.ocr.n8_actions import _repair_missing_allin_reaction_folds

    assert _repair_missing_allin_reaction_folds(actions, seats, raw_loss=loss) == (expected, repairs)


def test_duplicate_bare_allin_after_call_is_dropped():
    """TM5901639322. A split badge after a call must not remove sized all-ins."""
    from src.ocr.n8_actions import _drop_duplicate_bare_allin_after_call

    assert _drop_duplicate_bare_allin_after_call("F-AI16.86-F-F-C-AI-F-F-F") == "F-AI16.86-F-F-C-F-F-F"
    assert _drop_duplicate_bare_allin_after_call("F-F-C-AI12-F") == "F-F-C-AI12-F"


def test_misnamed_flop_column_promotes_short_preflop_rows():
    """n8_parser: physical Pre-Flop columns mislabeled as Flop are promoted
    even when only a short all-in/fold tail is visible.

    TM5873874017-like screenshots had the second physical column header OCR'd
    as Flop with only four preflop rows.  The old 5+ entry guard sent them to
    full OpenAI fallback instead of focused VLM structure recovery.
    """
    from src.ocr.panel_entries import _promote_misnamed_preflop_column

    first = {
        "name": "Flop",
        "entries": [
            {"action": "Fold"},
            {"action": "Fold"},
            {"action": "All-In", "size": 4.1},
            {"action": "Fold"},
        ],
    }
    preflop, streets = _promote_misnamed_preflop_column(None, [first])

    assert preflop == first
    assert streets == []


def test_preflop_filter_drops_anonymous_sizeless_bet_fragments():
    """n8_parser: nameless/positionless sizeless Bet fragments in Pre-Flop are
    OCR chrome bleed, not real preflop actions.

    TM5880331313/TM5920325572 parsed none because this fragment tripped the
    missing-raise-size guard.  Dropping only the anonymous/sizeless form keeps
    real named or sized rows available to later validation.
    """
    from src.ocr.panel_entries import _filter_action_entries

    entries = [
        {"type": "opponent", "action": "Fold", "position": "UTG"},
        {"type": "hero", "action": "Raise", "size": 2.0},
        {"type": "opponent", "action": "Bet", "size": None},
        {"type": "opponent", "action": "Raise", "size": 5.0},
    ]

    filtered = _filter_action_entries(entries)
    assert [e["action"] for e in filtered] == ["Fold", "Raise", "Raise"]

    named = [
        {"type": "opponent", "action": "Bet", "size": None,
         "player_name": "real_name"},
    ]
    assert _filter_action_entries(named) == named


def test_preflop_filter_drops_leading_anonymous_check_fragment():
    """n8_parser: a nameless leading preflop Check is a duplicate blind-option
    fragment and should not create an illegal X before UTG acts.
    """
    from src.ocr.panel_entries import _filter_action_entries

    entries = [
        {"type": "opponent", "action": "Check"},
        {"type": "opponent", "action": "Fold", "position": "UTG"},
        {"type": "hero", "action": "Check"},
    ]
    filtered = _filter_action_entries(entries)
    assert [e["action"] for e in filtered] == ["Fold", "Check"]


def test_preflop_builder_preserves_original_missing_position_flag():
    """n8_parser: VLM reassembly must remember whether a hero all-in sticker
    was originally positionless before order assignment mutated the row.

    TM5867350464/TM5873208650 first parse assigned a position to the duplicate
    bare All-In badge, then the forced VLM pass overwrote the real hero fold.
    Keeping the original-missing marker prevents that bare sticker from
    replacing a concrete fold.
    """
    from src.ocr.n8_actions import _build_preflop_actions_from_order

    entries = [
        {"type": "hero", "position": "UTG", "action": "Fold",
         "_position_missing_before_order": True},
        {"type": "opponent", "position": "LJ", "action": "All-In",
         "size": 16.4},
        {"type": "hero", "position": "SB", "action": "All-In",
         "size": None, "_position_missing_before_order": True},
        {"type": "opponent", "position": "BB", "action": "Fold"},
    ]

    assert _build_preflop_actions_from_order(
            entries,
            ["UTG", "LJ", "HJ", "CO", "BTN", "SB", "BB"],
            "UTG",
            7,
            first_round_count=4,
        ) == "F-AI16.4-F-F"


def test_large_preflop_collapse_requires_reaction_evidence():
    """TM5947799144. Losing ten OCR rows can shift Hero's seat."""
    from src.ocr.n8_parser import _apply_structural_confidence_demotions


    hand = {"hero_hand": "7d2h", "hero_position": "SB", "players_at_table": 6, "preflop_actions": "F-F-F-C-F"}
    cp = {"ocr_confidence": 1.0}
    diag = {"preflop_entries_count": 6, "preflop_entries_pre_collapse_count": 16}
    supported = cp.copy()
    _apply_structural_confidence_demotions(hand, supported, dict(diag, estimate_used_reaction_signal=True))
    assert supported["ocr_confidence"] == 1.0

    diag["estimate_used_reaction_signal"] = False
    _apply_structural_confidence_demotions(hand, cp, diag)
    assert cp["ocr_confidence"] == 0.0
    assert "large_preflop_collapse_no_postflop" in diag["structural_risk_issues"]


def test_postflop_actions_without_boards_demote_confidence():
    from src.ocr.n8_parser import _apply_structural_confidence_demotions

    cp = {
        "pot_consistency": 0.5,
        "player_tracking": 1.0,
        "ocr_confidence": 1.0,
        "card_confidence": 0.995,
    }
    diag = {
        "preflop_entries_count": 4,
        "preflop_entries_pre_collapse_count": 10,
        "street_entries_count": {"flop": 3, "turn": 2, "river": 2},
    }
    _apply_structural_confidence_demotions(
        {
            "hero_hand": "AhKh",
            "preflop_actions": "F-R2.2-F-C",
            "streets": [
                {"actions": [{"position": "BB", "action": "X"}]},
                {"actions": [{"position": "BB", "action": "X"}]},
            ],
        },
        cp,
        diag,
    )
    assert cp["ocr_confidence"] == 0.0
    assert "postflop_rows_without_matching_board_streets" in diag["structural_risk_issues"]


def test_all_fold_walk_with_hero_first_confidence_abstains():
    """n8_parser: all-fold walk with hero at first row is unsafe to emit.

    TM5963073078 showed a five-row all-fold walk at a six-handed table where
    the first row was tagged hero, shifting hero_position to LJ instead of BTN.
    This shape carries no betting signal to repair the seat assignment, so it
    must stay available as a hint but confidence-abstain.
    """
    from src.ocr.n8_parser import _assemble_hand

    columns = [{
        "name": "Pre-Flop",
        "entries": [
            {"type": "hero", "action": "Fold"},
            {"type": "opponent", "action": "Fold"},
            {"type": "opponent", "action": "Fold"},
            {"type": "opponent", "action": "Fold"},
            {"type": "opponent", "action": "Fold"},
        ],
    }]
    table = {
        "hero_cards": ["6s", "4h"],
        "hero_card_conf": 0.99,
        "board_cards": [],
        "table_color": "green",
    }
    hand, cp, diag = _assemble_hand(table, columns)
    assert hand is not None, "unsafe shape is preserved for fallback hints"
    assert cp.get("ocr_confidence") == 0.0
    assert "all_fold_walk_hero_first" in (diag.get("preflop_physics_issues") or [])


def test_seven_max_sb_open_with_postflop_confidence_abstains():
    """n8_parser: 7-max SB open prefix with postflop is seat-count fragile.

    TM5913201917 parsed as 7-max SB with preflop ``R2-...`` and postflop
    action, but the correct structure was 8-max BTN; the missing leading seat
    shifts the hero one position.  The same preflop-only shape can be exact, so
    only postflop hands get confidence-abstained.
    """
    from src.ocr.n8_parser import _assemble_hand

    columns = [
        {
            "name": "Pre-Flop",
            "entries": [
                {"type": "opponent", "action": "Raise", "size": 2.0},
                {"type": "opponent", "action": "Call"},
                {"type": "opponent", "action": "Call"},
                {"type": "opponent", "action": "Fold"},
                {"type": "opponent", "action": "Call"},
                {"type": "hero", "action": "Fold"},
                {"type": "opponent", "action": "Call"},
            ],
        },
        {
            "name": "Flop",
            "entries": [{"type": "hero", "action": "Check"}],
        },
    ]
    table = {
        "hero_cards": ["Kh", "Jd"],
        "hero_card_conf": 0.99,
        "board_cards": ["2c", "3d", "4h"],
        "table_color": "green",
    }
    hand, cp, diag = _assemble_hand(table, columns)
    assert hand is not None, "unsafe structure is preserved for fallback"
    assert hand.get("hero_position") == "SB"
    assert cp.get("ocr_confidence") == 0.0
    assert "seven_max_sb_open_postflop_ambiguous" in (diag.get("preflop_physics_issues") or [])


@pytest.mark.parametrize("rows,cols,masked", [
    (slice(35, 55), slice(10, 50), True),  # H2806 orange WIN sticker
    (slice(0, 4), slice(5, 55), False),    # cash price banner
])
def test_mask_only_large_lower_overlay(rows, cols, masked):
    import numpy as np
    from src.ocr.hero_cards import _mask_win_overlay

    crop = np.full((60, 60, 3), 255, dtype=np.uint8)
    crop[rows, cols] = (50, 165, 255)
    out = _mask_win_overlay(crop.copy())
    if masked:
        assert (out[40:50, 20:40] == 255).all()
    else:
        np.testing.assert_array_equal(out, crop)


def test_normalize_cards_handles_list_of_string_actions():
    """Normalize bare vision tokens before filtering folded players."""
    hand = {
        "players_at_table": 8,
        "hero_position": "BB",
        "hero_hand": "8h5h",
        "preflop_actions": "F-F-R2-F-F-F-F-C",
        "streets": [{
            "board": "5d6dQh",
            "actions": ["X", "R1.4", "R5.2", "F"],
        }],
    }
    hand_parsing.normalize_cards(hand)
    hand_parsing.fix_folded_players(hand)
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [
        ("BB", "X"), ("LJ", "R1.4"), ("BB", "R5.2"), ("LJ", "F"),
    ]


def test_postflop_repeated_named_bb_stays_bb_after_folded_btn():
    """H2896. The same named checker owns the raise after BTN folds."""
    from src.ocr.n8_actions import _build_streets

    streets = _build_streets(
        [{"name": "Flop", "entries": [
            {"type": "opponent", "position": "BB", "action": "Check",
             "size": None, "player_name": "HiagoS"},
            {"type": "hero", "position": "BB", "action": "Bet",
             "size": 2.4},
            {"type": "opponent", "position": "BTN", "action": "Fold",
             "size": None, "player_name": "rudevirus"},
            {"type": "opponent", "position": "BB", "action": "Raise",
             "size": 6.5, "player_name": "Hiagos"},
            {"type": "hero", "position": "BB", "action": "Call",
             "size": 4.1},
        ]}],
        ["8c", "4s", "3c"],
        ["UTG", "LJ", "HJ", "CO", "BTN", "SB", "BB"],
        hero_position="HJ",
        active_positions=["HJ", "BTN", "BB"],
    )

    actions = streets[0]["actions"]
    assert actions[2]["position"] == "BTN", "BTN fold preserved"
    assert actions[3]["position"] == "BB", "same named checker's raise must not move to folded BTN"
    assert actions[3]["action"] == "R6.5"
