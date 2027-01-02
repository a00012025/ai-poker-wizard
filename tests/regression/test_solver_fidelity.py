"""Compare archived GTOW decisions with their local reconstruction."""


import pytest

from src.gtow.reconstruct import reconstruct_analyze_hand
from src.solver.fidelity import (
    compare_decisions,
    compare_hand,
    gtow_decisions,
    own_decisions,
)
from tests.regression.ledger_fixtures import _archive, _load_fix, _point
from tests.regression.solver_hands import street


def _replay(prefix):
    row, detail = _archive(prefix)
    return reconstruct_analyze_hand(dict(
        gtow_hand_id=row["hand_id"], position=row["player_position"], hero_hand=row["hero_hand"],
        total_players=row["total_players"], preflop_depth_bb=row["preflop_game_depth"],
    ), detail)


@pytest.mark.integration
def test_fidelity_reconstructs_exact_real_action_stream_and_suits():
    hand = _replay("eef0b07b")
    assert hand["hero_hand"] == "Qh8c"
    assert hand["player_stacks"] == [33.928, 5.8, 38.992, 16.542, 36.333, 34.692, 37.17]
    assert round(hand["effective_bb"], 3) == 34.692, (
        "effective depth comes from real hero/villain stacks, not list-row hero depth"
    )
    assert hand["preflop_actions"] == "F-F-F-F-F-R2.5-C"
    assert hand["streets"][0]["board"] == "Kh6h4h"
    assert [(a["position"], a["action"], a["size"])
               for a in hand["streets"][2]["actions"]] == [("SB", "X", 0.0), ("BB", "R16.642", 16.642), ("SB", "F", 0.0)]


def test_fidelity_reconstructs_variable_gtow_ante_from_initial_pot():
    """GTOW real hands can use 0.15bb ante. Reconstruct it from the pot before
    the first action instead of forcing MTTGeneral's 0.125 default."""
    from src.gtow.reconstruct import _attach_real_stacks_and_effective
    order = ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    players = [
        {"position": pos, "stack": "30", "chips_on_table": str(posted)}
        for pos, posted in zip(order, [0, 0, 0, 0, 0, 0, 0.5, 1.0])
    ]
    detail = {"game_analysis": {"game_points": [{
        "real_game": {"current_street": {"type": "PREFLOP"},
                      "pot": "2.7", "players": players},
        "real_game_action": {"position": "UTG", "code": "F"},
    }]}}
    hand = {}
    _attach_real_stacks_and_effective(hand, detail, "BB", 8)
    assert hand["ante_per_player"] == 0.15


@pytest.mark.integration
def test_fidelity_reconstruction_stops_when_hero_folds():
    """Villain action after hero exits must not be replayed into invalid solver nodes."""
    detail = {"players_dealt": 6, "boards": ["Kc6c2d"], "game_analysis": {"game_points": [
        _point("PREFLOP", "LJ", "F"), _point("PREFLOP", "HJ", "R2", 2),
        _point("PREFLOP", "CO", "F"), _point("PREFLOP", "BTN", "F"),
        _point("PREFLOP", "SB", "F"),
        _point("PREFLOP", "BB", "R4.5", 4.5), _point("PREFLOP", "HJ", "C", 4.5),
        _point("FLOP", "BB", "X"), _point("FLOP", "HJ", "X"),
    ]}}
    row = {"gtow_hand_id": "folded", "position": "SB", "hero_hand": "9c6h",
           "total_players": 6, "preflop_depth_bb": 35.125}
    hand = reconstruct_analyze_hand(row, detail)
    assert hand["preflop_actions"] == "F-R2-F-F-F"
    assert hand["streets"] == []

    folded = _replay("bed8860a")
    assert folded["effective_bb"] == 20.0, "analysis replay uses GTOW's graded solver-avatar depth"
    assert folded["ledger_preflop_depth_bb"] == 22.222, (
        "the list-row/physical depth remains available as audit metadata"
    )


@pytest.mark.integration
def test_analyze_unopened_fold_keeps_effective_depth_not_hero_stack(monkeypatch):
    from tests.regression.solver_hands import hand, offline_analyzer

    case = hand("SB", 25, "F-F-F-F-F-F-F", hero_hand="72o", hero_starting_stack=58)
    result = offline_analyzer(monkeypatch)(case)
    assert result["hero_spots"][0]["params"]["depth"] == 25.125


def test_fidelity_reconstruction_preserves_allin_semantics_for_analyze():
    from src.gtow.reconstruct import _restore_analyze_allins
    hand = dict(preflop_actions="F-R20-C", streets=[street("AsKd2c", ("BB", "R10", 10))])
    detail = {"game_analysis": {"game_points": [
        _point("PREFLOP", "BTN", "F"), _point("PREFLOP", "SB", "RAI", 20),
        _point("PREFLOP", "BB", "C", 20), _point("FLOP", "BB", "RAI", 10),
    ]}}
    _restore_analyze_allins(hand, detail)
    assert hand["preflop_actions"] == "F-AI20-C"
    assert hand["streets"][0]["actions"][0]["action"] == "AI"
    assert hand["streets"][0]["actions"][0]["allin"] is True


