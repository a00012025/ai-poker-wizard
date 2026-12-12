"""Resolve displayed actions into supported solver nodes and custom drills."""

from urllib.parse import parse_qs, urlparse

import pytest


@pytest.mark.parametrize("board,expected", [
    ("4c6h8h", {"flop_paired": "not_paired", "flop_suits": "flush_draw",
                "flop_connectedness": "disconnected", "turn_paired": None}),
    ("7h8d9s", {"flop_connectedness": "connected"}),
    ("7h8dJc", {"flop_connectedness": "oesd_possible"}),
    ("4c6h8h4h", {"flop_paired": "not_paired", "turn_paired": "paired",
                  "flop_suits": "flush_draw", "turn_suit": "flush"}),
    ("4c6h8s2h", {"flop_suits": "rainbow", "turn_suit": "backdoor"}),
    ("AhKh2c", {"flop_paired": "not_paired", "flop_suits": "flush_draw"}),
    ("AhKhQh", {"flop_paired": "not_paired", "flop_suits": "monotone"}),
    ("7h7d2c", {"flop_paired": "paired", "flop_suits": "rainbow"}),
    ("7h7d7s", {"flop_paired": "tripled", "flop_suits": "rainbow"}),
    ("4c6h8h4hKh", {"flop_paired": "not_paired", "turn_paired": "paired", "river_paired": "paired",
                    "flop_suits": "flush_draw", "turn_suit": "flush", "river_suit": "flush"}),
])
def test_classify_board(board, expected):
    from gtow_custom_url import classify_board

    actual = classify_board(board)
    assert {key: actual.get(key) for key in expected} == expected


def test_classify_board_invalid_input():
    from gtow_custom_url import classify_board

    assert classify_board("") == classify_board(None) == {}
    with pytest.raises(ValueError):
        classify_board("4c6h8")


def test_resolver_9max_drops_only_leading_utg_fold():
    """9-max MTTGeneral safely maps onto its 8-max solver tree only by
    removing a leading physical-UTG fold; early-position hero names shift too.
    A voluntary UTG action must fail closed rather than change the spot."""
    from gtow_action_resolver import _pad_preflop_to_mtt_tree

    line = "F-R2-F-F-F-C-R5.5-F-F-C-F"
    padded, hero, positions = _pad_preflop_to_mtt_tree(line, 9, "BTN")
    assert padded == "R2-F-F-F-C-R5.5-F-F-C-F"
    assert hero == "BTN"
    assert len(positions) == 8
    _line, early_hero, _positions = _pad_preflop_to_mtt_tree(
        "F-R2-F-F-F-F-F-F-F", 9, "UTG+1")
    assert early_hero == "UTG"
    with pytest.raises(ValueError):
        _pad_preflop_to_mtt_tree("R2-F-F-F-F-F-F-F-F", 9, "UTG")


@pytest.fixture
def h2665():
    return {
        "gametype": "MTTGeneral",
        "effective_bb": 30.0,
        "hero_position": "BTN",
        "players_at_table": 5,
        "preflop_actions": "F-F-R2.2-F-C",
        "streets": [
            {
                "board": "4c6h8h",
                "actions": [
                    {"position": "BB",  "action": "R2.7", "size": 2.7},
                    {"position": "BTN", "action": "C"},
                ],
            },
            {
                "card": "4h",
                "actions": [
                    {"position": "BB",  "action": "R5.4", "size": 5.4},
                    {"position": "BTN", "action": "F"},
                ],
            },
        ],
    }

