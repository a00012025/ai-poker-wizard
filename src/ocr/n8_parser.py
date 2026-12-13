"""Main N8 replay screenshot parser.

Orchestrates region detection, table parsing, panel parsing, and hand
assembly into the JSON format expected by analyze_hand_full().
"""

import logging
import os

import cv2
import numpy as np

from .effbb import _compute_effective_bb
from .n8_actions import (
    _build_preflop_actions_from_order, _build_streets,
    _repair_implausible_open_raise_sizes,
    _repair_missing_allin_reaction_folds,
    _validate_preflop_bet_physics,
)
from .region_detector import detect_regions
from .table_parser import parse_table
from .n8_preflop import assign_seats, reconcile_positions
from .panel_entries import _filter_action_entries, _fuzzy_name_match, _panel_columns
from .panel_parser import parse_panel

log = logging.getLogger(__name__)

_CONF_WEIGHTS = {
    "pot_consistency": 0.20,
    "player_tracking": 0.20,
    "ocr_confidence": 0.20,
    "card_confidence": 0.40,
}
_CONF_THRESHOLD = 0.85


def _resolve_hero_board_conflict(
    board_cards: list[str],
    hero_cards: list[str],
    *,
    hero_details: list[dict] | None = None,
) -> tuple[list[str], list[str]]:
    """Resolve duplicate hero/board cards using classifier alternates."""
    if not (board_cards and hero_cards):
        return board_cards, hero_cards

    board_set = set(board_cards)
    if not (set(hero_cards) & board_set) and len(set(hero_cards)) == len(hero_cards):
        return board_cards, hero_cards

    if hero_details is None:
        log.warning(
            "Duplicate cards detected without top2: board=%s hero=%s",
            board_cards,
            hero_cards,
        )
        return board_cards, []

    fixed = list(hero_cards)
    for idx, detail in enumerate(hero_details[:len(fixed)]):
        current = fixed[idx]
        if current not in board_set and fixed.count(current) == 1:
            continue

        candidates: list[tuple[str, float]] = []
        for rank, rank_prob in detail.get("rank_top2", [])[:2]:
            for suit, suit_prob in detail.get("suit_top2", [])[:2]:
                if rank and suit:
                    candidates.append((f"{rank}{suit}", rank_prob * suit_prob))
        candidates.sort(key=lambda item: item[1], reverse=True)

        for card, _ in candidates:
            others = [fixed[j] for j in range(len(fixed)) if j != idx]
            if card not in board_set and card not in others:
                fixed[idx] = card
                break
        else:
            log.warning(
                "Duplicate cards unresolved: board=%s hero=%s detail=%s",
                board_cards,
                hero_cards,
                detail,
            )
            return board_cards, []

    return board_cards, fixed


def _duplicate_known_cards(hand: dict | None) -> list[str]:
    """Return exact duplicate cards in a parsed hand.

    Natural8 screenshots can occasionally produce high-confidence but
    impossible board classifications (H2914: board contained Ks twice).  A
    duplicate exact card means the OCR parse is structurally unsafe: full
    OpenAI must re-read the screenshot, not just hero cards.
    """
    if not hand:
        return []

    cards: list[str] = []
    hero_hand = hand.get("hero_hand") or ""
    if len(hero_hand) == 4:
        cards.extend([hero_hand[:2], hero_hand[2:]])

    for street in hand.get("streets") or hand.get("postflop_actions") or []:
        board = street.get("board") or street.get("cards") or street.get("card") or ""
        if isinstance(board, str):
            cards.extend(
                board[i:i + 2]
                for i in range(0, len(board) - 1, 2)
                if len(board[i:i + 2]) == 2
            )

    seen: set[str] = set()
    dupes: list[str] = []
    for card in cards:
        if card in seen and card not in dupes:
            dupes.append(card)
        seen.add(card)
    return dupes


def _board_cards_supported_by_panel(
    board_cards: list[str],
    street_cols: list[dict],
) -> list[str]:
    """Prevent a false extra board detection from overwriting a real hero card."""
    sizes = {"flop": 3, "turn": 4, "river": 5}
    visible = (
        sizes.get(str(col.get("name") or "").lower(), 0)
        for col in street_cols if col.get("entries")
    )
    return board_cards[:max(visible, default=0)] if board_cards else []


def _flag_possible_ft(hand: dict, table_color: str | None) -> None:
    """Flag a purple-felt table as a *possible* final table (ask, don't assume).

    N8 renders FT with a purple felt, but purple is not a guarantee — auto-
    committing to ICM/FT over-triggered tournament analysis (H3518). Set a
    soft ``possible_ft`` hint so the bot asks the user to confirm, unless the
    parse already resolved ICM from a stronger signal (user text keyword).
    """
    if not hand:
        return
    if table_color == "purple" and not hand.get("tournament_type"):
        hand["possible_ft"] = True


