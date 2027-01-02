"""Exercise the deployment CLI without credentials, a network or Node."""
import base64
from email.parser import BytesParser
import gzip
import json
import sys
import time

import httpx
import pytest

from scripts import deploy_worker as worker

pytestmark = pytest.mark.integration
CRON = "0 21 * * *"
MCP = "https://mcp.ai-poker-wizard.app/mcp"
BOARDS = gzip.compress("♠️".encode(), mtime=0) + gzip.compress(b"\x00\xff", mtime=0)
SITE = {
    "site.js": "export default {}",
    "study-pages.js": "export const title='決策樹'",
    "study-program.js": "export default ['牌面','♠️']",
    "study-data.txt": '{"name":"翻牌🔷"}\n7c6h',
    "study-boards.bin": base64.b64encode(BOARDS).decode("ascii"),
}
ASSETS = {
    "/study/styles/book-5f546eb4606b5c2b7d2a449a.css": "a{}",
    "/study.html": "<h1>課程地圖</h1>",
    "/study.md": "[兩對](https://ai-poker-wizard.app/study/lesson/two-pair.md)",
    "/study/search.json": '{"lessons":[{"id":"two-pair"}]}',
    "/study/topics.json": '{"topics":{}}',
    "/study/index/approach.html": "<h1>賽程中的 ICM</h1>",
    "/study/index/approach.md": "# 賽程中的 ICM",
    "/sitemap.xml": '<?xml version="1.0" encoding="UTF-8"?><urlset/>',
    "/robots.txt": "User-agent: *\nAllow: /\n",
    **{f"/study/topic/{k}.html": f"<h1>{k}</h1>" for k in ("preflop", "flop", "turn", "icm", "final", "pko", "edges")},
    "/study/lesson/two-pair.html": "<h1>兩對</h1>",
    "/study/lesson/two-pair.md": "# 兩對",
}


def worker_metadata(request):
    header = f"Content-Type: {request.headers['content-type']}\r\n\r\n".encode()
    parts = BytesParser().parsebytes(header + request.read()).get_payload()
    metadata = next(p for p in parts if p.get_param("name", header="content-disposition") == "metadata")
    return json.loads(metadata.get_payload())


