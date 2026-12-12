import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

pytestmark = pytest.mark.telegram


@pytest.mark.integration
@pytest.mark.parametrize("surface", ["queue", "plan"])
def test_queue_links_and_actions_preserve_surface(surface):
    from src.ledger.scorecard import weekly_tg_payload

    from src.telegram_bot.queue_views import _queue_payload

    rows = [
        {"id": 12, "kind": "review", "label": "復盤 A", "spot_leaf": "a",
         "drill_url": "https://example.com/a", "review_anchor_url": "https://example.com/flop",
         "review_anchor_street": "flop", "status": "pending", "ref_hand_id": "abc",
         "n_sources": 1, "total_ev_loss_bb": 12.0},
        {"id": 13, "kind": "drill", "label": "練習 B", "spot_leaf": "b",
         "drill_url": "https://example.com/b", "status": "pending",
         "n_sources": 3, "total_ev_loss_bb": 3.0},
    ]
    if surface == "plan":
        buttons = weekly_tg_payload("2026-W28", {
            "per100": 3.0, "delta": 0.0, "weekly_series": [], "focus": [],
            "leaderboard": [], "readback": [], "honesty": {}, "drill_queue": rows,
        })["buttons"]
        assert all(len(button["text"]) <= 14 for row in buttons for button in row)
        suffix = ":plan"
    else:
        _, buttons = _queue_payload(rows)
        suffix = ""
    flat = [b for row in buttons for b in row]
    callbacks = {b.get("callback_data") for b in flat}
    complete = "qcl:12:0:completed:plan" if surface == "plan" else "qcl:12:0"
    assert {"qsrc:12", "qsrc:13", "qex:12", f"qdet:13:0{suffix}", complete} <= callbacks
    assert any(b.get("url") == rows[0]["review_anchor_url"] and "Flop" in b["text"] for b in flat)
    assert any(b.get("url") == rows[0]["drill_url"] for b in flat)


def test_queue_remaining_drill_is_renumbered_until_empty():
    from src.telegram_bot.queue_views import _queue_payload

    _, buttons = _queue_payload([{
        "id": 13, "kind": "drill", "label": "練習 B", "spot_leaf": "b",
        "drill_url": "https://example.com/b", "status": "pending",
        "n_sources": 3, "total_ev_loss_bb": 3.0,
    }])
    callbacks = {b.get("callback_data"): b["text"] for b in buttons[0]}
    assert "qdet:13:0" in callbacks
    assert "1" in callbacks["qcl:13:0:completed"]
    html, buttons = _queue_payload([])
    assert "已清空" in html and not buttons


@pytest.mark.integration
def test_queue_drill_row_uses_compact_spot_and_keeps_bias_in_telegram_only():
    """Persisted legacy labels cannot leak verbose prose/bias into Drill names."""
    from src.telegram_bot.queue_views import _queue_payload

    rows = [{
        "id": 13, "kind": "drill", "status": "pending",
        "label": "SRP 底池，你 BB 在 OOP，轉牌面對下注｜棄牌過多",
        "spot_category": "turn",
        "spot_leaf": "turn:SRP:BBvLP:OOP:[x-b-c]:vs_bet",
        "drill_url": "https://example.com", "n_sources": 7,
        "total_ev_loss_bb": 4.2, "bias_direction": "overfold",
        "bias_n": 7, "bias_ev_loss_bb": 4.2, "bias_share": 0.81,
    }]
    html, _buttons = _queue_payload(rows)
    title_line = next(line for line in html.splitlines() if "BB OOP" in line)
    assert all(token in title_line for token in ("SRP", "轉牌", "Bet", "x-b-c"))
    assert all(token in html for token in ("棄牌過多", "7 手", "4.20bb"))
    assert "棄牌過多" not in title_line


