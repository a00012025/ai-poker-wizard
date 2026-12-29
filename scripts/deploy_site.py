"""Build and stage only the public study assets. Publishing stays in deploy_worker."""
import base64
from dataclasses import dataclass, field
import gzip
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
import zlib

import httpx

_BOARDS = "study-boards.bin"
_FILES = ("site.js", "study-pages.js", "study-program.js", "study-data.txt", _BOARDS)
_TOPIC_HUBS = frozenset(f"/study/topic/{k}.html" for k in ("preflop", "flop", "turn", "icm", "final", "pko", "edges"))
_INDEX = {
    "/study.html", "/study.md", "/study/search.json", "/study/topics.json",
    "/study/index/approach.html", "/study/index/approach.md",
    "/sitemap.xml", "/robots.txt",
    *_TOPIC_HUBS,
}
_MIME = {
    "html": "text/html", "md": "text/markdown", "json": "application/json",
    "css": "text/css", "xml": "application/xml", "txt": "text/plain",
    "js": "text/javascript",
}
_STATIC_ASSET_RE = re.compile(r"^/study/assets/[a-zA-Z0-9][a-zA-Z0-9._-]*/[0-9a-f]{24}\.txt$")
_STATIC_CODE_RE = re.compile(r"^/study/code/[a-zA-Z0-9][a-zA-Z0-9._-]*\.js$")
_MAX_ASSET = 25 * 1024 * 1024  # Workers Static Assets, bytes per file


@dataclass(frozen=True)
class PreparedSite:
    asset_count: int
    upload_count: int
    bucket_count: int
    # Includes a short-lived completion JWT. Only the Worker PUT needs it.
    files: dict = field(repr=False)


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


