"""Distilling GTOW records into ledger decisions."""


import pytest

from src.ledger.distill import (
    MIN_STATS_CONFIDENCE,
    ListOnlyReconstructionError,
    decode_gtow_depth,
    depth_band,
    distill_hand,
    distill_hand_from_list,
    should_skip_zeroloss_detail,
)
from src.ledger.spot_taxonomy import (
    eff_stack_cat,
    walk_spots,
)
from tests.regression.ledger_fixtures import _archive


@pytest.mark.integration
def test_distill_river_blunder_hand():
    lr, det = _archive("eef0b07b")
    hand, decs = distill_hand(lr, det)

    assert hand["gtow_hand_id"] == "eef0b07b-23b6-4fe0-bcc6-41d83629583c"
    assert (hand["position"], hand["hand_correctness"]) == ("SB", "BLUNDER")
    assert round(hand["total_ev_loss_bb"], 4) == 22.6627
    assert [(d["street"], d["decision_idx"]) for d in decs] == [
        ("preflop", 0), ("flop", 0), ("turn", 0), ("turn", 1), ("river", 0), ("river", 1)]
    assert dict(correctness="BEST_MOVE", ev_loss_bb=0.0, depth_band="25_40",
                strategy_context="chipev").items() <= decs[0].items()
    assert decs[1]["correctness"] == "CORRECT_MOVE"
    riv = decs[-1]
    assert (riv["taken_code"], riv["best_code"], riv["correctness"]) == ("F", "C", "BLUNDER")
    assert (round(riv["ev_loss_bb"], 4), round(riv["hand_eq"], 4)) == (22.6627, 0.7069)
    assert riv["facing"].startswith("vs_R"), riv["facing"]
    assert "chipev_grading" in riv["approx_flags"]
    assert riv["excluded"] is False

    # fidelity property: per-decision losses sum to hand total
    assert round(sum(d["ev_loss_bb"] for d in decs), 4) == round(hand["total_ev_loss_bb"], 4)


@pytest.mark.integration
@pytest.mark.parametrize("icm", [False, True])
def test_preflop_fold_keeps_grade_separate_from_strategy_context(icm):
    row, detail = _archive("bed8860a")
    if icm:
        for point in detail["game_analysis"]["game_points"]:
            point["gametype"] = "MTTGeneral_ICM8m1000PTFT"
    hand, (decision,) = distill_hand(row, detail)
    assert hand["total_ev_loss_bb"] == 0.0
    assert dict(street="preflop", taken_code="F", correctness="BEST_MOVE",
                depth_band="15_25", strategy_context="icm" if icm else "chipev").items() <= decision.items()
    assert "spot_leaf" not in decision
    if icm:
        assert "chipev_grading" not in decision["approx_flags"]


@pytest.mark.integration
def test_null_street_keeps_preflop_decision_in_grade_and_taxonomy():
    row, detail = _archive("bed8860a")
    for point in detail["game_analysis"]["game_points"]:
        point["real_game"]["current_street"] = None
    _, (grade,) = distill_hand(row, detail)
    spot, = walk_spots(row, detail)
    assert grade["street"] == spot["street"] == "preflop"


def _actions(*codes, hero):
    return [dict(action_code=code, correctness="BEST_MOVE" if i in hero else None)
            for i, code in enumerate(codes)]


def _list_only_row(**overrides):
    row = {
        "hand_id": "list-only-test", "played_at": "2026-07-15T00:00:00Z",
        "player_position": "BB", "total_players": 3, "preflop_game_depth": 30.125,
        "solution_status": "OK", "total_ev_loss": 0.0, "total_ev_loss_as_pot": 0.0,
        "boards": [""], "pot_type": "Preflop", "hero_hand": "7c2d",
        "actions_with_correctness_preflop": _actions("F", "F", "X", hero=[2]),
        "actions_with_correctness_flop": None,
        "actions_with_correctness_turn": None,
        "actions_with_correctness_river": None,
    }
    row.update(overrides)
    return row


