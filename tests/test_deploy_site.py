"""Only the compiler's public study assets and five modules may leave the machine."""
import base64
from email.parser import BytesParser
import gzip
import json

import httpx
import pytest

from scripts import deploy_site

BASE = "https://api.cloudflare.com/client/v4/accounts/test/workers"
HEADERS = {"Authorization": "Bearer fake-account"}
HTML = "9b2e81470b246ea043c25f43a77efdf9"
MARKDOWN = "800887163ccf3f412898c67986168a2d"
SEARCH = "9c0acfcdf793b7c557acfea612ec318d"
CSS = "54f4664a2aae6c3a4da42247112c9aae"
STYLESHEET = "/study/styles/book-2a1a05b569b3342d9ec2ca39.css"
LESSON = "/study/lesson/Family-A+1"


@pytest.fixture
def parts(monkeypatch):
    modules = {name: "module" for name in ("site.js", "study-pages.js", "study-program.js", "study-data.txt")}
    modules["study-boards.bin"] = base64.b64encode(gzip.compress(b"board")).decode("ascii")
    modules["assets"] = {
        STYLESHEET: "#講義{color:red}",
        "/study.html": "牌♠️",
        "/study.md": f"[課程](https://ai-poker-wizard.app{LESSON}.md)",
        "/study/topics.json": '{"topics":{}}',
        "/study/index/approach.html": "<h1>賽程中的 ICM</h1>",
        "/study/index/approach.md": "# 賽程中的 ICM",
        "/study/search.json": '{"lessons":[]}',
        "/sitemap.xml": '<?xml version="1.0" encoding="UTF-8"?><urlset/>',
        "/robots.txt": "User-agent: *\nAllow: /\n",
        **{f"/study/topic/{k}.html": f"<h1>{k}</h1>" for k in ("preflop", "flop", "turn", "icm", "final", "pko", "edges")},
        "/study/assets/meta/0123456789abcdef01234567.txt": "slice",
        "/study/code/shared-0123abcd.js": "export default 1;",
        LESSON + ".html": "牌♠️",
        LESSON + ".md": "牌♠️",
    }
    monkeypatch.setattr(deploy_site.subprocess, "check_output",
                        lambda *a, **kw: json.dumps(modules, ensure_ascii=False).encode("utf-8"))
    monkeypatch.setattr(httpx.Client, "send", lambda *a, **kw: pytest.fail("Unexpected network request"))
    return modules


@pytest.mark.parametrize("change", [
    "extra", "missing", "empty", "number", "binary", "old_index", "duplicate",
    "missing_boards", "empty_boards", "invalid_base64", "not_gzip", "truncated_member",
])
def test_unexpected_site_output_is_not_uploaded(tmp_path, monkeypatch, parts, change):
    if change == "extra":
        parts["scratch.txt"] = "must stay local"
    if change == "old_index":
        parts["study-index.js"] = "no longer public"
    if change == "missing":
        del parts["study-program.js"]
    if change == "empty":
        parts["study-data.txt"] = ""
    if change == "number":
        parts["site.js"] = 42
    if change == "missing_boards":
        del parts["study-boards.bin"]
    if change == "empty_boards":
        parts["study-boards.bin"] = ""
    if change == "invalid_base64":
        parts["study-boards.bin"] += "!"
    if change == "not_gzip":
        parts["study-boards.bin"] = "dGV4dA=="
    if change == "truncated_member":
        packed = gzip.compress(b"first") + gzip.compress(b"last")[:-3]
        parts["study-boards.bin"] = base64.b64encode(packed).decode("ascii")
    if change in ("binary", "duplicate"):
        data = b"\xff" if change == "binary" else json.dumps(parts).replace(
            '"/study.html":', '"/study.html": "duplicate", "/study.html":').encode()
        monkeypatch.setattr(deploy_site.subprocess, "check_output", lambda *a, **kw: data)
    with pytest.raises(ValueError):
        deploy_site.prepare(tmp_path, BASE, HEADERS)