@pytest.mark.integration
@pytest.mark.gtow
def test_resolve_h2665_turn_decision(h2665):
    """gtow_action_resolver: H2665 turn fold resolves to R2.1 / R1.9-C / R5.2 at 30bb."""
    from gtow_action_resolver import resolve_actions_for_deviation

    # NOTE: effective_bb=30.0 here (constructed), not H2665's real 36.7,
    # so nearest_depth snaps to 30.125 where verified R2.1/R1.9/R5.2 codes apply.
    # action_index=0 = hero's FIRST decision on the turn (BTN's fold).
    # Raw stream: [BB donk @ idx 0, BTN fold @ idx 1]. Resolver must emit R5.2
    # (BB's donk) as turn_actions, then stop before hero's fold.
    result = resolve_actions_for_deviation(
        h2665, street="turn", action_index=0,
    )

    assert result["preflop_actions"] == "F-F-F-F-F-R2.1-F-C"
    assert result["flop_actions"] == "R1.9-C"
    assert result["turn_actions"] == "R5.2"
    assert result["river_actions"] == ""
    assert result["hero_pos"] == "BTN"
    assert result["villain_pos"] == "BB"
    assert result["opener_pos"] == "BTN"
    assert result["history_spot"] == 11
    assert result["depth"] == 30.125
    assert result["gametype"] == "MTTGeneral"


@pytest.mark.integration
@pytest.mark.gtow
def test_resolve_3bet_pot_preflop():
    """gtow_action_resolver: 6-max CO open, BTN 3bet, CO call, flop check.

    Ensures multi-raise preflop lines resolve correctly (each R token gets a
    new next_actions lookup that sees the previously-resolved prefix).
    """
    from gtow_action_resolver import resolve_actions_for_deviation

    hand_data = {
        "gametype": "MTTGeneral",
        "effective_bb": 40.0,
        "hero_position": "CO",
        "players_at_table": 6,
        # 6-max: UTG, HJ, CO, BTN, SB, BB.
        # Here: UTG F, HJ F, CO R2.3, BTN R6.5, SB F, BB F, CO C.
        "preflop_actions": "F-F-R2.3-R6.5-F-F-C",
        "streets": [
            {"board": "2c7dJh", "actions": [
                {"position": "CO",  "action": "X"},
                {"position": "BTN", "action": "X"},
            ]},
        ],
    }
    result = resolve_actions_for_deviation(
        hand_data, street="flop", action_index=0,
    )

    # Padded to 8-max: 2 extra folds at front (6-max → 8-max = +2).
    # Shape: F-F-F-F-<CO>-<BTN>-F-F-C (9 tokens; CO at slot 4, BTN at slot 5).
    pf = result["preflop_actions"].split("-")
    assert len(pf) == 9
    assert pf[0:4] == ["F", "F", "F", "F"]
    assert pf[4].startswith("R"), f"CO open must be R*, got {pf[4]}"
    assert pf[5].startswith("R"), f"BTN 3bet must be R*, got {pf[5]}"
    assert pf[6:9] == ["F", "F", "C"]
    assert result["hero_pos"] == "CO"
    assert result["villain_pos"] == "BTN"  # last non-hero aggressor
    assert result["opener_pos"] == "CO"


def test_resolve_second_preflop_decision_stops_after_threebet():
    """A hero-scoped preflop index of 1 means the response to a 3bet.

    Regression: the resolver used ``hero_slot + action_index`` and stopped
    immediately after HJ's open, producing a Study link before SB's 3bet.
    Replaying actors must keep the entire line through the 3bet and intervening
    folds, stopping only before HJ's second action.
    """
    import gtow_action_resolver as resolver

    hand_data = {
        "gametype": "MTTGeneral", "effective_bb": 25.0,
        "hero_position": "HJ", "players_at_table": 8,
        # UTG F, UTG+1 F, LJ F, HJ open, CO F, BTN F, SB jam, BB F, HJ fold.
        "preflop_actions": "F-F-F-R2.1-F-F-RAI-F-F", "streets": [],
    }
    old = resolver._resolve_preflop_codes
    resolver._resolve_preflop_codes = lambda _g, _d, actions, _n: actions
    try:
        result = resolver.resolve_actions_for_deviation(
            hand_data, street="preflop", action_index=1)
    finally:
        resolver._resolve_preflop_codes = old

    assert result["preflop_actions"] == "F-F-F-R2.1-F-F-RAI-F"
    assert result["history_spot"] == 8
    assert result["villain_pos"] == "SB"


