#!/usr/bin/env python3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import argparse
import json
from src.solver.icm_modes import find_icm_params


if __name__ == "__main__":
    # Quick test
    parser = argparse.ArgumentParser()
    parser.add_argument("--stacks", help="Comma-separated stacks in bb, e.g., '50,30,45,20,35,25,15,40'")
    parser.add_argument("--pko", action="store_true")
    parser.add_argument("--size", type=int, default=1000)
    parser.add_argument("--remaining", type=int)
    parser.add_argument("--phase", type=str)
    args = parser.parse_args()

    if args.stacks:
        stacks = [float(x) for x in args.stacks.split(",")]
    else:
        stacks = [50, 30, 45, 20, 35, 25, 15, 40]

    result = find_icm_params(
        player_stacks=stacks,
        pko=args.pko,
        tournament_size=args.size,
        players_remaining=args.remaining,
        phase=args.phase,
    )
    print(json.dumps(result, indent=2, ensure_ascii=False))