@pytest.fixture
def rollout(tmp_path, monkeypatch):
    monkeypatch.setattr("scripts.deploy_nodes.vendor", lambda: {})
    monkeypatch.setattr("scripts.hyperdrive.provision",lambda *a: "hd")
    monkeypatch.setenv("SUPABASE_CONN","postgresql://fixture")
    monkeypatch.setenv("GTOW_SYNC_PEPPER", "test-process-value")
    (tmp_path / "supabase/.temp").mkdir(parents=True)
    (tmp_path / "supabase/.temp/project-ref").write_text("ivtfzwsytdkdqolzxhkh")
    (tmp_path / "src/telegram_bot").mkdir(parents=True)
    (tmp_path / "src/telegram_bot/onboarding.json").write_text("{}")
    monkeypatch.setattr(worker, "PRIVATE", tmp_path)
    monkeypatch.setattr(worker, "ROOT", tmp_path)
    (tmp_path / ".env").write_text("SUPABASE_ACCESS_TOKEN=test-only\nGTOW_SYNC_PEPPER=fixture\n")
    monkeypatch.setenv("BOT_TOKEN", "fake")
    monkeypatch.setenv("OPENAI_API_KEY", "private-test-key")
    (tmp_path / "entry.py").write_text("pass")
    (tmp_path / "database.js").write_text("pass")
    (tmp_path / ".game_modes_cache.json").write_text('[{"name":"test","game_modes":[]}]')
    (tmp_path / "src/strategy").mkdir(parents=True)
    (tmp_path / "src/strategy/video_sources.json").write_text("{}")
    (tmp_path / "src/strategy/video_lessons.jsonl").write_text(json.dumps({
        "concept": "study-material", "context": "sample", "tags": ["flop"],
        "takeaway": "sample", "terms": ["my search phrase"],
    }))
    (tmp_path / "src/training").mkdir(parents=True)
    (tmp_path / "src/training/daily_topics.json").write_text("{}")
    (tmp_path / ".env.mcp").write_text(f"""APW_ALLOWED_TELEGRAM_ID=42
APW_MCP_ADDITIONAL_TELEGRAM_IDS=51,53
APW_MCP_RESOURCE={MCP}
APW_OAUTH_ISSUER=https://login.example.org/
APW_OAUTH_JWKS_URL=https://login.example.org/keys
APW_OAUTH_CLIENT_IDS=test
APW_TELEGRAM_ID_CLAIM=https://example.org/telegram
""")
    monkeypatch.setenv("ADMIN_CHAT_ID", "45")
    monkeypatch.setenv("OWNER_CHAT_ID", "45")
    monkeypatch.setattr(worker, "EDGE", tmp_path)
    monkeypatch.setattr(sys, "argv", ["deploy_worker.py"])
    monkeypatch.setattr(time, "sleep", lambda _: None)
    def build(args, **kwargs):
        if args[:2] == ["node", "bundle-site.mjs"]:
            assert args[2:] == ["--modules"]
            return json.dumps({**SITE, "assets": ASSETS}, ensure_ascii=False).encode()
        if args[1] == "worker.js":
            defines = dict(a[9:].split("=", 1) for a in args if a.startswith("--define:"))
            labels = json.loads(defines["DECISION_LABELS"])
            assert labels["category"]["turn"] == "轉牌" and labels["action"]["x"] == "過牌"
        return b"bundle"

    monkeypatch.setattr(worker.subprocess, "check_output", build)
    (tmp_path / "site.js").write_text("site")
    (tmp_path / "jobs.json").write_text(json.dumps({CRON: "daily_ledger_ingest"}))
    (tmp_path / "deploy.env").write_text(
        "CLOUDFLARE_DOMAIN=ai-poker-wizard.app\nCLOUDFLARE_API_TOKEN=fake\n"
        "CLOUDFLARE_ZONE_ID=zone\nCLOUDFLARE_ACCOUNT_ID=account\n")
    (tmp_path / "origin.env").write_text("APW_ORIGIN_KEY=" + "x" * 32)
    calls = []
    keys = {}
    responses = {
        "/client/v4/zones/zone/workers/routes":(200, {"success":True, "result":[]}),
        "/telegram":(403, {}),
        "/client/v4/accounts/account/queues":(200, {"success":True, "result":[{"queue_name":"apw-events", "queue_id":"q", "consumers":[]}]}),
        "/botfake/getMyDescription": (200, {"ok":True,"result":{"description":""}}),
        "/botfake/setMyDescription": (200, {"ok":True,"result":True}),
        "/botfake/getMyCommands": (200, {"ok":True,"result":[]}),
        "/botfake/setMyCommands": (200, {"ok":True,"result":True}),
        "/botfake/getMe": (200, {"ok":True,"result":{"username":"Wizard_Bot"}}),
        "/botfake/deleteMyCommands": (200, {"ok":True,"result":True}),
        "/botfake/getWebhookInfo": (200, {"ok":True, "result":{"url":"https://api.ai-poker-wizard.app/telegram"}}),
        "/": (200, {}),
        "/study": (200, {}),
        "/study.js": (200, {}),
        "/llms.txt": (200, {}),
        "/study/lesson/two-pair.md": (200, {}),
        "/health": (200, {"ok": True}),
        "/status": (401, {}),
        "/v1/training": (401, {}),
        "/.well-known/oauth-protected-resource/mcp": (200, {"resource": MCP}),
        "/mcp": (401, {}),
        "/client/v4/accounts/account/workers/scripts/apw-api/schedules":
            (200, {"success": True, "result": {"schedules": [{"cron": CRON}]}}),
    }

    def send(client, request, **kwargs):
        calls.append(request.url.path)
        if request.url.host == "api.supabase.com" and request.url.path.endswith("/api-keys"):
            return httpx.Response(200, json=[{"name":"service_role","api_key":"fixture"}], request=request)
        if request.url.host == "api.cloudflare.com":
            assert request.headers["Authorization"] == "Bearer fake"
            if request.url.path.endswith("/scripts/apw-site/assets-upload-session"):
                assert request.method == "POST"
                assert json.loads(request.content)["manifest"].keys() == ASSETS.keys()
                return httpx.Response(200, json={"success": True, "result": {
                    "buckets": [], "jwt": "cached-completion"}})
            if request.method == "PUT" and request.url.path.endswith("/apw-site"):
                raw_header = f"Content-Type: {request.headers['content-type']}\r\n\r\n".encode()
                parts = BytesParser().parsebytes(raw_header + request.read()).get_payload()
                files = {p.get_param("name", header="content-disposition"): p for p in parts}
                assert len(parts) == len(SITE) + 1
                assert files.keys() == SITE.keys() | {"metadata"}
                assert worker_metadata(request) == {
                    "main_module": "site.js", "compatibility_date": "2026-10-01",
                    "bindings": [{"type": "assets", "name": "STUDY_PUBLIC"}],
                    "assets": {"jwt": "cached-completion", "config": {
                        "run_worker_first": False, "html_handling": "drop-trailing-slash"}},
                }
                for name, source in SITE.items():
                    part = files[name]
                    assert part.get_filename() == name
                    if name == "study-boards.bin":
                        assert part.get_content_type() == "application/octet-stream"
                        assert part.get_payload(decode=True) == BOARDS
                        continue
                    kind = "text/plain" if name.endswith(".txt") else "application/javascript+module"
                    assert part.get_content_type() == kind
                    assert part.get_payload(decode=True) == source.encode("utf-8")
            if request.method == "DELETE" and request.url.path.endswith("/routes/new"):
                return httpx.Response(200,json={"success":True,"result":{}})
            if request.method == "POST":
                if request.url.path.endswith("/routes"):
                    route = json.loads(request.content)
                    assert route == {"pattern":"mcp.ai-poker-wizard.app/*", "script":"apw-mcp"}
                    return httpx.Response(200,json={"success":True,"result":{"id":"new"}})
                if request.url.path.endswith(("apw-hands/subdomain", "apw-ranges/subdomain")):
                    assert json.loads(request.content) == {"enabled": False, "previews_enabled": False}
                return httpx.Response(200,json={"success":True,"result":{"queue_id":"q"}})
            if request.method == "PUT" and request.url.path.endswith(("/apw-hands", "/apw-ranges", "/apw-mcp")):
                name = request.url.path.rsplit("/",1)[1]
                metadata = worker_metadata(request)
                bindings = {b["name"]: b for b in metadata["bindings"]}
                keys[name] = bindings["APW_HAND_KEY"]["text"]
            if request.method == "PUT" and request.url.path.endswith("/apw-mcp"):
                assert keys["apw-hands"] == keys["apw-ranges"] == keys["apw-mcp"]
                assert "APW_MCP_ADDITIONAL_TELEGRAM_IDS" not in bindings
                assert bindings["APW_ALLOWED_TELEGRAM_ID"]["text"] == "42"
                assert bindings["HANDS"]["service"] == "apw-hands"
                assert bindings["NODES"]["service"] == "apw-hands"
                for field in ("APW_OAUTH_JWKS_URL","APW_HAND_KEY","SUPABASE_URL","SUPABASE_SERVICE_ROLE_KEY"):
                    assert bindings[field]["type"] == "secret_text"
                assert not ({"BOT_TOKEN","APW_ORIGIN_KEY","GTOW_SYNC_PEPPER","SUPABASE_CONN","OPENAI_API_KEY"} & bindings.keys())
            if request.method == "PUT" and request.url.path.endswith("/apw-ranges"):
                assert b"video_search.json" not in request.read() and b"study-material" not in request.read()
                assert not metadata.get("placement")
                assert bindings["APW_HAND_KEY"]["type"] == "secret_text"
                assert not ({"BOT_TOKEN","SUPABASE_SERVICE_ROLE_KEY","OPENAI_API_KEY"} & bindings.keys())
            if request.method == "PUT" and request.url.path.endswith("/apw-hands"):
                assert b"src/solver/_catalog.py" in request.read()
                assert b"src/strategy/video_sources.json" in request.read()
                assert b"src/strategy/video_search.json" in request.read() and b"study-material" in request.read()
                assert b"my search phrase" not in request.read()
                assert metadata["placement"] == {"region": "aws:ap-northeast-2"}
                assert bindings["SQL"]["service"] == "apw-db"
                assert bindings["RANGES"]["service"] == "apw-ranges"
                assert bindings["BOT_USERNAME"] == {"type":"plain_text", "name":"BOT_USERNAME", "text":"wizard_bot"}
                assert "APW_DB_KEY" in bindings
                assert b"private-test-key" in request.read() and b"BOT_TOKEN" in request.read()
                assert not ({"SUPABASE_SERVICE_ROLE_KEY","SUPABASE_URL"} & bindings.keys())
                assert "GTOW_SYNC_PEPPER" not in bindings and b"SUPABASE_CONN" not in request.read()
            if request.method == "PUT" and request.url.path.endswith("/apw-api"):
                api = worker_metadata(request)
                pepper = next(b for b in api["bindings"] if b["name"] == "GTOW_SYNC_PEPPER")
                assert (pepper["type"], pepper["text"]) == ("secret_text", "fixture")
                telemetry = api["observability"]
                assert telemetry["logs"]["enabled"] and not telemetry["logs"]["invocation_logs"]
                assert not telemetry["traces"]["enabled"]
                assert not api.get("placement")
                assert next(b["text"] for b in api["bindings"] if b["name"]=="BOT_USERNAME") == "wizard_bot"
                telegram = next(b for b in api["bindings"] if b["name"] == "TELEGRAM_DB")
                assert (telegram["service"], telegram["entrypoint"]) == ("apw-db", "TelegramDB")
                assert b"APW_ORIGIN_KEY" not in request.read() and b"SUPABASE_SERVICE_ROLE_KEY" in request.read()
                assert b"apw-hands" in request.read() and b"private-test-key" not in request.read()
                assert b"TELEGRAM_WEBHOOK_SECRET" in request.read() and b"EVENTS" in request.read()
                assert all(key in request.read() for key in (b"BOT_TOKEN", b"OWNER_CHAT_ID", b"ADMIN_CHAT_ID"))
                assert b"SUPABASE_CONN" not in request.read()
            if request.method == "PUT":
                return httpx.Response(200, json={"success": True})
        else:
            assert "Authorization" not in request.headers
            if request.url.path == "/botfake/setWebhook":
                payload=json.loads(request.content)
                assert payload["drop_pending_updates"] is False and len(payload["secret_token"])>=32
                return httpx.Response(200,json={"ok":True})
            if request.url.path == "/v1/training":
                assert request.method == "POST" and json.loads(request.content) == {}
            if request.url.path == "/mcp":
                assert request.method == "POST"
        code, payload = responses[request.url.path]
        if request.url.path.startswith("/.well-known"):
            return httpx.Response(code, json=payload, headers={"X-APW-Transport":"worker"}, request=request)
        return httpx.Response(code, json=payload, request=request)

    monkeypatch.setattr(httpx.Client, "send", send)
    return calls, responses


