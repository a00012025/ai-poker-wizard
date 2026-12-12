"""Read corner glyphs and arbitrate between OCR and classifier ranks."""

import os

import numpy as np

# Board corner-OCR override is blocked only when the CNN is at least this
# confident about a different rank (and the corner rank is absent from the CNN
# top-2).  Above it the CNN rank head is trustworthy and a clean-corner EasyOCR
# misread (A-glyph→"4") must not overwrite it (H2565); below it the CNN is too
# unsure to trust over a confident corner read, so the rescue still fires.
_BOARD_CORNER_CNN_TRUST = float(os.getenv("OCR_BOARD_CORNER_CNN_TRUST", "0.80"))


def _repair_rank_from_top2(rank: str, rank_conf: float, top2: list) -> str:
    """Repair recurrent Natural8 hero-card rank confusions from top-2 logits.

    These are not poker-range guesses; they are visual OCR repairs for the
    card classifier's known N8 replay crop confusions where the correct glyph
    is consistently the second-ranked class and no held-out correct crops match
    the same confidence/top-2 pattern:
    - 5/6: lower-left curve clipped by card overlap.
    - K/T: ten's vertical stroke/painted corner is read as a king.
    - Q/6: six's closed loop is read as queen on narrow left-card crops.
    - Q/K and 5/9: low-margin folded-card crops where the second-ranked
      class is consistently correct on the held-out replay crop set.
    """
    if len(top2 or []) < 2:
        return rank
    second_rank, second_conf = top2[1]
    if rank_conf > 0.99:
        return rank
    if rank == "5" and second_rank == "6" and second_conf >= 0.07:
        return "6"
    if rank == "K" and second_rank == "T" and second_conf >= 0.10:
        return "T"
    if rank == "K" and second_rank == "A" and second_conf >= 0.15 and rank_conf <= 0.80:
        return "A"
    if rank == "A" and second_rank == "4" and second_conf >= 0.06 and rank_conf <= 0.90:
        return "4"
    if rank == "Q" and second_rank == "6" and second_conf >= 0.20:
        return "6"
    if rank == "Q" and second_rank == "K" and second_conf >= 0.15 and rank_conf <= 0.50:
        return "K"
    if rank == "5" and second_rank == "9" and second_conf >= 0.02:
        return "9"
    return rank


def _rank_from_corner_ocr(crop: np.ndarray) -> tuple[str | None, float]:
    """Read the visible top-left card rank with OCR as a CNN cross-check.

    Natural8 WIN stickers can cover the lower half of a hero card.  The
    classifier sees the whole crop and can confidently hallucinate a face card
    from the sticker/avatar noise even when the corner rank is unobstructed
    (H3429: 2♥ was read as K♥).  EasyOCR is much better at the isolated corner
    glyph, so use it only when it returns a clean single rank token.
    """
    from .ocr_utils import ocr_text, preprocess_for_ocr

    h, w = crop.shape[:2]
    if h < 30 or w < 25:
        return None, 0.0

    rank_chars = set("23456789TJQKA")

    def normalize_rank_token(text: str) -> str | None:
        token = text.strip().upper().replace(" ", "")
        token = token.replace("IO", "10").replace("O", "0")
        if token == "10":
            return "T"
        if len(token) == 1 and token in rank_chars:
            return token
        return None

    # The crop includes rank + suit in the top-left.  Keep candidates tight
    # enough that noisy chip/sticker text cannot be mixed into the OCR result.
    boxes = [
        (0, 0, int(w * 0.64), int(h * 0.52)),
        (0, 0, int(w * 0.55), int(h * 0.45)),
        (0, 0, int(w * 0.70), int(h * 0.60)),
        # Overlapped right-card crops can include the left card's rank at
        # x=0; scan the interior/top-right corner too. Regression:
        # TM5900728345's 8♣ crop began with the neighboring T♦ corner, so the
        # left-only OCR saw junk while the actual 8 was centered/right.
        (int(w * 0.20), 0, int(w * 0.72), int(h * 0.55)),
        (int(w * 0.35), 0, int(w * 0.86), int(h * 0.55)),
        (int(w * 0.45), 0, w, int(h * 0.60)),
    ]
    candidates: list[tuple[str, float]] = []
    for x1, y1, x2, y2 in boxes:
        x2 = min(w, max(x2, min(w, 35)))
        y2 = min(h, max(y2, min(h, 45)))
        corner = crop[y1:y2, x1:x2]
        if corner.size == 0:
            continue
        for image in (corner, preprocess_for_ocr(corner, min_width=160)):
            text, conf = ocr_text(image)
            rank = normalize_rank_token(text)
            if rank and conf >= 70:
                candidates.append((rank, float(conf) / 100.0))

    if not candidates:
        return None, 0.0
    candidates.sort(key=lambda item: item[1], reverse=True)
    return candidates[0]


