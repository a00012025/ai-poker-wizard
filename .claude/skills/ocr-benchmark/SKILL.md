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

Use the same scoring and diff format as the production gate. `--local`
scores all hands returned by the local parser before any OpenAI routing.
Read `paired`, `scored`, `parse_failed`, field accuracy and mean confidence
in `summary.json`. Local confidence is descriptive, never a substitute for
the production fallback policy. Use one process on GPU or multiple on CPU.

```bash
CUDA_VISIBLE_DEVICES="" uv run python scripts/ocr_benchmark.py --local --concurrency 8 --out data/ocr_prec
uv run python scripts/ocr_benchmark.py --local --concurrency 1 --bucket production_test --out data/ocr_prec_test
```

Use `--split path/to/split.json --bucket test` for a custom held-out set.
For the production commit gate follow `verify-ocr-no-regression`.
