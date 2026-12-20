"""Preview regular FT opens and first defences. Only --fill may use spot-solution."""

import argparse
import json
from collections import Counter
from math import isfinite
from pathlib import Path

from scripts.study_cold_actions import _save
from scripts.study_expand_tables import CACHE, FOLDER, _publish, _sources
from scripts.study_open_defences import _revision
from src.hands.position_constants import POSITION_ORDER
from src.study.expand_tables import _exact
from src.study.final_tables import SCOPES, SEATS, FinalQueue, pairings, select
from src.study.preflop_cache import cached_preflop

ADDITIONS = FOLDER / "final-actions.json"


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--table", type=int, action="append", help="ICM final table ID")
    parser.add_argument("--field", type=int, choices=(200, 1000), action="append")
    parser.add_argument("--shape", action="append", help="Exact shape in icm.json")
    parser.add_argument("--mode", choices=("both", "icm", "chip"), default="both")
    parser.add_argument(
        "--matched",
        action="store_true",
        help="Only tables with an exact ChipEV control",
    )
    parser.add_argument(
        "--same-price",
        action="store_true",
        help="For key/defend, require both native openings and the same price, jam status and prior folds. Implies --matched",
    )
    parser.add_argument("--opener", choices=SEATS, action="append")
    parser.add_argument("--actor", choices=POSITION_ORDER, action="append")
    parser.add_argument(
        "--scope",
        choices=SCOPES,
        default="open",
        help="open = first in; key = blinds vs UTG, CO, BTN or SB; defend = all first replies; all = opens and replies",
    )
    parser.add_argument("--cache-dir", type=Path, action="append")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("/tmp/study-final-tables.json"),
        help="Staged new, expanded and excluded IDs with sibling .replays proofs",
    )
    parser.add_argument("--details", action="store_true")
    parser.add_argument("--limit", type=int, help="Live requests only")
    parser.add_argument("--interval", type=float, default=20)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--dry-run", action="store_true", help="Preview only (default)")
    mode.add_argument(
        "--cache-only", action="store_true", help="Store verified local hits"
    )
    mode.add_argument(
        "--verify",
        action="store_true",
        help="Rebuild from staged proofs without cache or provider",
    )
    mode.add_argument(
        "--publish",
        action="store_true",
        help="Verify and merge the entire checkpoint into local study files (offline)",
    )
    mode.add_argument(
        "--fill",
        action="store_true",
        help="Fetch missing decisions only; stop on 429 or denial",
    )
    args = parser.parse_args(argv)
    if args.publish:
        if (
            args.scope != "open"
            or args.mode != "both"
            or args.matched
            or args.same_price
            or args.table
            or args.field
            or args.shape
            or args.opener
            or args.actor
        ):
            parser.error(
                "--publish applies the whole verified checkpoint, without filters"
            )
        args.verify = True
    if args.same_price:
        if args.scope not in ("key", "defend"):
            parser.error("--same-price requires --scope key or defend")
        args.matched = True
    if args.fill and (args.limit is None or args.limit < 1):
        parser.error("--fill requires a positive --limit")
    if not args.fill and args.limit is not None:
        parser.error("--limit applies only to --fill")
    if not isfinite(args.interval) or args.interval < 20:
        parser.error("--interval must be finite and at least 20 seconds")
    args.cache_dir = args.cache_dir or [CACHE, Path("../ai-poker-wizard/.gto_cache")]
    args.replays = args.output.with_suffix(".replays")
    if args.output.suffix != ".json":
        parser.error("Use a separate JSON checkpoint")
    for path in (args.output, args.replays):
        if path.is_symlink() or any(
            path.resolve().is_relative_to(root.resolve())
            for root in (FOLDER, Path(".gto_cache"), *args.cache_dir)
        ):
            parser.error("Cannot replace a study or cache input")
    return args


def _read(path):
    return json.loads(path.read_bytes())


