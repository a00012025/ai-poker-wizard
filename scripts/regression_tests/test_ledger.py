"""GTOW decision distillation, action-line taxonomy and analysis fidelity."""


import json

import pytest

from regression_tests.harness import SCRIPTS_DIR


def _load_fix(name):
    return json.loads((SCRIPTS_DIR / "fixtures" / "gtow" / name).read_text())


def _archive(prefix):
    rows = _load_fix("list_rows.json")
    row, = (r for key, r in rows.items() if key.startswith(prefix))
    return row, _load_fix(f"detail_{prefix}.json")


@pytest.mark.integration
def test_distill_river_blunder_hand():
    from ledger_distill import distill_hand
    lr, det = _archive("eef0b07b")
    hand, decs = distill_hand(lr, det)

    assert hand["gtow_hand_id"] == "eef0b07b-23b6-4fe0-bcc6-41d83629583c"
    assert hand["position"] == "SB"
    assert round(hand["total_ev_loss_bb"], 4) == 22.6627
    assert hand["hand_correctness"] == "BLUNDER"

    assert len(decs) == 6
    assert [d["street"] for d in decs] == ["preflop", "flop", "turn", "turn", "river", "river"]
    assert [d["decision_idx"] for d in decs] == [0, 0, 0, 1, 0, 1]

    pre = decs[0]
    assert "family" not in pre, "legacy family taxonomy no longer written by distill (§4.2)"
    assert pre["correctness"] == "BEST_MOVE"
    assert pre["ev_loss_bb"] == 0.0
    assert pre["depth_band"] == "25_40"
    assert pre["strategy_context"] == "chipev"

    flop = decs[1]
    assert flop["correctness"] == "CORRECT_MOVE"

    riv = decs[5]
    assert riv["taken_code"] == "F"
    assert riv["best_code"] == "C"
    assert riv["correctness"] == "BLUNDER"
    assert round(riv["ev_loss_bb"], 4) == 22.6627
    assert round(riv["hand_eq"], 4) == 0.7069
    assert riv["facing"].startswith("vs_R"), riv["facing"]
    assert "chipev_grading" in riv["approx_flags"]
    assert riv["excluded"] is False

    # fidelity property: per-decision losses sum to hand total
    assert round(sum(d["ev_loss_bb"] for d in decs), 4) == round(hand["total_ev_loss_bb"], 4)


@pytest.mark.integration
def test_distill_preflop_fold_hand():
    from ledger_distill import distill_hand
    lr, det = _archive("bed8860a")
    hand, decs = distill_hand(lr, det)
    assert len(decs) == 1
    assert decs[0]["street"] == "preflop"
    assert decs[0]["taken_code"] == "F"
    assert decs[0]["correctness"] == "BEST_MOVE"
    assert decs[0]["depth_band"] == "15_25"
    assert hand["total_ev_loss_bb"] == 0.0


@pytest.mark.integration
def test_distill_marks_icm_as_a_dimension_not_a_new_taxonomy():
    from ledger_distill import distill_hand
    lr, det = _archive("bed8860a")
    for point in det["game_analysis"]["game_points"]:
        point["gametype"] = "MTTGeneral_ICM8m1000PTFT"

    _, decs = distill_hand(lr, det)

    assert "spot_leaf" not in decs[0], "full-detail taxonomy stays owned by backfill_spots"
    assert decs[0]["strategy_context"] == "icm"
    assert "chipev_grading" not in decs[0]["approx_flags"]


def _list_only_row(**overrides):
    row = {
        "hand_id": "list-only-test", "played_at": "2026-07-15T00:00:00Z",
        "player_position": "BB", "total_players": 3, "preflop_game_depth": 30.125,
        "solution_status": "OK", "total_ev_loss": 0.0, "total_ev_loss_as_pot": 0.0,
        "boards": [""], "pot_type": "Preflop", "hero_hand": "7c2d",
        "actions_with_correctness_preflop": [
            {"action_code": "F", "correctness": None},
            {"action_code": "F", "correctness": None},
            {"action_code": "X", "correctness": "BEST_MOVE"},
        ],
        "actions_with_correctness_flop": None,
        "actions_with_correctness_turn": None,
        "actions_with_correctness_river": None,
    }
    row.update(overrides)
    return row


@pytest.mark.integration
def test_list_only_distill_preflop_fold_is_complete_and_provenanced():
    from ledger_distill import distill_hand_from_list
    rows = _load_fix("list_rows.json")
    row = rows["bed8860a-442b-4478-a9b4-8acfd52b6143"]
    hand, decs = distill_hand_from_list(row)
    assert hand["gtow_hand_id"] == row["hand_id"]
    assert len(decs) == 1
    d = decs[0]
    assert (d["street"], d["decision_idx"], d["taken_code"]) == ("preflop", 0, "F")
    assert d["grader"] == "gtow_list"
    assert d["best_code"] == "F"
    assert d["ev_loss_bb"] == 0.0
    assert d["approx_flags"] == ["list_only"]
    assert d["strategy_context"] == "chipev"
    assert d["spot_leaf"] == "SB_RFI"
    assert d["pot_type"] == "unopened"


