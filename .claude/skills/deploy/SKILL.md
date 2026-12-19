---
name: deploy
description: Deploy or troubleshoot AI Poker Wizard on Cloudflare Workers, Queues, Hyperdrive, MCP and Supabase, including the legacy gtow-sync function and extension release check.
---

# Production deployment

Use the [production runbook](../../../docs/handoffs/extension-3.md) for bindings,
manual data maintenance and rollback. After merge, verify the intended commit on a
clean, updated main checkout in `/home/harry/ai-poker-wizard`. The deployment script
selects that directory. Install Node 24, uv and the Supabase CLI. Check the linked
Supabase project, the solver mode catalog and required private settings without
printing secrets. No local service, Docker daemon, GPU or tunnel is required.

```bash
git status -sb
git log -1 --oneline
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python scripts/regression_test.py
```

Resolve failures, then run the complete deployment.

```bash
bash scripts/deploy.sh
```

The script fast-forwards main, installs and tests the Cloudflare bundle, checks
settings and verifies uncached Hyperdrive transactions. It applies schema changes
only through `supabase db push`. Add migrations via `supabase migration new` and
include required tables in `src/database.py`. The script updates the legacy v2.3
`gtow-sync` function using server-side bundling and checks its health, then
publishes Workers, Queue consumer, Cron and Telegram webhook. Historical backfill,
ICM regrading and queue repair are separate maintenance operations.

## Verification

- Use the existing token in `~/.config/ai-poker-wizard/deploy.env` with Workers,
  Hyperdrive, Queues and zone Workers Routes edit permissions. Only service-specific
  settings belong in Workers. Never upload the deployment credentials or full .env.
- After npm ci, verify the database connection separately with
  `uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python -m scripts.deploy_worker --check-database`.
  The short-lived probe checks transaction isolation and lock release with synthetic
  IDs. It does not verify GTOW account access.
- Verify the public site and API, the [MCP discovery and challenge](../../../docs/POST_SESSION_MCP.md#驗收),
  Queue consumer, Cron schedule readback and Telegram getWebhookInfo. Keep pending
  updates. Never log Telegram request URLs, credentials or user data.
- Check that `apw-hands`, `apw-ranges` and `apw-db` remain private service bindings with no public
  domain or workers.dev access. If a solver request lacks valid access, open GTO Wizard
  in the paired browser and sync that user's session. Never force renewal after a 401.
- Investigate a failed stage before retrying. Rolling back Worker versions leaves
  database migrations, the legacy function and queued events in place.

## Extension release gate

After every deploy, compare the deployed commit with the latest published extension.

```bash
LATEST_EXT_TAG=$(gh release list --limit 100 --exclude-drafts --json tagName \
  --jq '[.[].tagName | select(startswith("ext-v"))][0]')
git fetch origin tag "${LATEST_EXT_TAG:?Missing extension release}"
git diff --exit-code "$LATEST_EXT_TAG" HEAD -- chrome-extension/
```

Exit 0 means report no extension changes. Exit 1 means **any** tracked extension
change requires `release-extension` after backend success. A deploy request covers the
matching release. Resolve missing tags or comparison errors before declaring success.
Report the verified tag and asset URL.
