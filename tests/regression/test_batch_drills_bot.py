"""Batch drill command exposes an private, retryable workflow."""
import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

from src.telegram_bot import queue_drills as bot_queue
from src.telegram_bot import drills as bot_drills
import pytest

pytestmark = [pytest.mark.telegram, pytest.mark.integration]


def make_bot(owner=True):
    from src.telegram_bot.bot import PokerWizardBot
    bot = PokerWizardBot.__new__(PokerWizardBot)
    bot.admin_chat_id = 7
    bot.db = SimpleNamespace(pool=object())
    bot.log = logging.getLogger(__name__)
    bot._answer_callback_safely = AsyncMock()
    update = SimpleNamespace(effective_user=SimpleNamespace(id=7 if owner else 8),
                             effective_chat=SimpleNamespace(id=7 if owner else 8),
                             message=SimpleNamespace(reply_text=AsyncMock()),
                             callback_query=SimpleNamespace(data='drills:rfi'))
    return bot, update


def test_drills_menu_offers_batch_rfi():
    bot, update = make_bot()
    asyncio.run(bot.drills_command(update, SimpleNamespace()))
    markup = update.message.reply_text.call_args.kwargs['reply_markup']
    assert markup.inline_keyboard[0][0].callback_data == 'drills:rfi'
    assert markup.inline_keyboard[0][0].text == '建立 RFI drills'
    assert markup.inline_keyboard[1][0].callback_data == 'drills:bb_defend'
    assert markup.inline_keyboard[1][0].text == '建立 BB Defend drills'


@pytest.mark.parametrize("callback,label,busy", [
    ("drills:rfi", "RFI", False), ("drills:bb_defend", "BB Defend", False),
    ("drills:rfi", "RFI", True),
])
def test_batch_is_locked_per_user_and_retries_the_selected_drill(monkeypatch, callback, label, busy, offline_credentials):
    from unittest.mock import MagicMock, Mock
    from src.training import batch_drills, drill_service

    bot, update = make_bot()
    update.callback_query.data = callback
    bot.db.pool = MagicMock()
    conn = bot.db.pool.acquire.return_value.__aenter__.return_value
    conn.transaction = MagicMock()
    conn.fetchval = AsyncMock(return_value=not busy)
    bot._get_user_refresh_token = AsyncMock(return_value="fake")
    client = Mock()
    monkeypatch.setattr(drill_service, "GTOWDrillClient", Mock(return_value=client))

    def provision(selected, **kwargs):
        from src.gtow.api import current_identity
        assert current_identity() == ("access:7:fake", "offline", 7)
        assert selected == label
        kwargs["ensure_drill"]("url", "first")
        return SimpleNamespace(created=2, reused=3, failed=1,
                               items=[SimpleNamespace(name="UTG short", error="unavailable")])

    monkeypatch.setattr(batch_drills, "provision_drills", provision)
    context = SimpleNamespace(bot=AsyncMock())
    asyncio.run(bot.handle_drills_button(update, context))
    assert conn.fetchval.await_args.args[1] == "batch-drills:7"
    reply = context.bot.send_message.await_args
    message = reply.args[1]
    if busy:
        client.ensure_drill.assert_not_called()
        assert "正在建立中" in message
        return
    client.ensure_drill.assert_called_once_with("url", "first", tags=(label,))
    for value in (label, "新建 2", "沿用 3", "失敗 1", "UTG short"):
        assert value in message
    assert reply.kwargs["reply_markup"].inline_keyboard[1][0].callback_data == callback


def test_drills_menu_available_in_nonadmin_private_chat():
    bot, update = make_bot(False)
    asyncio.run(bot.drills_command(update, SimpleNamespace()))
    update.message.reply_text.assert_awaited_once()


def test_batch_callback_requires_token():
    bot, update = make_bot()
    bot._get_user_refresh_token = AsyncMock(return_value=None)
    tg = SimpleNamespace(send_message=AsyncMock())
    asyncio.run(bot.handle_drills_button(update, SimpleNamespace(bot=tg)))
    assert '/settoken' in tg.send_message.call_args.args[1]


def test_batch_callback_rejects_mismatched_chat():
    bot, update = make_bot(False)
    update.effective_chat.id = 7
    tg = SimpleNamespace(send_message=AsyncMock())
    asyncio.run(bot.handle_drills_button(update, SimpleNamespace(bot=tg)))
    tg.send_message.assert_not_called()


def test_batch_token_failure_returns_retry_message():
    bot, update = make_bot()
    bot._get_user_refresh_token = AsyncMock(side_effect=RuntimeError('offline'))
    tg = SimpleNamespace(send_message=AsyncMock())
    asyncio.run(bot.handle_drills_button(update, SimpleNamespace(bot=tg)))
    assert '/drills 重試' in tg.send_message.call_args.args[1]


