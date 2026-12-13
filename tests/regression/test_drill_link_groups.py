"""Every solution segment remains visible in leaderboard prescriptions."""
import pytest
from urllib.parse import parse_qs, urlsplit


def test_leaderboard_preserves_both_solution_segments():
    from src.ledger.spot_leaderboard import drill_urls_for_item
    row = {"spot_leaf": "preflop:RFI:BTN", "spot_category": "RFI",
           "hero_pos": "BTN", "hero_cat": "LP"}
    urls = drill_urls_for_item(row, [25, 30, 40, 50], [])
    assert len(urls) == 2
    depths = [parse_qs(urlsplit(url).query)["depth_list"][0] for url in urls]
    assert set(",".join(depths).split(",")) == {"25.125", "30.125", "40.125", "50.125"}


def test_leaderboard_exact_fallback_remains_one_link():
    from src.ledger.spot_leaderboard import drill_urls_for_item
    row = {"spot_leaf": "river:SRP:SBvBB", "spot_category": "river"}
    assert drill_urls_for_item(row, [40], [{"decision_idx": 3}],
                               exact_builder=lambda source: f"exact/{source['decision_idx']}") == ["exact/3"]


def test_scorecard_renders_all_solution_segments():
    from src.ledger.scorecard import compute_training_plan
    from src.ledger.scorecard_render import render_html, preview_summary_md
    row = {"spot_leaf": "BTN_RFI", "spot_category": "RFI", "avg_ev": 0.1,
           "n": 100, "hero_cat": "LP", "hero_pos": "BTN"}
    urls = ["https://app.gtowizard.com/practice/trainer?depth=25.125",
            "https://app.gtowizard.com/practice/trainer?depth=40.125"]
    spot = {"row": row, "url": None, "urls": urls, "samples": []}
    honesty = {"excluded_n": 0, "discarded_n": 0, "chipev_share": 1.0,
               "total": 100, "depth_snap_n": 0, "low_confidence_n": 0}
    data = compute_training_plan("2026-W44", [], [spot], [], None, honesty)
    assert data["focus"][0]["drill_urls"] == urls
    html = render_html(data)
    markdown = preview_summary_md(data)
    for url in urls:
        assert url in html
        assert url in markdown


def test_queue_ranges_resolve_in_the_selected_training_tree():
    from src.training.queue_solver import resolve_training_node
    calls = []
    def resolver(hand, street, index):
        calls.append(hand)
        return {"gametype": hand.get("gametype", "MTTGeneral"),
                "depth": 20.125, "preflop_actions": "F", "hero_pos": "UTG+1"}
    url = ("https://app.gtowizard.com/practice/trainer?gametype=MTTGeneral"
           "&depth=30.125&depth_list=20.125,30.125&fh_hero=UTG%2B1&fh_actions=RFI")
    resolved = resolve_training_node({"hero_position": "UTG+1"}, 0, url, resolver)
    assert resolved["gametype"] != "MTTGeneral"
    assert len(calls) == 2
    assert calls[1]["gametype"] == resolved["gametype"]


@pytest.mark.integration
def test_autoclose_only_uses_current_single_street_binding():
    import asyncio
    from unittest.mock import AsyncMock, Mock
    from src.training.drill_service import AttemptStats, settings_from_trainer_url, settings_hash
    from src.training.trainer_url import build_drill_url
    from src.training.plan_scheduler import autoclose_passed_drills

    current = build_drill_url("RFI", "preflop", 20, ["BTN"])
    prefix = "https://app.gtowizard.com/practice/trainer?"
    urls = {
        "split": prefix + "gametype=MTTGeneral&depth_list=25.125,30.125&fh_actions=RFI&fh_hero=BTN",
        "old": current.replace("stop_end_of_street", "stop_end_of_hand"),
        "malformed": prefix + "depth_list=bad",
        "current": current,
        "unplayed": current,
    }
    conn = AsyncMock()
    conn.fetch.return_value = [
        dict(id=i, gtow_drill_id=key, gtow_training_started_at="now", drill_url=url,
             gtow_settings_hash=None if key == "malformed" else settings_hash(settings_from_trainer_url(url)))
        for i, (key, url) in enumerate(urls.items())]
    client = Mock()
    client.attempts_by_drill.return_value = {"current": AttemptStats(total_hands=30, gto_score=.90)}
    result = asyncio.run(autoclose_passed_drills(conn, client))
    client.attempts_by_drill.assert_called_once_with({"current": "now", "unplayed": "now"})
    assert result == {"checked": 5, "closed": 1, "skipped": 3}
    conn.execute.assert_awaited_once()
    assert conn.execute.await_args.args[1] == 3


@pytest.mark.integration
@pytest.mark.parametrize("street,category,depth,expected", [
    ("preflop", "vsCold3bet", 20, [([20, 25], 25), ([30, 40], 40)]),
    ("turn", "turn", 35, [(None, 35)]),
])
def test_custom_queue_children_replay_the_correct_depth(monkeypatch, street, category, depth, expected):
    import asyncio
    from unittest.mock import AsyncMock, Mock
    from src.training import queue_solver as q

    seen = []
    def builder(decisions, depths, **kwargs):
        effective = kwargs["hand_loader"](decisions[0])["effective_bb"]
        seen.append((depths, effective))
        return f"https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot&depth_list={effective}.125"

    conn = AsyncMock()
    conn.fetch.return_value = [dict(spot_category=category, street=street, gtow_hand_id="h", decision_idx=0)]
    monkeypatch.setattr(q, "_load_source_hand", Mock(return_value={"effective_bb": depth}))
    monkeypatch.setattr(q, "queue_drill_url_for_decisions", builder)
    urls = asyncio.run(q.queue_drill_urls_from_sources(conn, [dict(hand_id="h", street=street)], [20, 25, 30, 40]))
    assert len(urls) == len(expected) and seen == expected


@pytest.mark.integration
def test_no_eligible_drill_spends_no_gtow_query():
    import asyncio
    from unittest.mock import AsyncMock, Mock
    from src.training.plan_scheduler import autoclose_passed_drills

    conn, client = AsyncMock(), Mock()
    conn.fetch.return_value = [{"drill_url": None}]
    result = asyncio.run(autoclose_passed_drills(conn, client))
    assert result == {"checked": 1, "closed": 0, "skipped": 1}
    client.attempts_by_drill.assert_not_called()
    conn.execute.assert_not_awaited()
