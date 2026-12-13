import json
from unittest.mock import AsyncMock, Mock
from urllib.parse import parse_qs, urlparse

import pytest

from src.gtow import solution_url as gtow_solution_url
from src.gtow.solution_url import build_last_hero_hand_url
from src.telegram_bot.bot import PokerWizardBot
from src.telegram_bot.queue_views import QUEUE_SOURCE_PAGE_SIZE, _queue_source_payload
from src.training import queue_sources

from .examples import _street, parsed_hand

pytestmark = pytest.mark.telegram


def test_queue_source_hands_use_ledger_source_and_deduplicate_loss():
    entries = [
        {"hand_id": key, "street": street, "decision_idx": 0, "ev_loss_bb": ev, "src": source}
        for key, street, ev, source in [
            ("online-low", "flop", 1.0, "online"),
            ("live-high", "turn", 4.0, "live"),
            ("manual-online", "river", 2.0, "manual"),
        ]
    ]
    entries.append(dict(entries[1]))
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


def test_queue_source_menu_supports_mixed_sources_and_pagination():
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
    def menu(page, *, kind="drill"):
        html, rows = _queue_source_payload(123, "BB 面對 LP 開池", sources, page=page, queue_page=4, kind=kind)
        buttons = [button for row in rows for button in row]
        callbacks = {b["callback_data"]: b["text"] for b in buttons if b.get("callback_data")}
        assert all(len(key.encode()) <= 64 for key in callbacks)
        return html, buttons, callbacks

    html, buttons, callbacks = menu(0)
    assert "線上 21 手、線下 8 手" in html
    assert "qsrc:123:1:4" in callbacks and callbacks["qdet:123:4"] == "⬅ 返回練習詳情"
    assert any(k.startswith("qraw:") for k in callbacks)
    assert QUEUE_SOURCE_PAGE_SIZE == 8
    urls = [b["url"] for b in buttons if b.get("url")]
    assert len(urls) == 2 and all("hand_id__in" in url for url in urls)
    assert "線上實際牌局 1–20 / 21" in buttons[0]["text"]
    assert "線上實際牌局 21–21 / 21" in buttons[1]["text"]
    assert all("spot 損失" not in b["text"] for b in buttons)
    assert "同 spot" not in html and "由高到低" not in html

    html, _, callbacks = menu(99)
    assert "第 2/2 頁" in html and "qsrc:123:0:4" in callbacks
    assert any(k.startswith("qraw:123:1:4:") for k in callbacks)
    assert menu(0, kind="review")[2]["qpg:4"] == "⬅ 返回 Queue"


@pytest.mark.integration
def test_exact_source_markup_fits_telegram_limit():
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
def test_queue_source_callbacks_join_ledger_and_echo_live_raw_text(callback, monkeypatch):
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
