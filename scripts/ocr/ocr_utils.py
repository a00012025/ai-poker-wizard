"""OCR utilities using EasyOCR."""
import cv2
import numpy as np

_reader = None


def _get_reader():
    """Lazy-initialize EasyOCR reader (loads model once, reuses across calls).

    Auto-detects GPU availability — uses CUDA if torch.cuda is available,
    falls back to CPU otherwise.
    """
    global _reader
    if _reader is None:
        try:
            import easyocr
            gpu = False
            try:
                import torch
                gpu = torch.cuda.is_available()
            except ImportError:
                pass
            _reader = easyocr.Reader(["en"], gpu=gpu, verbose=False)
        except ImportError:
            pass
    return _reader


def ocr_full_image(image: np.ndarray) -> list[dict]:
    """OCR entire image, return all detected text with bounding boxes.

    Returns:
        [{"text": str, "bbox": [[x1,y1],...], "conf": float, "center_y": float}]
    """
    reader = _get_reader()
    if reader is None:
        return []

    if len(image.shape) == 3:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    else:
        gray = image

    results = reader.readtext(gray)
    out = []
    for bbox, text, conf in results:
        # bbox is [[x1,y1],[x2,y2],[x3,y3],[x4,y4]]
        ys = [p[1] for p in bbox]
        xs = [p[0] for p in bbox]
        out.append({
            "text": text,
            "bbox": bbox,
            "conf": conf,
            "center_y": sum(ys) / len(ys),
            "center_x": sum(xs) / len(xs),
            "y_min": min(ys),
            "y_max": max(ys),
            "x_min": min(xs),
            "x_max": max(xs),
        })
    return out


def preprocess_for_ocr(image: np.ndarray, min_width: int = 600) -> np.ndarray:
    """Preprocess image for OCR: upscale if small, convert to grayscale."""
    if len(image.shape) == 3:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    else:
        gray = image.copy()
    if gray.shape[1] < min_width:
        gray = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    return gray


def ocr_text(image: np.ndarray) -> tuple[str, float]:
    """Read a region and return the mean confidence as a percentage."""
    results = ocr_full_image(image)
    if not results:
        return "", 0.0
    text = " ".join(r["text"] for r in results)
    avg_conf = sum(r["conf"] for r in results) / len(results) * 100  # scale to 0-100
    return text, avg_conf
