#!/usr/bin/env python3
"""Score PokerCraft hands against production parsing or raw local OCR (--local)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import argparse
import asyncio
import json
from concurrent.futures import ProcessPoolExecutor
from contextlib import nullcontext
from multiprocessing import get_context

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from src.ocr.comparison import compare


def _local(path):
    from src.ocr.n8_parser import parse_n8_screenshot
    result = parse_n8_screenshot(path.read_bytes())
    return result.get("hand"), result.get("confidence", 0), result.get("card_confidence", 0)


async def _parse(image_bytes: bytes):
    from src.poker_session import PokerSession
    sess = PokerSession(db=None)
    acc = {}
    hand = await sess._parse_hand_from_image(
        0, image_bytes, "image/png", user_text="", usage_acc=acc)
    if hand:
        hand.pop("possible_ft", None)
        hand.pop("__ocr_conf__", None)
    return hand


async def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--images")
    ap.add_argument("--ground-truth")
    ap.add_argument("--local", action="store_true", help="Score raw OCR without external calls")
    ap.add_argument("--split", type=Path)
    ap.add_argument("--bucket", default="test")
    ap.add_argument("--out", default="data/benchmark")
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--concurrency", type=int, default=4)
    args = ap.parse_args()
    if not args.local and not (args.images and args.ground_truth):
        ap.error("Production scoring requires --images and --ground-truth")
    if args.concurrency < 1:
        ap.error("--concurrency must be positive")
    if args.bucket.startswith("production_"):
        args.images = args.images or "data/cards_v2/production_v1/images"
        args.ground_truth = args.ground_truth or "data/cards_v2/production_v1/gt.jsonl"
        args.split = args.split or Path("data/splits/production_v1.json")
    ids = set(json.loads(args.split.read_text())[args.bucket]) if args.split else None

    gt = {}
    with open(args.ground_truth or "data/pokercraft_corpus/ground_truth/ground_truth.jsonl", encoding="utf-8") as fh:
        for line in fh:
            o = json.loads(line)
            gt[o["hand_id"]] = o["ground_truth"]

    imgs = sorted(Path(args.images or "data/hand_images/img").glob("*.png"))
    pairs = [(p, gt[p.stem]) for p in imgs if p.stem in gt and (ids is None or p.stem in ids)]
    if args.limit:
        pairs = pairs[: args.limit]
    if not pairs:
        sys.exit("No image/ground-truth pairs found.")
    print(f"[benchmark] {len(pairs)} paired hands "
          f"({len(imgs)} images, {len(gt)} GT rows)")

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    pool = (ProcessPoolExecutor(args.concurrency, mp_context=get_context("spawn"))
            if args.local and args.concurrency > 1 else nullcontext())

    sem = asyncio.Semaphore(args.concurrency)
    agg = {k: 0 for k in ("hero_hand", "hero_position", "table_size", "board",
                           "preflop_types", "preflop_sized", "effective_bb_tol",
                           "hand_exact", "hand_exact_sized", "critical_error")}
    n = parse_fail = 0
    local_confidences = []

    async def work(path: Path, g: dict):
        nonlocal n, parse_fail
        async with sem:
            try:
                if args.local:
                    if workers is None:
                        parsed, conf, card = _local(path)
                    else:
                        parsed, conf, card = await asyncio.get_running_loop().run_in_executor(workers, _local, path)
                    local_confidences.append((conf, card))
                else:
                    parsed = await _parse(path.read_bytes())
            except Exception as e:  # noqa: BLE001
                parsed = None
                err = f"{type(e).__name__}: {e}"
            else:
                err = None
        n += 1
        if not parsed:
            parse_fail += 1
            diffs.write(json.dumps(
                {"hand_id": path.stem, "parse_failed": True,
                 "error": err}, ensure_ascii=False) + "\n")
            return
        f = compare(parsed, g)
        for k in agg:
            if f[k]:
                agg[k] += 1
        if not f["hand_exact"]:
            diffs.write(json.dumps({
                "hand_id": path.stem,
                "fields": {k: f[k] for k in
                           ("hero_hand", "hero_position", "table_size", "board",
                            "preflop_types", "preflop_sized")},
                "ocr": {k: parsed.get(k) for k in
                        ("hero_hand", "hero_position", "preflop_actions")},
                "gt": {k: g.get(k) for k in
                       ("hero_hand", "hero_position", "preflop_actions")},
            }, ensure_ascii=False) + "\n")
        if n % 25 == 0:
            print(f"  {n}/{len(pairs)}  exact={agg['hand_exact']}  "
                  f"crit_err={agg['critical_error']}  pfail={parse_fail}")

    with pool as workers, (out / "diffs.jsonl").open("w", encoding="utf-8") as diffs:
        await asyncio.gather(*(work(p, g) for p, g in pairs))

    scored = n - parse_fail
    def pct(x):
        return f"{(x / scored * 100):.3f}%" if scored else "n/a"

    summary = {
        "paired": len(pairs), "scored": scored, "parse_failed": parse_fail,
        "hand_exact": agg["hand_exact"], "hand_exact_rate": pct(agg["hand_exact"]),
        "hand_exact_sized_rate": pct(agg["hand_exact_sized"]),
        "critical_error": agg["critical_error"],
        "critical_error_rate": pct(agg["critical_error"]),
        "field_accuracy": {k: pct(agg[k]) for k in
                           ("hero_hand", "hero_position", "table_size", "board",
                            "preflop_types", "preflop_sized",
                            "effective_bb_tol")},
    }
    if local_confidences:
        summary["mean_confidence"] = sum(c for c, _ in local_confidences) / len(local_confidences)
        summary["mean_card_confidence"] = sum(c for _, c in local_confidences) / len(local_confidences)
    (out / "summary.json").write_text(
        json.dumps(summary, indent=2, ensure_ascii=False))
    print("=" * 60)
    print(f"PRECISION (hand-level exact, critical fields): "
          f"{summary['hand_exact_rate']}  "
          f"[{agg['hand_exact']}/{scored}]")
    print(f"  + raise sizes exact            : "
          f"{summary['hand_exact_sized_rate']}")
    print(f"  critical-error rate (hand/board): "
          f"{summary['critical_error_rate']}")
    print(f"  parse failures                 : {parse_fail}")
    print("  field accuracy:")
    for k, v in summary["field_accuracy"].items():
        print(f"    {k:18}: {v}")
    print(f"  diffs -> {out/'diffs.jsonl'}   summary -> {out/'summary.json'}")
    print("=" * 60)
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
