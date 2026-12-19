import json
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile

import pytest


@pytest.mark.integration
def test_chatgpt_upload_contains_only_public_metadata_and_logo(tmp_path):
    output = tmp_path / "plugin.zip"
    subprocess.run(
        [sys.executable, "scripts/package_chatgpt_plugin.py", "--client-id", "public-id", str(output)],
        check=True,
    )
    with ZipFile(output) as package:
        assert sorted(package.namelist()) == [".codex-plugin/plugin.json", ".mcp.json", "assets/logo.png"]
        manifest = json.loads(package.read(".codex-plugin/plugin.json"))
        interface = manifest["interface"]
        assert package.read(interface["logo"].removeprefix("./")) == Path(
            "chrome-extension/icons/icon128.png"
        ).read_bytes()
        (server,) = json.loads(package.read(manifest["mcpServers"].removeprefix("./")))["mcpServers"].values()
        assert server["url"] == "https://mcp.ai-poker-wizard.app/mcp"
        assert "headers" not in server
        auth = server["extensions"]["com.openai"]["auth"]
        assert auth == {
            "type": "oauth",
            "authorizationUrl": "https://login.ai-poker-wizard.app/authorize",
            "tokenUrl": "https://login.ai-poker-wizard.app/oauth/token",
            "client": {"mode": "provided", "clientId": "public-id"},
        }
