"""Require a majority before trusting an uncertain card (H3433)."""

from collections import defaultdict

import numpy as np


def predict_with_ensemble(crop: np.ndarray, *, classifier) -> tuple[str, float]:
    height = crop.shape[0]
    votes = defaultdict(list)
    for view in (crop, crop[:int(height * 0.45)], crop[int(height * 0.55):]):
        if min(view.shape[:2]) < 10:
            continue
        rank, suit, confidence = classifier.classify(view)
        if rank and suit:
            votes[rank + suit].append(float(confidence))

    for label, scores in votes.items():
        if len(scores) >= 2:
            mean = sum(scores) / len(scores)
            return label, min(1.0, mean + 0.1) if len(scores) == 3 else mean
    return "", 0.0
