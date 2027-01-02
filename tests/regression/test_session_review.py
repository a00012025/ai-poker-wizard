"""Session review, Telegram callbacks and coaching boundaries."""
import asyncio
import logging
from unittest.mock import AsyncMock, MagicMock, Mock
from datetime import datetime, timezone
from types import SimpleNamespace
import pytest

from src.ledger import session_review as sr
from src.ledger.decision_history import _format_street_history, action_line, decision_action_context
from src.telegram_bot import live as bot_live
from tests.regression.solver_hands import hand as parsed_hand

pytestmark = pytest.mark.telegram


def _sample():
    decisions = [dict(combo=f"A{i}♠", position="BTN", depth=20, desc="vsOpen",
                      action_line="Fold→應Raise", ev_loss=1.0, exact_url=f"https://hands/{i}",
                      drill_url="https://trainer/long-link")
                 for i in range(1, 11)]
    decisions[2]["boards"] = "KsJd4c9h"  # legacy summary without street lines
    decisions[0].update(combo="Q☘️J☘️", position="HJ", depth=30.125,
                        desc="MP flat 後面對 squeeze", street_lines=["LJ Raise, HJ Call, BB Raise"],
                        action_line="Call→應Fold", ev_loss=0.76, line_frequency=0.0087,
                        rare_line=True, study_url="https://solutions/3")
    decisions[1].update(combo="T♠️9♠️", action_line="Raise→應Call", study_url="https://solutions/7",
                        street_lines=["Flop 8♥️7☘️2🔷: BB Check, Hero Bet 33%, BB Call",
                                      "Turn 5♠️: BB Check"])
    return dict(session_id=42, started_at=datetime(2026, 7, 14, 12, 14, tzinfo=timezone.utc),
                ended_at=datetime(2026, 7, 14, 15, 47, tzinfo=timezone.utc),
                n_hands=283, per100=1.9, total_bb=14.2, empty=False, n_lossy=11,
                top_spots=[dict(desc="turn OOP 面對下注", total_ev=6.1, n=3, drill_url="https://trainer"),
                           dict(desc="vsOpen", total_ev=4.4, n=2)],
                top_decisions=decisions, honesty=dict(discarded_n=6, low_conf_n=3))


def test_session_review_action_line_shows_recommended_action():
    assert action_line("C", "F") == "Call→應Fold"
    assert action_line("R2.5", "C") == "Raise→應Call"


def _point(position, code, label, street="FLOP", **size):
    action = {"position": position, "code": code, "display_name": label, **size}
    return {"real_game": {"current_street": {"type": street}},
            "real_game_action": action, "solved_game_action": action,
            "analysis_solved": {"available_actions": []}}


@pytest.mark.integration
@pytest.mark.parametrize("street,hero,boards,expected", [
    ("flop", "HJ", "Qs9s8c", "Bet 33%→應Check"),
    ("turn", "BB", "6s5d4h5h", "Raise→應Check"),
])
def test_decision_context_distinguishes_bet_from_raise(street, hero, boards, expected):
    points = [_point("BB", "X", "CHECK")]
    if street == "flop":
        points.append(_point("HJ", "R1.8", "BET", betsize_by_pot="0.333"))
        taken = points[-1]["real_game_action"]
    else:
        points.extend([_point("LP", "R1.1", "BET", betsize_by_pot="0.333"),
                       _point("BB", "C", "CALL"), _point("BB", "X", "CHECK", "TURN")])
        taken = {"position": hero, "code": "R2.5", "display_name": "RAISE"}
    points[-1]["analysis_solved"]["available_actions"] = [
        {"selected": True, "action": taken, "correctness": "WRONG_MOVE", "ev": "1"},
        {"selected": False, "action": {"position": hero, "code": "X", "display_name": "CHECK"},
         "correctness": "BEST_MOVE", "ev": "2"},
    ]
    ctx = decision_action_context(
        {"street": street, "decision_idx": 0, "hero_pos": hero, "boards": boards},
        {"game_analysis": {"game_points": points}},
    )
    assert ctx["action_line"] == expected
    if street == "flop":
        assert "Flop Q♠️9♠️8☘️: BB Check" in ctx["street_line"]
    else:
        assert ctx["street_lines"] == [
            "Flop 6♠️5🔷4♥️: Hero Check, LP Bet 33%, Hero Call",
            "Turn 5♥️: Hero 首動",
        ]


