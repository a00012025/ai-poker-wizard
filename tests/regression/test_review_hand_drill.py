"""Reviewed hands expose exact, selectable GTOW drills."""

import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, Mock

from tests.regression.solver_hands import hand, street
from src.training.review_hand_drill import build_review_drill_url, review_drill_spots
from urllib.parse import parse_qs, urlparse

import pytest

pytestmark = pytest.mark.chat_contract


GTOW_ID = "f253acc2-5b44-464e-b4f5-1542d6fde9b6"
GTOW_URL = (f"https://app.gtowizard.com/shared-hand/{GTOW_ID}"
            "?from_player=acc_bb8cyo9dlw&played_at=2026-10-26")


def test_shared_hand_id_accepts_exact_url_or_uuid_only():
    from src.training.review_hand_drill import parse_shared_hand_id

    assert parse_shared_hand_id(GTOW_URL) == GTOW_ID
    assert parse_shared_hand_id(GTOW_ID) == GTOW_ID
    for value in ("https://evil.example/shared-hand/" + GTOW_ID,
                  "https://app.gtowizard.com/shared-hand/not-a-uuid",
                  "H3959"):
        assert parse_shared_hand_id(value) is None


@pytest.mark.integration
def test_uningested_analyzer_detail_supplies_hand_metadata():
    from src.training.review_hand_drill import hand_row_from_analyze_detail

    detail = {
        "id": GTOW_ID, "players_dealt": 7,
        "players": [
            {"position": "LJ", "hand": None, "stack": "44.48", "is_hero": False},
            {"position": "BB", "hand": "Tc9d", "stack": "34.46", "is_hero": True},
        ],
    }
    row = hand_row_from_analyze_detail(GTOW_ID, detail)

    assert row == {
        "gtow_hand_id": GTOW_ID, "position": "BB", "hero_hand": "Tc9d",
        "total_players": 7, "preflop_depth_bb": 34.46,
    }
    assert hand_row_from_analyze_detail(GTOW_ID, {**detail, "id": "other"}) is None
    assert hand_row_from_analyze_detail(GTOW_ID, {**detail, "players": []}) is None


@pytest.fixture
def review_bot():
    from src.telegram_bot.bot import PokerWizardBot

    bot = object.__new__(PokerWizardBot)
    bot.admin_chat_id = 7
    bot.db = SimpleNamespace(pool=AsyncMock())
    bot.log = logging.getLogger(__name__)
    bot._get_user_refresh_token = AsyncMock(return_value="refresh")
    return bot


@pytest.mark.telegram
@pytest.mark.parametrize("entry", ["command", "paste", "callback"])
@pytest.mark.integration
def test_shared_hand_opens_owner_drill_picker(review_bot, entry):
    review_bot._load_review_drill_hand = AsyncMock(return_value={**H3959, "hand_id": GTOW_ID})
    update = _update(f"hdm:{GTOW_ID}")
    context = SimpleNamespace(bot=AsyncMock())
    if entry == "callback":
        asyncio.run(review_bot.handle_review_drill_button(update, context))
        reply = context.bot.send_message
    else:
        text = GTOW_URL if entry == "paste" else "/drill " + GTOW_URL
        update.message = SimpleNamespace(text=text, reply_text=AsyncMock())
        command = review_bot.drill_command if entry == "command" else review_bot.handle_message
        asyncio.run(command(update, context))
        reply = update.message.reply_text
    review_bot._load_review_drill_hand.assert_awaited_once_with(GTOW_ID, 7)
    buttons = reply.await_args.kwargs["reply_markup"].inline_keyboard
    assert [row[0].callback_data for row in buttons] == [
        f"hds:{GTOW_ID}:preflop:0", f"hds:{GTOW_ID}:flop:0", f"hds:{GTOW_ID}:flop:1",
    ]
    assert all(len(row[0].callback_data.encode()) <= 64 for row in buttons)