@pytest.mark.integration
def test_list_only_distill_preflop_3bet_line():
    from ledger_distill import distill_hand_from_list
    row = _list_only_row(
        player_position="BTN", total_players=6,
        actions_with_correctness_preflop=[
            {"action_code": "R2", "correctness": None},
            {"action_code": "R6", "correctness": None},
            {"action_code": "F", "correctness": None},
            {"action_code": "F", "correctness": "BEST_MOVE"},
        ],
    )
    _, decs = distill_hand_from_list(row)
    assert len(decs) == 1
    assert decs[0]["spot_category"] == "vs3bet"
    assert "vs3bet" in decs[0]["spot_leaf"]


@pytest.mark.integration
def test_list_only_distill_hu_postflop_reconstructs_positions_and_taxonomy():
    from ledger_distill import distill_hand_from_list
    row = _list_only_row(
        player_position="BB", total_players=3, boards=["AsKd2c7h"], pot_type="SRP",
        actions_with_correctness_preflop=[
            {"action_code": "R2", "correctness": None},
            {"action_code": "F", "correctness": None},
            {"action_code": "C", "correctness": "BEST_MOVE"},
        ],
        actions_with_correctness_flop=[
            {"action_code": "X", "correctness": "BEST_MOVE"},
            {"action_code": "X", "correctness": None},
        ],
        actions_with_correctness_turn=[
            {"action_code": "X", "correctness": "BEST_MOVE"},
            {"action_code": "B", "correctness": None},
            {"action_code": "C", "correctness": "BEST_MOVE"},
        ],
    )
    _, decs = distill_hand_from_list(row)
    assert [(d["street"], d["decision_idx"], d["taken_code"]) for d in decs] == [
        ("preflop", 0, "C"), ("flop", 0, "X"),
        ("turn", 0, "X"), ("turn", 1, "C"),
    ]
    assert decs[1]["spot_leaf"] == "flop:SRP:BBvLP:OOP:first_to_act"
    assert decs[3]["facing"] == "vs_bet"


@pytest.mark.integration
def test_list_only_distill_falls_back_on_multiway_postflop_and_lossy_hand():
    from ledger_distill import ListOnlyReconstructionError, distill_hand_from_list
    multiway = _list_only_row(
        player_position="BB", total_players=4, boards=["AsKd2c"], pot_type="SRP",
        actions_with_correctness_preflop=[
            {"action_code": "R2", "correctness": None},
            {"action_code": "C", "correctness": None},
            {"action_code": "C", "correctness": None},
            {"action_code": "C", "correctness": "BEST_MOVE"},
        ],
        actions_with_correctness_flop=[
            {"action_code": "X", "correctness": None},
            {"action_code": "X", "correctness": "BEST_MOVE"},
        ],
    )
    for row in (multiway, _list_only_row(total_ev_loss=0.01)):
        with pytest.raises(ListOnlyReconstructionError):
            distill_hand_from_list(row)


def test_list_only_threshold_requires_solved_exact_zero():
    from ledger_distill import should_skip_zeroloss_detail
    assert should_skip_zeroloss_detail(_list_only_row()) is True
    assert should_skip_zeroloss_detail(_list_only_row(total_ev_loss=0.000001)) is False
    assert should_skip_zeroloss_detail(_list_only_row(total_ev_loss=None)) is False
    assert should_skip_zeroloss_detail(_list_only_row(solution_status="NO_SOLUTION")) is False


@pytest.mark.integration
@pytest.mark.parametrize("field,value,flag", [
    ("warning_status", "SOMETHING_ODD", "warning:SOMETHING_ODD"),
    ("approximation_reason", "NEAREST_DEPTH", "approx:NEAREST_DEPTH"),
    ("solution_status", "NO_SOLUTION", "solution:NO_SOLUTION"),
])
def test_solved_nodes_retain_hand_level_warning_without_exclusion(field, value, flag):
    from ledger_distill import distill_hand

    row, detail = _archive("eef0b07b")
    target = row if field == "solution_status" else detail["game_analysis"]
    target[field] = value
    _, decisions = distill_hand(row, detail)
    assert decisions and all(not d["excluded"] and flag in d["approx_flags"] for d in decisions)


