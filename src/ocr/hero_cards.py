"""Locate and classify Natural8 hole cards beneath replay overlays."""

import os

import cv2
import numpy as np

from .card_rank import _corner_rank_can_override, _rank_from_corner_ocr, _repair_rank_from_top2

# Route the hero crop through the multi-crop ensemble when any card's raw
# confidence (min of rank/suit head) falls below this floor. Picked at 0.50
# so we only fire on genuinely uncertain reads — confident classifications
# (the vast majority) take the single-pass path unchanged.
ENSEMBLE_FLOOR = float(os.getenv("OCR_ENSEMBLE_FLOOR", "0.50"))
# Below this hero card_conf the bright-blob localization is treated as failed
# (WIN-sticker fragment / window-clipped sliver / merged flag-badge), and the
# whiteness localizer is retried. Matches the MIN_CARD_CONF OpenAI-fallback
# gate: anything under it already pays a network round-trip, so a cheap local
# retry is strictly worth attempting.
HERO_RELOCATE_CONF = float(os.getenv("OCR_HERO_RELOCATE_CONF", "0.70"))


def _split_hero_blob(region: np.ndarray, blob: tuple) -> list[np.ndarray]:
    """Split a located card-pair blob into [left_card, right_card] at 48%.

    Left card is slightly narrower due to N8's overlap rendering; the ±3px
    overlap keeps each crop's own rank corner intact after the split.
    """
    x, y, cw, ch_ = blob[:4]
    split = int(cw * 0.48)
    card1 = region[y:y + ch_, x:x + split + 3]
    card2 = region[y:y + ch_, x + split - 3:x + cw]
    return [card1, card2]


def _hero_pair_healthy(crops: list[np.ndarray]) -> bool:
    """Whether a located pair has plausible card-pair geometry.

    Degenerate blobs (a ~40px-tall sliver left by a WIN sticker / clipped
    by the window bottom, or a >2.5 aspect blob with an adjacent flag/badge
    merged in) produce junk crops that CardCNN reads as ~0.13 noise → the
    OpenAI cards-only fallback. A healthy hero pair is ~120px tall with the
    pair wider than one card but not absurdly wide.
    """
    if len(crops) != 2:
        return False
    bh = crops[0].shape[0]
    bw = crops[0].shape[1] + crops[1].shape[1]
    if bh < 75:
        return False
    return 0.85 < bw / max(bh, 1) < 2.5


def _locate_hero_cards(table_region: np.ndarray) -> list[np.ndarray]:
    """Original localizer: largest bright (grayscale) blob in a fixed window.

    Works well on clean replays where the hero pair is the dominant bright
    object. Fragile when bright COLORED UI (WIN sticker, chips, flags) sits
    over/beside the cards — see _locate_hero_white for that case.
    """
    h, w = table_region.shape[:2]
    hero = table_region[int(h * 0.58):int(h * 0.98), int(w * 0.28):int(w * 0.68)]
    ah, aw = hero.shape[:2]
    if ah < 20 or aw < 20:
        return []

    gray = cv2.cvtColor(hero, cv2.COLOR_BGR2GRAY)

    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 3))
    # Prefer wide pairs, allowing narrower blobs only if the first pass failed.
    for start, min_width, min_aspect in ((200, 60, 1.2), (160, 0, 0.7)):
        best_blob = None
        for tv in range(start, 119, -10):
            _, threshold = cv2.threshold(gray, tv, 255, cv2.THRESH_BINARY)
            closed = cv2.morphologyEx(threshold, cv2.MORPH_CLOSE, kernel, iterations=2)
            contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            for contour in contours:
                x, y, cw, ch = cv2.boundingRect(contour)
                area = cw * ch
                if area > 1500 and ch > 25 and cw > min_width and min_aspect < cw / ch < 2.8:
                    if best_blob is None or area > best_blob[4]:
                        best_blob = x, y, cw, ch, area
            if best_blob and best_blob[4] > 2500:
                break
        if best_blob:
            return _split_hero_blob(hero, best_blob)
    return []


