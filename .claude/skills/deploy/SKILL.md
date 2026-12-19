---
name: deploy
description: Deploy or troubleshoot AI Poker Wizard Docker service, Cloudflare Workers, Tunnel, MCP, Supabase migrations and legacy gtow-sync. Includes the extension release check.
---

# Production deployment

`scripts/deploy.sh` changes directory to `/home/harry/ai-poker-wizard`. Run from that
clean, updated main checkout after merge. Confirm the intended commit, linked Supabase
project, Docker Compose with NVIDIA runtime, Supabase CLI, uv, Node 24 and
`.game_modes_cache.json` file. Check required bot/provider variables, `SUPABASE_CONN`,
`SUPABASE_ACCESS_TOKEN` and `GTOW_SYNC_PEPPER` (≥32 characters) without printing secrets.

```bash
git status -sb
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python scripts/regression_test.py
```

Resolve failures before deploying. For expired owner credentials use `refresh-gto-token`.

```bash
bash scripts/deploy.sh
docker compose ps
```


The script pulls main, installs and tests the Worker bundle, checks local settings,
runs `supabase db push`, backfills spots, regrades archive ICM and repairs the queue.
It deploys and checks legacy `gtow-sync`, builds the single `bot` container and waits
for health. Compose removes obsolete services in this project. The final stage publishes
both Workers and replaces the API schedule. Verify one healthy container, check polling
and database errors locally and redact logs. Investigate the failed stage before retrying.
An image rollback leaves migrations, Edge Function, Workers and schedules unchanged.

For schema changes use `supabase migration new` and include required tables in
`src/database.py` (`_REQUIRED_TABLES`). Apply via `supabase db push` only, never raw psql.

## Cloudflare rollout

Follow the [production runbook](../../../docs/handoffs/extension-3.md) for private
configuration, routes and cron rollback. Require `COMPOSE_PROFILES=cloudflare` and
`APW_CRON_ENABLED=1` for normal operation. The script uses the existing token from
`~/.config/ai-poker-wizard/deploy.env`, reads schedules back and verifies the website,
API and MCP endpoints. Avoid a second upload. Use `scripts/deploy_worker.py --bootstrap` only for
initial setup or coordinated secret rotation. It also binds the two Worker domains.
Tunnel ingress and Auth0 are managed separately. Verify public API, site and
[MCP](../../../docs/POST_SESSION_MCP.md#驗收) before releasing the extension.
The old Funnel has its own node. Its availability does not verify Cloudflare.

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

## Build cache

The deploy script keys its local image on the first Dockerfile stage
(`dependencies`) and both runtime requirements files. Keep that stage first.
Changes to the runtime stage or application code reuse the image. If absent,
Compose builds normally with independent CUDA and pip caches. To prebuild on the deployment host before a rollout, run
from the intended checkout without restarting the bot.

```bash
set -e
deps=$(bash scripts/deploy.sh --dependency-tag)
docker build --target dependencies -t "$deps" .
```

For a base-image security update, refresh the dependency tag with a fresh build
using `--pull --no-cache`. Never tag a full bot image as a dependency image.
