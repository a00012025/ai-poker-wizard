---
name: verify-ocr-no-regression
description: Compare baseline and candidate screenshot recognition before shipping changes to vision extraction, image repair or validation. Use ocr-benchmark for a single run.
---

# OCR regression gate

Require `uv run python scripts/regression_test.py` to pass and the snapshot
pass count (`uv run python scripts/snapshot_test.py`) to hold or improve.
Also compare previously correct hands against the PokerCraft corpus.
**Any newly failing hand blocks commit and merge** until fixed and rechecked
or explicitly accepted by the user.

For a narrow change, prove the complete set of inputs that can change and
verify every affected hand against ground truth, counting fixes and regressions.
If coverage is uncertain, or for model or prompt changes, run the full
production benchmark on both revisions. The snapshot and live benchmark runs send images to paid providers. Confirm the approved budget and image scope before starting.

Use identical absolute image and label paths, environment and sample selection
in both worktrees. Set `BASE` to the baseline worktree and `DATA` to the shared
data directory. Run from the candidate worktree.

```bash
IMG="${DATA:?Set shared data directory}/hand_images/img"
GT="$DATA/pokercraft_corpus/ground_truth/ground_truth.jsonl"
OUT=$(mktemp -d)
(cd "${BASE:?Set baseline worktree}" && uv run python scripts/ocr_benchmark.py --live \
  --images "$IMG" --ground-truth "$GT" --out "$OUT/base" --concurrency 8)
uv run python scripts/ocr_benchmark.py --live --images "$IMG" --ground-truth "$GT" \
  --out "$OUT/head" --concurrency 8
uv run python scripts/ocr_regression_gate.py --base "$OUT/base" --head "$OUT/head"
```

Require successful runs with equal nonzero paired counts. The gate compares failed
hand IDs in `diffs.jsonl`. Check `summary.json` separately. Parse failures are
excluded from rates. Require no decrease in `hand_exact_rate` and no increase in
`critical_error_rate`. Inspect any provider errors and changes in `parse_failed`.
Report evidence and remove temporary outputs after review.
