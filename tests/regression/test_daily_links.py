from urllib.parse import parse_qsl, urlsplit

import pytest

from src.training.daily_links import daily_link, is_custom, variant_count

FIELD = "UTG,UTG+1,LJ,HJ,CO,BTN"
SHORT = [10, 12, 14, 17, 20, 25]
DEEP = [30, 35, 40, 50, 60, 80, 100]


@pytest.mark.parametrize("node,actions,hero,opponent,depths", [
    ("rfi", "RFI", FIELD, None, DEEP),
    ("short_rfi", "RFI", FIELD, None, SHORT),
    ("bb", "vsSRP", "BB", FIELD, SHORT + DEEP),
    ("open", "vsSRP", "UTG+1,LJ,HJ,CO,BTN,SB", FIELD, SHORT + DEEP),
    ("threebet", "vs3bet", FIELD, None, SHORT + DEEP),
    ("squeeze", "possibleSqueeze", "LJ,HJ,CO,BTN,SB,BB", None, SHORT + DEEP),
    ("bvb_preflop", "RFI,vsSRP,vsLimp", "SB,BB", "BB,SB", SHORT + DEEP),
])
def test_preflop_presets_separate_field_opens_from_blind_battles(
    node, actions, hero, opponent, depths
):
    link, scope = daily_link(node, 1, user_id=745)
    p = dict(parse_qsl(urlsplit(link).query))
    assert p["fh_start_spot"] == "preflop" and p["fh_actions"] == actions
    assert (p["fh_hero"], p.get("fh_opponent")) == (hero, opponent)
    assert p["fh_trainer_mode"] == "stop_end_of_street"
    if node == "bvb_preflop":
        assert p["fh_alternate"] == "on" and "fh_rel_positions" not in p
    assert p["fh_trainer_session"] == "50"
    assert p["depth_list"].split(",") == [f"{d}.125" for d in depths]
    assert f"{depths[0]}–{depths[-1]}bb" in scope
    if node == "short_rfi":
        assert (p["gametype"], p["gmff_variant"]) == ("MTTMRonlyGeneral", "no_limps")
        assert "No Limp" in scope
    else:
        assert (p["gametype"], p["gmff_variant"]) == ("MTTGeneral", "with_limps")
        assert "With Limp" in scope
    assert variant_count(node) == 1 and not is_custom(node)
    assert daily_link(node, 2, user_id=745) == (link, scope)