def test_preflight_is_local_and_rejects_missing_configuration(rollout, tmp_path):
    sys.argv.append("--preflight")
    worker.main()
    for file in ("deploy.env", "origin.env", "jobs.json"):
        path = tmp_path / file
        saved = path.read_bytes()
        path.write_text("{}")
        with pytest.raises(ValueError):
            worker.main()
        path.write_bytes(saved)
    assert not rollout[0]


@pytest.mark.parametrize("owner", ["0", "01", "-1", "42,,88", "*", str(2**52)])
def test_invalid_mcp_owner_stops_preflight(rollout, tmp_path, owner):
    sys.argv.append("--preflight")
    with (tmp_path / ".env.mcp").open("a") as config:
        config.write(f"APW_ALLOWED_TELEGRAM_ID={owner}\n")
    with pytest.raises(ValueError):
        worker.main()
    assert not rollout[0]


def test_rollout_checks_discovery_and_device_authorization(rollout):
    calls, responses = rollout
    responses["/botfake/getMyCommands"] = (200, {"ok": True, "result": [
        {"command": "old", "description": "Legacy menu"},
    ]})
    worker.main()
    assert responses.keys() <= set(calls)
    target = "/client/v4/accounts/account/workers/scripts/apw-site"
    assert calls.index(target + "/assets-upload-session") < calls.index(target)
    assert not any(path.endswith("/workers/assets/upload") for path in calls)


