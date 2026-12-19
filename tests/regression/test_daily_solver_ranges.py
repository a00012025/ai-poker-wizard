"""Replay /today snapshots with pytest -m gtow and the owner's solver cache."""
from functools import cache
from urllib.parse import parse_qsl, urlsplit

import pytest

from src.gtow.api import API_BASE, _get_with_retry, get_spot_solution
from src.solver.icm_modes import _load_game_modes
from src.solver.strategy import HANDS_169
from src.training.daily_links import preflop_link
from src.training.daily_ranges import PURE_FOLDS, training_groups
from src.training.drill_shortcut_ranges import SEATS

pytestmark = [pytest.mark.gtow, pytest.mark.integration]


@cache
def _actions(gametype, depth, line, stacks=""):
    args = dict(gametype=gametype, depth=depth, preflop_actions=line, stacks=stacks)
    solution = get_spot_solution(**args)
    if stacks and solution is None:
        # Single-size ChipEV masks ZERO_RANGE. Verify it before skipping a branch.
        response = _get_with_retry(f"{API_BASE}/v4/solutions/spot-solution/", args)
        assert response.status_code == 200 and response.json().get("warning") == "ZERO_RANGE", args
        return []
    if stacks and solution.get("warning") == "ZERO_RANGE":
        return []
    assert solution and solution["action_solutions"], args
    seat = len(line.split("-")) if line else 0
    assert solution["game"]["active_position"].replace("UTG1", "UTG+1") == SEATS[seat]
    return solution["action_solutions"]


def _decisions(params, depth, stacks):
    heroes = params["fh_hero"].split(",")
    tree = params["gametype"]
    if params["fh_actions"] == "RFI":
        for hero in heroes:
            actions = _actions(tree, depth, "-".join(["F"] * SEATS.index(hero)), stacks)
            assert actions
            yield actions
        return

    assert params["fh_actions"] == "vsSRP"
    for opener in params["fh_opponent"].split(","):
        prefix = ["F"] * SEATS.index(opener)
        for move in _actions(tree, depth, "-".join(prefix), stacks):
            code = move["action"]["code"]
            if not code.startswith("R") or not any(move["strategy"]):
                continue
            for index in range(len(prefix) + 1, len(SEATS)):
                if not stacks and SEATS[index] not in heroes:
                    continue
                line = prefix + [code] + ["F"] * (index - len(prefix) - 1)
                actions = _actions(tree, depth, "-".join(line), stacks)
                if not actions:
                    break
                if SEATS[index] in heroes:
                    yield actions


def _continues(actions):
    return {hand for action in actions if action["action"]["code"] != "F"
            for hand, freq in zip(HANDS_169, action["strategy"], strict=True) if freq > 0}


def _trees(params):
    if "average_stack" not in params:
        return [(float(d), "") for d in params["depth_list"].split(",")]
    catalog = next(m for m in _load_game_modes() if m["name"] == params["gametype"])
    trees = [(float(g["depth"]), "-".join(g["stacks"])) for g in catalog["game_modes"]
             if not g["info"].get("hidden")
             and g["info"]["stacks_type"] in params["gmff_stacks_type"].split(",")
             and str(g["info"]["avg_stack"]) in params["average_stack"].split(",")]
    assert (float(params["depth"]), params["stacks"]) in trees
    assert len(trees) == 5 * len(params["average_stack"].split(","))
    return trees


@pytest.mark.parametrize("node", list(PURE_FOLDS))
def test_daily_solver_ranges(node):
    params = dict(parse_qsl(urlsplit(preflop_link(node)[0]).query))
    continues = set()
    for depth, stacks in _trees(params):
        for actions in _decisions(params, depth, stacks):
            continues.update(_continues(actions))
    assert set(HANDS_169) - continues == set(PURE_FOLDS[node])
    assert params["fh_groups"].split(",") == training_groups(continues)


@pytest.mark.parametrize("node,depth,line", [
    ("squeeze", 17.125, "F-F-R2-F-F-C-F"),
    ("bvb_preflop", 20.125, "F-F-F-F-F-F-C"),
])
def test_one_bb_decision_already_covers_the_whole_family_chart(node, depth, line):
    params = dict(parse_qsl(urlsplit(preflop_link(node)[0]).query))
    assert str(depth) in params["depth_list"].split(",") and "BB" in params["fh_hero"].split(",")
    groups = training_groups(_continues(_actions(params["gametype"], depth, line)))
    assert len(groups) == 169
    assert params["fh_groups"].split(",") == groups
