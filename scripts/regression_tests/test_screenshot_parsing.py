"""OCR action reconstruction, confidence gates and field-level repair."""

import pytest
from src import hand_parsing


def test_resolve_hero_board_conflict_unresolvable_clears_hero():
    """H2758. An impossible duplicate should trigger a new card read and preserve the board."""
    from ocr.n8_parser import _resolve_hero_board_conflict

    board = ["Qs", "Qd", "2d", "Ah", "5c"]
    hero = ["As", "Qs"]  # Qs unresolvable (no common OCR swap for Q)

    new_board, new_hero = _resolve_hero_board_conflict(board, hero)
    assert new_board == board, "board must be preserved"
    assert new_hero == [], "hero must be cleared on unresolvable conflict"


@pytest.mark.parametrize("river,duplicates", [("Ks", ["Ks"]), ("As", [])])
def test_h2914_only_duplicate_runouts_require_full_vision(river, duplicates):
    from ocr.n8_parser import _duplicate_known_cards

    hand = {
        "hero_hand": "3s3h",
        "streets": [{"board": "KhJsKs"}, {"card": "Ad"}, {"card": river}],
    }
    assert _duplicate_known_cards(hand) == duplicates


@pytest.mark.parametrize("last,depth", [("R6", 20), ("AI5", 8)])
def test_short_allin_is_legal_but_decreasing_raise_is_not(last, depth):
    from ocr.n8_actions import _validate_preflop_bet_physics

    issues = _validate_preflop_bet_physics(f"F-F-R8-F-{last}-F-F-C", 8, effective_bb=depth)
    if last == "R6":
        assert any("non_monotone_raise" in issue for issue in issues)
    else:
        assert issues == []


