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
    for file in ("scripts/supabase_cli.sh", "scripts/deploy.sh", "Dockerfile",
                 "requirements.txt", "requirements-mcp.txt"):
        copy(root / file, tmp_path / file)
    for command in ("supabase", "docker", "curl", "python", "git"):
        stub = tmp_path / command
        stub.write_text("""#!/bin/bash
if [[ $1 == -m ]]; then exec "$PYTHON" "$@"; fi
echo "${0##*/} $*" >> calls
if [[ $1 == image ]]; then [[ $3 == "$CACHED" ]]; exit; fi
[[ $1 != "$FAIL" ]]
""")
        stub.chmod(0o755)

    def run(*, pepper="x" * 32, fail="", cached=""):
        (tmp_path / ".env").write_text(f"GTOW_SYNC_PEPPER={pepper}\n")
        log = tmp_path / "calls"
        log.write_text("")
        # Keep the launcher inside the sandbox even when it selects the production checkout.
        result = subprocess.run(
            ["/bin/bash", "-c", 'cd() { :; }; source "$0"', scripts / "deploy.sh"],
            cwd=tmp_path, env={"PATH": f"{tmp_path}:/usr/bin", "HOME": str(tmp_path),
                               "PYTHON": sys.executable, "FAIL": fail, "CACHED": cached})
        return result.returncode, log.read_text().splitlines()
    return run


pytestmark = pytest.mark.integration


def test_deploy_stops_before_mutations_or_on_failed_queue_audit(deploy):
    code, calls = deploy(pepper="short")
    assert code and not calls
    code, calls = deploy(fail="scripts/audit_queue_granularity.py")
    assert code and "supabase db push" in calls
    assert calls[-1].startswith("python scripts/audit_queue_granularity.py")
    assert all(not call.startswith("docker") for call in calls)


def test_reuse_only_matching_local_dependencies(deploy, tmp_path):
    code, calls = deploy()
    assert not code
    tag = next(c.split()[3] for c in calls if c.startswith("docker image inspect"))
    dockerfile = tmp_path / "Dockerfile"
    with dockerfile.open("a") as stream:
        stream.write("\nENV RUNTIME_ONLY=1\n")
    code, calls = deploy(cached=tag)
    assert not code and f"docker compose build --build-arg DEPS={tag}" in calls

    for name in ("requirements.txt", "requirements-mcp.txt", "Dockerfile"):
        path = tmp_path / name
        recipe = path.read_text()
        change = "ARG BUILD_CHANGE=1\n" + recipe if path == dockerfile else recipe + "\npkg==2.0\n"
        path.write_text(change)
        code, calls = deploy(cached=tag)
        assert not code and "docker compose build" in calls
        path.write_text(recipe)