@pytest.mark.integration
def test_distill_excludes_only_the_unsolved_hero_node_in_a_partial_hand():
    """Hand-level NO_GTO_SOLUTION is compatible with partial, usable nodes.

    Session statistics must keep hero nodes explicitly marked solved while
    still failing closed for a target hero node whose own ``has_solution`` is
    false.  This guards the BB 77 squeeze-jam regression from 2026-08-08.
    """
    from ledger_distill import distill_hand
    lr, detail = _archive("eef0b07b")
    lr["solution_status"] = "NO_GTO_SOLUTION"
    detail["game_analysis"]["warning_status"] = "NO_GTO_SOLUTION"

    _, solved = distill_hand(lr, detail)
    assert solved and not any(d["excluded"] for d in solved)
    assert all(d["confidence"] > 0 for d in solved), "hand-level status alone must not zero node confidence"
    assert all("solution:NO_GTO_SOLUTION" in d["approx_flags"] for d in solved)
    assert all("warning:NO_GTO_SOLUTION" in d["approx_flags"] for d in solved)
    assert all("node:solved_partial_hand" in d["approx_flags"] for d in solved)

    first_hero = next(
        gp for gp in detail["game_analysis"]["game_points"]
        if (gp.get("real_game_action") or {}).get("position") == lr["player_position"]
        and any(a.get("selected") for a in
                (gp.get("analysis_solved") or {}).get("available_actions", []))
    )
    first_hero["has_solution"] = False
    _, partial = distill_hand(lr, detail)
    assert partial[0]["excluded"], "the unsolved target node must remain excluded"
    assert partial[0]["confidence"] == 0.0
    assert "node:no_solution" in partial[0]["approx_flags"]
    assert "node:solved_partial_hand" not in partial[0]["approx_flags"]
    assert not any(d["excluded"] for d in partial[1:]), (
        "an unsolved node must not poison later solved hero nodes"
    )


@pytest.mark.integration
def test_distill_uses_decision_solver_depth_not_list_depth():
    """The list-row depth is audit metadata; taxonomy and drills must use the
    GTOW game-point depth that actually graded this hero decision."""
    from ledger_distill import distill_hand
    lr, det = _archive("bed8860a")
    lr["preflop_game_depth"] = 54.483

    _, decs = distill_hand(lr, det)
    assert len(decs) == 1
    d = decs[0]
    assert d["played_depth_bb"] == 54.483
    assert d["solver_depth_bb"] == 20.0
    assert d["depth_band"] == "15_25"
    assert d["confidence"] == 1.0, "a legitimate binding-effective stack gap is not low confidence"
    assert "played_solver_depth_gap" in d["approx_flags"]
    assert "depth_snap_gap" not in d["approx_flags"]

    from spot_taxonomy import walk_spots
    spots = list(walk_spots(lr, det))
    assert spots[0]["tags"]["eff_stack"] == "short"
    assert spots[0]["tags"]["depth_band"] == "15_25"
    assert spots[0]["tags"]["played_depth_bb"] == 54.483
    assert spots[0]["tags"]["solver_depth_bb"] == 20.0
    assert spots[0]["parent"] == "SB_RFI"


@pytest.mark.integration
def test_gtow_canonical_depth_encoding_boundaries():
    """GTOW encodes canonical tree depths as bb+0.125; stack categories and
    stored solver depth use human bb, especially at 20/50 boundaries."""
    from ledger_distill import decode_gtow_depth
    from spot_taxonomy import eff_stack_cat
    for encoded, expected in ((10.125, 10), (15.125, 15), (20.125, 20),
                              (25.125, 25), (40.125, 40), (50.125, 50)):
        decoded = decode_gtow_depth(encoded)
        assert decoded == float(expected)
    assert eff_stack_cat(decode_gtow_depth(20.125)) == "short"
    assert eff_stack_cat(decode_gtow_depth(50.125)) == "medium"
    assert decode_gtow_depth(34.692) == 34.692, "non-canonical decision-local depths remain exact"


@pytest.mark.integration
def test_distill_confidence_is_not_hardcoded():
    """Missing decision depth is a real low-confidence fallback and must be
    distinguishable from authoritative GTOW game-point grading."""
    from ledger_distill import MIN_STATS_CONFIDENCE, distill_hand
    lr, det = _archive("bed8860a")
    for gp in det["game_analysis"]["game_points"]:
        gp.pop("depth", None)
    _, decs = distill_hand(lr, det)
    assert decs[0]["confidence"] < MIN_STATS_CONFIDENCE
    assert "missing_solver_depth" in decs[0]["approx_flags"]


# ── GTOW Analyzer vs analyze_hand fidelity ──

