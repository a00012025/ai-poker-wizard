#!/usr/bin/env python3
"""Compare GTOW Analyzer truth with the repository's ``analyze_hand_full``.

The online ledger is the sampling index; archived/live GTOW hand detail is the
truth source because the flattened ledger rows do not retain the full betting
stream.  Results are written one hand at a time to JSONL, so a long run can be
resumed safely after token/API/process interruption.

Examples:
    python scripts/analysis_fidelity_check.py --sample-size 30
    python scripts/analysis_fidelity_check.py --sample-size 400 --resume
    python scripts/analysis_fidelity_check.py --hand-id bee60039-cf87-4beb-8443-3b1d73b59a51
    python scripts/analysis_fidelity_check.py --sample-size 30 --dry-run
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import argparse
import asyncio
import json
import os
import random
from collections import Counter
from datetime import datetime, timezone
from typing import Any, Iterable

import asyncpg
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")

from src.gtow.analyze_api import hand_detail
from src.gtow.reconstruct import load_archived_detail
from src.solver.fidelity import compare_hand


RARE_STRATA = (
    "fivebet", "heads_up", "nine_max", "fourbet", "squeeze", "allin",
    "multi_decision", "sizing_snap", "depth_snap", "no_solution",
)
DEFAULT_OUTPUT = ROOT / "data" / "analysis_fidelity"


def classify_candidate(row: dict) -> list[str]:
    pot = str(row.get("pot_type") or "").lower()
    flags = set(row.get("flags") or [])
    labels: list[str] = []
    if pot == "5bet": labels.append("fivebet")
    if int(row.get("total_players") or 0) == 2: labels.append("heads_up")
    if int(row.get("total_players") or 0) == 9: labels.append("nine_max")
    if pot == "4bet": labels.append("fourbet")
    if pot == "squeeze": labels.append("squeeze")
    if row.get("has_allin"): labels.append("allin")
    if row.get("has_multi_decision"): labels.append("multi_decision")
    if "sizing_snap" in flags: labels.append("sizing_snap")
    if "depth_snap_gap" in flags: labels.append("depth_snap")
    if any("NO_GTO_SOLUTION" in f or "ZERO_PERCENT_ACTION" in f for f in flags):
        labels.append("no_solution")
    return labels


def select_sample(candidates: list[dict], size: int, seed: int) -> list[dict]:
    """Deterministic rare-first sample, then high-loss and baseline fill."""
    if size <= 0:
        return []
    rng = random.Random(seed)
    rows = [dict(r) for r in candidates]
    for row in rows:
        row["sample_strata"] = classify_candidate(row)
    chosen: list[dict] = []
    seen: set[str] = set()

    rare_target = min(len(rows), max(len(RARE_STRATA), size // 2), size)
    buckets = {s: [r for r in rows if s in r["sample_strata"]] for s in RARE_STRATA}
    for bucket in buckets.values():
        rng.shuffle(bucket)
    while len(chosen) < rare_target:
        progressed = False
        for stratum in RARE_STRATA:
            bucket = buckets[stratum]
            while bucket and str(bucket[0]["gtow_hand_id"]) in seen:
                bucket.pop(0)
            if not bucket:
                continue
            row = bucket.pop(0)
            row["sample_reason"] = stratum
            chosen.append(row); seen.add(str(row["gtow_hand_id"])); progressed = True
            if len(chosen) >= rare_target:
                break
        if not progressed:
            break

    high_target = min(size, len(chosen) + max(1, size // 5))
    for row in sorted(rows, key=lambda r: float(r.get("total_ev_loss_bb") or 0), reverse=True):
        hid = str(row["gtow_hand_id"])
        if hid in seen:
            continue
        row["sample_reason"] = "high_loss"
        chosen.append(row); seen.add(hid)
        if len(chosen) >= high_target:
            break

    remaining = [r for r in rows if str(r["gtow_hand_id"]) not in seen]
    rng.shuffle(remaining)
    for row in remaining:
        row["sample_reason"] = "baseline"
        chosen.append(row)
        if len(chosen) >= size:
            break
    return chosen[:size]


def _json_default(value: Any) -> Any:
    if isinstance(value, datetime):
        return value.isoformat()
    if isinstance(value, set):
        return sorted(value)
    raise TypeError(f"not JSON serializable: {type(value).__name__}")


def load_completed(path: Path) -> set[str]:
    if not path.exists():
        return set()
    completed: set[str] = set()
    for line in path.read_text().splitlines():
        try:
            completed.add(str(json.loads(line)["gtow_hand_id"]))
        except (json.JSONDecodeError, KeyError):
            continue
    return completed


def append_result(path: Path, result: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a") as fh:
        fh.write(json.dumps(result, ensure_ascii=False, default=_json_default) + "\n")


def read_results(path: Path) -> list[dict]:
    if not path.exists():
        return []
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]


def render_report(results: Iterable[dict]) -> str:
    results = list(results)
    statuses = Counter()
    reasons = Counter()
    total_decisions = 0
    errors = [r for r in results if r.get("error")]
    for hand in results:
        reasons[hand.get("sample_reason") or "manual"] += 1
        for dec in hand.get("decisions") or []:
            statuses[dec["status"]] += 1
            total_decisions += 1
    matched = statuses.get("match", 0)
    skipped_unknown = statuses.get("skipped_gtow_unknown", 0)
    skipped_ungraded = statuses.get("skipped_gtow_ungraded", 0)
    skipped_offtree = statuses.get("skipped_own_offtree_continuation", 0)
    skipped_tree_drift = statuses.get("skipped_solver_tree_semantic_drift", 0)
    comparable = (
        total_decisions - skipped_unknown - skipped_ungraded
        - skipped_offtree - skipped_tree_drift
    )
    lines = [
        "# GTOW Analyzer vs analyze_hand fidelity",
        "",
        f"- hands: {len(results)}",
        f"- hand errors: {len(errors)}",
        f"- decisions: {total_decisions}",
        f"- GTOW-unknown decisions skipped: {skipped_unknown}",
        f"- GTOW-ungraded decisions skipped: {skipped_ungraded}",
        f"- local zero-frequency continuations skipped: {skipped_offtree}",
        f"- archived/current semantic tree drifts skipped: {skipped_tree_drift}",
        f"- exact comparable matches: {matched}/{comparable}",
        "",
        "## Statuses",
        "",
        "| status | n |",
        "|---|---:|",
    ]
    lines.extend(f"| {k} | {v} |" for k, v in statuses.most_common())
    lines.extend(["", "## Sample reasons", "", "| reason | hands |", "|---|---:|"])
    lines.extend(f"| {k} | {v} |" for k, v in reasons.most_common())
    if errors:
        lines.extend(["", "## Hand errors", "", "| hand | error |", "|---|---|"])
        for hand in errors:
            err = str(hand.get("error") or "").replace("|", "\\|")
            lines.append(f"| {str(hand.get('gtow_hand_id'))[:8]} | {err} |")
    lines.extend([
        "", "## Mismatches", "",
        "| hand | spot | status | node diffs | GTOW loss | own loss |",
        "|---|---|---|---|---:|---:|",
    ])
    for hand in results:
        for dec in hand.get("decisions") or []:
            if dec["status"] == "match":
                continue
            g, o = dec.get("gtow") or {}, dec.get("own") or {}
            lines.append(
                f"| {str(hand.get('gtow_hand_id'))[:8]} | {dec['key']} | {dec['status']} | "
                f"{','.join(dec.get('node_differences') or []) or '-'} | "
                f"{_fmt(g.get('ev_loss_bb'))} | {_fmt(o.get('ev_loss_bb'))} |"
            )
    return "\n".join(lines) + "\n"


def _fmt(value: Any) -> str:
    return "-" if value is None else f"{float(value):.3f}"


CANDIDATE_SQL = """
SELECT h.gtow_hand_id, h.played_at, h.position, h.hero_hand, h.total_players,
       h.pot_type, h.preflop_depth_bb, h.total_ev_loss_bb, h.solution_status, h.raw_path,
       COALESCE(bool_or(d.decision_idx > 0), false) AS has_multi_decision,
       COALESCE(bool_or(d.taken_code = 'AI' OR d.best_code = 'AI'), false) AS has_allin,
       COALESCE(array_agg(DISTINCT f.flag) FILTER (WHERE f.flag IS NOT NULL), '{}') AS flags