def parse_n8_screenshot(image_bytes: bytes) -> dict:
    """Parse a replay into a solver hand, confidence scores and fallback hints."""
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    image = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    regions = detect_regions(image) if image is not None else None
    if regions is None:
        return {
            "hand": None,
            "hints": None,
            "confidence": 0.0,
            "diagnostics": _build_diagnostics([]),
        }

    # Hero cards often straddle the table divider.
    table_result = parse_table(
        regions["table"],
        full_image=image,
        divider_y=regions.get("divider_y"),
    )

    panel_result = parse_panel(regions["panel"])
    columns = panel_result.get("columns", [])

    hand, confidence_parts, diagnostics = _assemble_hand(table_result, columns)

    _apply_structural_confidence_demotions(hand, confidence_parts, diagnostics)

    duplicate_cards = _duplicate_known_cards(hand)
    if duplicate_cards:
        diagnostics["duplicate_cards"] = duplicate_cards
        # Do not let an impossible exact-card duplicate pass the FAST or
        # cards-only OpenAI paths.  This is a board/structure problem, so a
        # full image parse is required.
        confidence_parts["card_confidence"] = 0.0
        confidence_parts["ocr_confidence"] = 0.0

    confidence = _compute_confidence(confidence_parts)

    hints = None
    if confidence < _CONF_THRESHOLD or hand is None:
        hints = _build_hints(table_result, columns, hand)

    return {
        "hand": hand if confidence > 0.3 else None,
        "hints": hints,
        "confidence": confidence,
        "card_confidence": confidence_parts.get("card_confidence", 0.0),
        "confidence_parts": confidence_parts,
        "diagnostics": diagnostics,
    }


def _apply_structural_confidence_demotions(
    hand: dict | None,
    confidence_parts: dict,
    diagnostics: dict,
) -> None:
    """Demote known confidently-wrong structural tails before scoring.

    These are not parse failures: the parser often has a plausible hand, but
    benchmark inspection showed the shape is seat/board fragile.  Keeping the
    hand attached lets downstream field-level fallbacks use it as a hint while
    preventing the threshold gate from emitting it as deterministic OCR.
    """
    if not hand:
        return

    pre_count = diagnostics.get("preflop_entries_count")
    pre_collapse = diagnostics.get("preflop_entries_pre_collapse_count")
    preloss = (
        (pre_collapse - pre_count)
        if isinstance(pre_collapse, int) and isinstance(pre_count, int)
        else 0
    )
    postflop_rows = sum(
        int(v or 0)
        for v in (diagnostics.get("street_entries_count") or {}).values()
    )
    risks: list[str] = []

    if (
        preloss >= 10
        and postflop_rows == 0
        and not diagnostics.get("estimate_used_reaction_signal")
    ):
        risks.append("large_preflop_collapse_no_postflop")

    street_counts = diagnostics.get("street_entries_count") or {}
    expected_board_streets = sum(
        1 for name in ("flop", "turn", "river")
        if int(street_counts.get(name) or 0) > 0
    )
    parsed_board_streets = sum(
        1
        for street in (hand.get("streets") or [])
        if street.get("board") or street.get("cards") or street.get("card")
    )
    if expected_board_streets > parsed_board_streets:
        risks.append("postflop_rows_without_matching_board_streets")

    if risks:
        diagnostics["structural_risk_issues"] = risks
        confidence_parts["ocr_confidence"] = 0.0


def _build_diagnostics(columns: list[dict]) -> dict:
    street_entries_count = {}
    street_entries_pre_collapse_count = {}
    for col in columns:
        name = (col.get("street") or col.get("name") or "").lower()
        if name in ("flop", "turn", "river"):
            street_entries_count[name] = len(col.get("entries", []))
            pre = col.get("entries_pre_collapse_count")
            if pre is not None:
                street_entries_pre_collapse_count[name] = pre
    return {
        "street_entries_count": street_entries_count,
        "street_entries_pre_collapse_count": street_entries_pre_collapse_count,
    }


def _hero_hand(cards):
    if not cards or len(cards) != 2:
        return ""

    def rank(card):
        return "23456789TJQKA".find(card[0] if len(card) >= 2 else "")

    return "".join(sorted(cards, key=rank, reverse=True))


def _hero_start(name, seats, starting, displayed):
    """Prefer the named seat over a bottom-center guess. Keep the same investment."""
    if name:
        for seat in seats or []:
            if seat.get("name") and _fuzzy_name_match(name, seat["name"]):
                corrected = round(seat["stack"] + (starting - (displayed or 0)), 1)
                return corrected if corrected > 0 and corrected != starting else starting
    return starting


