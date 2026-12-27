"""Rebuild the 30bb and 45bb CO calling prices locally with a C++20 compiler.

uv run --offline python -m scripts.study_cutoff_forty --verify
uv run --offline python -m scripts.study_cutoff_forty --blind --verify
uv run --offline python -m scripts.study_cutoff_forty --icm --verify
"""

import argparse
import json
from pathlib import Path

from src.study.cutoff_forty import FINAL, blind_study, study

ROOT = Path("cloudflare/study")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--blind", action="store_true", help="Reprice the BB's reshove")
    mode.add_argument("--icm", action="store_true", help="Use both final tables' strategies")
    parser.add_argument(
        "--verify", action="store_true", help="Cross-check independent uniform deals"
    )
    args = parser.parse_args()
    nodes = {}
    for name in ("field-tables", "final-actions", "lesson-actions"):
        for key, node in json.loads((ROOT / f"{name}.json").read_bytes()).items():
            if key in nodes:
                raise ValueError(f"Duplicate {key} in {name}")
            nodes[key] = node
    if args.icm:
        suffix = "icm"
        result = {k: study(nodes, table=k, verify=args.verify) for k in FINAL}
    else:
        generate, suffix = (blind_study, "blind") if args.blind else (study, "folds")
        result = generate(nodes, verify=args.verify)
    output = args.output or ROOT / f"content/final/cutoff-forty-{suffix}.json"
    output.write_text(json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
