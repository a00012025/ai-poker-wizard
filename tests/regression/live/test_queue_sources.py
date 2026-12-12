from src.training import queue_sources
import json
from unittest.mock import AsyncMock, Mock
from urllib.parse import parse_qs, urlparse

import pytest

from .examples import _street

pytestmark = pytest.mark.telegram


@pytest.mark.integration
def test_queue_source_hands_resolve_ledger_source_and_exact_analyze_urls():
    """Queue provenance is per unique hand, EV-desc, and ledger-backed.

    ``src='manual'`` is an enqueue origin, not the hand's real source; the
    ledger join must resolve it back to online before building exact GTOW
    Analyze links.  Duplicate decision entries must not double-count EV.
    """

    entries = [
        {"hand_id": "online-low", "street": "flop", "decision_idx": 0,
         "ev_loss_bb": 1.0, "src": "online"},
        {"hand_id": "live-high", "street": "turn", "decision_idx": 0,
         "ev_loss_bb": 4.0, "src": "live"},
        {"hand_id": "manual-online", "street": "river", "decision_idx": 0,
         "ev_loss_bb": 2.0, "src": "manual"},
        {"hand_id": "live-high", "street": "turn", "decision_idx": 0,
         "ev_loss_bb": 4.0, "src": "live"},              # duplicate
    ]
    ledger = [
        {"gtow_hand_id": "online-low", "source": "online"},
        {"gtow_hand_id": "live-high", "source": "live",
         "raw_text": "Eff 30bb ..."},
        {"gtow_hand_id": "manual-online", "source": "online"},
    ]
    sources = queue_sources.resolve_queue_source_hands(entries, ledger)
    assert [s["hand_id"] for s in sources] == ["live-high", "manual-online", "online-low"]
    assert sources[0]["ev_loss_bb"] == 4.0                  # duplicate ignored
    assert sources[1]["source"] == "online"               # never "manual"
    assert sources[0]["raw_text"] == "Eff 30bb ..."
    fallback = queue_sources.resolve_queue_source_hands(
        [], [{"gtow_hand_id": "review-only", "source": "online"}],
        ref_hand_id="review-only")
    assert [(s["hand_id"], s["source"]) for s in fallback] == [("review-only", "online")]

    urls = queue_sources.gtow_analyze_hands_urls(
        [f"hand-{i:02d}" for i in range(45)])
    assert len(urls) == 3
    assert [len(ids) for _url, ids in urls] == [20, 20, 5]
    decoded = json.loads(parse_qs(urlparse(urls[0][0]).query)["filters"][0])
    assert decoded == {"hand_id__in": [f"hand-{i:02d}" for i in range(20)]}
    assert parse_qs(urlparse(urls[0][0]).query)["preselectGamemode"] == ["TOURNAMENT"]
    assert "ordering" not in parse_qs(urlparse(urls[0][0]).query)


