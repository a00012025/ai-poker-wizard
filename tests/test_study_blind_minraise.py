"""A six-blind raise/call example must retain a real BB shove and zero SB folds."""

import json
from copy import deepcopy
from pathlib import Path

import pytest

from src.study.blind_minraise import BACK, PRICE, profile


@pytest.fixture(scope="module")
def nodes():
    return {
        key: node
        for name in ("depths", "blinds", "branches")
        for key, node in json.loads(Path(f"cloudflare/study/{name}.json").read_bytes()).items()
        if key.startswith("c6-") or key in (PRICE, BACK)
    }


def test_the_range_seen_by_22_is_not_the_set_of_hands_that_open_shoved(nodes):
    facing, calls = profile(nodes)
    assert calls["75s"] == .375
    assert calls["22"] == 0
    assert sum(1 for value in calls.values() if value) == 8
    assert facing.shoves["75s"] == 0
    assert facing.shoves["K7o"] == pytest.approx(1)
    assert len(facing.folds) == 6
    assert facing.pot - nodes[BACK]["pot"] == 4


def test_a_profitable_fold_for_sb_cannot_be_counted_as_a_showdown(nodes):
    answer = deepcopy(nodes[BACK])
    answer["hands"]["92s"]["freq"] = [.01, .99]
    with pytest.raises(ValueError):
        profile({**nodes, BACK: answer})


def test_the_fixed_matchup_must_be_part_of_the_big_blind_shove(nodes):
    price = deepcopy(nodes[PRICE])
    price["hands"]["AKo"]["freq"] = [0, 1, 0]
    with pytest.raises(ValueError, match="AKo"):
        profile({**nodes, PRICE: price})
