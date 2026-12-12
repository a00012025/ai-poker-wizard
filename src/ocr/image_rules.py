"""Rules for using OCR evidence without trusting uncertain cards or action lines."""

import copy
import os


def hero_cards_image_for_micro_read(
    image_bytes: bytes,
    *,
    fallback_mime_type: str = "image/jpeg",
) -> tuple[bytes, str]:
    """Return a tightly scoped hero-card image for the cards-only VLM.

    The full-image fallback has measured regressions because it lets the
    VLM re-interpret position/action/board fields.  For the micro-route,
    send only the bottom hero-card crop when possible.  If the OCR cropper
    cannot localize the cards, fall back to the original bytes so the
    cards-only prompt still works rather than failing the whole parse.
    """
    try:
        import cv2
        import numpy as np
        from src.ocr.region_detector import detect_regions
        from src.ocr.hero_cards import _hero_pair_healthy, _locate_hero_cards

        arr = np.frombuffer(image_bytes, dtype=np.uint8)
        image = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if image is None:
            return image_bytes, fallback_mime_type
        regions = detect_regions(image)
        table = regions.get("table") if regions else image
        crops = _locate_hero_cards(table)
        # H3839: the bright-blob localizer returned two tiny rank-only
        # slivers.  The montage showed K/2 but cropped both club glyphs,
        # so the cards-only VLM guessed spades and created an impossible
        # duplicate with the 2s turn.  Only use localized crops when the
        # pair has enough vertical geometry to contain rank *and* suit;
        # otherwise keep the wider hero-area fallback below.
        if len(crops) >= 2 and _hero_pair_healthy(crops[:2]):
            padded: list[np.ndarray] = []
            max_h = 0
            for crop in crops[:2]:
                if crop is None or crop.size == 0:
                    continue
                pad_y = max(2, int(crop.shape[0] * 0.08))
                pad_x = max(2, int(crop.shape[1] * 0.08))
                c = cv2.copyMakeBorder(
                    crop,
                    pad_y,
                    pad_y,
                    pad_x,
                    pad_x,
                    borderType=cv2.BORDER_CONSTANT,
                    value=(255, 255, 255),
                )
                padded.append(c)
                max_h = max(max_h, c.shape[0])
            if len(padded) >= 2:
                normalized = []
                for c in padded:
                    if c.shape[0] < max_h:
                        extra = max_h - c.shape[0]
                        c = cv2.copyMakeBorder(
                            c,
                            0,
                            extra,
                            0,
                            0,
                            borderType=cv2.BORDER_CONSTANT,
                            value=(255, 255, 255),
                        )
                    normalized.append(c)
                spacer = np.full((max_h, 10, 3), 255, dtype=np.uint8)
                montage = np.hstack([normalized[0], spacer, normalized[1]])
                ok, enc = cv2.imencode(".png", montage)
                if ok:
                    return enc.tobytes(), "image/png"

        # Conservative fallback crop: bottom-center hero area of the table.
        h, w = table.shape[:2]
        hero = table[int(h * 0.55) : int(h * 0.98), int(w * 0.24) : int(w * 0.72)]
        if hero.size:
            ok, enc = cv2.imencode(".png", hero)
            if ok:
                return enc.tobytes(), "image/png"
    except Exception:
        pass
    return image_bytes, fallback_mime_type


def merge_ocr_with_vision_hero_hand(ocr_hand: dict, vision_hero_hand: str) -> dict:
    """Take OCR's full hand parse, replace only hero_hand.

    Used when card_conf < threshold but structural_conf is high enough
    that we trust OCR's hero_position/stacks/actions/streets. Keeps the
    rest of OCR's parse intact so OpenAI can't override blind-based
    position detection (regression: H2790, where OpenAI's visual
    position read flipped SB → BB).
    """
    merged = dict(ocr_hand)
    merged["hero_hand"] = vision_hero_hand
    return merged


