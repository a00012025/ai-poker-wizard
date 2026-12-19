---
name: deploy
description: Deploy or troubleshoot AI Poker Wizard Docker service, Cloudflare Workers, Tunnel, MCP, Supabase migrations and legacy gtow-sync. Includes the extension release check.
---

# Production deployment

`scripts/deploy.sh` changes directory to `/home/harry/ai-poker-wizard`. Run from that
clean, updated main checkout after merge. Confirm the intended commit, linked Supabase
project, Docker Compose, Supabase CLI, uv, Node 24 and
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
the private Python Worker before the API, MCP and site Workers, attaches the event queue, updates Cron and configures Telegram. Check webhook
and database errors locally and redact logs. Investigate the failed stage before retrying.
An image rollback leaves migrations, Edge Function, Workers and schedules unchanged.

During staged migration, `bash scripts/deploy.sh --edge-only` applies the same database,
legacy function and Worker rollout while leaving the current origin untouched. Confirm
its event and MCP contracts still match before using this mode. Verify both apw-hands and apw-nodes have
no public domain or workers.dev URL. The hand service binding, compressed mode catalog and
Supabase credentials are required. The MCP route serves discovery, OAuth, the guide, three deterministic hand tools and eligible solver node queries. Verify apw-nodes uses the pinned wasm32 wheels and receives no database credentials. Keep the proxied tunnel DNS for remaining tools,
expired credentials, batch processing and owner-specific workflows.

For schema changes use `supabase migration new` and include required tables in
`src/database.py` (`_REQUIRED_TABLES`). Apply via `supabase db push` only, never raw psql.

## Cloudflare rollout

Follow the [production runbook](../../../docs/handoffs/extension-3.md) for private
configuration, routes and rollback. The deploy script reads secrets with python-dotenv.
The rollout checks Hyperdrive before database changes. It reuses the uncached
`apw-transactions` configuration, creating it only when absent. To run just this check
after npm ci, use `uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python -m scripts.deploy_worker --check-database`.
The short-lived probe accepts an authenticated POST and runs only fixed advisory
lock checks with synthetic IDs. It is removed after verification. Do not treat a
successful check as proof of third-party account renewal.

Use the existing Cloudflare token in `~/.config/ai-poker-wizard/deploy.env` with
Workers, Hyperdrive and Queues edit access plus zone Workers Routes edit access. Only service-specific credentials
go to the Worker. Never upload deployment credentials or the full .env. For initial
domain provisioning or coordinated rotation only, use `python -m dotenv run -- python -m scripts.deploy_worker --bootstrap` in the deployment environment.
Check queue consumer, Cron readback, public API and [MCP](../../../docs/POST_SESSION_MCP.md#驗收).
Telegram uses setWebhook with pending updates retained. Inspect getWebhookInfo without
logging bot URLs. The CPU origin still needs apw-cloudflared. No Tailscale or GPU required.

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
Compose builds normally with a pip cache. To prebuild on the deployment host before a rollout, run
from the intended checkout without restarting the bot.

```bash
set -e
deps=$(bash scripts/deploy.sh --dependency-tag)
docker build --target dependencies -t "$deps" .
```

For a base-image security update, refresh the dependency tag with a fresh build
using `--pull --no-cache`. Never tag a full bot image as a dependency image.
