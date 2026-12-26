"""Paired check-through rates must use exactly the same physical flops."""

import pytest


def test_family_joins_by_suit_orbit_before_multiplying_and_weighting():
    from src.study.check_comparison import common_flows

    # Same two boards: 12 ways to deal AK3, 24 for KQ2. QJ4 and JT5 each
    # have a valid IP report at one depth only, so neither enters this chart.
    first = (
        {"AhKh3d": .6, "KdQh2c": .15, "QdJh4c": .8, "JdTh5c": 0},
        {"AdKd3s": .1, "KsQc2d": .9, "QcJd4h": .95},
    )
    second = (
        {"2sQcKd": .5, "3hAcKc": .2, "QdJh4c": 0, "JdTh5c": .3},
        {"3hKdAd": .5, "QcKs2d": .6, "JsTc5d": .3},
    )
    result = common_flows(first, second)
    data = result["broad"]
    assert (data["n"], data["count"]) == (2, 36)
    assert result["all"]["rates"] == data["rates"]
    assert data["rates"] == [
        {"lead": 70, "ip": 36.666667, "after": 19},
        {"lead": 60, "ip": 43.333333, "after": 16.666667},
    ]
    low, high = data["examples"]
    assert low["board"] == "AhKh3d"
    assert high == {"board": "KdQh2c", "oop": [15, 50], "ip": [90, 60]}


def test_mislabelled_or_unrelated_flops_cannot_be_treated_as_zeroes():
    from src.study.check_comparison import common_flows

    shared = ({"AhKh3d": .5}, {"AcKc3s": .5})
    for other in [
        ({"AhKh3d": .5, "AdKd3c": .5}, shared[1]),
        ({"AhKh3d": .5}, {"AcKc3s": .5, "KdQh2c": .6}),
        ({"KdQh2c": .5}, {"KdQh2c": .6}),
    ]:
        with pytest.raises(ValueError):
            common_flows(shared, other)