@pytest.mark.integration
def test_list_only_distill_preflop_fold_is_complete_and_provenanced():
    row, _ = _archive("bed8860a")
    hand, (decision,) = distill_hand_from_list(row)
    assert hand["gtow_hand_id"] == row["hand_id"]
    assert dict(street="preflop", decision_idx=0, taken_code="F", grader="gtow_list",
                best_code="F", ev_loss_bb=0.0, strategy_context="chipev", spot_leaf="SB_RFI",
                pot_type="unopened").items() <= decision.items()
    assert decision["approx_flags"] == ["list_only"]


@pytest.mark.integration
def test_list_only_distill_preflop_3bet_line():
    row = _list_only_row(
        player_position="BTN", total_players=6,
        actions_with_correctness_preflop=_actions("R2", "R6", "F", "F", hero=[3]),
    )
    _, decs = distill_hand_from_list(row)
    assert len(decs) == 1
    assert decs[0]["spot_category"] == "vs3bet"
    assert "vs3bet" in decs[0]["spot_leaf"]


@pytest.mark.integration
def test_list_only_distill_hu_postflop_reconstructs_positions_and_taxonomy():
    row = _list_only_row(
        player_position="BB", total_players=3, boards=["AsKd2c7h"], pot_type="SRP",
        actions_with_correctness_preflop=_actions("R2", "F", "C", hero=[2]),
        actions_with_correctness_flop=_actions("X", "X", hero=[0]),
        actions_with_correctness_turn=_actions("X", "B", "C", hero=[0, 2]),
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
    multiway = _list_only_row(
        player_position="BB", total_players=4, boards=["AsKd2c"], pot_type="SRP",
        actions_with_correctness_preflop=_actions("R2", "C", "C", "C", hero=[3]),
        actions_with_correctness_flop=_actions("X", "X", hero=[1]),
    )
    for row in (multiway, _list_only_row(total_ev_loss=0.01)):
        with pytest.raises(ListOnlyReconstructionError):
            distill_hand_from_list(row)


def test_list_only_threshold_requires_solved_exact_zero():
    assert should_skip_zeroloss_detail(_list_only_row()) is True
    assert should_skip_zeroloss_detail(_list_only_row(total_ev_loss=0.000001)) is False
    assert should_skip_zeroloss_detail(_list_only_row(total_ev_loss=None)) is False
    assert should_skip_zeroloss_detail(_list_only_row(solution_status="NO_SOLUTION")) is False


@pytest.mark.parametrize("field,value,flag", [
    ("warning_status", "SOMETHING_ODD", "warning:SOMETHING_ODD"),
    ("approximation_reason", "NEAREST_DEPTH", "approx:NEAREST_DEPTH"),
    ("solution_status", "NO_SOLUTION", "solution:NO_SOLUTION"),
])
def test_hand_warning_retains_provenance(field, value, flag):
    from src.ledger.distill import _hand_flags

    row, analysis = {}, {}
    target = row if field == "solution_status" else analysis
    target[field] = value
    assert flag in _hand_flags(row, analysis)


@pytest.mark.integration
def test_distill_excludes_only_the_unsolved_hero_node_in_a_partial_hand():
    row, detail = _archive("eef0b07b")
    row["solution_status"] = "NO_GTO_SOLUTION"
    ga = detail["game_analysis"]
    ga.update(warning_status="NO_GTO_SOLUTION", approximation_reason="NEAREST_DEPTH")
    first = next(gp for gp in ga["game_points"]
                 if (gp.get("real_game_action") or {}).get("position") == row["player_position"]
                 and any(a.get("selected") for a in (gp.get("analysis_solved") or {}).get("available_actions", [])))
    first["has_solution"] = False
    _, (missing, *solved) = distill_hand(row, detail)
    assert missing["excluded"] and missing["confidence"] == 0
    assert "node:no_solution" in missing["approx_flags"]
    assert "node:solved_partial_hand" not in missing["approx_flags"]
    flags = {"solution:NO_GTO_SOLUTION", "warning:NO_GTO_SOLUTION",
             "node:solved_partial_hand", "approx:NEAREST_DEPTH"}
    assert len(solved) == 5
    for decision in solved:
        assert not decision["excluded"] and decision["confidence"] > 0
        assert flags.issubset(decision["approx_flags"])


@pytest.mark.integration
def test_distill_uses_decision_solver_depth_not_list_depth():
    row, detail = _archive("bed8860a")
    row["preflop_game_depth"] = 54.483
    _, (decision,) = distill_hand(row, detail)
    spot, = walk_spots(row, detail)
    for record in (decision, spot["tags"]):
        assert (record["played_depth_bb"], record["solver_depth_bb"], record["depth_band"]) == (
            54.483, 20.0, "15_25")
    assert decision["confidence"] >= MIN_STATS_CONFIDENCE
    assert "played_solver_depth_gap" in decision["approx_flags"]
    assert "depth_snap_gap" not in decision["approx_flags"]
    assert spot["tags"]["eff_stack"] == "short" and spot["parent"] == "SB_RFI"


@pytest.mark.parametrize("depth", [10, 15, 20, 25, 40, 50])
def test_gtow_decodes_canonical_depth(depth):
    assert decode_gtow_depth(depth + .125) == depth


def test_gtow_depth_keeps_noncanonical_values_and_boundary_bands():
    assert decode_gtow_depth(34.692) == 34.692
    assert eff_stack_cat(decode_gtow_depth(20.125)) == "short"
    assert eff_stack_cat(decode_gtow_depth(50.125)) == "medium"


@pytest.mark.integration
def test_missing_solver_depth_disqualifies_stats():
    """Missing decision depth is a real low-confidence fallback and must be
    distinguishable from authoritative GTOW game-point grading."""
    lr, det = _archive("bed8860a")
    for gp in det["game_analysis"]["game_points"]:
        gp.pop("depth", None)
    _, decs = distill_hand(lr, det)
    assert decs[0]["confidence"] < MIN_STATS_CONFIDENCE
    assert "missing_solver_depth" in decs[0]["approx_flags"]


def test_depth_band_boundaries():
    assert depth_band(9.9) == "le15"
    assert depth_band(15.0) == "15_25"
    assert depth_band(24.99) == "15_25"
    assert depth_band(25.0) == "25_40"
    assert depth_band(40.0) == "40plus"


@pytest.mark.parametrize("behind,excluded", [(17.72, True), (10, False)])
def test_74c0debb_short_shove_cannot_set_open_depth_when_deeper_stack_behind(behind, excluded):
    row = _list_only_row(hand_id="74c0debb", player_position="CO", total_players=4,
                         preflop_game_depth=15.72)
    players = [{"position": p, "stack": s} for p, s in
               zip(("CO", "BTN", "SB", "BB"), (15.72, 11.014, 9, behind))]
    points = []
    for pos, code in [("CO", "R2"), ("BTN", "RAI"), ("SB", "F"), ("BB", "F"), ("CO", "C")]:
        actions = [{"selected": True, "action": {"code": code}, "ev_loss": .104,
                    "correctness": "BLUNDER"}] if pos == "CO" else []
        points.append({"real_game": {"players": players, "current_street": {"type": "PREFLOP"}},
                       "real_game_action": {"position": pos, "code": code},
                       "has_solution": True, "depth": "10.125", "gametype": "MTTGeneral",
                       "analysis_solved": {"available_actions": actions}})
    _, (opening, reply) = distill_hand(row, {"game_analysis": {"game_points": points}})
    assert opening["ev_loss_bb"] == .104 and opening["excluded"] is excluded
    assert not reply["excluded"]
