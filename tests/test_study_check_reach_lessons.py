"""Replay only the teaching excerpts from locally checked 50bb OOP solutions.

STUDY_CHECK_POINTS should be the same --points-dir used by study_check_reach.
Run this along with the public lesson chart tests when updating the excerpts.
"""

import json
import os
from math import fsum
from pathlib import Path
from subprocess import check_output

import pytest

from scripts.study_equity import _cache_path
from src.study.report_files import load_report
from src.solver.strategy import _player_info, normalize_hand_name
from src.study.check_reach import _excluded
from src.study.equity import _legal_combos

STUDY = Path("cloudflare/study")


def _figures(raw, bb, hand):
    game = raw["game"]
    actor = _player_info(raw, game["active_position"])
    deals = [
        (index, weight)
        for index, combo, weight, _ in _legal_combos(actor, game["board"])
        if hand in (combo, normalize_hand_name(combo))
    ]
    weight = fsum(n for _, n in deals)
    assert weight > 0

    def mean(values):
        return fsum(n * values[i] for i, n in deals) / weight

    menu = raw["action_solutions"]
    big = next(a for a in menu if float(a["action"]["betsize"]) == bb)
    small = max(
        (
            a
            for a in menu
            if a["total_frequency"] and float(a["action"]["betsize"]) < bb
        ),
        key=lambda a: float(a["action"]["betsize"]),
    )
    check = next(a for a in menu if a["action"]["code"] == "X")
    jam = next(a for a in menu if a["action"]["allin"])
    return {
        "mass": round(weight, 3),
        "eq": round(100 * mean(actor["hand_eqs"]), 2),
        "big": round(100 * mean(big["strategy"]), 2),
        "ev": [round(mean(a["evs"]), 3) for a in (check, small, big, jam)],
    }


@pytest.mark.integration
@pytest.mark.skipif(not os.getenv("STUDY_CHECK_POINTS"), reason="private OOP solutions")
def test_zero_check_lesson_excerpts_replay_the_selected_sizes_and_hands():
    points = Path(os.environ["STUDY_CHECK_POINTS"])
    checks = load_report(STUDY / "report-checks.json")
    lines = {m["line"]: m for m in load_report(STUDY / "matchups.json") if m["depth"] == 50}
    examples = json.loads(
        check_output(
            [
                "node",
                "--input-type=module",
                "-e",
                (
                    "import {samples} from './cloudflare/study/content/flop/check-reach-hands.js';"
                    "process.stdout.write(JSON.stringify(samples))"
                ),
            ]
        )
    )
    assert len(examples) == 13
    raw = None

    def load(**params):
        nonlocal raw
        entry = load_report(_cache_path(points, params))
        assert entry["is_null"] is False
        raw = entry["response"]
        return raw

    for board, sample in examples.items():
        report = checks[sample["route"]]
        expected = next(e for e in report["excluded"] if e["board"] == board)
        seats = [report["oop"], report["actor"]]
        assert _excluded(lines[report["line"]], seats, board, load) == expected
        for hand, displayed in sample["hands"].items():
            exact = _figures(raw, sample["price"], hand)
            assert displayed == {k: exact[k] for k in displayed}, (board, hand)