def test_resolve_cash_game_depth_has_no_125():
    """gtow_action_resolver: cash games use nearest_cash_depth without .125 suffix."""
    from gtow_action_resolver import resolve_actions_for_deviation

    hand_data = {
        "gametype": "Cash6m100",
        "effective_bb": 100.0,
        "hero_position": "BTN",
        "players_at_table": 6,
        "preflop_actions": "F-F-F-R2.5-F-C",
        "streets": [],
    }
    result = resolve_actions_for_deviation(
        hand_data, street="preflop", action_index=0,
    )
    # Cash depth is a plain float, no .125 suffix
    assert not str(result["depth"]).endswith(".125"), (
        f"cash depth should not have .125 suffix, got {result['depth']}"
    )


@pytest.mark.integration
@pytest.mark.gtow
def test_resolve_h3480_multiway_coldcall_and_pot_ratio():
    """gtow_action_resolver: H3480 turn fold — full deep-link resolution.

    Live end-to-end of the multiway → HU deep-link approximation, verified by
    hand against GTOW:
      - CO cold-calls then folds to the SB 3-bet → collapsed to a single fold
        (preflop F-R2.3-C-F-F-F-R10.3-F-F-C; opener and hero preserved).
      - Flop SB bet 10.6bb is ~1/3 of the REAL pot (~30bb incl. CO's dead call),
        so it snaps to R6.2 (25% bucket) by pot ratio — NOT R12.45 (50%), which
        is what absolute bb against the smaller solver pot would pick.
      - Turn SB bet 40.6bb is ~93% of the 43.5bb stack → all-in (RAI), preserved
        over the 75%-pot bucket the pot ratio alone would choose.
    """
    from gtow_action_resolver import resolve_actions_for_deviation

    hand_data = {
        "gametype": "MTTGeneral",
        "effective_bb": 62.1,
        "hero_position": "LJ",
        "players_at_table": 8,
        "preflop_actions": "F-R2-C-F-C-F-R12-F-F-C-F",
        "streets": [
            {"board": "6h3cQc", "actions": [
                {"position": "SB", "action": "R10.6", "size": 10.6},
                {"position": "LJ", "action": "C"},
            ]},
            {"card": "8h", "actions": [
                {"position": "SB", "action": "R40.6", "size": 40.6},
                {"position": "LJ", "action": "F"},
            ]},
        ],
    }
    result = resolve_actions_for_deviation(hand_data, street="turn", action_index=0)

    assert result["preflop_actions"] == "F-R2.3-C-F-F-F-R10.3-F-F-C"
    assert result["flop_actions"] == "R6.2-C"
    assert result["turn_actions"] == "RAI"
    assert result["history_spot"] == 13
    assert result["depth"] == 60.125
    assert result["hero_pos"] == "LJ"
    assert result["villain_pos"] == "SB"