def _assemble_hand(
    table_result: dict,
    columns: list[dict],
) -> tuple[dict | None, dict, dict]:
    """Assemble the hand and retain diagnostics even when a solver input is missing."""
    conf_parts = {
        "pot_consistency": 0.0,
        "player_tracking": 0.0,
        "ocr_confidence": 0.5,
        "card_confidence": 0.0,
    }

    board_cards = table_result.get("board_cards", [])
    hero_cards = table_result.get("hero_cards", [])
    table_color = table_result.get("table_color", "unknown")
    diagnostics = _build_diagnostics(columns)
    blinds_col, preflop_col, street_cols = _panel_columns(columns)

    conflict_board_cards = _board_cards_supported_by_panel(
        board_cards, street_cols
    )
    if conflict_board_cards:
        _, hero_cards = _resolve_hero_board_conflict(
            conflict_board_cards,
            hero_cards,
            hero_details=table_result.get("hero_card_details"),
        )

    # Board legibility does not establish hero rank confidence (H2822).
    hero_card_conf = table_result.get("hero_card_conf", 0.0)
    if hero_cards and len(hero_cards) == 2:
        conf_parts["card_confidence"] = hero_card_conf

    if preflop_col is None:
        return None, conf_parts, diagnostics

    action_entries = _filter_action_entries(preflop_col.get("entries", []))
    diagnostics.update(
        preflop_entries_count=len(action_entries),
        preflop_entries_pre_collapse_count=preflop_col.get("entries_pre_collapse_count"),
    )
    if not action_entries:
        return None, conf_parts, diagnostics

    pos_order, first_round_count, hero_position, hero_index = assign_seats(
        action_entries, blinds_col, diagnostics
    )
    players_at_table = len(pos_order)
    if not hero_position:
        return None, conf_parts, diagnostics

    # Build preflop_actions string using assigned positions
    preflop_actions = _build_preflop_actions_from_order(
        action_entries, pos_order, hero_position, players_at_table,
        first_round_count=first_round_count,
    )

    if not preflop_actions:
        return None, conf_parts, diagnostics

    # A placeholder raise corrupts the pot and all subsequent solver lookups.
    if any(
        (e.get("action") or "").lower() in ("raise", "bet") and e.get("size") is None
        for e in action_entries
    ):
        conf_parts["ocr_confidence"] = 0.0
        return None, conf_parts, diagnostics

    active_positions = reconcile_positions(
        action_entries, first_round_count, hero_position, street_cols
    )
    streets = _build_streets(street_cols, board_cards, pos_order,
                             hero_position, active_positions)

    hero_stack = table_result.get("hero_stack")
    stacks = table_result.get("player_stacks", [])
    named_stacks = table_result.get("named_stacks", [])
    effective_bb, hero_starting_stack, _effbb_conf = _compute_effective_bb(
        columns, hero_stack, hero_position, stacks, named_stacks,
    )

    preflop_actions, _ = _repair_implausible_open_raise_sizes(
        preflop_actions, action_entries, preflop_col.get("pot"),
        next((c.get("pot") for c in street_cols if c["name"].lower() == "flop"), None),
    )
    pre_count = diagnostics.get("preflop_entries_count")
    pre_collapse = diagnostics.get("preflop_entries_pre_collapse_count")
    preloss = (
        pre_collapse - pre_count
        if isinstance(pre_collapse, int) and isinstance(pre_count, int)
        else 99
    )
    preflop_actions, _ = _repair_missing_allin_reaction_folds(
        preflop_actions,
        players_at_table,
        max_raw_loss=7,
        raw_loss=preloss,
    )

    hand = {
        "gametype": "MTTGeneral",
        "hero_hand": _hero_hand(hero_cards),
        "hero_position": hero_position,
        "players_at_table": players_at_table,
        "preflop_actions": preflop_actions,
    }

    if effective_bb is not None:
        hand["effective_bb"] = effective_bb

    physics_issues = _validate_preflop_bet_physics(
        preflop_actions,
        players_at_table,
        effective_bb=effective_bb,
    )
    if (
        hero_index == 0
        and first_round_count == players_at_table - 1
        and set(preflop_actions.split("-")) == {"F"}
        and not streets
    ):
        physics_issues.append("all_fold_walk_hero_first")
    if (
        players_at_table == 7
        and hero_position == "SB"
        and preflop_actions.startswith("R")
        and streets
    ):
        physics_issues.append("seven_max_sb_open_postflop_ambiguous")
    if physics_issues:
        diagnostics["preflop_physics_issues"] = physics_issues

    if hero_starting_stack is not None:
        hero_name = action_entries[hero_index].get("player_name") if hero_index is not None else None
        hand["hero_starting_stack"] = _hero_start(hero_name, named_stacks, hero_starting_stack, hero_stack)

    if streets:
        hand["streets"] = streets

    # Only include player_stacks if count matches players_at_table.
    # OCR stack detection is unreliable (includes pot values, wrong order).
    # Mismatched stacks cause position mapping errors downstream.
    if stacks and len(stacks) == players_at_table:
        hand["player_stacks"] = stacks

    if os.getenv("EFFBB_CAPTURE"):
        hand["__effbb_inputs__"] = {
            "columns": columns,
            "hero_stack": hero_stack,
            "hero_position": hero_position,
            "stacks": stacks,
            "named_stacks": named_stacks,
        }

    _flag_possible_ft(hand, table_color)

    # Pot consistency check
    conf_parts["pot_consistency"] = _check_pot_consistency(columns)

    # Player tracking check
    conf_parts["player_tracking"] = _check_player_tracking(
        action_entries, street_cols
    )

    conf_parts["ocr_confidence"] = 0.0 if physics_issues else _avg_ocr_confidence(columns)

    return hand, conf_parts, diagnostics