def restore_matching_ocr_depth(vision_hand: dict, ocr_hand: dict) -> dict:
    """Keep an OCR stack read when OpenAI omits it on the same action line."""
    if any(
        vision_hand.get(key) != ocr_hand.get(key)
        for key in ("hero_position", "players_at_table", "preflop_actions", "streets")
    ):
        return vision_hand
    depth = ocr_hand.get("effective_bb")
    if vision_hand.get("effective_bb") is None and isinstance(depth, (int, float)) and depth > 0:
        vision_hand = dict(vision_hand)
        vision_hand["effective_bb"] = depth
        start = ocr_hand.get("hero_starting_stack")
        if vision_hand.get("hero_starting_stack") is None and isinstance(start, (int, float)) and start > 0:
            vision_hand["hero_starting_stack"] = start
    return vision_hand


def cards_only_merge_safe(
    ocr_result: dict,
    vision_hero_hand: str | None,
) -> bool:
    """Whether a cards-only fallback may keep OCR's structural parse.

    The micro-route is high value only when OpenAI is constrained to hero
    cards and OCR's position/action/board structure is already trustworthy.
    This predicate mirrors the 718-hand precision gate: accept changed
    hero cards only above a classifier-confidence floor, accept unchanged
    cards only for structurally stable OCR/VLM shapes, and reject known
    board/action-risk diagnostics before falling through to full OpenAI.
    """
    hand = ocr_result.get("hand") or {}
    if not (hand.get("hero_position") and hand.get("preflop_actions")):
        return False

    if vision_hero_hand:
        candidate = dict(hand)
        candidate["hero_hand"] = vision_hero_hand
        from src.ocr.n8_parser import _duplicate_known_cards

        if _duplicate_known_cards(candidate):
            return False

    diagnostics = ocr_result.get("diagnostics") or {}
    physics_issues = diagnostics.get("preflop_physics_issues") or []
    allowed_physics = diagnostics.get("preflop_forced_collapse_repairs") and all(
        str(issue).startswith("too_few_initial_actions") for issue in physics_issues
    )
    if diagnostics.get("structural_risk_issues"):
        return False
    if physics_issues and not allowed_physics:
        return False

    card_conf = float(ocr_result.get("card_confidence") or 0.0)
    parts = ocr_result.get("confidence_parts") or {}
    ocr_conf = float(parts.get("ocr_confidence") or 0.0)
    pot_conf = float(parts.get("pot_consistency") or 0.0)
    player_conf = float(parts.get("player_tracking") or 0.0)
    original_hero = hand.get("hero_hand")
    changed = bool(
        vision_hero_hand and original_hero and vision_hero_hand != original_hero
    )

    if changed:
        return card_conf >= float(
            os.getenv("OCR_CARDS_ONLY_CHANGED_CARD_MIN", "0.38")
        )

    street_counts = diagnostics.get("street_entries_count") or {}
    street_pre_counts = diagnostics.get("street_entries_pre_collapse_count") or {}
    hidden_street_fragments = sum(
        max(
            0,
            int(street_pre_counts.get(name) or 0)
            - int(street_counts.get(name) or 0),
        )
        for name in ("flop", "turn", "river")
    )
    postflop_rows = sum(int(v or 0) for v in street_counts.values())
    pre_count = diagnostics.get("preflop_entries_count")
    pre_collapse = diagnostics.get("preflop_entries_pre_collapse_count")
    preloss = (
        pre_collapse - pre_count
        if isinstance(pre_collapse, int) and isinstance(pre_count, int)
        else 99
    )
    if player_conf < 0.5:
        return False
    if ocr_conf == 1.0 and card_conf >= 0.30 and pot_conf >= 0.5:
        return True
    if pot_conf < 1.0:
        return False
    if diagnostics.get("preflop_terminal_fold_repairs") and card_conf >= 0.60 and not postflop_rows:
        return True
    if diagnostics.get("vlm_recheck_outcome") != "corrected" or card_conf < 0.99:
        return False
    if not hidden_street_fragments:
        return True
    if postflop_rows:
        return False

    # Only these preflop shapes tolerate missing postflop fragments.
    tokens = [t for t in hand["preflop_actions"].split("-") if t]
    if not tokens:
        return False
    if hidden_street_fragments == 4:
        return tokens[0] == "C"
    if hidden_street_fragments != 3:
        return False
    if sum(t.startswith("AI") for t in tokens) != 1 or sum(t.startswith("R") for t in tokens) != 1:
        return False
    return (tokens[0] == "F" and tokens[-1] == "C") or (tokens[0].startswith("R") and preloss >= 10)