@pytest.mark.integration
@pytest.mark.gtow
def test_build_last_node_url_h3490_no_double_pad():
    """build_last_node_url: H3490 turn fold deep-links to the verified node.

    Two bugs sat between the analysis and the GTOW button URL:

    1. Double-pad: analyze_hand_full normalizes the 6-max preflop to the 8-max
       MTT tree in ctx["hand"] (F-F-R2-... → F-F-F-F-R2-...) but leaves
       players_at_table=6. The resolver pads to the tree itself from
       players_at_table, so it padded the already-padded line AGAIN
       (F-F-F-F-F-F-R2-..., 11 tokens), shifting every actor to the wrong seat.
       Fixed by carrying the un-padded line through ctx["deeplink_raw_preflop"].

    2. Undersized-3bet → Call: BB's 5bb 3-bet sits between Call (2.1) and the
       solver's only 3-bet size (8.2), so absolute matching mis-snapped it to
       Call, putting the line off-tree (...C-C → empty actions). Fixed by
       restricting raise resolution to raise/all-in candidates.

    Verified GTOW node: preflop F-F-F-F-R2.1-F-F-R8.2-C, flop R8.95-C, turn RAI,
    board Kc5d3h2c, depth 30.125, history_spot 12.
    """
    from analyze_hand import analyze_hand_full
    from gtow_solution_url import build_last_node_url

    parsed = {
        "gametype": "MTTGeneral", "hero_hand": "Ac3c", "effective_bb": 29,
        "hero_position": "CO", "players_at_table": 6,
        "player_stacks": [14.9, 30.6, 42.6, 14.5, 39.5, 29.1],
        "preflop_actions": "F-F-R2-F-F-R5-C",  # raw 6-max: CO open, BB 3bet, CO call
        "streets": [
            {"board": "5dKc3h", "actions": [
                {"position": "BB", "action": "R5.8", "size": 5.8},
                {"position": "CO", "action": "C"}]},
            {"card": "2c", "actions": [
                {"position": "BB", "action": "R18.3", "size": 18.3},
                {"position": "CO", "action": "F"}]},
        ],
    }

    ctx = analyze_hand_full(parsed)
    # analyze padded to the 8-max tree → must preserve the raw line for the resolver
    assert ctx.get("deeplink_raw_preflop") == "F-F-R2-F-F-R5-C"
    assert ctx.get("deeplink_raw_players") == 6

    url = build_last_node_url(ctx)
    assert url is not None, "H3490 turn node must build a URL"
    qs = parse_qs(urlparse(url).query)
    assert qs["preflop_actions"] == ["F-F-F-F-R2.1-F-F-R8.2-C"], (
        "preflop padded once, BB 3bet kept as a raise"
    )
    assert qs["flop_actions"] == ["R8.95-C"], "flop bet snaps by pot ratio"
    assert qs["turn_actions"] == ["RAI"], "turn shove is all-in"
    assert qs["board"] == ["Kc5d3h2c"], "canonical board through the turn"
    assert qs["depth"] == ["30.125"]
    assert qs["history_spot"] == ["12"]


def test_collapse_coldcall_folder_h3480():
    """gtow_action_resolver: a cold-caller who folds before the flop collapses
    to a single preflop fold so the HU postflop node stays on-tree (H3480).

    Raw H3480 preflop (8-max): UTG+1 opens, hero LJ flat-calls, CO cold-calls,
    SB 3-bets, UTG+1 and CO fold, hero calls. CO's cold-call-then-fold must
    collapse to a fold at its first action; the opener (a raiser) and hero are
    left intact. Result is the verified GTOW deep-link preflop line.
    """
    from gtow_action_resolver import _collapse_coldcall_folders, POSITION_ORDERS

    pos = POSITION_ORDERS[8]
    raw = "F-R2-C-F-C-F-R12-F-F-C-F"
    assert _collapse_coldcall_folders(raw, pos, "LJ") == "F-R2-C-F-F-F-R12-F-F-C"


def test_collapse_coldcall_preserves_raisers_and_flop_caller():
    """gtow_action_resolver: collapse only rewrites cold-call-then-fold players.

    - A flat-caller who SEES the flop (last action is a call, not a fold) is
      untouched — it is the heads-up postflop villain.
    - A raiser who later folds (opener facing a 3-bet) is untouched — its bet
      defines the node.
    """
    from gtow_action_resolver import _collapse_coldcall_folders, POSITION_ORDERS

    pos = POSITION_ORDERS[8]
    # Hero BTN opens, BB flat-calls and reaches the flop → unchanged.
    hu_call = "F-F-F-F-F-R2.3-F-C"
    assert _collapse_coldcall_folders(hu_call, pos, "BTN") == hu_call

    # UTG opens, hero CO 3-bets, blinds fold, UTG folds to the 3-bet.
    # UTG raised (then folded) so it is NOT collapsed → unchanged.
    opener_folds = "R2.3-F-F-F-R7-F-F-F-F"
    assert _collapse_coldcall_folders(opener_folds, pos, "CO") == opener_folds


