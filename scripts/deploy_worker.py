"""Publish the Cloudflare edge without exposing deployment tokens to app containers."""
import argparse
import json
from pathlib import Path
import subprocess
import time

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


def configuration():
    cfg = dotenv_values(PRIVATE / "deploy.env")
    for field in ("CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ZONE_ID"):
        if not (cfg.get(field) or "").strip():
            raise ValueError(f"Missing {field} in deploy.env")
    if cfg.get("CLOUDFLARE_DOMAIN") != "ai-poker-wizard.app":
        raise ValueError("Unexpected domain")
    origin = dotenv_values(PRIVATE / "origin.env")
    if len((origin.get("APW_ORIGIN_KEY") or "").strip()) < 32:
        raise ValueError("Missing or short APW_ORIGIN_KEY in origin.env")
    jobs = json.loads((EDGE / "jobs.json").read_text())
    if not isinstance(jobs, dict) or not jobs or any(
        len(cron.split()) != 5 or not isinstance(job, str) or not job.strip()
        for cron, job in jobs.items()
    ):
        raise ValueError("Invalid cloudflare/jobs.json")
    return cfg, jobs


def verify(base, headers, jobs):
    api = "https://api.ai-poker-wizard.app"
    mcp = "https://mcp.ai-poker-wizard.app"
    checks = [
        ("GET", base + "/scripts/" + NAME + "/schedules", 200, {"headers": headers}),
        ("GET", "https://ai-poker-wizard.app/", 200, {}),
        ("GET", api + "/health", 200, {}),
        ("GET", api + "/status", 401, {}),
        ("POST", api + "/v1/training", 401, {"json": {}}),
        ("GET", mcp + "/.well-known/oauth-protected-resource/mcp", 200, {}),
        ("POST", mcp + "/mcp", 401, {}),
    ]
    for method, url, expected, options in checks:
        label = "Cloudflare schedules" if url.startswith(base) else url
        for attempt in range(5):
            try:
                response = httpx.request(method, url, timeout=8, **options)
                if response.status_code != expected:
                    raise ValueError
                if url.startswith(base):
                    data = response.json()
                    actual = [entry["cron"] for entry in data["result"]["schedules"]]
                    if not data["success"] or sorted(actual) != sorted(jobs):
                        raise ValueError
                elif url == api + "/health" and response.json()["ok"] is not True:
                    raise ValueError
                elif "/.well-known/" in url and response.json()["resource"] != mcp + "/mcp":
                    raise ValueError
            except (httpx.HTTPError, ValueError, KeyError, TypeError):
                if attempt == 4:
                    raise RuntimeError(f"Verification failed: {label}, expected HTTP {expected} "
                                       "and matching response") from None
                time.sleep(3)
            else:
                print("Verified", label, expected)
                break


def main():
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--bootstrap", action="store_true", help="Initialize bindings and custom domain")
    mode.add_argument("--preflight", action="store_true", help="Check local settings without publishing")
    args = parser.parse_args()
    cfg, jobs = configuration()
    if args.preflight:
        return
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
    verify(base, headers, jobs)


if __name__ == "__main__":
    main()
