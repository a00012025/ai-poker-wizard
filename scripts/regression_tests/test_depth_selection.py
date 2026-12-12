import pytest


@pytest.mark.parametrize("bb,bucket", [(21.6, 20), (24, 25), (29.3, 30), (None, None), ("x", None)])
def test_effbb_depth_bucket(bb, bucket):
    from effbb_metrics import depth_bucket
    assert depth_bucket(bb) == bucket


def test_depth_comparison_requires_two_valid_stacks():
    from effbb_metrics import bucket_match
    assert bucket_match(21.6, 19)
    assert not bucket_match(29.3, 36.2)
    assert not bucket_match(None, 20)
    assert not bucket_match(None, None)


def test_fold_detection_uses_the_hero_seat():
    from effbb_metrics import hero_folded_preflop
    hand = {"num_players": 8, "preflop_actions": "F-R2.2-C-F-F-C-F-F"}
    assert hero_folded_preflop(dict(hand, hero_position="UTG"))
    assert hero_folded_preflop(dict(hand, hero_position="UTG+1")) is False


@pytest.mark.parametrize("estimate,actual,hero,largest,reason", [
    (162.9, 20.4, 20.4, 63, "impossible_over"),
    (36.2, 29.3, 36.2, 69.4, "selection"),
    (7.4, 24.1, 24.1, 80, "undershoot"),
    (40, 37.1, 45, 78, "near"),
])
def test_effbb_classify_fault(estimate, actual, hero, largest, reason):
    from effbb_metrics import classify_fault
    assert classify_fault(p_eff=estimate, gt_eff=actual, hero_start=hero, gt_max=largest) == reason


@pytest.mark.parametrize("jam,bucket", [(17, 17), (29, 30)])
def test_open_uses_max_cover_then_shove_uses_commitment(jam, bucket):
    from node_depth import resolve_preflop_nodes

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


def test_node_depth_first_action_facing_allin_uses_jammer_commitment():
    """A first hero decision can already face a shove. BB calling a 31.8bb
    HJ jam must query the 30bb tree, not BB/list-row 40bb (a622f880)."""
    from node_depth import resolve_preflop_nodes
    nodes = resolve_preflop_nodes(
        preflop_actions="F-F-AI31.779-C-F-F-C",
        hero_position="BB",
        position_order=["UTG", "LJ", "HJ", "CO", "BTN", "SB", "BB"],
        hero_start=43.346, stacks={}, is_icm=False,
    )
    assert len(nodes) == 1
    assert nodes[0]["node"] == "facing_allin"
    assert nodes[0]["eff"] == 31.8
    assert nodes[0]["depth_bucket"] == 30


def test_node_depth_first_facing_raise_without_stacks_uses_known_effective():
    """If the opener's physical stack is absent, retain the already-known
    effective depth rather than silently substituting hero's deeper stack."""
    from node_depth import resolve_preflop_nodes
    nodes = resolve_preflop_nodes(
        preflop_actions="R2-F-F-F-F-F-C",
        hero_position="BB",
        position_order=["UTG", "LJ", "HJ", "CO", "BTN", "SB", "BB"],
        hero_start=91.255, stacks={}, is_icm=False, default_effective=52.405,
    )
    assert nodes[0]["node"] == "facing_raise"
    assert nodes[0]["depth_bucket"] == 50


def test_node_depth_short_allin_sidepot_keeps_known_played_effective():
    """A short all-in plus another caller before hero must not collapse hero's
    squeeze node onto the short stack (cd23771b: 17bb tree, not 3bb)."""
    from node_depth import resolve_preflop_nodes
    nodes = resolve_preflop_nodes(
        preflop_actions="F-F-F-R2-AI2.521-F-C-AI16.403-F-C",
        hero_position="BB",
        position_order=["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"],
        hero_start=16.559, stacks={}, is_icm=False, default_effective=17.0,
    )
    assert nodes[0]["depth_bucket"] == 17


