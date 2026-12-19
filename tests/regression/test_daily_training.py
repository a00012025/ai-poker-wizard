import asyncio
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.training import daily_plan as plan
from src.telegram_bot import daily


def day(number, pair, scores=(.9, .9), hands=(50, 50), completed_at=None):
    slots = [dict(node=node, hands=n, score=s, url=None, scope=None,
                  started_at=None, drill_id=None)
             for node, n, s in zip(pair, hands, scores)]
    return dict(number=number, completed_at=completed_at, slots=slots)


def test_twelfth_day_retests_lowest_weighted_score_per_street_this_cycle():
    days = [day(1, ("squeeze", "turn_xx"), (0, 0)),
            day(13, ("rfi", "ip_blinds"), (.5, .8)),
            day(14, ("bb", "blinds_ip"), (.7, .9)),
            day(17, ("rfi", "turn_xx"), (1, .75), (100, 50))]
    assert plan.pair_for(24, days) == ("bb", "turn_xx")
    assert plan.pair_for(25, days) == ("icm_rfi", "ip_blinds")


def test_rest_days_and_taipei_midnight():
    finish = datetime(2026, 1, 2, 15, 59, tzinfo=timezone.utc)
    history = [day(10, ("rfi", "ip_blinds"), completed_at=finish)]
    history[0]["assigned_on"] = finish.astimezone(plan.TPE).date()
    assert plan.current_number(history, finish) == 10
    assert plan.current_number(history, finish + timedelta(minutes=1)) == 11
    history[0]["completed_at"] = finish + timedelta(minutes=1)
    assert plan.current_number(history, history[0]["completed_at"]) == 11
    history[0]["completed_at"] = None
    assert plan.current_number(history, finish + timedelta(days=4)) == 10


@pytest.mark.chat_contract
def test_personal_plan_cannot_be_opened_in_group_or_by_other_users():
    bot = SimpleNamespace(_is_owner=lambda update: update.effective_user.id == 7)
    for user, chat in [(7, -10), (8, 8)]:
        update = SimpleNamespace(effective_user=SimpleNamespace(id=user),
                                 effective_chat=SimpleNamespace(id=chat),
                                 callback_query=None, message=AsyncMock())
        asyncio.run(daily.show(bot, update, None))
        assert update.message.reply_text.await_count == 1


@pytest.mark.chat_contract
def test_overage_cannot_finish_other_slot():
    row = day(1, ("rfi", "ip_blinds"), hands=(78, 49))
    text, _ = daily.card([row])
    assert "99/100" in text and "49/50" in text


@pytest.mark.chat_contract
@pytest.mark.e2e
def test_today_binds_once_then_counts_only_assigned_sessions(postgres, monkeypatch):
    from src.training import drill_service
    from src.telegram_bot.bot import PokerWizardBot

    monkeypatch.setenv("ADMIN_CHAT_ID", "7")
    monkeypatch.setattr(drill_service, "get_user_credentials",
                        lambda *a, **kw: SimpleNamespace(access_token="fake", client_id=None))
    drills, sessions, reads = [], [], []

    def request(method, url, **kw):
        if method == "POST":
            drills.append({**kw["json"], "id": str(len(drills))})
            payload = drills[-1]
        elif "/sessions/" in url:
            payload = {"results": sessions}
        else:
            reads.append(url)
            payload = list(drills)
        return SimpleNamespace(status_code=200, json=lambda: payload)

    client = drill_service.GTOWDrillClient(7, "", request)
    monkeypatch.setattr(daily, "GTOWDrillClient", lambda uid, token: client)


    async def exercise(conn):
        tx = conn.transaction()
        await tx.start()
        try:
            await init_schema(conn)
            db = SimpleNamespace(pool=conn, get_user_gto_token=AsyncMock(return_value="fake"))
            bot = PokerWizardBot("123:fake", object(), db)
            update = SimpleNamespace(effective_user=SimpleNamespace(id=7), effective_chat=SimpleNamespace(id=7),
                                     callback_query=None, message=AsyncMock())
            await daily.show(bot, update, None)
            assert len(drills) == 2
            sessions.extend(dict(drill=key, created_at=when, total_hands=n, gto_score_avg=.64)
                            for key, when, n in [
                                ("0", "2020-01-01T00:00:00Z", 85),
                                ("0", datetime.now(timezone.utc).isoformat(), 50),
                                ("1", datetime.now(timezone.utc).isoformat(), 35)])
            await daily.show(bot, update, None)
            assert "85/100" in update.message.reply_text.await_args.args[0]
            sessions[2]["total_hands"] = 50
            await daily.show(bot, update, None)
            assert "100/100" in update.message.reply_text.await_args.args[0]
            assert len(reads) == 1
            assert len(drills) == 2
        finally:
            await tx.rollback()

    postgres(exercise)


def test_short_rfi_has_separate_retest_and_does_not_shift_next_cycle():
    days = [day(1, ("rfi", "ip_blinds")), day(5, ("short_rfi", "ip_field"), (.55, .87))]
    assert plan.pair_for(5, days) == ("short_rfi", "ip_field")
    assert plan.pair_for(12, days) == ("short_rfi", "ip_field")
    assert plan.pair_for(13, days) == ("chip_rfi", "ip_blinds")
    text, _ = daily.overview([])
    assert "01　RFI" in text and "05　短碼 RFI" in text