@pytest.mark.telegram
@pytest.mark.parametrize("archived,ingested,icm", [
    (True, True, None),
    (True, True, "MTTGeneral_ICM3m1000PTFT"),
    (False, True, None),
    (False, False, None),
])
@pytest.mark.integration
def test_shared_hand_prefers_archive_then_owners_history(review_bot, monkeypatch, archived, ingested, icm):
    from src.gtow import reconstruct as reconstruction
    from src.training import queue_solver
    from src.ledger import session_review

    detail = {
        "id": GTOW_ID, "players_dealt": 7,
        "players": [{"position": "BB", "hand": "Tc9d", "stack": "34.46", "is_hero": True}],
    }
    row = {
        "gtow_hand_id": GTOW_ID, "position": "BB", "hero_hand": "Tc9d",
        "total_players": 7, "preflop_depth_bb": 35.125,
        "raw_path": "archived.json.gz", "icm_gametype": icm,
    }
    fetch = review_bot.db.pool.fetchrow
    fetch.return_value = row if ingested else None
    archive = Mock(return_value=detail if archived else None)
    remote = Mock(return_value=Mock(return_value=detail))
    reconstruct = Mock(return_value={**H3959, "hand_id": GTOW_ID})
    monkeypatch.setattr(session_review, "_load_detail", archive)
    monkeypatch.setattr(queue_solver, "_user_detail_loader", remote)
    monkeypatch.setattr(reconstruction, "reconstruct_analyze_hand", reconstruct)

    hand = asyncio.run(review_bot._load_review_drill_hand(GTOW_ID, 7))
    sql, hand_id = fetch.await_args.args
    assert "source='online'" in sql and hand_id == GTOW_ID
    if ingested:
        archive.assert_called_once_with(row["raw_path"])
    if archived:
        remote.assert_not_called()
    else:
        remote.assert_called_once_with(7, "refresh")
        remote.return_value.assert_called_once_with(GTOW_ID)
    metadata, raw = reconstruct.call_args.args
    assert raw == detail and metadata["hero_hand"] == "Tc9d" and metadata["position"] == "BB"
    assert hand["hand_id"] == GTOW_ID and hand["gametype"] == (icm or "MTTGeneral")


H3959 = dict(hand("HJ", 33.6, "F-F-F-R2-F-F-F-C",
                  street("9d8dJs", ("BB", "X"), ("HJ", "R4.3", 4.3),
                         ("BB", "R11.6", 11.6), ("HJ", "R31.6", 31.6), ("BB", "C", 20.1))),
             hero_hand="9h8h")


@pytest.mark.integration
def test_h3959_review_menu_labels_distinguish_both_flop_decisions():
    options = review_drill_spots(H3959, "H3959")
    assert [option["label"] for option in options] == [
        "HJ RFI (30~50bb)",
        "SRP｜MP IP｜翻牌 vs X (30~50bb)",
        "SRP｜MP IP｜翻牌 vs XR (30~50bb)",
    ]


@pytest.mark.integration
def test_review_drill_choices_disambiguate_identical_short_names(monkeypatch):
    from src.ledger import spot_naming

    monkeypatch.setattr(spot_naming, "compact_spot_name", lambda _row: "同名 spot")
    options = review_drill_spots(H3959, "H3959")

    assert [option["label"] for option in options] == [
        "同名 spot · 翻前 1",
        "同名 spot · 翻牌 1",
        "同名 spot · 翻牌 2",
    ]
    assert len({option["callback_data"] for option in options}) == 3


@pytest.mark.integration
def test_review_spot_uses_existing_url_policy_with_exact_index():

    option = review_drill_spots(H3959, "H3959")[2]
    builder = Mock(return_value="https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot")
    assert build_review_drill_url(H3959, option, url_builder=builder) == builder.return_value
    decision = builder.call_args.args[0]
    assert decision["street"] == "flop"
    assert decision["decision_idx"] == 1
    assert decision["spot_category"] == "flop"
    assert decision["pot_type"] == "SRP"
    assert decision["_hand"] is H3959


