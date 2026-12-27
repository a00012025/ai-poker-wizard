"""A big blind can only call off the remaining 14bb, even against a deeper opener."""

import json
from pathlib import Path

import pytest


@pytest.fixture(scope="module")
def nodes():
    rows = {}
    sources = ("t11601-", "fu-11601-", "k11969-", "response-11969-jam-")
    for name in ("tournament", "further-actions", "knockouts", "lesson-actions"):
        raw = json.loads(Path(f"cloudflare/study/{name}.json").read_bytes())
        rows.update((k, n) for k, n in raw.items() if k.startswith(sources))
    return rows


def test_big_blind_plays_only_the_button_raise_and_six_actual_folds(nodes):
    from src.study.bubble_showdown import short_blind_profile

    case = short_blind_profile(nodes)
    assert case.jam == "t11601-BTN"
    assert case.decision == "t11601-BB-BTN-jam"
    assert case.pot == 31.5
    assert case.late == ["fu-11601-BTN-R15-SB"]
    assert len(case.folds) == 6
    assert case.folds[-1]["A7s"] == 1
    assert case.folds[-1]["A8s"] == 0
    assert case.shoves["88"] == 0
    assert case.shoves["55"] == 1


@pytest.mark.parametrize("key,edit", [
    ("fu-11601-BTN-R15-SB", {"parent": "t11601-CO"}),
    ("t11601-HJ", {"line": ["F-F", "", ""]}),
    ("t11601-BB-BTN-jam", {"pot": 22.5}),
])
def test_another_opener_or_different_price_cannot_supply_the_missing_fold(nodes, key, edit):
    from src.study.bubble_showdown import short_blind_profile

    with pytest.raises(ValueError):
        short_blind_profile({**nodes, key: {**nodes[key], **edit}})


def test_only_the_matched_fifteen_counts_after_the_two_pko_folds(nodes):
    from src.study.bubble_showdown import short_blind_profile

    case = short_blind_profile(nodes, pko=True)
    assert case.jam == "k11969-CO"
    assert case.decision == "k11969-BB-CO-jam"
    assert case.pot == 31.5
    assert case.late == ["response-11969-jam-BTN", "response-11969-jam-SB"]
    assert len(case.folds) == 6
    assert case.shoves["44"] == 1
    assert case.shoves["55"] == pytest.approx(.0001)
    assert case.shoves["66"] == 0


def test_a_pko_showdown_cannot_reuse_folds_from_the_regular_tournament(nodes):
    from src.study.bubble_showdown import short_blind_profile

    with pytest.raises(ValueError):
        short_blind_profile({**nodes, "k11969-HJ": nodes["t11601-HJ"]}, pko=True)
