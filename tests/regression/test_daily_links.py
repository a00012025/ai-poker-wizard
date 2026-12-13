from urllib.parse import parse_qsl, urlsplit

import pytest

from src.training.daily_links import daily_link


def settings(node, cycle=1):
    link, scope = daily_link(node, cycle, user_id=745)
    params = dict(parse_qsl(urlsplit(link).query))
    assert scope and params["fh_trainer_session"] == "50"
    assert ("With Limp" if params["gmff_variant"] == "with_limps" else "No Limp") in scope
    return params


def test_limp_mixes_depths_but_only_bb_facing_sb():
    from src.training.daily_links import is_custom, variant_count
    assert variant_count("limp") == 1 and not is_custom("limp")
    p = settings("limp")
    assert p["fh_start_spot"] == "preflop" and p["fh_actions"] == "vsLimp"
    assert (p["fh_hero"], p["fh_opponent"]) == ("BB", "SB")
    assert p["gmff_variant"] == "with_limps"
    depths = list(map(float, p["depth_list"].split(",")))
    assert min(depths) < 26 < max(depths)


@pytest.mark.parametrize("node,category,hero", [
    ("rfi", "RFI", "UTG,UTG+1,LJ,HJ,CO,BTN,SB"),
    ("bb", "vsSRP", "BB"),
    ("open", "vsSRP", "UTG+1,LJ,HJ,CO,BTN,SB"),
    ("threebet", "vs3bet", "UTG,UTG+1,LJ,HJ,CO,BTN,SB"),
    ("squeeze", "possibleSqueeze", "LJ,HJ,CO,BTN,SB,BB"),
])
def test_with_limp_mixes_short_and_deep_in_one_drill(node, category, hero):
    from src.training.daily_links import variant_count
    p = settings(node)
    assert p["fh_actions"] == category and p["fh_hero"] == hero
    assert p["gametype"] == "MTTGeneral" and p["gmff_variant"] == "with_limps"
    depths = list(map(float, p["depth_list"].split(",")))
    assert (min(depths), max(depths)) == (10.125, 100.125)
    if node == "bb":
        assert p["fh_opponent"] == "UTG,UTG+1,LJ,HJ,CO,BTN,SB"
    assert variant_count(node) == 1
    assert settings(node, variant_count(node) + 1) == p


def test_short_rfi_excludes_sb_and_deep_stacks():
    p = settings("short_rfi")
    assert p["fh_hero"] == "UTG,UTG+1,LJ,HJ,CO,BTN"
    assert p["gametype"] == "MTTMRonlyGeneral"
    assert max(map(float, p["depth_list"].split(","))) == 25.125
