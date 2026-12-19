"""Package the public ChatGPT plugin without any local configuration files."""

import argparse
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "chatgpt-plugin"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--client-id", help="Public Auth0 client ID registered for ChatGPT")
    mode.add_argument("--draft", action="store_true", help="Leave a placeholder for the client ID")
    args = parser.parse_args()
    mcp = json.loads((SOURCE / ".mcp.json").read_text())
    auth = mcp["mcpServers"]["ai-poker-wizard"]["extensions"]["com.openai"]["auth"]
    if not args.draft:
        if not args.client_id.strip():
            parser.error("Supply a public client ID or use --draft")
        auth["client"]["clientId"] = args.client_id.strip()
    with ZipFile(args.output, "x", compression=ZIP_DEFLATED) as archive:
        archive.write(SOURCE / ".codex-plugin/plugin.json", ".codex-plugin/plugin.json")
        archive.writestr(".mcp.json", json.dumps(mcp, indent=2))
        archive.write(ROOT / "chrome-extension/icons/icon128.png", "assets/logo.png")


if __name__ == "__main__":
    main()
