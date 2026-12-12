"""Opening the correct Trainer drill or Study decision from a coaching reply."""

import pytest

from urllib.parse import urlparse, parse_qs
from src.training.trainer_url import snap_depth


@pytest.mark.parametrize("depth,expected", [
    (10, 10), (20, 20), (30, 30), (100, 100), (22.4, 20), (22.6, 25),
    (15.5, 14), (5, 10), (150, 100), (30.125, 30), (11, 10),
])
def test_snap_depth(depth, expected):
    assert snap_depth(depth) == expected


def test_apply_trainer_defaults_upgrades_existing_url():
    from src.training.trainer_url import apply_trainer_defaults
    old = ("https://app.gtowizard.com/practice/trainer?gametype=MTTGeneral"
           "&fh_actions=RFI"
           "&fh_trainer_game_speed=normal&fh_trainer_mode=stop_after_action")
    qs = parse_qs(urlparse(apply_trainer_defaults(old)).query)
    assert qs["fh_actions"] == ["RFI"]
    assert qs["fh_trainer_game_speed"] == ["turbo"]
    assert qs["fh_trainer_learning_mode"] == ["on"]
    assert qs["fh_trainer_session"] == ["100"]
    assert qs["fh_trainer_mode"] == ["stop_end_of_street"]
    assert qs["gmff_variant"] == ["with_limps"]
    non_trainer = "https://app.gtowizard.com/solutions?gametype=MTTGeneral"
    assert apply_trainer_defaults(non_trainer) == non_trainer


def test_mtt_trainer_urls_replace_no_limp_filter_but_cash_does_not_get_one():
    from src.training.trainer_url import apply_trainer_defaults, build_drill_url

    stale = ("https://app.gtowizard.com/practice/trainer?gametype=MTTGeneral"
             "&fh_actions=RFI&fh_hero=SB&gmff_variant=no_limps")
    upgraded = parse_qs(urlparse(apply_trainer_defaults(stale)).query)
    assert upgraded["fh_hero"] == ["SB"]
    assert upgraded["gmff_variant"] == ["with_limps"]

    other_mtt = parse_qs(urlparse(build_drill_url(
        "vsOpen", "preflop", 20, ["BB"], opponent_positions=["BTN"],
        gametype="MTTGeneral")).query)
    assert other_mtt["gmff_variant"] == ["no_limps"]

    cash = parse_qs(urlparse(build_drill_url(
        "RFI", "preflop", 100, ["SB"], gametype="Cash6m50zGeneral"
    )).query)
    assert "gmff_variant" not in cash


# ── Lane B2: GTOW /solutions strategy URL builder tests ──

from src.gtow import solution_url as _gsu
from src.gtow.solution_url import (
    build_solution_url,
    build_last_node_url,
    canonical_board_through_street,
    enumerate_hero_decisions,
)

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
    assert parse_qs(actual.query, keep_blank_values=True) == parse_qs(expected.query)


def test_solution_url_canonical_flop_rank_descending():
    """_canonical_flop: flop reordered rank-descending, suits follow rank"""
    assert _gsu._canonical_flop("7d8h2h") == "8h7d2h"
    # Paired flop: grouped by rank, suit order shdc — verified by hand against
    # GTOW (a KhKd5c link opens to the correct node).
    assert _gsu._canonical_flop("2c2d2h") == "2h2d2c"
    assert _gsu._canonical_flop("AhKsQd") == "AhKsQd"
    assert _gsu._canonical_flop("2h3h4h") == "4h3h2h"


def test_solution_url_board_truncated_to_decision_street():
    """canonical_board_through_street: turn node excludes a dealt river card"""
    hand = {"streets": [
        {"board": "7d8h2h", "actions": []},
        {"card": "Ah", "actions": []},
        {"card": "Ks", "actions": []},
    ]}
    assert canonical_board_through_street(hand, "preflop") == ""
    assert canonical_board_through_street(hand, "flop") == "8h7d2h"
    assert canonical_board_through_street(hand, "turn") == "8h7d2hAh"
    assert canonical_board_through_street(hand, "river") == "8h7d2hAhKs"


