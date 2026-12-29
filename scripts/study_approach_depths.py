"""Rebuild the symmetric ICM decisions or pressure matrices offline, without HTTP."""

import argparse
import json
from collections import Counter
from pathlib import Path

from scripts.study_expand_tables import FINAL, FOLDER, _check_sources, _encode, _save
from src.study.approach_depths import replay_depths, stage_jobs
from src.study.preflop_cache import cached_preflop


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--cache-dir", type=Path, action="append", help="Decision cache")
    source.add_argument("--pressure", type=Path, help="Directory of verified pressure replays")
    parser.add_argument("--modes", type=Path, default=Path(".game_modes_cache.json"))
    parser.add_argument("--write", action="store_true", help="Publish verified rows locally")
    args = parser.parse_args(argv)
    target = FOLDER / ("approach-pressure.json" if args.pressure else "approach-depths.json")
    catalogue = FOLDER / "solutions.json"
    before = {
        target: target.read_bytes() if target.exists() else None,
        catalogue: catalogue.read_bytes(),
    }
    solutions = json.loads(before[catalogue])
    if args.pressure:
        before[args.modes] = args.modes.read_bytes()
        data = []
        for job in stage_jobs(solutions, json.loads(before[args.modes])):
            path = args.pressure / (job.table["id"] + ".json")
            before[path] = path.read_bytes()
            data.append(job.replay(json.loads(before[path])))
    else:
        before[FINAL] = FINAL.read_bytes()
        skipped = Counter()
        data = replay_depths(
            solutions,
            lambda params: cached_preflop(args.cache_dir, params, skipped),
            json.loads(before[FINAL]),
        )
    encoded = _encode(data)
    _check_sources(before)
    if args.write:
        _save(target, encoded)
    elif before[target] != encoded:
        raise ValueError(f"{target.name} differs from its replays")
    print(f"Verified {len(data)} records for {target.name}")


if __name__ == "__main__":
    main()