def _replay(args, revision):
    originals, files, base = _sources(None, None, approach=True, include_defences=True)
    originals[ADDITIONS] = ADDITIONS.read_bytes() if ADDITIONS.exists() else None
    released = (
        json.loads(originals[ADDITIONS]) if originals[ADDITIONS] is not None else {}
    )
    if base.keys() & released.keys():
        raise ValueError("Duplicate final-table ID in public sources")
    base.update(released)
    catalogue, pressure = FOLDER / "solutions.json", FOLDER / "icm.json"
    originals[catalogue], originals[pressure] = (
        catalogue.read_bytes(),
        pressure.read_bytes(),
    )
    matches = pairings(
        json.loads(originals[catalogue]), json.loads(originals[pressure])
    )
    selection = {
        "tables": args.table,
        "fields": args.field,
        "matched": args.matched,
        "shapes": args.shape,
    }
    selected = select(matches, mode=args.mode, **selection)
    pairs = None
    if args.same_price:
        targets = set(select(matches, mode="icm", **selection))
        pairs = [m for m in matches if m.icm in targets]
    q = FinalQueue(select(matches), base, published=released)
    records = {p.stem: p for p in args.replays.glob("*.json")}
    previous = _read(args.output) if args.output.exists() else None
    if args.output.exists() and previous is None:
        raise ValueError("Unexpected FT checkpoint format")
    q.replay(records, previous, read=_read)
    if args.verify and _exact(q.export()) != _exact(previous):
        raise ValueError("Incomplete FT export, resume with --cache-only")
    if args.publish:
        if revision != _revision(args.output):
            raise ValueError("FT export changed during replay")
        # Existing IDs stay in the file that already owns them. Only truly
        # new paths enter final-actions; never ship proofs or an overlay.
        files[ADDITIONS] = {**released, **q.export()["new"]}
        changes = {
            key: node
            for key, node in q.output.items()
            if key not in base or _exact(node) != _exact(base[key])
        }
        _publish(originals, files, changes)
        print(f"Merged {len(changes)} decisions into local study files")
    return q, selected, pairs


def main(argv=None, *, provider=None):
    args = _options(argv)
    revision = _revision(args.output)
    q, selected, pairs = _replay(args, revision)
    filters = {
        "scope": args.scope,
        "tables": {t.id for t in selected},
        "pairs": pairs,
        "openers": args.opener,
        "actors": args.actor,
    }
    if not any(q.schedule(**filters)):
        raise ValueError("No FT decisions for selection")
    counts, skipped = Counter(), Counter()
    request = None
    write = args.fill or args.cache_only

    def save():
        nonlocal revision
        if revision != _revision(args.output):
            raise ValueError("FT export changed during replay")
        _save(args.output, q.export())
        revision = _revision(args.output)

    def stage(task, raw, source):
        result = q.resolve(task, raw)
        if write:
            path = args.replays / f"{task.id}.json"
            if path.exists() or revision != _revision(args.output):
                raise ValueError("FT proof changed during replay")
            response = {
                k: raw[k]
                for k in ("game", "players_info", "action_solutions", "warning")
                if k in raw
            }
            _save(path, {"params": task.params, "response": response})
            if source == "live":
                save()
        counts[source] += 1
        if args.details or source == "live":
            print(
                source,
                task.id,
                result if isinstance(result, str) else task.actor,
                flush=True,
            )

    # Each proof is durable before its dependent price may be used. Rebuild
    # the local cache batch once, avoiding hundreds of full-export rewrites.
    misses = set()
    for live in [] if args.verify else [False, True] if args.fill else [False]:
        for s in q.schedule(**filters):
            if s.status not in ("pending", "partial"):
                continue
            task = s.task
            if task.path not in misses:
                raw = cached_preflop(args.cache_dir, task.params, skipped)
                if raw is not None:
                    stage(task, raw, "cache")
                    continue
                misses.add(task.path)
            if not live or counts["live"] >= args.limit:
                continue
            if request is None:
                if provider is None:
                    from src.study.access import preflop_client

                    provider = preflop_client
                request = provider(interval=args.interval, stop_on_429=True)
            print("requesting", task.id, flush=True)
            stage(task, request(task.params), "live")
        if write:
            save()
    rows = list(q.schedule(**filters))
    for tier in ("1000", "200", "chip"):
        n = sum(t.tier == tier for t in selected)
        if n:
            print(
                tier,
                f"tables={n}",
                dict(Counter(s.status for s in rows if s.table.tier == tier)),
            )
    if args.details:
        for s in rows:
            print(s.status, s.id, s.task.line if s.task else "", s.note)
    print(
        "Verified" if args.verify else "Staged" if write else "Dry run",
        f"selected={len(rows)}",
        f"cache={counts['cache']}",
        f"live={counts['live']}",
        f"skipped={dict(skipped)}",
        flush=True,
    )


if __name__ == "__main__":
    main()
