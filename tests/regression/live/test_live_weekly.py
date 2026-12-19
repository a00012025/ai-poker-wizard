import asyncio
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock
from urllib.parse import urlsplit, parse_qs

import pytest

from src.training.live_weekly import fetch_live_topics, live_drills
from .test_live_lines import squeeze


@pytest.mark.integration
def test_weekly_live_snapshot_keeps_exact_source_and_omits_private_payload():
    row = squeeze("hand", loss=1.2)
    topics = asyncio.run(fetch_live_topics(SimpleNamespace(fetch=AsyncMock(return_value=[row]))))
    line = topics[0]["lines"][0]
    assert line["sources"] == [dict(hand_id="hand", street="preflop", decision_idx=1, ev_loss_bb=1.2)]
    assert "parsed_json" not in json.dumps(topics)


@pytest.mark.integration
def test_weekly_squeeze_link_stops_after_opener_fold(monkeypatch):
    from src.gtow import action_resolver, api
    monkeypatch.setattr("src.solver.icm_modes._game_modes_cache", [])
    row = dict(squeeze("h"), hand_source="live", pot_type="squeezed")
    monkeypatch.setattr(action_resolver, "get_next_actions", lambda **kw: {"next_actions": {"available_actions": [
        {"action": {"code": f"R{n}", "betsize": n}} for n in (2, 9)]}})
    monkeypatch.setattr(api, "get_spot_solution", lambda **kw: {"game": {"active_position": "HJ"}, "action_solutions": [{}]})
    link, = live_drills(row)
    p = parse_qs(urlsplit(link["url"]).query)
    assert p["preflop_actions"] == ["R2-F-F-C-F-F-F-R9-F"]
    assert p["fh_start_spot"] == ["custom_spot"]
    assert p["fh_opponent"] == ["BB"]
    assert p["fh_hero"] == ["HJ"]
    monkeypatch.setattr(api, "get_spot_solution", lambda **kw: None)
    assert not live_drills(row)


@pytest.mark.integration
def test_weekly_live_originals_available_with_no_solver_and_navigation():
    from src.telegram_bot.live import handle_live_button
    row = squeeze("h")
    pool = SimpleNamespace(fetch=AsyncMock(return_value=[row]))
    topics = asyncio.run(fetch_live_topics(pool))
    topics[0]["lines"].append(topics[0]["lines"][0])
    pool.fetchval = AsyncMock(return_value=json.dumps({"live_topics": topics}))
    pool.fetchrow = AsyncMock(return_value=None)
    bot = SimpleNamespace(_is_owner=lambda u: True, db=SimpleNamespace(pool=pool),
                          _rows_to_markup=lambda rows: rows)
    query = SimpleNamespace(data="wlive:2026-W51:0:0", answer=AsyncMock())
    update = SimpleNamespace(callback_query=query, effective_chat=SimpleNamespace(id=1),
                             effective_user=SimpleNamespace(id=1))
    send = AsyncMock()
    asyncio.run(handle_live_button(bot, update, SimpleNamespace(bot=SimpleNamespace(send_message=send))))
    buttons = send.await_args.kwargs["reply_markup"]
    callbacks = [b["callback_data"] for row in buttons for b in row]
    assert "qraw:h" in callbacks and "wlive:2026-W51:0:1" in callbacks
    assert "僅復盤" in send.await_args.args[1]


def test_single_size_live_decisions_are_ranked():
    from src.training.live_lines import group_live_lines
    assert group_live_lines([squeeze("unequal", gametype="MTTGeneral_8m")])


def test_live_rfi_keeps_hero_and_stack_distribution(monkeypatch):
    from src.gtow import api
    hand = json.loads(squeeze("h")["parsed_json"])
    hand["preflop_actions"] = "F-F-F-R2-F-F-F-F"
    row = dict(squeeze("h"), decision_idx=0, parsed_json=hand, hand_source="live",
               spot_category="RFI", pot_type="SRP")
    monkeypatch.setattr(api, "get_spot_solution", lambda **kw: {
        "game": {"active_position": "HJ"}, "action_solutions": [{}]})
    link, = live_drills(row)
    params = parse_qs(urlsplit(link["url"]).query)
    assert params["fh_hero"] == ["HJ"] and params["fh_actions"] == ["RFI"]
    assert params["depth_list"] == ["30.125"]


@pytest.mark.parametrize("symmetric", [True, False])
def test_icm_button_only_uses_asymmetric_distribution(monkeypatch, symmetric):
    from src.gtow import api, action_resolver
    game = "MTTGeneral_ICM8m1000PTPCT5"
    stacks = "15.125-35.125-29.125-20.125-75.125-23.125-26.125-17.125"
    if symmetric:
        stacks = "-".join(["30.125"] * 8)
    hand = json.loads(squeeze("h")["parsed_json"])
    hand.update(tournament_type="icm", _icm_params=dict(gametype=game, depth="15.125", stacks=stacks))
    row = dict(squeeze("h"), parsed_json=hand, strategy_context="icm", gametype=game,
               pot_type="squeezed", hand_source="live")
    monkeypatch.setattr("src.solver.icm_modes._game_modes_cache", [])
    monkeypatch.setattr(action_resolver, "get_next_actions", lambda **kw: {"next_actions": {"available_actions": [
        {"action": {"code": f"R{n}", "betsize": n}} for n in (2, 9)]}})
    monkeypatch.setattr(api, "get_spot_solution", lambda **kw: {
        "game": {"active_position": "HJ"}, "action_solutions": [{}]})
    links = live_drills(row)
    if symmetric:
        assert not links
        return
    link, = links
    assert parse_qs(urlsplit(link["url"]).query)["stacks"] == [stacks]
    assert len(link["url"]) < 2048


def test_opener_four_bet_is_the_opponent_after_a_squeeze(monkeypatch):
    from src.gtow import action_resolver, api
    row = dict(squeeze("h", response="R20"), hand_source="live", pot_type="4bet",
               spot_category="vsCold4bet")
    monkeypatch.setattr(action_resolver, "get_next_actions", lambda **kw: {"next_actions": {"available_actions": [
        {"action": {"code": f"R{n}", "betsize": n}} for n in (2, 9, 20)]}})
    monkeypatch.setattr(api, "get_spot_solution", lambda **kw: {
        "game": {"active_position": "HJ"}, "action_solutions": [{}]})
    link, = live_drills(row)
    assert parse_qs(urlsplit(link["url"]).query)["fh_opponent"] == ["UTG"]
