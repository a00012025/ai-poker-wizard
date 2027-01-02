"""H4069–H4071 were three attempts to deliver one Telegram update."""

import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from tests.regression.coach_fixtures import _preflop_node


TEXT = ("icm near bubble hero +1 has 37bb btn has 45bb. "
        "hero +1 r2 AQo btn r6.5 hero r14 btn all in hero fold")
HAND = dict(hero_position="UTG+1", hero_hand="AQo", effective_bb=37, players_at_table=8,
            tournament_type="icm", players_remaining_percent=15.2,
            player_stacks=[None, 37, None, None, None, 45, None, None],
            preflop_actions="F-R2-F-F-F-R6.5-F-F-R14-AI45-F", streets=[])
pytestmark = [pytest.mark.integration, pytest.mark.chat_contract]


def solved():
    spots, solutions = [], []
    for taken, prefix, mix in [
        ("R2", "F", {"R2": 1}),
        ("R12", "F-R2-F-F-F-R6-F-F", {"F": .53, "R12": .47}),
        ("F", "F-R2-F-F-F-R6-F-F-R12-R33", {"F": 1}),
    ]:
        node = _preflop_node("UTG+1", "AQo", 10, [(c, .4, f, 0, f) for c, f in mix.items()])
        node["game"].update(current_street={"type": "preflop"}, bet_display_name="Raise")
        for row in node["action_solutions"]:
            row["total_combos"] = 1
            row["action"]["betsize"] = row["action"]["code"][1:] or 0
        solutions.append(node)
        spots.append(dict(street="preflop", taken_code=taken, solver_hero_pos="UTG+1",
                          params=dict(gametype="MTTGeneral_ICM8m1000PTBUBBLE152PT", preflop_actions=prefix)))
    return dict(hand=HAND, is_icm=True, hero_spots=spots, solutions=solutions, text="full",
                text_compact="♠ UTG+1 AQo | 37bb ICM\n⚠ 籌碼近似：37bb → 33bb\n"
                             "\n─── Preflop ───\nGTO: RAISE 2 100%\n"
                             "\n─── Preflop — Facing 3-bet ───\nGTO: Fold 53% / RAISE 12 47%\n"
                             "\n─── Preflop — Facing 5-bet ───\nGTO: Fold 100%")


@pytest.mark.parametrize("extra", ["", " Compare the risk premium for both players."])
def test_bubble_note_uses_existing_decisions_unless_more_research_requested(offline_session, extra):
    session = offline_session
    session.coach_mcp = SimpleNamespace(coach_tools=AsyncMock(return_value=[
        {"name": "get_coaching_guide"}, {"name": "query_icm_pressure"}, {"name": "search_solver_solutions"},
    ]))
    session._openai_response = AsyncMock(return_value=SimpleNamespace(output_text="棄牌正確。"))
    asyncio.run(session.coach_parsed_hand(
        1, solved(), hand_description=TEXT, user_text=TEXT + extra, source_instruction="", user_id=1,
    ))
    payload = session._openai_response.await_args.kwargs
    assert all(f"preflop#{n}" in payload["input"] for n in (1, 2, 3))
    if extra:
        assert "query_icm_pressure" in {t["name"] for t in payload["tools"]}
    else:
        assert not payload.get("tools")


def test_cancelled_narration_does_not_publish_an_orphan_summary_or_save_a_duplicate(offline_session):
    session = offline_session
    session.db = AsyncMock()
    session.db.save_hand_returning_id.return_value = "H4069"
    session._parse_hand = AsyncMock(return_value=HAND)
    session.analyze_parsed_hand = AsyncMock(side_effect=lambda *a, **kw: solved())
    session._openai_response = AsyncMock(side_effect=[
        asyncio.CancelledError(), SimpleNamespace(output_text="面對全下應棄牌。"),
    ])
    messages = []

    async def attempt():
        answer = await session.send_message(1, TEXT, refresh_token="test", send_gto_callback=messages.append)
        messages.append(answer)

    with pytest.raises(asyncio.CancelledError):
        asyncio.run(attempt())
    assert not messages
    asyncio.run(attempt())
    session.db.save_hand_returning_id.assert_awaited_once()
    card, coach = messages
    assert "H4069" in card and "33bb" in card and "Fold 100%" in card
    assert len(card.splitlines()) <= 8
    assert "面對全下應棄牌" in coach


@pytest.mark.parametrize("caption", ["", "比較另一種下注尺寸"])
def test_h4081_photo_uses_played_decisions_without_research_unless_requested(offline_session, caption):
    session = offline_session
    session.coach_mcp = SimpleNamespace(coach_tools=AsyncMock(return_value=[
        {"name": "search_solver_solutions"},
    ]))
    session._openai_response = AsyncMock(return_value=SimpleNamespace(output_text="翻牌分析。"))
    hand = dict(hero_hand="Ah5h", hero_position="HJ", effective_bb=16, players_at_table=8,
                preflop_actions="F-F-F-R2.0-R4.5-F-F-F-C",
                streets=[{"board": "3s3d5s", "actions": [{"position": "HJ", "action": "X"}]}])
    session._parse_hand_from_image = AsyncMock(return_value=hand)
    node = _preflop_node("HJ", "A5s", 2.5, [("R2", .8, 1, 0, 1)])
    session.analyze_parsed_hand = AsyncMock(return_value=dict(
        hand=hand, hero_spots=[dict(street="preflop", taken_code="R2", solver_hero_pos="HJ",
                                    params=dict(gametype="MTTGeneral", preflop_actions="F-F-F"))],
        solutions=[node], text="solver evidence",
    ))
    asyncio.run(session.send_image_message(1, b"image", user_text=caption, user_id=1, refresh_token="test"))
    payload = session._openai_response.await_args.kwargs
    assert "preflop#1" in payload["input"]
    assert bool(payload.get("tools")) == bool(caption)


def test_stalled_telegram_analysis_stops_before_worker_cancellation(offline_session, monkeypatch):
    from src import poker_session
    monkeypatch.setattr(poker_session, "TELEGRAM_ANALYSIS_SECONDS", 0)
    session = offline_session
    session.db = AsyncMock(telegram_update_id=12345)

    async def stalled(*args, **kwargs):
        await asyncio.sleep(0)
        pytest.fail("OCR continued after the delivery deadline")

    session._parse_hand_from_image = AsyncMock(side_effect=stalled)
    with pytest.raises(RuntimeError, match="分析超時"):
        asyncio.run(session.send_image_message(1, b"image", user_id=1, refresh_token="test"))
    session.db.save_hand_returning_id.assert_not_awaited()
