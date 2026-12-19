---
name: fix-hand
description: Investigate a reported error by hand ID and verify corrections against the original hand and solver snapshots.
---

# Fix a reported hand

Example input `/fix-hand H2507 hero_hand=KdQs`. Follow AGENTS.md for worktrees,
`testable-change`, PR and cleanup. Preserve every reported value in a failing
deterministic test before editing production code.

1. Use `query-supabase-readonly` to fetch the snapshot by `hand_id` from `analysis_snapshots`.
   Compare `parsed_json`, `expected_json`, `gto_text` and the original `user_input`
   or `image_data`. Inspect the actual image for OCR issues. Delete temporary copies.
2. Identify the first divergence. Reproduce locally with the actual inputs.

| Symptom | Evidence to trace |
| --- | --- |
| OCR or text parse | Card rank and suit, board, seats and actions in `src/ocr/` or `src/poker_session.py` |
| Missing or wrong strategy | Physical seats, solver padding, game tree, stack depth, each available branch and accumulated street actions in `src/solver/analyze_hand.py`, `src/gtow/api.py`, `src/solver/icm_modes.py` |
| Range or suit display | Raw solution vs `src/solver/gto_formatter.py` output |
| Follow-up | Actual `tool_calls.tool_args`, result and resolved params, then `src/solver/queries.py → query_gto` when applicable |

For follow-ups, locate `request_id` by hand or chat/time and inspect the complete
request in order. Filter logs by `req=<request_id>` to separate concurrent requests.
Compare played lines against the cached hero spot params. Check seat padding, bet
normalization and whether the user asked for a hypothetical.

```sql
SELECT request_id, tool_name, tool_args, left(tool_result, 400) AS preview
FROM tool_calls WHERE hand_id = $1 ORDER BY created_at DESC LIMIT 20
```

3. Patch only confirmed corrections. `--set-expected` merges top-level keys, so
   preserve the full array when replacing `streets`. These commands write to Supabase.
   Substitute the actual ID and patch.

```bash
uv run python scripts/snapshot_test.py --set-expected H2507 '{"hero_hand":"KdQs"}'
```

4. Fix the shared cause. Check `analyze_hand_full(expected_json)` and verify solver
   output before storing a golden. `--add` refreshes GTO output and flags the hand.
   `--update` refreshes an existing golden without changing its flag. Both use
   tracked `tests/snapshots/.gto_cache` fixtures first. Missing nodes use
   `$XDG_CACHE_HOME/ai-poker-wizard/snapshots` (default `~/.cache/ai-poker-wizard/snapshots`).
   Compare both revisions against the same responses before updating a golden.

```bash
uv run python scripts/snapshot_test.py --add H2507
uv run python scripts/snapshot_test.py H2507
uv run python scripts/regression_test.py
uv run python scripts/snapshot_test.py
```

Require both layers and suites to pass. Check every reported field explicitly.
For image pipeline changes also run `verify-ocr-no-regression` before commit.