@pytest.mark.integration
def test_queue_source_menu_supports_mixed_sources_and_pagination():
    """The source submenu keeps long provenance off the main /queue markup,
    shows exact online links plus lightweight live raw-text callbacks, and
    paginates without exceeding Telegram's 64-byte callback limit."""
    from src.telegram_bot.bot import PokerWizardBot
    from src.telegram_bot.queue_views import QUEUE_SOURCE_PAGE_SIZE, _queue_source_payload

    sources = [
        {"hand_id": f"online-{i:02d}", "source": "online",
         "ev_loss_bb": 20 - i}
        for i in range(21)
    ] + [
        {"hand_id": f"live:2026-07-{i:02d}:abc", "source": "live",
         "ev_loss_bb": 10 - i, "raw_text": f"raw {i}", "position": "BB",
         "hero_hand": "AsKd", "played_at": None}
        for i in range(1, 9)
    ]
    html1, buttons1 = _queue_source_payload(
        123, "混合來源", sources, page=0, queue_page=4)
    flat1 = [button for row in buttons1 for button in row]
    assert "線上 21 手、線下 8 手" in html1
    assert any(button.get("url") and "線上" in button["text"]
                    for button in flat1)
    assert any((button.get("callback_data") or "").startswith("qraw:")
                    for button in flat1)
    assert any(button.get("callback_data") == "qsrc:123:1:4"
                    for button in flat1)
    assert any(button.get("callback_data") == "qdet:123:4"
                    and button["text"] == "⬅ 返回練習詳情"
                    for button in flat1)
    assert all(len(button.get("callback_data", "").encode()) <= 64
                    for button in flat1)
    assert QUEUE_SOURCE_PAGE_SIZE == 8

    # Regression: even exact-mappable RFI/vsOpen spots must stay on the queue
    # item's exact source hand ids.  A broad spot filter sorted by whole-hand
    # EV loss lets unrelated later-street losses dominate the list.
    spot_html, spot_buttons = _queue_source_payload(
        123, "BB 面對 LP 開池", sources, page=0)
    spot_flat = [button for row in spot_buttons for button in row]
    spot_urls = [button["url"] for button in spot_flat if button.get("url")]
    assert len(spot_urls) == 2
    assert all("hand_id__in" in url for url in spot_urls)
    assert "線上實際牌局 1–20 / 21" in spot_flat[0]["text"]
    assert "線上實際牌局 21–21 / 21" in spot_flat[1]["text"]
    assert all("spot 損失" not in button["text"] for button in spot_flat)
    assert "同 spot" not in spot_html
    assert "由高到低" not in spot_html

    html2, buttons2 = _queue_source_payload(
        123, "混合來源", sources, page=99, queue_page=4)
    flat2 = [button for row in buttons2 for button in row]
    # A saved menu can point past the last remaining page. Back links must agree.
    assert "第 2/2 頁" in html2
    assert any(b.get("callback_data", "").startswith("qraw:123:1:4:") for b in flat2)
    assert any(button.get("callback_data") == "qsrc:123:0:4"
                    for button in flat2)

    _review_html, review_buttons = _queue_source_payload(
        124, "復盤來源", sources, kind="review", queue_page=2)
    review_flat = [button for row in review_buttons for button in row]
    assert any(button.get("callback_data") == "qpg:2"
                    and button["text"] == "⬅ 返回 Queue"
                    for button in review_flat)

    stress = [
        {"hand_id": f"{i:08d}-1234-1234-1234-123456789012",
         "source": "online", "ev_loss_bb": 200 - i}
        for i in range(160)
    ]
    _html, stress_buttons = _queue_source_payload(123, "stress", stress)
    markup = PokerWizardBot._rows_to_markup(stress_buttons)
    assert len(markup.to_json().encode()) < 10_000, (
        "source-page exact URLs must stay below Telegram markup limit"
    )


@pytest.mark.integration
def test_live_raw_study_url_falls_back_to_last_queryable_hero_hand_spot():
    """A failed final live node falls back to the prior graded hero decision."""
    from src.gtow.solution_url import build_last_hero_hand_url

    hand = {
        "gametype": "MTTGeneral", "effective_bb": 17,
        "players_at_table": 8, "hero_position": "BTN",
        "hero_hand": "KQo", "preflop_actions": "F-R2-F-F-F-F-C-F",
        "streets": [
            {"board": "8c5d2h", "actions": []},
            {"card": "4s", "actions": []},
            {"card": "Tc", "actions": []},
        ],
    }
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
    """A 3-way live hand's review link must resolve its POSTFLOP node against
    the HU projection the grader solved (UTG+1 vs BB), not the raw multiway
    line — GTOW's postflop tree is heads-up, so the raw 3-way line reaches no
    solvable node and the button lands nowhere. Preflop stays on the exact
    multiway node. (H1: Eff 70bb, +1 raise / SB call / BB(hero) Kh7h call.)"""
    from src.gtow.solution_url import build_last_hero_hand_url

    hand = {
        "gametype": "MTTGeneral", "effective_bb": 70,
        "players_at_table": 8, "hero_position": "BB", "hero_hand": "Kh7h",
        "preflop_actions": "F-R2-F-F-F-F-C-C",
        "streets": [
            _street("Jh5h3s",
                ("SB", "X"), ("BB", "X"), ("UTG+1", "R1.5"), ("SB", "C"),
                ("BB", "R7"), ("UTG+1", "C"), ("SB", "F")),
            _street("6h", ("BB", "R8"), ("UTG+1", "C")),
            {"card": "Tc", "actions": [
                {"position": "BB", "action": "AI", "size": 55},
                {"position": "UTG+1", "action": "C"},
            ]},
        ],
    }
    seen = {}

    def resolver(node_hand, street, decision_idx):
        seen[street] = node_hand.get("preflop_actions")
        return {
            "preflop_actions": node_hand.get("preflop_actions"),
            "flop_actions": "X-R1.5-C-R7-C", "turn_actions": "R8-C",
            "river_actions": "", "history_spot": 5,
            "depth": 70.125, "gametype": "MTTGeneral",
        }

    build_last_hero_hand_url(
        hand, [{"street": "turn", "decision_idx": 0}], _resolver=resolver)
    # The postflop node is resolved against the simplified HU line
    # (SB folded → UTG+1 vs BB), never the raw 3-way "F-R2-F-F-F-F-C-C".
    assert seen["turn"] == "F-R2-F-F-F-F-F-C"

    # Preflop still resolves against the exact multiway node.
    seen.clear()
    build_last_hero_hand_url(
        hand, [{"street": "preflop", "decision_idx": 0}], _resolver=resolver)
    assert seen["preflop"] == "F-R2-F-F-F-F-C-C"