def test_solution_url_preflop_node_has_no_board():
    """build_solution_url: preflop node omits board / postflop action params"""
    resolved = {
        "preflop_actions": "F-F-R2.3-F-F-F-F-C", "flop_actions": "",
        "turn_actions": "", "river_actions": "", "history_spot": 8,
        "depth": 40.0, "gametype": "MTTGeneral",
    }
    url = build_solution_url(resolved, "")
    qs = parse_qs(urlparse(url).query)
    assert "board" not in qs, "preflop URL must not carry a board param"
    assert "flop_actions" not in qs, "preflop URL must not carry flop_actions"
    assert qs["history_spot"] == ["8"]


@pytest.mark.parametrize("river,spot", [("X", 14), ("X-C", 15)])
def test_solution_url_matches_river_reference(river, spot):
    """Verify all four action prefixes and the five-card runout."""
    resolved = {
        "preflop_actions": "F-F-F-F-F-F-R3-C", "flop_actions": "X-R2.1-C",
        "turn_actions": "X-X", "river_actions": river, "history_spot": spot,
        "depth": 20.0, "gametype": "MTTGeneral",
    }
    url = build_solution_url(resolved, "Jh8d2c6hJd")
    qs = parse_qs(urlparse(url).query)
    assert qs["board"] == ["Jh8d2c6hJd"], "5-card board ordering"
    assert qs["depth"] == ["20.125"]
    assert qs["history_spot"] == [str(spot)]
    assert qs["preflop_actions"] == ["F-F-F-F-F-F-R3-C"]
    assert qs["flop_actions"] == ["X-R2.1-C"]
    assert qs["turn_actions"] == ["X-X"]
    assert qs["river_actions"] == [river]
    assert qs["soltab"] == ["strategy"]


def test_solution_url_no_preflop_raises():
    """build_solution_url: empty preflop line → ValueError"""
    with pytest.raises(ValueError):
        build_solution_url({"preflop_actions": "", "depth": 40.0}, "")


def test_solution_url_cash_depth_no_125_suffix():
    """build_solution_url: non-MTT gametype keeps a plain depth (no .125)"""
    resolved = {
        "preflop_actions": "R2.5-C", "flop_actions": "", "turn_actions": "",
        "river_actions": "", "history_spot": 2, "depth": 100.0,
        "gametype": "Cash6m",
    }
    url = build_solution_url(resolved, "")
    qs = parse_qs(urlparse(url).query)
    assert qs["depth"] == ["100"]


def test_enumerate_hero_decisions_action_indices():
    """enumerate_hero_decisions: per-street hero action indices, in play order"""
    context = {
        "hero_spots": [
            {"street": "preflop"}, {"street": "flop"},
            {"street": "flop"}, {"street": "turn"},
        ],
        "solutions": [{"action_solutions": []}] * 4,
    }
    assert enumerate_hero_decisions(context) == [("preflop", 0), ("flop", 0), ("flop", 1), ("turn", 0)]


def test_enumerate_hero_decisions_skips_dataless_spots():
    """enumerate_hero_decisions: spots without a solution are skipped"""
    context = {
        "hero_spots": [{"street": "preflop"}, {"street": "flop"}],
        "solutions": [{"action_solutions": []}, None],
    }
    assert enumerate_hero_decisions(context) == [("preflop", 0)]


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
    calls = []

    def resolve(hand, street, index):
        calls.append((street, index))
        if not flop_available or street != "flop":
            raise ValueError("off-tree size")
        return dict(_H3476_RESOLVED, flop_actions="X-X", turn_actions="", history_spot=10)

    url = build_last_node_url(context, _resolver=resolve)
    assert calls == [(street, 0) for street in reversed(streets)]
    if flop_available:
        qs = parse_qs(urlparse(url).query)
        assert qs["flop_actions"] == ["X-X"]
        assert qs["board"] == ["8h7d2h"]
    else:
        assert url is None


def _h3639_spot_context():
    """H3639 context with each hero_spot carrying analyze_hand's snapped codes."""
    return {
        "hand": {"streets": [{"board": "9c9s5c"}, {"card": "Ks"}, {"card": "2c"}]},
        "hero_spots": [
            {"street": "preflop", "params": {
                "preflop_actions": "F-F", "depth": 20.125, "gametype": "MTTGeneral"}},
            {"street": "flop", "params": {
                "preflop_actions": "F-F-R2-F-F-F-F-C", "board": "9c9s5c",
                "flop_actions": "X", "turn_actions": "", "river_actions": "",
                "depth": 20.125, "gametype": "MTTGeneral"}},
            {"street": "turn", "params": {
                "preflop_actions": "F-F-R2-F-F-F-F-C", "board": "9c9s5cKs",
                "flop_actions": "X-R1.4-C", "turn_actions": "X", "river_actions": "",
                "depth": 20.125, "gametype": "MTTGeneral"}},
            {"street": "river", "params": {
                "preflop_actions": "F-F-R2-F-F-F-F-C", "board": "9c9s5cKs2c",
                "flop_actions": "X-R1.4-C", "turn_actions": "X-X", "river_actions": "R3",
                "depth": 20.125, "gametype": "MTTGeneral"}},
        ],
        "solutions": [{"action_solutions": []}] * 4,
    }


