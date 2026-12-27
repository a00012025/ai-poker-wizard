"""Verify the displayed QT5 excerpts from two offline, zero-check BB flops.

Set STUDY_CHECK_POINTS to the local points directory used by study_check_reach.
"""

import json
import os
from math import fsum
from pathlib import Path
from subprocess import check_output

import pytest

from scripts.study_equity import _cache_path, enumerate_showdown
from src.solver.strategy import _player_info, normalize_hand_name
from src.study.check_reach import _excluded
from src.study.equity import _legal_combos
from src.study.report_files import load_report


STUDY = Path("cloudflare/study")
ROUTE = "17/3bet/UTG/BB"


def _figures(raw, board):
    bb = list(_legal_combos(_player_info(raw, "BB"), board))
    utg = [
        [c, w]
        for _, c, w, _ in _legal_combos(_player_info(raw, "UTG"), board)
        if c in ("9h9c", "KsJs")
    ]
    assert len(utg) == 2
    menu = raw["action_solutions"]
    small = next(a["strategy"] for a in menu if float(a["action"]["betsize"]) == 3.25)
    jam = next(a["strategy"] for a in menu if a["action"]["allin"])

    def shares(policy):
        live = [[c, w * policy[i]] for i, c, w, _ in bb if policy[i] > 0]
        result = enumerate_showdown({"board": board, "players": {"UTG": utg, "BB": live}})
        return {h: round(100 * v, 2) for h, v in result["UTG"]["hands"].items()}

    if board == "QhTh5h":
        return {"small": shares(small)}

    def combos(hand):
        return [(i, w) for i, c, w, _ in bb if hand in (c, normalize_hand_name(c))]

    def mass(hand):
        return fsum(w * jam[i] for i, w in combos(hand))

    def rate(hand):
        return round(100 * mass(hand) / fsum(w for _, w in combos(hand)), 2)

    total = fsum(w * jam[i] for i, _, w, _ in bb)
    return {
        "jamRate": {h: rate(h) for h in ("55", "AA", "AKs", "Q8o", "Qd8c", "Qd8h")},
        "jamShare": {h: round(100 * mass(h) / total, 2) for h in ("Q8o", "AKs")},
        "all": shares([1] * 1326),
        "small": shares(small),
        "shove": shares(jam),
    }


@pytest.mark.integration
@pytest.mark.gtow
@pytest.mark.skipif(not os.getenv("STUDY_CHECK_POINTS"), reason="private OOP solutions")
def test_seventeen_bb_checkless_qt5_replays_prices_and_blocker_adjusted_shares():
    points = Path(os.environ["STUDY_CHECK_POINTS"])
    report = load_report(STUDY / "report-checks.json")[ROUTE]
    match = next(
        m
        for m in load_report(STUDY / "matchups.json")
        if m["depth"] == 17 and m["line"] == report["line"]
    )
    module = "./cloudflare/study/content/flop/ring-three-checked.js"
    examples = json.loads(
        check_output(
            [
                "node",
                "--input-type=module",
                "-e",
                f"import {{qtFive}} from '{module}';process.stdout.write(JSON.stringify(qtFive))",
            ]
        )
    )
    assert set(examples) == {"QhTh5d", "QhTh5h"}
    raw = None

    def load(**params):
        nonlocal raw
        entry = load_report(_cache_path(points, params))
        assert entry["params"] == params and entry["is_null"] is False
        raw = entry["response"]
        return raw

    for board, example in examples.items():
        reference = next(e for e in report["excluded"] if e["board"] == board)
        assert _excluded(match, ["BB", "UTG"], board, load) == reference
        assert _figures(raw, board) == example
