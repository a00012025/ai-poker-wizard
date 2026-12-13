# Regression test layout

`scripts/regression_test.py` remains the stable CLI entry point. It delegates to
pytest, which discovers plain `test_*` functions in this directory.
The default suite is offline; run `pytest -m gtow` for checks that need live or
prewarmed GTO Wizard solver data.

Select one layer with `uv run python -m pytest --layer=unit`, `--layer=integration`
or `--layer=e2e`. This preserves the default offline filter. Use `-m gtow`
only when deliberately selecting solver-dependent cases.

- Unit (default) covers a single rule, such as choosing a legal non-all-in size.
- `@pytest.mark.integration` covers handoffs, such as binding solver requests
  to the verified user and clearing the session on failure.
- `@pytest.mark.e2e` follows a public journey, such as advancing a node over
  HTTP and submitting its result to the next tool. Fake only external services.

Keep input combinations at the lowest layer that can expose the bug. For example,
exercise malformed action lines directly in the hand parser. Use one simulated
provider response to check the session passes parsed fields to the same repair
path. Add another integration case only for a distinct handoff or failure mode.
Keep real images and archived solver replies where the original artifact exposes
a defect a synthetic input cannot reproduce.

Choose the module that owns the behavior under test:

- `test_ocr_regressions.py` — focused OCR and all-in attribution regressions
- `test_solver_*.py` — solver API, formatter, chip EV, ICM, and action walking
- `test_solver_noisy_hands.py` — parsed inputs requiring GTOW. Select with `-m gtow` even when the original hand came from an image.
- `test_solver_fidelity.py` — compare reconstructed actions and archived decisions.
- `test_hh_parser.py`, `test_hand_history.py` — hand-history parsing and deviation checks
- `test_eval_icm.py` — hand evaluation and ICM image/stack behavior
- `test_ocr_pipeline.py` — image parsing and OCR snapshots
- `test_solver_snapshots.py` — offline replay of tracked solver responses, checking full and compact output. Verify changed expectations against the original hand and an independent baseline. A missing response must fail without making an HTTP request.
- `test_coaching_links.py`, `test_gtow_resolver.py` — Study and Trainer links and action resolution
- `test_coaching_surfaces.py` — Telegram delivery
- `test_spot_categories.py`, `test_query_parsing.py`, `test_screenshot_parsing.py`, `test_screenshot_actions.py` — spot classification, question parsing, and image repair
- `test_data_ingestion.py` — title OCR, image diagnostics and classifier calibration
- `test_coach_*.py` — grounded coaching facts and range explanations
- `test_validation.py` — poker-rules validation and parser feedback
- `test_depth_selection.py`, `test_postflop_betting.py` — effective depths, action mapping, and betting
- `test_ledger*.py`, `test_spot_taxonomy.py` — ledger ingestion, taxonomy and scorecards
- `live/` — live import, queue, review, and drill workflows

Use plain pytest assertions on observable results. Group inputs that exercise
the same rule with `pytest.mark.parametrize`. For concurrency, synchronize the
fake workers with a barrier or event so that machine speed cannot decide the
outcome. Use a timeout only to bound a stalled test.

Mark a test or module with `pytest.mark.chat_contract` to include it in the chat
runner. Attach `pytest.mark.gtow`, `pytest.mark.ocr` or `pytest.mark.external`
to cases that require those resources. Avoid lists of test names in runners.
The snapshot tests read existing expectations and never write new ones.

Prefer a few explicit combos for a single rule. Keep full distributions for
range arithmetic, charts and recorded solver replay. Reference a node already
in the hand context instead of exporting it twice. Before removing recorded
responses, trace the keys used by both the offline suite and the database
regression set. Compare full and compact results before and after cleanup,
including retries and frozen 204 responses.

```bash
uv run python scripts/regression_test.py
uv run python scripts/regression_test.py -k chip
uv run python scripts/run_chat_contracts.py
```