@pytest.mark.integration
def test_refresh_review_uses_each_decisions_own_depth(monkeypatch):
    """The early low-frequency branch and the worst decision can use different trees."""
    from src.training import queue_feed

    row = {"id": 1, "ref_hand_id": "h1", "hero_pos": "HJ",
           "source_hands": [{"street": "turn", "decision_idx": 0}]}
    decisions = [
        {"street": "flop", "decision_idx": 0, "solver_depth_bb": 12, "taken_freq": .03},
        {"street": "turn", "decision_idx": 0, "solver_depth_bb": 25, "ev_loss_bb": 8,
         "spot_category": "turn", "spot_leaf": "turn:SRP:BBvLP:IP:first_to_act"},
    ]
    conn = AsyncMock()
    conn.fetch.side_effect = [[dict(row, ref_hand_id="other", id=2), row],
                              [dict(d, gtow_hand_id="h1") for d in decisions]]
    monkeypatch.setattr(queue_feed, "_study_solution_link", lambda decision: {
        "url": f"{decision['worst_street']}/{decision['solver_depth_bb']}",
    })
    tally = asyncio.run(queue_feed.refresh_review_links(conn))
    assert tally == {"checked": 2, "updated": 1, "unresolved": 1}
    assert conn.fetch.await_count == 2
    assert conn.execute.await_args.args[1] == 1
    assert conn.execute.await_args.args[2:5] == ("turn/25", "flop/12", "flop")


@pytest.mark.integration
def test_session_review_study_url_binds_user_token_and_fails_closed(monkeypatch):
    from src.gtow import api as gto_api
    from src.gtow import credentials as gto_credentials

    calls = []
    monkeypatch.setattr(gto_credentials, "get_user_credentials",
                        lambda _: SimpleNamespace(access_token="access", client_id="client"))
    monkeypatch.setattr(gto_api, "set_user_token", lambda *args: calls.append(args))
    monkeypatch.setattr(gto_api, "clear_user_token", lambda: calls.append("clear"))
    link = {"url": "https://app.gtowizard.com/solutions?history_spot=3", "rare_line": True}
    monkeypatch.setattr(sr.qf, "_study_solution_link", Mock(side_effect=[link, ValueError()]))
    assert sr._decision_study_link({}, user_id=123, detail={}) == link
    assert sr._decision_study_link({}, user_id=123, detail={}) is None
    assert calls == [("access", "client", 123), "clear"] * 2


@pytest.mark.parametrize("actions, hero, expected", [
    ("UTG:F LJ:F", "CO", "Fold to Hero"),
    ("UTG:F UTG+1:F LJ:F HJ:R2 CO:C BTN:F SB:F", "BB", "HJ Raise, CO Call"),
])
def test_session_review_compacts_preflop_history(actions, hero, expected):
    history = [dict(position=p, code=c) for p, c in (a.split(":") for a in actions.split())]
    assert _format_street_history("preflop", history, hero, "") == f"翻前: {expected}"


def test_session_review_full_message():
    html = sr.render_tg(_sample())["html"]
    for fact in (
        "7/14 20:14–23:47", "283", "1.9 bb/100", "14.2 bb", "turn OOP 面對下注", "6.1 bb",
        "🔟 A10♠ BTN 有效 20bb", "1️⃣ Q☘️J☘️ HJ 有效 30bb", "MP flat 後面對 squeeze",
        "LJ Raise, HJ Call, BB Raise", "Call→應Fold", "0.76bb", "0.87%", "條件式損失",
        "KsJd4c9h", "T♠️9♠️", "Flop 8♥️7☘️2🔷: BB Check, Hero Bet 33%, BB Call",
        "Turn 5♠️: BB Check", "Raise→應Call", "limp 6 手未計", "3 個低信心未計",
    ):
        assert fact in html
    # A single session cannot establish a trend or percentile.
    for comparison in ("進步/退步", "百分位", "比上週"):
        assert comparison not in html