def test_failed_site_manifest_stops_all_worker_publication(rollout, monkeypatch, capsys):
    send = httpx.Client.send

    def reject_manifest(client, request, **kwargs):
        if request.url.path.endswith("/assets-upload-session"):
            return httpx.Response(403, json={"success": False, "errors": [{"message": "not-for-logs"}]})
        return send(client, request, **kwargs)

    monkeypatch.setattr(httpx.Client, "send", reject_manifest)
    with pytest.raises(RuntimeError) as failure:
        worker.main()
    assert not any("/workers/scripts/" in path for path in rollout[0])
    assert "not-for-logs" not in str(failure.value) + "".join(capsys.readouterr())


@pytest.mark.parametrize("network_error", [False, True])
def test_site_worker_upload_failure_never_repeats_the_completion_token(
    rollout, monkeypatch, caplog, capsys, network_error,
):
    send = httpx.Client.send

    def reject_metadata(client, request, **kwargs):
        if request.url.path.endswith("/scripts/apw-site"):
            jwt = worker_metadata(request)["assets"]["jwt"]
            if network_error:
                raise httpx.WriteError(jwt)
            return httpx.Response(400, json={"success": False, "errors": [{"code": jwt, "message": jwt}]})
        return send(client, request, **kwargs)

    monkeypatch.setattr(httpx.Client, "send", reject_metadata)
    with pytest.raises(RuntimeError) as failure:
        worker.main()
    assert "cached-completion" not in str(failure.value) + caplog.text + "".join(capsys.readouterr())


