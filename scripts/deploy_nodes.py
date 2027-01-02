"""Build private Python Worker modules for the pinned Cloudflare runtime."""
import hashlib
import io
import json
from pathlib import Path
import tomllib
import zipfile

import httpx


def vendor():
    """Load the pywrangler lock for the wasm32 interpreter, including the runtime SDK."""
    lock = Path(__file__).resolve().parents[1] / "cloudflare/pylock.toml"
    files = {}
    with httpx.Client(timeout=30) as client:
        for package in tomllib.loads(lock.read_text())["packages"]:
            wheel, = package["wheels"]
            url = wheel["url"]
            if not url.startswith("https://files.pythonhosted.org/packages/"):
                raise ValueError("Untrusted wheel URI")
            payload = client.get(url).raise_for_status().content
            if hashlib.sha256(payload).hexdigest() != wheel["hashes"]["sha256"]:
                raise ValueError("Invalid wheel digest")
            with zipfile.ZipFile(io.BytesIO(payload)) as archive:
                for path in archive.namelist():
                    if path.endswith("/"):
                        continue
                    if path.startswith("/") or ".." in path.split("/"):
                        raise ValueError("Invalid wheel path")
                    name = "python_modules/" + path
                    files[name] = (name, archive.read(path), "application/octet-stream")
    return files


def python_bundle(edge, root, handler, key, extra):
    metadata = {
        "main_module": "entry.py", "compatibility_date": "2026-10-01",
        "compatibility_flags": (["python_workers"] if handler == "worker_hands" else
                                ["python_workers", "disable_python_external_sdk"]),
        "bindings": [{"type": "secret_text", "name": "APW_HAND_KEY", "text": key}, *extra],
    }
    # Only the default fetch handler can place the downstream SQL RPCs near Supabase.
    if handler == "worker_hands":
        metadata["placement"] = {"region": "aws:ap-northeast-2"}
    files = {
        "metadata": (None, json.dumps(metadata), "application/json"),
        "entry.py": ("entry.py", (edge / "entry.py").read_bytes(), "text/x-python"),
        "_handler.py": ("_handler.py", f"from src.{handler} import dispatch\n", "text/x-python"),
    }
    for source in sorted((root / "src").rglob("*.py")):
        name = source.relative_to(root).as_posix()
        files[name] = (name, source.read_bytes(), "text/x-python")
    return files


def database(edge, binding, key, rows):
    import subprocess
    from src.member_scope import MEMBER_SQL
    source = ("const MODES=" + json.dumps(rows) + ";\nconst MEMBER_SQL="
              + json.dumps(MEMBER_SQL) + ";\n" + (edge / "database.js").read_text())
    code=subprocess.check_output([
        "node_modules/.bin/esbuild","--bundle","--platform=node","--format=esm",
        "--conditions=workerd,worker","--external:cloudflare:workers","--external:pg-native","--minify",
        "--banner:js=import {createRequire} from 'node:module';const require=createRequire('/worker.js');",
    ],cwd=edge,input=source.encode())
    metadata = {
        "main_module":"worker.js", "compatibility_date":"2026-10-01",
        "compatibility_flags":["nodejs_compat"],
        "bindings":[{"type":"hyperdrive","name":"DB","id":binding},
                    {"type":"secret_text","name":"APW_DB_KEY","text":key}],
    }
    return {"metadata":(None,json.dumps(metadata),"application/json"),
            "worker.js":("worker.js",code,"application/javascript+module")}


def services(edge, root, key, db_key, db_id, owner, catalog, username):
    import os
    from src.post_session.guide import guide_schema
    from src.post_session.online import ONLINE_TOOLS
    from src.solver.mode_catalog import split_catalog
    from src.strategy.video_library import build_snapshot
    index, rows = split_catalog(root / ".game_modes_cache.json")
    db = database(edge, db_id, db_key, rows)
    ranges = python_bundle(edge, root, "worker_ranges", key, [])
    hands = python_bundle(edge, root, "worker_hands", key, [
        {"type":"service","name":"SQL","service":"apw-db"},
        {"type":"service","name":"RANGES","service":"apw-ranges"},
        {"type":"secret_text","name":"APW_DB_KEY","text":db_key},
        {"type":"secret_text","name":"APW_ALLOWED_TELEGRAM_ID","text":owner},
        {"type":"plain_text","name":"BOT_USERNAME","text":username},
        *({"type":"secret_text","name":field,"text":os.environ[field]}
          for field in ("BOT_TOKEN","ADMIN_CHAT_ID","OWNER_CHAT_ID","OPENAI_API_KEY")),
    ]) | vendor()
    for name in ("src/training/daily_topics.json","src/telegram_bot/onboarding.json"):
        hands[name]=ranges[name]=(name,(root/name).read_bytes(),"application/octet-stream")
    name = "src/strategy/video_sources.json"
    hands[name] = (name, (root / name).read_bytes(), "application/octet-stream")
    name = "src/strategy/video_search.json"
    snapshot = build_snapshot(root / "src/strategy/video_lessons.jsonl")
    hands[name] = (name, snapshot, "application/octet-stream")
    name="src/solver/_catalog.py"
    hands[name]=(name,f"INDEX={index!r}\nfrom src.solver.worker_catalog import ROWS\n","text/x-python")
    ranges[name]=(name,f"INDEX={index!r}\nROWS={rows!r}\n","text/x-python")
    hands["_handler.py"]=("_handler.py", "from src.worker_hands import dispatch\nimport src.worker_nodes, src.worker_telegram, src.ledger.worker_ingest, src.ledger.worker_weekly\n", "text/x-python")
    # Telegram uses its own private record tools and the non-public guide.
    coach_tools = [
        {**tool, "inputSchema": guide_schema()} if tool["name"] == "get_coaching_guide" else tool
        for tool in catalog["tools"] if tool["name"] not in ONLINE_TOOLS
    ]
    hands["_tools.py"]=("_tools.py",f"TOOLS={coach_tools!r}\n","text/x-python")
    return [("apw-db",db),("apw-ranges",ranges),("apw-hands",hands)]
