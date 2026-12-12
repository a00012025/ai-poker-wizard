"""Main N8 replay screenshot parser.

Orchestrates region detection, table parsing, panel parsing, and hand
assembly into the JSON format expected by analyze_hand_full().
"""

import json
import logging
import os
from pathlib import Path

import cv2
import numpy as np

from src.hands.position_constants import POSITION_ORDERS
from .effbb import _compute_effective_bb
from .n8_actions import (
    _build_preflop_actions_from_order, _build_streets, _parse_preflop_token,
    _repair_forced_collapse_action_tail, _repair_implausible_open_raise_sizes,
    _repair_missing_allin_reaction_folds, _repair_terminal_fold_after_vlm_allin_call,
    _validate_preflop_bet_physics,
)
from .region_detector import detect_regions
from .table_parser import parse_table
from .panel_entries import (
    _estimate_table_size, _filter_action_entries, _fuzzy_name_match, _panel_columns,
)
from .panel_parser import parse_panel, normalize_position

log = logging.getLogger(__name__)

_CONFIG_PATH = Path(__file__).resolve().parent / "config" / "n8_default.json"
with open(_CONFIG_PATH) as f:
    _CONFIG = json.load(f)

_CONF_WEIGHTS = _CONFIG["confidence_weights"]
_CONF_THRESHOLD = _CONFIG["confidence_threshold"]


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
    """Limit board-card evidence to streets that have parsed action rows.

    The table-region card detector often sees bright hero-card or table chrome
    shapes in the turn/river slots even when the action panel has no entries
    for those streets. Hero/board duplicate repair should only treat cards as
    real board blockers when the panel proves that street was dealt; otherwise
    a false extra board card can rewrite a correct high-confidence hero card.
    """
    if not board_cards:
        return []
    max_cards = 0
    for col in street_cols:
        if not col.get("entries"):
            continue
        name = str(col.get("name") or "").lower()
        if name == "flop":
            max_cards = max(max_cards, 3)
        elif name == "turn":
            max_cards = max(max_cards, 4)
        elif name == "river":
            max_cards = max(max_cards, 5)
    return board_cards[:max_cards]

def _vlm_recheck_enabled() -> bool:
    return os.environ.get("OCR_VLM_RECHECK", "").lower() in ("1", "true", "on")


def _maybe_vlm_recheck(
    image_bytes, hand, confidence_parts, diagnostics, table_result, columns,
    *, recheck_fn=None,
):
    """Apply the Phase 11.D-c VLM structural re-check when enabled.

    On a suspect hand, asks a clean VLM oracle for the
    true seat count + hero position. Three outcomes:
      - VLM agrees with the parser → keep the parse (just flag agreement).
      - VLM disagrees → re-derive via ``force_table_size``; if the re-derived
        hero_position now matches the VLM, use the corrected hand.
      - Still disagrees after re-derivation → ABSTAIN (return hand=None) so a
        confident-but-wrong structure never emits; production routes these to
        the full OpenAI fallback instead.

    ``recheck_fn`` is injectable for tests; defaults to the live VLM call.
    """
    if not _vlm_recheck_enabled():
        return hand, confidence_parts, diagnostics
    if hand is None:
        if not _partial_columns_are_vlm_recoverable(columns):
            return hand, confidence_parts, diagnostics
        from .vlm_recheck import recheck_structure
        rc = (recheck_fn or recheck_structure)(image_bytes)
        if not rc:
            diagnostics["vlm_recheck"] = "no_result"
            return hand, confidence_parts, diagnostics
        hand2, cp2, diag2 = _assemble_hand(
            table_result,
            columns,
            force_table_size=rc["players_at_table"],
            force_hero_position=rc["hero_position"],
        )
        diag2["vlm_recheck"] = dict(rc)
        if hand2 is not None and hand2.get("hero_position") == rc["hero_position"]:
            diag2["vlm_recheck_outcome"] = "recovered"
            # Parse-none recovery is useful as a field-preserving fallback
            # artifact, but the 718-hand precision push showed the recovered
            # all-in tail is action-noisy (many exact cards/position but wrong
            # preflop token chains). Keep the hand attached for downstream
            # micro-routing / hints, while confidence-abstaining deterministic
            # emission until a grammar verifier can prove the action chain.
            cp2 = dict(cp2)
            cp2["ocr_confidence"] = 0.0
            return hand2, cp2, diag2
        diagnostics["vlm_recheck"] = dict(rc)
        diagnostics["vlm_recheck_outcome"] = "recover_failed"
        return hand, confidence_parts, diagnostics

    if hand is None:
        return hand, confidence_parts, diagnostics
    from .vlm_recheck import is_suspect, recheck_structure
    # Pass diagnostics so the ``reaction`` trigger mode can see
    # ``estimate_used_reaction_signal`` (the residual non-all-in structural
    # errors). The default ``allin`` mode ignores it.
    if not is_suspect({"hand": hand, "diagnostics": diagnostics}):
        return hand, confidence_parts, diagnostics
    rc = (recheck_fn or recheck_structure)(image_bytes)
    if not rc:
        diagnostics["vlm_recheck"] = "no_result"
        return hand, confidence_parts, diagnostics
    vlm_ts = rc["players_at_table"]
    vlm_pos = rc["hero_position"]
    diagnostics["vlm_recheck"] = dict(rc)
    if (hand.get("players_at_table") == vlm_ts
            and hand.get("hero_position") == vlm_pos):
        diagnostics["vlm_recheck_outcome"] = "agree"
        return hand, confidence_parts, diagnostics
    hand2, cp2, diag2 = _assemble_hand(
        table_result, columns, force_table_size=vlm_ts,
        force_hero_position=vlm_pos,
    )
    diag2["vlm_recheck"] = dict(rc)
    if hand2 is not None and hand2.get("hero_position") == vlm_pos:
        diag2["vlm_recheck_outcome"] = "corrected"
        # Focused VLM can correct seat count/position, but it does not verify
        # the action grammar.  On the precision-push test set, corrected
        # all-in tails were net-negative when emitted deterministically
        # (structure fixed, preflop tokens still wrong). Preserve the corrected
        # hand for downstream field-level fallback/hints, but confidence-
        # abstain deterministic emission until a grammar verifier accepts it.
        cp2 = dict(cp2)
        cp2["ocr_confidence"] = 0.0
        return hand2, cp2, diag2
    # Residual disagreement → confidence-abstain rather than emit a confident
    # wrong parse.  Keep the parser's hand attached so production can apply
    # field-level micro-routing (cards-only / keep OCR structure) instead of
    # destructive full-image OpenAI reparse.  The VLM is a structural oracle,
    # not card evidence, so preserve card_confidence for downstream routing.
    diagnostics["vlm_recheck_outcome"] = "abstain"
    cp = dict(confidence_parts)
    cp["ocr_confidence"] = 0.0
    return hand, cp, diagnostics