@pytest.mark.integration
def test_build_last_node_url_uses_resolved_spot_params_h3639():
    """H3639. Prefer snapped codes even after the GTOW token expired."""
    def boom(*a, **k):
        raise AssertionError("resolver must not run when spot params exist")

    url = build_last_node_url(_h3639_spot_context(), _resolver=boom)
    qs = parse_qs(urlparse(url).query)
    assert qs["preflop_actions"] == ["F-F-R2-F-F-F-F-C"]
    assert qs["flop_actions"] == ["X-R1.4-C"]   # not raw X-B-C
    assert qs["turn_actions"] == ["X-X"]
    assert qs["river_actions"] == ["R3"]        # not raw B
    assert qs["board"] == ["9s9c5cKs2c"]        # canonical flop order
    assert qs["history_spot"] == ["14"]         # hero's river decision node


@pytest.mark.integration
def test_build_last_node_url_preserves_icm_mode_and_stack_distribution_h3868():
    """H3868: an ICM button must open the exact asymmetric ICM solution.

    ICM spot params carry depth as a string plus the solver's complete stack
    distribution.  The old URL builder rejected the string depth, fell back
    to the generic resolver, and emitted MTTGeneral 14bb without ``stacks``.
    """
    ctx = {
        "hand": {
            "gametype": "MTTGeneral", "effective_bb": 14,
            "players_at_table": 8, "hero_position": "HJ",
            "hero_hand": "ATo",
            "preflop_actions": "F-F-F-R2-F-AI14-F-F-C",
            "streets": [],
        },
        "hero_spots": [
            {"street": "preflop", "params": {
                "gametype": "MTTGeneral_ICM8m1000PTPCT25",
                "depth": "25.125",
                "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125",
                "preflop_actions": "F-F-F",
            }},
            {"street": "preflop", "params": {
                "gametype": "MTTGeneral_ICM8m1000PTPCT25",
                "depth": "25.125",
                "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125",
                "preflop_actions": "F-F-F-R2-F-R12-F-F",
            }},
        ],
        "solutions": [{"action_solutions": []}, {"action_solutions": []}],
    }

    def boom(*_args, **_kwargs):
        raise AssertionError("ICM spot params must build without generic fallback")

    url = build_last_node_url(ctx, _resolver=boom)
    qs = parse_qs(urlparse(url).query)
    assert qs["gametype"] == ["MTTGeneral_ICM8m1000PTPCT25"]
    assert qs["depth"] == ["25.125"]
    assert qs["stacks"] == ["25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"]
    assert qs["preflop_actions"] == ["F-F-F-R2-F-R12-F-F"]

    from src.gtow.solution_url import build_solution_url
    try:
        build_solution_url({
            "gametype": "MTTGeneral_ICM8m1000PTPCT25",
            "depth": "25.125", "preflop_actions": "F-F-F",
        }, "")
    except ValueError:
        pass
    else:
        raise AssertionError("ICM URLs without stacks must be refused, not downgraded")


def test_build_last_hero_hand_url_reconstructs_icm_params_from_parsed_hand():
    """Persisted live hands must also rebuild the exact ICM review URL."""
    from src.gtow import action_resolver as resolver_module
    from src.solver import icm_modes
    from src.gtow.solution_url import build_last_hero_hand_url

    stacks = "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125"
    seen_stacks = []
    old_next = resolver_module.get_next_actions
    old_find = icm_modes.find_icm_params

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

    resolver_module.get_next_actions = fake_next
    icm_modes.find_icm_params = lambda **_kwargs: {
        "gametype": "MTTGeneral_ICM8m1000PTPCT25",
        "depth": "25.125", "stacks": stacks,
    }
    hand = {
        "gametype": "MTTGeneral", "tournament_type": "icm",
        "phase": "PCT25", "average_stack_bb": 25,
        "players_at_table": 8, "effective_bb": 14,
        "player_stacks": [None, None, None, 28, None, 14, None, None],
        "hero_position": "HJ", "hero_hand": "ATo",
        "preflop_actions": "F-F-F-R2-F-AI14-F-F-C", "streets": [],
    }
    try:
        url = build_last_hero_hand_url(
            hand, [{"street": "preflop", "decision_idx": 1}])
    finally:
        resolver_module.get_next_actions = old_next
        icm_modes.find_icm_params = old_find

    qs = parse_qs(urlparse(url).query)
    assert seen_stacks and all(value == stacks for value in seen_stacks)
    assert qs["gametype"] == ["MTTGeneral_ICM8m1000PTPCT25"]
    assert qs["stacks"] == [stacks]
    assert qs["preflop_actions"] == ["F-F-F-R2-F-R12-F-F"]


