"""Build the public site's Worker modules with no bindings or private files."""
import json
from pathlib import Path
import subprocess

_FILES = ("site.js", "study-index.js", "study-pages.js", "study-program.js", "study-data.txt")


def bundle(edge: Path) -> dict:
    output = subprocess.check_output(["node", "bundle-site.mjs", "--modules"], cwd=edge)
    modules = json.loads(output.decode("utf-8"))
    if not isinstance(modules, dict) or set(modules) != set(_FILES):
        raise ValueError("Unexpected apw-site module list")
    metadata = {"main_module": "site.js", "compatibility_date": "2026-10-01"}
    files = {"metadata": (None, json.dumps(metadata), "application/json")}
    for name in _FILES:
        body = modules[name]
        if not isinstance(body, str) or not body.strip():
            raise ValueError(f"Invalid apw-site module: {name}")
        kind = "text/plain" if name.endswith(".txt") else "application/javascript+module"
        files[name] = (name, body.encode("utf-8"), kind)
    return files