def test_open_raise_one_bb_is_snapped_before_physics():
    """Only repair R1 on an unopened pot."""
    from ocr.n8_actions import (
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
    from ocr.n8_actions import _repair_missing_allin_reaction_folds

    assert _repair_missing_allin_reaction_folds(actions, seats, raw_loss=loss) == (expected, repairs)


def test_duplicate_bare_allin_after_call_is_dropped():
    """TM5901639322. A split badge after a call must not remove sized all-ins."""
    from ocr.n8_actions import _drop_duplicate_bare_allin_after_call

    assert _drop_duplicate_bare_allin_after_call("F-AI16.86-F-F-C-AI-F-F-F") == "F-AI16.86-F-F-C-F-F-F"
    assert _drop_duplicate_bare_allin_after_call("F-F-C-AI12-F") == "F-F-C-AI12-F"


def _safe_emit_case(cards, position, players, actions, *, entries, raw_entries,
                    tracking=0.5, pot=1.0, ocr=1.0, card=0.999, **diagnostics):
    hand = {
        "hero_hand": cards,
        "hero_position": position,
        "players_at_table": players,
        "preflop_actions": actions,
    }
    confidence = {
        "pot_consistency": pot,
        "player_tracking": tracking,
        "ocr_confidence": ocr,
        "card_confidence": card,
    }
    diag = {
        "preflop_entries_count": entries,
        "preflop_entries_pre_collapse_count": raw_entries,
        "street_entries_count": {"flop": 0, "turn": 0, "river": 0},
        **diagnostics,
    }
    return hand, confidence, diag


def test_safe_emit_requires_player_tracking():
    from ocr.n8_parser import _safe_emit_override_reason

    hand, cp, diag = _safe_emit_case(
        "Tc7c", "SB", 6, "R3-F-R5.77-F-F-F-C", entries=7, raw_entries=7, card=0.60,
    )
    assert _safe_emit_override_reason(hand, cp, diag) == "no_allin_structural_high_card"
    cp["player_tracking"] = 0.2
    assert _safe_emit_override_reason(hand, cp, diag) is None


@pytest.mark.parametrize("raw_entries,expected", [
    (18, "vlm_recovered_stable_preflop"),
    (19, None),
])
def test_recovered_preflop_collapse_limit(raw_entries, expected):
    from ocr.n8_parser import _safe_emit_override_reason

    case = _safe_emit_case(
        "7h2s", "HJ", 8, "F-F-R2-F-F-AI26.81-F-F-C", entries=9,
        raw_entries=raw_entries, ocr=0.0, vlm_recheck_outcome="recovered",
    )
    assert _safe_emit_override_reason(*case) == expected


def test_safe_emit_recovers_vlm_recovered_high_card_preflop_tail():
    from ocr.n8_parser import _safe_emit_override_reason

    case = _safe_emit_case(
        "Kd9d", "LJ", 8, "R1-F-F-F-C-F-F-AI12-C-F", entries=11, raw_entries=15,
        ocr=0.0, pot=0.5, vlm_recheck_outcome="recovered",
        street_entries_pre_collapse_count={"flop": 0, "turn": 0, "river": 5},
    )
    assert _safe_emit_override_reason(*case) == "vlm_recovered_preflop_high_card"


def test_low_street_collapse_and_walk_recovery_respect_seat_guard():
    from ocr.n8_parser import _safe_emit_override_reason

    flop = _safe_emit_case(
        "5c4d", "UTG", 8, "F-F-F-R2-F-R5.35-F-F-C", entries=9, raw_entries=12,
        tracking=0.33, street_entries_count={"flop": 3, "turn": 0, "river": 0},
        street_entries_pre_collapse_count={"flop": 5, "turn": 0, "river": 0},
    )
    flop[0]["streets"] = [{"board": "Ah7d2c", "actions": []}]
    walk = _safe_emit_case(
        "6h2h", "CO", 8, "F-F-F-F-F-F-F", entries=7, raw_entries=7, pot=0.3,
    )
    for (hand, cp, diag), expected in [
        (flop, "no_allin_low_street_collapse"),
        (walk, "all_fold_high_card"),
    ]:
        assert _safe_emit_override_reason(hand, cp, diag) == expected
        diag["preflop_physics_issues"] = ["all_fold_walk_hero_first"]
        assert _safe_emit_override_reason(hand, cp, diag) is None


@pytest.mark.parametrize("seats,expected", [(7, "all_fold_hero_first_large_table"), (6, None)])
def test_hero_first_walk_requires_large_table(seats, expected):
    """TM5963073078 showed hero can shift from BTN to LJ at six-max."""
    from ocr.n8_parser import _safe_emit_override_reason

    case = _safe_emit_case(
        "8s2c", "UTG", 7, "F-F-F-F-F-F", entries=6, raw_entries=8, pot=0.5, ocr=0.0,
        preflop_physics_issues=["all_fold_walk_hero_first"], players_at_table_final=seats,
        street_entries_pre_collapse_count={"flop": 0, "turn": 0, "river": 0},
    )
    assert _safe_emit_override_reason(*case) == expected


def test_misnamed_flop_column_promotes_short_preflop_rows():
    """n8_parser: physical Pre-Flop columns mislabeled as Flop are promoted
    even when only a short all-in/fold tail is visible.

    TM5873874017-like screenshots had the second physical column header OCR'd
    as Flop with only four preflop rows.  The old 5+ entry guard sent them to
    full OpenAI fallback instead of focused VLM structure recovery.
    """
    from ocr.n8_actions import _promote_misnamed_preflop_column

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
    from ocr.n8_actions import _filter_action_entries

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
    from ocr.n8_actions import _filter_action_entries

    entries = [
        {"type": "opponent", "action": "Check"},
        {"type": "opponent", "action": "Fold", "position": "UTG"},
        {"type": "hero", "action": "Check"},
    ]
    filtered = _filter_action_entries(entries)
    assert [e["action"] for e in filtered] == ["Fold", "Check"]


def test_terminal_fold_trim_safe_emit_single_allin_tail():
    """n8_parser: the duplicate terminal-fold trimmer can safe-emit only the
    single-sized-all-in tail; bare/multiple-AI chains stay abstained.
    """
    from ocr.n8_actions import _repair_terminal_fold_after_vlm_allin_call
    from ocr.n8_parser import _safe_emit_override_reason

    diag = {
        "forced_structure_reassembly": True,
        "preflop_entries_count": 8,
        "preflop_entries_pre_collapse_count": 13,
        "street_entries_count": {"flop": 0, "turn": 0, "river": 0},
        "street_entries_pre_collapse_count": {"flop": 0, "turn": 0, "river": 3},
        "vlm_recheck_outcome": "corrected",
    }
    repaired, repairs = _repair_terminal_fold_after_vlm_allin_call(
        "AI14.4-C-F-F-F-F-F-F", diag,
    )
    assert repaired == "AI14.4-C-F-F-F-F-F"
    diag["preflop_terminal_fold_repairs"] = repairs

    cp = {
        "pot_consistency": 1.0,
        "player_tracking": 0.5,
        "ocr_confidence": 0.0,
        "card_confidence": 0.99,
    }
    assert _safe_emit_override_reason(
            {"preflop_actions": repaired}, cp, diag,
        ) == "terminal_fold_trimmed_single_allin"
    assert _safe_emit_override_reason(
            {"preflop_actions": "AI-AI16.4-F-C-F-F-F"}, cp, diag,
        ) == None


def test_preflop_builder_preserves_original_missing_position_flag():
    """n8_parser: VLM reassembly must remember whether a hero all-in sticker
    was originally positionless before order assignment mutated the row.

    TM5867350464/TM5873208650 first parse assigned a position to the duplicate
    bare All-In badge, then the forced VLM pass overwrote the real hero fold.
    Keeping the original-missing marker prevents that bare sticker from
    replacing a concrete fold.
    """
    from ocr.n8_actions import _build_preflop_actions_from_order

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


def test_forced_collapse_action_tail_repairs_and_safe_emit():
    """n8_parser: narrow VLM-forced collapse repairs recover exact action
    tails and can pass the safe-emission gate.
    """
    from ocr.n8_actions import _repair_forced_collapse_action_tail
    from ocr.n8_parser import _safe_emit_override_reason

    base_diag = {
        "forced_structure_reassembly": True,
        "vlm_recheck_outcome": "corrected",
        "preflop_entries_count": 8,
        "preflop_entries_pre_collapse_count": 20,
        "street_entries_count": {"flop": 0, "turn": 0, "river": 0},
        "street_entries_pre_collapse_count": {"flop": 0, "turn": 0, "river": 6},
    }
    repaired, repairs = _repair_forced_collapse_action_tail(
        "R3.5-F-AI39.03-F-C-F-F-C",
        dict(base_diag),
    )
    assert repaired == "R3.5-F-AI39.03-F-C-F-C"
    assert repairs == ["drop_duplicate_fold_before_final_call"]

    diag = dict(base_diag, preflop_forced_collapse_repairs=repairs)
    cp = {
        "pot_consistency": 1.0,
        "player_tracking": 0.5,
        "ocr_confidence": 0.0,
        "card_confidence": 0.999,
    }
    assert _safe_emit_override_reason({"preflop_actions": repaired}, cp, diag) == "forced_collapse_repaired_vlm"


@pytest.mark.parametrize("rows,promoted,expected", [
    (4, True, "promoted_preflop_short_allin_vlm"),
    (2, True, None),  # Too few actions to trust their order.
    (4, False, None),  # A generic VLM correction is insufficient.
])
def test_promoted_short_allin_recovery(rows, promoted, expected):
    from ocr.n8_parser import _safe_emit_override_reason

    hand, cp, diag = _safe_emit_case(
        "Kh6h", "SB", 7, "F-F-AI4.1-F-F-F-F", entries=rows, raw_entries=8,
        ocr=0.0, vlm_recheck_outcome="corrected",
        street_entries_pre_collapse_count={"flop": 0, "turn": 0, "river": 0},
    )
    if promoted:
        diag["promoted_misnamed_preflop"] = True
    assert _safe_emit_override_reason(hand, cp, diag) == expected


def test_large_preflop_collapse_requires_reaction_evidence():
    """TM5947799144. Losing ten OCR rows can shift Hero's seat."""
    from ocr.n8_parser import _apply_structural_confidence_demotions, _safe_emit_override_reason

    hand, cp, diag = _safe_emit_case(
        "7d2h", "SB", 6, "F-F-F-C-F", entries=6, raw_entries=16, pot=0.5,
    )
    assert _safe_emit_override_reason(hand, cp, diag) is None

    supported = cp.copy()
    _apply_structural_confidence_demotions(hand, supported, dict(diag, estimate_used_reaction_signal=True))
    assert supported["ocr_confidence"] == 1.0

    diag["estimate_used_reaction_signal"] = False
    _apply_structural_confidence_demotions(hand, cp, diag)
    assert cp["ocr_confidence"] == 0.0
    assert "large_preflop_collapse_no_postflop" in diag["structural_risk_issues"]


def test_postflop_actions_without_boards_demote_confidence():
    from ocr.n8_parser import _apply_structural_confidence_demotions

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


@pytest.mark.parametrize("outcome", ["abstain", "corrected", "recovered"])
def test_vlm_structure_repair_preserves_cards_without_certifying_actions(monkeypatch, outcome):
    from unittest.mock import Mock
    from ocr import n8_parser

    monkeypatch.setenv("OCR_VLM_RECHECK", "1")
    cp = {
        "pot_consistency": 1.0,
        "player_tracking": 1.0,
        "ocr_confidence": 1.0,
        "card_confidence": 0.99,
    }
    anchors = {"players_at_table": 6, "hero_position": "BTN"}
    columns = [{"name": "Pre-Flop", "entries": []}]
    if outcome == "abstain":
        # Reassembly still disagrees with VLM, so retain original cards for field repair.
        original = {
            "hero_hand": "Jh2c", "hero_position": "BB", "players_at_table": 8,
            "preflop_actions": "F-F-F-F-AI10-F-F-C",
        }
        assembled = dict(original, hero_position="CO")
        anchors = {"players_at_table": 7, "hero_position": "UTG"}
        columns = []
        expected = original.copy()
    elif outcome == "corrected":
        original = {
            "hero_hand": "AsKs", "hero_position": "CO", "players_at_table": 6,
            "preflop_actions": "F-F-F-AI12-C-C",
        }
        assembled = dict(original, hero_position="BTN")
        expected = assembled.copy()
    else:
        original = None
        columns[0]["entries"] = [
            {"type": "opponent", "action": "Fold"},
            {"type": "opponent", "action": "Raise", "size": 2.0},
            {"type": "opponent", "action": "Fold"},
            {"type": "hero", "action": "All-In", "size": None},
        ]
        assembled = {**anchors, "hero_hand": "AsKs", "preflop_actions": "F-R2-F-AI"}
        expected = assembled.copy()

    assemble = Mock(return_value=(assembled, cp, {}))
    monkeypatch.setattr(n8_parser, "_assemble_hand", assemble)
    hand, confidence, diag = n8_parser._maybe_vlm_recheck(
        b"x", original, cp, {}, {}, columns, recheck_fn=lambda _: anchors,
    )
    assert hand == expected
    assert diag["vlm_recheck_outcome"] == outcome
    assert confidence["ocr_confidence"] == 0.0
    assert confidence["card_confidence"] == 0.99
    assert n8_parser._safe_emit_override_reason(hand, confidence, diag) is None
    if outcome == "recovered":
        assert assemble.call_args.kwargs["force_table_size"] == 6
        assert assemble.call_args.kwargs["force_hero_position"] == "BTN"


def test_all_fold_walk_with_hero_first_confidence_abstains():
    """n8_parser: all-fold walk with hero at first row is unsafe to emit.

    TM5963073078 showed a five-row all-fold walk at a six-handed table where
    the first row was tagged hero, shifting hero_position to LJ instead of BTN.
    This shape carries no betting signal to repair the seat assignment, so it
    must stay available as a hint but confidence-abstain.
    """
    from ocr.n8_parser import _assemble_hand, _safe_emit_override_reason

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
    hand, cp, diag = _assemble_hand(table, columns, force_table_size=6)
    assert hand is not None, "unsafe shape is preserved for fallback hints"
    assert cp.get("ocr_confidence") == 0.0
    assert "all_fold_walk_hero_first" in (diag.get("preflop_physics_issues") or [])
    assert _safe_emit_override_reason(hand, cp, diag) == None, (
        "preflop physics rejects must not be revived by safe emit"
    )


def test_seven_max_sb_open_with_postflop_confidence_abstains():
    """n8_parser: 7-max SB open prefix with postflop is seat-count fragile.

    TM5913201917 parsed as 7-max SB with preflop ``R2-...`` and postflop
    action, but the correct structure was 8-max BTN; the missing leading seat
    shifts the hero one position.  The same preflop-only shape can be exact, so
    only postflop hands get confidence-abstained.
    """
    from ocr.n8_parser import _assemble_hand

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
    from ocr.table_parser import _mask_win_overlay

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


def test_postflop_position_reconciliation_with_preflop_index():
    """H2810. In seven-max the third player is HJ despite the OCR label LJ."""
    from ocr.n8_parser import _assemble_hand
    columns = [
        {"name": "Blinds", "pot": None, "entries": []},
        {"name": "Pre-Flop", "pot": 2.0, "entries": [
            {"type": "opponent", "position": "UTG", "action": "Fold",
             "size": None, "player_name": "Kony"},
            {"type": "opponent", "position": "UTG+1", "action": "Fold",
             "size": None, "player_name": "lily"},
            {"type": "opponent", "position": "LJ", "action": "Raise",
             "size": 2.0, "player_name": "h3scar"},
            {"type": "opponent", "position": "CO", "action": "Fold",
             "size": None, "player_name": "L189"},
            {"type": "opponent", "position": "BTN", "action": "Fold",
             "size": None, "player_name": "yeying"},
            {"type": "opponent", "position": "SB", "action": "Fold",
             "size": None, "player_name": "Zy"},
            {"type": "hero", "position": "BB", "action": "Call",
             "size": None},
        ]},
        {"name": "Flop", "pot": 5.5, "entries": [
            {"type": "hero", "position": None, "action": "Check",
             "size": None},
            {"type": "opponent", "position": "LJ", "action": "Bet",
             "size": 1.3, "player_name": "h3scar"},
            {"type": "hero", "position": "BB", "action": "Raise",
             "size": 4.8},
            {"type": "opponent", "position": "LJ", "action": "Fold",
             "size": None, "player_name": "h3scar"},
        ]},
        {"name": "Turn", "pot": 8.0, "entries": []},
        {"name": "River", "pot": 8.0, "entries": []},
    ]
    table_result = {
        "board_cards": ["Th", "6c", "3c"],
        "hero_cards": ["Qc", "Js"],
        "hero_card_conf": 0.97,
        "table_color": "green",
        "named_stacks": [],
    }
    hand, _, _ = _assemble_hand(table_result, columns)
    hand_parsing.fix_folded_players(hand)
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [
        ("BB", "X"), ("HJ", "R1.3"), ("BB", "R4.8"), ("HJ", "F"),
    ]


def test_postflop_repeated_named_bb_stays_bb_after_folded_btn():
    """H2896. The same named checker owns the raise after BTN folds."""
    from ocr.n8_actions import _build_streets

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