@pytest.mark.integration
def test_live_five_handed_icm_review_url_keeps_native_action_width(monkeypatch):
    from src.gtow import action_resolver as gtow_action_resolver
    from src.gtow.solution_url import build_last_hero_hand_url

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
    qs = parse_qs(urlparse(url).query)

    assert seen == [""]
    assert qs["gametype"] == ["MTTGeneral_ICM5m1000PTFT"]
    assert qs["preflop_actions"] == ["R2-F-F"]
    assert qs["history_spot"] == ["3"]


def test_build_node_url_for_street_uses_resolved_spot_params():
    """build_node_url_for_street: turn link uses the turn spot's snapped codes."""
    from src.gtow.solution_url import build_node_url_for_street

    def boom(*a, **k):
        raise AssertionError("resolver must not run when spot params exist")

    url = build_node_url_for_street(_h3639_spot_context(), "turn", _resolver=boom)
    qs = parse_qs(urlparse(url).query)
    assert qs["flop_actions"] == ["X-R1.4-C"]
    assert qs["turn_actions"] == ["X"]          # hero's turn decision node
    assert "river_actions" not in qs
    assert qs["board"] == ["9s9c5cKs"]          # flop + turn, canonical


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
    qs = parse_qs(urlparse(url).query)
    assert qs["gametype"] == ["MTTGeneral_8m"]
    assert qs["stacks"] == [stacks]
    assert qs["history_spot"] == ["0"]

    params.pop("stacks")
    params["preflop_actions"] = "F-F"
    assert build_last_node_url(context, _resolver=resolver) is None
    assert _gsu.build_node_url_for_street(context, "preflop", _resolver=resolver) is None


def test_single_live_study_button_preserves_graded_turn_node():
    hand = {"solution_size": "single", "hero_hand": "AsKs",
            "streets": [{"board": "Qc7s5s"}, {"card": "7d"}]}
    params = {"gametype": "MTTGeneral_8m", "depth": 25.125, "stacks": "-".join(["25.125"] * 8),
              "preflop_actions": "F-F-R2-F-F-C-F-F", "flop_actions": "X-X", "turn_actions": "R1.6"}
    url = _gsu.build_last_hero_hand_url(hand, [{"street": "turn", "solver_params": params}],
                                           _resolver=lambda *_: _H3476_RESOLVED)
    qs = parse_qs(urlparse(url).query)
    assert qs["gametype"] == ["MTTGeneral_8m"]
    assert qs["stacks"] == [params["stacks"]]
    assert qs["board"] == ["Qc7s5s7d"]
    assert qs["turn_actions"] == ["R1.6"]
    assert qs["history_spot"] == ["11"]


def test_single_unequal_stack_approximation_remains_reviewable_but_excluded():
    hand = {"solution_size": "single", "hero_hand": "AKo", "hero_position": "CO"}
    stacks = "48.125-16.125-18.125-28.125-63.125-71.125-33.125-83.125"
    params = {"gametype": "MTTGeneral_8m", "depth": 48.125, "stacks": stacks,
              "preflop_actions": "F-RAI-C-F"}
    decision = {"street": "preflop", "solver_params": params, "ev_loss_bb": 0,
                "excluded": True, "approx_flags": ["single_stack_approximation"]}
    url = _gsu.build_last_hero_hand_url(hand, [decision])
    qs = parse_qs(urlparse(url).query)
    assert qs["depth"] == ["48.125"]
    assert qs["stacks"] == [stacks]
    assert qs["preflop_actions"] == ["F-RAI-C-F"]
    assert decision["excluded"]
    assert _gsu.build_last_hero_hand_url(hand, [{**decision, "ev_loss_bb": None}]) is None
