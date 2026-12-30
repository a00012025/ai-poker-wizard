---
name: deploy-production
description: Deploy merged backend changes to production or diagnose a failed Supabase, Cloudflare Workers or Telegram webhook rollout. For extension packaging alone use release-extension.
---

# Production deployment

After merge, verify the intended commit on a clean, updated main checkout in
`/home/harry/ai-poker-wizard`. The deployment script selects that directory.
Check [prerequisites and private settings](../../../docs/PRODUCTION.md#維運)
without printing secrets. Use the same runbook for bindings, maintenance and rollback.

```bash
git status -sb
git log -1 --oneline
```

Check the merged PR with `gh pr checks <number>` and confirm the tested changes match main. Regression and Cloudflare tests run in the Deployment tests workflow before merge. For a direct main change or a missing result, dispatch that workflow on main and verify the run. Do not repeat these suites on the deployment host. Then deploy.

```bash
bash scripts/deploy.sh
```

The script fast-forwards main, installs Cloudflare dependencies, and
runs preflight and Hyperdrive checks before `supabase db push`. Add migrations
via `supabase migration new`.
Check both the [legacy sync function](../../../docs/GTOW_TOKEN_SYNC_DEPLOY.md)
and Workers. Historical backfill, ICM regrading and queue repair are separate.

## Verification

- Use the existing token in `~/.config/ai-poker-wizard/deploy.env` with Workers,
  Hyperdrive, Queues and zone Workers Routes edit permissions. Only service-specific
  settings belong in Workers. Never upload the deployment credentials or full .env.
- For an isolated Hyperdrive provisioning and transaction check after npm ci, use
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