@pytest.mark.integration
@pytest.mark.gtow
def test_build_custom_spot_url_h2665(h2665):
    from gtow_custom_url import build_custom_spot_url

    url = build_custom_spot_url(h2665, street="turn", action_index=0, pot_type="SRP")

    # Action line is always pinned.
    assert "fh_start_spot=custom_spot" in url
    assert "gmfs_solution_tab=ai_sols" in url
    assert "preflop_actions=F-F-F-F-F-R2.1-F-C" in url
    assert "flop_actions=R1.9-C" in url
    assert "turn_actions=R5.2" in url
    assert "history_spot=11" in url
    assert "fh_hero=BTN" in url
    assert "fh_opponent=BB" in url
    assert "fh_actions=SRP" in url
    assert "depth=30.125" in url
    assert "depth_list=30.125" in url
    assert "gametype=MTTGeneral" in url
    assert "gmff_variant=with_limps" in url
    assert "fh_trainer_mode=stop_end_of_street" in url
    assert "fh_trainer_mode=stop_after_action" not in url, (
        "every queue Trainer link must use GTOW Street mode"
    )
    assert "dialogs=trainer-advanced-filter-dialog" in url
    # Bucket is texture-agnostic → NO board flags by default, so the Trainer
    # deals all boards consistent with this action line.
    for flag in ("flop_paired", "flop_suits", "flop_connectedness",
                 "turn_paired", "turn_suit", "river_paired", "river_suit"):
        assert flag not in url, f"{flag} must be omitted by default (drill all boards)"

    # Opt-in (future texture focus-group) re-emits the real board's flags.
    url_tex = build_custom_spot_url(
        h2665, street="turn", action_index=0, pot_type="SRP",
        include_board_texture=True,
    )
    # H2665's actual board 4c6h8h has 2 hearts → flush_draw (not rainbow).
    # Turn 4h brings 3 hearts → flush + pairs the 4. No river flags (folded turn).
    assert "flop_paired=not_paired" in url_tex
    assert "flop_suits=flush_draw" in url_tex
    assert "flop_connectedness=disconnected" in url_tex
    assert "turn_paired=paired" in url_tex
    assert "turn_suit=flush" in url_tex
    assert "river_paired" not in url_tex, "river flags omitted when hand ended on turn"
    assert "river_suit" not in url_tex, "river flags omitted when hand ended on turn"


def test_build_custom_spot_url_preserves_icm_solver_context():
    """Every custom Trainer URL must carry ICM gametype, depth, and stacks."""
    from urllib.parse import parse_qs, urlsplit
    import gtow_action_resolver
    from gtow_custom_url import build_custom_spot_url

    stacks = "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"
    old = gtow_action_resolver.resolve_actions_for_deviation
    gtow_action_resolver.resolve_actions_for_deviation = lambda *_args, **_kwargs: {
        "preflop_actions": "F-F-F-R2-F-R12-F-F",
        "flop_actions": "", "turn_actions": "", "river_actions": "",
        "history_spot": 8, "depth": "25.125",
        "gametype": "MTTGeneral_ICM8m1000PTPCT25", "stacks": stacks,
        "hero_pos": "HJ", "villain_pos": "BTN",
    }
    try:
        url = build_custom_spot_url(
            {"hero_position": "HJ", "streets": []},
            street="preflop", action_index=1, pot_type="3bet")
    finally:
        gtow_action_resolver.resolve_actions_for_deviation = old

    qs = parse_qs(urlsplit(url).query)
    assert qs["gametype"] == ["MTTGeneral_ICM8m1000PTPCT25"]
    assert qs["depth"] == ["25.125"]
    assert qs["depth_list"] == ["25.125"]
    assert qs["stacks"] == [stacks]