@pytest.mark.parametrize("change", [
    "no_approach_html", "no_approach_md", "no_sitemap", "no_robots", "no_topic_hub", "missing", "not_map", "no_root", "no_topics", "no_search", "no_pages", "unpaired_md",
    "unpaired_html", "unlisted_pair", "missing_pair", "blank", "wrong_type", "malformed_json",
    "nested", "wrong_extension", "query", "private", "encoded_slash", "parent", "multibyte_oversize",
    "no_css", "stale_css", "second_css", "uppercase_css",
])
def test_complete_public_asset_whitelist_is_checked_before_the_session(tmp_path, parts, change):
    assets = parts["assets"]
    if change == "missing":
        del parts["assets"]
    elif change == "not_map":
        parts["assets"] = list(assets)
    elif change in ("no_approach_html", "no_approach_md"):
        del assets["/study/index/approach." + change.rsplit("_", 1)[1]]
    elif change in ("no_sitemap", "no_robots"):
        del assets["/sitemap.xml" if change == "no_sitemap" else "/robots.txt"]
    elif change == "no_topic_hub":
        del assets["/study/topic/icm.html"]
    elif change in ("no_root", "no_topics", "no_search"):
        del assets[{"no_root": "/study.html", "no_topics": "/study/topics.json",
                    "no_search": "/study/search.json"}[change]]
    elif change in ("no_pages", "missing_pair", "unpaired_md", "unpaired_html"):
        if change == "no_pages":
            assets["/study.md"] = "# empty"
        if change != "unpaired_html":
            del assets[LESSON + ".html"]
        if change != "unpaired_md":
            del assets[LESSON + ".md"]
    elif change == "blank":
        assets[LESSON + ".md"] = "  "
    elif change == "wrong_type":
        assets["/study.html"] = {}
    elif change == "malformed_json":
        assets["/study/topics.json"] = "{"
    elif change == "wrong_extension":
        assets[LESSON + ".txt"] = "extra"
    elif change == "no_css":
        del assets[STYLESHEET]
    elif change == "stale_css":
        assets[STYLESHEET] += "a{}"
    elif change == "second_css":
        assets["/study/styles/book-5f546eb4606b5c2b7d2a449a.css"] = "a{}"
    elif change == "uppercase_css":
        assets[STYLESHEET.replace("2a1a", "2A1A")] = assets.pop(STYLESHEET)
    elif change == "multibyte_oversize":
        assets[LESSON + ".md"] = "章" * ((25 * 1024 * 1024) // 3 + 1)
    else:
        path = {"unlisted_pair": "/study/lesson/unlisted", "nested": LESSON + "/x",
                "private": "/.env", "query": LESSON + "?x", "encoded_slash": LESSON + "%2Fz",
                "parent": "/study/lesson/../private"}[change]
        for ext in (".html", ".md"):
            assets[path + ext] = "hidden"
        if change != "unlisted_pair":
            assets["/study.md"] += f"\n[x](https://ai-poker-wizard.app{path}.md)"
    with pytest.raises(ValueError):
        deploy_site.prepare(tmp_path, BASE, HEADERS)


def response(status, result):
    return httpx.Response(status, json={"success": True, "result": result, "errors": None})


def test_manifest_deduplicates_same_mime_and_uploads_only_requested_hashes(tmp_path, monkeypatch, parts, capsys):
    requests = []

    def send(client, request, **kwargs):
        assert request.method == "POST"
        requests.append(request)
        if len(requests) == 1:
            assert str(request.url) == BASE + "/scripts/apw-site/assets-upload-session"
            assert request.headers["Authorization"] == HEADERS["Authorization"]
            manifest = json.loads(request.content)["manifest"]
            assert set(manifest) == set(parts["assets"])
            assert manifest["/study.html"] == manifest[LESSON + ".html"] == {"hash": HTML, "size": 9}
            assert manifest[LESSON + ".md"] == {"hash": MARKDOWN, "size": 9}
            assert manifest["/study/search.json"] == {"hash": SEARCH, "size": 14}
            assert manifest[STYLESHEET] == {"hash": CSS, "size": 18}
            return response(200, {"jwt": "only-upload", "buckets": [[SEARCH, HTML], [MARKDOWN, CSS]]})
        assert str(request.url) == BASE + "/assets/upload?base64=true"
        assert request.headers["Authorization"] == "Bearer only-upload"
        header = f"Content-Type: {request.headers['content-type']}\r\n\r\n".encode()
        contents = BytesParser().parsebytes(header + request.read()).get_payload()
        actual = {}
        for part in contents:
            name = part.get_param("name", header="content-disposition")
            assert part.get_filename() == name
            actual[name] = part.get_content_type(), base64.b64decode(part.get_payload(), validate=True).decode()
        assert len(contents) == len(actual)
        if len(requests) == 2:
            assert actual == {SEARCH: ("application/json", '{"lessons":[]}'), HTML: ("text/html", "牌♠️")}
            return response(202, {})
        assert actual == {MARKDOWN: ("text/markdown", "牌♠️"), CSS: ("text/css", "#講義{color:red}")}
        return response(201, {"jwt": "only-completion"})

    monkeypatch.setattr(httpx.Client, "send", send)
    result = deploy_site.prepare(tmp_path, BASE, HEADERS)
    assert len(requests) == 3
    assert (result.asset_count, result.upload_count, result.bucket_count) == (20, 4, 2)
    assert json.loads(result.files["metadata"][1])["assets"]["jwt"] == "only-completion"
    assert not any("only-completion" in str(v) for k, v in result.files.items() if k != "metadata")
    assert "only-upload" not in str(result.files)
    assert "only-" not in repr(result) + "".join(capsys.readouterr())
    assert HEADERS == {"Authorization": "Bearer fake-account"}


@pytest.mark.parametrize("buckets", [None, [None], [[]], [HTML], [[1]], [[HTML, HTML]], [[HTML], [HTML]],
                                     [[HTML], ["0" * 32]]])
def test_invalid_bucket_plan_stops_before_upload_even_with_a_valid_first_bucket(tmp_path, monkeypatch, parts, buckets):
    def send(client, request, **kwargs):
        assert request.url.path.endswith("/assets-upload-session")
        return response(200, {"jwt": "upload", "buckets": buckets})

    monkeypatch.setattr(httpx.Client, "send", send)
    with pytest.raises(RuntimeError):
        deploy_site.prepare(tmp_path, BASE, HEADERS)


@pytest.mark.parametrize("failure", [
    "missing_session", "malformed_session", "bad_token", "status", "json", "provider", "network",
    "intermediate_token", "early_completion", "missing_completion", "blank_completion", "incomplete",
])
def test_incomplete_or_failed_upload_cannot_return_worker_files_or_leak_tokens(
    tmp_path, monkeypatch, parts, failure, capsys, caplog,
):
    secret = "private-message"
    uploads = 0

    def send(client, request, **kwargs):
        nonlocal uploads
        if request.url.path.endswith("/assets-upload-session"):
            if failure == "missing_session":
                return response(200, {"buckets": []})
            if failure == "malformed_session":
                return response(200, [])
            if failure == "bad_token":
                return response(200, {"jwt": "bad\nheader", "buckets": [[HTML]]})
            return response(200, {"jwt": secret, "buckets": [[HTML], [SEARCH]]})
        uploads += 1
        if failure == "network":
            raise httpx.ConnectError(secret)
        if failure == "json":
            return httpx.Response(502, text=secret)
        if failure == "provider":
            return httpx.Response(202, json={"success": False, "errors": [{"message": secret}], "result": {}})
        if failure == "status":
            return response(403, {})
        if failure == "intermediate_token":
            return response(202, {"jwt": secret})
        if failure == "early_completion":
            return response(201, {"jwt": secret})
        if uploads == 1 or failure == "incomplete":
            return response(202, {})
        return response(201, {"jwt": " "} if failure == "blank_completion" else {})

    monkeypatch.setattr(httpx.Client, "send", send)
    with pytest.raises(RuntimeError) as exc:
        deploy_site.prepare(tmp_path, BASE, HEADERS)
    expected = (0 if failure in {"missing_session", "malformed_session", "bad_token"} else
                2 if failure in {"missing_completion", "blank_completion", "incomplete"} else 1)
    assert uploads == expected
    assert secret not in str(exc.value) + caplog.text + "".join(capsys.readouterr())


@pytest.mark.parametrize("change", ["ok", "absent", "unlisted", "stale", "bad_depth", "wrong_seat", "duplicate"])
def test_blind_depth_files_match_the_opening_seat_and_reader_tree(parts, change):
    assets = parts["assets"]
    path = "/study/lesson/core-bvb-preflop"
    assets["/study.md"] += f"\n[盲戰](https://ai-poker-wizard.app{path}.md)"
    assets[path + ".md"] = "盲戰"
    roots = {"30": "c30-SB", "20": "c20-SB"}
    if change == "bad_depth":
        roots["../private"] = "c20-SB"
    page = {"blind": {"depth": 30, "roots": roots}}
    assets[path + ".html"] = f'<script type="application/json" id="reader-data">{json.dumps(page)}</script>'
    tree = "/study/blinds/20.json"
    if change != "absent":
        root = "c25-SB" if change == "stale" else "c20-SB"
        assets[tree] = json.dumps({root: {"actor": "BB" if change == "wrong_seat" else "SB"}})
    if change == "unlisted":
        assets["/study/blinds/25.json"] = '{"c25-SB":{"actor":"SB"}}'
    if change == "duplicate":
        assets[tree] = '{"c20-SB":{"actor":"BB"},"c20-SB":{"actor":"SB"}}'
    if change == "ok":
        manifest, _ = deploy_site._manifest(assets)
        assert set(manifest) == set(assets)
    else:
        with pytest.raises(ValueError):
            deploy_site._manifest(assets)


def test_only_complete_listed_tool_directories_are_published(parts):
    assets = parts["assets"]
    path = "/study/index/ChipEV-25"
    assets[path + ".html"] = "<h1>25bb</h1>"
    assets[path + ".md"] = "# 25bb"
    with pytest.raises(ValueError):
        deploy_site._check_assets(assets)
    assets["/study.md"] += f"\n[25bb](https://ai-poker-wizard.app{path}.md)"
    deploy_site._check_assets(assets)
    del assets[path + ".html"]
    with pytest.raises(ValueError):
        deploy_site._check_assets(assets)


def test_public_cases_are_reachable_only_through_a_listed_guide(parts):
    assets = parts["assets"]
    case = "/study/lesson/case-BB+1"
    assets[case + ".html"] = "比較 5.2bb 和 7.9bb"
    assets[case + ".md"] = f"[回到主課](https://ai-poker-wizard.app{LESSON}.md)"
    with pytest.raises(ValueError):
        deploy_site._check_assets(assets)
    assets[LESSON + ".md"] += f"\n[牌例](https://ai-poker-wizard.app{case}.md)"
    deploy_site._check_assets(assets)
    for ext in (".md", ".html"):
        missing = assets.pop(case + ext)
        with pytest.raises(ValueError):
            deploy_site._check_assets(assets)
        assets[case + ext] = missing
    assets[LESSON + ".md"] += "\n[不可發佈](https://ai-poker-wizard.app/study/lesson/../private.md)"
    with pytest.raises(ValueError):
        deploy_site._check_assets(assets)


def test_guide_can_link_to_its_own_interactive_version_but_not_admit_unlisted_pages(parts):
    assets = parts["assets"]
    assets[LESSON + ".md"] += f"\n[互動文章](https://ai-poker-wizard.app{LESSON})"
    deploy_site._check_assets(assets)
    assets[LESSON + ".md"] += "\n[其他](https://ai-poker-wizard.app/study/lesson/other)"
    with pytest.raises(ValueError, match="lesson index"):
        deploy_site._check_assets(assets)
