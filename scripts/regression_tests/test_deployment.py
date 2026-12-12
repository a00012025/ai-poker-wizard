"""Exercise the actual Supabase shim resolver before a deployment."""

import os
import subprocess

import pytest

from .harness import SCRIPTS_DIR

pytestmark = pytest.mark.integration


@pytest.mark.parametrize("companion,expected", [
    ("2.109.1", None), ("2.108.0", "版本不一致"), (None, "找不到 supabase-go"),
])
def test_supabase_shim_requires_matching_companion(tmp_path, companion, expected):
    shim = tmp_path / ".local/bin/supabase"
    binary = tmp_path / ".local/share/supabase/supabase-go"
    for path, version in [(shim, "2.109.1"), (binary, companion)]:
        if version:
            path.parent.mkdir(parents=True)
            path.write_text(f"#!/bin/sh\n# supabase/legacy/LegacyGoProxy\necho {version}\n")
            path.chmod(0o755)

    env = {**os.environ, "HOME": str(tmp_path), "PATH": f"{shim.parent}:/usr/bin:/bin"}
    env.pop("SUPABASE_GO_BINARY", None)
    command = 'source "$1" && configure_supabase_cli && printf "%s" "$SUPABASE_GO_BINARY"'
    run = subprocess.run(["bash", "-c", command, "test", SCRIPTS_DIR / "supabase_cli.sh"],
                         env=env, text=True, capture_output=True)
    if expected:
        assert run.returncode != 0 and expected in run.stderr
    else:
        assert run.returncode == 0, run.stderr
        assert run.stdout == str(binary)
