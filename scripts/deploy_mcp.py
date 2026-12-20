"""Publish MCP in front of the existing proxied hostname, keeping tunnel DNS intact."""
from contextlib import contextmanager
import json
import subprocess
from urllib.parse import urlsplit

import httpx
from dotenv import dotenv_values

from src.post_session.access import is_telegram_id

NAME = "apw-mcp"
HOST = "mcp.ai-poker-wizard.app"
FIELDS = (
    "APW_MCP_RESOURCE", "APW_OAUTH_ISSUER", "APW_OAUTH_JWKS_URL",
    "APW_TELEGRAM_ID_CLAIM", "APW_OAUTH_CLIENT_IDS", "APW_ALLOWED_TELEGRAM_ID",
)


def settings(path):
    config = dotenv_values(path)
    # Match the canonical audience in Compose even on hosts with a legacy .env.mcp.
    config["APW_MCP_RESOURCE"] = f"https://{HOST}/mcp"
    if any(not (config.get(field) or "").strip() for field in FIELDS):
        raise ValueError("Missing MCP OAuth configuration")
    for key in ("APW_OAUTH_ISSUER", "APW_OAUTH_JWKS_URL"):
        url = urlsplit(config[key])
        if url.scheme != "https" or not url.hostname or url.username is not None or url.query or url.fragment:
            raise ValueError("Invalid MCP OAuth URL")
    if not is_telegram_id(config["APW_ALLOWED_TELEGRAM_ID"]):
        raise ValueError("Invalid MCP Telegram ID")
    return {field: config[field] for field in FIELDS}


def bundle(edge, config, key, database, catalog):

    source = ("import {fetchMcp} from './mcp.ts';\nconst catalog=" + json.dumps(catalog) +
              ";\nexport default {fetch(req,env,ctx){return fetchMcp(req,env,catalog,ctx)}};")
    code = subprocess.check_output(
        ["node_modules/.bin/esbuild", "--bundle", "--format=esm", "--platform=browser", "--minify"],
        cwd=edge, input=source.encode())
    metadata = {
        "main_module": "mcp.js", "compatibility_date": "2026-10-01",
        "bindings": [
            {"type": "service", "name": "HANDS", "service": "apw-hands"},
            {"type": "service", "name": "NODES", "service": "apw-hands"},
            *database,
            *({"type": "secret_text", "name": field, "text": value}
              for field, value in {**config, "APW_HAND_KEY": key}.items()),
        ],
    }
    return {
        "metadata": (None, json.dumps(metadata), "application/json"),
        "mcp.js": ("mcp.js", code, "application/javascript+module"),
    }


def _result(response):
    if not response.is_success or not response.json().get("success"):
        raise RuntimeError(f"Cloudflare Workers Routes operation failed ({response.status_code})")
    return response.json()["result"]


@contextmanager
def route(zone, headers):
    url = f"https://api.cloudflare.com/client/v4/zones/{zone}/workers/routes"
    pattern = HOST + "/*"
    for existing in _result(httpx.get(url, headers=headers, timeout=20)):
        if existing["pattern"] == pattern:
            if existing.get("script") != NAME:
                raise RuntimeError("Another Worker already owns the MCP route")
            yield
            return
    created = _result(httpx.post(url, headers=headers, timeout=20,
                                 json={"pattern": pattern, "script": NAME}))
    try:
        yield
    except BaseException:
        _result(httpx.delete(url + "/" + created["id"], headers=headers, timeout=20))
        raise
