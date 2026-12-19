"""Replay /today snapshots with pytest -m gtow and the owner's solver cache."""
from urllib.parse import parse_qsl, urlsplit

import pytest

from src.gtow.api import get_spot_solution
from src.solver.strategy import HANDS_169
from src.training.daily_links import preflop_link
from src.training.daily_ranges import PURE_FOLDS, training_groups
from src.training.drill_shortcut_ranges import SEATS

pytestmark = [pytest.mark.gtow, pytest.mark.integration]


def _actions(gametype, depth, line):
    solution = get_spot_solution(gametype=gametype, depth=depth, preflop_actions=line)
    assert solution and solution["action_solutions"], (depth, line)
    seat = len(line.split("-")) if line else 0
    assert solution["game"]["active_position"].replace("UTG1", "UTG+1") == SEATS[seat]
    return solution["action_solutions"]


def _decisions(params, depth):
    heroes = params["fh_hero"].split(",")
    tree = params["gametype"]
    if params["fh_actions"] == "RFI":
        for hero in heroes:
            yield _actions(tree, depth, "-".join(["F"] * SEATS.index(hero)))
        return

    assert params["fh_actions"] == "vsSRP"
    for opener in params["fh_opponent"].split(","):
        prefix = ["F"] * SEATS.index(opener)
        for move in _actions(tree, depth, "-".join(prefix)):
            code = move["action"]["code"]
            if not code.startswith("R") or not any(move["strategy"]):
                continue
            for hero in heroes:
                gap = SEATS.index(hero) - len(prefix) - 1
                if gap >= 0:
                    yield _actions(tree, depth, "-".join(prefix + [code] + ["F"] * gap))


def _continues(actions):
    return {hand for action in actions if action["action"]["code"] != "F"
            for hand, freq in zip(HANDS_169, action["strategy"], strict=True) if freq > 0}


@pytest.mark.parametrize("node", ["rfi", "short_rfi", "open", "bb"])
def test_daily_solver_ranges(node):
    params = dict(parse_qsl(urlsplit(preflop_link(node)[0]).query))
    continues = set()
    for depth in params["depth_list"].split(","):
        for actions in _decisions(params, float(depth)):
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
