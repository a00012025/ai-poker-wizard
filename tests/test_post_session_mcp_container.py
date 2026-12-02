"""Smoke test the sidecar as the unprivileged user used in production."""

import shutil
import subprocess
from pathlib import Path

import pytest


ROOT = Path(__file__).resolve().parents[1]


def test_sidecar_image_can_import_replay_as_runtime_user():
    if shutil.which("docker") is None:
        pytest.skip("Docker is unavailable")

    image = "apw-post-session-mcp-test"
    subprocess.run(
        ["docker", "build", "-q", "-f", "Dockerfile.mcp", "-t", image, "."],
        cwd=ROOT, check=True, capture_output=True, text=True,
    )
    subprocess.run(
        ["docker", "run", "--rm", image, "python", "-m", "src.mcp_hand_replay"],
        check=True, capture_output=True, text=True,
    )