@pytest.mark.integration
def test_599255dd_large_preflop_drill_uses_real_deep_trees_and_position_scope():

    hand = {
        "gametype": "MTTGeneral", "hero_position": "BB", "hero_hand": "AdQd",
        "effective_bb": 70.179, "players_at_table": 8,
        "preflop_actions": "F-R2-F-F-F-F-F-R7-C", "streets": [],
    }
    option = review_drill_spots(hand, "599255dd-d7c4-4117-ab4c-43cfe7ee0bc1")[0]
    url = build_review_drill_url(hand, option)
    params = parse_qs(urlparse(url).query)

    assert option["label"] == "BB vs EP Open (≥60bb)"
    assert params["fh_start_spot"] == ["preflop"]
    assert params["fh_hero"] == ["BB"]
    assert params["fh_opponent"] == ["UTG,UTG+1"]
    assert params["depth_list"] == ["60.125,80.125,100.125"]
    assert params["depth"] == ["80.125"]


@pytest.mark.integration
def test_legacy_40bb_preflop_drill_is_not_named_over_50bb():
    from src.training.trainer_url import build_drill_url
    from src.ledger.spot_naming import compact_spot_name

    url = build_drill_url("vsOpen", "preflop", 40, ["BB"],
                          opponent_positions=["UTG", "UTG+1"], depths=[40])
    label = compact_spot_name({
        "spot_category": "vsOpen", "spot_leaf": "BB_vsOpen_EP",
        "drill_url": url,
    })
    assert label == "BB vs EP Open (30~50bb)"


@pytest.mark.integration
def test_analyze_icm_preflop_review_uses_exact_custom_spot(monkeypatch):
    from src.training import custom_url as gtow_custom_url

    hand = {**H3959, "gametype": "MTTGeneral_ICM8m1000PTPCT25"}
    calls = []

    def custom(*args, **kwargs):
        calls.append((args, kwargs))
        return "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot"

    monkeypatch.setattr(gtow_custom_url, "build_custom_spot_url", custom)
    option = review_drill_spots(hand, "H3959")[0]
    url = build_review_drill_url(hand, option)

    assert option["gametype"] == "MTTGeneral_ICM8m1000PTPCT25"
    assert "fh_start_spot=custom_spot" in url
    assert calls[0][0][1:3] == ("preflop", 0)


@pytest.mark.integration
def test_cash_review_without_cash_solver_mode_does_not_offer_mtt_drill():

    hand = {**H3959, "game_format": "cash", "gametype": "MTTGeneral"}
    option = review_drill_spots(hand, "H3959")[0]

    assert build_review_drill_url(hand, option) is None


@pytest.mark.integration
def test_standard_preflop_drill_can_span_positions_and_stack_band():
    from src.live.flow import drill_url_for

    url = drill_url_for({
        "street": "preflop", "decision_idx": 0,
        "spot_category": "vs3bet", "spot_leaf": "MP_vs3bet_EP",
        "position": "HJ", "hero_cat": "MP", "villain_cat": "EP",
        "ip_oop": "IP", "eff_stack": "medium",
        "_hand": {"gametype": "MTTGeneral"},
    })
    params = parse_qs(urlparse(url).query)

    assert params["fh_start_spot"] == ["preflop"]
    assert params["fh_hero"] == ["LJ,HJ"]
    assert params["fh_opponent"] == ["UTG,UTG+1"]
    assert params["depth_list"] == ["30.125,35.125,40.125,50.125"]


@pytest.mark.parametrize("saved,study", [(True, True), (True, False), (False, False)])
def test_summary_links_only_the_current_saved_hand(review_bot, saved, study):
    context = {"hand": H3959}
    if saved:
        context["hand_id"] = "H3959"
    review_bot.session_manager = SimpleNamespace(hand_contexts={7: context}, last_hand_ids={7: "H3958"})
    url = "https://app.gtowizard.com/solutions?x=1" if study else None
    review_bot._build_gto_solution_url = Mock(return_value=url)
    markup = review_bot._build_gto_link_markup(7)
    if not saved:
        assert markup is None
        return
    rows = markup.inline_keyboard
    assert len(rows) == 1 + int(study)
    if study:
        assert rows[0][0].url == url
    assert rows[-1][0].callback_data == "hdm:H3959"


