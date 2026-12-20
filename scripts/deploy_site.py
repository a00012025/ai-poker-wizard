"""Build the public site's Worker modules with no bindings or private files."""
import base64
import gzip
from io import BytesIO
import json
from pathlib import Path
import subprocess
import zlib

_BOARDS = "study-boards.bin"
_FILES = ("site.js", "study-index.js", "study-pages.js", "study-program.js", "study-data.txt", _BOARDS)


def _board_bytes(body: str) -> bytes:
    packed = base64.b64decode(body, validate=True)
    # Verify every member's checksum and trailer before upload. Discard the
    # expanded bytes in chunks rather than keeping a second snapshot.
    try:
        with gzip.GzipFile(fileobj=BytesIO(packed), mode="rb") as stream:
            while stream.read(65536):
                pass
    except (gzip.BadGzipFile, EOFError, zlib.error) as exc:
        raise ValueError("Invalid apw-site gzip board data") from exc
    return packed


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
        if name == _BOARDS:
            files[name] = (name, _board_bytes(body), "application/octet-stream")
            continue
        kind = "text/plain" if name.endswith(".txt") else "application/javascript+module"
        files[name] = (name, body.encode("utf-8"), kind)
    return files