@pytest.mark.integration
def test_queue_source_callbacks_join_ledger_and_echo_live_raw_text(callback, monkeypatch):
    from src.gtow import solution_url as gtow_solution_url

    class FakePool:
        async def fetchrow(self, sql, *args):
            if "FROM drill_queue" in sql:
                return {
                    "label": "mixed",
                    "kind": "drill",
                    "spot_leaf": "BB_vsOpen_LP",
                    "spot_category": "vsOpen",
                    "ref_hand_id": None,
                    "source_hands": json.dumps([
                        {"hand_id": "online-1", "street": "flop",
                         "decision_idx": 0, "ev_loss_bb": 2.0, "src": "manual"},
                        {"hand_id": "live:2026-07-14:abc", "street": "turn",
                         "decision_idx": 0, "ev_loss_bb": 1.0, "src": "live"},
                    ]),
                }
            if "source='live'" in sql:
                assert args[0] == "live:2026-07-14:abc"
                return {
                    "raw_text": "Eff 30bb 原始文字",
                    "parsed_json": json.dumps({
                        "hero_hand": "Qh8c", "hero_position": "BB",
                    }),
                }
            raise AssertionError(sql)

        async def fetch(self, sql, *args):
            if "FROM ledger_decisions" in sql:
                assert "excluded, approx_flags" in sql
                return [{"street": "turn", "decision_idx": 0,
                         "excluded": False, "approx_flags": []}]
            assert "FROM ledger_hands" in sql
            assert args[0] == ["online-1", "live:2026-07-14:abc"]
            return [
                {"gtow_hand_id": "online-1", "source": "online",
                 "raw_text": None, "played_at": None, "position": "CO",
                 "hero_hand": "AsKd"},
                {"gtow_hand_id": "live:2026-07-14:abc", "source": "live",
                 "raw_text": "Eff 30bb 原始文字", "played_at": None,
                 "position": "BB", "hero_hand": "Qh8c"},
            ]

    bot, update, context, click = callback
    bot.db.pool = FakePool()
    bot._setup_user_token = Mock()
    bot._clear_user_token = Mock()
    query = update.callback_query
    query.edit_message_text = AsyncMock()
    monkeypatch.setattr(gtow_solution_url, "build_last_hero_hand_url",
                        lambda hand, decisions: "https://app.gtowizard.com/solutions?spot=last")

    click("qsrc:7")
    query.answer.assert_awaited_once()
    markup = context.bot.send_message.await_args.kwargs["reply_markup"]
    buttons = [b for row in markup.inline_keyboard for b in row]
    assert any(b.url and "hand_id__in" in b.url and "online-1" in b.url for b in buttons)
    raw = next(b.callback_data for b in buttons if (b.callback_data or "").startswith("qraw:"))
    assert raw == "qraw:7:0:0:live:2026-07-14:abc"
    click(raw.replace("qraw:7:0:0:", "qraw:7:1:4:"))
    query.edit_message_text.assert_awaited_once()
    edit = query.edit_message_text.await_args
    assert "Eff 30bb 原始文字" in edit.args[0]
    buttons = [b for row in edit.kwargs["reply_markup"].inline_keyboard for b in row]
    assert any(b.url and b.url.endswith("spot=last") for b in buttons)
    assert any(b.callback_data == "qsrc:7:1:4" for b in buttons)