def can_keep_ocr_abstain_after_cards_only(
    *,
    confidence_abstain_with_ocr: bool,
    hero_hand_present: bool,
    cards_need_fallback: bool,
    original_hero_hand: str | None,
    vision_hero_hand: str | None,
) -> bool:
    """Whether to keep OCR after a cards-only re-read produced no repair.

    This is intentionally false when the card-confidence gate fired.  In
    that case OCR already told us its hero cards are untrustworthy; keeping
    the original hero_hand after OpenAI returns nothing (or repeats the
    same bad value) reintroduces the exact low-confidence card hallucination.
    Regression: H3473, hero KhJc was emitted/coached as AhAs.
    """
    return (
        confidence_abstain_with_ocr
        and hero_hand_present
        and not cards_need_fallback
        and (not vision_hero_hand or vision_hero_hand == original_hero_hand)
    )


def vision_ocr_context(
    ocr_result: dict | None,
    min_card_conf: float,
) -> tuple[dict | None, dict | None, bool]:
    """Return OCR hints/partial hand safe to pass into full OpenAI parse.

    OCR structural context is valuable, but a below-threshold hero-card
    classifier prediction must not be used as a strong visual hint.  When
    card_confidence is below the hard floor, remove only the card-specific
    hero fields while preserving board/action/stacks context for OpenAI.
    """
    if not ocr_result:
        return None, None, False

    hints = copy.deepcopy(ocr_result.get("hints") or {})
    partial = copy.deepcopy(ocr_result.get("hand") or {})
    try:
        card_conf = float(ocr_result.get("card_confidence") or 0.0)
    except (TypeError, ValueError):
        card_conf = 0.0
    low_card_conf = bool(partial) and card_conf < min_card_conf

    if low_card_conf:
        hints.pop("hero_cards", None)
        partial_hint = hints.get("partial_hand")
        if isinstance(partial_hint, dict):
            partial_hint.pop("hero_hand", None)
            partial_hint["hero_hand_low_confidence"] = True
        if partial:
            partial.pop("hero_hand", None)
            partial["hero_hand_low_confidence"] = True
        hints["hero_cards_low_confidence"] = {
            "card_confidence": card_conf,
            "min_required": min_card_conf,
            "instruction": (
                "Ignore OCR hero_cards/hero_hand; re-read hero's two "
                "bottom-center cards from the image."
            ),
        }

    return (hints or None), (partial or None), low_card_conf


def cards_disagreement(ocr_hand: dict, vision_hand: dict) -> dict | None:
    """Compare hero_hand + per-street board cards. Return a small dict
    describing the disagreement, or None if the two parses agree on
    every card."""
    diffs: dict = {}
    o_hero = ocr_hand.get("hero_hand")
    g_hero = vision_hand.get("hero_hand")
    if o_hero != g_hero:
        diffs["hero"] = {"ocr": o_hero, "gemini": g_hero}
    o_streets = ocr_hand.get("streets") or []
    g_streets = vision_hand.get("streets") or []
    for i in range(max(len(o_streets), len(g_streets))):
        o = o_streets[i] if i < len(o_streets) else {}
        g = g_streets[i] if i < len(g_streets) else {}
        o_board = o.get("board", o.get("card", ""))
        g_board = g.get("board", g.get("card", ""))
        if o_board != g_board:
            diffs.setdefault("streets", {})[str(i)] = {
                "ocr": o_board,
                "gemini": g_board,
            }
    return diffs or None
