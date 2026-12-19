"""Publish the Cloudflare edge without exposing deployment tokens to app containers."""
import argparse
import json
from pathlib import Path
import subprocess

import httpx
from dotenv import dotenv_values

ROOT = Path(__file__).resolve().parents[1]
EDGE = ROOT / "cloudflare"
PRIVATE = Path.home() / ".config/ai-poker-wizard"
NAME = "apw-api"


def bindings():
    """Bootstrap only. Subsequent uploads preserve the existing secret bindings."""
    app = dotenv_values(ROOT / ".env")
    origin = dotenv_values(PRIVATE / "origin.env")
    project = (ROOT / "supabase/.temp/project-ref").read_text().strip()
    if project != "ivtfzwsytdkdqolzxhkh":
        raise RuntimeError("Unexpected Supabase project")
    result = httpx.get(f"https://api.supabase.com/v1/projects/{project}/api-keys",
                       headers={"Authorization": "Bearer " + app["SUPABASE_ACCESS_TOKEN"]})
    result.raise_for_status()
    service = next(row["api_key"] for row in result.json() if row["name"] == "service_role")
    secrets = {
        "SUPABASE_URL": f"https://{project}.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": service,
        "GTOW_SYNC_PEPPER": app["GTOW_SYNC_PEPPER"],
        "APW_ORIGIN_KEY": origin["APW_ORIGIN_KEY"],
    }
    return [{"name": k, "type": "secret_text", "text": v} for k, v in secrets.items()]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--bootstrap", action="store_true", help="Initialize bindings and custom domain")
    args = parser.parse_args()
    cfg = dotenv_values(PRIVATE / "deploy.env")
    if cfg["CLOUDFLARE_DOMAIN"] != "ai-poker-wizard.app":
        raise RuntimeError("Unexpected domain")
    base = "https://api.cloudflare.com/client/v4/accounts/" + cfg["CLOUDFLARE_ACCOUNT_ID"] + "/workers"
    headers = {"Authorization": "Bearer " + cfg["CLOUDFLARE_API_TOKEN"]}

    def upload(path, **options):
        response = httpx.put(base + path, headers=headers, timeout=60, **options)
        if not response.is_success or not response.json()["success"]:
            print("Cloudflare error codes", [e["code"] for e in response.json()["errors"]])
            raise RuntimeError(f"Cloudflare upload failed: {response.status_code}")
        print(path, response.status_code)

    bundle = subprocess.check_output(
        ["node_modules/.bin/esbuild", "worker.js", "--bundle", "--format=esm",
         "--platform=browser", "--minify"], cwd=EDGE)
    metadata = {"main_module": "worker.js", "compatibility_date": "2026-10-01"}
    if args.bootstrap:
        metadata["bindings"] = bindings()
    else:
        metadata["keep_bindings"] = ["secret_text"]
    upload("/scripts/" + NAME, files={
        "metadata": (None, json.dumps(metadata), "application/json"),
        "worker.js": ("worker.js", bundle, "application/javascript+module"),
    })
    if args.bootstrap:
        upload("/domains", json={"hostname": "api.ai-poker-wizard.app",
                                 "zone_id": cfg["CLOUDFLARE_ZONE_ID"],
                                 "service": NAME, "environment": "production"})
    jobs = json.loads((EDGE / "jobs.json").read_text())
    upload("/scripts/" + NAME + "/schedules", json=[{"cron": cron} for cron in jobs])
    upload("/scripts/apw-site", files={
        "metadata": (None, json.dumps({"main_module": "site.js", "compatibility_date": "2026-10-01"}),
                     "application/json"),
        "site.js": ("site.js", (EDGE / "site.js").read_bytes(), "application/javascript+module"),
    })
    if args.bootstrap:
        upload("/domains", json={"hostname": "ai-poker-wizard.app",
                                 "zone_id": cfg["CLOUDFLARE_ZONE_ID"],
                                 "service": "apw-site", "environment": "production"})


if __name__ == "__main__":
    main()