def test_fidelity_extracts_gtow_decisions_and_acceptable_actions():
    decs = gtow_decisions(
        _load_fix("detail_eef0b07b.json"), "SB", solution_status="OK")
    assert [d["key"] for d in decs] == ["preflop:0", "flop:0", "turn:0", "turn:1", "river:0", "river:1"]
    river = decs[-1]
    assert round(river["ev_loss_bb"], 4) == 22.6627
    assert river["taken_code"] == "F"
    assert "C" in river["acceptable_codes"]
    assert "AI" in river["acceptable_codes"]
    assert river["gtow_excluded"] is False


def test_fidelity_skips_downstream_combo_after_zero_frequency_action():
    # a54afc05 and 104beb84 lost reach after the zero-frequency flop call.
    common = {
        "gametype": "MTTGeneral", "depth": 30.125, "board": "Kc5d3h",
        "preflop_actions": "F-F-F-F-R2.1-F-F-R8.2-C",
        "flop_actions": "R8.95", "turn_actions": "", "river_actions": "",
    }
    flop = dict(common, street="flop", decision_idx=0, key="flop:0", taken_code="C",
                best_code="C", acceptable_codes=["C"], solver_ev_loss_bb=0., taken_freq=0.)
    turn = dict(flop, street="turn", key="turn:0", board="Kc5d3h2c", flop_actions="R8.95-C",
                turn_actions="AI", taken_code="F", solver_ev_loss_bb=13.18)
    gtow = [flop, turn]
    own = [dict(flop, has_solution=True, in_range=True, ev_loss_bb=0.),
           dict(turn, has_solution=True, in_range=False, best_code="", ev_loss_bb=None, taken_freq=None)]
    rows = compare_decisions(gtow, own)
    assert rows[0]["status"] == "match"
    assert rows[1]["status"] == "skipped_own_offtree_continuation"


@pytest.mark.integration
def test_fidelity_preserves_rare_nine_max_squeeze_truth():
    """Frozen real case: physical UTG+2 and hero's BTN squeeze must survive ingestion."""
    detail = _load_fix("detail_bee60039.json")
    row = {
        "gtow_hand_id": "bee60039-cf87-4beb-8443-3b1d73b59a51",
        "position": "BTN", "hero_hand": "AsKs", "total_players": 9,
        "preflop_depth_bb": 54.483,
    }
    hand = reconstruct_analyze_hand(row, detail)
    assert hand["players_at_table"] == 9
    assert round(hand["effective_bb"], 3) == 28.260, (
        "UTG+1 is the binding postflop opponent, so GTOW grades the 30bb tree"
    )
    assert len(hand["player_stacks"]) == 9
    assert hand["preflop_actions"] == "F-R2-F-F-F-C-R5.5-F-F-C-F"
    assert any(a["position"] == "UTG+1" for a in hand["streets"][0]["actions"])
    decs = gtow_decisions(detail, "BTN", solution_status="OK")
    assert [d["key"] for d in decs] == ["preflop:0", "flop:0", "turn:0"]
    assert decs[0]["taken_code"] == "R7.4"
    assert decs[-1]["best_code"] == "AI"
    assert round(decs[-1]["ev_loss_bb"], 3) == 7.884


def test_analyze_maps_safe_nine_max_hand_to_mtt_tree_without_losing_display_seat():
    from src.hands.input import _map_9max_mtt_to_solver_tree
    hand = {
        "gametype": "MTTGeneral", "players_at_table": 9, "num_players": 9,
        "hero_position": "UTG+1", "preflop_actions": "F-R2-F-F-F-F-F-F-C",
        "player_stacks": list(range(10, 19)),
    }
    streets = [street("AsKd2c", ("UTG+1", "X"), ("BB", "X"))]
    hand["streets"] = streets
    mapped, mapped_streets, meta = _map_9max_mtt_to_solver_tree(hand, streets)
    assert mapped["preflop_actions"] == "R2-F-F-F-F-F-F-C"
    assert mapped["hero_position"] == "UTG"
    assert mapped["players_at_table"] == 8
    assert mapped["player_stacks"] == list(range(11, 19))
    assert mapped_streets[0]["actions"][0]["position"] == "UTG"
    assert mapped["streets"][0]["actions"][0]["position"] == "UTG"
    assert meta["physical_hero"] == "UTG+1"
    unsafe = {**hand, "preflop_actions": "R2-F-F-F-F-F-F-F-C"}
    untouched, _, unsafe_meta = _map_9max_mtt_to_solver_tree(unsafe, streets)
    assert untouched["preflop_actions"] == unsafe["preflop_actions"]
    assert unsafe_meta is None, "a voluntary physical-UTG action cannot be erased"