def test_session_buttons_keep_exact_links_and_survive_session_id_rebuild():
    sample = _sample()
    rows = sr.render_tg(sample)["buttons"]
    assert rows == sr.render_tg(dict(sample, session_id=1409))["buttons"]
    key = sr.session_callback_key(sample)
    for i, row in enumerate(rows[:2]):
        assert row[-1]["callback_data"] == f"srd2:{key}:{i}"
    for i, (row, decision) in enumerate(zip(rows[2:], sample["top_decisions"], strict=True)):
        assert [b["url"] for b in row if "url" in b] == [
            decision[k] for k in ("exact_url", "study_url") if k in decision]
        assert [b["callback_data"] for b in row if "callback_data" in b] == [
            f"src2:{key}:{i}", f"srv2:{key}:{i}"]
    for row in rows:
        for button in row:
            assert len(button.get("callback_data", "").encode()) <= 64
            assert "全部" not in button["text"] and "略過" not in button["text"]


@pytest.fixture
def bot():
    from src.telegram_bot.bot import PokerWizardBot

    bot = object.__new__(PokerWizardBot)
    bot.admin_chat_id = 556028753
    bot.log = logging.getLogger(__name__)
    bot.db = SimpleNamespace(pool=AsyncMock())
    bot._user_label = lambda _: "owner"
    return bot


@pytest.fixture
def session_chat(bot):
    update = SimpleNamespace(effective_user=SimpleNamespace(id=bot.admin_chat_id),
                             effective_chat=SimpleNamespace(id=99),
                             message=SimpleNamespace(text="/sessions", reply_text=AsyncMock()))
    return update, SimpleNamespace(bot=AsyncMock())


@pytest.mark.chat_contract
@pytest.mark.integration
def test_online_session_coach_uses_shared_coach(bot):

    hand = {"hero_position": "CO", "hero_hand": "AsKs", "effective_bb": 30,
            "players_at_table": 8, "preflop_actions": "F-F-R2", "streets": []}
    context = {"text": "solver facts", "hand": hand}
    manager = SimpleNamespace(
        analyze_parsed_hand=AsyncMock(return_value=context),
        coach_parsed_hand=AsyncMock(return_value="教練文字"),
    )
    bot.session_manager = manager
    result = asyncio.run(bot_live._analyze_stored_hand(bot,
        10, 20, "online-hand-1", hand, None, "refresh", source="online"))
    manager.analyze_parsed_hand.assert_awaited_once_with(10, hand, user_id=20, refresh_token="refresh")
    coach = manager.coach_parsed_hand.await_args
    assert coach.args == (10, context)
    assert "Hero CO A♠️K♠️" in coach.kwargs["hand_description"]
    assert "online-hand-1" in coach.kwargs["user_text"]
    assert "教練文字" in result


@pytest.mark.integration
def test_online_session_coach_acks_before_db_lookup_and_survives_expired_ack(monkeypatch, bot, session_chat):
    from src.telegram_bot.markup import BadRequest

    class StopAfterRebuild(Exception):
        pass

    session = _sample()
    stable_key = sr.session_callback_key(session)
    answer = AsyncMock(side_effect=BadRequest(
        "Query is too old and response timeout expired or query id is invalid"))

    async def fake_resolve(_conn, key):
        answer.assert_awaited_once()
        assert key == stable_key
        return session

    fake_compute = AsyncMock(side_effect=StopAfterRebuild)
    update, context = session_chat
    update.callback_query = SimpleNamespace(data=f"src2:{stable_key}:0", answer=answer)
    monkeypatch.setattr(sr, "resolve_session_key", fake_resolve)
    monkeypatch.setattr(sr, "compute", fake_compute)
    with pytest.raises(StopAfterRebuild):
        asyncio.run(bot.handle_live_button(update, context))
    fake_compute.assert_awaited_once_with(bot.db.pool, session, user_id=bot.admin_chat_id)


