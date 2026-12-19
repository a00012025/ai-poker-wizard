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
        "compatibility_flags": (["python_workers"] if handler == "worker_nodes" else
                                ["python_workers", "disable_python_external_sdk"]),
        "bindings": [{"type": "secret_text", "name": "APW_HAND_KEY", "text": key}, *extra],
    }
    files = {
        "metadata": (None, json.dumps(metadata), "application/json"),
        "entry.py": ("entry.py", (edge / "entry.py").read_bytes(), "text/x-python"),
        "_handler.py": ("_handler.py", f"from src.{handler} import dispatch\n", "text/x-python"),
    }
    for source in sorted((root / "src").rglob("*.py")):
        name = source.relative_to(root).as_posix()
        files[name] = (name, source.read_bytes(), "text/x-python")
    return files


def bundle(edge, key):
    return python_bundle(edge, edge.parent, "worker_nodes", key, []) | vendor()
