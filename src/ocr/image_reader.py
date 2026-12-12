"""Choose an OCR result, a focused card repair or a full screenshot read."""

import asyncio
import json
import os
import re
from functools import partial

from src.coach.prompts import HERO_HAND_ONLY_PROMPT, IMAGE_PARSE_PROMPT
from src.hands import parsing as hand_parsing
from src.ocr import image_rules as image_hand_rules


def _can_repair(result, unreliable_cards, abstained):
    parts = result.get("confidence_parts") or {}
    structural = sum(parts.get(key, 0) for key in (
        "pot_consistency", "player_tracking", "ocr_confidence",
    )) / 3
    minimum = (os.getenv("OCR_STRUCTURAL_MIN", "0.80") if unreliable_cards
               else os.getenv("OCR_ABSTAIN_STRUCTURAL_MIN", "0.50"))
    if structural < float(minimum):
        return False
    # H3433. Large OCR collapse losses can hide a re-raise on a later street.
    diag = result.get("diagnostics") or {}
    raw = diag.get("street_entries_pre_collapse_count") or {}
    counts = diag.get("street_entries_count") or {}
    limit = int(os.getenv("OCR_POSTFLOP_COLLAPSE_LOSS_MAX", "4"))
    return abstained or all(
        int(n) - int(counts.get(street) or 0) <= limit
        for street, n in raw.items() if n is not None
    )


async def _read_cards(image_bytes, mime_type, ocr_hand, hints, read_json, usage_acc):
    """Use the cropped cards only, leaving position, actions and stacks intact."""
    prompt_text = HERO_HAND_ONLY_PROMPT
    ctx = {
        "hero_position": ocr_hand.get("hero_position"),
        "players_at_table": ocr_hand.get("players_at_table"),
    }
    prompt_text += (
        f"\n\nOCR 已確定的上下文（請僅作為定位 hero 的參考，不要重新判斷）："
        f"{json.dumps(ctx, ensure_ascii=False)}"
    )
    if hints and hints.get("hero_card_suits"):
        suits = hints["hero_card_suits"]
        prompt_text += (
            f"\n\nCardCNN suit 分類器對 hero 兩張牌花色高信心，"
            f"由左至右為 {suits}（hero_hand 須以 rank 大者排前）。"
        )

    hero_image_bytes, hero_mime_type = image_hand_rules.hero_cards_image_for_micro_read(
        image_bytes, fallback_mime_type=mime_type
    )

    result = await read_json(
        hero_image_bytes, hero_mime_type, prompt_text, usage_acc=usage_acc, timeout=180,
    )
    cards = result.get("hero_hand")
    if isinstance(cards, str) and re.fullmatch(r"(?:[2-9TJQKA][cdhs]){2}", cards):
        return cards
    return None


async def _choose_hand(result, min_card, read_cards, logger):
    hand = result.get("hand") or {}
    if not hand.get("hero_position") or not hand.get("preflop_actions"):
        return None, False

    confidence = result.get("confidence", 0.0)
    medium = float(os.getenv("OCR_MEDIUM_TIER_MIN", "0.80"))
    fast = float(os.getenv("OCR_FAST_TIER_MIN", "0.95"))
    original = hand.get("hero_hand")
    unreliable = not original or result.get("card_confidence", 0.0) < min_card
    abstained = bool(original) and confidence < medium
    if not unreliable and not abstained:
        return hand, confidence < fast
    if not _can_repair(result, unreliable, abstained):
        return None, False

    try:
        cards = await read_cards(hand, result.get("hints"))
    except Exception as exc:
        logger.warning("Card read failed: %s", exc)
        cards = None
    if cards and image_hand_rules.cards_only_merge_safe(result, cards):
        return image_hand_rules.merge_ocr_with_vision_hero_hand(hand, cards), False
    if image_hand_rules.can_keep_ocr_abstain_after_cards_only(
        confidence_abstain_with_ocr=abstained,
        hero_hand_present=bool(original),
        cards_need_fallback=unreliable,
        original_hero_hand=original,
        vision_hero_hand=cards,
    ) and image_hand_rules.cards_only_merge_safe(result, None):
        return hand, False
    return None, False


