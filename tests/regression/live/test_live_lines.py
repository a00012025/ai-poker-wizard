import json

import pytest

from src.training.live_lines import group_live_lines
from .examples import parsed_hand, _street


def squeeze(hid, response="F", loss=1, size=9, **fields):
    hand = parsed_hand(30, "HJ", "AdQd", f"R2-F-F-C-F-F-F-R{size}-{response}-F")
    return dict(gtow_hand_id=hid, parsed_json=json.dumps(hand), street="preflop",
                decision_idx=1, spot_category="vsSqueeze", spot_leaf="MPflat_vsSqueeze_vBB_IP",
                confidence=.9, ev_loss_bb=loss, **fields)


def test_rank_squeeze_responses_and_keep_exact_training_lines():
    a = squeeze("a", loss=.25)
    b = squeeze("b", loss=.25, size=8)
    c = squeeze("c", "C", loss=1.5)
    d = squeeze("d", "R20")
    topics = group_live_lines([a, b, a, c, d])
    assert [(t["total_ev_loss_bb"], t["n"]) for t in topics] == [(1.5, 1), (1, 1), (.5, 2)]
    assert [line["decisions"] for line in topics[2]["lines"]] == [[a], [b]]
    assert "UTG F" in topics[2]["lines"][0]["label"]
    assert "HJ ?" in topics[2]["lines"][0]["label"]


@pytest.mark.parametrize("change", [
    {"confidence": .79}, {"excluded": True}, {"discarded": True}, {"limp_origin": True},
    {"ev_loss_bb": None}, {"ev_loss_bb": .09}, {"source": "online"}, {"decision_idx": 2},
])
def test_ineligible_decisions_do_not_promote_a_pattern(change):
    assert not group_live_lines([squeeze("a", loss=.45), {**squeeze("b"), **change}])


def test_postflop_separates_board_and_depth_but_ignores_future_actions():
    def row(hid, depth=30, flop="AhKd6c", response="C"):
        hand = parsed_hand(depth, "BB", "AdQd", "R2-F-F-F-F-F-F-C",
                           _street(flop, ("BB", "X"), ("UTG", "R2"), ("BB", response)))
        return {**squeeze(hid), "street": "flop", "spot_category": "flop",
                "spot_leaf": "flop:SRP:BBvEP:OOP:vs_bet", "parsed_json": hand}

    rows = [row("a"), row("b", response="F"), row("c", depth=25), row("d", flop="JhKd6c")]
    topic, = group_live_lines(rows)
    assert [len(line["decisions"]) for line in topic["lines"]] == [2, 1, 1]
    assert "AhKd6c" in topic["lines"][0]["label"]


def test_icm_has_a_separate_topic_even_when_three_chip_ev_topics_rank_higher():
    icm = squeeze("icm", loss=.436, strategy_context="icm")
    fallback = squeeze("fallback", loss=5, strategy_context="chipev",
                       approx_flags=["icm_unavailable_chipev"])
    rows = [fallback, squeeze("call", "C", 4), squeeze("raise", "R20", 3), icm]
    topics = group_live_lines(rows)
    assert [topic["total_ev_loss_bb"] for topic in topics] == [5, 4, 3, .436]
    assert "chipEV" in topics[0]["label"]
    assert "ICM" in topics[-1]["label"]
    assert "複習" in topics[-1]["label"]
    assert topics[-1]["lines"][0]["decisions"] == [icm]


def test_different_positions_share_topic_but_not_training_line():
    a = squeeze("a", loss=.3)
    b = squeeze("b", loss=.3)
    b["parsed_json"] = parsed_hand(30, "CO", "AdQd", "F-F-R2-F-C-R7-F-F-F-C")
    topic, = group_live_lines([a, b])
    assert topic["n"] == 2
    assert len(topic["lines"]) == 2


def test_only_highest_icm_topic_is_selected_and_fallback_is_separate():
    first = squeeze("a", loss=.16, strategy_context="icm")
    fallback = squeeze("b", loss=.45, strategy_context="chipev",
                       approx_flags=["icm_unavailable_chipev"])
    other = squeeze("c", "C", loss=.12, strategy_context="icm")
    topic, = group_live_lines([first, fallback, other])
    assert topic["lines"][0]["decisions"] == [first]