@pytest.mark.integration
def test_online_session_callback_resolves_stable_key_and_resends_fresh_summary(monkeypatch, bot, session_chat):
    data = _sample()
    session = dict(id=42, started_at=data["started_at"], ended_at=data["ended_at"],
                   duration_min=213, tournaments=["t1", "t2"], max_concurrent_tables=2, hands_count=283)
    pool = bot.db.pool
    update, context = session_chat
    key = sr.session_callback_key(session)
    update.callback_query = SimpleNamespace(data=f"ors:{key}", answer=AsyncMock())
    pool.fetchrow.return_value = session
    compute = AsyncMock(return_value=_sample())
    monkeypatch.setattr(sr, "compute", compute)
    asyncio.run(bot.handle_live_button(update, context))
    assert pool.fetchrow.await_args.args[1:] == (int(session["started_at"].timestamp()), int(session["ended_at"].timestamp()))
    compute.assert_awaited_once_with(pool, session, user_id=bot.admin_chat_id)
    update.callback_query.answer.assert_awaited_once()
    chat_id, summary = context.bot.send_message.await_args.args
    assert chat_id == 99 and "這場復盤" in summary
    buttons = context.bot.send_message.await_args.kwargs["reply_markup"]["inline_keyboard"]
    assert buttons[0][-1]["callback_data"] == f"srd2:{key}:0"


@pytest.mark.integration
def test_session_review_top_decisions_use_one_joined_query_without_dead_drill_work(monkeypatch):
    from src.gtow import review_link

    row = {
        "ref_hand_id": "hand-1", "street": "preflop", "decision_idx": 0,
        "hero_pos": "BB", "ev_loss_bb": 0.419, "taken_code": "AI", "best_code": "C",
        "played_depth_bb": 50.832, "solver_depth_bb": 12.0, "preflop_depth_bb": 50.832,
        "hero_hand": "7d7c", "raw_path": "detail.json.gz", "source_hands": [],
    }
    conn = AsyncMock()
    conn.fetch.return_value = [
        row, dict(row, decision_idx=1), dict(row, ref_hand_id="hand-2", raw_path="missing"),
    ]
    drill = AsyncMock()
    monkeypatch.setattr(sr.qf, "queue_drill_url_from_sources", drill)
    monkeypatch.setattr(sr.qf, "review_label", lambda _: "review")
    archive = Mock(side_effect=[{"game_analysis": {"game_points": []}}, FileNotFoundError()])
    monkeypatch.setattr(sr.qf, "load_archived_detail", archive)
    monkeypatch.setattr(review_link, "build_hand_solution_link",
                        lambda _, pos, street, idx, **kw: {"url": f"{street}/{idx}"})
    out = asyncio.run(sr._decision_items(conn, 42))
    assert [d["study_url"] for d in out] == ["preflop/0", "preflop/1", None]
    assert out[2]["action_line"] == "All-in→應Call"
    assert [c.args[0] for c in archive.call_args_list] == ["detail.json.gz", "missing"]
    drill.assert_not_called()
    conn.fetch.assert_awaited_once_with(sr._TOP_DECISIONS_SQL, 42)
    conn.fetchrow.assert_not_called()
    assert out[0]["depth"] == 12.0
    assert out[0]["combo"] == "7🔷7☘️"
    assert out[0]["drill_url"] is None
    from urllib.parse import urlparse, parse_qs
    import json
    query = urlparse(out[0]["enqueue_item"]["drill_url"]).query
    assert json.loads(parse_qs(query)["filters"][0]) == {"hand_id__in": ["hand-1"]}


@pytest.mark.integration
def test_session_review_parallelizes_independent_reads_for_runtime_pool(monkeypatch):
    """The Telegram path passes a pool, so independent summary branches overlap."""
    barrier = asyncio.Barrier(3)

    async def overview(*args):
        await barrier.wait()
        return dict(n=1, per100=0, total_bb=0, n_lossy=0, discarded_n=2, low_conf_n=3)

    async def items(_conn, _sid, user_id=None):
        assert user_id == 7
        await barrier.wait()
        return []

    monkeypatch.setattr(sr, "_spot_items", items)
    monkeypatch.setattr(sr, "_decision_items", items)
    pool = SimpleNamespace(acquire=object(), fetchrow=overview)
    session = dict(_sample(), id=42, hands_count=1)
    data = asyncio.run(asyncio.wait_for(sr.compute(pool, session, user_id=7), timeout=5))
    assert data["honesty"] == {"discarded_n": 2, "low_conf_n": 3}
    assert data["n_decisions"] == 1
    assert not sr.should_auto_send(data) and sr.should_auto_send(_sample())
    out = sr.render_tg(data)
    assert not out["buttons"] and "沒有值得復盤的漏損" in out["html"]


