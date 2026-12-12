def test_backfill_spots_incremental_selection():
    """Daily backfill is incremental: only archive files for hands still
    missing spot_leaf are read; --full (target_ids=None) keeps the whole
    archive for taxonomy-evolution re-distills."""
    from scripts.backfill_spots import select_files
    files = ["/x/2026-06/aaa.json.gz", "/x/2026-06/bbb.json.gz",
             "/x/2026-07/ccc.json.gz"]
    assert select_files(files, None) == files
    assert select_files(files, {"bbb"}) == ["/x/2026-06/bbb.json.gz"]
    assert select_files(files, set()) == []
    from scripts.backfill_spots import INCREMENTAL_MISSING_SQL
    assert "spot_leaf IS NULL" in INCREMENTAL_MISSING_SQL
    assert "spot_parent IS NULL" in INCREMENTAL_MISSING_SQL
    assert "played_depth_bb IS NULL" in INCREMENTAL_MISSING_SQL
    assert "node:solved_partial_hand" in INCREMENTAL_MISSING_SQL
    assert "node:no_solution" in INCREMENTAL_MISSING_SQL
    from scripts.backfill_spots import READINESS_GAP_SQL
    assert "spot_leaf IS NULL" in READINESS_GAP_SQL
    from scripts.backfill_spots import UPDATE_SQL, _row
    assert "excluded=$24" in UPDATE_SQL
    repair = _row({
        "gtow_hand_id": "h", "street": "preflop", "decision_idx": 0,
        "category": "vsRaiseCall", "leaf": "BB_vsRaiseCall_OOP",
        "keys": {}, "tags": {},
    }, {"confidence": 1.0, "approx_flags": ["node:solved_partial_hand"],
        "excluded": False})
    assert len(repair) == 24
    assert repair[-1] == False


def test_leaderboard_fragile_flag():
    """§5.2 敏感度旗標: avg moving >30% without the off-tree-approximated
    samples marks the spot fragile; small clean-n or tiny moves don't."""
    from src.ledger.spot_leaderboard import is_fragile, leader_sql
    sql = leader_sql(None)
    assert "confidence >= 0.8" in sql
    assert "played_solver_depth_gap" not in sql, (
        "physical-vs-binding depth is audit metadata, not dirty grading"
    )
    assert "depth_snap_gap" not in sql
    assert "avg_ev_clean" in sql
    base = {"n": 60, "avg_ev": 0.10}
    assert is_fragile(dict(base, n_clean=30, avg_ev_clean=0.05))   # -50%
    assert not is_fragile(dict(base, n_clean=30, avg_ev_clean=0.09))  # -10%
    assert not is_fragile(dict(base, n_clean=5, avg_ev_clean=0.01)), "clean sample too small to conclude"
    assert not is_fragile(dict(base, n_clean=30, avg_ev_clean=None))
    assert not is_fragile({"n": 60, "avg_ev": 0.0, "n_clean": 30,
                                "avg_ev_clean": 0.05}), "zero avg guarded"


def test_hierarchical_family_ranking_shrinks_sparse_groups():
    """Parent families recover sparse leaves, but partial pooling prevents a
    barely-qualified noisy family from winning on one inflated raw average."""
    from src.ledger.spot_leaderboard import rank_hierarchical_rows
    rows = [
        {"diagnosis_key": "turn:SRP:vs_bet", "n": 25,
         "total_ev": 5.0, "avg_ev": 0.20},
        {"diagnosis_key": "BB_vsOpen", "n": 100,
         "total_ev": 10.0, "avg_ev": 0.10},
    ]
    ranked = rank_hierarchical_rows(rows, global_avg=0.02, prior_n=100)
    assert ranked[0]["diagnosis_key"] == "BB_vsOpen"
    assert ranked[0]["shrunk_avg_ev"] > ranked[1]["shrunk_avg_ev"]

    from src.ledger.spot_taxonomy import _postflop_spot_base
    oop = _postflop_spot_base("turn", "SRP", "BB", 8, "vs_bet", "BTN", "x-x", None)
    ip = _postflop_spot_base("turn", "SRP", "BTN", 8, "vs_bet", "BB", "x-x", None)
    assert oop["parent"] == "turn:SRP:OOP:vs_bet"
    assert ip["parent"] == "turn:SRP:IP:vs_bet"
