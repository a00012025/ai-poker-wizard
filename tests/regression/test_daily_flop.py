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
