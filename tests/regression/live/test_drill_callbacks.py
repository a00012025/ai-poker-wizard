import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from src.telegram_bot.markup import BadRequest

from src.ledger.scorecard_render import weekly_tg_payload
from src.telegram_bot.queue import _present_queue_detail
from src.telegram_bot.queue_views import _queue_drill_detail_payload

pytestmark = pytest.mark.telegram


@pytest.fixture
def drill():
    return dict(
        id=13, kind="drill", status="pending", spot_category="turn",
        spot_leaf="turn:SRP:BBvLP:OOP:[x-b-c]:vs_bet",
        label="SRP 底池，你 BB 在 OOP，轉牌面對下注｜棄牌過多",
        drill_url="https://app.gtowizard.com/practice/trainer?a=1", n_sources=7,
        total_ev_loss_bb=4.2, bias_direction="overfold", bias_n=7,
        bias_ev_loss_bb=4.2, bias_share=.81, gtow_target_hands=30, gtow_target_score=.90,
    )


@pytest.mark.integration
def test_weekly_buttons_link_to_review_sources_and_open_drills_from_plan(drill):
    review = dict(id=12, kind="review", label="復盤 A", spot_leaf="a", status="pending",
                  drill_url="https://example.com/a", review_anchor_url="https://example.com/flop",
                  review_anchor_street="flop", ref_hand_id="abc", n_sources=1, total_ev_loss_bb=12.)
    rows = [review, drill]
    drill.pop("bias_direction")
    payload = weekly_tg_payload("2026-W28", dict(per100=3., delta=0., drill_queue=rows))
    assert "棄牌過多" not in payload["html"]
    buttons = payload["buttons"]
    assert all(len(b["text"]) <= 14 for row in buttons for b in row)
    expected = {"qcl:12:0:completed:plan", "qdet:13:0:plan", "qsrc:12", "qsrc:13", "qex:12"}
    flat = [b for row in buttons for b in row]
    assert expected <= {b.get("callback_data") for b in flat}
    assert any(b.get("url") == review["review_anchor_url"] and "Flop" in b["text"] for b in flat)
    assert any(b.get("url") == review["drill_url"] for b in flat)


def test_queue_drill_detail_completion_is_direct_and_not_threshold_gated(drill):
    binding = SimpleNamespace(created=False, name="BB vs SB SRP Flop faced c-bet")
    lifetime = SimpleNamespace(total_hands=10, played_moves=26,
                               gto_score=0.87277, total_ev_loss_bb=1.052)
    attempt = SimpleNamespace(sessions=1, total_hands=3, played_moves=8,
                              gto_score=0.75, total_ev_loss_bb=0.4)
    html, buttons = _queue_drill_detail_payload(
        drill, binding, lifetime, attempt, page=2)
    flat = [button for row in buttons for button in row]
    assert "3/30 hands" in html and "尚未達標" in html
    assert "棄牌過多" in html and "你 BB 在 OOP" not in html
    assert any(button.get("url") == drill["drill_url"] for button in flat)
    callbacks = {button.get("callback_data") for button in flat}
    assert {"qsrc:13:0:2", "qcl:13:2:completed"} <= callbacks
    assert "qcf:13:2" not in callbacks
    refreshed, _ = _queue_drill_detail_payload(
        drill, binding, lifetime, attempt, page=2, refreshed_at="01:23:45")
    assert "01:23:45" in refreshed and "01:23:45" not in html


@pytest.mark.integration
def test_weekly_drill_detail_opens_new_message_without_replacing_plan():
    query, bot = AsyncMock(), AsyncMock()
    context = SimpleNamespace(bot=bot)
    asyncio.run(_present_queue_detail(
        query, context, 777, "detail", None, new_message=True))
    bot.send_message.assert_awaited_once()
    query.edit_message_text.assert_not_awaited()
    asyncio.run(_present_queue_detail(
        query, context, 777, "refreshed", None, new_message=False))
    query.edit_message_text.assert_awaited_once()


def test_queue_detail_ignores_telegram_not_modified():
    """Refreshing an unchanged Drill card is a successful no-op."""
    query = AsyncMock()
    query.edit_message_text.side_effect = BadRequest("Message is not modified")
    asyncio.run(_present_queue_detail(query, SimpleNamespace(bot=None), 777, "same", None))
    query.edit_message_text.assert_awaited_once()


@pytest.mark.integration
@pytest.mark.parametrize("button", ["qdet:13:0:plan", "qdst:13:2"])
def test_drill_actions_still_require_the_clickers_own_gtow_session(callback, button):
    bot, update, context, click = callback
    bot._get_user_refresh_token.return_value = None
    click(button)
    bot._get_user_refresh_token.assert_awaited_once_with(update.effective_user.id)
    alert = update.callback_query.answer.await_args
    assert alert.kwargs["show_alert"] and "綁定" in alert.args[0]
    context.bot.send_message.assert_not_awaited()
    bot.db.pool.acquire.assert_not_called()
