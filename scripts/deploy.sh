#!/bin/bash
set -eo pipefail

export APW_EDGE_ONLY=0
if [[ $# == 1 && $1 == --edge-only ]]; then
  export APW_EDGE_ONLY=1
elif (( $# )); then
  [[ $# == 1 && $1 == --dependency-tag ]] || { echo "Usage: $0 [--dependency-tag|--edge-only]" >&2; exit 2; }
  cd "$(dirname "$0")/.."
  # Dependencies are the first stage. Ignore the runtime image and application files.
  key=$(awk 'toupper($1) == "FROM" && ++stage == 2 {exit} {print}' Dockerfile |
        sha256sum - requirements.txt requirements-mcp.txt | sha256sum)
  echo "ai-poker-wizard-deps:${key%% *}"
  exit 0
fi

cd /home/harry/ai-poker-wizard

git pull --ff-only

# Install and test before loading production credentials into the environment.
npm ci --prefix cloudflare
npm test --prefix cloudflare

uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python -m dotenv run -- bash -ec '
# Token 同步是本版 Bot 公開功能；缺少 secret 時禁止部署半套版本。
: "${GTOW_SYNC_PEPPER:?GTOW_SYNC_PEPPER 未設定，停止部署}"
if (( ${#GTOW_SYNC_PEPPER} < 32 )); then
  echo "GTOW_SYNC_PEPPER 至少需要 32 個字元" >&2
  exit 1
fi
source scripts/supabase_cli.sh
configure_supabase_cli
export APW_STATELESS=1
PYTHONPATH=. python scripts/deploy_worker.py --preflight
PYTHONPATH=. python scripts/deploy_worker.py --check-database
if [[ "$APW_EDGE_ONLY" == 0 ]]; then docker compose config --quiet; fi

# Run Supabase migrations (project already linked)
supabase db push

python scripts/backfill_spots.py
python scripts/archive_icm_regrade.py --fetch-missing

python scripts/audit_queue_granularity.py --fix

PROJECT_REF="${SUPABASE_PROJECT_REF:-ivtfzwsytdkdqolzxhkh}"
supabase secrets set --project-ref "$PROJECT_REF" \
  GTOW_SYNC_PEPPER="$GTOW_SYNC_PEPPER"
supabase functions deploy gtow-sync \
  --project-ref "$PROJECT_REF" --no-verify-jwt
curl -fsS "https://${PROJECT_REF}.supabase.co/functions/v1/gtow-sync/health"
echo

if [[ "$APW_EDGE_ONLY" == 0 ]]; then
  # Only a locally prebuilt image for this exact dependency recipe may bypass installation.
  deps=$(bash scripts/deploy.sh --dependency-tag)
  if docker image inspect "$deps" >/dev/null 2>&1; then
    docker compose build --build-arg "DEPS=$deps"
  else
    docker compose build
  fi
  docker compose up -d --remove-orphans --wait --wait-timeout 180
fi
PYTHONPATH=. python scripts/deploy_worker.py
'
