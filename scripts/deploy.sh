#!/bin/bash
set -eo pipefail

if (( $# )); then
  echo "Usage: $0" >&2
  exit 2
fi

cd /home/harry/ai-poker-wizard
git pull --ff-only

# PR CI runs the offline suites. Install the bundler before loading credentials.
if [[ ! -d cloudflare/node_modules || cloudflare/package-lock.json -nt cloudflare/node_modules/.package-lock.json ]]; then
  npm ci --prefix cloudflare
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