def _corner_rank_overrides(cnn_rank: str, cnn_conf: float, corner_rank: str) -> bool:
    """Whether the corner-OCR rank should override the CNN rank.

    Corner OCR rescues confident CNN face-card hallucinations off sticker/avatar
    noise (H3429: 2♥ read as K♥). But EasyOCR misreads the Ace corner glyph as
    "4" (H2878: A♣ read as 4♣), so a corner "4" must never override a CNN that
    is certain the card is an Ace — the CNN rank head is reliable at high
    confidence and the A→4 corner confusion is a known EasyOCR failure.
    """
    if corner_rank == cnn_rank:
        return False
    if corner_rank == "4" and cnn_rank == "A" and cnn_conf >= 0.99:
        return False
    return True


def _corner_rank_supported_by_cnn_top2(
    corner_rank: str | None,
    rank_top2: list,
    *,
    min_support: float = 0.005,
) -> bool:
    """Return whether the CNN still sees the corner rank as plausible.

    Corner OCR is a rescue signal for WIN-sticker cases where the full-card CNN
    is confused but its runner-up still contains the visible corner rank
    (H3429: K→2, with 2 in top-2).  EasyOCR can also confidently misread clean
    corners (Q→4, 5→4, 8→A), so do not let a corner-only rank that the CNN
    assigns essentially zero probability overwrite a strong classifier read.
    """
    if not corner_rank:
        return False
    for rank, conf in (rank_top2 or [])[:2]:
        if rank == corner_rank and float(conf or 0.0) >= min_support:
            return True
    return False


def _board_corner_override_allowed(
    *,
    cnn_rank: str | None,
    cnn_conf: float,
    corner_rank: str | None,
    corner_conf: float,
    rank_top2: list,
) -> bool:
    """Whether corner OCR may override the CNN rank on a *board* card.

    Board corner OCR rescues WIN-sticker/noise cases where the full-card CNN is
    near-random (~0.18 top-1) but the isolated corner read is clean.  The naive
    "corner_conf >= 0.90" rule, however, let EasyOCR's Ace-glyph→"4" misread
    overwrite a *confident* CNN board read (H2565: river A♥, CNN A@0.91, corner
    "4" — "4" absent from the CNN top-2 [A,K]); the corrupted board card then
    dragged hero/board conflict resolution into rewriting the hero's correct
    4h→Ah.  So block the override only in that pattern — the CNN is confident
    (>= _BOARD_CORNER_CNN_TRUST) about a different rank and the corner rank is
    one the CNN deems implausible (absent from its top-2).  When the CNN is
    unsure, keep trusting the corner: that is the rescue this override exists
    for, and it must not regress (verified zero-change on the 7,183-image
    corpus).
    """
    if not (corner_rank and corner_conf >= 0.90 and corner_rank != cnn_rank):
        return False
    if (
        cnn_conf >= _BOARD_CORNER_CNN_TRUST
        and not _corner_rank_supported_by_cnn_top2(corner_rank, rank_top2)
    ):
        return False
    return True


def _corner_rank_can_override(
    *,
    cnn_rank: str,
    cnn_conf: float,
    corner_rank: str | None,
    corner_conf: float,
    rank_top2: list,
) -> bool:
    """Guard corner-OCR overrides with CNN support or low-CNN/high-OCR rescue."""
    if not corner_rank:
        return False
    if not _corner_rank_overrides(cnn_rank, cnn_conf, corner_rank):
        return False
    if _corner_rank_supported_by_cnn_top2(corner_rank, rank_top2):
        return True
    # Shifted-corner OCR can rescue overlapped right-card crops where the CNN
    # is already unsure and the isolated corner read is essentially perfect.
    # Keep the cutoff below the TM5867169951 false A read (CNN 8 @ 0.862,
    # corner A @ 0.958) while fixing TM5900728345 (CNN 3 @ 0.765, shifted
    # corner 8 @ 1.0).
    return cnn_conf < 0.85 and corner_conf >= 0.995
