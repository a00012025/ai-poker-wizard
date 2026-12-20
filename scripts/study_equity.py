"""Export HU classes, suit decisions and equity. Cache replay is offline by default."""

import argparse
import json
import os
import subprocess
from functools import partial
from pathlib import Path
from tempfile import NamedTemporaryFile

from src.gtow.cache import _cache_key, _sanitize_json, operation_cache
from src.study.course import postflop_params
from src.study.equity import build_equity, pending_fourbets
from src.study.priced_replies import _source_ids
from src.study.replayed_equity import replay_reviewed

# Each generator reads only its predecessors. The final equity/deals replay
# consumes the whole chain, including the new 9c decisions.
FAMILY_INPUTS = ("nodes", "fourbet", "foundations")
SELECT_INPUTS = (*FAMILY_INPUTS, "family-points")
PRICE_INPUTS = (*SELECT_INPUTS, "selected-flops")
SOURCES = (*PRICE_INPUTS, "priced-replies", "turn-followups")


def read_sources(folder, names):
    """Keep file ownership and check reader IDs before merging any tables."""
    tables, by_id = {}, {}
    for name in names:
        table = json.loads((folder / f"{name}.json").read_text())
        duplicates = by_id.keys() & table.keys()
        if duplicates:
            raise ValueError(f"Duplicate reader IDs in {name}: {sorted(duplicates)}")
        tables[name] = table
        by_id.update(table)
    return tables, by_id


def _cache_path(directory, params):
    return directory / (_cache_key("spot_solution", params) + ".json")


def enumerate_showdown(query):
    """Send only board cards and weighted holdings to the offline evaluator."""
    module = Path(__file__).resolve().parents[1] / "cloudflare/replay-equity.mjs"
    result = subprocess.run(
        ["node", str(module)],
        input=json.dumps(query, allow_nan=False),
        text=True,
        capture_output=True,
        check=True,
    )
    return json.loads(result.stdout)


def for_study(raw, params):
    return replay_reviewed(raw, params, enumerate_showdown)


def cached_solution(directory, **params):
    """Read only this replay directory, even on a miss or expired negative."""
    path = _cache_path(directory, params)
    entry = json.loads(path.read_text())
    return None if entry["is_null"] else for_study(entry["response"], params)


def _verified_cache_entry(directory, params, solution):
    """Atomically add a private checkpoint without replacing a concurrent write."""
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=directory) as stream:
        json.dump(
            {"is_null": False, "response": solution},
            stream,
            allow_nan=False,
            separators=(",", ":"),
        )
        stream.flush()
        os.fsync(stream.fileno())
        os.link(stream.name, _cache_path(directory, params))


def _client():
    from src.gtow.api import get_spot_solution
    from src.gtow.owner_token import bootstrap_owner_db_token
    from src.study.report_pacing import paced

    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    return paced(
        get_spot_solution,
        notify=lambda delay: print(f"429, waiting {delay}s", flush=True),
    )


def _verify_prior(folder, exports):
    for name in ("equity", "suit-decisions", "suits", "thin-replies"):
        path = folder / f"{name}.json"
        if path.exists():
            for key, value in json.loads(path.read_text()).items():
                if exports[name].get(key) != value:
                    raise ValueError(f"Missing or changed published {name} at {key}")


def _fill(directory, targets):
    request = _client()
    for key, node in targets.items():
        params = postflop_params(node)
        # Keep the adapter's automatic reads and writes away from both the
        # replay directory and the default cache until the response is proven.
        with operation_cache():
            solution = _sanitize_json(request(**params))
        try:
            build_equity({"fourbet": {key: node}}, lambda **_: solution)
        except (KeyError, TypeError, ValueError) as exc:
            raise ValueError(f"Rejected solution at {key}: {exc}") from exc
        _verified_cache_entry(directory, params, solution)
        print(f"Verified and cached {key}", flush=True)


def publish(folder, documents, *, check):
    """Validate every export before touching any published file."""
    updates = {}
    for name, result in documents.items():
        path = folder / f"{name}.json"
        saved = json.loads(path.read_text()) if path.exists() else {}
        lost = saved.keys() - result.keys()
        if lost:
            raise ValueError(f"Would remove published {name}: {sorted(lost)}")
        if saved != result:
            if check:
                raise ValueError(f"{name} differs from the replayed solutions")
            updates[path] = (
                json.dumps(result, allow_nan=False, separators=(",", ":")) + "\n"
            )
    for path, text in updates.items():
        path.write_text(text)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--cache-dir",
        type=Path,
        help="Replay local solutions; offline unless --fill-missing",
    )
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="Verify offline, no writes")
    mode.add_argument(
        "--fill-missing",
        action="store_true",
        help="Fetch only missing 80bb four-bet continuations and save verified responses in --cache-dir",
    )
    args = parser.parse_args(argv)
    if (args.check or args.fill_missing) and not args.cache_dir:
        parser.error("--check and --fill-missing require --cache-dir")
    if args.fill_missing and not args.cache_dir.is_dir():
        parser.error("--fill-missing needs an existing cache directory")
    missing = []
    folder = Path("cloudflare/study")
    sources, by_id = read_sources(folder, SOURCES)
    _source_ids(by_id)
    fetch = partial(cached_solution, args.cache_dir) if args.cache_dir else _client()
    exports = build_equity(sources, fetch, missing=missing if args.cache_dir else None)
    if args.fill_missing:
        _verify_prior(folder, exports)
        if missing:
            _fill(args.cache_dir, pending_fourbets(sources, missing))
            exports = build_equity(sources, fetch)
            _verify_prior(folder, exports)
    elif missing:
        print(f"No cached solution for {len(missing)}: " + ", ".join(missing))
    publish(folder, exports, check=args.check)
    count = sum(
        len(exports["equity"][key]["players"][decision["actor"]]["rows"])
        for key, decision in exports["suit-decisions"].items()
    )
    print(
        f"{'Verified' if args.check else 'Exported'} {len(exports['equity'])} "
        f"equity comparisons and {count} suit decisions"
    )


if __name__ == "__main__":
    main()