def test_unreadable_menu_does_not_trigger_blind_replacement(rollout):
    calls, responses = rollout
    responses["/botfake/getMyCommands"] = (200, {"ok": True})
    with pytest.raises(RuntimeError, match="getMyCommands"):
        worker.main()
    assert "/botfake/setMyCommands" not in calls
    assert "/botfake/deleteMyCommands" not in calls


@pytest.mark.parametrize(("path", "payload"), [
    ("/client/v4/accounts/account/workers/scripts/apw-api/schedules",
     {"success": True, "result": {"schedules": []}}),
    ("/.well-known/oauth-protected-resource/mcp", {"resource": "https://legacy/mcp"}),
    ("/v1/training", {}),
])
def test_bad_rollout_fails_without_republishing(rollout, path, payload):
    calls, responses = rollout

    responses[path] = (200, payload)
    with pytest.raises(RuntimeError):
        worker.main()
    assert calls.count("/client/v4/accounts/account/workers/scripts/apw-api") == 1


def test_missing_consumer_and_webhook_are_connected_without_dropping_updates(rollout):
    calls, responses = rollout

    responses["/client/v4/accounts/account/queues"] = (200, {"success":True, "result":[]})
    worker.main()
    assert calls.count("/client/v4/accounts/account/queues") == 2
    assert "/client/v4/accounts/account/queues/q/consumers" in calls
    assert calls.index("/telegram") < calls.index("/botfake/setWebhook")
    assert calls.count("/botfake/setMyCommands") == 2
    assert "/botfake/deleteMyCommands" not in calls


def test_no_webhook_change_after_failed_origin_check(rollout):
    calls,responses = rollout
    responses["/v1/training"] = (503,{})
    with pytest.raises(RuntimeError):
        worker.main()
    assert "/botfake/setWebhook" not in calls


def test_solver_is_deployed_before_public_binding(rollout):
    calls, _ = rollout
    worker.main()
    base = "/client/v4/accounts/account/workers/scripts/"
    assert calls.index(base+"apw-db/subdomain") < calls.index(base+"apw-hands")
    assert calls.index(base+"apw-hands") < calls.index(base+"apw-api")
    assert calls.index(base+"apw-hands/subdomain") < calls.index(base+"apw-api")
    assert calls.index(base+"apw-ranges") < calls.index(base+"apw-ranges/subdomain") < calls.index(base+"apw-mcp")


def test_mcp_rejects_discovery_from_origin_even_on_http_success(rollout, monkeypatch):
    send = httpx.Client.send
    def bypass(client, request, **kwargs):
        response = send(client, request, **kwargs)
        response.headers.pop("X-APW-Transport", None)
        return response
    monkeypatch.setattr(httpx.Client, "send", bypass)
    with pytest.raises(RuntimeError):
        worker.main()


