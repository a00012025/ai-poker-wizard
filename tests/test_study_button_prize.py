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
    endings = [[7, 4, 4], [1, 3, 11], [4, 4, 7], [0, 12, 3], [12, 3, 0]]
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

def test_two_blinds_cannot_both_disappear_in_one_heads_up_finish():
    from src.study.button_prize import stage_odds

    with pytest.raises(ValueError, match="blind ending"):
        stage_odds([12, 6], [[13, 0, 0]], [1, 2])


def symmetric_catalog():
    tables = []
    for tid, stage, left in [(9634, "PCT25", 250), (11571, "BUBBLE152PT", 152)]:
        family = catalog()[0]
        family["name"] = "MTTGeneral_ICM8m1000PT" + stage
        family["info"]["players_remaining"] = left
        family["info"]["tournament_data"] = {"tournament_structure": {"id": "same"}}
        mode = family["game_modes"][0]
        mode.update(id=tid, stacks=[20.125] * 8)
        mode["info"].update(stacks_type="SYMMETRIC", all_stacks=[20] * (left - 8) + mode["stacks"])
        tables.append(family)
    return tables


def test_button_response_conserves_post_ante_chips_and_excludes_eliminated_blind():
    from src.study.button_prize import symmetric_race

    study = symmetric_race(symmetric_catalog())
    for stage, left in [("PCT25", 250), ("BUBBLE152PT", 152)]:
        field = study[stage]
        for key, ends in {
            "fold": [18, 19.5, 23.5], "win": [41.5, 19.5, 0],
            "split": [20.75, 19.5, 20.75], "loss": [0, 19.5, 41.5],
        }.items():
            assert field[key]["end"] == ends
            top = field[key]["top"]
            assert top["1"] == pytest.approx(ends[0] / (20 * left + 1), abs=1e-12)
            assert 0 <= top["8"] <= top["150"] <= 1
        assert field["win"]["top"]["150"] > field["split"]["top"]["150"] > field["fold"]["top"]["150"]
        assert field["loss"]["top"]["150"] == 0


def test_symmetric_race_never_mixes_two_payout_structures():
    from src.study.button_prize import symmetric_race

    games = symmetric_catalog()
    games[1]["info"]["tournament_data"]["tournament_structure"]["id"] = "another"
    with pytest.raises(ValueError, match="payout"):
        symmetric_race(games)
