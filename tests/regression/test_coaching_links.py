"""Opening the correct Trainer drill or Study decision from a coaching reply."""

import pytest

from urllib.parse import parse_qsl, urlparse

from src.training.trainer_url import apply_trainer_defaults, build_drill_url, snap_depth
from src.gtow import solution_url as study
from src.gtow.solution_url import build_last_node_url, build_solution_url, build_last_hero_hand_url


def query(url):
    pairs = parse_qsl(urlparse(url).query, keep_blank_values=True)
    assert len(pairs) == len(dict(pairs)), "duplicate URL parameter"
    return dict(pairs)


@pytest.mark.parametrize("depth,expected", [
    (5, 10), (11, 10), (15.5, 14), (22.4, 20), (22.6, 25), (30.125, 30), (150, 100),
])
def test_snap_depth(depth, expected):
    assert snap_depth(depth) == expected


@pytest.mark.parametrize("variant", ["", "&gmff_variant=no_limps"])
def test_upgrade_sb_open_preserves_drill_and_enables_limps(variant):
    old = ("https://app.gtowizard.com/practice/trainer?gametype=MTTGeneral"
           "&fh_actions=RFI&fh_hero=SB&fh_trainer_game_speed=normal"
           "&fh_trainer_mode=stop_after_action" + variant)
    assert {
        "fh_actions": "RFI", "fh_hero": "SB", "gmff_variant": "with_limps",
        "fh_trainer_game_speed": "turbo", "fh_trainer_learning_mode": "on",
        "fh_trainer_session": "100", "fh_trainer_mode": "stop_end_of_street",
    }.items() <= query(apply_trainer_defaults(old)).items()


def test_limp_filter_is_scoped_to_mtt_open_drills():
    other = build_drill_url("vsOpen", "preflop", 20, ["BB"], opponent_positions=["BTN"])
    assert query(other)["gmff_variant"] == "no_limps"
    cash = build_drill_url("RFI", "preflop", 100, ["SB"], gametype="Cash6m50zGeneral")
    assert "gmff_variant" not in query(cash)
    assert apply_trainer_defaults(_H3476_URL) == _H3476_URL


# Resolver result that reproduces the hand-verified H3476 reference URL.
_H3476_RESOLVED = {
    "preflop_actions": "F-F-R2.3-F-F-F-F-C",
    "flop_actions": "X-R2-C",
    "turn_actions": "X-R8.4",
    "river_actions": "",
    "history_spot": 13,
    "depth": 40.0,
    "gametype": "MTTGeneral",
}
_H3476_URL = (
    "https://app.gtowizard.com/solutions"
    "?gametype=MTTGeneral&depth=40.125"
    "&gmfft_sort_key=0&gmfft_sort_order=desc"
    "&solution_type=gwiz&gmfs_solution_tab=ai_sols&soltab=strategy"
    "&preflop_actions=F-F-R2.3-F-F-F-F-C&history_spot=13"
    "&gmff_favorite=false&board=8h7d2hAh"
    "&flop_actions=X-R2-C&turn_actions=X-R8.4"
)


def test_solution_url_matches_h3476_reference():
    expected = urlparse(_H3476_URL)
    actual = urlparse(build_solution_url(_H3476_RESOLVED, "8h7d2hAh"))
    assert actual._replace(query="") == expected._replace(query="")
    assert query(actual.geturl()) == query(_H3476_URL)


@pytest.mark.parametrize("flop,expected", [
    ("7d8h2h", "8h7d2h"), ("2c2d2h", "2h2d2c"), ("AhKsQd", "AhKsQd"), ("2h3h4h", "4h3h2h"),
])
def test_canonical_flop_orders_equal_ranks_by_suit(flop, expected):
    hand = {"streets": [{"board": flop}, {"card": "Ah"}]}
    assert study.canonical_board_through_street(hand, "flop") == expected


@pytest.mark.parametrize("game,depth,expected", [
    ("MTTGeneral", 40, "40.125"), ("Cash6m", 100, "100"),
])
def test_preflop_link_has_correct_depth_and_no_board(game, depth, expected):
    params = {"preflop_actions": "R2.5-C", "depth": depth, "gametype": game, "history_spot": 2}
    qs = query(build_solution_url(params, ""))
    assert qs["depth"] == expected and qs["history_spot"] == "2"
    assert not {"board", "flop_actions", "turn_actions", "river_actions"} & qs.keys()


