"""Exercise the actual GTOW filters, including seat exclusions and protocol casing."""
from urllib.parse import parse_qsl, urlsplit

import pytest

from src.training.daily_flop import flop_link

FIELD = "UTG,UTG+1,LJ,HJ,CO,BTN"
EARLY = "UTG,UTG+1,LJ,HJ,CO"
LATE = "UTG+1,LJ,HJ,CO,BTN"


@pytest.mark.parametrize("node,hero,opponent,position,pots", [
    ("ip_blinds", FIELD, "SB,BB", "IP", "SRP"),
    ("blinds_ip", "SB,BB", FIELD, "OOP", "SRP"),
    ("oop_field", EARLY, LATE, "OOP", "SRP"),
    ("ip_field", LATE, EARLY, "IP", "SRP"),
    ("bvb", "SB,BB", "SB,BB", None, "SRP,limp,iso"),
    ("three_ip", None, None, "IP", "3bet"),
    ("three_oop", None, None, "OOP", "3bet"),
])
def test_broad_flop_filters(node, hero, opponent, position, pots):
    url, scope = flop_link(node)
    p = dict(parse_qsl(urlsplit(url).query))
    assert p["fh_start_spot"] == "flop" and p["fh_trainer_session"] == "50"
    assert p["fh_trainer_mode"] == "stop_end_of_street"
    assert (p.get("fh_hero"), p.get("fh_opponent")) == (hero, opponent)
    assert p.get("fh_rel_positions") == position and p["fh_actions"] == pots
    assert p["gametype"] == "MTTGeneral" and p["gmff_variant"] == "with_limps"
    depths = [20, 25, 30, 35, 40, 50, 60, 80, 100]
    if pots != "3bet":
        depths = [10, 12, 14, 17] + depths
    assert p["depth_list"].split(",") == [f"{d}.125" for d in depths]
    assert f"{depths[0]}–100bb" in scope and "With Limp" in scope


@pytest.mark.parametrize("node", ["three_ip", "bvb"])
def test_second_visit_mixes_medium_depths_and_keeps_spot(node):
    from src.training.daily_links import daily_link

    original, _ = daily_link(node, 1, user_id=7)
    second, scope = daily_link(node, 2, user_id=7)
    assert daily_link(node, 3, user_id=7)[0] == original
    p = dict(parse_qsl(urlsplit(original).query))
    q = dict(parse_qsl(urlsplit(second).query))
    assert q["depth_list"] == "30.125,35.125,40.125,50.125"
    assert q["depth"] in q["depth_list"].split(",")
    assert "30–50bb" in scope
    assert q == dict(p, depth_list=q["depth_list"], depth=q["depth"])


def test_cycle_provisions_both_flop_and_current_turn_visits():
    from src.training.daily_session import library

    for cycle, expected in ((1, {1, 2}), (2, {3, 4}), (3, {1, 2})):
        items = library(cycle)
        assert {v for n, v in items if n == "turn_xrc"} == expected
        assert {v for n, v in items if n == "three_oop"} == {1, 2}
        assert len(items) == len(set(items))


def test_mixed_flop_covers_both_pots_without_restricting_seats():
    from src.training.daily_links import daily_link

    url, scope = daily_link("mixed_flop", 1, user_id=7)
    params = dict(parse_qsl(urlsplit(url).query))
    assert params["fh_start_spot"] == "flop"
    assert params["fh_actions"] == "SRP,3bet"
    assert not {"fh_hero", "fh_opponent", "fh_rel_positions"}.intersection(params)
    assert params["depth_list"].split(",")[0] == "20.125"
    assert "20–100bb" in scope
