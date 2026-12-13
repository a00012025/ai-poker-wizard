import pytest
from datetime import datetime, timezone


def _hand(tournament_id, minute, players):
    return {
        "tournament_id": tournament_id,
        "played_at": datetime(2026, 8, 27, 0, minute, tzinfo=timezone.utc),
        "total_players": players,
    }


@pytest.mark.parametrize("players,start,reason", [
    ([8, 9, 8, 7], 1, "nine_handed"),
    ([8, 7, 8, 6, 5, 4, 3, 2], 2, "monotone_tail_to_heads_up"),
    ([8, 7, 8, 6], None, None),  # Balancing without heads-up is insufficient.
    ([8, 7, 8, 2], None, None),  # Need three distinct sizes after balancing.
])
def test_final_table_start(players, start, reason):
    from src.ledger.icm_regrade import detect_ft_windows

    rows = [_hand("t1", i, count) for i, count in enumerate(players)]
    expected = {} if start is None else {"t1": {"started_at": rows[start]["played_at"], "reason": reason}}
    assert detect_ft_windows(rows) == expected


def test_stack_match_rejects_large_gap_and_rank_inversion():
    from src.ledger.icm_regrade import stack_match_quality

    assert stack_match_quality([32, 8, 19], [30, 10, 20], 5) == {
        "acceptable": True,
        "max_gap_bb": 2.0,
        "rank_inversion": False,
    }
    assert stack_match_quality([34, 4, 21], [15, 5, 25], 5) == {
        "acceptable": False,
        "max_gap_bb": 19.0,
        "rank_inversion": True,
    }


def test_summary_is_loud_about_unmatched_stacks_and_postflop_chipev():
    from scripts.archive_icm_regrade import render_summary

    text = render_summary({
        "tournaments": 2,
        "hands": 12,
        "preflop_regraded": 5,
        "preflop_unmatched_stack": 3,
        "preflop_missing_detail": 1,
        "preflop_ungraded": 2,
        "postflop_chipev": 7,
    })

    assert "ICM_REGRADING tournaments=2 hands=12 preflop_regraded=5" in text
    assert "stack distribution 不夠接近：3" in text
    assert "FT postflop 暫用 chipEV 近似：7" in text


def test_regrade_preflop_uses_icm_node_action_evs():
    from src.ledger.icm_regrade import regrade_preflop
    from src.solver.strategy import HAND_TO_169

    idx = HAND_TO_169["42o"]
    ranges = [1.0] * 169
    fold_strategy = [0.0] * 169
    shove_strategy = [0.0] * 169
    fold_strategy[idx] = 1.0
    solution = {
        "players_info": [{"player": {"position": "BTN"}, "range": ranges}],
        "action_solutions": [
            {"action": {"code": "F", "allin": False},
             "strategy": fold_strategy, "evs": [0.0] * 169},
            {"action": {"code": "RAI", "allin": True},
             "strategy": shove_strategy, "evs": [-1.5] * 169},
        ],
    }
    detail = {"game_analysis": {"game_points": [{
        "real_game": {"current_street": {"type": "PREFLOP"}},
        "real_game_action": {
            "position": "BTN", "code": "RAI", "allin": True, "betsize": "20"
        },
    }]}}

    grades = regrade_preflop(
        detail,
        "BTN",
        "4h2c",
        {"gametype": "MTTGeneral_ICM3m1000PTFT", "depth": "20.125", "stacks": "30-5-20"},
        spot_solution=lambda **_kwargs: solution,
    )

    assert grades == [{
        "decision_idx": 0,
        "taken_code": "AI",
        "best_code": "F",
        "taken_freq": None,
        "freq_diff": 1.0,
        "ev_loss_bb": 1.5,
        "correctness": "BLUNDER",
        "graded": True,
    }]


def test_default_leak_queries_do_not_mix_icm_variants_into_chipev():
    from src.ledger.spot_leaderboard import family_sql

    assert "strategy_context='chipev'" in family_sql()


def test_icm_stack_matcher_prioritizes_cover_relationships():
    from src.solver import icm_modes

    original = icm_modes._load_game_modes
    icm_modes._load_game_modes = lambda: [{
        "name": "TEST_FT",
        "game_modes": [
            {"depth": "34.125", "stacks": ["34.125", "4.125", "34.125"],
             "info": {"hidden": False}},
            {"depth": "60.125", "stacks": ["60.125", "5.125", "25.125"],
             "info": {"hidden": False}},
        ],
    }]
    try:
        _depth, stacks = icm_modes.find_stacks("TEST_FT", [34, 4, 21])
    finally:
        icm_modes._load_game_modes = original

    assert stacks == "60.125-5.125-25.125"




def test_fetched_detail_cache_permission_error_does_not_block_regrade(tmp_path):
    from src.ledger.icm_regrade import cache_fetched_detail

    def denied(*_args, **_kwargs):
        raise PermissionError("container-owned archive directory")

    assert cache_fetched_detail({"id": "h1"}, tmp_path / "h1.json.gz",
                                open_gzip=denied) is False


@pytest.mark.integration
def test_missing_ft_details_use_shared_concurrent_fetcher():
    import asyncio
    from src.ledger.icm_regrade import fetch_missing_details

    calls = []

    async def fake_fetch(ids, on_progress=None):
        calls.append(ids)
        on_progress(2, 2)
        return {hand_id: {"id": hand_id} for hand_id in ids}

    result = asyncio.run(fetch_missing_details(["h1", "h2"], fetcher=fake_fetch))

    assert calls == [["h1", "h2"]]
    assert sorted(result) == ["h1", "h2"]


@pytest.mark.integration
def test_scan_only_counts_pending_decisions_without_writes():
    import asyncio
    from unittest.mock import AsyncMock
    from src.ledger.icm_regrade import run

    conn = AsyncMock()
    conn.fetch.side_effect = [
        [dict(_hand("t1", 1, 9), gtow_hand_id="h1")],
        [dict(gtow_hand_id="h1", street="flop", decision_idx=0, approx_flags=[])],
    ]
    assert asyncio.run(run(conn, scan_only=True))["postflop_chipev"] == 1
    conn.execute.assert_not_awaited()
