"""Rebuild showdown shares from public tournament and lesson actions.

From the project root with a C++20 compiler:
  uv run python -m scripts.study_button_three
  uv run python -m scripts.study_button_three --verify
  uv run python -m scripts.study_button_three --cold
  uv run python -m scripts.study_button_three --cold --verify
  uv run python -m scripts.study_button_three --button
  uv run python -m scripts.study_button_three --button --verify
The --verify mode checks a fresh, deterministic run without writing.
"""

import argparse
import json
from pathlib import Path

from src.study import blind_cold, button_overcall, button_three

ROOT = Path("cloudflare/study")
OUTPUT = ROOT / "content/icm/button-three-equity.json"
COLD_OUTPUT = ROOT / "content/icm/blind-cold-equity.json"
BUTTON_OUTPUT = ROOT / "content/icm/button-overcall-equity.json"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--verify", action="store_true", help="Compare against the published file"
    )
    variants = parser.add_mutually_exclusive_group()
    variants.add_argument(
        "--cold", action="store_true", help="Fix SB facing BB's cold four-bet"
    )
    variants.add_argument(
        "--button", action="store_true", help="Fix BTN after the small blind shoves"
    )
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    if args.button:
        variant, default = button_overcall, BUTTON_OUTPUT
    elif args.cold:
        variant, default = blind_cold, COLD_OUTPUT
    else:
        variant, default = button_three, OUTPUT
    output = args.output or default
    prefix = "br-t11618-BTN-R1" if variant is button_three else "br-t11618-BTN-R2"
    nodes = {}
    for filename in ("tournament.json", "lesson-actions.json"):
        for key, node in json.loads((ROOT / filename).read_bytes()).items():
            if key.startswith(("t11618-", prefix)):
                if key in nodes:
                    raise ValueError(f"Duplicate node {key}")
                nodes[key] = node
    data = variant.study(nodes)
    text = (
        json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        + "\n"
    )
    if args.verify:
        if output.read_text() != text:
            raise SystemExit(f"{output} differs from the fresh run")
    else:
        output.write_text(text)
    print(
        f"{output}: {data['samples']:,} accepted deals per hand, line and fold assumption"
    )


if __name__ == "__main__":
    main()
