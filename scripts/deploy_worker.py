"""Publish the Cloudflare edge without exposing deployment tokens to app containers."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import logging
import hmac
import os
from pathlib import Path
import subprocess
import time

import httpx
from dotenv import dotenv_values

ROOT = Path(__file__).resolve().parents[1]
EDGE = ROOT / "cloudflare"
PRIVATE = Path.home() / ".config/ai-poker-wizard"
NAME = "apw-api"
QUEUE = "apw-events"
WEBHOOK = "https://api.ai-poker-wizard.app/telegram"


def event_queue(base, headers):
    url = base.removesuffix("/workers") + "/queues"
    result = httpx.get(url, params={"name": QUEUE}, headers=headers).json()
    if not result.get("success"):
        raise RuntimeError("Cloudflare Queues read permission required")
    item = next((q for q in result["result"] if q["queue_name"] == QUEUE), None)
    if not item:
        created = httpx.post(url, headers=headers, json={"queue_name": QUEUE}).json()
        if not created.get("success"):
            raise RuntimeError("Could not provision event queue")
        item = created["result"]
    return url + "/" + item["queue_id"], item.get("consumers") or []


def attach_consumer(queue, headers):
    url, consumers = queue
    if any(c.get("script") == NAME or c.get("script_name") == NAME for c in consumers):
        return
    if consumers:
        raise RuntimeError("Unexpected event queue consumer")
    response = httpx.post(url + "/consumers", headers=headers, json={
        "type": "worker", "script_name": NAME,
        "settings": {"batch_size": 1, "max_retries": 9, "max_wait_time_ms": 1000},
    })
    if not response.is_success or not response.json()["success"]:
        raise RuntimeError(f"Queue attachment failed: {response.status_code}")


def telegram(method, **fields):
    # Never print exceptions containing the Telegram URL (it contains the bot token).
    try:
        result = httpx.post("https://api.telegram.org/bot" + os.environ["BOT_TOKEN"] + "/" + method,
                            json=fields, timeout=20).json()
        if result.get("ok"):
            return result["result"] if "result" in result else True
    except (httpx.HTTPError, ValueError):
        pass
    raise RuntimeError("Telegram failed: " + method)


def enable_webhook(secret):
    telegram("setWebhook", url=WEBHOOK, secret_token=secret, drop_pending_updates=False,
             allowed_updates=["message", "callback_query"], max_connections=4)
    if telegram("getWebhookInfo").get("url") != WEBHOOK:
        raise RuntimeError("Unexpected Telegram webhook")
    print("Verified Telegram webhook", WEBHOOK)



def project_ref():
    project = (ROOT / "supabase/.temp/project-ref").read_text().strip()
    if project != "ivtfzwsytdkdqolzxhkh":
        raise RuntimeError("Unexpected Supabase project")
    return project


def bindings():
    """Retrieve scoped Supabase keys for the private service and initial API deployment."""
    app = dotenv_values(ROOT / ".env")
    project = project_ref()
    result = httpx.get(f"https://api.supabase.com/v1/projects/{project}/api-keys",
                       headers={"Authorization": "Bearer " + app["SUPABASE_ACCESS_TOKEN"]})
    result.raise_for_status()
    service = next(row["api_key"] for row in result.json() if row["name"] == "service_role")
    secrets = {
        "SUPABASE_URL": f"https://{project}.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": service,
        "GTOW_SYNC_PEPPER": app["GTOW_SYNC_PEPPER"],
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
        ("GET", "https://ai-poker-wizard.app/study", 200, {}),
        ("GET", "https://ai-poker-wizard.app/study.js", 200, {}),
        ("GET", "https://ai-poker-wizard.app/llms.txt", 200, {}),
        ("GET", "https://ai-poker-wizard.app/study/lesson/two-pair.md", 200, {}),
        ("POST", WEBHOOK, 403, {}),
        ("GET", api + "/health", 200, {}),
        ("GET", api + "/status", 401, {}),
        ("POST", api + "/v1/training", 401, {"json": {}}),
        ("GET", mcp + "/.well-known/oauth-protected-resource/mcp", 200, {}),
        ("POST", mcp + "/mcp", 401, {}),
    ]

    def check(method, url, expected, options):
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
                elif "/.well-known/" in url and (response.json()["resource"] != mcp + "/mcp"
                        or response.headers.get("X-APW-Transport") != "worker"):
                    raise ValueError
            except (httpx.HTTPError, ValueError, KeyError, TypeError):
                if attempt == 4:
                    raise RuntimeError(f"Verification failed: {label}, expected HTTP {expected} "
                                       "and matching response") from None
                time.sleep(3)
            else:
                return label, expected

    with ThreadPoolExecutor(max_workers=6) as pool:
        results = [pool.submit(check, *spec) for spec in checks]
        for result in results:
            print("Verified", *result.result())


def main():
    # FastMCP enables process-wide INFO logging. Telegram URLs contain the bot key.
    logging.getLogger("httpx").setLevel(logging.WARNING)
    logging.getLogger("httpcore").setLevel(logging.WARNING)
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--bootstrap", action="store_true", help="Initialize bindings and custom domain")
    mode.add_argument("--preflight", action="store_true", help="Check local settings without publishing")
    mode.add_argument("--check-database", action="store_true", help="Provision and check Hyperdrive only")
    args = parser.parse_args()
    cfg, jobs = configuration()
    account = "https://api.cloudflare.com/client/v4/accounts/" + cfg["CLOUDFLARE_ACCOUNT_ID"]
    base = account + "/workers"
    headers = {"Authorization": "Bearer " + cfg["CLOUDFLARE_API_TOKEN"]}
    if args.check_database:
        from scripts import hyperdrive
        binding = hyperdrive.provision(account, headers, dotenv_values(ROOT / ".env")["SUPABASE_CONN"], project_ref())
        hyperdrive.verify(account, headers, binding, EDGE)
        return
    if not all(os.environ.get(k) for k in ("BOT_TOKEN","OWNER_CHAT_ID","ADMIN_CHAT_ID")):
        raise RuntimeError("Run via deploy.sh with Telegram settings")
    from scripts import deploy_mcp, deploy_nodes, deploy_site
    mcp = deploy_mcp.settings(ROOT / ".env.mcp")
    owner = mcp["APW_ALLOWED_TELEGRAM_ID"]
    if not os.getenv("OPENAI_API_KEY"):
        raise RuntimeError("Missing OpenAI key")
    if args.preflight:
        return

    def upload(path, **options):
        # Metadata can contain short-lived asset tokens as well as bindings.
        # Don't echo the response, request, or transport exception.
        try:
            response = httpx.put(base + path, headers=headers, timeout=60, **options)
            data = response.json()
        except (httpx.HTTPError, ValueError):
            raise RuntimeError(f"Cloudflare upload failed: {path}") from None
        if not response.is_success or not isinstance(data, dict) or data.get("success") is not True:
            errors = data.get("errors") if isinstance(data, dict) else None
            if isinstance(errors, list):
                print("Cloudflare error codes", [e["code"] for e in errors
                                                if isinstance(e, dict) and type(e.get("code")) is int])
            raise RuntimeError(f"Cloudflare upload failed: {response.status_code}")
        print(path, response.status_code)

    key = dotenv_values(PRIVATE / "origin.env")["APW_ORIGIN_KEY"]
    secret = hmac.digest(key.encode(), b"apw:telegram-webhook:v1", "sha256").hex()
    hands_key = hmac.digest(key.encode(), b"apw:hands:v1", "sha256").hex()
    from src.ledger.spot_naming import ACTION_ZH, CAT_ZH
    from src.training.telegram_menu import build_menu
    from src.training.trainer_url import DEPTH_BAND_DEPTHS
    bundle = subprocess.check_output(
        ["node_modules/.bin/esbuild", "worker.js", "--bundle", "--format=esm",
         "--define:TRAINING_MENU=" + json.dumps(build_menu(), ensure_ascii=False, allow_nan=False),
         "--define:DECISION_LABELS=" + json.dumps({"category": CAT_ZH, "action": ACTION_ZH}, ensure_ascii=False),
         "--define:DEPTH_BAND_DEPTHS=" + json.dumps(DEPTH_BAND_DEPTHS),
         "--platform=browser", "--minify"], cwd=EDGE)
    secrets = bindings()
    database = [item for item in secrets if item["name"] in ("SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY")]
    from scripts import hyperdrive, mcp_catalog
    catalog = mcp_catalog.catalog()
    mcp_files = deploy_mcp.bundle(EDGE, mcp, hands_key, database, catalog)
    db_id = hyperdrive.provision(account, headers, os.environ["SUPABASE_CONN"], project_ref())
    db_key = hmac.digest(key.encode(), b"apw:private-db:v1", "sha256").hex()
    queue = event_queue(base, headers)
    username = telegram("getMe")["username"].lower()
    if not username or not username.replace("_", "").isalnum():
        raise RuntimeError("Invalid Telegram bot username")
    services = deploy_nodes.services(EDGE, ROOT, hands_key, db_key, db_id, owner, catalog, username)
    metadata = {"main_module": "worker.js", "compatibility_date": "2026-10-01"}
    metadata["bindings"] = secrets
    # Never collect implicit fetch spans. Telegram embeds its bot credential in URLs.
    metadata["observability"] = {
        "enabled": True, "head_sampling_rate": 1,
        "logs": {"enabled": True, "invocation_logs": False},
        "traces": {"enabled": False},
    }

    metadata.setdefault("bindings", []).extend([
        {"type": "service", "name": "HANDS", "service": "apw-hands"},
        {"type": "plain_text", "name": "BOT_USERNAME", "text": username},
        {"type": "service", "name": "TELEGRAM_DB", "service": "apw-db", "entrypoint": "TelegramDB"},
        {"type": "secret_text", "name": "APW_HAND_KEY", "text": hands_key},
        {"type": "secret_text", "name": "APW_ALLOWED_TELEGRAM_ID", "text": owner},
        *({"type": "secret_text", "name": field, "text": os.environ[field]}
          for field in ("BOT_TOKEN", "ADMIN_CHAT_ID", "OWNER_CHAT_ID") if os.getenv(field)),
        {"type": "queue", "name": "EVENTS", "queue_name": QUEUE},
        {"type": "secret_text", "name": "TELEGRAM_WEBHOOK_SECRET", "text": secret},
    ])
    # Finish staging before publishing any Worker. A failed upload must not
    # leave a partial rollout or attach a previous version's asset manifest.
    site = deploy_site.prepare(EDGE, base, headers)
    for name, files in services:
        upload("/scripts/" + name, files=files)
        private = httpx.post(base + f"/scripts/{name}/subdomain", headers=headers,
                             json={"enabled": False, "previews_enabled": False}, timeout=20)
        if not private.is_success or not private.json()["success"]:
            raise RuntimeError(f"Could not disable public {name} URLs")
    upload("/scripts/" + NAME, files={
        "metadata": (None, json.dumps(metadata), "application/json"),
        "worker.js": ("worker.js", bundle, "application/javascript+module"),
    })
    if args.bootstrap:
        upload("/domains", json={"hostname": "api.ai-poker-wizard.app",
                                 "zone_id": cfg["CLOUDFLARE_ZONE_ID"],
                                 "service": NAME, "environment": "production"})
    attach_consumer(queue, headers)
    upload("/scripts/" + NAME + "/schedules", json=[{"cron": cron} for cron in jobs])
    upload("/scripts/apw-site", files=site.files)
    if args.bootstrap:
        upload("/domains", json={"hostname": "ai-poker-wizard.app",
                                 "zone_id": cfg["CLOUDFLARE_ZONE_ID"],
                                 "service": "apw-site", "environment": "production"})
    upload("/scripts/" + deploy_mcp.NAME, files=mcp_files)
    with deploy_mcp.route(cfg["CLOUDFLARE_ZONE_ID"], headers):
        verify(base, headers, jobs)
    enable_webhook(secret)
    from src.main import register_commands
    register_commands(telegram, os.environ["ADMIN_CHAT_ID"])


if __name__ == "__main__":
    main()