@pytest.mark.integration
@pytest.mark.gtow
def test_custom_turn_first_act_drill_uses_full_hand_mode():
    """Queue custom spots always continue as a Full hand exercise."""
    from urllib.parse import parse_qs, urlsplit
    from gtow_custom_url import build_custom_spot_url

    hand_data = {
        "gametype": "MTTGeneral", "effective_bb": 30.0,
        "hero_position": "BB", "players_at_table": 8,
        "preflop_actions": "F-F-R2-F-F-F-F-C",
        "streets": [
            {"board": "6c4c3d", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "R4", "size": 4.0},
                {"position": "BB", "action": "R9", "size": 9.0},
                {"position": "LJ", "action": "C"},
            ]},
            {"card": "Ad", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "R10", "size": 10.0},
                {"position": "BB", "action": "C"},
            ]},
        ],
    }
    query = parse_qs(urlsplit(build_custom_spot_url(
        hand_data, street="turn", action_index=0, pot_type="SRP",
    )).query, keep_blank_values=True)

    assert query["history_spot"] == ["12"]
    assert query["flop_actions"] == ["X-R4.75-R9.75-C"]
    assert "turn_actions" not in query, "turn first act must stop before hero check and villain bet"
    assert query["fh_trainer_mode"] == ["stop_end_of_street"]


@pytest.mark.integration
@pytest.mark.gtow
def test_custom_spot_resolves_legacy_sized_bet_token():
    """Legacy live ``B`` + size rows must rebuild into valid GTOW R codes."""
    from urllib.parse import parse_qs, urlsplit
    from gtow_custom_url import build_custom_spot_url

    hand_data = {
        "gametype": "MTTGeneral", "effective_bb": 17.0,
        "hero_position": "CO", "players_at_table": 8,
        "preflop_actions": "F-F-F-F-R2-F-F-C",
        "streets": [
            {"board": "Ah9h5d", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "B", "size": 1.5},
                {"position": "BB", "action": "C"},
            ]},
            {"card": "6s", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "X"},
            ]},
            {"card": "3c", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "X"},
            ]},
        ],
    }
    query = parse_qs(urlsplit(build_custom_spot_url(
        hand_data, street="river", action_index=0, pot_type="SRP",
    )).query)

    assert query["flop_actions"][0].startswith("X-R")
    assert "B" not in query["flop_actions"][0]
    assert query["turn_actions"] == ["X-X"]
    assert query["river_actions"] == ["X"]
    assert query["fh_trainer_mode"] == ["stop_end_of_street"]


@pytest.mark.integration
@pytest.mark.gtow
def test_live_17bb_x_b15_r5_line_keeps_small_flop_sizing():
    """Production regression: the user's 17bb hand must not train an old
    30bb source whose LJ flop bet resolves to 83% pot.
    """
    from urllib.parse import parse_qs, urlsplit
    from gtow_custom_url import build_custom_spot_url

    hand = {
        "gametype": "MTTGeneral", "effective_bb": 17,
        "hero_position": "BB", "players_at_table": 8,
        "preflop_actions": "F-F-R2-F-F-F-F-C",
        "streets": [
            {"board": "8s3s2d", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "LJ", "action": "R", "size": 1.5},
                {"position": "BB", "action": "R", "size": 5},
                {"position": "LJ", "action": "C"},
            ]},
            {"card": "8d", "actions": [
                {"position": "BB", "action": "AI", "size": 10},
                {"position": "LJ", "action": "F"},
            ]},
        ],
    }
    query = parse_qs(urlsplit(build_custom_spot_url(
        hand, street="turn", action_index=0, pot_type="SRP",
    )).query)

    assert query["depth"] == ["17.125"]
    assert query["flop_actions"] == ["X-R1.8-R4.8-C"]


