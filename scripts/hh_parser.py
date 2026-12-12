#!/usr/bin/env python3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import json
from src.hands.hh_parser import parse_directory, parse_file


if __name__ == "__main__":

    if len(sys.argv) < 2:
        print("Usage: python scripts/hh_parser.py <directory_or_file>")
        sys.exit(1)

    path = Path(sys.argv[1])
    if path.is_dir():
        hands = parse_directory(path)
    else:
        hands = parse_file(path)

    print(f"Parsed {len(hands)} hero-played hands")
    for h in hands:
        pos = h["hero_position"]
        hand = h["hero_hand"]
        ebb = h["effective_bb"]
        pf = h["preflop_actions"]
        streets = len(h.get("streets", []))
        print(f"  {h['hand_id']}: {pos} {hand} ({ebb:.1f}bb) pf={pf} streets={streets}")

    if "--json" in sys.argv:
        print("\n" + json.dumps(hands, indent=2))