def _check_pot_consistency(columns: list[dict]) -> float:
    """Check if pot values are consistent across streets.

    Returns 0.0 to 1.0 confidence score.
    """
    pots = []
    for col in columns:
        if col.get("pot") is not None:
            pots.append(col["pot"])

    if len(pots) < 2:
        return 0.5  # Can't check with only 1 pot

    # Pots should be non-decreasing across streets
    increasing = all(pots[i] <= pots[i + 1] + 0.5 for i in range(len(pots) - 1))
    return 1.0 if increasing else 0.3


def _check_player_tracking(preflop_entries: list[dict],
                           street_cols: list[dict]) -> float:
    """Check that folded players don't reappear.

    Returns 0.0 to 1.0 confidence score.
    """
    folded = set()
    for entry in preflop_entries:
        pos = entry.get("position")
        if pos and (entry.get("action") or "").lower() == "fold":
            folded.add(pos)

    violations = 0
    total_checks = 0

    for col in street_cols:
        for entry in col.get("entries", []):
            pos = entry.get("position")
            if pos:
                total_checks += 1
                if pos in folded:
                    violations += 1
            # Track new folds
            if pos and (entry.get("action") or "").lower() == "fold":
                folded.add(pos)

    if total_checks == 0:
        return 0.5

    return max(0.0, 1.0 - violations / max(total_checks, 1))


def _avg_ocr_confidence(columns: list[dict]) -> float:
    """Average OCR confidence across all entries. Returns 0.0 to 1.0."""
    entries = [entry for col in columns for entry in col.get("entries", [])]
    if not entries:
        return 0.3
    valid = sum(1 for e in entries if e.get("action") and e["action"] != "Unknown")
    return valid / len(entries)


def _compute_confidence(parts: dict) -> float:
    """Compute weighted confidence score."""
    score = 0.0
    for key, weight in _CONF_WEIGHTS.items():
        score += parts.get(key, 0.0) * weight
    return min(1.0, max(0.0, score))


def _build_hints(table_result: dict, columns: list[dict],
                 hand: dict | None) -> dict:
    """Build hints dict with partial OCR data for OpenAI fallback."""
    hints = {}

    board = table_result.get("board_cards", [])
    if board:
        hints["board_cards"] = board

    hero = table_result.get("hero_cards", [])
    if hero:
        hints["hero_cards"] = hero

    # Surface high-confidence suit predictions even when the rank head was
    # uncertain (or the cards were cleared as duplicates due to a rank
    # confusion). The CNN's suit head is far more reliable than the rank
    # head, so handing OpenAI an authoritative suit list lets it focus
    # only on resolving the ranks.
    hero_details = table_result.get("hero_card_details") or []
    if len(hero_details) == 2 and all(
        d.get("suit") and d.get("suit_conf", 0.0) >= 0.90
        for d in hero_details
    ):
        hints["hero_card_suits"] = [d["suit"] for d in hero_details]

    color = table_result.get("table_color", "unknown")
    if color != "unknown":
        hints["table_color"] = color

    # Extract action summary from columns
    for col in columns:
        entries = col.get("entries", [])
        if entries:
            col_summary = []
            for e in entries:
                s = f"{e.get('position', '?')}: {e.get('action', '?')}"
                if e.get("size"):
                    s += f" {e['size']}"
                col_summary.append(s)
            if col_summary:
                hints[col["name"]] = col_summary

    if hand:
        hints["partial_hand"] = hand

    return hints if hints else None