def test_multiway_projection_matches_every_raise_by_real_pot_percentage(monkeypatch):
    """Both the opening bet and subsequent raise use real-pot percentages.

    With a 7bb real pot: 4bb is 57%; after that bet, raising total-to 9bb is
    a 5bb increment into the 15bb pot-after-call, i.e. 33%.
    """
    import gtow_action_resolver as resolver

    seen = []

    def fake_resolve(**kwargs):
        seen.append((kwargs["target_size"], kwargs["actual_pot"],
                     kwargs["target_pct"]))
        return f"R{kwargs['target_size']:g}"

    monkeypatch.setattr(resolver, "_resolve_one_raise", fake_resolve)
    line, final_pot = resolver._resolve_street_codes(
        gametype="MTTGeneral", depth=30.125,
        preflop_actions="F-F-R2-F-F-F-F-C",
        board_so_far="6c4c3d", street_key="flop",
        raw_actions=[
            {"position": "BB", "action": "X"},
            {"position": "LJ", "action": "R", "size": 4},
            {"position": "BB", "action": "R", "size": 9},
            {"position": "LJ", "action": "C"},
        ],
        stop_after_n=4, prior_streets={}, actual_pot=7.0,
    )

    assert line == "X-R4-R9-C"
    assert abs(seen[0][2] - 4 / 7) < 1e-9
    assert abs(seen[1][2] - 5 / 15) < 1e-9
    assert final_pot == 25.0


def test_live_hand_24_resolver_converts_sized_river_allin_to_solver_code(monkeypatch):
    """A live ``AI12.5`` token must never leak into a GTOW solutions URL."""
    import gtow_action_resolver as resolver

    seen = []

    def fake_resolve(**kwargs):
        seen.append((kwargs["target_size"], kwargs["force_allin"]))
        return "RAI"

    monkeypatch.setattr(resolver, "_resolve_one_raise", fake_resolve)
    line, final_pot = resolver._resolve_street_codes(
        gametype="MTTGeneral", depth=20.125,
        preflop_actions="F-F-F-R2-F-F-F-C",
        board_so_far="Ac3c8h5hTc", street_key="river",
        raw_actions=[
            {"position": "BB", "action": "X"},
            {"position": "HJ", "action": "AI12.5", "size": 12.5},
            {"position": "BB", "action": "F"},
        ],
        stop_after_n=2,
        prior_streets={"flop": "X-R1.4-C", "turn": "X-R4.15-C"},
        actual_pot=15.875,
    )

    assert line == "X-RAI"
    assert seen == [(12.5, True)]
    assert final_pot == 28.375


def test_custom_spot_resolver_uses_explicit_pot_fraction_without_bb_pot(monkeypatch):
    """A persisted ``pot_fraction`` is enough to resolve a custom solver line
    even when no absolute size/pot can be reconstructed."""
    import gtow_action_resolver as resolver

    seen = []

    def fake_resolve(**kwargs):
        seen.append(dict(kwargs))
        return "R3.2"

    monkeypatch.setattr(resolver, "_resolve_one_raise", fake_resolve)
    line, final_pot = resolver._resolve_street_codes(
        gametype="MTTGeneral", depth=30.125,
        preflop_actions="F-F-F-F-F-R2-F-C",
        board_so_far="Kc7d2h", street_key="flop",
        raw_actions=[
            {"position": "BB", "action": "X"},
            {"position": "BTN", "action": "R",
             "pot_fraction": 0.25},
            {"position": "BB", "action": "F"},
        ],
        stop_after_n=3, prior_streets={}, actual_pot=0.0,
    )

    assert line == "X-R3.2-F"
    assert seen[0]["target_size"] == 0.0
    assert seen[0]["target_pct"] == 0.25
    assert seen[0]["target_pct_explicit"]
    assert final_pot == 0.0