@pytest.mark.integration
def test_fidelity_reconstructs_exact_real_action_stream_and_suits():
    """The comparator must start from GTOW real actions, not ledger summaries."""
    from analysis_fidelity_check import reconstruct_analyze_hand
    rows = _load_fix("list_rows.json")
    lr = rows["eef0b07b-23b6-4fe0-bcc6-41d83629583c"]
    row = {
        "gtow_hand_id": lr["hand_id"], "position": lr["player_position"],
        "hero_hand": lr["hero_hand"], "total_players": lr["total_players"],
        "preflop_depth_bb": lr["preflop_game_depth"],
    }
    hand = reconstruct_analyze_hand(row, _load_fix("detail_eef0b07b.json"))
    assert hand["hero_hand"] == "Qh8c"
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
    from analysis_fidelity_check import _attach_real_stacks_and_effective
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
    from analysis_fidelity_check import reconstruct_analyze_hand
    def gp(street, pos, code, size=0):
        return {"gametype": "MTTGeneral", "real_game": {
                    "current_street": {"type": street}, "board": "Kc6c2d"},
                "real_game_action": {"position": pos, "code": code, "betsize": str(size)}}
    detail = {"players_dealt": 6, "boards": ["Kc6c2d"], "game_analysis": {"game_points": [
        gp("PREFLOP", "LJ", "F"), gp("PREFLOP", "HJ", "R2", 2),
        gp("PREFLOP", "CO", "F"), gp("PREFLOP", "BTN", "F"),
        gp("PREFLOP", "SB", "F"),
        gp("PREFLOP", "BB", "R4.5", 4.5), gp("PREFLOP", "HJ", "C", 4.5),
        gp("FLOP", "BB", "X"), gp("FLOP", "HJ", "X"),
    ]}}
    row = {"gtow_hand_id": "folded", "position": "SB", "hero_hand": "9c6h",
           "total_players": 6, "preflop_depth_bb": 35.125}
    hand = reconstruct_analyze_hand(row, detail)
    assert hand["preflop_actions"] == "F-R2-F-F-F"
    assert hand["streets"] == []

    rows = _load_fix("list_rows.json")
    lr = rows["bed8860a-442b-4478-a9b4-8acfd52b6143"]
    folded = reconstruct_analyze_hand({
        "gtow_hand_id": lr["hand_id"], "position": lr["player_position"],
        "hero_hand": lr["hero_hand"], "total_players": lr["total_players"],
        "preflop_depth_bb": lr["preflop_game_depth"],
    }, _load_fix("detail_bed8860a.json"))
    assert folded["effective_bb"] == 20.0, "analysis replay uses GTOW's graded solver-avatar depth"
    assert folded["ledger_preflop_depth_bb"] == 22.222, (
        "the list-row/physical depth remains available as audit metadata"
    )


@pytest.mark.gtow
@pytest.mark.integration
def test_analyze_unopened_fold_keeps_effective_depth_not_hero_stack():
    """Only an actual RFI uses hero's own open depth. Folding in an unopened
    pot stays on the imported/effective decision tree (1d2180ab et al.)."""
    from analyze_hand import analyze_hand_full
    result = analyze_hand_full({
        "gametype": "MTTGeneral", "players_at_table": 8,
        "hero_position": "SB", "hero_hand": "72o",
        "effective_bb": 25.0, "hero_starting_stack": 58.0,
        "preflop_actions": "F-F-F-F-F-F-F", "streets": [],
    })
    preflop = next(s for s in result["hero_spots"] if s["street"] == "preflop")
    assert preflop["params"]["depth"] == 25.125


def test_fidelity_reconstruction_preserves_allin_semantics_for_analyze():
    from analysis_fidelity_check import _restore_analyze_allins
    hand = {"preflop_actions": "F-R20-C", "streets": [
        {"board": "AsKd2c", "actions": [{"position": "BB", "action": "R10", "size": 10}]}
    ]}
    detail = {"game_analysis": {"game_points": [
        {"real_game": {"current_street": {"type": "PREFLOP"}},
         "real_game_action": {"position": "BTN", "code": "F", "betsize": "0"}},
        {"real_game": {"current_street": {"type": "PREFLOP"}},
         "real_game_action": {"position": "SB", "code": "RAI", "betsize": "20"}},
        {"real_game": {"current_street": {"type": "PREFLOP"}},
         "real_game_action": {"position": "BB", "code": "C", "betsize": "20"}},
        {"real_game": {"current_street": {"type": "FLOP"}},
         "real_game_action": {"position": "BB", "code": "RAI", "betsize": "10"}},
    ]}}
    _restore_analyze_allins(hand, detail)
    assert hand["preflop_actions"] == "F-AI20-C"
    assert hand["streets"][0]["actions"][0]["action"] == "AI"
    assert hand["streets"][0]["actions"][0]["allin"] is True


