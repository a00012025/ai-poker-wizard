---
name: deploy
description: Deploy or troubleshoot the production bot, database and gtow-sync function. Includes the extension release check.
---

# Production deployment

`scripts/deploy.sh` changes directory to `/home/harry/ai-poker-wizard`. Run from that
clean, updated main checkout after merge. Confirm the intended commit, linked Supabase
project, Docker Compose with NVIDIA runtime, Supabase CLI, Python dependencies and
`.game_modes_cache.json` file. Check required bot/provider variables, `SUPABASE_CONN`,
`SUPABASE_ACCESS_TOKEN` and `GTOW_SYNC_PEPPER` (≥32 characters) without printing secrets.

```bash
git status -sb
uv run python scripts/regression_test.py
```

Resolve failures before deploying. For expired owner credentials use `refresh-gto-token`.

```bash
bash scripts/deploy.sh
docker compose ps
docker compose logs --tail=50 bot
```


The script pulls main, runs `supabase db push`,
backfills spots, regrades archive ICM, repairs the drill queue, deploys and health-checks
`gtow-sync`, then rebuilds and starts the bot. Check startup logs for database and
polling errors. On failure inspect the failed stage before retrying. Rebuilding an old
container does not roll back migrations or the Edge Function.

For schema changes use `supabase migration new` and include required tables in
`src/database.py` (`_REQUIRED_TABLES`). Apply via `supabase db push` only, never raw psql.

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
