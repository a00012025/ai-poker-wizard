"""Rebuild the offline BB cold four-bet fold estimates with a C++20 compiler.

uv run python -m scripts.study_button_cold
uv run python -m scripts.study_button_cold --verify
"""

import argparse
import json
from pathlib import Path

from src.study.button_cold import study

ROOT = Path("cloudflare/study")
OUTPUT = ROOT / "content/icm/button-cold-folds.json"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="Compare without writing")
    parser.add_argument("--output", type=Path, default=OUTPUT)
    args = parser.parse_args()
    nodes = {}
    for f in ("tournament", "lesson-actions"):
        for key, node in json.loads((ROOT / f"{f}.json").read_bytes()).items():
            if key.startswith(("t11618-", "br-t11618-BTN-R2")):
                if key in nodes:
                    raise ValueError(f"Duplicate node {key}")
                nodes[key] = node
    result = study(nodes)
    text = json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n"
    if args.verify:
        if args.output.read_text() != text:
            raise SystemExit("Replayed BB fold estimates differ from published data")
    else:
        args.output.write_text(text)
    print(
        f"{len(result['hands'])} holdings, {result['batches'] * result['perBatch']:,} legal fold draws each"
    )


if __name__ == "__main__":
    main()