def test_custom_spot_resolver_advances_unique_unsized_preflop_raise():
    """A stored bare ``R`` reaches postflop only through a unique solver
    preflop raise branch; it never selects arbitrarily among two sizes."""
    import gtow_action_resolver as resolver

    old = resolver.get_next_actions
    one_raise = [
        {"action": {"code": "C", "betsize": "2", "allin": False}},
        {"action": {"code": "R10", "betsize": "10", "allin": False}},
        {"action": {"code": "RAI", "betsize": "100", "allin": True}},
    ]
    try:
        resolver.get_next_actions = lambda **kwargs: {
            "next_actions": {"available_actions": (
                [{"action": {"code": "R2", "betsize": "2",
                             "allin": False}}]
                if kwargs.get("preflop_actions") == "F-F-F-F"
                else one_raise
            )}}
        assert resolver._resolve_preflop_codes(
            "MTTGeneral", 100.125, "F-F-F-F-R2-C-R", 0) == "F-F-F-F-R2-C-R10"
    finally:
        resolver.get_next_actions = old


def test_build_custom_spot_url_raises_on_multiway_postflop():
    """gtow_custom_url: >2 distinct postflop actors → CustomSpotBuildError."""
    from gtow_custom_url import build_custom_spot_url, CustomSpotBuildError

    hand_data = {
        "gametype": "MTTGeneral",
        "effective_bb": 30.0,
        "hero_position": "BTN",
        "players_at_table": 6,
        # 3-way to flop: CO open, BTN call, BB call
        "preflop_actions": "F-F-R2.5-C-F-C",
        "streets": [
            {"board": "2c7dJh", "actions": [
                {"position": "BB",  "action": "X"},
                {"position": "CO",  "action": "R1.8", "size": 1.8},
                {"position": "BTN", "action": "C"},
                {"position": "BB",  "action": "C"},
            ]},
        ],
    }
    with pytest.raises(CustomSpotBuildError):
        build_custom_spot_url(hand_data, street="flop", action_index=0, pot_type="SRP")


def test_build_custom_spot_url_raises_on_unmapped_pot_type():
    """gtow_custom_url: unknown pot_type → CustomSpotBuildError (no wrong fallback)."""
    from gtow_custom_url import build_custom_spot_url, CustomSpotBuildError

    hand_data = {"gametype": "MTTGeneral", "effective_bb": 30.0,
                 "hero_position": "BTN", "players_at_table": 5,
                 "preflop_actions": "F-F-R2.2-F-C", "streets": []}
    with pytest.raises(CustomSpotBuildError):
        build_custom_spot_url(hand_data, street="flop", action_index=0, pot_type="straddled")


def test_build_custom_spot_url_rejects_generic_action_tokens(monkeypatch):
    """Queue 26. A generic B token silently clears the Trainer history."""
    import gtow_action_resolver
    from gtow_custom_url import build_custom_spot_url, CustomSpotBuildError

    monkeypatch.setattr(gtow_action_resolver, "resolve_actions_for_deviation", lambda *_args: {
        "villain_pos": "BB", "hero_pos": "BTN", "depth": 25,
        "gametype": "MTTGeneral", "preflop_actions": "F-F-R2.3-F-C",
        "flop_actions": "X-B-C", "turn_actions": "", "river_actions": "",
        "history_spot": 8,
    })
    with pytest.raises(CustomSpotBuildError, match="unsupported Trainer action token 'B'"):
        build_custom_spot_url({"streets": []}, "flop", 0, "SRP")


def test_identify_villain_with_unplayed_river_street():
    """gtow_action_resolver: empty river actions list (hand ended on turn) must
    not disqualify villain identification. Regression for H2661-style hands
    where streets[] includes a recorded-but-unplayed later street."""
    from gtow_action_resolver import _identify_villain

    hand_data = {
        "streets": [
            {"board": "7h9sJs", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "X"},
            ]},
            {"card": "Ah", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R4.2"},
            ]},
            # River present but not played — empty actions list must be skipped.
            {"card": "Th", "actions": []},
        ],
    }
    # Preflop codes: 8-max CO opens, BB calls. Hero=CO, villain=BB.
    result = _identify_villain(
        hand_data, hero_pos_8max="CO",
        preflop_codes="F-F-F-F-R2.1-F-F-C", street="turn",
    )
    assert result == "BB"