def test_mcp_route_is_reused_and_never_overwrites_another_worker(rollout):
    calls, responses = rollout
    routes = "/client/v4/zones/zone/workers/routes"
    existing = {"pattern": "mcp.ai-poker-wizard.app/*", "script": "apw-mcp"}
    responses[routes][1]["result"].append(existing)
    worker.main()
    assert calls.count(routes) == 1
    assert "/client/v4/accounts/account/workers/scripts/apw-mcp" in calls
    existing["script"] = "other"
    with pytest.raises(RuntimeError):
        worker.main()


def test_mcp_new_route_reverted_if_discovery_fails(rollout):
    calls, responses = rollout
    responses["/.well-known/oauth-protected-resource/mcp"] = (503, {})
    with pytest.raises(RuntimeError):
        worker.main()
    assert "/client/v4/zones/zone/workers/routes/new" in calls


def test_catalog_logging_cannot_expose_telegram_url(rollout, caplog, monkeypatch):
    import logging

    send = httpx.Client.send
    def log_request(client, request, **kwargs):
        logging.getLogger("httpx").info("HTTP Request: %s", request.url)
        return send(client, request, **kwargs)

    monkeypatch.setattr(httpx.Client, "send", log_request)
    with caplog.at_level(logging.INFO, logger="httpx"):
        worker.main()
    assert not any("botfake" in record.getMessage() for record in caplog.records)


def test_failed_private_node_setup_blocks_mcp_publication(rollout, monkeypatch):
    send = httpx.Client.send

    def fail_private(client, request, **kwargs):
        if request.url.path.endswith("/apw-ranges/subdomain"):
            return httpx.Response(403, json={"success": False})
        return send(client, request, **kwargs)

    monkeypatch.setattr(httpx.Client, "send", fail_private)
    with pytest.raises(RuntimeError):
        worker.main()
    assert not any(path.endswith("/apw-mcp") for path in rollout[0])


def test_published_node_tools_are_discoverable():
    from scripts.mcp_catalog import catalog
    from src.post_session.worker_nodes import TOOLS

    published = catalog()
    assert published["nodeTools"] == sorted(TOOLS)
    assert set(TOOLS) <= {item["name"] for item in published["tools"]}


def test_telegram_worker_bundle_excludes_private_online_history(rollout, tmp_path):
    from scripts.deploy_nodes import services

    catalog = {"tools": [{"name": name} for name in (
        "query_hand_decision", "get_coaching_guide", "list_online_sessions", "list_online_hands",
        "get_online_hand", "analyze_online_hand",
    )]}
    bundles = dict(services(tmp_path, tmp_path, "key", "db", "binding", "42", catalog, "bot"))
    module = {}
    exec(bundles["apw-hands"]["_tools.py"][1], module)
    assert {t["name"] for t in module["TOOLS"]} == {"query_hand_decision", "get_coaching_guide"}


def test_hyperdrive_check_runs_without_republishing_services(rollout, tmp_path, monkeypatch):
    from scripts import hyperdrive
    verified = []
    monkeypatch.setattr(hyperdrive, "provision", lambda base, headers, dsn, ref: "db-binding")
    monkeypatch.setattr(hyperdrive, "verify", lambda base, headers, binding, edge: verified.append(binding))
    (tmp_path / "supabase/.temp").mkdir(parents=True,exist_ok=True)
    (tmp_path / "supabase/.temp/project-ref").write_text("ivtfzwsytdkdqolzxhkh")
    (tmp_path / ".env").write_text("SUPABASE_CONN=fixture")
    sys.argv.append("--check-database")
    worker.main()
    assert verified == ["db-binding"]
    assert not rollout[0]


def test_site_check_can_progress_while_api_is_waiting_and_failure_blocks_webhook(rollout, monkeypatch):
    from threading import Barrier

    calls, responses = rollout
    responses["/health"] = (503, {})
    rendezvous = Barrier(2)
    send = httpx.Client.send

    def check(client, request, **kwargs):
        path = request.url.path
        if path in ("/study", "/health") and path not in calls:
            rendezvous.wait(timeout=5)
        return send(client, request, **kwargs)

    monkeypatch.setattr(httpx.Client, "send", check)
    with pytest.raises(RuntimeError, match="Verification failed.*health"):
        worker.main()
    assert "/botfake/setWebhook" not in calls