def test_library_preview_can_build_only_this_cycle_or_all_variants():
    from src.training.daily_session import library
    from src.training.daily_links import is_custom
    items = library()
    assert len(items) == 40
    assert sum(not is_custom(node) for node, _ in items) == 28
    assert ("rfi", 1) in items and ("short_rfi", 1) in items
    assert len(library(3)) == 31 and ("turn_bc", 3) in library(3)
    text, buttons = daily.preview()
    assert "30–100bb" in text and "UTG–SB" not in text
    assert "BvB Preflop" in text
    assert "40" in text and "31" in text
    assert {buttons[i][0].callback_data for i in (0, 1)} == {"daily:build", "daily:cycle"}


def test_retest_stays_in_same_turn_variant_until_cycle_end():
    assert plan.cycle_number(8) == plan.cycle_number(12) == 1
    assert plan.cycle_number(23) == plan.cycle_number(24) == 2
    assert plan.cycle_number(25) == 3


@pytest.mark.chat_contract
@pytest.mark.integration
def test_batch_confirm_preserves_partial_success_and_retry(monkeypatch):
    from src.training import drill_service
    from src.telegram_bot.bot import PokerWizardBot

    monkeypatch.setenv("ADMIN_CHAT_ID", "7")
    monkeypatch.setattr(drill_service, "get_user_credentials",
                        lambda *a, **kw: SimpleNamespace(access_token="fake", client_id=None))
    # Exact lines cannot load on this account. Preset filters still work.
    def unavailable(uid):
        raise RuntimeError("private provider error")
    monkeypatch.setattr("src.gtow.credentials.get_user_credentials", unavailable)
    saved = []

    def request(method, url, **kw):
        if method == "POST":
            saved.append({**kw["json"], "id": str(len(saved))})
            payload = saved[-1]
        else:
            payload = list(saved)
        return SimpleNamespace(status_code=200, json=lambda: payload)

    client = drill_service.GTOWDrillClient(7, "", request)
    monkeypatch.setattr(daily, "GTOWDrillClient", lambda uid, token: client)
    db = SimpleNamespace(pool=SimpleNamespace(fetch=AsyncMock(return_value=[])), get_user_gto_token=AsyncMock(return_value="fake"))
    bot = PokerWizardBot("123:fake", object(), db)
    query = AsyncMock()
    update = SimpleNamespace(effective_user=SimpleNamespace(id=7),
                             effective_chat=SimpleNamespace(id=7), callback_query=query)
    query.data = "daily:preview"
    asyncio.run(daily.show(bot, update, None))
    assert not saved
    choices = query.edit_message_text.await_args.kwargs["reply_markup"].inline_keyboard
    for option, failures in enumerate((3, 12)):
        query.data = choices[option][0].callback_data
        asyncio.run(daily.show(bot, update, None))
        assert len(saved) == 28
        text = query.edit_message_text.await_args.args[0]
        assert f"失敗 {failures} 組" in text
        assert "Turn after X-X" in text and "private provider error" not in text
    rfi = [d["settings"] for d in saved if d["settings"]["fh_actions"] == "RFI"]
    assert {p["gmff_variant"] for p in rfi if "average_stack" not in p} == {
        "with_limps", "no_limps"}
    assert {(p["gametype"], p["average_stack"]) for p in rfi if "average_stack" in p} == {
        (game, avg) for game in ("MTTGeneral_8m", "MTTGeneral_ICM8m1000PTBUBBLE152PT")
        for avg in ("40,30", "20")}


def test_broad_cycle_keeps_separate_blinds_field_and_turn_lines():
    assert [plan.pair_for(i, []) for i in range(1, 12)] == [
        ("rfi", "ip_blinds"), ("chip_bb", "blinds_ip"), ("icm_open", "oop_field"),
        ("chip_threebet", "three_ip"), ("short_rfi", "ip_field"), ("chip_squeeze", "three_oop"),
        ("icm_bvb_preflop", "bvb"), ("bb", "turn_xx"), ("chip_open", "turn_bc"),
        ("icm_rfi", "ip_blinds"), ("threebet", "turn_xrc"),
    ]
    text, _ = daily.overview([])
    assert "12　" in text and "Day 1/12" in text