def _partial_columns_are_vlm_recoverable(columns: list[dict]) -> bool:
    """Whether a parse_none has enough OCR panel signal to ask VLM structure.

    This targets the all-in/row-collapse tail where cards and action rows exist
    but assembly cannot identify hero_position.  Empty-panel parse_none remains
    a full-OpenAI fallback problem.
    """
    for col in columns or []:
        if "pre" not in (col.get("name") or "").lower():
            continue
        entries = _filter_action_entries(col.get("entries") or [])
        if len(entries) < 4:
            return False
        return any(
            "all" in ((e.get("action") or "").lower())
            or (e.get("action") or "").lower() == "raise"
            for e in entries
        )
    return False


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
    """Parse N8 replay screenshot into hand JSON.

    Args:
        image_bytes: Raw image file bytes (JPEG/PNG)

    Returns:
        {
            "hand": dict|None,     # Hand JSON for analyze_hand_full()
            "hints": dict|None,    # Partial data for OpenAI fallback
            "confidence": float    # 0.0 to 1.0
        }
    """
    # Decode image
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    image = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    regions = detect_regions(image) if image is not None else None
    if regions is None:
        return {
            "hand": None,
            "hints": None,
            "confidence": 0.0,
            "diagnostics": _build_diagnostics({}, []),
        }

    # Step 2: parse table (pass full image + divider so hero localization can
    # search a band straddling the divider — hero cards are often clipped by it)
    table_result = parse_table(
        regions["table"],
        full_image=image,
        divider_y=regions.get("divider_y"),
    )

    # Step 3: parse panel
    panel_result = parse_panel(regions["panel"])
    columns = panel_result.get("columns", [])

    # Step 4: assemble hand JSON
    hand, confidence_parts, diagnostics = _assemble_hand(table_result, columns)

    # Step 4b (Phase 11.D-c): selective VLM structural re-check. Flag-gated;
    # only fires on suspect (all-in/multiway) hands. Fixes the confident
    # table-size/position errors the row-counting estimate can't catch.
    hand, confidence_parts, diagnostics = _maybe_vlm_recheck(
        image_bytes, hand, confidence_parts, diagnostics,
        table_result, columns,
    )
    _apply_structural_confidence_demotions(hand, confidence_parts, diagnostics)

    duplicate_cards = _duplicate_known_cards(hand)
    if duplicate_cards:
        diagnostics["duplicate_cards"] = duplicate_cards
        # Do not let an impossible exact-card duplicate pass the FAST or
        # cards-only OpenAI paths.  This is a board/structure problem, so a
        # full image parse is required.
        confidence_parts["card_confidence"] = 0.0
        confidence_parts["ocr_confidence"] = 0.0

    # Step 5: compute confidence
    confidence = _compute_confidence(confidence_parts)
    safe_emit_reason = _safe_emit_override_reason(
        hand, confidence_parts, diagnostics
    )
    if safe_emit_reason:
        diagnostics["safe_emit_reason"] = safe_emit_reason

    # Step 6: build hints for low confidence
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
        "hero_card_details": table_result.get("hero_card_details") or [],
        "board_card_details": table_result.get("board_card_details") or [],
        "safe_emit_reason": safe_emit_reason,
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
        and not diagnostics.get("vlm_recheck_outcome")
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