@pytest.mark.integration
def test_fidelity_gtow_unknown_is_skipped_not_failed():
    lr, det = _archive("eef0b07b")
    det["game_analysis"]["warning_status"] = "NO_GTO_SOLUTION"
    gtow = gtow_decisions(det, "SB", solution_status="NO_GTO_SOLUTION")
    first = dict(gtow[0], best_code="F", ev_loss_bb=99.0, taken_freq=0.0,
                 has_solution=True, in_range=True)
    own = [first, dict(first, street="flop", decision_idx=0, key="flop:0")]
    rows = compare_decisions([gtow[0]], own, gtow_hand_unknown=True)
    assert rows[0]["status"] == "skipped_gtow_unknown"
    assert rows[1]["status"] == "skipped_gtow_unknown", (
        "fallback-only streets are skipped when GTOW could not grade the hand"
    )
    hand_row = {
        "gtow_hand_id": lr["hand_id"], "position": "SB", "hero_hand": "Qh8c",
        "total_players": 7, "preflop_depth_bb": 35.125,
        "solution_status": "NO_GTO_SOLUTION",
    }
    def must_not_run(_hand):
        raise AssertionError("analyze fallback must not run when GTOW has no oracle")
    checked = compare_hand(hand_row, det, analyze_fn=must_not_run)
    assert checked["decisions"]
    assert all(d["status"] == "skipped_gtow_unknown" for d in checked["decisions"])


@pytest.mark.parametrize("actions", [
    [],
    [{"selected": True, "frequency": "0.33", "correctness": None,
      "ev": None, "ev_loss": None, "action": {"code": "F"}}],
])
def test_fidelity_gtow_ungraded_terminal_action_is_skipped_not_extra(actions):
    detail = {"game_analysis": {"game_points": [{
        "real_game": {"current_street": {"type": "FLOP"}},
        "real_game_action": {"position": "BB", "code": "C"},
        "analysis_solved": {"available_actions": actions},
        "has_solution": True,
    }]}}
    gtow = gtow_decisions(detail, "BB")
    assert gtow[0]["gtow_ungraded"]
    own = [{"key": "flop:0", "street": "flop", "decision_idx": 0}]
    assert compare_decisions(gtow, own)[0]["status"] == "skipped_gtow_ungraded"


@pytest.mark.parametrize("archive,local,status", [
    ({}, {}, "match"),  # mixed-action EV loss within tolerance
    ({}, {"depth": 30.125}, "node_mismatch"),
    ({"depth": 34.692}, {}, "match"),  # same canonical solver bucket
    ({"solver_ev_loss_bb": 0.17}, {"ev_loss_bb": 0.17}, "match"),
    ({"river_actions": "X-R10"}, {"river_actions": "X-R9.5"}, "match"),
    ({"river_actions": "X-R10"}, {"river_actions": "X-R5"}, "node_mismatch"),
    ({"river_actions": "X", "taken_code": "R11.45", "taken_pot_pct": 0.50},
     {"river_actions": "X", "taken_code": "R30", "taken_pot_pct": 0.604}, "match"),
    # eef0b07b: a historical sized bet vs a current shove cannot mask a wrong depth.
    ({"solver_ev_loss_bb": 22.66}, {"river_actions": "X-AI", "ev_loss_bb": 18.1},
     "skipped_solver_tree_semantic_drift"),
    ({"solver_ev_loss_bb": 22.66}, {"river_actions": "X-AI", "ev_loss_bb": 18.1, "depth": 30.125},
     "node_mismatch"),
])
def test_fidelity_requires_same_node_before_ev_parity(archive, local, status):
    node = {
        "street": "river", "decision_idx": 0, "key": "river:0",
        "gametype": "MTTGeneral", "depth": 35.125, "board": "Kh6h4hQs8s",
        "preflop_actions": "F-F-F-F-F-F-R3.5-C", "flop_actions": "R2-C",
        "turn_actions": "X-R9-C", "river_actions": "X-R16.65",
        "taken_code": "F", "best_code": "C", "acceptable_codes": ["C", "AI"],
    }
    gtow = {**node, "ev_loss_bb": 0.0, "taken_freq": 0.20, "gtow_excluded": False, **archive}
    own = {**node, "ev_loss_bb": 0.02, "taken_freq": 0.21,
           "has_solution": True, "in_range": True, **local}
    row, = compare_decisions([gtow], [own])
    assert row["status"] == status
    if "depth" in local:
        assert "depth" in row["node_differences"]