@pytest.mark.integration
@pytest.mark.parametrize("positions,expected_hu", [
    (("SB", "BB"), True),
    (("CO", "SB"), False),
    (("BTN", "BB"), False),
    (("CO", "BTN", "SB"), False),
    ((), False),
])
def test_spots_require_all_hands_to_be_sb_bb(monkeypatch, positions, expected_hu):
    def detail(active):
        if not active:
            return None
        point = _point(active[0], "C", "CALL")
        point["real_game"]["players"] = [
            {"position": pos, "is_folded": pos not in active} for pos in ("CO", "BTN", "SB", "BB")
        ]
        point["analysis_solved"]["available_actions"] = [{"selected": True}]
        return {"game_analysis": {"game_points": [point]}}

    archives = {"a": detail(("SB", "BB")), "b": detail(positions)}
    monkeypatch.setattr(sr.qf, "load_archived_detail", archives.get)
    monkeypatch.setattr(sr.qf, "queue_drill_url_from_sources", AsyncMock(return_value=None))
    entries = [{"hand_id": h, "street": "flop", "decision_idx": 0} for h in ("a", "b")]
    conn = AsyncMock()
    conn.fetch.return_value = [{
        "spot_category": "flop", "spot_leaf": "flop:SRP:SBvBB:IP:vs_raise",
        "hero_cat": "SB", "villain_cat": "BB", "ip_oop": "IP", "hero_pos": "SB",
        "prescription_scope": "all", "n": 2, "total_ev": 4,
        "source_hands": [dict(entries[0], raw_path="a", hand_position="SB"),
                         dict(entries[1], raw_path="b", hand_position=positions[0] if positions else "")],
    }]
    spot, = asyncio.run(sr._spot_items(conn, 42))
    conn.fetchrow.assert_not_called()
    assert ("（HU）" in spot["desc"]) is expected_hu
    assert spot["enqueue_item"]["source_hands"] == entries


@pytest.mark.parametrize("query,key", [
    ("看h4062的策略", "H4062"), ("H4062", "H4062"), ("H4062翻前呢", "H4062"),
    ("4062", "4062"), ("1000人", None),
])
def test_history_id_next_to_chinese_keeps_prefix_and_chat_scope(bot, query, key):
    find_hand = bot.db.find_hand = AsyncMock(return_value={"hand_id": "TM14062" if key == "4062" else key})
    result = asyncio.run(bot._find_hh_hand(10, query))
    if key is None:
        find_hand.assert_not_awaited()
        assert result is None
    else:
        find_hand.assert_awaited_once_with(10, key)
        assert result == find_hand.return_value


@pytest.mark.parametrize("range_only", [False, True])
@pytest.mark.chat_contract
@pytest.mark.integration
def test_hh_hand_analysis_uses_public_parsed_hand_boundaries(monkeypatch, range_only, bot, offline_session):
    import src.telegram_bot.bot as botmod

    monkeypatch.setattr(botmod, "_TypingLoop", MagicMock())
    update = SimpleNamespace(
        effective_chat=SimpleNamespace(id=10), effective_user=SimpleNamespace(id=20),
        message=SimpleNamespace(chat=object(), reply_text=AsyncMock()),
    )
    hand = {
        "hand_id": "HH1", "gametype": "MTTGeneral", "effective_bb": 25,
        "hero_position": "CO", "hero_hand": "AsKs", "num_players": 8,
        "preflop_actions": "F-F-R2", "streets": [],
        "tournament_type": "icm", "players_at_table": 6, "no_hero_hand": range_only,
    }
    manager = bot.session_manager = offline_session
    manager.last_hand_ids[10] = "H4060"
    manager.analyze_parsed_hand = AsyncMock(return_value={"text": "solver facts", "validation": {}})
    manager.coach_parsed_hand = AsyncMock(return_value="coach reply")
    bot._get_user_refresh_token = AsyncMock(return_value="refresh")
    bot._build_followup_markup = Mock(return_value=None)
    bot._send_pending_range_images = AsyncMock()
    asyncio.run(bot._analyze_hh_hand(update, hand, "user asks"))

    manager.analyze_parsed_hand.assert_awaited_once_with(10, hand, user_id=20, refresh_token="refresh")
    coach = manager.coach_parsed_hand.await_args
    assert coach.args[0] == 10 and coach.args[1]["text"] == "solver facts"
    assert manager.last_hand_ids[10] == "HH1"
    description = coach.kwargs["hand_description"]
    assert "6人" in description
    assert ("A♠️K♠️" not in description) if range_only else ("Hero CO A♠️K♠️" in description)
    assert coach.kwargs["user_id"] == 20 and "refresh_token" not in coach.kwargs
    assert bot._build_followup_markup.call_args.kwargs == {"include_drill": True}
    assert any("coach reply" in call.args[0] for call in update.message.reply_text.await_args_list)
    bot._send_pending_range_images.assert_awaited_once()