@pytest.mark.parametrize("river,spot", [("X", 14), ("X-C", 15)])
def test_solution_url_matches_river_reference(river, spot):
    actions = {"preflop_actions": "F-F-F-F-F-F-R3-C", "flop_actions": "X-R2.1-C",
               "turn_actions": "X-X", "river_actions": river}
    params = dict(actions, history_spot=spot, depth=20.0, gametype="MTTGeneral")
    qs = query(build_solution_url(params, "Jh8d2c6hJd"))
    assert actions.items() <= qs.items()
    assert qs["board"] == "Jh8d2c6hJd" and qs["history_spot"] == str(spot)


def test_solution_url_no_preflop_raises():
    with pytest.raises(ValueError):
        build_solution_url({"preflop_actions": "", "depth": 40.0}, "")


def test_decisions_keep_street_indices_and_skip_missing_solutions():
    context = {
        "hero_spots": [{"street": s} for s in ("preflop", "flop", "flop", "turn", "river")],
        "solutions": [{"action_solutions": []}] * 4 + [None],
    }
    assert study.enumerate_hero_decisions(context) == [
        ("preflop", 0), ("flop", 0), ("flop", 1), ("turn", 0),
    ]


@pytest.mark.integration
@pytest.mark.parametrize("streets,flop_available", [
    ([], False), (["flop"], False), (["flop"], True), (["flop", "turn"], True),
])
def test_last_link_uses_latest_resolvable_decision(streets, flop_available):
    context = {
        "hand": {"streets": [{"board": "7d8h2h"}, {"card": "Ah"}]},
        "hero_spots": [{"street": street} for street in streets],
        "solutions": [{"action_solutions": []}] * len(streets),
    }

    def resolve(hand, street, index):
        if not flop_available or street != "flop":
            raise ValueError("off-tree size")
        return dict(_H3476_RESOLVED, flop_actions="X-X", turn_actions="", history_spot=10)

    url = build_last_node_url(context, _resolver=resolve)
    if flop_available:
        qs = query(url)
        assert qs["flop_actions"] == "X-X"
        assert qs["board"] == "8h7d2h"
    else:
        assert url is None


@pytest.mark.parametrize("street,board,turn", [
    ("turn", "Ad7h3cQc", None), ("river", "Ad7h3cQc4d", "R3-C"), ("preflop", None, None),
])
def test_h3515_followup_links_to_requested_decision(street, board, turn):
    context = {
        "hand": {"preflop_actions": "F-F-F-F-R2-F-C-F", "players_at_table": 8,
                 "streets": [{"board": "Ad3c7h"}, {"card": "Qc"}, {"card": "4d"}]},
        "deeplink_raw_preflop": "F-R2-F-C-F", "deeplink_raw_players": 5,
        "hero_spots": [{"street": "turn"}, {"street": "river"}],
        "solutions": [{"action_solutions": []}] * 2,
    }

    def resolve(hand, selected, index):
        # H3490. The resolver pads physical seats itself.
        assert hand["preflop_actions"] == "F-R2-F-C-F" and hand["players_at_table"] == 5
        return dict(_H3476_RESOLVED, turn_actions="R3-C" if selected == "river" else "")

    url = study.build_node_url_for_street(context, street, _resolver=resolve)
    if board is None:
        assert url is None
    else:
        assert query(url)["board"] == board and query(url).get("turn_actions") == turn


def no_lookup(*args, **kwargs):
    pytest.fail("cached solution should work with an expired token")


@pytest.mark.parametrize("last,board,turn", [
    (True, "9s9c5cKs2c", "X-X"), (False, "9s9c5cKs", "X"),
])
def test_h3639_cached_study_links_use_snapped_actions(last, board, turn):
    common = {"gametype": "MTTGeneral", "depth": 20.125,
              "preflop_actions": "F-F-R2-F-F-F-F-C", "flop_actions": "X-R1.4-C"}
    context = {
        "hand": {"streets": [{"board": "9c9s5c"}, {"card": "Ks"}, {"card": "2c"}]},
        "hero_spots": [
            {"street": "turn", "params": dict(common, turn_actions="X")},
            {"street": "river", "params": dict(common, turn_actions="X-X", river_actions="R3")},
        ],
        "solutions": [{"action_solutions": []}] * 2,
    }
    url = (build_last_node_url(context, _resolver=no_lookup) if last else
           study.build_node_url_for_street(context, "turn", _resolver=no_lookup))
    qs = query(url)
    assert qs["preflop_actions"] == common["preflop_actions"]
    assert qs["flop_actions"] == "X-R1.4-C" and qs["turn_actions"] == turn
    assert qs["board"] == board and qs.get("river_actions") == ("R3" if last else None)
    assert qs["history_spot"] == ("14" if last else "12")


