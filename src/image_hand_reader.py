"""Choose an OCR result, a focused card repair or a full screenshot read."""

import asyncio
import json
import os

from coach_prompts import IMAGE_PARSE_PROMPT
from src import hand_parsing, image_hand_rules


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
        cards = await read_cards(ocr_hand=hand, hints=result.get("hints"))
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


async def parse_screenshot(chat_id, image, user_text, *, read_cards, read_full, cross_check, logger):
    min_card = float(os.getenv("OCR_MIN_CARD_CONF", "0.70"))
    result = None
    if os.getenv("OCR_ENABLED", "false").lower() in ("true", "1", "yes"):
        try:
            from src.ocr_runtime import parse_n8_adaptive

            result = parse_n8_adaptive(image)
            hand, check = await _choose_hand(result, min_card, read_cards, logger)
            if hand:
                hand_parsing.normalize_cards(hand)
                hand_parsing.fix_folded_players_guarded(hand, chat_id, logger)
                confidence = hand["__ocr_conf__"] = float(result.get("confidence", 0))
                if check:
                    asyncio.create_task(cross_check(ocr_hand=hand, ocr_conf=confidence))
                return hand
        except Exception as exc:
            logger.warning("[chat=%s] OCR failed: %s", chat_id, exc)

    parsed = await read_full(_prompt(user_text, result, min_card))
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