def _prompt(user_text, ocr_result, min_card):
    prompt_text = IMAGE_PARSE_PROMPT
    if user_text.strip():
        prompt_text += f"\n\n用戶留言：{user_text.strip()}"

    safe_ocr_hints, safe_partial, low_card_conf = image_hand_rules.vision_ocr_context(
        ocr_result, min_card
    )

    # Append OCR hints if available. Low-confidence hero cards are removed
    # by _vision_ocr_context so OpenAI gets structural anchors without
    # being anchored to the bad card-classifier guess.
    if safe_ocr_hints:
        hints_str = json.dumps(safe_ocr_hints, ensure_ascii=False, default=str)
        prompt_text += f"\n\nOCR 預處理提示（僅供參考，可能有誤）：{hints_str}"
        if low_card_conf:
            prompt_text += (
                "\n\n重要：OCR hero card confidence 低於門檻；"
                "上述 OCR 提示已刻意移除 hero_cards/hero_hand。"
                "請直接從截圖底部中央兩張明牌重新讀取 hero_hand，"
                "不要沿用 OCR 的低信心猜測。"
            )

    # Include partial hand from OCR if available
    if safe_partial:
        partial_str = json.dumps(safe_partial, ensure_ascii=False, default=str)
        prompt_text += (
            f"\n\nOCR 解析結果（需要你驗證和補充，特別是 hero_hand）：{partial_str}"
        )

    return prompt_text


async def _cross_check(chat_id, hand, confidence, read_vision, db, logger):
    """Collect independent card labels without changing the returned OCR result."""
    try:
        result = await read_vision()
        vision = result.get("hand")
        if not vision:
            return
        hand_parsing.normalize_cards(vision)
        disagreement = image_hand_rules.cards_disagreement(hand, vision)
        if not disagreement:
            logger.info("[chat=%s] cross-check OK (OCR==OpenAI)", chat_id)
            return
        logger.info("[chat=%s] cross-check DISAGREEMENT (conf=%.2f): %s", chat_id, confidence, disagreement)
        if db:
            await db.log_classifier_disagreement(
                chat_id=chat_id, ocr_hand=hand, vision_hand=vision,
                ocr_conf=confidence, diff=disagreement,
            )
    except Exception as exc:
        logger.warning("[chat=%s] OCR cross-check failed: %s", chat_id, exc)


async def parse_screenshot(chat_id, image, user_text, *, mime_type, read_json, db, logger, usage_acc=None):
    min_card = float(os.getenv("OCR_MIN_CARD_CONF", "0.70"))
    result = None
    if os.getenv("OCR_ENABLED", "false").lower() in ("true", "1", "yes"):
        try:
            from src.ocr.runtime import parse_n8_adaptive

            result = parse_n8_adaptive(image)
            read_cards = partial(_read_cards, image, mime_type, read_json=read_json, usage_acc=usage_acc)
            hand, check = await _choose_hand(result, min_card, read_cards, logger)
            if hand:
                hand_parsing.normalize_cards(hand)
                hand_parsing.fix_folded_players_guarded(hand, chat_id, logger)
                hand["__ocr_conf__"] = float(result.get("confidence", 0))
                if check:
                    probe = partial(read_json, image, mime_type, _prompt(user_text, None, min_card), attempts=1)
                    asyncio.create_task(_cross_check(chat_id, hand, hand["__ocr_conf__"], probe, db, logger))
                return hand
        except Exception as exc:
            logger.warning("[chat=%s] OCR failed: %s", chat_id, exc)

    parsed = await read_json(image, mime_type, _prompt(user_text, result, min_card), usage_acc=usage_acc)
    hand = parsed.get("hand")
    if not isinstance(hand, dict) or not all(hand.get(k) for k in ("hero_position", "preflop_actions", "hero_hand")):
        return None
    hand_parsing.normalize_cards(hand)
    hand_parsing.fix_folded_players_guarded(hand, chat_id, logger)
    for street in hand.get("streets", []):
        street.pop("street", None)
    if result is not None:
        if result.get("hand"):
            hand = image_hand_rules.restore_matching_ocr_depth(hand, result["hand"])
        hand["__ocr_conf__"] = float(result.get("confidence", 0.0))
    return hand