def test_fidelity_extracts_gtow_decisions_and_acceptable_actions():
    from analysis_fidelity_check import gtow_decisions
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
    """A current equilibrium cannot grade the next decision after hero took a
    zero-frequency branch. Keep the gap explicit, but do not call it a combo
    index/reach bug (a54afc05 and 104beb84)."""
    from analysis_fidelity_check import compare_decisions
    common = {
        "gametype": "MTTGeneral", "depth": 30.125, "board": "Kc5d3h",
        "preflop_actions": "F-F-F-F-R2.1-F-F-R8.2-C",
        "flop_actions": "R8.95", "turn_actions": "", "river_actions": "",
    }
    gtow = [
        {**common, "street": "flop", "decision_idx": 0, "key": "flop:0",
         "taken_code": "C", "best_code": "C", "acceptable_codes": ["C"],
         "solver_ev_loss_bb": 0.0, "taken_freq": 0.0},
        {**common, "street": "turn", "decision_idx": 0, "key": "turn:0",
         "board": "Kc5d3h2c", "flop_actions": "R8.95-C", "turn_actions": "AI",
         "taken_code": "F", "best_code": "C", "acceptable_codes": ["C"],
         "solver_ev_loss_bb": 13.18, "taken_freq": 0.0},
    ]
    own = [
        {**gtow[0], "has_solution": True, "in_range": True,
         "best_code": "C", "ev_loss_bb": 0.0},
        {**gtow[1], "has_solution": True, "in_range": False,
         "best_code": "", "ev_loss_bb": None, "taken_freq": None},
    ]
    rows = compare_decisions(gtow, own)
    assert rows[0]["status"] == "match"
    assert rows[1]["status"] == "skipped_own_offtree_continuation"


def test_fidelity_skips_unrepresentable_numeric_vs_allin_tree_drift():
    """A historical non-all-in 75% branch may exceed the current tree's shove.
    That is explicit solver-tree drift, not EV parity evidence (eef0b07b)."""
    from analysis_fidelity_check import compare_decisions
    gtow = [{
        "street": "river", "decision_idx": 0, "key": "river:0",
        "gametype": "MTTGeneral", "depth": 35.125, "board": "Kh6h4hQs8s",
        "preflop_actions": "R3.5-C", "flop_actions": "R2-C",
        "turn_actions": "X-R9-C", "river_actions": "X-R16.65",
        "taken_code": "F", "best_code": "C", "acceptable_codes": ["C"],
        "solver_ev_loss_bb": 22.66, "taken_freq": 0.0,
    }]
    own = [{
        **gtow[0], "river_actions": "X-AI", "has_solution": True,
        "in_range": True, "best_code": "C", "ev_loss_bb": 18.1,
    }]
    row = compare_decisions(gtow, own)[0]
    assert row["status"] == "skipped_solver_tree_semantic_drift"

    own[0]["depth"] = 30.125
    row = compare_decisions(gtow, own)[0]
    assert row["status"] == "node_mismatch", (
        "action semantic drift must not hide an independent depth mismatch"
    )


@pytest.mark.integration
def test_fidelity_preserves_rare_nine_max_squeeze_truth():
    """Frozen real case: physical UTG+2 and hero's BTN squeeze must survive ingestion."""
    from analysis_fidelity_check import gtow_decisions, reconstruct_analyze_hand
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
    from hand_input import _map_9max_mtt_to_solver_tree
    hand = {
        "gametype": "MTTGeneral", "players_at_table": 9, "num_players": 9,
        "hero_position": "UTG+1", "preflop_actions": "F-R2-F-F-F-F-F-F-C",
        "player_stacks": list(range(10, 19)),
    }
    streets = [{"board": "AsKd2c", "actions": [
        {"position": "UTG+1", "action": "X"},
        {"position": "BB", "action": "X"},
    ]}]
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
    from analysis_fidelity_check import compare_decisions, compare_hand, gtow_decisions
    lr, det = _archive("eef0b07b")
    det["game_analysis"]["warning_status"] = "NO_GTO_SOLUTION"
    gtow = gtow_decisions(det, "SB", solution_status="NO_GTO_SOLUTION")
    own = [{
        **{k: gtow[0].get(k) for k in ("street", "decision_idx", "key", "gametype", "depth",
                                        "board", "preflop_actions", "flop_actions",
                                        "turn_actions", "river_actions", "taken_code")},
        "best_code": "F", "ev_loss_bb": 99.0, "taken_freq": 0.0,
        "has_solution": True, "in_range": True,
    }]
    own.append({**own[0], "street": "flop", "decision_idx": 0, "key": "flop:0"})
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


