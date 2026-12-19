---
name: ocr-benchmark
description: Measure screenshot accuracy on labeled PokerCraft hands using saved predictions or live OpenAI Vision. For release comparisons use verify-ocr-no-regression.
---

# Screenshot benchmark

Pair `data/hand_images/img/<hand_id>.png` with
`data/pokercraft_corpus/ground_truth/ground_truth.jsonl` from `pokercraft-scraping`.
The title-label verification tool uses a local Tesseract executable only during dataset preparation.
Use the same absolute corpus paths and split on both revisions.

## Offline scoring

Reuse a saved `predictions.jsonl` from an earlier live run. Each record has
`hand_id`, `hand` (parsed object or null), and an optional `error`. Missing hand IDs
count as parse failures. Reuse the same split, bucket and limit as the original run.

```bash
uv run python scripts/ocr_benchmark.py --replay data/vision/predictions.jsonl \
  --split data/splits/card_classifier_v2.json --bucket test --limit 10 --out data/replay
```

Older `summary.json` and `diffs.jsonl` files support the existing regression gate.
They omit successful predictions and cannot reconstruct a full replay.

## Live scoring

`--live` sends each selected image to OpenAI and can make multiple paid requests.
Confirm image scope and cost authorization before running it. Use a new output
directory each time. Omitting the limit and split selects the entire paired corpus.

```bash
uv run python scripts/ocr_benchmark.py --live --concurrency 1 \
  --split data/splits/card_classifier_v2.json --bucket test --limit 10 --out data/vision
```

Review `paired`, `scored`, `parse_failed`, field accuracy and critical errors.
Rates exclude failed reads. Report missed reads separately. The core exact metric
covers hero cards, position, board and preflop action types. It does not check
postflop decisions or bet sizes. Follow `verify-ocr-no-regression` before shipping.
