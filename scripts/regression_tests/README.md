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

Keep edge-case matrices at the lowest layer that can expose the bug.

Choose the module that owns the behavior under test:

- `test_ocr_regressions.py` — focused OCR and all-in attribution regressions
- `test_solver_analysis.py` — solver API, formatter, chip EV, ICM, and action walking
- `test_hand_history.py` — hand-history parsing and deviation checks
- `test_eval_icm.py` — hand evaluation and ICM image/stack behavior
- `test_ocr_pipeline.py` — image parsing and OCR snapshots
- `test_solver_snapshots.py` — offline replay of tracked solver responses, checking full and compact output. Verify changed expectations against the original hand and an independent baseline. A missing response must fail without making an HTTP request.
- `test_coaching_links.py` — spot categorization, follow-up guards, and GTOW links
- `test_coaching_surfaces.py` — user-facing coaching, Telegram, and safe-emission behavior
- `test_data_ingestion.py` — ground-truth hand-history and title-OCR ingestion
- `test_coach_facts.py` — grounded coaching facts and range explanations
- `test_validation.py` — poker-rules validation and OCR constraint solvers
- `test_ledger.py` — ledger ingestion, fidelity, taxonomy, and scorecards
- `test_live_flow.py` — live import, queue, review, and drill workflows

Use plain pytest assertions on observable results. Group inputs that exercise
the same rule with `pytest.mark.parametrize`. For concurrency, synchronize the
fake workers with a barrier or event so that machine speed cannot decide the
outcome. Use a timeout only to bound a stalled test.

Mark a test or module with `pytest.mark.chat_contract` to include it in the chat
runner. Attach `pytest.mark.gtow`, `pytest.mark.ocr` or `pytest.mark.external`
to cases that require those resources. Avoid lists of test names in runners.
The snapshot tests read existing expectations and never write new ones.

```bash
uv run python scripts/regression_test.py
uv run python scripts/regression_test.py -k chip
uv run python scripts/run_chat_contracts.py
```