@pytest.mark.integration
@pytest.mark.gtow
def test_mtt_hu_depth_below_eight_bb_is_not_clamped_to_general_floor():
    """MTTHUGeneral has sub-8bb trees. A 4.34bb shove/call must stay on 4.125
    and normalize the SB shove to RAI (0495200d), not query 8.125/R2."""
    from analyze_hand import analyze_hand_full
    result = analyze_hand_full({
        "gametype": "MTTHUGeneral", "players_at_table": 2,
        "hero_position": "BB", "hero_hand": "Qh8c",
        "effective_bb": 4.343, "hero_starting_stack": 4.343,
        "player_stacks": [11.707, 4.343],
        "preflop_actions": "AI4.243-C",
        "streets": [{"board": "QdJh2d", "actions": []}],
    })
    preflop = next(s for s in result["hero_spots"] if s["street"] == "preflop")
    assert preflop["params"]["depth"] == 4.125
    assert preflop["params"]["preflop_actions"] == "RAI"


@pytest.mark.integration
@pytest.mark.parametrize("players,line,tree", [
    (2, "R2-C", "MTTHUGeneral"),
    (8, "F-F-F-F-F-F-R2-C", "MTTGeneral"),
])
def test_h3834_only_physical_heads_up_uses_hu_tree(monkeypatch, players, line, tree):
    import analyze_hand

    monkeypatch.setattr(analyze_hand, "get_next_actions", lambda **kw: {"next_actions": {"available_actions": []}})
    monkeypatch.setattr(analyze_hand, "get_spot_solution", lambda **kw: None)
    flop = {"board": "4cAh2s", "actions": [
        {"position": "BB", "action": "X"},
        {"position": "SB", "action": "R2", "size": 2.0},
        {"position": "BB", "action": "R4.9", "size": 4.9},
        {"position": "SB", "action": "C", "size": 2.9},
    ]}
    result = analyze_hand.analyze_hand_full({
        "gametype": "MTTGeneral", "players_at_table": players,
        "hero_position": "BB", "hero_hand": "9c3c", "effective_bb": 14.2,
        "preflop_actions": line, "streets": [flop] if players == 2 else [],
    })
    assert result["gametype"] == tree
    assert result["preflop_actions"] == line
    assert {spot["params"]["gametype"] for spot in result["hero_spots"]} == {tree}
    if players == 2:
        assert result["deeplink_raw_preflop"] is None
        assert result["deeplink_raw_players"] is None


def test_node_depth_icm_returns_none():
    """D1c: ICM hands keep the single find_icm_params depth — resolver opts out."""
    from node_depth import resolve_preflop_nodes
    nodes = resolve_preflop_nodes(
        preflop_actions="F-F-R2.0-F-AI17.0-F-C",
        hero_position="CO",
        position_order=["UTG", "HJ", "CO", "BTN", "SB", "BB"],
        hero_start=30.0, stacks={}, is_icm=True,
    )
    assert nodes is None, "ICM must opt out of per-node depths"


def test_hh_node_effectives_open_vs_facing():
    """D2: hh_parser.node_effectives derives per-node effectives from exact HH
    chips. Build a synthetic HH where hero CO (9000 chips, bb=300 -> 30bb)
    opens, BTN (9000) folds, SB (5100 -> 17bb) jams, hero calls: open node
    30bb, facing node 17bb."""
    from hh_parser import node_effectives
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


def test_analyze_per_node_depths_split():
    """The open spot queries the deep tree; the facing-all-in spot queries the
    jam-depth tree with a range-mismatch caveat — replacing the old global
    allin_effective override that dragged the WHOLE hand to jam depth."""
    from hand_depth import _build_hero_spot_depths
    hand = {
        "effective_bb": 30.0, "hero_starting_stack": 30.0,
        "hero_position": "CO", "players_at_table": 6,
        "preflop_actions": "F-F-R2.0-F-AI17.0-F-C",
        "player_stacks": [42.0, 25.0, 30.0, 30.0, 17.0, 51.0],
    }
    spots = _build_hero_spot_depths(hand, is_icm=False, is_cash=False)
    assert spots["open"]["depth"] == "30.125"
    assert spots["facing"]["depth"] == "17.125"
    assert spots["facing"]["caveat"] is not None
