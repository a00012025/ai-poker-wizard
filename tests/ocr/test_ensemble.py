"""One confident outlier must not overrule two matching views (H3433)."""
from unittest.mock import Mock

import numpy as np
import pytest

from src.ocr.classifier.ensemble import predict_with_ensemble


@pytest.mark.parametrize("views,expected,confidence", [
    ([], "", 0.0),
    ([("5d", .40), ("5d", .50), ("5d", .60)], "5d", .60),
    ([("5d", .40), ("5d", .50), ("3c", .90)], "5d", .45),
    ([("5d", .16), ("Qh", .20), ("3c", .27)], "", 0.0),
    ([(None, 0), ("5d", .50), ("5d", .60)], "5d", .55),
])
def test_majority_includes_only_agreeing_votes(views, expected, confidence):
    classifier = Mock()
    classifier.classify.side_effect = [
        (card[0], card[1], score) if card else (None, None, score) for card, score in views
    ]
    size = 40 if views else 5
    crop = np.zeros((size, size, 3), dtype=np.uint8)
    label, score = predict_with_ensemble(crop, classifier=classifier)
    assert label == expected and score == pytest.approx(confidence)