def test_hh_coaching_reply_can_open_review_drill_picker(review_bot):
    review_bot.session_manager = SimpleNamespace(
        hand_contexts={7: {"hand": H3959, "hand_id": "TM1234567890"}})
    markup = review_bot._build_followup_markup(7, include_drill=True)
    assert any(button.callback_data == "hdm:TM1234567890"
               for row in markup.inline_keyboard for button in row)


def _update(data, user=7):
    return SimpleNamespace(
        callback_query=SimpleNamespace(data=data, answer=AsyncMock()),
        effective_chat=SimpleNamespace(id=7), effective_user=SimpleNamespace(id=user),
    )


@pytest.fixture
def saved_review(review_bot):
    review_bot.db.find_hand = AsyncMock(return_value={**H3959, "hand_id": "H3959"})
    review_bot._setup_user_token = Mock()
    review_bot._clear_user_token = Mock()
    return review_bot


@pytest.mark.telegram
@pytest.mark.e2e
@pytest.mark.parametrize("user", [7, 8])
def test_restarted_drill_picker_only_loads_the_owners_hand(saved_review, user):
    update = _update("hdm:H3959", user)
    context = SimpleNamespace(bot=AsyncMock())
    asyncio.run(saved_review.handle_review_drill_button(update, context))
    if user != 7:
        saved_review.db.find_hand.assert_not_awaited()
        context.bot.send_message.assert_not_awaited()
        update.callback_query.answer.assert_awaited_once()
        return
    saved_review.db.find_hand.assert_awaited_once_with(7, "H3959")
    context.bot.send_message.assert_awaited_once()
    markup = context.bot.send_message.await_args.kwargs["reply_markup"]
    assert [row[0].callback_data for row in markup.inline_keyboard] == [
        "hds:H3959:preflop:0", "hds:H3959:flop:0", "hds:H3959:flop:1"]


@pytest.mark.telegram
@pytest.mark.parametrize("created", [True, False, None], ids=["new", "existing", "unsupported"])
@pytest.mark.integration
def test_select_review_spot_requires_exact_url(saved_review, monkeypatch, created):
    from src.training import drill_service, review_hand_drill

    url = "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot"
    builder = Mock(return_value=url if created is not None else None)
    monkeypatch.setattr(review_hand_drill, "build_review_drill_url", builder)
    client = Mock()
    client.ensure_drill.return_value = SimpleNamespace(drill_id="drill-1", name="review", created=created)
    client.drill_totals.return_value = SimpleNamespace(
        total_hands=12, played_moves=17, gto_score=0.865, total_ev_loss_bb=1.25)
    factory = Mock(return_value=client)
    monkeypatch.setattr(drill_service, "GTOWDrillClient", factory)
    saved_review.db.pool = MagicMock()
    conn = saved_review.db.pool.acquire.return_value.__aenter__.return_value
    conn.fetchval = AsyncMock()
    conn.transaction = MagicMock()
    context = SimpleNamespace(bot=AsyncMock())
    update = _update("hds:H3959:flop:1")
    asyncio.run(saved_review.handle_review_drill_button(update, context))

    assert builder.call_args.args[1]["decision_idx"] == 1
    reply = context.bot.send_message.await_args
    text = reply.args[1]
    if created is None:
        factory.assert_not_called()
        assert "無法建立精確" in text and reply.kwargs.get("reply_markup") is None
        return
    factory.assert_called_once_with(7, "refresh")
    client.ensure_drill.assert_called_once()
    client.drill_totals.assert_called_once_with("drill-1")
    assert "pg_advisory_xact_lock" in conn.fetchval.await_args.args[0]
    trainer = client.ensure_drill.call_args.args[0]
    assert trainer.startswith(url)
    assert ("剛建立" if created else "已連結既有") in text
    assert "12 hands / 17 decisions" in text and "86.5%" in text
    markup = reply.kwargs["reply_markup"].inline_keyboard
    assert markup[0][0].url == trainer
    assert markup[1][0].callback_data == "hds:H3959:flop:1"
