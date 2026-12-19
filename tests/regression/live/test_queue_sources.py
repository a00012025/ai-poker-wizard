import json
from unittest.mock import AsyncMock
from urllib.parse import parse_qs, urlparse

import pytest

from src.gtow import solution_url as gtow_solution_url
from src.gtow.solution_url import build_last_hero_hand_url
from src.training import queue_sources

from .examples import _street, parsed_hand

pytestmark = pytest.mark.telegram


def test_analyze_urls_restrict_every_page_to_exact_hands():
    hands = [f"hand-{i:02d}" for i in range(45)]
    pages = queue_sources.gtow_analyze_hands_urls(hands)
    assert [len(ids) for _, ids in pages] == [20, 20, 5]
    assert [key for _, ids in pages for key in ids] == hands
    for url, ids in pages:
        query = parse_qs(urlparse(url).query)
        assert json.loads(query["filters"][0]) == {"hand_id__in": ids}
        assert query["preselectGamemode"] == ["TOURNAMENT"]
        assert "ordering" not in query


def test_live_raw_study_url_falls_back_to_last_queryable_hero_hand_spot():
    hand = parsed_hand(17, "BTN", "KQo", "F-R2-F-F-F-F-C-F",
                       _street("8c5d2h"), _street("4s"), _street("Tc"), gametype="MTTGeneral")
    decisions = [
        {"street": "turn", "decision_idx": 0},
        {"street": "river", "decision_idx": 1},
    ]
    attempts = []

    def resolver(_hand, street, decision_idx):
        attempts.append((street, decision_idx))
        if street == "river":
            raise ValueError("final node is off-tree")
        return {
            "preflop_actions": "F-R2-F-F-F-F-C-F",
            "flop_actions": "X-X", "turn_actions": "X-R2.5",
            "river_actions": "", "history_spot": 11,
            "depth": 17.125, "gametype": "MTTGeneral",
        }

    url = build_last_hero_hand_url(hand, decisions, _resolver=resolver)
    assert attempts == [("river", 1), ("turn", 0)]
    qs = parse_qs(urlparse(url).query)
    assert qs["board"] == ["8c5d2h4s"]
    assert qs["turn_actions"] == ["X-R2.5"]


@pytest.mark.integration
def test_live_review_url_multiway_postflop_uses_hu_projection():
    # H1 retains the exact multiway preflop and the grader's HU projection after the flop.
    hand = parsed_hand(
        70, "BB", "Kh7h", "F-R2-F-F-F-F-C-C",
        _street("Jh5h3s", ("SB", "X"), ("BB", "X"), ("UTG+1", "R1.5"), ("SB", "C"),
                ("BB", "R7"), ("UTG+1", "C"), ("SB", "F")),
        _street("6h", ("BB", "R8"), ("UTG+1", "C")),
        _street("Tc", ("BB", "AI55"), ("UTG+1", "C")), gametype="MTTGeneral",
    )
    seen = {}

    def resolver(node_hand, street, decision_idx):
        seen[street] = node_hand.get("preflop_actions")
        return {
            "preflop_actions": node_hand.get("preflop_actions"),
            "flop_actions": "X-R1.5-C-R7-C", "turn_actions": "R8-C",
            "river_actions": "", "history_spot": 5,
            "depth": 70.125, "gametype": "MTTGeneral",
        }

    for street in ("preflop", "turn"):
        build_last_hero_hand_url(hand, [{"street": street, "decision_idx": 0}], _resolver=resolver)
    assert seen == {"turn": "F-R2-F-F-F-F-F-C", "preflop": "F-R2-F-F-F-F-C-C"}


@pytest.mark.integration
def test_queue_echoes_live_raw_text_and_preserves_both_source_pages(callback, monkeypatch, offline_credentials):
    bot, update, _, click = callback
    hand_id = "live:2026-07-14:abc"
    raw_hand = dict(raw_text="Eff 30bb 原始文字", parsed_json=json.dumps(dict(hero_hand="Qh8c", hero_position="BB")))
    pool = bot.db.pool
    pool.fetchrow = AsyncMock(return_value=raw_hand)
    pool.fetch = AsyncMock(return_value=[dict(street="turn", decision_idx=0, excluded=False, approx_flags=[])])
    query = update.callback_query
    query.edit_message_text = AsyncMock()
    monkeypatch.setattr(gtow_solution_url, "build_last_hero_hand_url",
                        lambda hand, decisions: "https://app.gtowizard.com/solutions?spot=last")

    click(f"qraw:7:1:4:{hand_id}")
    query.answer.assert_awaited_once()
    assert pool.fetchrow.await_args.args[1] == hand_id
    assert "source='live'" in pool.fetchrow.await_args.args[0]
    query.edit_message_text.assert_awaited_once()
    edit = query.edit_message_text.await_args
    assert "Eff 30bb 原始文字" in edit.args[0]
    buttons = [b for row in edit.kwargs["reply_markup"]["inline_keyboard"] for b in row]
    assert any(b.get("url", "").endswith("spot=last") for b in buttons)
    assert any(b.get("callback_data") == "qsrc:7:1:4" for b in buttons)