@pytest.mark.integration
def test_upgrading_active_preflop_preserves_old_and_unsynced_hands_once(postgres):
    from src.training import daily_session, daily_store, drill_service
    from src.training.daily_links import preflop_link
    from src.training.trainer_url import ALL_TRAINER_GROUPS, with_trainer_hand_groups

    old = with_trainer_hand_groups(preflop_link("rfi")[0], ALL_TRAINER_GROUPS.split(","))
    sessions = []
    class Provider:
        def attempts_by_drill(self, starts):
            return {key: drill_service._aggregate_attempt(sessions, key, start)
                    for key, start in starts.items()}

        def list_drills(self):
            return []

        def ensure_drill(self, url, *args, **kwargs):
            return SimpleNamespace(drill_id="new")

    async def exercise(conn):
        tx = conn.transaction()
        await tx.start()
        try:
            await init_schema(conn)
            await daily_store.create_day(conn, 7, 1, ["rfi", "ip_blinds"])
            await daily_store.bind_slot(conn, 7, 1, 0, "old", old, "30–100bb", "rfi")
            await daily_store.bind_slot(conn, 7, 1, 1, "flop", "url", "scope", "ip_blinds")
            sessions.append(dict(drill="old", created_at=datetime.now(timezone.utc).isoformat(),
                                 total_hands=29, gto_score_avg=1))
            client = Provider()
            days, _ = await daily_session.today(conn, 7, client)
            a, b = days[0]["slots"]
            assert (a["hands"], a["drill_id"], b["drill_id"]) == (29, "new", "flop")
            assert "30–100bb" in a["scope"]
            assert "還需 21 手" in daily.card(days)[0]
            sessions.append(dict(drill="new", created_at=datetime.now(timezone.utc).isoformat(),
                                 total_hands=10, gto_score_avg=.5))
            days, _ = await daily_session.today(conn, 7, client)
            assert days[0]["slots"][0]["hands"] == 39
            sessions[-1]["total_hands"] = 21
            for _ in range(2):
                days, _ = await daily_session.today(conn, 7, client)
                a = days[0]["slots"][0]
                assert a["hands"] == 50 and a["score"] == pytest.approx(.79)
        finally:
            await tx.rollback()
    postgres(exercise)


async def init_schema(conn):
    from pathlib import Path
    await conn.execute("CREATE TABLE users (user_id bigint PRIMARY KEY); INSERT INTO users VALUES (7)")
    for path in sorted(Path("supabase/migrations").glob("*_daily_training*.sql")):
        await conn.execute(path.read_text())


@pytest.mark.integration
@pytest.mark.parametrize("background_sync", [False, True])
def test_today_advances_once_when_finishing_yesterdays_pair(postgres, background_sync):
    from src.training import daily_session, daily_store

    class Provider:
        def attempts_by_drill(self, starts):
            return {key: SimpleNamespace(total_hands=50, gto_score=.9) for key in starts}

        def list_drills(self):
            return []

        def ensure_drill(self, url, *args, **kwargs):
            return SimpleNamespace(drill_id=url)

    async def exercise(conn):
        tx = conn.transaction()
        await tx.start()
        try:
            await init_schema(conn)
            client = Provider()
            days, _ = await daily_session.today(conn, 7, client)
            await conn.execute("UPDATE daily_training SET assigned_on = assigned_on - 1")
            if background_sync:
                await daily_session.sync(conn, 7, days[-1], client)
            days, notice = await daily_session.today(conn, 7, client)
            assert not notice
            previous, current = days
            assert previous["completed_at"]
            assert current["number"] == 2
            assert tuple(s["node"] for s in current["slots"]) == plan.pair_for(2, days)
            assert all(s["url"] and s["hands"] == 0 for s in current["slots"])
            for _ in range(2):
                days, _ = await daily_session.today(conn, 7, client)
                assert len(days) == 2 and days[-1]["completed_at"]
        finally:
            await tx.rollback()

    postgres(exercise)


def test_every_three_cycles_cover_all_stack_scenarios_without_relying_on_retests():
    spots = {"rfi", "bb", "open", "threebet", "short_rfi", "squeeze", "bvb_preflop"}
    expected = {prefix + spot for prefix in ("", "chip_", "icm_") for spot in spots}
    for first in (1, 13, 25):
        covered = set()
        for start in range(first, first + 36, 12):
            pairs = [plan.pair_for(i, []) for i in range(start, start + 11)]
            nodes = {pre for pre, _ in pairs}
            assert len(nodes) == 11
            assert {plan.preflop_parts(node)[1] for node in nodes} == spots
            assert {post for _, post in pairs} == set(plan.POSTFLOP)
            covered.update(nodes)
        assert covered == expected == set(plan.PREFLOP)


@pytest.mark.chat_contract
def test_asymmetric_retests_and_training_map_keep_same_spot_scores_separate():
    days = [day(1, ("rfi", "ip_blinds")), day(2, ("chip_rfi", "blinds_ip"), (.8, .95)),
            day(3, ("icm_rfi", "oop_field"), (.65, .8))]
    assert plan.pair_for(12, days) == ("icm_rfi", "oop_field")
    text, _ = daily.overview(days)
    assert len(text) <= 4096
    assert "ChipEV 非對稱" in text and "ICM 非對稱" in text
    assert "3/21" in text and "ChipEV 等碼" in text
    assert "50 手 · 80.0%" in text and "50 手 · 65.0%" in text
    _, rows = daily._picker("pick:2147483647:0:chip_bvb_preflop")
    callbacks = [row[0].callback_data for row in rows]
    assert all(len(c.encode()) <= 64 for c in callbacks)
    assert "daily:set:2147483647:0:chip_bvb_preflop:icm_bvb_preflop" in callbacks