FROM ledger_hands h
LEFT JOIN ledger_decisions d ON d.gtow_hand_id=h.gtow_hand_id AND d.source='online'
LEFT JOIN LATERAL jsonb_array_elements_text(COALESCE(d.approx_flags, '[]'::jsonb)) f(flag) ON true
WHERE h.source='online' AND h.detail_fetched
GROUP BY h.gtow_hand_id, h.played_at, h.position, h.hero_hand, h.total_players,
         h.pot_type, h.preflop_depth_bb, h.total_ev_loss_bb, h.solution_status, h.raw_path
"""


async def fetch_candidates(conn, hand_ids: list[str] | None = None) -> list[dict]:
    sql = CANDIDATE_SQL
    args: list[Any] = []
    if hand_ids:
        sql += " HAVING h.gtow_hand_id = ANY($1::text[])"
        args.append(hand_ids)
    rows = await conn.fetch(sql, *args)
    return [dict(r) for r in rows]


async def amain(args) -> int:
    out_dir = Path(args.output_dir)
    jsonl = out_dir / "results.jsonl"
    report_path = out_dir / "report.md"
    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
    try:
        candidates = await fetch_candidates(conn, args.hand_id or None)
    finally:
        await conn.close()
    if args.hand_id:
        by_id = {str(r["gtow_hand_id"]): r for r in candidates}
        sample = [by_id[h] for h in args.hand_id if h in by_id]
        for row in sample:
            row["sample_reason"] = "manual"
            row["sample_strata"] = classify_candidate(row)
    else:
        sample = select_sample(candidates, args.sample_size, args.seed)
    if args.dry_run:
        print(json.dumps(sample, ensure_ascii=False, indent=2, default=_json_default))
        return 0

    completed = load_completed(jsonl) if args.resume else set()
    if not args.resume and jsonl.exists():
        jsonl.unlink()
    for i, row in enumerate(sample, 1):
        hid = str(row["gtow_hand_id"])
        if hid in completed:
            print(f"[{i}/{len(sample)}] {hid[:8]} resume-skip")
            continue
        print(f"[{i}/{len(sample)}] {hid[:8]} {row.get('sample_reason')}", flush=True)
        detail = load_archived_detail(row.get("raw_path"))
        detail_source = "archive"
        if detail is None:
            detail = hand_detail(hid)
            detail_source = "api"
        if detail is None:
            result = {
                "gtow_hand_id": hid, "sample_reason": row.get("sample_reason"),
                "sample_strata": row.get("sample_strata"), "error": "detail_unavailable",
                "decisions": [],
            }
        else:
            try:
                result = compare_hand(row, detail)
                result.update({
                    "sample_reason": row.get("sample_reason"),
                    "sample_strata": row.get("sample_strata"),
                    "detail_source": detail_source,
                    "checked_at": datetime.now(timezone.utc).isoformat(),
                })
            except Exception as exc:
                result = {
                    "gtow_hand_id": hid, "sample_reason": row.get("sample_reason"),
                    "sample_strata": row.get("sample_strata"),
                    "detail_source": detail_source, "error": f"{type(exc).__name__}: {exc}",
                    "decisions": [],
                }
        append_result(jsonl, result)
    results = read_results(jsonl)
    report = render_report(results)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(report)
    print(report)
    print(f"JSONL: {jsonl}\nReport: {report_path}")
    return 1 if any(r.get("error") for r in results) else 0


def parse_args():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--sample-size", type=int, default=30)
    ap.add_argument("--seed", type=int, default=20260713)
    ap.add_argument("--hand-id", action="append", default=[])
    ap.add_argument("--output-dir", default=str(DEFAULT_OUTPUT))
    ap.add_argument("--resume", action=argparse.BooleanOptionalAction, default=True)
    ap.add_argument("--dry-run", action="store_true")
    return ap.parse_args()


if __name__ == "__main__":
    raise SystemExit(asyncio.run(amain(parse_args())))
