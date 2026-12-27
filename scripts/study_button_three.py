"""Rebuild showdown shares from public tournament and lesson actions.

From the project root with a C++20 compiler:
  uv run python -m scripts.study_button_three
  uv run python -m scripts.study_button_three --verify
  uv run python -m scripts.study_button_three --cold
  uv run python -m scripts.study_button_three --cold --verify
  uv run python -m scripts.study_button_three --button
  uv run python -m scripts.study_button_three --button --verify
  uv run python -m scripts.study_button_three --cutoff
  uv run python -m scripts.study_button_three --cutoff --verify
  uv run python -m scripts.study_button_three --short
  uv run python -m scripts.study_button_three --short --verify
  uv run python -m scripts.study_button_three --blinds
  uv run python -m scripts.study_button_three --blinds --verify
  uv run python -m scripts.study_button_three --covered-final
  uv run python -m scripts.study_button_three --covered-final --verify
  uv run python -m scripts.study_button_three --covered-hijack
  uv run python -m scripts.study_button_three --covered-hijack --verify
The --verify mode checks a fresh, deterministic run without writing.
"""

import argparse
import json
from pathlib import Path

from src.study import (
    blind_cold,
    blind_overcall,
    button_overcall,
    button_three,
    covered_final,
    covered_hijack,
    cutoff_three,
    short_showdown,
)

ROOT = Path("cloudflare/study")
OUTPUT = ROOT / "content/icm/button-three-equity.json"
COLD_OUTPUT = ROOT / "content/icm/blind-cold-equity.json"
BUTTON_OUTPUT = ROOT / "content/icm/button-overcall-equity.json"
CUTOFF_OUTPUT = ROOT / "content/pko/cutoff-three-equity.json"
SHORT_OUTPUT = ROOT / "content/preflop/short-showdown-equity.json"
BLINDS_OUTPUT = ROOT / "content/icm/blind-overcall-equity.json"
FINAL_OUTPUT = ROOT / "content/pko/covered-final-equity.json"
HIJACK_OUTPUT = ROOT / "content/pko/covered-hijack-equity.json"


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
    variants.add_argument(
        "--cutoff",
        action="store_true",
        help="Compare CO and BB after the 34bb SB shove",
    )
    variants.add_argument(
        "--short", action="store_true", help="Replay 8bb and 9bb three-way chip EV"
    )
    variants.add_argument(
        "--blinds", action="store_true", help="Fix BB after BTN shoves and SB calls 10bb"
    )
    variants.add_argument(
        "--covered-final", action="store_true", help="Fix BB at the 26/13/18 PKO final"
    )
    variants.add_argument(
        "--covered-hijack", action="store_true", help="Replay three-way 24bb HJ PKO finals"
    )
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    if args.covered_hijack:
        variant, default = covered_hijack, HIJACK_OUTPUT
    elif args.covered_final:
        variant, default = covered_final, FINAL_OUTPUT
    elif args.blinds:
        variant, default = blind_overcall, BLINDS_OUTPUT
    elif args.short:
        variant, default = short_showdown, SHORT_OUTPUT
    elif args.cutoff:
        variant, default = cutoff_three, CUTOFF_OUTPUT
    elif args.button:
        variant, default = button_overcall, BUTTON_OUTPUT
    elif args.cold:
        variant, default = blind_cold, COLD_OUTPUT
    else:
        variant, default = button_three, OUTPUT
    output = args.output or default
    prefix = "br-t11618-BTN-R1" if variant is button_three else "br-t11618-BTN-R2"
    nodes = {}
    files = ["tournament.json", "lesson-actions.json"]
    ids = None
    if args.covered_final or args.covered_hijack:
        files = ["field-tables.json", "final-actions.json", "lesson-actions.json"]
        ids = set(variant.KEYS)
    elif args.blinds:
        files.append("further-actions.json")
        ids = {k for table in blind_overcall.TABLES for k in blind_overcall.keys(table)}
    elif args.short:
        files = ["depths.json", "continuations.json", "lesson-actions.json"]
        ids = {k for d in short_showdown.OPENERS for k in short_showdown.keys(d)}
    elif args.cutoff:
        files += [
            "nodes.json",
            "knockouts.json",
            "open-defences.json",
            "foundations.json",
            "cold-actions.json",
        ]
        ids = {k for table in cutoff_three.PROFILES for k in cutoff_three.keys(table)}
    for filename in files:
        for key, node in json.loads((ROOT / filename).read_bytes()).items():
            if key in ids if ids is not None else key.startswith(("t11618-", prefix)):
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
