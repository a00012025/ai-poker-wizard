#!/usr/bin/env python3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import argparse
import json
from src.solver.analyze_hand import analyze_hand


def main():
    parser = argparse.ArgumentParser(description="Analyze poker hand vs GTO")
    parser.add_argument("--json", required=True, help="Hand description as JSON string")
    parser.add_argument("--solution-size", choices=("multi", "single"))
    args = parser.parse_args()

    hand = json.loads(args.json)
    if args.solution_size:
        hand["solution_size"] = args.solution_size
    result = analyze_hand(hand)
    print(result)


if __name__ == "__main__":
    main()