@pytest.mark.integration
def test_build_last_node_url_preserves_icm_mode_and_stack_distribution_h3868():
    """H3868 must open the resolved asymmetric ICM tree without querying GTOW."""
    params = {
        "gametype": "MTTGeneral_ICM8m1000PTPCT25", "depth": "25.125",
        "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125",
    }
    ctx = {
        "hand": {
            "gametype": "MTTGeneral", "effective_bb": 14, "players_at_table": 8,
            "hero_position": "HJ", "hero_hand": "ATo", "streets": [],
            "preflop_actions": "F-F-F-R2-F-AI14-F-F-C",
        },
        "hero_spots": [
            {"street": "preflop", "params": dict(params, preflop_actions=prefix)}
            for prefix in ("F-F-F", "F-F-F-R2-F-R12-F-F")
        ],
        "solutions": [{"action_solutions": []}] * 2,
    }

    url = build_last_node_url(ctx, _resolver=no_lookup)
    qs = query(url)
    assert qs["gametype"] == "MTTGeneral_ICM8m1000PTPCT25"
    assert qs["depth"] == "25.125"
    assert qs["stacks"] == "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"
    assert qs["preflop_actions"] == "F-F-F-R2-F-R12-F-F"

    with pytest.raises(ValueError):
        build_solution_url({
            "gametype": params["gametype"], "depth": "25.125", "preflop_actions": "F-F-F",
        }, "")


@pytest.mark.integration
def test_build_last_hero_hand_url_reconstructs_icm_params_from_parsed_hand(monkeypatch):
    """Persisted live hands must also rebuild the exact ICM review URL."""
    from src.gtow import action_resolver as resolver_module
    from src.solver import icm_modes

    stacks = "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"
    seen_stacks = []

    def fake_next(**kwargs):
        seen_stacks.append(kwargs.get("stacks"))
        prefix = kwargs.get("preflop_actions") or ""
        if prefix == "F-F-F":
            actions = [{"action": {"code": "R2", "betsize": 2}}]
        elif prefix == "F-F-F-R2-F":
            actions = [{"action": {
                "code": "R12", "betsize": 12, "allin": True}}]
        else:
            actions = []
        return {"next_actions": {"available_actions": actions}}

    monkeypatch.setattr(resolver_module, "get_next_actions", fake_next)
    monkeypatch.setattr(icm_modes, "find_icm_params", lambda **_kwargs: {
        "gametype": "MTTGeneral_ICM8m1000PTPCT25",
        "depth": "25.125", "stacks": stacks,
    })
    hand = {
        "gametype": "MTTGeneral", "tournament_type": "icm",
        "phase": "PCT25", "average_stack_bb": 25,
        "players_at_table": 8, "effective_bb": 14,
        "player_stacks": [None, None, None, 28, None, 14, None, None],
        "hero_position": "HJ", "hero_hand": "ATo",
        "preflop_actions": "F-F-F-R2-F-AI14-F-F-C", "streets": [],
    }
    url = build_last_hero_hand_url(hand, [{"street": "preflop", "decision_idx": 1}])

    qs = query(url)
    assert seen_stacks and all(value == stacks for value in seen_stacks)
    assert qs["gametype"] == "MTTGeneral_ICM8m1000PTPCT25"
    assert qs["stacks"] == stacks
    assert qs["preflop_actions"] == "F-F-F-R2-F-R12-F-F"


@pytest.mark.integration
def test_live_five_handed_icm_review_url_keeps_native_action_width(monkeypatch):
    from src.gtow import action_resolver as gtow_action_resolver

    seen = []

    def fake_next(**kwargs):
        seen.append(kwargs["preflop_actions"])
        return {"next_actions": {"available_actions": [
            {"action": {"code": "R2", "betsize": 2}},
        ]}}

    monkeypatch.setattr(gtow_action_resolver, "get_next_actions", fake_next)
    hand = {
        "gametype": "MTTGeneral", "tournament_type": "icm", "phase": "FT",
        "players_at_table": 5, "players_remaining": 5,
        "average_stack_bb": 25, "effective_bb": 28,
        "player_stacks": [32, 6, None, 28, None],
        "hero_position": "SB", "hero_hand": "AQo",
        "preflop_actions": "R2-F-F-AI28-F", "streets": [],
        "_icm_params": {
            "gametype": "MTTGeneral_ICM5m1000PTFT", "depth": "40.125",
            "stacks": "40.125-10.125-25.125-30.125-20.125",
        },
    }

    url = build_last_hero_hand_url(
        hand, [{"street": "preflop", "decision_idx": 0}])
    qs = query(url)

    assert seen == [""]
    assert qs["gametype"] == "MTTGeneral_ICM5m1000PTFT"
    assert qs["preflop_actions"] == "R2-F-F"
    assert qs["history_spot"] == "3"


