#!/usr/bin/env python3
"""Evaluate local hero recognition against paired PokerCraft labels.

    python scripts/ocr_hero_loc_bench.py run LABEL [N]   # raw classifier
    python scripts/ocr_hero_loc_bench.py runf LABEL [N]  # full local pipeline
    python scripts/ocr_hero_loc_bench.py cmp OLD NEW
    python scripts/ocr_hero_loc_bench.py live [N]        # unlabelled DB sample

For the full image regression gate see verify-ocr-no-regression.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import json
import os

import cv2
import numpy as np
from dotenv import load_dotenv

load_dotenv()

from src.ocr.classifier.infer import CardClassifier
from src.ocr.hero_cards import (
    HERO_RELOCATE_CONF as RELOCATE_CONF,
    _find_hero_cards,
    trim_hero_crops,
    hero_crop_candidates,
)
from src.ocr.region_detector import detect_regions

EVAL = Path("data/_ocr_loc_eval")
GT_PATH = "data/pokercraft_corpus/ground_truth/ground_truth.jsonl"
IMG_DIR = Path("data/hand_images/img")

_RANK = {r: i for i, r in enumerate("23456789TJQKA")}
_SUIT = {s: i for i, s in enumerate("cdhs")}


def _canon(s: str) -> tuple:
    s = (s or "").replace(" ", "")
    cards = [s[i:i + 2] for i in range(0, len(s) - 1, 2)]
    return tuple(sorted(cards, key=lambda c: (_RANK.get(c[0], -1), _SUIT.get(c[1], -1))))


def _load_gt() -> dict:
    gt = {}
    for line in open(GT_PATH):
        d = json.loads(line)
        g = d.get("ground_truth", d)
        if g.get("hero_hand"):
            gt[d["hand_id"]] = g["hero_hand"]
    return gt


def _raw_read(img, regions, clf):
    """Compare the first crop and best gated retry without corner OCR."""
    best = ("", 0.0)
    initial = 0.0
    for index, crops in enumerate(hero_crop_candidates(
        regions["table"], img, regions.get("divider_y")
    )):
        if not crops:
            continue
        details = clf.classify_batch_detailed_tta(trim_hero_crops(crops))
        confidence = min(d["conf"] for d in details)
        if index == 0:
            initial = confidence
        if index == 0 or confidence > best[1]:
            best = "".join(f"{d['rank']}{d['suit']}" for d in details), confidence
        if confidence >= RELOCATE_CONF:
            break
    return *best, initial


def run(label: str, n: int, *, full: bool) -> None:
    EVAL.mkdir(parents=True, exist_ok=True)
    gt = _load_gt()
    clf = CardClassifier()
    paired = sorted(p for p in IMG_DIR.glob("*.png") if p.stem in gt)
    if n and len(paired) > n:
        paired = paired[::max(1, len(paired) // n)][:n]
    out = open(EVAL / f"{label}.jsonl", "w")
    correct = correct_emit = low = nocrop = 0
    for i, p in enumerate(paired):
        img = cv2.imread(str(p))
        regions = detect_regions(img) if img is not None else None
        if not regions:
            cards, conf = "", 0.0
        elif full:
            pair, conf, _, _ = _find_hero_cards(regions["table"], img, regions.get("divider_y"))
            cards = "".join(pair)
        else:
            cards, conf, _ = _raw_read(img, regions, clf)
        ok = bool(cards) and _canon(cards) == _canon(gt[p.stem])
        out.write(json.dumps({"hand_id": p.stem, "gt": gt[p.stem],
                              "cards": cards, "conf": round(conf, 3), "ok": ok}) + "\n")
        if not cards:
            nocrop += 1
        if ok:
            correct += 1
            if conf >= RELOCATE_CONF:
                correct_emit += 1
        if conf < RELOCATE_CONF:
            low += 1
        if (i + 1) % 500 == 0:
            print(f"  {i+1}/{len(paired)} ...", flush=True)
    out.close()
    tot = len(paired)
    print(f"\n[{label}] n={tot}")
    print(f"  hero_hand correct:                 {correct} ({100*correct/tot:.1f}%)")
    print(f"  correct & conf>={RELOCATE_CONF} (local emit): {correct_emit} ({100*correct_emit/tot:.1f}%)")
    print(f"  conf<{RELOCATE_CONF} (blocking OpenAI):       {low} ({100*low/tot:.1f}%)")
    print(f"  no crop located:                   {nocrop} ({100*nocrop/tot:.1f}%)")


def cmp(a: str, b: str) -> None:
    ra = {r["hand_id"]: r for r in (json.loads(x) for x in open(EVAL / f"{a}.jsonl"))}
    rb = {r["hand_id"]: r for r in (json.loads(x) for x in open(EVAL / f"{b}.jsonl"))}
    keys = sorted(set(ra) & set(rb))
    fixed = [k for k in keys if not ra[k]["ok"] and rb[k]["ok"]]
    regr = [k for k in keys if ra[k]["ok"] and not rb[k]["ok"]]
    print(f"compare {a} -> {b}  ({len(keys)} hands)")
    print(f"  {a} correct: {sum(r['ok'] for r in ra.values())}")
    print(f"  {b} correct: {sum(r['ok'] for r in rb.values())}")
    print(f"  FIXED   (wrong->right): {len(fixed)}")
    print(f"  REGRESS (right->wrong): {len(regr)}   <-- must be 0 to ship")
    for k in regr[:20]:
        print(f"    REGRESS {k}: gt={ra[k]['gt']}  {a}={ra[k]['cards']}({ra[k]['conf']})  "
              f"{b}={rb[k]['cards']}({rb[k]['conf']})")


def live(n: int) -> None:
    import asyncio
    import asyncpg

    async def _fetch():
        c = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
        try:
            rows = await c.fetch("SELECT hand_id,image_data FROM analysis_snapshots "
                                 "WHERE image_data IS NOT NULL ORDER BY hand_id DESC "
                                 "LIMIT $1", n)
            return [(r["hand_id"], bytes(r["image_data"])) for r in rows]
        finally:
            await c.close()

    clf = CardClassifier()
    data = asyncio.run(_fetch())
    old_block = new_block = recovered = tot = 0
    for _hid, b in data:
        img = cv2.imdecode(np.frombuffer(b, np.uint8), cv2.IMREAD_COLOR)
        regions = detect_regions(img) if img is not None else None
        if not regions:
            continue
        tot += 1

        _, nc, oc = _raw_read(img, regions, clf)
        if oc < RELOCATE_CONF:
            old_block += 1
            if nc >= RELOCATE_CONF:
                recovered += 1
        if nc < RELOCATE_CONF:
            new_block += 1
    print(f"\nLIVE Telegram traffic (n={tot})")
    print(f"  OLD blocking-OpenAI (conf<{RELOCATE_CONF}): {old_block} ({100*old_block/tot:.1f}%)")
    print(f"  NEW blocking-OpenAI (conf<{RELOCATE_CONF}): {new_block} ({100*new_block/tot:.1f}%)")
    print(f"  recovered to local emit: {recovered} ({100*recovered/max(1,old_block):.1f}% of old blocks)")


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    mode = sys.argv[1]
    if mode in {"run", "runf"}:
        run(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 0, full=mode == "runf")
    elif mode == "cmp":
        cmp(sys.argv[2], sys.argv[3])
    elif mode == "live":
        live(int(sys.argv[2]) if len(sys.argv) > 2 else 150)
    else:
        print(__doc__)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