@pytest.mark.chat_contract
@pytest.mark.integration
def test_image_message_uses_public_parsed_hand_boundaries(offline_session):
    manager = offline_session
    hand = dict(parsed_hand("BTN", 30, "F-F-R2"), hero_hand="AhKh")
    manager._parse_hand_from_image = AsyncMock(return_value=dict(hand))
    manager.analyze_parsed_hand = AsyncMock(return_value={
        "text": "solver facts", "text_compact": "compact facts", "validation": {},
    })
    manager.coach_parsed_hand = AsyncMock(return_value="coach text")
    manager.extract_deviations = AsyncMock()
    send_gto, status = AsyncMock(), AsyncMock()

    result = asyncio.run(manager.send_image_message(
        10, b"image", user_text="caption", status_callback=status,
        send_gto_callback=send_gto, user_id=20, refresh_token="refresh"))

    assert "coach text" in result
    manager._parse_hand_from_image.assert_awaited_once()
    send_gto.assert_awaited_once_with("compact facts")
    status.assert_awaited()
    manager.analyze_parsed_hand.assert_awaited_once_with(10, hand, user_id=20, refresh_token="refresh")
    coach = manager.coach_parsed_hand.await_args
    assert coach.args[0] == 10 and coach.args[1]["text"] == "solver facts"
    assert "Hero BTN A♥️K♥️" in coach.kwargs["hand_description"]
    assert coach.kwargs["user_id"] == 20 and "refresh_token" not in coach.kwargs


@pytest.mark.chat_contract
@pytest.mark.integration
def test_image_token_expiry_after_summary_still_reaches_user(monkeypatch, bot, offline_session):
    import src.telegram_bot.bot as adapter
    from src.gtow.token import TokenExpiredError

    async def expired(**kwargs):
        await kwargs["send_gto_callback"]("solver summary")
        raise TokenExpiredError()

    bot.session_manager = offline_session
    offline_session.send_image_message = expired
    bot._build_gto_link_markup = Mock(return_value=None)
    monkeypatch.setattr(adapter, "_TypingLoop", MagicMock())
    update = SimpleNamespace(effective_chat=SimpleNamespace(id=7), message=AsyncMock())
    status = AsyncMock()
    asyncio.run(bot._run_analysis_reply(
        update, label="test", user_id=7, user_text="", image_bytes=b"img",
        mime_type="image/jpeg", status_msg=status, refresh_token="r", t0=0,
    ))
    status.delete.assert_awaited_once()
    assert "/pair" in update.message.reply_text.await_args.args[0]