@pytest.mark.integration
def test_persisted_icm_fold_review_matches_before_hero_decision(monkeypatch):
    from src.solver import icm_modes
    from src.gtow.action_resolver import resolve_actions_for_deviation

    class Resolved(Exception):
        pass

    def capture(**kwargs):
        assert kwargs['preflop_actions'] == 'F-F'
        raise Resolved

    monkeypatch.setattr(icm_modes, 'find_icm_params', capture)
    with pytest.raises(Resolved):
        resolve_actions_for_deviation({
            'tournament_type': 'icm', 'phase': 'BUBBLEEARLY',
            'players_at_table': 8, 'hero_position': 'LJ', 'hero_hand': '88',
            'effective_bb': 16, 'average_stack_bb': 30,
            'player_stacks': [None, None, 16, None, None, None, None, 80],
            'preflop_actions': 'F-F-F-F-F-F-F-F',
        }, 'preflop', 0)


def test_single_study_button_uses_exact_root_or_omits_incomplete_link():
    stacks = "-".join(["25.125"] * 8)
    params = {"gametype": "MTTGeneral_8m", "depth": 25.125, "stacks": stacks,
              "preflop_actions": ""}
    context = {"solution_size": "single", "gametype": "MTTGeneral_8m",
               "hero_spots": [{"street": "preflop", "params": params}],
               "solutions": [{"action_solutions": []}]}
    resolver = lambda *_: _H3476_RESOLVED
    url = build_last_node_url(context, _resolver=resolver)
    qs = query(url)
    assert qs["gametype"] == "MTTGeneral_8m"
    assert qs["stacks"] == stacks
    assert qs["history_spot"] == "0"

    params.pop("stacks")
    params["preflop_actions"] = "F-F"
    assert build_last_node_url(context, _resolver=resolver) is None
    assert study.build_node_url_for_street(context, "preflop", _resolver=resolver) is None


def test_single_live_study_button_preserves_graded_turn_node():
    hand = {"solution_size": "single", "hero_hand": "AsKs",
            "streets": [{"board": "Qc7s5s"}, {"card": "7d"}]}
    params = {"gametype": "MTTGeneral_8m", "depth": 25.125, "stacks": "-".join(["25.125"] * 8),
              "preflop_actions": "F-F-R2-F-F-C-F-F", "flop_actions": "X-X", "turn_actions": "R1.6"}
    url = build_last_hero_hand_url(hand, [{"street": "turn", "solver_params": params}],
                                           _resolver=lambda *_: _H3476_RESOLVED)
    qs = query(url)
    assert qs["gametype"] == "MTTGeneral_8m"
    assert qs["stacks"] == params["stacks"]
    assert qs["board"] == "Qc7s5s7d"
    assert qs["turn_actions"] == "R1.6"
    assert qs["history_spot"] == "11"


def test_single_unequal_stack_approximation_remains_reviewable_but_excluded():
    hand = {"solution_size": "single", "hero_hand": "AKo", "hero_position": "CO"}
    stacks = "48.125-16.125-18.125-28.125-63.125-71.125-33.125-83.125"
    params = {"gametype": "MTTGeneral_8m", "depth": 48.125, "stacks": stacks,
              "preflop_actions": "F-RAI-C-F"}
    decision = {"street": "preflop", "solver_params": params, "ev_loss_bb": 0,
                "excluded": True, "approx_flags": ["single_stack_approximation"]}
    url = build_last_hero_hand_url(hand, [decision])
    qs = query(url)
    assert qs["depth"] == "48.125"
    assert qs["stacks"] == stacks
    assert qs["preflop_actions"] == "F-RAI-C-F"
    assert decision["excluded"]
    assert build_last_hero_hand_url(hand, [{**decision, "ev_loss_bb": None}]) is None
