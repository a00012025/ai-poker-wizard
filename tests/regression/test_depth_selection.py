import pytest

from src.solver.node_depth import resolve_preflop_nodes
from tests.regression.solver_hands import hand as _hand
from tests.regression.solver_hands import offline_analyzer, street


@pytest.mark.parametrize("bb,bucket", [(21.6, 20), (24, 25), (29.3, 30), (None, None), ("x", None)])
def test_effbb_depth_bucket(bb, bucket):
    from tests.regression.effbb_metrics import depth_bucket
    assert depth_bucket(bb) == bucket


def test_depth_comparison_requires_two_valid_stacks():
    from tests.regression.effbb_metrics import bucket_match
    assert bucket_match(21.6, 19)
    assert not bucket_match(29.3, 36.2)
    assert not bucket_match(None, 20)
    assert not bucket_match(None, None)


def test_fold_detection_uses_the_hero_seat():
    from tests.regression.effbb_metrics import hero_folded_preflop
    hand = {"num_players": 8, "preflop_actions": "F-R2.2-C-F-F-C-F-F"}
    assert hero_folded_preflop(dict(hand, hero_position="UTG"))
    assert hero_folded_preflop(dict(hand, hero_position="UTG+1")) is False


@pytest.mark.parametrize("jam,bucket", [(17, 17), (29, 30)])
def test_open_uses_max_cover_then_shove_uses_commitment(jam, bucket):

    opening, facing = resolve_preflop_nodes(
        preflop_actions=f"F-F-R2.0-F-AI{jam}.0-F-C",
        hero_position="CO",
        position_order=["UTG", "HJ", "CO", "BTN", "SB", "BB"],
        hero_start=30.0,
        stacks={"UTG": 42, "HJ": 25, "CO": 30, "BTN": 30, "SB": jam, "BB": 51},
        is_icm=False,
    )
    assert (opening["node"], opening["eff"], opening["depth_bucket"]) == ("open", 30, 30)
    assert (facing["node"], facing["eff"], facing["depth_bucket"]) == ("facing_allin", jam, bucket)
    if bucket == 30:
        assert facing["caveat"] is None
    else:
        assert str(jam) in facing["caveat"] and "30" in facing["caveat"]