@pytest.mark.parametrize("source,hero,line,expected", [
    ("text", "SB", "F-F-F-F-F-F-F-F", "MTTGeneral"),
    ("image", "BB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
])
@pytest.mark.integration
def test_text_and_image_pass_selected_solver_tree_to_coach(
    monkeypatch, source, hero, line, expected, offline_session,
):
    from src.solver import analyze_hand
    from src.gtow import api as gto_api

    manager = offline_session
    manager.extract_deviations = AsyncMock()
    manager.coach_parsed_hand = AsyncMock(return_value="coach")
    is_range = source == "text"
    hand = dict(parsed_hand(hero, 14, line), hero_hand="AA" if is_range else "AsKh",
                no_hero_hand=is_range)
    manager._parse_hand = manager._parse_hand_from_image = AsyncMock(return_value=hand)
    manager._reparse_if_rules_invalid = AsyncMock(return_value=hand)
    queries = []
    for adapter in (analyze_hand, gto_api):
        monkeypatch.setattr(adapter, "get_spot_solution", lambda **p: queries.append(p))
        monkeypatch.setattr(adapter, "get_next_actions", lambda **_: {
            "next_actions": {"available_actions": []},
        })

    if source == "image":
        asyncio.run(manager.send_image_message(10, b"image", refresh_token="test"))
    else:
        asyncio.run(manager.send_message(10, "有效14bb sb 入池範圍策略", refresh_token="test"))

    manager.coach_parsed_hand.assert_awaited_once()
    context = manager.coach_parsed_hand.await_args.args[1]
    assert queries[0]["gametype"] == expected
    assert context["gametype"] == expected
    assert context["hero_spots"][0]["params"]["gametype"] == expected


@pytest.mark.parametrize("range_only, expected", [(True, ""), (False, "AA")])
def test_history_distinguishes_legacy_range_from_real_aces(range_only, expected):
    from src.database import Database

    raw = {"hero_hand": "AA", "no_hero_hand": range_only}
    snapshot = {"hand_id": "H4062", "expected_json": None, "parsed_json": raw}
    db = Database(MagicMock())
    conn = db.pool.acquire.return_value.__aenter__.return_value
    conn.fetchrow = AsyncMock(side_effect=[None, snapshot])
    db.pool.fetchrow = AsyncMock(return_value=snapshot)
    assert asyncio.run(db.find_hand(10, "H4062"))["hero_hand"] == expected
    assert asyncio.run(db.get_last_hand(10))["hand"]["hero_hand"] == expected
    assert raw["hero_hand"] == "AA"



@pytest.mark.chat_contract
def test_ft_switch_without_a_token_keeps_the_played_hand():
    from src.poker_session import PokerSession

    session = object.__new__(PokerSession)
    session.db = None
    session._logger = logging.getLogger(__name__)
    hand = {"hero_hand": "AhKh", "hero_position": "BTN", "tournament_type": "chip_ev"}
    session.hand_contexts = {10: {"hand": hand.copy()}}
    assert "/settoken" in asyncio.run(session.send_message(10, "決賽桌分析"))
    assert session.hand_contexts[10]["hand"] == hand


@pytest.mark.chat_contract
@pytest.mark.integration
def test_unreadable_replay_caption_never_coaches_previous_hand(offline_session):
    manager = offline_session
    manager.client.generate_image = AsyncMock(return_value=SimpleNamespace(output_text='{"hand":null}'))
    manager._chat = AsyncMock(return_value="stale advice")
    result = asyncio.run(manager.send_image_message(10, b"image", user_text="這裡可以全下嗎？"))
    manager._chat.assert_not_awaited()
    assert "重傳" in result


@pytest.mark.integration
def test_review_button_rebuilds_after_session_id_changes(monkeypatch, bot, session_chat):
    from src.training import queue_feed

    update, context = session_chat
    update.message.text = "/review 42"
    report = _sample()
    session = dict(id=42, started_at=report["started_at"], ended_at=report["ended_at"])
    pool = bot.db.pool
    pool.fetchrow.side_effect = [session, dict(session, id=84)]

    async def compute(conn, resolved, *, user_id):
        assert user_id == update.effective_user.id
        data = _sample()
        data["top_spots"][0]["enqueue_item"] = {"label": f"spot-{resolved['id']}"}
        return data

    monkeypatch.setattr(sr, "compute", compute)
    enqueue = AsyncMock(return_value="inserted")
    monkeypatch.setattr(queue_feed, "enqueue_one", enqueue)
    asyncio.run(bot_live.review_command(bot, update, context))
    markup = update.message.reply_text.await_args.kwargs["reply_markup"]
    button = markup["inline_keyboard"][0][-1]
    update.callback_query = SimpleNamespace(
        message=SimpleNamespace(reply_markup=markup), data=button["callback_data"],
        answer=AsyncMock(), edit_message_reply_markup=AsyncMock(),
    )
    asyncio.run(bot.handle_live_button(update, SimpleNamespace(bot=AsyncMock())))
    enqueue.assert_awaited_once_with(pool, {"label": "spot-84"})
    updated = update.callback_query.edit_message_reply_markup.await_args.kwargs["reply_markup"]
    assert updated["inline_keyboard"][0][-1]["text"].startswith("✅")