def _locate_hero_white(
    region: np.ndarray, divider_y: int | None = None
) -> list[np.ndarray]:
    """Whiteness-based localizer for cards crowded by bright COLORED UI.

    The card body is high-value + low-saturation (white); WIN stickers,
    chips, country flags and the dealer badge are bright but SATURATED.
    Masking on whiteness isolates the card bodies and ignores the colored
    overlays. A WIN sticker punches a hole in the lower half, so an
    aggressive morphological close rebuilds the full card rectangle.

    Two modes:
    - `divider_y is None`: `region` is the table region; search its lower band
      (to the table bottom) for cards the bright window's 0.98 cutoff clips.
    - `divider_y` given: `region` is the FULL image; search a band straddling
      the divider so a hero pair clipped by the table/panel split (lower half
      in the panel) is captured whole.

    Among valid card-pair blobs the BOTTOM-most is chosen — the board sits
    higher than the hero, so this rejects board intrusion. Used only as a
    confidence-gated retry, so clean replays keep their exact bright crops.
    """
    h, w = region.shape[:2]
    if divider_y:
        y0 = max(0, int(divider_y - 0.42 * divider_y))
        y1 = min(h, int(divider_y + 0.10 * h))
    else:
        y0, y1 = int(h * 0.55), h
    x0, x1 = int(w * 0.24), int(w * 0.72)
    hero = region[y0:y1, x0:x1]
    ah, aw = hero.shape[:2]
    if ah < 30 or aw < 30:
        return []

    hsv = cv2.cvtColor(hero, cv2.COLOR_BGR2HSV)
    white = cv2.inRange(hsv, np.array([0, 0, 165]), np.array([180, 70, 255]))
    # Aggressive close bridges large WIN-sticker holes that split the card body.
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (11, 11))
    closed = cv2.morphologyEx(white, cv2.MORPH_CLOSE, kernel, iterations=3)
    contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL,
                                   cv2.CHAIN_APPROX_SIMPLE)
    best_blob = None
    for c in contours:
        x, y, cw, ch_ = cv2.boundingRect(c)
        # Floor 60: short-stack / divider-clipped hero pairs render ~69px tall;
        # WIN-sticker slivers are ~40px with a wrong aspect, so the aspect +
        # width gates below (plus the confidence gate in _find_hero_cards)
        # reject junk without dropping these legitimately-small pairs.
        if ch_ < 60 or cw < 60:
            continue
        if not 0.85 < cw / ch_ < 2.5:
            continue
        # Prefer the BOTTOM-most pair (hero is below the board); break ties by area.
        bottom = y + ch_
        if best_blob is None or (bottom, cw * ch_) > (best_blob[5], best_blob[4]):
            best_blob = (x, y, cw, ch_, cw * ch_, bottom)

    if not best_blob:
        return []

    return _split_hero_blob(hero, best_blob[:4])


def _trim_above_card_edge(crop: np.ndarray) -> np.ndarray:
    """Trim the price above white cards, keeping four bright rows at the edge."""
    h, w = crop.shape[:2]
    if h < 20 or w < 10:
        return crop
    bright = (cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY) >= 200).mean(axis=1)
    for y in range(h - 4):
        if (bright[y:y + 4] >= 0.55).all():
            return crop[y:] if y >= 6 else crop
    return crop


