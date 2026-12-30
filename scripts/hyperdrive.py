"""Provision one uncached Supabase origin and verify transaction isolation."""
from urllib.parse import unquote, urlsplit

import httpx


def config(dsn, project):
    db = urlsplit(dsn)
    host = f"db.{project}.supabase.co"
    user = unquote(db.username or "")
    direct = db.hostname == host and user == "postgres"
    pooled = (db.hostname or "").endswith(".pooler.supabase.com") and user == f"postgres.{project}"
    if not (db.scheme in ("postgresql", "postgres") and project.isalnum()
            and (direct or pooled) and db.password and db.path == "/postgres"):
        raise ValueError("Unexpected Supabase database")
    return {
        "name": "apw-transactions",
        "origin": dict(host=host, port=5432, database="postgres", scheme="postgres",
                       user="postgres", password=unquote(db.password)),
        "caching": {"disabled": True},
        "mtls": {"sslmode": "require"},
    }


def existing(items, expected):
    matches = [item for item in items if item["name"] == expected["name"]]
    if not matches:
        return None
    if len(matches) != 1:
        raise RuntimeError("Ambiguous Hyperdrive configuration")
    item, = matches
    if (item.get("caching", {}).get("disabled") is not True or
            any(item["origin"].get(k) != v for k, v in expected["origin"].items() if k != 'password')):
        raise RuntimeError("Hyperdrive destination or caching mismatch")
    return item["id"]


def provision(base, headers, dsn, project):
    expected = config(dsn, project)
    url = base + "/hyperdrive/configs"
    with httpx.Client(headers=headers, timeout=45) as client:
        result = client.get(url).raise_for_status().json()
        current = existing(result["result"], expected)
        if current:
            return current
        response = client.post(url, json=expected)
        if not response.is_success or not response.json().get("success"):
            codes = [e.get("code") for e in response.json().get("errors", [])]
            raise RuntimeError(f"Hyperdrive creation failed ({response.status_code}, {codes})")
        return existing([response.json()["result"]], expected)


def verify(base, headers, binding, edge):
    """Use a short-lived, authenticated Worker to check the actual database pool."""
    import json
    import secrets
    import subprocess

    key = secrets.token_hex(32)
    script = "apw-check-" + secrets.token_hex(8)
    path = base + "/workers/scripts/" + script
    code = subprocess.check_output([
        "node_modules/.bin/esbuild", "check_database.js", "--bundle", "--platform=node",
        "--format=esm", "--conditions=workerd,worker", "--external:pg-native", "--minify",
        "--banner:js=import {createRequire} from 'node:module';const require=createRequire('/worker.js');",
    ], cwd=edge)
    metadata = {
        "main_module": "worker.js", "compatibility_date": "2026-10-01",
        "compatibility_flags": ["nodejs_compat"],
        "bindings": [
            {"type": "hyperdrive", "name": "DB", "id": binding},
            {"type": "secret_text", "name": "PROBE_KEY", "text": key},
        ],
    }
    with httpx.Client(headers=headers, timeout=45) as client:
        domain = client.get(base + "/workers/subdomain").raise_for_status().json()["result"]["subdomain"]
        upload = client.put(path, files={
            "metadata": (None, json.dumps(metadata), "application/json"),
            "worker.js": ("worker.js", code, "application/javascript+module"),
        })
        if not upload.is_success:
            raise RuntimeError(f"Database probe upload failed: {upload.status_code}")
        try:
            client.post(path + "/subdomain", json={"enabled": True, "previews_enabled": False}).raise_for_status()
            _check_transactions(f"https://{script}.{domain}.workers.dev/", key)
        finally:
            client.delete(path).raise_for_status()


def _check_transactions(url, key):
    import time

    # A new workers.dev route can serve Cloudflare's 404 for over a minute.
    # The probe itself never returns 404. Keep real failures on a short budget.
    deadline = time.monotonic() + 120
    delay = 1
    failures = 0
    with httpx.Client(headers={"Authorization": "Bearer " + key}, timeout=30) as probe:
        while True:
            try:
                response = probe.post(url)
            except httpx.TransportError:
                failures += 1
            else:
                if response.status_code == 200 and response.text == "OK":
                    print("Hyperdrive transaction isolation and rollback verified")
                    return
                print("Hyperdrive check status", response.status_code)
                if response.status_code != 404:
                    failures += 1
            remaining = deadline - time.monotonic()
            if failures >= 3 or remaining <= 0:
                raise RuntimeError("Database transaction check failed")
            time.sleep(min(delay, remaining))
            delay = min(delay * 2, 8)