def test_split_queue_children_keep_parent_and_clear_stale_binding():
    from unittest.mock import Mock
    from src.training.drill_service import DrillStats
    bot, _ = make_bot()
    conn = SimpleNamespace(execute=AsyncMock(), fetchval=AsyncMock())
    client = SimpleNamespace(
        ensure_drill=Mock(side_effect=[
            SimpleNamespace(drill_id='a', name='25bb', created=True),
            SimpleNamespace(drill_id='b', name='30–50bb', created=False)]),
        drill_totals=Mock(return_value=DrillStats(total_hands=10)),
    )
    urls = ['https://app.gtowizard.com/practice/trainer?depth_list=25.125',
            'https://app.gtowizard.com/practice/trainer?depth_list=30.125,35.125,40.125,50.125']
    html, buttons = asyncio.run(bot_queue._split_queue_drill_detail(bot,
        conn, {'id': 8, 'label': 'BB vs MP', 'spot_leaf': 'vsOpen',
               'spot_category': 'vsOpen', 'depth_scope': 'medium'}, client, urls, page=2))
    assert client.ensure_drill.call_count == 2
    assert [row[0]['url'] for row in buttons if 'url' in row[0]] == urls
    assert '歷史累計' in html and '手動完成' in html
    assert 'gtow_drill_id=NULL' in conn.execute.call_args.args[0]
    assert 'drill_url=' not in conn.execute.call_args.args[0]
    assert any(b.get('callback_data') == 'qcl:8:2:completed' for row in buttons for b in row)


@pytest.mark.parametrize("scope,category,spot,depths,actual", [
    (None, None, "custom_spot", "25.125,30.125", None),
    ("medium", "vsCold3bet", "custom_spot", "25.125", None),
    ("all", "vsCold3bet", "custom_spot", "25.125", None),
    ("medium", None, "preflop", "25.125,30.125,35.125,40.125,50.125", None),
    ("medium", None, "preflop", "25.125,30.125,35.125,40.125,50.125", "short"),
    ("short", None, "preflop", "10.125,12.125,14.125,17.125,20.125", None),
])
def test_rebuild_stale_preflop_at_current_scope(monkeypatch, scope, category, spot, depths, actual):
    from src.training import queue_solver
    from src.training.queue_sources import depths_for_scope

    rebuild = AsyncMock(return_value=["rebuilt"])
    monkeypatch.setattr(queue_solver, "queue_training_scope_from_sources", AsyncMock(return_value=actual))
    monkeypatch.setattr(queue_solver, "queue_drill_urls_from_sources", rebuild)
    url = f"https://app.gtowizard.com/practice/trainer?gametype=MTTGeneral&fh_start_spot={spot}&depth_list={depths}"
    item = dict(source_hands=[{"hand_id": "source"}], drill_url=url, spot_category=category, depth_scope=scope)
    assert asyncio.run(bot_queue._queue_child_drill_urls("conn", item, 7, "fake")) == ["rebuilt"]
    assert rebuild.await_args.args == ("conn", item["source_hands"])
    expected = depths_for_scope(actual or scope) if scope else [25, 30]
    assert rebuild.await_args.kwargs["depths"] == expected
    assert rebuild.await_args.kwargs["solver_user_id"] == 7
    if actual:
        assert item["depth_scope"] == actual


def test_exact_postflop_valid_single_depth_is_not_expanded(monkeypatch):
    from src.training import queue_solver
    rebuild = AsyncMock()
    monkeypatch.setattr(queue_solver, 'queue_drill_urls_from_sources', rebuild)
    item = {'depth_scope': 'all', 'spot_category': 'flop', 'source_hands': [],
            'drill_url': 'https://app.gtowizard.com/practice/trainer?gametype=MTTMRonlyGeneral&fh_start_spot=custom_spot&depth_list=25.125&flop_actions=X'}
    asyncio.run(bot_queue._queue_child_drill_urls('conn', item, 7, 'fake'))
    rebuild.assert_not_called()


def test_review_preflop_url_preserves_shared_solver_selected_range(monkeypatch):
    from src.training import queue_solver
    from src.training.trainer_url import DEPTH_BAND_DEPTHS
    seen = []
    hand = {'hero_hand': 'Q7o', 'effective_bb': 40}
    option = {'street': 'preflop', 'depth_scope': 'medium', 'decision_idx': 0,
              'spot_category': 'RFI', 'position': 'BTN'}
    def build(decisions, depths, *, hand_loader, range_batch=None):
        seen.append((decisions, depths, hand_loader(decisions[0], detail_loader=None)))
        return 'https://app.gtowizard.com/practice/trainer?fh_groups=Q6o,Q7o,AA'
    monkeypatch.setattr(queue_solver, 'queue_drill_url_for_decisions', build)
    from src.training.review_hand_drill import build_review_training_url
    url = build_review_training_url(hand, option)
    assert 'fh_groups=Q6o,Q7o,AA' in url
    assert seen[0][1] == DEPTH_BAND_DEPTHS['medium']
    assert seen[0][2] == hand
    assert seen[0][0][0]['hero_hand'] == 'Q7o'