@pytest.mark.integration
def test_queue_drill_detail_completion_is_direct_and_not_threshold_gated():
    """Completion stays available without a redundant confirmation submenu."""
    from src.telegram_bot.queue_views import _queue_drill_detail_payload

    item = {
        "id": 13,
        "label": "SRP 底池，你 BB 在 OOP，轉牌面對下注｜棄牌過多",
        "spot_category": "turn",
        "spot_leaf": "turn:SRP:BBvLP:OOP:[x-b-c]:vs_bet",
        "drill_url": "https://app.gtowizard.com/practice/trainer?a=1",
        "n_sources": 4, "total_ev_loss_bb": 4.8,
        "bias_direction": "overfold", "bias_n": 7,
        "bias_ev_loss_bb": 4.2, "bias_share": 0.81,
        "gtow_target_hands": 30, "gtow_target_score": 0.90,
    }
    binding = SimpleNamespace(created=False, name="BB vs SB SRP Flop faced c-bet")
    lifetime = SimpleNamespace(total_hands=10, played_moves=26,
                               gto_score=0.87277, total_ev_loss_bb=1.052)
    attempt = SimpleNamespace(sessions=1, total_hands=3, played_moves=8,
                              gto_score=0.75, total_ev_loss_bb=0.4)
    html, buttons = _queue_drill_detail_payload(
        item, binding, lifetime, attempt, page=2)
    flat = [button for row in buttons for button in row]
    assert "3/30 hands" in html and "尚未達標" in html
    assert "棄牌過多" in html and "你 BB 在 OOP" not in html
    assert any(button.get("url") == item["drill_url"] for button in flat)
    callbacks = {button.get("callback_data") for button in flat}
    assert {"qsrc:13:0:2", "qcl:13:2:completed"} <= callbacks
    assert "qcf:13:2" not in callbacks
    refreshed, _ = _queue_drill_detail_payload(
        item, binding, lifetime, attempt, page=2, refreshed_at="01:23:45")
    assert "01:23:45" in refreshed and "01:23:45" not in html


@pytest.mark.integration
def test_weekly_drill_detail_opens_new_message_without_replacing_plan():
    """A qdet callback from the weekly plan provisions the Drill as usual but
    presents the detail card in a new message. Refreshes on that detail card
    remain in-place, and weekly completion only relabels the tapped button."""
    from telegram import InlineKeyboardButton, InlineKeyboardMarkup

    from src.telegram_bot.bot import PokerWizardBot
    from src.telegram_bot.queue import _present_queue_detail

    query, bot = AsyncMock(), AsyncMock()
    context = SimpleNamespace(bot=bot)
    asyncio.run(_present_queue_detail(
        query, context, 777, "detail", None, new_message=True))
    bot.send_message.assert_awaited_once()
    query.edit_message_text.assert_not_awaited()
    asyncio.run(_present_queue_detail(
        query, context, 777, "refreshed", None, new_message=False))
    query.edit_message_text.assert_awaited_once()

    markup = InlineKeyboardMarkup([[
        InlineKeyboardButton("✔ 1 完成",
                             callback_data="qcl:12:0:completed:plan")]])
    marked = PokerWizardBot._mark_button_done(
        markup, "qcl:12:0:completed:plan", done_text="✅ 已完成")
    assert marked.inline_keyboard[0][0].text == "✅ 已完成"


def test_queue_detail_ignores_telegram_not_modified():
    """Refreshing an unchanged Drill card is a successful no-op."""
    from telegram.error import BadRequest

    from src.telegram_bot.queue import _present_queue_detail

    query = AsyncMock()
    query.edit_message_text.side_effect = BadRequest("Message is not modified")
    asyncio.run(_present_queue_detail(query, SimpleNamespace(bot=None), 777, "same", None))
    query.edit_message_text.assert_awaited_once()


@pytest.mark.integration
def test_queue_paginates_long_trainer_urls_below_telegram_markup_limit():
    """Queue renders at most ten items per page with global numbering.

    The old six-item cap protected direct-link keyboards. Queue rows now use
    compact detail callbacks, so ten items remain below Telegram's markup
    limit while reducing unnecessary pagination.
    """
    from src.telegram_bot.bot import PokerWizardBot
    from src.telegram_bot.queue_views import QUEUE_PAGE_SIZE, _queue_payload
    assert QUEUE_PAGE_SIZE == 10
    rows = [{
        "id": i, "kind": "drill", "label": f"練習 {i}",
        "spot_leaf": f"leaf-{i}", "drill_url": "https://example.com/?" + "x" * 1150,
        "status": "pending", "n_sources": 1, "total_ev_loss_bb": 1.0,
    } for i in range(1, 21)]
    html1, buttons1 = _queue_payload(rows[:10], page=0, total=20)
    markup1 = PokerWizardBot._rows_to_markup(buttons1)
    assert "第 1/2 頁" in html1
    assert "qpg:1" in [b.get("callback_data") for row in buttons1 for b in row]
    assert len(markup1.to_json().encode()) < 10_000

    html2, buttons2 = _queue_payload(rows[10:], page=1, total=20)
    flat2 = [b for row in buttons2 for b in row]
    assert "🎯 11." in html2
    assert "qcl:11:1:completed" in [b.get("callback_data") for b in flat2]
    assert "qpg:0" in [b.get("callback_data") for b in flat2]
    assert len(PokerWizardBot._rows_to_markup(buttons2).to_json().encode()) < 10_000
