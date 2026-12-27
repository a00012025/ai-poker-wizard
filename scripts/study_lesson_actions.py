"""Verify all one-off preflop lessons offline or append a complete local batch."""

import argparse
import json
from pathlib import Path

from scripts.study_cold_actions import _save
from scripts.study_equity import _cache_path
from scripts.study_expand_tables import (
    FOLDER,
    LESSON_ACTIONS,
    _check_sources,
    _sources,
)
from src.study.expand_tables import _exact
from src.study.lesson_actions import LessonActions

EXCERPTS = FOLDER / "content" / "preflop" / "rare-responses.json"


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--cache-dir", required=True, type=Path)
    parser.add_argument(
        "--rare", action="store_true",
        help="Verify separate fold/call excerpts below range matrix precision",
    )
    parser.add_argument(
        "--append",
        type=Path,
        help="JSON array of [parent ID, action with optional folds, new ID] in order",
    )
    args = parser.parse_args(argv)
    originals, files, nodes = _sources(None, None, published=True)
    catalogue = FOLDER / "solutions.json"
    originals[catalogue] = catalogue.read_bytes()
    target = EXCERPTS if args.rare else LESSON_ACTIONS
    if args.rare:
        originals[target] = target.read_bytes() if target.exists() else None
        known = json.loads(originals[target] or b"{}")
    else:
        known = files.get(target, {})
    if args.append:
        jobs = json.loads(args.append.read_bytes())
    else:
        jobs = []
        for key, node in known.items():
            parent = node["parent"]
            prefix = nodes[parent]["line"][0]
            edge = node["line"][0].removeprefix(prefix + "-" if prefix else "")
            jobs.append((parent, edge, key))
        if not args.rare:
            for key in known:
                del nodes[key]
    queue = LessonActions(nodes, json.loads(originals[catalogue]))
    validate = queue.rare_response if args.rare else queue.accept
    results = {}
    for parent, edge, key in jobs:
        if key in results or (args.append and key in known):
            raise ValueError(f"Duplicate lesson decision {key}")
        task = queue.quote(key, parent, edge, excerpt=args.rare)
        path = _cache_path(args.cache_dir, task.params)
        data = json.loads(path.read_bytes())
        if data.get("is_null") is not False or data.get("params") != task.params:
            raise ValueError(f"Inexact offline request for {key}")
        results[key] = validate(task, data["response"])
    _check_sources(originals)
    if args.append:
        _save(target, known | results)
    elif _exact(results) != _exact(known):
        raise ValueError("Published decisions differ from replay")
    print(f"Verified {len(results)} preflop decisions offline")


if __name__ == "__main__":
    main()