def _build_diagnostics(
    table_result: dict,
    columns: list[dict],
    *,
    preflop_col: dict | None = None,
    action_entries: list[dict] | None = None,
    players_at_table_raw: int | None = None,
    players_at_table_final: int | None = None,
    estimate_used_reaction_signal: bool = False,
) -> dict:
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
        "players_at_table_raw": players_at_table_raw,
        "players_at_table_final": players_at_table_final,
        "estimate_used_reaction_signal": estimate_used_reaction_signal,
        "dealer_button_seat": table_result.get("dealer_button_seat"),
        "dealer_button_conf": float(table_result.get("dealer_button_conf") or 0.0),
        "ensemble_used": bool(table_result.get("ensemble_used")),
        "preflop_entries_count": len(action_entries or []),
        "preflop_entries_pre_collapse_count": (
            preflop_col.get("entries_pre_collapse_count") if preflop_col else None
        ),
        "street_entries_count": street_entries_count,
        "street_entries_pre_collapse_count": street_entries_pre_collapse_count,
    }


def _assemble_hand(
    table_result: dict,
    columns: list[dict],
    *,
    force_table_size: int | None = None,
    force_hero_position: str | None = None,
) -> tuple[dict | None, dict, dict]:
    """Assemble hand JSON from parsed table and panel data.

    ``force_table_size`` / ``force_hero_position`` (Phase 11.D-c/precision
    push) override row-counting with trusted focused-VLM structure, allowing
    row-collapse parse_none hands to keep deterministic card/action evidence
    instead of falling back to a destructive full-image reparse.

    Uses position-order-based inference: in N8 PreFlop column, entries
    appear in strict position order (UTG first, BB last). Combined with
    entry count, we determine table size and assign positions.

    Returns:
        (hand_dict or None, confidence_parts dict, diagnostics dict)
    """
    conf_parts = {
        "pot_consistency": 0.0,
        "player_tracking": 0.0,
        "ocr_confidence": 0.5,
        "card_confidence": 0.0,
    }

    board_cards = table_result.get("board_cards", [])
    hero_cards = table_result.get("hero_cards", [])
    table_color = table_result.get("table_color", "unknown")
    diagnostics = _build_diagnostics(table_result, columns)
    forced_structure_reassembly = (
        force_table_size is not None or force_hero_position is not None
    )

    blinds_col, preflop_col, street_cols, promoted_misnamed_preflop = _panel_columns(columns)
    if promoted_misnamed_preflop:
        diagnostics["promoted_misnamed_preflop"] = True
    if forced_structure_reassembly:
        diagnostics["forced_structure_reassembly"] = True

    conflict_board_cards = _board_cards_supported_by_panel(
        board_cards, street_cols
    )
    if conflict_board_cards:
        _, hero_cards = _resolve_hero_board_conflict(
            conflict_board_cards,
            hero_cards,
            hero_details=table_result.get("hero_card_details"),
        )

    # Card confidence — use actual hero detection quality from table parser.
    # Don't boost based on board legibility: CardCNN runs hero and board
    # crops independently, so board cards being clear says nothing about
    # hero rank reliability. Regression: H2822 — hero 8s/8d classified at
    # 0.611, +0.1 board boost pushed it to 0.711 (just above the 0.70
    # MIN_CARD_CONF gate), letting the wrong "9s8d" prediction ship.
    #
    # Also do not let false board-card detections rewrite correct hero
    # cards on preflop-only hands. Natural8 screenshots can show bright
    # hero-card blobs in the table center detector's search window even
    # when no flop exists; conflict resolution is only useful when the
    # action panel proves a postflop street happened.
    hero_card_conf = table_result.get("hero_card_conf", 0.0)
    if hero_cards and len(hero_cards) == 2:
        conf_parts["card_confidence"] = hero_card_conf

    if preflop_col is None:
        return None, conf_parts, diagnostics

    preflop_entries = preflop_col.get("entries", [])

    # Filter out false hero entries (avatar markers without action text)
    action_entries = _filter_action_entries(preflop_entries)
    diagnostics = _build_diagnostics(
        table_result,
        columns,
        preflop_col=preflop_col,
        action_entries=action_entries,
    )
    if promoted_misnamed_preflop:
        diagnostics["promoted_misnamed_preflop"] = True
    if forced_structure_reassembly:
        diagnostics["forced_structure_reassembly"] = True

    if not action_entries:
        return None, conf_parts, diagnostics

    for entry in action_entries:
        if "_position_missing_before_order" not in entry:
            entry["_position_missing_before_order"] = not (
                (entry.get("position") or "").strip()
            )

    # Determine table size from entry count
    players_at_table_raw, estimate_used_reaction_signal = _estimate_table_size(action_entries)

    # VLM structural override (Phase 11.D-c): the row-counting estimate fails
    # confidently on all-in/multiway hands. When a vision re-check
    # supplies the true seat count we trust it (validated clean oracle) and let
    # the existing, well-tested position-assignment path re-derive everything
    # from the corrected table size — no bespoke re-alignment needed.
    if force_table_size is not None:
        players_at_table_raw = force_table_size
        estimate_used_reaction_signal = False
    players_at_table = players_at_table_raw

    # Natural8 tournament replays in the paired PokerCraft corpus are 8-max.
    # A ninth visible preflop row has consistently been a duplicate/re-action
    # fragment (often an all-in overlay or caller response), not a real ninth
    # seat.  Cap the N8 parser at eight seats so those fragments stay in the
    # re-action tail instead of shifting all positions through a 9-max order.
    # A trusted VLM override may legitimately report 9-max, so only clamp the
    # heuristic estimate; respect an explicit override up to 9.
    if force_table_size is not None:
        players_at_table = min(max(players_at_table, 2), 9)
    else:
        players_at_table = min(max(players_at_table, 2), 8)
    first_round_count = players_at_table

    # If every visible preflop entry is a fold, action stops once the last
    # player before the big blind folds, so the BB never receives a decision
    # row.  The visible action count is
    # therefore one smaller than the number of players at the table.  Use
    # the larger table size for position assignment, but keep the action
    # string limited to the rows that actually exist so we do not append a
    # phantom BB fold.  Without this, 8-max fold-through screenshots were
    # treated as 7-max, shifting hero_position one seat toward the blinds.
    if (
        2 <= len(action_entries) < 9
        and all((e.get("action") or "").lower() == "fold" for e in action_entries)
    ):
        # A forced (VLM) seat count is authoritative; only adjust the action
        # string length (first_round_count), not the table size itself.
        if force_table_size is None:
            players_at_table = min(len(action_entries) + 1, 8)
        first_round_count = len(action_entries)

    diagnostics = _build_diagnostics(
        table_result,
        columns,
        preflop_col=preflop_col,
        action_entries=action_entries,
        players_at_table_raw=players_at_table_raw,
        players_at_table_final=players_at_table,
        estimate_used_reaction_signal=estimate_used_reaction_signal,
    )
    if promoted_misnamed_preflop:
        diagnostics["promoted_misnamed_preflop"] = True
    if forced_structure_reassembly:
        diagnostics["forced_structure_reassembly"] = True
    pos_order = POSITION_ORDERS.get(players_at_table, POSITION_ORDERS[8])
    # Assign positions by entry order (first entry = first position, etc.)
    # Only the FIRST hero entry determines hero_position; later hero
    # entries are re-actions (hero acting again after being raised).
    hero_position = None
    hero_index = None
    hero_position_source = None
    for i, entry in enumerate(action_entries[:first_round_count]):
        if i < len(pos_order):
            entry["position"] = pos_order[i]
            if entry["type"] == "hero" and hero_position is None:
                hero_position = pos_order[i]
                hero_index = i
                hero_position_source = "preflop_index_order"

    # Mark re-action entries (beyond first round)
    for i, entry in enumerate(action_entries[first_round_count:], first_round_count):
        entry["_is_reaction"] = True

    # If hero was assigned to a FOLD position (false hero marker), look for
    # the actual hero entry — might be beyond [:players_at_table] due to
    # duplicate position entries pushing BB's check out of range.
    if hero_position and hero_index is not None:
        hero_entry = action_entries[hero_index]
        hero_action = (hero_entry.get("action") or "").lower()
        if hero_action == "fold":
            # Hero can't fold preflop and still appear in postflop — find
            # the real hero entry (non-fold, with hero marker)
            for j, entry in enumerate(action_entries):
                if j == hero_index:
                    continue
                if entry["type"] != "hero":
                    continue
                act = (entry.get("action") or "").lower()
                if act != "fold":
                    # This is the real hero — assign to last position (BB)
                    # since it's typically a BB check after limps
                    if j >= players_at_table:
                        hero_position = pos_order[-1] if pos_order else "BB"
                    elif j < len(pos_order):
                        hero_position = pos_order[j]
                    hero_index = j
                    hero_position_source = "hero_fold_recovery"
                    break

    # Check blinds column for hero position override
    hero_blind_detected = 0.0
    if blinds_col:
        blinds_entries = blinds_col.get("entries", [])
        for entry in blinds_entries:
            if entry["type"] == "hero":
                action_text = (entry.get("action") or "").lower()
                size = entry.get("size")
                if "sb" in action_text or size == 0.5:
                    hero_position = "SB"
                    hero_blind_detected = 0.5
                    hero_position_source = "blind_column"
                elif "bb" in action_text or size == 1.0:
                    hero_position = "BB"
                    hero_blind_detected = 1.0
                    hero_position_source = "blind_column"

    # Do not override the action-panel hero position from table dealer-button
    # detection.  The button detector uses fixed seat anchors for table
    # geometry, but replay screenshots include crop/scale variants where a
    # high-confidence button blob maps to the wrong seat.  The action panel is
    # already ordered by preflop seat and gives the direct hero row; overriding
    # it shifted otherwise exact 8-max hands to BB.

    # Surface how hero_position was derived + blind-consistency for the
    # calibrator. position_wrong is 39% of wrong emits and the v2 schema is
    # blind to it (position was only "assigned or not"). The derivation
    # source, hero's seat ordinality, and whether a detected blind agrees
    # with the assigned position give the calibrator something to reject on.
    if force_hero_position:
        forced = normalize_position(str(force_hero_position))
        if forced in pos_order:
            hero_position = forced
            hero_index = pos_order.index(forced)
            hero_position_source = (
                "vlm_force_position"
                if hero_position_source is None
                else f"{hero_position_source}+vlm_force_position"
            )

    diagnostics["hero_position_source"] = hero_position_source
    diagnostics["hero_seat_index"] = hero_index
    diagnostics["hero_blind_detected"] = hero_blind_detected
    expected_blind = (
        1.0 if hero_position == "BB"
        else 0.5 if hero_position == "SB"
        else 0.0
    )
    # Consistent when no blind was detected (can't contradict) or the
    # detected blind matches the position's expected blind. A detected
    # blind that disagrees with the assigned position is the tell.
    diagnostics["hero_blind_consistent"] = (
        hero_blind_detected == 0.0 or hero_blind_detected == expected_blind
    )

    if not hero_position:
        return None, conf_parts, diagnostics

    # Build preflop_actions string using assigned positions
    preflop_actions = _build_preflop_actions_from_order(
        action_entries, pos_order, hero_position, players_at_table,
        first_round_count=first_round_count,
    )

    if not preflop_actions:
        return None, conf_parts, diagnostics

    # A raise/bet with no size is not solver-ready: using a placeholder raise
    # corrupts pot reconstruction and can map later street actions to the
    # wrong solver node.  Return no deterministic hand so production falls
    # back to OpenAI vision with the partial OCR hints.
    missing_raise_sizes = sum(
        1 for e in action_entries
        if (e.get("action") or "").lower() in ("raise", "bet")
        and e.get("size") is None
    )
    if missing_raise_sizes:
        conf_parts["ocr_confidence"] = 0.0
        return None, conf_parts, diagnostics

    # Build hero_hand — sort by rank (higher first), standard poker notation
    _RANK_ORDER = "23456789TJQKA"
    hero_hand = ""
    if hero_cards and len(hero_cards) == 2:
        c1, c2 = hero_cards[0], hero_cards[1]
        r1 = c1[0] if len(c1) >= 2 else ""
        r2 = c2[0] if len(c2) >= 2 else ""
        idx1 = _RANK_ORDER.index(r1) if r1 in _RANK_ORDER else -1
        idx2 = _RANK_ORDER.index(r2) if r2 in _RANK_ORDER else -1
        if idx1 >= idx2:
            hero_hand = c1 + c2
        else:
            hero_hand = c2 + c1

    if not hero_position:
        return None, conf_parts, diagnostics

    # Determine active players after preflop (didn't fold)
    active_positions = []
    for i, entry in enumerate(action_entries[:first_round_count]):
        pos = entry.get("position", pos_order[i] if i < len(pos_order) else None)
        action = (entry.get("action") or "").lower()
        if action != "fold" and pos:
            active_positions.append(pos)
    # Also check re-action entries (calls after 3bet etc.)
    for entry in action_entries[first_round_count:]:
        action = (entry.get("action") or "").lower()
        pos = entry.get("position")
        if action == "fold" and pos and pos in active_positions:
            active_positions.remove(pos)

    # Reconcile postflop entry positions with preflop's index-assigned ones.
    # Regression for H2810 (7-max): N8 used badges {UTG, UTG+1, MP, CO, BTN,
    # SB, BB} but our 7-max pos_order is [UTG, LJ, HJ, CO, BTN, SB, BB], so
    # the third entry's badge alias landed on LJ while the index assignment
    # promoted it to HJ. The flop column kept the LJ badge alias, but the
    # preflop_actions string treated LJ as folded — so _fix_folded_players
    # later stripped the opponent's flop bet/fold entries entirely, leaving
    # only the hero's two actions and producing nonsense GTO advice.
    #
    # Build a player_name → canonical-position map from the (already
    # reassigned) preflop entries and apply it to every postflop entry that
    # carries the same name. Names come from the panel's avatar text and
    # can drift slightly across columns, so use the existing fuzzy matcher.
    name_to_pos: list[tuple[str, str]] = []
    for entry in action_entries[:first_round_count]:
        if entry.get("type") == "hero":
            continue
        nm = (entry.get("player_name") or "").strip()
        pos = entry.get("position")
        if nm and pos:
            name_to_pos.append((nm, pos))
    if name_to_pos:
        for col in street_cols:
            for sub_entry in col.get("entries", []):
                if sub_entry.get("type") == "hero":
                    continue
                sub_name = (sub_entry.get("player_name") or "").strip()
                if not sub_name:
                    continue
                for ref_name, ref_pos in name_to_pos:
                    if _fuzzy_name_match(sub_name, ref_name):
                        sub_entry["position"] = ref_pos
                        # Reconcile the same actor for cross-street chip accounting
                        # when Hero contests the pot (H2842).
                        if hero_position in active_positions and ref_pos in active_positions:
                            sub_entry["player_name"] = ref_name
                        break

    # Build streets with position context
    streets = _build_streets(street_cols, board_cards, pos_order,
                             hero_position, active_positions)

    # Effective BB: compute from hero's displayed stack + total investment.
    # Displayed stacks are end-of-hand remaining, so:
    #   hero_starting = hero_displayed + hero_invested  (conservative)
    # This gives hero's starting stack, which bounds effective_bb.
    hero_stack = table_result.get("hero_stack")
    stacks = table_result.get("player_stacks", [])
    named_stacks = table_result.get("named_stacks", [])
    effective_bb, hero_starting_stack, _effbb_conf = _compute_effective_bb(
        columns, hero_stack, hero_position, stacks, named_stacks,
    )

    # Offline depth fixtures capture the raw inputs to replay
    # _compute_effective_bb without re-OCR. Gated by env var; no prod cost.
    if os.getenv("EFFBB_CAPTURE"):
        hand_capture = {
            "columns": columns,
            "hero_stack": hero_stack,
            "hero_position": hero_position,
            "stacks": stacks,
            "named_stacks": named_stacks,
        }
    else:
        hand_capture = None

    preflop_actions, preflop_size_repairs = _repair_implausible_open_raise_sizes(
        preflop_actions, action_entries, preflop_col.get("pot"),
        next((c.get("pot") for c in street_cols if c["name"].lower() == "flop"), None),
    )
    if preflop_size_repairs:
        diagnostics["preflop_size_repairs"] = preflop_size_repairs
    pre_count = diagnostics.get("preflop_entries_count")
    pre_collapse = diagnostics.get("preflop_entries_pre_collapse_count")
    preloss = (
        pre_collapse - pre_count
        if isinstance(pre_collapse, int) and isinstance(pre_count, int)
        else 99
    )
    preflop_actions, allin_reaction_repairs = _repair_missing_allin_reaction_folds(
        preflop_actions,
        players_at_table,
        max_raw_loss=7,
        raw_loss=preloss,
    )
    if allin_reaction_repairs:
        diagnostics["preflop_allin_reaction_repairs"] = allin_reaction_repairs

    preflop_actions, terminal_fold_repairs = _repair_terminal_fold_after_vlm_allin_call(
        preflop_actions,
        diagnostics,
    )
    if terminal_fold_repairs:
        diagnostics["preflop_terminal_fold_repairs"] = terminal_fold_repairs

    preflop_actions, forced_collapse_repairs = _repair_forced_collapse_action_tail(
        preflop_actions,
        diagnostics,
    )
    if forced_collapse_repairs:
        diagnostics["preflop_forced_collapse_repairs"] = forced_collapse_repairs

    hand = {
        "gametype": "MTTGeneral",
        "hero_hand": hero_hand,
        "hero_position": hero_position,
        "players_at_table": players_at_table,
        "preflop_actions": preflop_actions,
    }

    # effective_bb abstention now lives inside _compute_effective_bb (the
    # dual-estimator confidence gate). The old external sanity gate — the
    # `< max_preflop_raise` null AND the `> hero_stack*5` displayed×5 null —
    # is removed: the physical-floor half is folded into the function's
    # confidence, and the displayed×5 half false-nulled deep-invested hero
    # hands (hero displayed ~3-5bb after heavy action, true effective ~30-60bb).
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
        # Keep the partial structure for hints / field-level repair, but do
        # not let an impossible action chain pass confidence gates.
        conf_parts["ocr_confidence"] = 0.0

    # Compute hero's starting stack from named_stacks (more reliable than table hero detection)
    # The table parser may misidentify the bottom-center player as hero.
    # Use the panel's hero name + named_stacks match for the correct displayed stack.
    if hero_starting_stack is not None:
        hero_name_from_panel = None
        if hero_index is not None and hero_index < len(action_entries):
            hero_name_from_panel = action_entries[hero_index].get("player_name")
        if hero_name_from_panel and named_stacks:
            for ns in named_stacks:
                if ns.get("name") and _fuzzy_name_match(hero_name_from_panel, ns["name"]):
                    # Recompute hero starting from correct displayed stack
                    hero_display = ns["stack"]
                    # hero_perm was computed in _compute_effective_bb; approximate from
                    # hero_starting_stack - hero_stack (table hero display)
                    # Instead, use: hero_starting = hero_display + total_invested
                    # total_invested = hero_starting_stack - (hero_stack or 0)
                    hero_invested = hero_starting_stack - (hero_stack or 0)
                    corrected = round(hero_display + hero_invested, 1)
                    if corrected > 0 and corrected != hero_starting_stack:
                        hero_starting_stack = corrected
                    break
        hand["hero_starting_stack"] = hero_starting_stack

    if streets:
        hand["streets"] = streets

    # Only include player_stacks if count matches players_at_table.
    # OCR stack detection is unreliable (includes pot values, wrong order).
    # Mismatched stacks cause position mapping errors downstream.
    if stacks and len(stacks) == players_at_table:
        hand["player_stacks"] = stacks

    if hand_capture is not None:
        hand["__effbb_inputs__"] = hand_capture

    # Purple felt is a final-table SIGNAL on N8, not a guarantee — auto-setting
    # ICM/FT from it over-triggered ICM analysis (H3518: an 8-handed purple
    # table judged FT). Don't commit; flag it so the bot ASKS the user to
    # confirm (chip-EV analysis runs meanwhile). User text keywords like
    # "FT/決賽桌" still opt in directly via poker_session parsing.
    _flag_possible_ft(hand, table_color)

    # Pot consistency check
    conf_parts["pot_consistency"] = _check_pot_consistency(columns)

    # Player tracking check
    conf_parts["player_tracking"] = _check_player_tracking(
        action_entries, street_cols
    )

    # OCR confidence from entries.  Keep the hard penalty when an aggressive
    # action is missing its size; the structure can still be useful, but it
    # should not pass production confidence gates as solver-ready.
    if missing_raise_sizes or physics_issues:
        conf_parts["ocr_confidence"] = 0.0
    else:
        conf_parts["ocr_confidence"] = _avg_ocr_confidence(columns)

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
    # We don't have direct access to OCR conf from entries,
    # so approximate: if entries exist with actions, confidence is decent
    total_entries = 0
    valid_entries = 0

    for col in columns:
        for entry in col.get("entries", []):
            total_entries += 1
            if entry.get("action") and entry["action"] != "Unknown":
                valid_entries += 1

    if total_entries == 0:
        return 0.3

    return min(1.0, valid_entries / max(total_entries, 1))