def test_fidelity_gtow_ungraded_terminal_action_is_skipped_not_extra():
    """GTOW sometimes retains a real terminal all-in/call game-point without
    a selected Analyze action. It is ungraded evidence, not an invented local
    decision or an unknown-spot failure."""
    from analysis_fidelity_check import compare_decisions, gtow_decisions
    detail = {"game_analysis": {"game_points": [{
        "real_game": {"current_street": {"type": "FLOP"}},
        "real_game_action": {"position": "BB", "code": "C"},
        "analysis_solved": {"available_actions": []},
        "has_solution": True,
    }]}}
    gtow = gtow_decisions(detail, "BB")
    assert gtow[0]["gtow_ungraded"]
    own = [{"key": "flop:0", "street": "flop", "decision_idx": 0}]
    assert compare_decisions(gtow, own)[0]["status"] == "skipped_gtow_ungraded"

    detail["game_analysis"]["game_points"][0]["analysis_solved"] = {
        "available_actions": [{
            "selected": True, "frequency": "0.33", "correctness": None,
            "ev": None, "ev_loss": None, "action": {"code": "F"},
        }]
    }
    selected_but_ungraded = gtow_decisions(detail, "BB")
    assert selected_but_ungraded[0]["gtow_ungraded"]
    assert compare_decisions(selected_but_ungraded, own)[0]["status"] == "skipped_gtow_ungraded"


def test_fidelity_compare_requires_same_node_before_ev_parity():
    from analysis_fidelity_check import compare_decisions
    base = {
        "street": "river", "decision_idx": 0, "key": "river:0",
        "gametype": "MTTGeneral", "depth": 35.125, "board": "Kh6h4hQs8s",
        "preflop_actions": "F-F-F-F-F-F-R3.5-C", "flop_actions": "R2-C",
        "turn_actions": "X-R9-C", "river_actions": "X-R16.65",
        "taken_code": "F", "best_code": "C", "acceptable_codes": ["C", "AI"],
        "ev_loss_bb": 0.0, "taken_freq": 0.20, "gtow_excluded": False,
    }
    own = {**base, "best_code": "C", "ev_loss_bb": 0.02, "taken_freq": 0.21,
           "has_solution": True, "in_range": True}
    assert compare_decisions([base], [own])[0]["status"] == "match", (
        "GTOW zeroed mixed-action loss remains within the 0.05bb tolerance"
    )
    own["depth"] = 30.125
    row = compare_decisions([base], [own])[0]
    assert row["status"] == "node_mismatch"
    assert "depth" in row["node_differences"]
    own["depth"] = 35.125
    base["depth"] = 34.692
    assert compare_decisions([base], [own])[0]["status"] == "match", (
        "raw GTOW depth and canonical 35bb tree are the same solver bucket"
    )

    # GTOW Analyzer may zero its reported product EV loss for an INACCURACY,
    # while the available solver actions still differ. Fidelity compares raw
    # solver delta to raw local delta, not two different loss policies.
    base["solver_ev_loss_bb"] = 0.17
    base["ev_loss_bb"] = 0.0
    own["ev_loss_bb"] = 0.17
    assert compare_decisions([base], [own])[0]["status"] == "match"

    # Archived Analyze raw-depth sizing and current canonical-tree sizing may
    # differ slightly while representing the same bucket.
    base["river_actions"] = "X-R10"
    own["river_actions"] = "X-R9.5"
    base["taken_code"] = own["taken_code"] = "F"
    assert compare_decisions([base], [own])[0]["status"] == "match"
    own["river_actions"] = "X-R5"
    assert compare_decisions([base], [own])[0]["status"] == "node_mismatch"

    # Raw-depth Analyze and the canonical current tree can label the same
    # pot-fraction action with very different bb codes (R11.45 vs R30).
    base["river_actions"] = own["river_actions"] = "X"
    base["taken_code"], own["taken_code"] = "R11.45", "R30"
    base["taken_pot_pct"], own["taken_pot_pct"] = 0.50, 0.604
    assert compare_decisions([base], [own])[0]["status"] == "match"


