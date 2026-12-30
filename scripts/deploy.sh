#!/bin/bash
set -eo pipefail

if (( $# )); then
  echo "Usage: $0" >&2
  exit 2
fi

cd /home/harry/ai-poker-wizard
prev_head=$(git rev-parse HEAD)
git pull --ff-only
new_head=$(git rev-parse HEAD)

# Test before loading production credentials.
if [[ ! -d cloudflare/node_modules || cloudflare/package-lock.json -nt cloudflare/node_modules/.package-lock.json ]]; then
  npm ci --prefix cloudflare
fi
# Publish the same site modules exercised by this run. Never reuse another rollout.
APW_SITE_BUILD_DIR=$(mktemp -d)
export APW_SITE_BUILD_DIR
trap 'rm -r -- "$APW_SITE_BUILD_DIR"' EXIT
npm test --prefix cloudflare

# Run the full study/textbook suite only when explicitly requested or when study/bundle files changed.
run_study="${FULL_TEST:-0}"
if [[ "$run_study" != "1" && "$prev_head" != "$new_head" ]]; then
  if ! git diff --quiet "$prev_head" "$new_head" -- \
    'cloudflare/study/' \
    'cloudflare/study*.js' \
    'cloudflare/study*.mjs' \
    'cloudflare/bundle-site.mjs' \
    'cloudflare/site.js' \
    'cloudflare/site-styles.js' \
    'cloudflare/site-modules.test.mjs'; then
    run_study=1
  fi
fi
if [[ "$run_study" == "1" ]]; then
  npm run test:study --prefix cloudflare
else
  echo "Skipping study test suite (no study/site bundle changes; set FULL_TEST=1 to force)"
fi

uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python -m dotenv run -- bash -ec '
: "${GTOW_SYNC_PEPPER:?GTOW_SYNC_PEPPER 未設定，停止部署}"
if (( ${#GTOW_SYNC_PEPPER} < 32 )); then
  echo "GTOW_SYNC_PEPPER 至少需要 32 個字元" >&2
  exit 1
fi
source scripts/supabase_cli.sh
configure_supabase_cli
project=$(<supabase/.temp/project-ref)
if [[ -z "$project" || "${SUPABASE_PROJECT_REF:-$project}" != "$project" ]]; then
  echo "Supabase 專案與連結設定不符，停止部署" >&2
  exit 1
fi
PYTHONPATH=. python scripts/deploy_worker.py --preflight
PYTHONPATH=. python scripts/deploy_worker.py --check-database
supabase db push

# Legacy v2.3 clients still call this function. Keep secrets out of process arguments.
(
  secret_file=$(mktemp)
  trap "rm -f -- \"\$secret_file\"" EXIT
  printf "GTOW_SYNC_PEPPER=%s\n" "$GTOW_SYNC_PEPPER" > "$secret_file"
  supabase secrets set --project-ref "$project" --env-file "$secret_file"
)
supabase functions deploy gtow-sync --project-ref "$project" --no-verify-jwt --use-api
curl -fsS "https://${project}.supabase.co/functions/v1/gtow-sync/health"
echo

PYTHONPATH=. python scripts/deploy_worker.py
'