def _unique(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError("Duplicate apw-site entry")
    return obj


def _bundle(edge):
    output = subprocess.check_output(["node", "bundle-site.mjs", "--modules"], cwd=edge)
    modules = json.loads(output.decode("utf-8"), object_pairs_hook=_unique)
    if not isinstance(modules, dict) or set(modules) != {*_FILES, "assets"}:
        raise ValueError("Unexpected apw-site module list")
    files = {}
    for name in _FILES:
        body = modules[name]
        if not isinstance(body, str) or not body.strip():
            raise ValueError(f"Invalid apw-site module: {name}")
        if name == _BOARDS:
            files[name] = (name, _board_bytes(body), "application/octet-stream")
            continue
        kind = "text/plain" if name.endswith(".txt") else "application/javascript+module"
        files[name] = (name, body.encode("utf-8"), kind)
    return files, modules["assets"]


def _blind_assets(assets):
    """Accept one alternate tree per depth listed by the blind lesson."""
    page = assets.get("/study/lesson/core-bvb-preflop.html")
    if page is None:
        return set()
    payload = re.search(r'<script type="application/json" id="reader-data">([^<]+)</script>', page)
    if not payload:
        raise ValueError("Missing blind lesson data")
    reader = json.loads(payload[1], object_pairs_hook=_unique)
    blind = reader.get("blind") if isinstance(reader, dict) else None
    roots = blind.get("roots") if isinstance(blind, dict) else None
    if not isinstance(roots, dict) or str(blind.get("depth")) not in roots:
        raise ValueError("Invalid blind tree index")
    trees = set()
    for depth, name in roots.items():
        if not re.fullmatch(r"[1-9][0-9]{0,2}", depth) or not isinstance(name, str):
            raise ValueError("Invalid blind depth")
        if depth == str(blind["depth"]):
            continue
        path = f"/study/blinds/{depth}.json"
        tree = json.loads(assets.get(path, "null"), object_pairs_hook=_unique)
        root = tree.get(name) if isinstance(tree, dict) else None
        if not isinstance(root, dict) or root.get("actor") != "SB":
            raise ValueError("Mismatched blind strategy file")
        trees.add(path)
    return trees


def _linked_lessons(text, *, owner=None):
    links = re.findall(r"\]\(https://ai-poker-wizard\.app/study/lesson/([^)]*)\)", text)
    # Markdown ends with a link back to its interactive HTML counterpart.
    links = [page for page in links if "/study/lesson/" + page != owner]
    if any(not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9+-]*\.md", page) for page in links):
        raise ValueError("Invalid apw-site lesson index")
    return {"/study/lesson/" + page[:-3] for page in links}


def _check_assets(assets):
    if not isinstance(assets, dict) or not _INDEX.issubset(assets):
        raise ValueError("Missing apw-site study index")
    if any(not isinstance(body, str) or not body.strip() for body in assets.values()):
        raise ValueError("Invalid apw-site asset body")
    # A guide owns its examples. Even when both copies of a linked
    # article are missing we must reject the build before upload.
    guides = _linked_lessons(assets["/study.md"])
    if not guides:
        raise ValueError("Invalid apw-site lesson index")
    lessons = set(guides)
    for guide in guides:
        lessons.update(_linked_lessons(assets.get(guide + ".md", ""), owner=guide))
    pages = {page + ext for page in lessons for ext in (".html", ".md")}
    directories = re.findall(r"\]\(https://ai-poker-wizard\.app/study/index/([^)]*)\)", assets["/study.md"])
    if any(not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9-]*\.md", page) for page in directories):
        raise ValueError("Invalid apw-site tool directory")
    pages.update("/study/index/" + page[:-3] + ext for page in directories for ext in (".html", ".md"))
    extras = assets.keys() - _INDEX - pages - _blind_assets(assets)
    styles = {
        path for path in extras
        if not (_STATIC_ASSET_RE.fullmatch(path) or _STATIC_CODE_RE.fullmatch(path))
    }
    if len(styles) != 1 or not pages.issubset(assets):
        raise ValueError("Unexpected apw-site study asset list")
    style = styles.pop()
    version = sha256(assets[style].encode("utf-8")).hexdigest()[:24]
    if style != f"/study/styles/book-{version}.css":
        raise ValueError("Invalid apw-site stylesheet")
    for name in ("/study/search.json", "/study/topics.json"):
        if not isinstance(json.loads(assets[name], object_pairs_hook=_unique), dict):
            raise ValueError("Invalid apw-site directory")


def _manifest(assets):
    _check_assets(assets)
    manifest, payloads = {}, {}
    for path, body in assets.items():
        data = body.encode("utf-8")
        if len(data) > _MAX_ASSET:
            raise ValueError("Oversize apw-site asset")
        encoded = base64.b64encode(data)
        extension = path.rsplit(".", 1)[1]
        # Cloudflare direct upload's SHA-256 example. Include the extension:
        # identical bytes served with different MIME types are different files.
        digest = sha256(encoded + extension.encode("ascii")).hexdigest()[:32]
        part = (digest, encoded, _MIME[extension] + "; charset=utf-8")
        if payloads.setdefault(digest, part) != part:
            raise ValueError("Conflicting apw-site asset hashes")
        manifest[path] = {"hash": digest, "size": len(data)}
    return manifest, payloads


def _post(client, url, status, **options):
    # No response text or exception details: these may echo bearer tokens.
    try:
        response = client.post(url, **options)
        data = response.json()
    except (httpx.HTTPError, ValueError):
        raise RuntimeError("Cloudflare asset request failed") from None
    if (response.status_code != status or not isinstance(data, dict) or data.get("success") is not True
            or data.get("errors") or not isinstance(data.get("result"), dict)):
        raise RuntimeError(f"Cloudflare asset request failed (HTTP {response.status_code})")
    return data["result"]


def _token(result):
    token = result.get("jwt")
    if not isinstance(token, str) or not re.fullmatch(r"[A-Za-z0-9._~+/-]+=*", token):
        raise RuntimeError("Missing or invalid Cloudflare asset token")
    return token


def _buckets(session, payloads):
    buckets = session.get("buckets")
    if not isinstance(buckets, list):
        raise RuntimeError("Missing Cloudflare asset buckets")
    seen = set()
    for bucket in buckets:
        if not isinstance(bucket, list) or not bucket:
            raise RuntimeError("Invalid Cloudflare asset bucket")
        for digest in bucket:
            if not isinstance(digest, str) or digest not in payloads or digest in seen:
                raise RuntimeError("Unexpected Cloudflare asset request")
            seen.add(digest)
    return buckets


def prepare(edge: Path, base: str, headers: dict) -> PreparedSite:
    """Compile and POST the complete asset set. Never create or deploy a version."""
    files, assets = _bundle(edge)
    manifest, payloads = _manifest(assets)
    with httpx.Client(timeout=120) as client:
        session = _post(client, base + "/scripts/apw-site/assets-upload-session", 200,
                        headers=headers, json={"manifest": manifest})
        token = _token(session)
        buckets = _buckets(session, payloads)
        # Empty buckets means every file was already present. The session
        # token is then the completion token, and no upload requests are made.
        for i, bucket in enumerate(buckets, 1):
            final = i == len(buckets)
            result = _post(client, base + "/assets/upload?base64=true", 201 if final else 202,
                           headers={"Authorization": "Bearer " + token},
                           files={key: payloads[key] for key in bucket})
            if final:
                token = _token(result)
            elif "jwt" in result:
                raise RuntimeError("Premature Cloudflare asset completion")

    metadata = {
        "main_module": "site.js", "compatibility_date": "2026-10-01",
        "bindings": [{"type": "assets", "name": "STUDY_PUBLIC"}],
        "assets": {"jwt": token, "config": {"run_worker_first": False, "html_handling": "drop-trailing-slash"}},
    }
    files["metadata"] = (None, json.dumps(metadata), "application/json")
    return PreparedSite(len(manifest), sum(map(len, buckets)), len(buckets), files)