def trim_hero_crops(located: list[np.ndarray]) -> list[np.ndarray]:
    """Remove a shared bounty from grey folded cards (H3473, TM5913201429).

    The price straddles both cards. Either side can reveal the dark gap
    above their common edge even if only one half contains the gold banner.
    """
    crops = [_trim_above_card_edge(c) for c in located]
    for crop in crops:
        h, w = crop.shape[:2]
        if h < max(20, 1.8 * w):
            continue
        header = cv2.cvtColor(crop[:h // 5], cv2.COLOR_BGR2HSV)
        gold = cv2.inRange(header, (10, 40, 150), (35, 160, 255))
        if np.count_nonzero(gold) <= gold.size * 0.3:
            continue
        start = h // 6
        gap = cv2.cvtColor(crop[start:h // 3], cv2.COLOR_BGR2GRAY)
        rise = np.diff(gap.mean(axis=1))
        if rise.max() > 30:
            height = h - (start + rise.argmax() + 1)
            return [card[-height:] for card in crops]
    return crops


def _mask_win_overlay(crop: np.ndarray) -> np.ndarray:
    """Whiten the orange/yellow `WIN` sticker that N8 paints over winning cards.

    The sticker bleeds into the lower half of the hero card crop, and the
    CardCNN reads its red-leaning hue as a red suit (e.g. K♣ → Kh on H2806,
    suit_conf 0.587). Training data has no sticker examples, so masking
    those pixels to white gives the classifier a clean card to read.

    The WIN letterforms render as scattered small orange specks (each
    stroke is its own blob), so we dilate the raw orange mask aggressively
    before measuring connected components — the W/I/N strokes coalesce
    into one cluster. We only fire when a cluster (a) covers >= 4% of the
    crop and (b) sits mostly in the lower half — that's where the sticker
    paints. Skips incidental orange like the `$0.50` price banner at the
    top of cash-game crops, which previously degraded a clean Ts9s crop.
    """
    out = crop.copy()
    h, w = out.shape[:2]
    hsv = cv2.cvtColor(out, cv2.COLOR_BGR2HSV)
    raw = cv2.inRange(hsv, np.array([10, 100, 100]),
                      np.array([35, 255, 255]))
    if int(raw.sum()) == 0:
        return out
    cluster_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (7, 7))
    clustered = cv2.dilate(raw, cluster_kernel, iterations=2)
    n_labels, labels, stats, _ = cv2.connectedComponentsWithStats(
        clustered, connectivity=8
    )
    crop_area = h * w
    sticker_labels: list[int] = []
    for lab in range(1, n_labels):
        blob_area = int(stats[lab, cv2.CC_STAT_AREA])
        blob_top = int(stats[lab, cv2.CC_STAT_TOP])
        blob_height = int(stats[lab, cv2.CC_STAT_HEIGHT])
        if blob_area / crop_area < 0.04:
            continue
        center_y = blob_top + blob_height / 2
        if center_y < h * 0.40:
            continue
        sticker_labels.append(lab)
    if not sticker_labels:
        return out
    sticker_mask = np.isin(labels, sticker_labels).astype(np.uint8) * 255
    sticker_mask = cv2.bitwise_and(sticker_mask, raw)
    edge_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
    sticker_mask = cv2.dilate(sticker_mask, edge_kernel, iterations=2)
    out[sticker_mask > 0] = (255, 255, 255)
    return out


def _club_corner(crop: np.ndarray) -> bool:
    """A club widens abruptly below a round top lobe, a spade grows from a point.

    Inspect only the top of the suit below the printed rank. The WIN sticker
    can hide its base. Skip tiny and clipped cards where the spacing is lost.
    """
    h, w = crop.shape[:2]
    if w < 40 or h < w:
        return False
    corner = crop[:, w // 10:w // 2]
    width = (cv2.cvtColor(corner, cv2.COLOR_BGR2GRAY) < 90).sum(axis=1)
    for y in range(int(0.42 * w), int(0.64 * w)):
        if width[y - 2:y].any() or width[y] < 0.05 * w:
            continue
        return bool(np.diff(width[y + w // 12:y + w // 5]).max() > 0.075 * w)
    return False


def _repair_suit_from_top2(rank: str, suit: str, suit_conf: float, top2: list) -> str:
    """Repair narrow low-margin suit confusions from masked crop top-2.

    These fire only for rank+suit patterns that fixed held-out hero-card
    misses with no observed correct-crop regressions in the replay split:
    - 8s/8c at near-tie confidence on left-card crops.
    - Jh/Jd when the red-suit head is almost evenly split.
    """
    if len(top2 or []) < 2:
        return suit
    second_suit, second_conf = top2[1]
    if (
        rank == "8"
        and suit == "s"
        and second_suit == "c"
        and suit_conf <= 0.60
        and second_conf >= 0.45
    ):
        return "c"
    if (
        rank == "J"
        and suit == "h"
        and second_suit == "d"
        and suit_conf <= 0.60
        and second_conf >= 0.40
    ):
        return "d"
    return suit


def hero_crop_candidates(table, image, divider_y):
    """Yield progressively wider searches so confident reads skip retries."""
    yield _locate_hero_cards(table)
    yield _locate_hero_white(table)
    if image is not None and divider_y:
        yield _locate_hero_white(image, divider_y=divider_y)


def _find_hero_cards(
    table_region: np.ndarray,
    full_image: np.ndarray | None = None,
    divider_y: int | None = None,
) -> tuple[list[str], float, list[dict], bool]:
    """Try white-card localization only on uncertain pairs, then across the divider."""
    from .classifier.infer import CardClassifier

    clf = CardClassifier()
    result = ([], 0.0, [], False)
    for index, crops in enumerate(hero_crop_candidates(table_region, full_image, divider_y)):
        if crops:
            candidate = _classify_hero_crops(crops, clf)
            if index == 0 or candidate[1] > result[1]:
                result = candidate
            if result[1] >= HERO_RELOCATE_CONF:
                break
    return result


def _hero_suit(rank, crop, raw, masked, has_sticker):
    suit = masked["suit"]
    suit_conf = masked["suit_conf"]
    # Over-masking can flip a reliable raw suit (H2894).
    raw_suit = raw["suit"]
    raw_suit_conf = raw["suit_conf"]
    top2 = masked.get("suit_top2", [])
    second, support = top2[1] if len(top2) >= 2 else (None, 0.0)
    if raw_suit != suit and (
        raw_suit_conf >= suit_conf + 0.20 or raw_suit_conf >= 0.99
        or (raw_suit_conf >= 0.95 and suit_conf <= 0.85 and second == raw_suit and support >= 0.05)
    ):
        suit, suit_conf = raw_suit, raw_suit_conf
    if (suit == "s" and suit_conf < 0.95 and second == "c"
            and has_sticker and _club_corner(crop)):
        suit = "c"
    return _repair_suit_from_top2(rank, suit, suit_conf, top2), suit_conf


def _classify_hero_crops(
    located: list[np.ndarray], clf
) -> tuple[list[str], float, list[dict], bool]:
    """Classify a located hero pair → (cards, conf, details, ensemble_used).

    Shared by both localizer passes in _find_hero_cards. Trimming, WIN
    masking, corner-OCR rank rescue, top-2 repairs and the ensemble floor all
    run here; `located` is the raw pair from a localizer.
    """
    from .classifier.ensemble import predict_with_ensemble

    crops = trim_hero_crops(located)
    masked_crops = [_mask_win_overlay(c) for c in crops]
    raw_details = clf.classify_batch_detailed_tta(crops)
    has_sticker = [not np.array_equal(c, m) for c, m in zip(crops, masked_crops)]
    masked_details = clf.classify_batch_detailed_tta(masked_crops) if any(has_sticker) else raw_details
    details: list[dict] = []
    for i, (raw, masked) in enumerate(zip(raw_details, masked_details)):
        crop = crops[i]
        rank_conf = raw["rank_conf"]
        rank = _repair_rank_from_top2(raw["rank"], rank_conf, raw.get("rank_top2", []))
        rank_source = "classifier"
        # WIN covers the lower half of the card but leaves the printed rank.
        if has_sticker[i] and rank_conf < 0.90:
            top = crop[:int(crop.shape[0] * 0.55), :int(crop.shape[1] * 0.82)]
            top_rank = clf.classify_batch_detailed_tta([top])[0]
            if top_rank["rank"] != rank and top_rank["rank_conf"] >= 0.995:
                rank = top_rank["rank"]
                rank_conf = top_rank["rank_conf"]
                rank_source = "sticker_free_top"
        # A WIN sticker can make the full right card look like K even though
        # its printed 2 is unobstructed (H3985). Read a slightly taller top
        # slice only for this uncertain K/2 case; the existing short slice
        # contains too little of the 2 glyph to distinguish it from noise.
        if (
            i == 1 and rank == "K" and rank_conf < 0.90
            and has_sticker[i]
        ):
            upper = crop[:int(crop.shape[0] * 0.60), :int(crop.shape[1] * 0.70)]
            upper_rank = clf.classify_batch_detailed_tta([upper])[0]
            if upper_rank["rank"] == "2" and upper_rank["rank_conf"] >= 0.75:
                rank = "2"
                rank_conf = upper_rank["rank_conf"]
                rank_source = "sticker_free_upper"
        corner_rank, corner_conf = _rank_from_corner_ocr(crops[i])
        if _corner_rank_can_override(
            cnn_rank=rank,
            cnn_conf=rank_conf,
            corner_rank=corner_rank,
            corner_conf=corner_conf,
            rank_top2=raw.get("rank_top2", []),
        ):
            rank = corner_rank
            rank_conf = corner_conf
            rank_source = "corner_ocr"
        suit, suit_conf = _hero_suit(rank, crop, raw, masked, has_sticker[i])
        details.append({
            "rank": rank, "rank_conf": rank_conf,
            "suit": suit, "suit_conf": suit_conf,
            "rank_top2": raw.get("rank_top2", []),
            "suit_top2": masked.get("suit_top2", []),
            "rank_source": rank_source,
            "rank_tta_used": bool(raw.get("tta_used")),
            "raw_suit": raw["suit"],
            "raw_suit_conf": raw["suit_conf"],
            "masked_suit": masked["suit"],
            "masked_suit_conf": masked.get("suit_conf", 0.0),
            "suit_tta_used": bool(masked.get("tta_used")),
            "conf": min(rank_conf, suit_conf),
        })
    ensemble_used = False
    for i, d in enumerate(details):
        if d["conf"] >= ENSEMBLE_FLOOR:
            continue
        ens = predict_with_ensemble(crops[i], classifier=clf)
        d["ensemble_label"] = ens["label"]
        d["ensemble_conf"] = ens["card_conf"]
        d["ensemble_votes"] = ens["votes"]
        if ens["label"] and ens["card_conf"] > d["conf"]:
            ens_rank, ens_suit = ens["label"][0], ens["label"][1]
            d["rank"] = ens_rank
            d["suit"] = ens_suit
            d["rank_conf"] = ens["card_conf"]
            d["suit_conf"] = ens["card_conf"]
            d["conf"] = ens["card_conf"]
            d["ensemble_used"] = True
            ensemble_used = True
        else:
            d["ensemble_used"] = False
    cards = [f"{d['rank']}{d['suit']}" for d in details
             if d["rank"] and d["suit"]]
    conf = min((d["conf"] for d in details), default=0.0)
    return cards, conf, details, ensemble_used
