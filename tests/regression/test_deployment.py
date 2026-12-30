"""Run the deployment script with isolated credentials and offline command stubs."""
import subprocess
import sys
from pathlib import Path
from shutil import copy

import pytest


@pytest.fixture
def deploy(tmp_path):
    scripts = tmp_path / "scripts"
    scripts.mkdir()
    root = Path(__file__).parents[2]
    for file in ("scripts/supabase_cli.sh", "scripts/deploy.sh"):
        copy(root / file, tmp_path / file)
    link = tmp_path / "supabase/.temp/project-ref"
    link.parent.mkdir(parents=True)
    link.write_text("ivtfzwsytdkdqolzxhkh\n")
    binaries = tmp_path / "bin"
    binaries.mkdir()
    for command in ("supabase", "docker", "curl", "python", "git", "npm", "uv"):
        stub = binaries / command
        stub.write_text("""#!/bin/bash
if [[ ${0##*/} == uv ]]; then while [[ $1 != python ]]; do shift || exit 1; done; exec "$@"; fi
if [[ $1 == -m ]]; then exec "$PYTHON" "$@"; fi
echo "${0##*/} $*" >> calls
if [[ "$1" == test && -n "$APW_SITE_BUILD_DIR" ]]; then
    echo "$APW_SITE_BUILD_DIR" > build-path
    echo tested > "$APW_SITE_BUILD_DIR/site"
fi
if [[ "$*" == scripts/deploy_worker.py && -n "$APW_SITE_BUILD_DIR" ]]; then
    cp "$APW_SITE_BUILD_DIR/site" published || exit 1
fi
if [[ $1 == secrets && $2 == set ]]; then
    grep -Fq "GTOW_SYNC_PEPPER=$GTOW_SYNC_PEPPER" "${!#}" || exit 1
fi
[[ $1 != "$FAIL" && "$*" != "$FAIL" ]]
""")
        stub.chmod(0o755)

    def run(*, pepper="x" * 32, fail="", project="ivtfzwsytdkdqolzxhkh", args=()):
        (tmp_path / ".env").write_text(f"GTOW_SYNC_PEPPER={pepper}\nSUPABASE_PROJECT_REF={project}\n")
        log = tmp_path / "calls"
        log.write_text("")
        result = subprocess.run(
            ["/bin/bash", "-c", 'cd() { :; }; source "$0"', scripts / "deploy.sh", *args],
            cwd=tmp_path, env={"PATH": f"{binaries}:/usr/bin", "HOME": str(tmp_path),
                               "PYTHON": sys.executable, "FAIL": fail})
        calls = log.read_text().splitlines()
        for call in calls:
            if call.startswith("supabase secrets set"):
                assert not Path(call.split()[-1]).exists()
        return result.returncode, calls
    return run


pytestmark = pytest.mark.integration


@pytest.mark.parametrize("options", [{"pepper": "short"}, {"project": "other"},
                                     {"args": ("--edge-only",)}, {"args": ("--dependency-tag",)}])
def test_invalid_deployment_stops_before_remote_mutations(deploy, options):
    code, calls = deploy(**options)
    assert code
    assert not any(c.startswith(("supabase", "docker", "python scripts")) for c in calls)


def test_deploy_updates_workers_and_legacy_clients_without_local_services(deploy):
    code, calls = deploy()
    assert code == 0
    assert not any(c.startswith("docker") or "x" * 32 in c for c in calls)
    assert "npm ci --prefix cloudflare" in calls
    assert "npm test --prefix cloudflare" in calls
    assert [c for c in calls if c.startswith("python scripts")] == [
        "python scripts/deploy_worker.py --preflight",
        "python scripts/deploy_worker.py --check-database",
        "python scripts/deploy_worker.py",
    ]
    assert calls.index("python scripts/deploy_worker.py --check-database") < calls.index("supabase db push")
    assert any(c.startswith("supabase secrets set") for c in calls)
    assert any(c.startswith("supabase functions deploy gtow-sync") and "--use-api" in c for c in calls)
    assert calls[-2].endswith(".supabase.co/functions/v1/gtow-sync/health")
    assert calls[-1] == "python scripts/deploy_worker.py"


@pytest.mark.parametrize("failure", [
    "scripts/deploy_worker.py --preflight", "test --prefix cloudflare",
    "scripts/deploy_worker.py --check-database", "db push", "secrets", "functions",
    "-fsS", "scripts/deploy_worker.py",
])
def test_partial_deploy_never_reports_success(deploy, failure):
    code, calls = deploy(fail=failure)
    assert code
    if failure in ("scripts/deploy_worker.py --preflight", "test --prefix cloudflare",
                   "scripts/deploy_worker.py --check-database"):
        assert "supabase db push" not in calls
    if failure != "scripts/deploy_worker.py":
        assert "python scripts/deploy_worker.py" not in calls


@pytest.mark.parametrize("fail", ["", "test --prefix cloudflare", "db push"])
def test_site_build_is_private_to_one_rollout_and_removed_on_exit(deploy, tmp_path, fail):
    status, _ = deploy(fail=fail)
    assert bool(status) == bool(fail)
    build = Path((tmp_path / "build-path").read_text().strip())
    assert not build.exists()
    published = tmp_path / "published"
    if fail:
        assert not published.exists()
    else:
        assert published.read_text().strip() == "tested"
