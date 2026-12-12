---
name: pokercraft-scraping
description: Build, extend or repair the PokerCraft hand-history and replay-image corpus for OCR benchmarks.
---

# PokerCraft corpus

Use an isolated `agent-browser` session with a fresh authorized PokerCraft login
and Tesseract installed. Keep the single-use login URL out of logs and shell history.
In the authenticated tournament tab set the date filter. Replace `t1` with the actual
tab ID. The download script creates `hh/` inside its output directory.

```bash
export AGENT_BROWSER_SESSION=pokercraft
agent-browser tab list
TAB=t1
CORPUS=data/pokercraft_corpus
GT="$CORPUS/ground_truth/ground_truth.jsonl"
uv run python scripts/pokercraft_download.py --tab "$TAB" --out "$CORPUS"
uv run python scripts/build_ground_truth.py "$CORPUS/hh" --out "$CORPUS/ground_truth"
```

Inspect parse failures before scraping. Fix non-walk parser omissions in
`src/hands/hh_parser.py`. Match by hand ID and tournament ID. GG filename prefixes can
span several tournaments.

```bash
uv run python scripts/scrape_hand_images.py --tab "$TAB" --out data/hand_images --gt "$GT"
uv run python scripts/verify_image_labels.py data/hand_images/img \
  --ground-truth "$GT" --workers 10 --report data/hand_images/label_report.json
```

Review the report before any mutation. When authorized, rerun the verifier with
`--from-report data/hand_images/label_report.json --apply` and the same images and
ground truth. It stages renames and quarantines collisions and untrackable images.
Backfill missing IDs, then scan again. Require zero mislabels and investigate every
unreadable title before using `ocr-benchmark`.

## Recovery

- Expired session → stop only this run, renew login, repin the tab, restore filters
  and rerun. Keep manifests and existing PNGs. Use `--only-date "May 03"` for
  targeted backfill and `--ignore-done-tours` for stale tournament completion flags.
- Trust the replay title read by `src/ocr/title_ocr.py` over arrow order. When a
  long tournament name truncates the ID, use `--by-row-match "name fragment"`.
  Verify each selected row loads a changed, settled `#hand-scene.src`. Audit these
  unreadable titles against the by-row manifest.
- The arrow only advances within one page. Maximize page size and re-anchor each
  page. For duplicate rows check hand-ID overlap. For stuck modals inspect
  `clear_overlay()` and the backdrop, then confirm BB mode before continuing.