@pytest.mark.parametrize("line,hero_stack,effective,expected", [
    # a622f880: the jammer caps the first decision.
    ("F-F-AI31.779-C-F-F-C", 43.346, None, {"node": "facing_allin", "eff": 31.8, "depth_bucket": 30}),
    ("R2-F-F-F-F-F-C", 91.255, 52.405, {"node": "facing_raise", "depth_bucket": 50}),
    # cd23771b: a short all-in cannot cap a squeeze against a covering caller.
    ("F-F-F-R2-AI2.521-F-C-AI16.403-F-C", 16.559, 17., {"depth_bucket": 17}),
])
def test_bb_first_decision_depth(line, hero_stack, effective, expected):
    positions = ["UTG", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    if len(line.split("-")) > 7:
        positions.insert(1, "UTG+1")
    nodes = resolve_preflop_nodes(
        preflop_actions=line, hero_position="BB", position_order=positions,
        hero_start=hero_stack, stacks={}, is_icm=False, default_effective=effective,
    )
    assert expected.items() <= nodes[0].items()
    if expected.get("node") == "facing_allin":
        assert len(nodes) == 1


@pytest.mark.integration
def test_mtt_hu_depth_below_eight_bb_is_not_clamped_to_general_floor(monkeypatch):
    result = offline_analyzer(monkeypatch)(_hand(
        "BB", 4.343, "AI4.243-C", street("QdJh2d"), game="MTTHUGeneral", players=2,
        hero_hand="Qh8c", hero_starting_stack=4.343, player_stacks=[11.707, 4.343],
    ))
    preflop = next(s for s in result["hero_spots"] if s["street"] == "preflop")
    assert preflop["params"]["depth"] == 4.125
    assert preflop["params"]["preflop_actions"] == "RAI"


@pytest.mark.integration
@pytest.mark.parametrize("players,line,tree", [
    (2, "R2-C", "MTTHUGeneral"),
    (8, "F-F-F-F-F-F-R2-C", "MTTGeneral"),
])
def test_h3834_only_physical_heads_up_uses_hu_tree(monkeypatch, players, line, tree):
    flop = street("4cAh2s", ("BB", "X"), ("SB", "R2", 2.), ("BB", "R4.9", 4.9), ("SB", "C", 2.9))
    case = _hand("BB", 14.2, line, players=players, hero_hand="9c3c")
    if players == 2:
        case["streets"].append(flop)
    result = offline_analyzer(monkeypatch)(case)
    assert result["gametype"] == tree
    assert result["preflop_actions"] == line
    assert {spot["params"]["gametype"] for spot in result["hero_spots"]} == {tree}
    if players == 2:
        assert result["deeplink_raw_preflop"] is None
        assert result["deeplink_raw_players"] is None


def test_node_depth_icm_returns_none():
    """D1c: ICM hands keep the single find_icm_params depth — resolver opts out."""
    nodes = resolve_preflop_nodes(
        preflop_actions="F-F-R2.0-F-AI17.0-F-C",
        hero_position="CO",
        position_order=["UTG", "HJ", "CO", "BTN", "SB", "BB"],
        hero_start=30.0, stacks={}, is_icm=True,
    )
    assert nodes is None, "ICM must opt out of per-node depths"


def test_hh_node_effectives_open_vs_facing():
    """Compare exact chips with the solver-depth convention."""
    from src.hands.hh_parser import node_effectives
    nodes = node_effectives(
        positions=["UTG", "HJ", "CO", "BTN", "SB", "BB"],
        pos_to_chips={"UTG": 12000, "HJ": 8000, "CO": 9000, "BTN": 9000,
                      "SB": 5100, "BB": 15000},
        preflop_actions_ordered=[("UTG", "F"), ("HJ", "F"), ("CO", "R2.0"),
                                 ("BTN", "F"), ("SB", "AI17.0"), ("BB", "F"),
                                 ("CO", "C")],
        hero_position="CO", bb_size=300,
    )
    assert nodes[0]["node"] == "open"
    assert nodes[0]["eff"] == 30.0
    facing = [n for n in nodes if n["node"].startswith("facing")][0]
    assert facing["eff"] == 17.0

    from src.hands.depth import _build_hero_spot_depths
    case = _hand("CO", 30, "F-F-R2.0-F-AI17.0-F-C", players=6, hero_starting_stack=30.,
                 player_stacks=[42., 25., 30., 30., 17., 51.])
    spots = _build_hero_spot_depths(case, is_icm=False, is_cash=False)
    assert (spots["open"]["depth"], spots["facing"]["depth"]) == ("30.125", "17.125")
    assert spots["facing"]["caveat"]


@pytest.mark.integration
def test_h3956_compact_depth_warning_agrees_with_solver_query(monkeypatch):
    """Noisy stack estimates must not invent a 25bb warning."""
    result = offline_analyzer(monkeypatch)(_hand(
        "HJ", 72.3, "F-F-F-R2.2-F-R8.4-F-F-C", hero_hand="3s3h", hero_starting_stack=83.6,
        player_stacks=[45.3, 56.5, 18.8, 20.2, 147.2, 22.5, 25.2, 11.2],
    ))
    facing = result["hero_spots"][1]
    assert facing["params"]["depth"] == 80.125
    assert facing.get("depth_caveat") is None
    assert "25bb 樹查詢" not in result["text_compact"]


def test_each_reraise_binds_only_the_next_response_after_a_fold():
    nodes = resolve_preflop_nodes(
        preflop_actions="R2-C-R6-F-R12-F-AI25-C", hero_position="CO",
        position_order=["CO", "BTN", "SB", "BB"], hero_start=40,
        stacks={"SB": 35, "BB": 55}, is_icm=False,
    )
    assert [(node["aggressor_code"], node["eff"]) for node in nodes] == [
        (None, 40), ("R6", 35), ("AI25", 25),
    ]
