---
name: ocr-benchmark
description: Measure hero-card localization, local OCR accuracy and live fallback rates. Use verify-ocr-no-regression before shipping.
---

# OCR benchmarks

Pair `data/hand_images/img/<hand_id>.png` with
`data/pokercraft_corpus/ground_truth/ground_truth.jsonl` from `pokercraft-scraping`.
Use the same corpus in baseline and candidate worktrees.

## Hero localization

The single-process benchmark isolates localization and MobileNet V3 Small. Run the first
command on the baseline, then make its `data/_ocr_loc_eval/old.jsonl` available
in the candidate worktree for comparison.

```bash
uv run python scripts/ocr_hero_loc_bench.py run old 2000
uv run python scripts/ocr_hero_loc_bench.py run new 2000
uv run python scripts/ocr_hero_loc_bench.py cmp old new
```

For a localization fix require REGRESS = 0 and FIXED > 0. To measure blocking
on real Telegram snapshots use `uv run python scripts/ocr_hero_loc_bench.py live 200`.
That DB sample has no authoritative labels and cannot establish accuracy.

## Local parser accuracy

`ocr_precision.py` measures `parse_n8_screenshot` before model fallback.
Use CPU for multiple workers to avoid concurrent CUDA contexts. With a split
file, select the matching held-out bucket.

```bash
CUDA_VISIBLE_DEVICES="" uv run python scripts/ocr_precision.py --workers 12 --dump-all --out data/ocr_prec
CUDA_VISIBLE_DEVICES="" uv run python scripts/ocr_precision.py --split data/splits/production_v1.json \
  --bucket production_test --out data/ocr_prec_test
```

Inspect per-field results and confidence/coverage in the output. For production
image parsing and the commit gate follow `verify-ocr-no-regression`.