@pytest.mark.integration
def test_fidelity_own_metrics_read_preflop_strategy_arrays():
    from src.solver.strategy import HAND_TO_169
    idx = HAND_TO_169["53o"]
    def at_combo(value):
        values = [0.0] * 169
        values[idx] = value
        return values

    solution = {
        "players_info": [{"player": {"position": "SB"}, "range": at_combo(1),
                          "simple_hand_counters": {"53o": {
                              "actions_total_frequencies": {"F": 1.0, "C": 0.0}}}}],
        "action_solutions": [
            {"action": {"code": code}, "evs": at_combo(ev), "strategy": at_combo(freq)}
            for code, ev, freq in [("F", 0, 1), ("C", -.5, 0)]
        ],
    }
    result = {
        "hero_position": "SB",
        "preflop_actions": "F-F-F-F-F-F-F",
        "hero_spots": [{"street": "preflop",
                        "solver_hero_pos": "SB", "params": {
                            "gametype": "MTTGeneral", "depth": 20.125,
                            "preflop_actions": "F-F-F-F-F-F"}}],
        "solutions": [solution],
    }
    dec = own_decisions(result, "5c3d")[0]
    assert dec["best_code"] == "F"
    assert dec["taken_code"] == "F", "initial action is derived from full line after params prefix"
    assert dec["ev_loss_bb"] == 0.0
    assert dec["taken_freq"] == 1.0


def test_fidelity_sample_is_deterministic_and_rare_first():
    from scripts.analysis_fidelity_check import select_sample
    rows = [
        {"gtow_hand_id": "five", "pot_type": "5bet", "total_players": 8},
        {"gtow_hand_id": "hu", "pot_type": "SRP", "total_players": 2},
        {"gtow_hand_id": "nine", "pot_type": "SRP", "total_players": 9},
        {"gtow_hand_id": "four", "pot_type": "4bet", "total_players": 8},
        {"gtow_hand_id": "sq", "pot_type": "Squeeze", "total_players": 8},
        {"gtow_hand_id": "ai", "pot_type": "SRP", "total_players": 8, "has_allin": True},
        {"gtow_hand_id": "multi", "pot_type": "SRP", "total_players": 8,
         "has_multi_decision": True},
        {"gtow_hand_id": "base", "pot_type": "SRP", "total_players": 8,
         "total_ev_loss_bb": 9.0},
    ]
    a = select_sample(rows, 8, 7)
    b = select_sample(rows, 8, 7)
    assert [r["gtow_hand_id"] for r in a] == [r["gtow_hand_id"] for r in b]
    assert (({"fivebet", "heads_up", "nine_max", "fourbet", "squeeze", "allin"}
                <= {r["sample_reason"] for r in a}))


@pytest.mark.integration
def test_fidelity_resume_and_report_exclude_noncomparable_from_denominator(tmp_path):
    from scripts.analysis_fidelity_check import (
        append_result,
        load_completed,
        render_report,
    )

    statuses = ["match", "skipped_gtow_unknown", "skipped_own_offtree_continuation",
                "skipped_solver_tree_semantic_drift"]
    results = [
        dict(gtow_hand_id=f"h{i}", decisions=[dict(key=stage + ":0", status=status, gtow={}, own={})])
        for i, (stage, status) in enumerate(zip(["preflop", "flop", "turn", "river"], statuses), 1)
    ]
    path = tmp_path / "results.jsonl"
    append_result(path, results[0])
    with path.open("a") as stream:
        stream.write("not-json\n")
    assert load_completed(path) == {"h1"}
    report = render_report(results)
    assert "GTOW-unknown decisions skipped: 1" in report
    assert "local zero-frequency continuations skipped: 1" in report
    assert "archived/current semantic tree drifts skipped: 1" in report
    assert "exact comparable matches: 1/1" in report


def test_seven_max_first_seat_is_consistent_through_hero_fold():
    seats = ["UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    points = [_point("PREFLOP", "UTG+1", "R2", 2),
              *(_point("PREFLOP", p, "F") for p in seats[1:-1]),
              _point("PREFLOP", "BB", "C"), _point("FLOP", "BB", "R3", 3),
              _point("FLOP", "UTG+1", "F")]
    points[0]["real_game"]["players"] = [
        {"position": p, "stack": 16 + i} for i, p in enumerate(seats)]
    detail = {"players_dealt": 7, "boards": ["Kc6c2d"], "game_analysis": {"game_points": points}}
    hand = reconstruct_analyze_hand({"position": "UTG+1"}, detail)
    assert hand["hero_position"] == "UTG"
    assert hand["hero_starting_stack"] == hand["player_stacks"][0] == 16
    assert hand["streets"][0]["actions"][-1]["position"] == "UTG"
    assert points[-1]["real_game_action"]["position"] == "UTG+1"
