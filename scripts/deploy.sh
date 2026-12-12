#!/bin/bash
set -e
cd /home/harry/ai-poker-wizard

python -m dotenv run -- bash -ec '
# Token 同步是本版 Bot 公開功能；缺少 secret 時禁止部署半套版本。
: "${GTOW_SYNC_PEPPER:?GTOW_SYNC_PEPPER 未設定，停止部署}"
if (( ${#GTOW_SYNC_PEPPER} < 32 )); then
  echo "GTOW_SYNC_PEPPER 至少需要 32 個字元" >&2
  exit 1
fi
source scripts/supabase_cli.sh
configure_supabase_cli

git pull --ff-only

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

# Only a locally prebuilt image for this exact dependency recipe may bypass installation.
set -o pipefail
key=$(sha256sum Dockerfile requirements.txt requirements-mcp.txt | sha256sum)
deps="ai-poker-wizard-deps:${key%% *}"
if docker image inspect "$deps" >/dev/null 2>&1; then
  docker compose build --build-arg "DEPS=$deps"
else
  docker compose build
fi
docker compose up -d
'