def _compute_confidence(parts: dict) -> float:
    """Compute weighted confidence score."""
    score = 0.0
    for key, weight in _CONF_WEIGHTS.items():
        score += parts.get(key, 0.0) * weight
    return min(1.0, max(0.0, score))


def _preflop_type_tokens(hand: dict | None) -> list[str]:
    """Return preflop action type tokens, ignoring numeric sizes."""
    if not hand:
        return []
    tokens: list[str] = []
    for tok in (hand.get("preflop_actions") or "").split("-"):
        tok = tok.strip().upper()
        if not tok:
            continue
        if tok.startswith("AI"):
            tokens.append("AI")
        elif tok.startswith("R"):
            tokens.append("R")
        else:
            tokens.append(tok)
    return tokens


def _safe_emit_override_reason(
    hand: dict | None,
    confidence_parts: dict,
    diagnostics: dict,
) -> str | None:
    """Return a guarded reason for emitting below the global confidence gate.

    The blended confidence score is intentionally conservative: missing raise
    sizes and weak postflop player tracking can push otherwise exact parses
    below the benchmark's 0.88 emission threshold.  These predicates recover
    only shapes whose risk is bounded by strong card confidence plus stable
    action/table diagnostics.  Known danger shapes stay abstained: low card
    confidence, ambiguous all-in grammar, missing effective stack on fragile
    all-in rows, and reaction/table-size mismatches.
    """
    if not hand:
        return None
    physics_issues = diagnostics.get("preflop_physics_issues") or []
    all_fold_hero_first_only = bool(physics_issues) and all(
        str(issue).startswith("all_fold_walk_hero_first")
        for issue in physics_issues
    )
    if physics_issues and not all_fold_hero_first_only:
        return None
    if diagnostics.get("structural_risk_issues"):
        return None
    vlm_outcome = diagnostics.get("vlm_recheck_outcome")
    if vlm_outcome == "abstain":
        return None
    if (
        vlm_outcome == "corrected"
        and not diagnostics.get("promoted_misnamed_preflop")
        and not diagnostics.get("preflop_terminal_fold_repairs")
        and not diagnostics.get("preflop_forced_collapse_repairs")
    ):
        return None

    card_conf = float(confidence_parts.get("card_confidence") or 0.0)
    pot_conf = float(confidence_parts.get("pot_consistency") or 0.0)
    player_conf = float(confidence_parts.get("player_tracking") or 0.0)
    ocr_conf = float(confidence_parts.get("ocr_confidence") or 0.0)
    pre_count = diagnostics.get("preflop_entries_count")
    pre_collapse = diagnostics.get("preflop_entries_pre_collapse_count")
    preloss = (
        (pre_collapse - pre_count)
        if isinstance(pre_collapse, int) and isinstance(pre_count, int)
        else 99
    )
    raw_players = diagnostics.get("players_at_table_raw")
    final_players = diagnostics.get("players_at_table_final")
    postflop_rows = sum(
        int(v or 0)
        for v in (diagnostics.get("street_entries_count") or {}).values()
    )
    street_counts = diagnostics.get("street_entries_count") or {}
    street_pre_counts = diagnostics.get("street_entries_pre_collapse_count") or {}
    max_street_loss = max(
        (
            int(street_pre_counts.get(name) or 0)
            - int(street_counts.get(name) or 0)
        )
        for name in ("flop", "turn", "river")
    )
    hidden_street_fragments = sum(
        max(0, int(street_pre_counts.get(name) or 0) - int(street_counts.get(name) or 0))
        for name in ("flop", "turn", "river")
    )
    used_reaction_signal = bool(
        diagnostics.get("estimate_used_reaction_signal")
    )
    tokens = _preflop_type_tokens(hand)
    has_allin = "AI" in tokens
    raise_count = tokens.count("R")
    effective_missing = hand.get("effective_bb") is None

    if vlm_outcome == "recovered":
        if (
            card_conf >= 0.99
            and pot_conf == 1.0
            and player_conf >= 0.5
            and preloss <= 9
            and postflop_rows == 0
        ):
            return "vlm_recovered_stable_preflop"
        if (
            card_conf >= 0.996
            and pot_conf >= 0.3
            and player_conf >= 0.5
            and postflop_rows == 0
            and (preloss <= 9 or hidden_street_fragments > 0)
        ):
            return "vlm_recovered_preflop_high_card"
        if (
            card_conf >= 0.99
            and pot_conf >= 0.5
            and player_conf >= 0.5
            and not has_allin
            and max_street_loss <= 2
        ):
            return "vlm_recovered_no_allin_low_collapse"
        return None

    if (
        vlm_outcome == "corrected"
        and diagnostics.get("promoted_misnamed_preflop")
        and isinstance(pre_count, int)
        and 3 <= pre_count <= 4
        and postflop_rows == 0
        and has_allin
        and card_conf >= 0.98
        and pot_conf >= 0.5
        and player_conf >= 0.5
    ):
        return "promoted_preflop_short_allin_vlm"
    if diagnostics.get("preflop_terminal_fold_repairs"):
        raw_toks = [t for t in (hand.get("preflop_actions") or "").split("-") if t]
        parsed_toks = [_parse_preflop_token(t) for t in raw_toks]
        if (
            parsed_toks
            and (
                (
                    parsed_toks[0][0] == "AI"
                    and parsed_toks[0][1] is not None
                )
                or parsed_toks[0][0] == "F"
            )
            and sum(1 for typ, _amt in parsed_toks if typ == "AI") == 1
            and card_conf >= 0.95
            and pot_conf >= 1.0
            and player_conf >= 0.5
        ):
            return "terminal_fold_trimmed_single_allin"
    if diagnostics.get("preflop_forced_collapse_repairs"):
        raw_toks = [t for t in (hand.get("preflop_actions") or "").split("-") if t]
        parsed_toks = [_parse_preflop_token(t) for t in raw_toks]
        if (
            parsed_toks
            and card_conf >= 0.99
            and pot_conf >= 1.0
            and player_conf >= 0.5
            and any(typ in {"AI", "R"} and amt is not None for typ, amt in parsed_toks)
        ):
            return "forced_collapse_repaired_vlm"
    if vlm_outcome == "corrected":
        return None

    high_card_base = card_conf >= 0.998 and pot_conf >= 0.5 and player_conf >= 0.5

    if (
        preloss >= 10
        and postflop_rows == 0
        and not diagnostics.get("vlm_recheck_outcome")
    ):
        return None

    if (
        all_fold_hero_first_only
        and tokens
        and all(tok == "F" for tok in tokens)
        and postflop_rows == 0
        and int(final_players or 0) >= 7
        and card_conf >= 0.95
        and player_conf >= 0.5
    ):
        return "all_fold_hero_first_large_table"
    if all_fold_hero_first_only:
        return None

    if high_card_base and not has_allin and raise_count <= 1:
        return "simple_preflop_high_card"

    if (
        tokens
        and all(tok == "F" for tok in tokens)
        and postflop_rows == 0
        and card_conf >= 0.95
        and player_conf >= 0.5
        and ocr_conf == 1.0
    ):
        return "all_fold_high_card"

    if (
        card_conf >= 0.60
        and pot_conf >= 0.3
        and player_conf >= 0.5
        and ocr_conf == 1.0
        and not has_allin
    ):
        return "no_allin_structural_high_card"

    if (
        card_conf >= 0.80
        and not has_allin
        and not diagnostics.get("structural_risk_issues")
        and max_street_loss <= 2
    ):
        return "no_allin_low_street_collapse"

    danger_complex = (
        bool(tokens and tokens[-1] == "AI")
        or bool(tokens and tokens[0] == "R")
        or (effective_missing and preloss <= 2)
        or (effective_missing and raw_players != final_players)
        or (
            postflop_rows > 0
            and raw_players != final_players
            and ocr_conf == 0.0
            and raise_count >= 2
            and preloss <= 7
        )
    )
    if (
        card_conf >= 0.999
        and pot_conf >= 0.5
        and player_conf >= 0.5
        and not danger_complex
    ):
        return "high_card_complex_non_danger"

    if (
        card_conf >= 0.999
        and ocr_conf == 1.0
        and pot_conf == 1.0
        and preloss <= 1
        and not has_allin
        and postflop_rows > 0
        and not used_reaction_signal
    ):
        return "stable_postflop_high_card"

    return None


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