@pytest.mark.integration
def test_fidelity_own_metrics_read_preflop_strategy_arrays():
    from analysis_fidelity_check import own_decisions
    from hh_deviation_check import HAND_TO_169
    idx = HAND_TO_169["53o"]
    rng = [0.0] * 169; rng[idx] = 1.0
    fold_ev = [0.0] * 169; call_ev = [0.0] * 169; call_ev[idx] = -0.5
    fold_strategy = [0.0] * 169; fold_strategy[idx] = 1.0
    call_strategy = [0.0] * 169
    solution = {
        "players_info": [{"player": {"position": "SB"}, "range": rng,
                          "simple_hand_counters": {"53o": {
                              "actions_total_frequencies": {"F": 1.0, "C": 0.0}}}}],
        "action_solutions": [
            {"action": {"code": "F"}, "evs": fold_ev, "strategy": fold_strategy},
            {"action": {"code": "C"}, "evs": call_ev, "strategy": call_strategy},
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
    from analysis_fidelity_check import select_sample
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
def test_fidelity_resume_and_report_exclude_noncomparable_from_denominator():
    import tempfile
    from pathlib import Path

    from analysis_fidelity_check import append_result, load_completed, render_report
    with tempfile.TemporaryDirectory() as td:
        path = Path(td) / "results.jsonl"
        append_result(path, {"gtow_hand_id": "h1", "decisions": [
            {"key": "preflop:0", "status": "match", "gtow": {}, "own": {}}]})
        with path.open("a") as fh:
            fh.write("not-json\n")
        assert load_completed(path) == {"h1"}
    report = render_report([
        {"gtow_hand_id": "h1", "decisions": [
            {"key": "preflop:0", "status": "match", "gtow": {}, "own": {}}]},
        {"gtow_hand_id": "h2", "decisions": [
            {"key": "flop:0", "status": "skipped_gtow_unknown", "gtow": {}, "own": {}}]},
        {"gtow_hand_id": "h3", "decisions": [
            {"key": "turn:0", "status": "skipped_own_offtree_continuation",
             "gtow": {}, "own": {}}]},
        {"gtow_hand_id": "h4", "decisions": [
            {"key": "river:0", "status": "skipped_solver_tree_semantic_drift",
             "gtow": {}, "own": {}}]},
    ])
    assert "GTOW-unknown decisions skipped: 1" in report
    assert "local zero-frequency continuations skipped: 1" in report
    assert "archived/current semantic tree drifts skipped: 1" in report
    assert "exact comparable matches: 1/1" in report


def test_depth_band_boundaries():
    from ledger_distill import depth_band
    assert depth_band(9.9) == "le15"
    assert depth_band(15.0) == "15_25"
    assert depth_band(24.99) == "15_25"
    assert depth_band(25.0) == "25_40"
    assert depth_band(40.0) == "40plus"


def test_spot_taxonomy_preflop_lines():
    from spot_taxonomy import (
        board_suit,
        classify_preflop,
        eff_stack_cat,
        ip_oop,
        pos_cat,
    )
    # RFI: folded to hero (exact position)
    r = classify_preflop("BTN", [("UTG","F"),("LJ","F"),("HJ","F"),("CO","F")], 8)
    assert r["category"] == "RFI"; assert r["l1"] == "BTN_RFI"
    # vsOpen: single open, hero faces it; opener seat -> category L2
    r = classify_preflop("BTN", [("UTG","F"),("LJ","F"),("HJ","R2.5")], 8)
    assert r["category"] == "vsOpen"; assert r["l1"] == "BTN_vsOpen"
    assert r["l2"] == "BTN_vsOpen_MP"           # HJ opener -> MP
    # vsRaiseCall: open + caller before hero
    r = classify_preflop("BTN", [("HJ","R2.5"),("CO","C")], 8)
    assert r["category"] == "vsRaiseCall"; assert r["l1"] == "BTN_vsRaiseCall".replace("BTN","LP")
    # vs3bet: hero opened, faces a 3bet. Leaf carries the 3-bettor position
    # category (SB vs BB vs IP 3bet are different ranges) + hero IP/OOP.
    r = classify_preflop("CO", [("UTG","F"),("LJ","F"),("HJ","F"),("CO","R2.5"),("BTN","F"),
                                ("SB","R9"),("BB","F")], 8)
    assert r["category"] == "vs3bet"; assert r["l1"] == "LP_vs3bet"
    assert r["l2"] == "LP_vs3bet_vSB_IP"        # CO opener, SB 3-bettor, CO is IP
    # same hero/opener but a BB 3-bet -> DISTINCT leaf (this is the whole point)
    r_bb = classify_preflop("CO", [("UTG","F"),("LJ","F"),("HJ","F"),("CO","R2.5"),("BTN","F"),
                                   ("SB","F"),("BB","R9")], 8)
    assert r_bb["l2"] == "LP_vs3bet_vBB_IP"
    assert r["l2"] != r_bb["l2"], "SB and BB 3-bet must land in different lines"
    # Non-opener facing a 3bet uses plain vs3bet; no separate Cold3bet wording.
    r = classify_preflop("BB", [("CO","R2.5"),("BTN","R8"),("SB","F")], 8)
    assert r["category"] == "vs3bet"; assert r["l1"] == "BB_vs3bet"
    assert r["l2"] == "BB_vs3bet_vLP_OOP"   # BTN (LP) 3-bettor, BB is OOP
    # Hero flat-called the open, then faces a squeeze: distinct from opener-vs-squeeze.
    r = classify_preflop("HJ", [("UTG","R2"),("HJ","C"),("CO","F"),("BTN","F"),
                                ("SB","F"),("BB","R9"),("UTG","F")], 8)
    assert r["category"] == "vsSqueeze"; assert r["l1"] == "MPflat_vsSqueeze"
    assert r["l2"] == "MPflat_vsSqueeze_vBB_IP"
    r = classify_preflop("HJ", [("UTG","F"),("LJ","F"),("HJ","R2"),("CO","C"),
                                ("BTN","F"),("SB","F"),("BB","R9")], 8)
    assert r["category"] == "vsSqueeze"; assert r["l1"] == "MP_vsSqueeze"
    assert r["l2"] == "MP_vsSqueeze_vBB_IP"
    # limp-involved decisions are discarded (limp ranges unreliable)
    r = classify_preflop("BB", [("SB","C")], 8)
    assert r["category"] == "discarded"; assert r["l1"] == "discarded:faced_limp"
    r = classify_preflop("SB", [("HJ","F"),("CO","F"),("BTN","F"),("SB","C"),("BB","R3")], 8)
    assert r["category"] == "discarded"; assert r["l1"] == "discarded:hero_limped"
    # helpers
    assert pos_cat("UTG+2") == "EP"; assert pos_cat("HJ") == "MP"
    assert ip_oop("BTN", "SB", 8) == "IP"; assert ip_oop("SB", "BTN", 8) == "OOP"
    assert board_suit("Kh6h4h") == "monotone"; assert board_suit("Kh6s4h") == "two_tone"
    assert eff_stack_cat(60) == "large"; assert eff_stack_cat(30) == "medium"
    assert eff_stack_cat(12) == "short"


def test_spot_taxonomy_ip_oop_uses_global_position_order():
    """GTOW keeps absolute position labels when seats are missing (observed
    7-max hands use UTG+1, not UTG). IP/OOP must therefore depend on button-
    relative position, not a table-size list that can omit the real label.
    Heads-up is the one exception: SB is the button and acts last postflop."""
    from spot_taxonomy import ip_oop

    assert ip_oop("UTG+1", "SB", 7) == "IP"   # production QsTs repro
    assert ip_oop("BB", "UTG+1", 7) == "OOP"
    assert ip_oop("SB", "BB", 2) == "IP"      # HU SB is BTN postflop
    assert ip_oop("BB", "SB", 2) == "OOP"

    order = ["SB", "BB", "UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN"]
    for npl in range(3, 10):
        for i, hero in enumerate(order):
            for j, villain in enumerate(order):
                if hero == villain:
                    continue
                assert ip_oop(hero, villain, npl) == ("IP" if i > j else "OOP"), (
                    f"{npl}-max {hero} vs {villain}"
                )


@pytest.mark.integration
def test_spot_taxonomy_7max_utg1_vs_sb_repro():
    """Production 5/27 QsTs: 7-max UTG+1 opens, SB 3bets, hero calls;
    SB acts first on flop/turn, so hero is IP on every affected leaf."""
    from spot_taxonomy import walk_spots

    def gp(street, pos, code, selected=False):
        return {
            "real_game_action": {"position": pos, "code": code},
            "real_game": {"current_street": {"type": street.upper()}},
            "analysis_solved": {"available_actions": ([{
                "selected": True, "correctness": "BEST_MOVE", "ev_loss": 0,
            }] if selected else [])},
        }

    detail = {"game_analysis": {"warning_status": "OK", "game_points": [
        gp("preflop", "UTG+1", "R2", True), gp("preflop", "LJ", "F"),
        gp("preflop", "HJ", "F"), gp("preflop", "CO", "F"),
        gp("preflop", "BTN", "F"), gp("preflop", "SB", "R5"),
        gp("preflop", "BB", "F"), gp("preflop", "UTG+1", "C", True),
        gp("flop", "SB", "R3.5"), gp("flop", "UTG+1", "C", True),
        gp("turn", "SB", "RAI"), gp("turn", "UTG+1", "F", True),
    ]}}
    row = {"hand_id": "ip-repro", "player_position": "UTG+1", "total_players": 7,
           "pot_type": "3bet", "preflop_game_depth": 25.125,
           "solution_status": "OK", "boards": ["Tc9d5d4d"]}
    spots = list(walk_spots(row, detail))
    assert spots[1]["leaf"] == "EP_vs3bet_vSB_IP"
    assert spots[2]["leaf"] == "flop:3bet:EPvSB:IP:vs_bet"
    assert spots[3]["leaf"] == "turn:3bet:EPvSB:IP:[b-c]:vs_bet"


@pytest.mark.integration
def test_spot_taxonomy_walk_fixture():
    from spot_taxonomy import walk_spots

    spots = list(walk_spots(*_archive("eef0b07b")))
    assert len(spots) == 6
    assert spots[0]["leaf"] == "SB_RFI"
    assert spots[1]["leaf"] == "flop:SRP:SBvBB:OOP:first_to_act"
    riv = spots[-1]
    assert riv["leaf"] == "river:SRP:SBvBB:OOP:[b-c|x-b-c]:vs_bet"
    assert round(riv["ev_loss_bb"], 3) == 22.663
    assert riv["tags"]["board_suit"] == "monotone"
