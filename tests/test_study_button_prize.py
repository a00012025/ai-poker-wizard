"""Offline checks without publishing the other tables or requiring their cache."""

import json
from itertools import permutations
from math import fsum
from pathlib import Path

import pytest

FILE = Path("cloudflare/study/content/icm/button-prize-stages.json")
CUTOFFS = [150, 100, 27, 8, 3, 1]


def test_each_terminal_distribution_matches_its_blind_and_price():
    # Independent 152-player check by inverse DFT of the number finishing
    # behind BTN, integrated over log time. Entries are probabilities.
    examples = {
        "SB": [
            ([10, 18, 15], 0.99115727004, 0.51108754861),
            ([18, 10, 15], 0.99963338397, 0.72447803769),
            ([26, 2, 15], 0.99998686867, 0.84593156306),
            ([0, 28, 15], 0, 0),
            ([13, 15, 15], 0.99742607494, 0.60554250267),
        ],
        "BB": [
            ([10, 13.5, 19.5], 0.99116344531, 0.51117074752),
            ([18, 13.5, 11.5], 0.99963164780, 0.72439107387),
            ([25.5, 13.5, 4], 0.99997937952, 0.83986019700),
            ([0, 13.5, 29.5], 0, 0),
            ([12.75, 13.5, 16.75], 0.99715511678, 0.59845506398),
        ],
    }
    report = json.loads(FILE.read_bytes())
    assert set(report) == examples.keys()
    for seat, rows in examples.items():
        assert set(report[seat]) == set("fswlt")
        for code, (end, top150, hundred) in zip("fswlt", rows, strict=True):
            item = report[seat][code]
            assert set(item) == {"end", "top"}
            assert item["end"] == end
            assert set(item["top"]) == set(map(str, CUTOFFS))
            p = [item["top"][str(k)] for k in CUTOFFS]
            assert 1 >= p[0] >= p[1] >= p[2] >= p[3] >= p[4] >= p[5] >= 0
            assert p[:2] == pytest.approx([top150, hundred], abs=1e-11)
            assert p[5] == pytest.approx(end[0] / 3041, abs=1e-12)
    assert [report["BB"]["t"]["top"][str(k)] for k in (27, 8, 3)] == pytest.approx(
        [0.12425050064, 0.03438863993, 0.01266789517], abs=1e-11
    )


def test_small_fields_match_successive_icm_selection_including_tied_stacks():
    from src.study.button_prize import stage_odds

    common = [5, 9, 11]
    endings = [[7, 4, 4], [1, 3, 11], [4, 4, 7], [0, 12, 3]]
    cutoffs = [1, 2, 3, 4, 5]
    for end, probs in zip(endings, stage_odds(common, endings, cutoffs), strict=True):
        stacks = end + common
        for k, p in zip(cutoffs, probs, strict=True):
            exact = []
            for order in permutations(range(len(stacks)), k):
                if 0 not in order:
                    continue
                total, weight = sum(stacks), 1
                for i in order:
                    weight *= stacks[i] / total
                    total -= stacks[i]
                exact.append(weight)
            assert p == pytest.approx(fsum(exact), abs=1e-13)


def test_all_cutoffs_for_152_equal_stacks():
    from src.study.button_prize import stage_odds

    odds = stage_odds([20] * 149, [[20, 20, 20]], CUTOFFS)
    assert odds[0] == pytest.approx([k / 152 for k in CUTOFFS], abs=1e-13)


def catalog():
    seats = [24.125, 18.125, 22.125, 50.125, 4.125, 12.125, 14.125, 16.125]
    return [
        {
            "name": "MTTGeneral_ICM8m1000PTBUBBLE152PT",
            "players": 8,
            "info": {
                "tournament_players": 1000,
                "players_remaining": 152,
                "ante": 0.125,
            },
            "game_modes": [
                {
                    "id": 11618,
                    "is_subscribed": True,
                    "stacks": seats,
                    "info": {
                        "stacks_type": "ASYMMETRIC_FAR",
                        "all_stacks": [20] * 144 + seats,
                    },
                }
            ],
        }
    ]


def test_shared_field_uses_all_antes_and_unchanged_outside_stacks():
    from src.study.button_prize import study

    published = json.loads(FILE.read_bytes())
    report = study(catalog())
    for seat, rows in report.items():
        for code, record in rows.items():
            assert record["end"] == published[seat][code]["end"]
            assert record["top"]["1"] == pytest.approx(
                record["end"][0] / 3041, abs=1e-12
            )
    assert report["SB"]["f"]["top"]["150"] != published["SB"]["f"]["top"]["150"]


@pytest.mark.parametrize(
    "wrong", ["seat", "count", "table", "ante", "duplicate", "nonfinite", "missing"]
)
def test_never_substitute_a_partial_field_or_different_table(wrong):
    from src.study.button_prize import study

    modes = catalog()
    family = modes[0]
    mode = family["game_modes"][0]
    if wrong == "seat":
        mode["info"]["all_stacks"][-1] = 16
    elif wrong == "count":
        mode["info"]["all_stacks"].pop()
    elif wrong == "table":
        mode["stacks"].reverse()
    elif wrong == "ante":
        family["info"]["ante"] = 0
    elif wrong == "missing":
        mode["is_subscribed"] = False
    elif wrong == "nonfinite":
        mode["info"]["all_stacks"][0] = float("nan")
    else:
        family["game_modes"].append(mode)
    with pytest.raises(ValueError):
        study(modes)
