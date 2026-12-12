---
name: validation-backlog
description: Triage poker-rules validator findings by source, confirm parser or validator errors, and verify fixes.
---

# Validator backlog

```bash
uv run python scripts/validation_report.py
uv run python scripts/validation_report.py --source image --code DUP_CARD --worklist
```

1. Use the failure-mode × source breakdown to isolate a parser issue. The report
   validates stored snapshots (`expected_json` if present, otherwise `parsed_json`).
   `STALE_EXPECTED` means a reviewed answer violates rules. `UNREVIEWED` means only
   the raw parse exists. Check the original image or text before changing either.
2. Inspect seat attribution for `ACT_AFTER_FOLD`, card localization for `DUP_CARD`,
   missed bets for `ORPHAN_CALL` and missing seats for `PREFLOP_LEN`. Use `fix-hand`
   for parser errors and require `hand_validator.validate_hand(corrected).ok`.
   For a correct parse flagged in error, add a failing case and fix
   `scripts/hand_validator.py`. Never silence a new flag by adding it to
   `KNOWN_VALIDATOR_FLAGS`.
3. Run the corpus test and repeat the report. Confirm the hand also passes live
   re-parsing via the snapshot suite. A corrected stored answer alone can clear
   the report.

```bash
uv run python scripts/regression_test.py scripts/regression_tests/test_validation.py
uv run python scripts/validation_report.py
```
