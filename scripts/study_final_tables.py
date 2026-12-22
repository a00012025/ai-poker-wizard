"""Preview regular or --pko FT decisions or --bubble data. Only --fill goes live."""

import argparse
import json
from collections import Counter
from math import isfinite
from pathlib import Path

from scripts.study_cold_actions import _save
from scripts.study_expand_tables import (
    CACHE,
    FINAL,
    FOLDER,
    _check_sources,
    _publish,
    _sources,
)
from scripts.study_open_defences import _revision
from src.hands.position_constants import POSITION_ORDER
from src.study.bubble_tables import (
    BubbleQueue,
    bubble_pairs,
    known_pressure,
    pressure_evidence,
    pressure_jobs,
)
from src.study.expand_tables import _exact
from src.study.final_tables import SCOPES, SEATS, FinalQueue, pairings, select
from src.study.pko_final_tables import PkoQueue, pko_matches, published_final_ids
from src.study.preflop_cache import cached_preflop


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument(
        "--table", type=int, action="append", help="Native tournament table ID"
    )
    tournament = parser.add_mutually_exclusive_group()
    tournament.add_argument(
        "--bubble",
        action="store_true",
        help="Regular 1,000-entry, 152 left, asymmetric 20/30/40bb tables. Missing ICM opens only.",
    )
    tournament.add_argument(
        "--pko",
        action="store_true",
        help="1,000-entry PKO final tables. Extend published openings in an independent checkpoint.",
    )
    parser.add_argument(
        "--pressure",
        action="store_true",
        help="With --bubble, collect BF/RP instead of opens",
    )
    parser.add_argument(
        "--modes", type=Path, help="Local .game_modes_cache.json for --pressure"
    )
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
        help="open = first in; key = blinds vs UTG, CO, BTN or SB; defend = all first replies; all = opens and first replies; return = opener vs a verified BB 3bet or explicit SB branch",
    )
    parser.add_argument(
        "--decision",
        action="append",
        help=(
            "With --scope return only. Repeat exact IDs for a batch. After an SB raise, "
            "select ft-<table>-<opener>-SB-<open>-<raise>-BB first, then the same ID "
            "ending in -F instead of -BB if BB can fold. For SB limp vs BB raise, "
            "select ft-<table>-SB-BB-C-<raise>. With --pko, append the exact 4bet "
            "and BB 5bet jam prices to the BB 3bet route."
        ),
    )
    parser.add_argument("--cache-dir", type=Path, action="append")
    parser.add_argument(
        "--output",
        type=Path,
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
    if args.decision and args.scope != "return":
        parser.error("--decision requires --scope return")
    if args.pressure and not args.bubble:
        parser.error("--pressure requires --bubble")
    if args.modes and not args.pressure:
        parser.error("--modes requires --pressure")
    if args.bubble and (args.scope != "open" or args.mode == "chip" or args.same_price):
        parser.error("--bubble supports ICM openings only")
    if args.pko and (args.mode != "both" or args.matched or args.same_price):
        parser.error("--pko has no regular ICM or ChipEV comparison")
    if args.pressure and (args.actor or args.opener or args.cache_dir):
        parser.error("--pressure uses whole tables and local mode metadata")
    if args.pressure:
        args.modes = args.modes or Path(".game_modes_cache.json")
    if not args.output:
        if args.bubble:
            name = "bubble-pressure" if args.pressure else "bubble-opens"
        else:
            name = "final-pko" if args.pko else "final-tables"
        args.output = Path(f"/tmp/study-{name}.json")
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
        if args.modes and path.resolve() == args.modes.resolve():
            parser.error("Cannot replace the native mode catalogue")
        if path.is_symlink() or any(
            path.resolve().is_relative_to(root.resolve())
            for root in (FOLDER, Path(".gto_cache"), *args.cache_dir)
        ):
            parser.error("Cannot replace a study or cache input")
    return args


def _read(path):
    return json.loads(path.read_bytes())


def _selection(matches, args, *, mode=None):
    return select(
        matches,
        tables=args.table,
        fields=args.field,
        matched=args.matched,
        shapes=args.shape,
        mode=mode or ("icm" if args.bubble else args.mode),
    )


def _pressure(args, provider):
    revision = _revision(args.output)
    catalogue, pressure = FOLDER / "solutions.json", FOLDER / "icm.json"
    sources = {p: p.read_bytes() for p in (catalogue, pressure, args.modes)}
    matches = bubble_pairs(json.loads(sources[catalogue]))
    selected = {f"t{t.id}" for t in _selection(matches, args)}
    rows = json.loads(sources[pressure])
    known = known_pressure(matches, rows)
    jobs = pressure_jobs(matches, json.loads(sources[args.modes]))
    staged = {}
    for path in sorted(args.replays.glob("*.json")):
        key = path.stem
        if key not in jobs or path.is_symlink():
            raise ValueError(f"Unknown pressure replay {key}")
        staged[key] = jobs[key].replay(_read(path))
        if key in known and _exact(known[key]) != _exact(staged[key]):
            raise ValueError(f"Conflicting published pressure {key}")
    previous = _read(args.output) if revision else {}
    if not isinstance(previous, dict) or any(
        k not in staged or _exact(staged[k]) != _exact(v) for k, v in previous.items()
    ):
        raise ValueError("Staged pressure does not match replay")
    if args.verify and (not revision or previous.keys() != staged.keys()):
        raise ValueError("Incomplete pressure checkpoint, resume with --cache-only")

    def save():
        nonlocal revision
        if _revision(args.output) != revision:
            raise ValueError("Pressure export changed during replay")
        _save(args.output, staged)
        revision = _revision(args.output)

    pending = sorted(selected - known.keys() - staged.keys())
    if args.details:
        print("pending", *pending)
    count = 0
    if args.fill or args.cache_only:
        save()
    if args.fill and pending:
        if provider is None:
            from src.study.access import pressure_client

            provider = pressure_client
        request = provider(interval=args.interval, stop_on_429=True)
        for key in pending[: args.limit]:
            job = jobs[key]
            print("requesting pressure", key, flush=True)
            raw = request(job.params)
            record = {"params": job.params, "response": pressure_evidence(raw)}
            staged[key] = job.replay(record)
            proof = args.replays / f"{key}.json"
            if proof.exists() or _revision(args.output) != revision:
                raise ValueError("Pressure proof changed during replay")
            _save(proof, record)
            save()
            count += 1
    if args.publish:
        additions = [staged[k] for k in sorted(staged.keys() - known.keys())]
        if additions:
            _check_sources(sources)
            if _revision(args.output) != revision:
                raise ValueError("Pressure export changed during replay")
            _save(pressure, [*rows, *additions])
        print(f"Merged {len(additions)} pressure matrices into local study files")
    print(
        f"pressure selected={len(selected)} pending={len(pending) - count} live={count}"
    )


def _replay(args, revision):
    # An earlier course may already own a ChipEV control at this exact price.
    originals, files, base = _sources(None, None, published=True)
    target = FOLDER / "tournament.json" if args.bubble else FINAL
    released = files.get(target, {})
    catalogue, pressure = FOLDER / "solutions.json", FOLDER / "icm.json"
    originals[catalogue] = catalogue.read_bytes()
    data = json.loads(originals[catalogue])
    if not args.pko:
        originals[pressure] = pressure.read_bytes()
        rows = json.loads(originals[pressure])
    if args.bubble:
        matches = bubble_pairs(data)
        known_pressure(matches, rows)
        q = BubbleQueue(matches, base, released)
    else:
        published = published_final_ids(released, pko=args.pko)
        if args.pko:
            matches = pko_matches(data)
            q = PkoQueue(matches, base, published=published)
        else:
            matches = pairings(data, rows)
            q = FinalQueue(select(matches), base, published=published)
    selected = _selection(matches, args)
    pairs = None
    if args.same_price:
        targets = set(_selection(matches, args, mode="icm"))
        pairs = [m for m in matches if m.icm in targets]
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
        if args.bubble:
            q.check_publication()
        # Existing IDs stay with their owner. Bubble entries never enter final-actions.
        files[target] = {**released, **q.export()["new"]}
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
    if args.pressure:
        return _pressure(args, provider)
    revision = _revision(args.output)
    q, selected, pairs = _replay(args, revision)
    filters = {
        "scope": args.scope,
        "tables": {t.id for t in selected},
        "pairs": pairs,
        "openers": args.opener,
        "actors": args.actor,
        "decisions": args.decision,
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
            if s.status != "pending" and (s.status != "partial" or args.bubble):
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
    if args.scope == "return":
        selected = {s.table for s in rows}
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
