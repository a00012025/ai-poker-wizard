"""Regression tests extracted from the legacy monolithic suite."""

import json
import logging
import os
import sys
import copy
from pathlib import Path

from regression_tests.harness import (
    REPO_ROOT,
    SCRIPTS_DIR,
    assert_eq,
    assert_in,
    assert_not_in,
    assert_true,
)

import pytest

pytestmark = pytest.mark.telegram


@pytest.mark.parametrize('raw,position,hero_stack,seat_stacks', [
    ('Icm 9% avg 29bb hero has 37bb, sb has 60bb, +1 has 20bb, +1 r2 hero lj r5 AQo sb r11 +1 fold hero fold', 'LJ', 37, {'LJ': 37, 'SB': 60, 'UTG+1': 20}),
    ('Icm 8% avg 30bb hero has 30bb, lj has 50bb, utg has 28bb, Utg r2 lj call hero sb call 66', 'SB', 30, {'SB': 30, 'LJ': 50, 'UTG': 28}),
    ('Icm 7% avg 32bb hero has 26bb hj has 37bb, hj r2 hero bb call Q6o', 'BB', 26, {'BB': 26, 'HJ': 37}),
    ('Icm 6% avg 27bb hj has 20bb hero has 21bb, hj r2 hero btn call AdTh', 'BTN', 21, {'BTN': 21, 'HJ': 20}),
    ('Icm 5% avg 27bb hero has 19bb sb has 40bb, hero hj r2 Ad6d sb call', 'HJ', 19, {'HJ': 19, 'SB': 40}),
    ('Icm 5% avg 27bb, Hero has 16bb, lj has 30bb, hero utg r2 99 lj r6 hero fold', 'UTG', 16, {'UTG': 16, 'LJ': 30}),
])
def test_reported_icm_seat_stacks(raw, position, hero_stack, seat_stacks):
    from live_flow import parse_simple_preflop_block
    from hh_parser import POSITION_ORDERS
    hand = parse_simple_preflop_block(raw)
    assert hand is not None
    assert hand['hero_position'] == position
    assert hand['effective_bb'] == hero_stack
    expected = [None] * 8
    for seat, stack in seat_stacks.items():
        expected[POSITION_ORDERS[8].index(seat)] = stack
    assert hand['player_stacks'] == expected


@pytest.mark.parametrize('raw,position,hero_stack,opponent,opponent_stack', [
    ('Icm 6% avg 27bb hj has 20bb hero has 21bb, hj r2 hero btn call AdTh\nQd7h4s b2 fold', 'BTN', 21, 'HJ', 20),
    ('Icm 5% avg 27bb hero has 19bb sb has 40bb, hero hj r2 Ad6d sb call\n9h7h4s x x\n7d x x\nJd x x', 'HJ', 19, 'SB', 40),
])
def test_reported_icm_multistreet_stacks(raw, position, hero_stack,
                                         opponent, opponent_stack, monkeypatch):
    from live_flow import parse_block
    from hh_parser import POSITION_ORDERS
    monkeypatch.setenv('GEMINI_API_KEY', 'offline-test')
    hand = parse_block(raw)
    assert hand['hero_position'] == position
    assert hand['effective_bb'] == hero_stack
    order = POSITION_ORDERS[8]
    assert hand['player_stacks'][order.index(position)] == hero_stack
    assert hand['player_stacks'][order.index(opponent)] == opponent_stack


def test_icm_raw_seat_stacks_override_llm_seat_guess():
    from live_flow import _extract_live_icm_metadata
    from hh_parser import POSITION_ORDERS
    order = POSITION_ORDERS[8]
    guessed = [None] * 8
    guessed[order.index('SB')] = 37
    guessed[order.index('HJ')] = 60
    result = _extract_live_icm_metadata(
        'Icm 9% avg 29bb hero has 37bb, sb has 60bb, +1 has 20bb, +1 r2 hero lj r5 AQo',
        {'hero_position': 'LJ', 'effective_bb': 37, 'player_stacks': guessed})
    expected = [None] * 8
    for seat, stack in {'LJ': 37, 'SB': 60, 'UTG+1': 20}.items():
        expected[order.index(seat)] = stack
    assert result['player_stacks'] == expected

from urllib.parse import parse_qs, urlparse

from live_flow import _next_depth_up


def test_next_depth_up_15():
    """next depth bracket up: 15bb -> 17"""
    assert_eq(_next_depth_up(15.0), 17.0)


def test_next_depth_up_top():
    """next depth bracket up: at top returns None"""
    assert_true(_next_depth_up(100.0) is None, "no bracket above 100")


# ── 線下流 (live flow) ──

_LIVE_HAND1 = {   # Qd7d BB defends vs UTG+1 open 50bb; flop x-x; turn b3 c; river x b7 f
    "players_at_table": 8, "effective_bb": 50,
    "hero_position": "BB", "hero_hand": "Qd7d",
    "preflop_actions": "F-R2-F-F-F-F-F-C",
    "streets": [
        {"board": "Jd5d5h", "actions": [
            {"position": "BB", "action": "X"}, {"position": "UTG+1", "action": "X"}]},
        {"card": "2s", "actions": [
            {"position": "BB", "action": "R3", "size": 3}, {"position": "UTG+1", "action": "C"}]},
        {"card": "9h", "actions": [
            {"position": "BB", "action": "X"}, {"position": "UTG+1", "action": "R7", "size": 7},
            {"position": "BB", "action": "F"}]},
    ],
}


def test_live_batch_subprocess_receives_owner_db_token():
    """The owner-only /live subprocess must not rely on global file auth."""
    import asyncio
    import logging
    import types
    from src.telegram_bot.bot import PokerWizardBot

    captured = {
        "save_session": False,
        "set_session_message": False,
        "reply_texts": [],
        "failure_edits": [],
    }

    class _SentMessage:
        def __init__(self, message_id):
            self.message_id = message_id

        async def edit_text(self, *args, **kwargs):
            captured["failure_edits"].append((args, kwargs))

        async def delete(self):
            captured["status_deleted"] = True

    class _Message:
        text = "/live Eff 20bb hero btn open AsKd"
        _next_message_id = 100

        async def reply_text(self, *args, **kwargs):
            captured["reply_texts"].append((args, kwargs))
            self._next_message_id += 1
            return _SentMessage(self._next_message_id)

    class _Proc:
        returncode = 0

        class _Stdout:
            def __init__(self):
                self.lines = [b"[1/1] completed\n", b""]

            async def readline(self):
                return self.lines.pop(0)

        stdout = _Stdout()

        async def communicate(self):
            return b"ok", b""

        async def wait(self):
            return 0

    async def fake_subprocess(*args, **kwargs):
        captured["env"] = kwargs.get("env")
        out_path = Path(args[args.index("--json-out") + 1])
        out_path.write_text(json.dumps({
            "date": "2026-07-24",
            "hands": [],
            "queue": [],
            "totals": {"hands": 0, "decisions": 0, "mistakes": 0},
        }))
        return _Proc()

    class _Acquire:
        async def __aenter__(self):
            return types.SimpleNamespace(name="fake-conn")

        async def __aexit__(self, exc_type, exc, tb):
            return False

    class _Pool:
        def acquire(self):
            return _Acquire()

    def fake_session_page_buttons(result, session_id, page):
        assert_eq(session_id, 77)
        assert_eq(page, 0)
        return [[{"text": "next", "callback_data": "lvpg:77:1"}]]

    async def fake_save_session(conn, session_key, chat_id, result):
        captured["save_session"] = True
        captured["session_key"] = session_key
        captured["chat_id"] = chat_id
        captured["saved_result"] = result
        return 77

    async def fake_set_session_message(conn, session_id, message_id):
        captured["set_session_message"] = True
        captured["set_session_args"] = (session_id, message_id)

    fake_live = types.SimpleNamespace(
        split_batch=lambda text: [text],
        hand_id_for=lambda text, date_str: f"live:{date_str}:fakehash",
        render_session_page=lambda result, page: ("ok page 0", False, False),
        session_page_buttons=fake_session_page_buttons,
        save_session=fake_save_session,
        set_session_message=fake_set_session_message,
    )

    async def run_case():
        bot = PokerWizardBot.__new__(PokerWizardBot)
        bot.log = logging.getLogger("regression-live-token")
        bot.db = types.SimpleNamespace(pool=_Pool())

        async def get_token(user_id):
            return "owner-db-refresh"

        bot._get_user_refresh_token = get_token
        bot._user_label = lambda update: "owner"
        update = types.SimpleNamespace(
            effective_user=types.SimpleNamespace(id=556028753),
            effective_chat=types.SimpleNamespace(id=556028753),
            message=_Message(),
        )
        await bot._process_live_batch(update, "Eff 20bb hero btn open AsKd")

    orig_subprocess = asyncio.create_subprocess_exec
    orig_live = sys.modules.get("live_flow")
    orig_bot_flag = os.environ.get("POKER_BOT_PROCESS")
    asyncio.create_subprocess_exec = fake_subprocess
    sys.modules["live_flow"] = fake_live
    os.environ["POKER_BOT_PROCESS"] = "1"
    try:
        asyncio.run(run_case())
    finally:
        asyncio.create_subprocess_exec = orig_subprocess
        if orig_bot_flag is None:
            os.environ.pop("POKER_BOT_PROCESS", None)
        else:
            os.environ["POKER_BOT_PROCESS"] = orig_bot_flag
        if orig_live is None:
            sys.modules.pop("live_flow", None)
        else:
            sys.modules["live_flow"] = orig_live

    assert_eq(captured["env"]["GTOW_USER_ID"], "556028753")
    assert_true("GTOW_REFRESH_TOKEN" not in captured["env"],
                "child CLI must resolve the synchronized session by user id")
    assert_true("POKER_BOT_PROCESS" not in captured["env"],
                "child CLI must use its explicit user session")
    assert_true(captured["save_session"], "session persisted on success")
    assert_eq(captured["session_key"], "live:2026-07-24:fakehash")
    assert_eq(captured["chat_id"], 556028753)
    assert_true(captured["reply_texts"], "success page sent")
    assert_eq(captured["reply_texts"][-1][0][0], "ok page 0")
    assert_true(captured["set_session_message"], "session message id stored")
    assert_eq(captured["set_session_args"], (77, 102))
    assert_true(any("第 1/1 手" in edit[0][0]
                    for edit in captured["failure_edits"]),
                "live batch must stream per-hand progress to Telegram")


def test_live_batch_llm_api_failure_is_user_facing_and_not_persisted():
    import asyncio
    import logging
    import sys
    import types
    from src.telegram_bot.bot import PokerWizardBot

    captured = {"saved": False, "edits": []}

    class Message:
        async def reply_text(self, *_args, **_kwargs):
            return types.SimpleNamespace(
                edit_text=lambda text: asyncio.sleep(0, result=captured["edits"].append(text)))

    class Proc:
        returncode = 1

        async def communicate(self):
            return b"provider_errors.LLMAPIUnavailableError: quota exceeded", b""

    async def fake_subprocess(*_args, **_kwargs):
        return Proc()

    bot = PokerWizardBot.__new__(PokerWizardBot)
    bot.log = logging.getLogger("regression-live-llm-api")
    bot.db = types.SimpleNamespace(pool=None)
    bot._get_user_refresh_token = lambda _uid: asyncio.sleep(0, result="token")
    bot._user_label = lambda _update: "owner"
    update = types.SimpleNamespace(
        effective_user=types.SimpleNamespace(id=556028753),
        effective_chat=types.SimpleNamespace(id=556028753),
        message=Message(),
    )
    fake_live = types.SimpleNamespace(split_batch=lambda _text: ["hand"])
    original_subprocess = asyncio.create_subprocess_exec
    original_live = sys.modules.get("live_flow")
    asyncio.create_subprocess_exec = fake_subprocess
    sys.modules["live_flow"] = fake_live
    try:
        asyncio.run(bot._process_live_batch(update, "non-standard hand"))
    finally:
        asyncio.create_subprocess_exec = original_subprocess
        if original_live is None:
            sys.modules.pop("live_flow", None)
        else:
            sys.modules["live_flow"] = original_live

    assert_eq(captured["edits"], ["❌ LLM API 暫時無法使用，請稍後再試。"])
    assert_true(not captured["saved"])


def test_live_split_batch():
    """Shorthand batches split on lines starting with 'Eff' — including the
    no-space form 'Eff17' (no word boundary between f and 1)."""
    from live_flow import split_batch
    text = ("Eff 50bb u+1 open hero bb Qd7d call\nJd5d5h x x\n2s b3 c\n\n"
            "Eff17 Hero co raise QhQd bb call\nAh9h5d x b1.5 c\n\n"
            "eff 20bb Hero +1 open AcQh bb call\nAd7dKs x b1.5 call")
    blocks = split_batch(text)
    assert_eq(len(blocks), 3)
    assert_true(blocks[0].startswith("Eff 50bb") and blocks[0].endswith("2s b3 c"))
    assert_true(blocks[1].startswith("Eff17"))
    assert_true(blocks[2].startswith("eff 20bb"))


def test_live_split_batch_header_variants():
    """A new hand also starts on 'Hero …' / a seat ('UTG …', '+1 …'), not just
    'Eff' — and result/annotation lines ('Hero wins', 'lose to TT', '7/3') are
    dropped, never swallowed as a fake street. Streets always lead with a board
    card so they stay attached."""
    from live_flow import split_batch, _is_noise, _is_header
    text = (
        "Eff 15bb utg raise hero btn call ajo\n"      # hand: Eff header
        "Hero co all in aqo 16bb\n"                    # hand: Hero header (was a fake street)
        "UTG 10bb fold K9s\n"                          # hand: seat header
        "Utg8 10bb hero all in a3s\n"                  # hand: live note UTG+N shorthand
        "16bb u8 fold qjo\n"                           # hand: stack-first shorthand
        "+1 open hero co has 10bb fold A6s\n"          # hand: +1 header
        "7/3\n"                                         # noise: no letters
        "Hero lj all in A6o 10bb\n"                    # hand
        "Eff 30bb Lj raise hj call hero bb call 6s5d\n"  # hand w/ streets
        "6c4c3 x lj bet 4bb hero raise 9bb lj call\n"  # street (board-led)
        "Ad pot 25bb, x lj bet 10bb hero call\n"       # street (board-led, has 'bb')
        "Jh x x\n"
        "Hero wins\n"                                   # result: dropped
        "Wins Q2\n"                                      # result: dropped even with shown hand
        "Icm 25% lj 22bb fold k4s\n"                    # hand: ICM header
        "Hero 50bb Lj open 44 bb call\n"               # NEXT hand (Hero header)
        "4hQh2 bet 2.5 bb raise 8bb hero call")        # street
    blocks = split_batch(text)
    firsts = [b.splitlines()[0] for b in blocks]
    assert_eq(len(blocks), 10)
    assert_true(firsts[1].startswith("Hero co all in"))
    assert_true(firsts[2].startswith("UTG 10bb"))
    assert_true(firsts[3].startswith("Utg8 10bb"))
    assert_true(firsts[4].startswith("16bb u8"))
    assert_true(firsts[5].startswith("+1 open"))
    assert_true(firsts[6].startswith("Hero lj all in"))
    # the multi-street hand keeps its 4 board-led streets, drops the result line
    multi = blocks[7]
    assert_eq(len(multi.splitlines()), 4)
    assert_true("Hero wins" not in multi and "7/3" not in multi)
    assert_true(blocks[8].startswith("Icm 25%"))
    assert_true(blocks[9].startswith("Hero 50bb"))
    # predicate units
    assert_true(_is_noise("7/3") and _is_noise("Hero wins") and _is_noise("Wins Q2") and _is_noise("lose to TT"))
    assert_true(_is_noise("> Should double barrel small") and _is_noise("### TMT 前哨 Day 2"))
    assert_true(not _is_noise("Hero lj all in A6o 10bb"))
    assert_true(_is_header("Hero co all in aqo 16bb") and _is_header("+1 open ..."))
    assert_true(_is_header("Icm 25% lj 22bb fold k4s"))
    assert_true(_is_header("Utg8 10bb hero all in a3s") and _is_header("16bb u8 fold qjo"))
    assert_true(not _is_header("Ad pot 25bb, x lj bet 10bb hero call"))  # board-led street
    # Chinese "有效" effective-stack header, spaced and glued
    assert_true(_is_header("有效 40bb hero co open KK") and _is_header("有效40bb hero co open KK"))
    zh = split_batch("有效 40bb hero co open KK bb call\nKc2c6h x x\n有效25bb hero sb 3b AA")
    assert_eq(len(zh), 2)
    assert_true(zh[1].startswith("有效25bb"))


def test_live_split_batch_bare_eff_header_continues_to_seat_line():
    """Regression for live batch: a stack-only line (``Eff 21bb``) is not a
    complete hand.  The following seat-led preflop line belongs to it, even
    though seat-led lines normally start new hands."""
    from live_flow import split_batch
    text = ("Eff 21bb\n"
            "UTG call sb call hero bb raise AsJh to 3bb utg call sb fold\n"
            "5c9cTs b2 call\n"
            "9d x b4 fold\n"
            "Eff 11bb btn open hero bb call T9o\n"
            "TT8 rainbow x x")
    blocks = split_batch(text)
    assert_eq(len(blocks), 2)
    assert_true(blocks[0].startswith("Eff 21bb\nUTG call"))
    assert_in("5c9cTs", blocks[0])
    assert_true(blocks[1].startswith("Eff 11bb"))
    # But a real stack-led next hand after a bare/incomplete header still
    # starts a new hand; only seat/hero-led continuations are merged.
    blocks2 = split_batch("Eff 21bb\nEff 11bb btn open hero bb call T9o")
    assert_eq(len(blocks2), 2)
    assert_eq(blocks2[0], "Eff 21bb")
    assert_true(blocks2[1].startswith("Eff 11bb"))


def test_live_split_batch_keeps_each_explicit_icm_hand_separate():
    """Multiple live ICM rows retain their own phase/average/stack context."""
    from live_flow import split_batch

    text = (
        "Icm 30% avg 25bb hero has 28bb hj open ATo btn has 14bb all in hero call\n"
        "Icm 10% avg 18bb hero has 12bb co open 77 sb has 8bb all in hero call"
    )
    blocks = split_batch(text)
    assert_eq(len(blocks), 2)
    assert_in("avg 25bb", blocks[0])
    assert_in("avg 18bb", blocks[1])


def test_reported_28_hand_live_batch_keeps_stage_metadata_with_its_action():
    from live_flow import parse_block, split_batch

    raw = (Path(__file__).resolve().parents[2] / "tests/fixtures/live_batch_28_hands.txt").read_text()
    blocks = split_batch(raw)

    assert len(blocks) == 28
    assert blocks[14].startswith("Icm 40% avg 29bb hero has 17bb bb has 30bb hero co r2 AcJc bb call")
    assert blocks[21].startswith("Icm stone bubble avg 17bb, Lj has 22bb hero hj has 14bb co has 20bb Lj r2 hero hj fold AJo")
    assert blocks[22].startswith("14% avg 19bb hj has 11bb bb has 10bb co has 16bb sb has 30bb Hero hj fold QTo")
    assert blocks[-1].startswith("icm Ft avg 15bb")
    for idx, hand_name, phase in ((14, "AcJc", "40%"), (21, "AJo", "15.2%"),
                                  (22, "QTo", "14%")):
        hand = parse_block(blocks[idx])
        assert hand is not None and not hand.get("_refused")
        assert hand["hero_hand"] == hand_name
        assert hand["tournament_type"] == "icm"
        assert hand["phase"] == phase


def test_live_split_batch_recognizes_final_player_count_headers():
    from live_flow import _is_header, split_batch

    text = """Eff 18bb btn r2 hero bb call Jd7h
Tc2c8d x b2 r4.5 fold

Final 6 avg 20bb, Hero co has 22bb r2 AdAs sb has 50bb call bb fold
4dJd9h x x
3h b3 call
Jc x x

Final 5 avg 25bb co has 6bb, hj has 32bb r2 hero sb has 28bb all in AQo

Eff 17bb Hero sb call 7s4s bb x
AsQh3h b1.2 call
7d x b2.8 call
9d x x

Eff 17bb Sb call hero bb Tc8h x
QcJc2d b1 call
Ts b2 call
9d b4 call
Lose to K5o"""

    blocks = split_batch(text)
    assert_eq(len(blocks), 5)
    assert_eq([block.splitlines()[0] for block in blocks], [
        "Eff 18bb btn r2 hero bb call Jd7h",
        "Final 6 avg 20bb, Hero co has 22bb r2 AdAs sb has 50bb call bb fold",
        "Final 5 avg 25bb co has 6bb, hj has 32bb r2 hero sb has 28bb all in AQo",
        "Eff 17bb Hero sb call 7s4s bb x",
        "Eff 17bb Sb call hero bb Tc8h x",
    ])
    assert_true(_is_header("Final 6 avg 20bb, Hero co has 22bb r2 AdAs"))
    assert_true(_is_header("FT 6 left avg 20bb hero co 22bb r2 AdAs"))
    assert_true(_is_header("Final table avg 20bb hero co 22bb r2 AdAs"))
    assert_true(_is_header("ICM FT avg 20bb hero co 22bb r2 AdAs"))


def test_live_final_player_count_header_preserves_ft_metadata():
    from live_flow import _extract_live_icm_metadata

    metadata = _extract_live_icm_metadata(
        "Final 6 avg 20bb, Hero co has 22bb r2 AdAs "
        "sb has 50bb call bb fold",
        {"players_at_table": 8, "hero_position": "CO", "effective_bb": 22},
    )
    assert_eq(metadata["tournament_type"], "icm")
    assert_eq(metadata["phase"], "FT")
    assert_eq(metadata["players_remaining"], 6)
    assert_eq(metadata["players_at_table"], 6)
    assert_eq(metadata["average_stack_bb"], 20.0)
    assert_eq(
        metadata["player_stacks"],
        [None, None, 22.0, None, 50.0, None],
    )

    for header, remaining in [
        ("FT 6 left avg 20bb hero co has 22bb r2 AdAs", 6),
        ("Final table avg 20bb hero co has 22bb r2 AdAs", None),
        ("ICM FT avg 20bb hero co has 22bb r2 AdAs", None),
    ]:
        parsed = _extract_live_icm_metadata(
            header,
            {"players_at_table": 8, "hero_position": "CO", "effective_bb": 22},
        )
        assert_eq(parsed["phase"], "FT", header)
        assert_eq(parsed.get("players_remaining"), remaining, header)

    five_left = _extract_live_icm_metadata(
        "Final 5 avg 25bb co has 6bb, hj has 32bb r2 "
        "hero sb has 28bb all in AQo",
        {"players_at_table": 8, "hero_position": "SB", "effective_bb": 28},
    )
    assert_eq(
        five_left["player_stacks"],
        [32.0, 6.0, None, 28.0, None],
    )


def test_live_final_five_uses_five_handed_icm_matcher(monkeypatch):
    import icm_modes
    from live_flow import _resolve_live_icm_params, parse_block

    hand = parse_block(
        "Final 5 avg 25bb co has 6bb, hj has 32bb r2 "
        "hero sb has 28bb all in AQo"
    )
    captured = {}

    def fake_find(**kwargs):
        captured.update(kwargs)
        return {"gametype": "MTTGeneral_ICM5m1000PTFT"}

    monkeypatch.setattr(icm_modes, "find_icm_params", fake_find)
    result = _resolve_live_icm_params(hand)

    assert_eq(hand["players_at_table"], 5)
    assert_eq(hand["preflop_actions"], "R2-F-F-AI28-F")
    assert_eq(captured["players_at_table"], 5)
    assert_eq(captured["player_stacks"], [32.0, 6.0, None, 28.0, None])
    assert_eq(result["gametype"], "MTTGeneral_ICM5m1000PTFT")


def test_icm_five_handed_grading_uses_native_preflop_prefix(monkeypatch):
    import hh_deviation_check as deviation

    calls = []
    monkeypatch.setattr(
        deviation, "_normalize_preflop_action",
        lambda code, *_args, **_kwargs: code,
    )
    monkeypatch.setattr(
        deviation, "get_spot_solution",
        lambda **kwargs: calls.append(kwargs) or None,
    )

    deviation.check_hand({
        "num_players": 5,
        "effective_bb": 28,
        "hero_position": "SB",
        "hero_hand": "AQo",
        "preflop_actions": "R2-F-F-AI28-F",
        "streets": [],
    }, icm_params={
        "gametype": "MTTGeneral_ICM5m1000PTFT",
        "depth": "40.125",
        "stacks": "40.125-10.125-25.125-30.125-20.125",
    })

    assert_eq(calls[0]["gametype"], "MTTGeneral_ICM5m1000PTFT")
    assert_eq(calls[0]["preflop_actions"], "R2-F-F")


def test_live_parse_block_uses_structured_icm_metadata_without_llm():
    """The reported partial-stack shorthand is deterministic in /live too."""
    from live_flow import parse_block

    class NoClient:
        class models:
            @staticmethod
            def generate_content(**_kwargs):
                raise AssertionError("structured ICM live row must not call Gemini")

    hand = parse_block(
        "Icm 30% avg 25bb hero has 28bb hj open ATo "
        "btn has 14bb all in hero call",
        client=NoClient(),
    )
    assert_eq(hand["phase"], "30%")
    assert_eq(hand["average_stack_bb"], 25.0)
    assert_eq(hand["player_stacks"], [None, None, None, 28.0, None, 14.0, None, None])
    assert_eq(hand["preflop_actions"], "F-F-F-R2-F-AI14-F-F-C")


def test_live_icm_eff_header_keeps_effective_depth_and_actual_seat_stacks(monkeypatch):
    import icm_modes
    import hh_deviation_check
    from live_flow import _resolve_live_icm_params, grade_hand, parse_block

    raw = ("Icm 20% Eff 30bb Hero lj has 43bb r2 KhQs "
           "co has 30bb r6 hero call\n8s6h5d x b7 fold")
    hand = parse_block(raw)
    assert_eq(hand["effective_bb"], 30.0)
    assert_eq(hand["hero_hand"], "KhQs")
    assert_eq(hand["preflop_actions"], "F-F-R2-F-R6-F-F-F-C")
    assert_eq(hand["player_stacks"], [None, None, 43.0, None, 30.0, None, None, None])
    assert_eq(hand["players_remaining_percent"], 20.0)
    assert_eq(hand["streets"][0]["board"], "8s6h5d")

    captured = {}

    def fake_find(**kwargs):
        captured.update(kwargs)
        return {"gametype": "MTTGeneral_ICM8m1000PTBUBBLE180PT"}

    monkeypatch.setattr(icm_modes, "find_icm_params", fake_find)
    params = _resolve_live_icm_params(hand)
    assert_eq(captured["player_stacks"], hand["player_stacks"])
    assert_eq(captured["players_remaining_percent"], 20.0)
    assert_eq(params["gametype"], "MTTGeneral_ICM8m1000PTBUBBLE180PT")

    checks = []
    monkeypatch.setattr(hh_deviation_check, "check_hand",
                        lambda candidate, **kwargs: checks.append(kwargs) or [])
    grade_hand(hand)
    assert_true(checks)
    assert_true(all(c["icm_params"]["gametype"] == params["gametype"]
                    for c in checks))


def test_live_standard_shorthand_parses_when_tokenizer_provider_is_down():
    """0819 batch must not turn ordinary shorthand into parse_failed."""
    from live_flow import parse_block, split_batch
    from src.provider_errors import LLMAPIUnavailableError

    text = """Eff 30bb +1 raise co call hero btn QdQc r7 +1 fold co call
As8s6s x b3 call
3c x x
7d x x

Eff 20bb sb call hero bb raise a7o to 3bb sb call
QJ4r x b2 fold

Eff 25bb Hj r2.5 hero bb call 8c7h
9c8s4d x b2 call
6d x x
6h b3 call"""

    class DownClient:
        class models:
            @staticmethod
            def generate_content(**_kwargs):
                raise LLMAPIUnavailableError("provider unavailable")

    hands = [parse_block(block, client=DownClient()) for block in split_batch(text)]
    assert_eq(len(hands), 3)
    assert_true(all(hand and not hand.get("_refused") for hand in hands), repr(hands))
    assert_eq([hand["hero_hand"] for hand in hands], ["QdQc", "A7o", "8c7h"])

    with pytest.raises(LLMAPIUnavailableError):
        parse_block(
            "Eff 30bb hero btn QdQc raise\nAs8s6s hero bets half-pot",
            client=DownClient(),
        )


def test_live_parse_block_icm_import_works_without_src_on_sys_path():
    """Container CLI executes live_flow with repo root, not src as top-level."""
    import sys
    from live_flow import parse_block

    old_path = list(sys.path)
    saved_modules = {
        name: sys.modules.pop(name, None)
        for name in ("gemini_session", "src.gemini_session")
    }
    try:
        sys.path[:] = [
            value for value in sys.path
            if value.rstrip("/") != str(SCRIPTS_DIR.parent / "src")
        ]
        hand = parse_block(
            "icm 25% avg 25bb Hero Hj has 28bb raise ATo "
            "btn has 14bb all in hero call"
        )
    finally:
        sys.path[:] = old_path
        for name in ("gemini_session", "src.gemini_session"):
            sys.modules.pop(name, None)
            if saved_modules[name] is not None:
                sys.modules[name] = saved_modules[name]

    assert_eq(hand["tournament_type"], "icm")
    assert_eq(hand["preflop_actions"], "F-F-F-R2-F-AI14-F-F-C")


def test_live_icm_multiraise_line_preserves_hero_fourbet_fold_node():
    """A sparse-stack ICM line must retain every raise/call continuation."""
    from live_flow import parse_block

    hand = parse_block(
        "icm 18%, utg has 45bb raise, hero lj has 28bb raise JJ to 5bb, "
        "bb has 20bb call, utg raise to 15bb, hero fold"
    )

    assert_eq(hand["phase"], "18%")
    assert_eq(hand["hero_position"], "LJ")
    assert_eq(hand["hero_hand"], "JJ")
    assert_eq(
        hand["player_stacks"],
        [45.0, None, 28.0, None, None, None, None, 20.0],
    )
    assert_eq(hand["preflop_actions"], "R2-F-R5-F-F-F-F-C-R15-F")


def test_live_icm_multiway_bubble_line_preserves_final_hero_fold_node():
    """Named short-stack shove, cold raise/call, and hero fold all survive."""
    from live_flow import parse_block

    hand = parse_block(
        "icm near bubble, Hero has 34bb Lj open A5s, hj has 4bb all in, "
        "co has 40bb raise to 9bb, btn has 40bb call, hero fold"
    )

    assert_eq(hand["phase"], "15.2%")
    assert_eq(hand["hero_position"], "LJ")
    assert_eq(hand["hero_hand"], "A5s")
    assert_eq(
        hand["player_stacks"],
        [None, None, 34.0, 4.0, 40.0, 40.0, None, None],
    )
    assert_eq(hand["preflop_actions"], "F-F-R2-AI4-R9-C-F-F-F")


def test_live_split_batch_near_bubble_prefix_starts_each_hand():
    """Tournament-stage qualifiers can replace the stack/header prefix.

    Regression: three preflop-only notes were merged because the latter two
    began with ``Near bubble`` rather than Eff / Hero / a seat.
    """
    from live_flow import parse_simple_preflop_block, split_batch

    text = (
        "Eff 18bb near bubble btn open (cover me) hero bb fold Q5o\n"
        "Near bubble UTG raise co (cl) raise to 6bb hero sb has 17bb fold JJ\n"
        "Near bubble hero co 13bb fold k9o"
    )
    blocks = split_batch(text)

    assert_eq(len(blocks), 3)
    assert_eq(blocks[0], "Eff 18bb near bubble btn open (cover me) hero bb fold Q5o")
    assert_true(blocks[1].startswith("Near bubble UTG raise"))
    assert_true(blocks[2].startswith("Near bubble hero co"))

    parsed = [parse_simple_preflop_block(block) for block in blocks]
    assert_eq(
        [(h["effective_bb"], h["hero_position"], h["hero_hand"]) for h in parsed],
        [(18.0, "BB", "Q5o"), (17.0, "SB", "JJ"), (13.0, "CO", "K9o")],
    )


def test_live_split_batch_bubble_stage_aliases_are_case_insensitive():
    """Common English/Chinese bubble labels are complete hand headers."""
    from live_flow import _is_header, split_batch

    text = (
        "Eff 18bb hero bb fold Q5o\n"
        "STONE BUBBLE hero sb 17bb fold JJ\n"
        "soft BuBbLe hero co 13bb fold K9o\n"
        "泡泡時間 hero btn 12bb fold A5o\n"
        "正泡 hero hj 11bb fold 77\n"
        "軟泡 hero lj 10bb fold QJo"
    )
    blocks = split_batch(text)

    assert_eq(len(blocks), 6)
    assert_eq(
        [block.splitlines()[0].split(" hero", 1)[0] for block in blocks[1:]],
        ["STONE BUBBLE", "soft BuBbLe", "泡泡時間", "正泡", "軟泡"],
    )
    assert_true(_is_header("Near The BUBBLE hero co 13bb fold K9o"))
    assert_true(_is_header("Stone Bubble hero co 13bb fold K9o"))
    assert_true(_is_header("SOFT BUBBLE hero co 13bb fold K9o"))


def test_live_card_literal_repair_locks_raw_ranks():
    """Gemini may produce a structurally legal but wrong card literal
    (observed live-flow residual: raw flop Q93 parsed as J93).  Live grading
    must trust the raw shorthand for hero/board ranks before solver lookup."""
    from live_flow import repair_card_literals_from_block
    block = ("Eff 50bb u+1 open hero bb Qd7d call\n"
             "Q93 x x\n"
             "2s b3 c\n"
             "9h x b7 f")
    drifted = {
        "players_at_table": 8, "effective_bb": 50,
        "hero_position": "BB", "hero_hand": "Jd7d",
        "preflop_actions": "F-R2-F-F-F-F-F-C",
        "streets": [
            {"board": "Jc9d3h", "actions": [
                {"position": "BB", "action": "X"}, {"position": "UTG+1", "action": "X"}]},
            {"card": "3s", "actions": [
                {"position": "BB", "action": "R3", "size": 3}, {"position": "UTG+1", "action": "C"}]},
            {"card": "8h", "actions": [
                {"position": "BB", "action": "X"}, {"position": "UTG+1", "action": "R7", "size": 7},
                {"position": "BB", "action": "F"}]},
        ],
    }
    fixed, notes = repair_card_literals_from_block(block, drifted)
    assert_true(fixed is not None)
    assert_eq(fixed["hero_hand"], "Qd7d")          # exact raw hero combo wins
    assert_eq(fixed["streets"][0]["board"][0::2], "Q93")  # raw rank-only board wins
    assert_eq(fixed["streets"][1]["card"], "2s")  # exact raw turn wins
    assert_eq(fixed["streets"][2]["card"], "9h")  # exact raw river wins
    # every locked literal is reported so the owner can audit it in the echo
    assert_true(any(n.startswith("hero_hand Jd7d→Qd7d") for n in notes))
    assert_true(any(n.startswith("flop Jc9d3h→") for n in notes))
    assert_true(any(n.startswith("turn 3s→2s") for n in notes))
    assert_true(any(n.startswith("river 8h→9h") for n in notes))


def test_live_card_literal_gate_refuses_street_count_mismatch():
    """When raw street lines and parsed streets can't be aligned 1:1, refuse
    honestly instead of zip-truncating (which would keep drifted cards on the
    unmatched tail — exactly the corruption the gate exists to prevent)."""
    from live_flow import repair_card_literals_from_block
    block = ("Eff 50bb u+1 open hero bb Qd7d call\n"
             "Q93 x x\n"
             "2s b3 c\n"
             "9h x b7 f")
    base = {"players_at_table": 8, "effective_bb": 50,
            "hero_position": "BB", "hero_hand": "Qd7d",
            "preflop_actions": "F-R2-F-F-F-F-F-C"}
    # Gemini merged/dropped a street: 3 raw street lines vs 2 parsed streets
    short = dict(base, streets=[{"board": "Qc9d3h", "actions": []},
                                {"card": "2s", "actions": []}])
    fixed, notes = repair_card_literals_from_block(block, short)
    assert_true(fixed is None)
    assert_true(any("條街" in n for n in notes))
    # preflop-only raw but Gemini fabricated a street -> refuse
    fab = dict(base, streets=[{"board": "Ah7d2c", "actions": []}])
    fixed2, _ = repair_card_literals_from_block(
        "Hero bb 16bb Qd7d fold", fab)
    assert_true(fixed2 is None)
    # a malformed 2-card street token gives no hint -> counts mismatch -> refuse
    typo = dict(base, streets=[{"board": "Qc9d3h", "actions": []}])
    fixed3, _ = repair_card_literals_from_block(
        "Eff 50bb u+1 open hero bb Qd7d call\nQ9 x x", typo)
    assert_true(fixed3 is None)
    # preflop-only both sides stays accepted, with no repair notes
    ok, ok_notes = repair_card_literals_from_block(
        "Hero bb 16bb Qd7d fold", dict(base))
    assert_true(ok is not None and ok["hero_hand"] == "Qd7d")
    assert_eq(ok_notes, [])


def test_live_card_literal_gate_rank_only_suit_fill_is_rainbow():
    """Real batch-2 finding: rank-only boards were suit-filled 'c,c,c' →
    fabricated MONOTONE texture (AK8r→AcKc8c — the r literally says rainbow!).
    Align with the repo convention (_canonicalize_board_streets): rainbow for
    bare flops, prefer unused suits on turn/river, never duplicate a card."""
    from live_flow import repair_card_literals_from_block
    base = {"players_at_table": 8, "effective_bb": 20,
            "hero_position": "CO", "hero_hand": "AhTs",
            "preflop_actions": "F-F-F-F-R2-F-F-C"}
    block = "Eff 20bb hero co open AhTs bb call\nAK8r x b2 f"
    parsed = dict(base, streets=[{"board": "AK8r", "actions": []}])
    fixed, notes = repair_card_literals_from_block(block, parsed)
    b = fixed["streets"][0]["board"]
    assert_eq(b[0::2], "AK8")
    assert_eq(len({b[1], b[3], b[5]}), 3)      # rainbow, not monotone
    assert_true("Ah" not in (b[0:2], b[2:4], b[4:6]))  # hero's Ah never duplicated
    assert_eq(notes, [], "rank-only board literals are completion, not correction")
    # bare rank-only flop + Gemini-invented monotone suits: raw gives no suits,
    # so the fill is rainbow-preserving and the turn takes a fresh suit
    block2 = "Eff 20bb hero co open AhTs bb call\nAQ3 x b2 c\n9 x x"
    parsed2 = dict(base, streets=[{"board": "AcQc3c", "actions": []},
                                  {"card": "9c", "actions": []}])
    fixed2, notes2 = repair_card_literals_from_block(block2, parsed2)
    b2 = fixed2["streets"][0]["board"]
    assert_eq(len({b2[1], b2[3], b2[5]}), 3)
    assert_true(fixed2["streets"][1]["card"][1] not in {b2[1], b2[3], b2[5]})
    assert_eq(notes2, [], "rank-only suit filler changes should not be shown as scary repairs")
    block3 = "Eff 20bb hero co open AhTs bb call\nQJ2 rainbow x b2 c"
    parsed3 = dict(base, streets=[{"board": "QJ2 rainbow", "actions": []}])
    fixed3, notes3 = repair_card_literals_from_block(block3, parsed3)
    assert_true(fixed3 is not None)
    assert_eq(notes3, [], "spaced rainbow marker is completion, not correction")


def test_live_card_literal_gate_multi_token_flop_and_shape_guard():
    """Real batch-1 corruption (Hand 19): a flop written across tokens
    ('KsJ 2 rainbow …') lost its hint, and with Gemini also dropping the river
    the counts coincidentally matched → the gate relabeled the flop board as a
    single turn card. Fix both sides: (1) street literals may span tokens —
    'KsJ 2 rainbow' is the flop KsJ2 rainbow; (2) hints must be flop-shaped
    ([3,1,1…]) or the gate refuses instead of relabeling streets."""
    from live_flow import repair_card_literals_from_block, _extract_literal_hints
    block = ("Eff 30bb Hero utg raise As5s hj call\n"
             "KsJ 2 rainbow hero bet 2bb hj call\n"
             "A x x\n"
             "2 Hero bet 7bb lj call")
    _hero, hints = _extract_literal_hints(block)
    assert_eq([[r for r, _s in sp] for sp in hints], [["K", "J", "2"], ["A"], ["2"]])
    assert_eq(hints[0][0], ("K", "s"))
    # Gemini dropped the river (2 streets) -> 3 raw streets can't align -> refuse
    parsed2 = {"players_at_table": 8, "effective_bb": 30,
               "hero_position": "UTG", "hero_hand": "As5s",
               "preflop_actions": "R2-F-F-C-F-F-F-F",
               "streets": [{"board": "KsJc2d", "actions": []},
                           {"card": "Ac", "actions": []}]}
    fixed, notes = repair_card_literals_from_block(block, parsed2)
    assert_true(fixed is None)
    assert_true(any("條街" in n for n in notes))
    # full 3-street parse locks the multi-token flop correctly
    parsed3 = dict(parsed2, streets=[{"board": "KsJc2d", "actions": []},
                                     {"card": "Ac", "actions": []},
                                     {"card": "2c", "actions": []}])
    fixed3, _ = repair_card_literals_from_block(block, parsed3)
    assert_true(fixed3 is not None)
    assert_eq(fixed3["streets"][0]["board"], "KsJc2d")
    # rank-only turn/river take rainbow-preserving suits (turn: only h unused)
    assert_eq(fixed3["streets"][1]["card"], "Ah")
    assert_eq(fixed3["streets"][2]["card"], "2c")
    # a non-flop-shaped hint list ([1,1]) must refuse, never relabel the flop
    bad_shape = ("Eff 30bb Hero utg raise As5s hj call\n"
                 "A x x\n"
                 "2 Hero bet 7bb lj call")
    fixed4, notes4 = repair_card_literals_from_block(bad_shape, parsed2)
    assert_true(fixed4 is None)
    assert_true(notes4)


def test_live_parse_block_applies_card_literal_gate():
    """Integration: parse_block must apply the literal gate to Gemini output —
    locked literals surface as hand['_repairs']; an impossible raw literal
    (duplicate card) returns a {'_refused': [...]} sentinel, never a hand."""
    from live_flow import parse_block

    class _Resp:
        text = json.dumps({
            "effective_bb": 50, "hero_position": "BB", "hero_hand": "Jd7d",
            "preflop_actions": [
                {"actor": "UTG+1", "action": "raise"},
                {"actor": "HERO", "action": "call"},
            ],
            "streets": [{"board_text": "J93", "actions": [
                {"action": "check"}, {"action": "check"}]}],
        })

    class _Models:
        def generate_content(self, **_kwargs):
            return _Resp()

    class _Client:
        models = _Models()

    hand = parse_block("Eff 50bb u+1 open hero bb Qd7d call\nQ93 x x",
                       client=_Client())
    assert_true(hand is not None and not hand.get("_refused"))
    assert_eq(hand["hero_hand"], "Qd7d")
    assert_eq(hand["streets"][0]["board"][0::2], "Q93")
    assert_true(any(n.startswith("flop") for n in hand["_repairs"]))

    # raw duplicates hero's Jd on the flop -> honest refusal sentinel
    refused = parse_block("Eff 50bb u+1 open hero bb Jd7d call\nJd93 x x",
                          client=_Client())
    assert_true(isinstance(refused, dict) and refused.get("_refused"))
    assert_true("hero_position" not in refused)


def test_live_parse_block_structured_tokens_keep_checkthrough_streets():
    """The narrow street-token schema keeps 'A x x' as its own street rather
    than letting a full-hand model merge it into the river."""
    from live_flow import parse_block

    block = ("Eff 30bb Hero utg raise As5s hj call\n"
             "KsJ 2 rainbow hero bet 2bb hj call\n"
             "A x x\n"
             "2 Hero bet 7bb lj call")
    payload = json.dumps({
        "effective_bb": 30,
        "hero_position": "UTG", "hero_hand": "As5s",
        "preflop_actions": [
            {"actor": "HERO", "action": "raise"},
            {"actor": "HJ", "action": "call"},
        ],
        "streets": [
            {"board_text": "KsJ 2 rainbow", "actions": [
                {"actor": "HERO", "action": "bet", "size_bb": 2},
                {"actor": "HJ", "action": "call"}]},
            {"board_text": "A", "actions": [
                {"action": "check"}, {"action": "check"}]},
            {"board_text": "2", "actions": [
                {"actor": "HERO", "action": "bet", "size_bb": 7},
                {"actor": "HJ", "action": "call"}]},
        ],
    })

    class _Resp:
        def __init__(self, text):
            self.text = text

    class _Models:
        def __init__(self):
            self.prompts = []
            self.calls = []

        def generate_content(self, **kwargs):
            self.prompts.append(kwargs["contents"])
            self.calls.append(kwargs)
            return _Resp(payload)

    class _Client:
        def __init__(self):
            self.models = _Models()

    client = _Client()
    hand = parse_block(block, client=client)
    assert_true(hand is not None and not hand.get("_refused"))
    assert_eq(len(hand["streets"]), 3)
    assert_eq(hand["streets"][1]["card"], "Ah")
    assert_eq(hand["streets"][2]["card"], "2c")
    assert_eq(len(client.models.prompts), 1)
    assert_eq(client.models.calls[0]["model"], "gpt-6-luna")


def test_live_parse_block_replays_preflop_tokens_into_full_seat_line():
    """Gemini never emits a seat string; replay pads all implicit folds."""
    from live_flow import parse_block

    class _Resp:
        text = json.dumps({
            "effective_bb": 25,
            "hero_position": "HJ", "hero_hand": "QQ",
            "preflop_actions": [
                {"actor": "HERO", "action": "raise"},
                {"actor": "CO", "action": "raise", "size_bb": 6},
                {"actor": "HERO", "action": "all_in"},
            ],
            "streets": [],
        })

    class _Models:
        def generate_content(self, **_kwargs):
            return _Resp()

    class _Client:
        models = _Models()

    hand = parse_block("Eff 25bb hero hj raise qq co raise 6bb hero all in",
                       client=_Client())
    assert_true(hand is not None and not hand.get("_refused"))
    assert_eq(hand["preflop_actions"], "F-F-F-R2-R6-F-F-F-AI25")


def test_live_openai_tokenizer_preserves_replay_and_uses_high_reasoning(monkeypatch):
    """The provider extracts tokens while local replay owns the seat line."""
    from types import SimpleNamespace
    from live_flow import LiveTokenizedHand, parse_block

    calls = []
    tokenized = LiveTokenizedHand.model_validate({
        "effective_bb": 25,
        "hero_position": "HJ", "hero_hand": "QQ",
        "preflop_actions": [
            {"actor": "HERO", "action": "raise"},
            {"actor": "BB", "action": "call"},
        ],
        "streets": [{"board_text": "AhKh2c", "actions": [
            {"action": "check"}, {"action": "check"},
        ]}],
    })

    def fake_parse(**kwargs):
        calls.append(kwargs)
        return SimpleNamespace(output_parsed=tokenized)

    monkeypatch.setenv("OPENAI_LIVE_PARSE_MODEL", "gpt-6-luna")
    monkeypatch.setenv("OPENAI_LIVE_PARSE_REASONING_EFFORT", "high")
    client = SimpleNamespace(responses=SimpleNamespace(parse=fake_parse))
    hand = parse_block(
        "Eff 25bb hero hj raise qq bb call\nAhKh2c x x", client=client)

    assert_eq(hand["preflop_actions"], "F-F-F-R2-F-F-F-C")
    assert_eq(len(calls), 1)
    assert_eq(calls[0]["model"], "gpt-6-luna")
    assert_eq(calls[0]["reasoning"], {"effort": "high"})
    assert_eq(calls[0]["text_format"], LiveTokenizedHand)


def test_natural_language_40bb_btn_tt_four_bet_line_uses_lexical_replay():
    """Prose must not be shortcut into a fabricated BTN first-in node."""
    from types import SimpleNamespace
    from live_flow import LiveTokenizedHand, parse_block, parse_simple_preflop_block
    from hand_validator import validate_hand

    raw = ("有效籌碼 40bb 我在 btn 面對co open 拿 TT raise 到 6bb "
           "後 co raise 到 15bb 我 all in")
    lexical = LiveTokenizedHand.model_validate({
        "effective_bb": 40, "hero_position": "BTN", "hero_hand": "TT",
        "preflop_actions": [
            {"actor": "CO", "action": "raise", "source": "co open"},
            {"actor": "HERO", "action": "raise", "size_bb": 6,
             "source": "raise 到 6bb"},
            {"actor": "CO", "action": "raise", "size_bb": 15,
             "source": "co raise 到 15bb"},
            {"actor": "HERO", "action": "all_in", "source": "我 all in"},
        ], "streets": [],
    })
    calls = []
    client = SimpleNamespace(responses=SimpleNamespace(parse=lambda **kw: (
        calls.append(kw) or SimpleNamespace(output_parsed=lexical))))

    assert parse_simple_preflop_block(raw) is None
    hand = parse_block(raw, client=client)
    assert len(calls) == 1
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F-R15-AI40"
    assert hand["hero_position"] == "BTN"
    assert hand["hero_hand"] == "TT"
    assert hand["effective_bb"] == 40
    assert hand["_solver_assumptions"] == [
        "preflop:CO:open_size_assumed_2bb",
        "preflop:SB:fold_assumed", "preflop:BB:fold_assumed"]
    assert validate_hand(hand).ok


def test_natural_language_co_55_facing_btn_three_bet_preserves_pending_decision():
    from types import SimpleNamespace
    from live_flow import LiveTokenizedHand, parse_block

    raw = "我在 co 有 40bb open 55, btn 3bet 到 6bb 回到我應該怎麼處理"
    lexical = LiveTokenizedHand.model_validate({
        "effective_bb": 40, "hero_position": "CO", "hero_hand": "55",
        "preflop_actions": [
            {"actor": "HERO", "action": "raise", "source": "open"},
            {"actor": "BTN", "action": "raise", "size_bb": 6,
             "source": "3bet 到 6bb"},
        ], "streets": [],
    })
    client = SimpleNamespace(responses=SimpleNamespace(parse=lambda **_kw:
        SimpleNamespace(output_parsed=lexical)))

    hand = parse_block(raw, client=client)
    assert hand["hero_hand"] == "55"
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F"
    assert hand["_pending_actors"] == ["CO"]
    assert hand["_solver_assumptions"] == [
        "preflop:CO:open_size_assumed_2bb",
        "preflop:SB:fold_assumed", "preflop:BB:fold_assumed"]


def test_natural_language_preflop_range_question_without_hero_cards():
    from types import SimpleNamespace
    from live_flow import LiveTokenizedHand, parse_block, split_batch

    raw = "我在 CO 有 40bb open，BTN 3bet 到 6bb，CO 整體防守範圍是什麼？"
    lexical = LiveTokenizedHand.model_validate({
        "effective_bb": 40, "hero_position": "CO", "hero_hand": None,
        "preflop_actions": [
            {"actor": "HERO", "action": "raise", "source": "open"},
            {"actor": "BTN", "action": "raise", "size_bb": 6,
             "source": "3bet 到 6bb"},
        ], "streets": [],
    })
    client = SimpleNamespace(responses=SimpleNamespace(parse=lambda **_kw:
        SimpleNamespace(output_parsed=lexical)))

    assert split_batch(raw) == [raw]
    hand = parse_block(raw, client=client, allow_missing_hand=True)
    assert hand["hero_hand"] is None
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F"
    assert hand["_pending_actors"] == ["CO"]
    assert hand["_solver_assumptions"] == [
        "preflop:CO:open_size_assumed_2bb",
        "preflop:SB:fold_assumed", "preflop:BB:fold_assumed"]


def test_range_question_ignores_tokenizer_invented_hero_hand():
    from live_flow import replay_live_action_tokens

    raw = "我在 CO 有 40bb open，BTN 3bet 到 6bb，CO 整體防守範圍是什麼？"
    hand = replay_live_action_tokens(raw, {
        "effective_bb": 40, "hero_position": "CO", "hero_hand": "AA",
        "preflop_actions": [
            {"actor": "HERO", "action": "raise", "source": "open"},
            {"actor": "BTN", "action": "raise", "size_bb": 6,
             "source": "3bet 到 6bb"},
        ], "streets": [],
    }, allow_missing_hand=True)
    assert hand["hero_hand"] is None


def test_english_range_question_without_hand_is_one_spot():
    from live_flow import split_batch

    raw = "CO 40bb open, BTN 3bet to 6bb, what is CO defense range?"
    assert split_batch(raw) == [raw]


def test_natural_language_sentence_with_chinese_punctuation_is_one_hand():
    from live_flow import split_batch

    raw = ("我在 BTN 拿 TT， 有效籌碼 40bb， 面對 CO open， "
           "我加注到 6bb， CO 再加注到 15bb， 我 all in")
    assert split_batch(raw) == [raw]


def test_narrative_open_without_size_rejects_tokenizer_invented_two_bb():
    from live_flow import replay_live_action_tokens

    raw = ("有效籌碼 40bb 我在 btn 面對co open 拿 TT raise 到 6bb "
           "後 co raise 到 15bb 我 all in")
    hand = replay_live_action_tokens(raw, {
        "effective_bb": 40, "hero_position": "BTN", "hero_hand": "TT",
        "preflop_actions": [
            {"actor": "CO", "action": "raise", "size_bb": 2,
             "source": "co open"},
            {"actor": "HERO", "action": "raise", "size_bb": 6,
             "source": "raise 到 6bb"},
            {"actor": "CO", "action": "raise", "size_bb": 15,
             "source": "co raise 到 15bb"},
            {"actor": "HERO", "action": "all_in", "source": "我 all in"}],
        "streets": [],
    })
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F-R15-AI40"
    assert hand["_solver_assumptions"] == [
        "preflop:CO:open_size_assumed_2bb",
        "preflop:SB:fold_assumed", "preflop:BB:fold_assumed"]


def test_missing_open_size_proxy_is_visible_and_excluded_from_exact_ev():
    from datetime import datetime, timezone
    from live_flow import build_hand_rows, replay_live_action_tokens

    raw = "Eff 40bb CO open Hero BTN TT r6 CO r15 Hero all in"
    hand = replay_live_action_tokens(raw, {
        "effective_bb": 40, "hero_position": "BTN", "hero_hand": "TT",
        "preflop_actions": [
            {"actor": "CO", "action": "raise", "source": "CO open"},
            {"actor": "HERO", "action": "raise", "size_bb": 6},
            {"actor": "CO", "action": "raise", "size_bb": 15},
            {"actor": "HERO", "action": "all_in"}], "streets": [],
    })
    row, decisions = build_hand_rows(
        hand, "live:assumed-open", datetime(2026, 12, 6, tzinfo=timezone.utc),
        raw, {("preflop", 0): {"hero_action": "R6", "gto_action": "R6",
                                 "hero_freq": 1, "gto_freq": 1, "ev_loss": 0.0},
              ("preflop", 1): {"hero_action": "AI40", "gto_action": "C",
                                 "hero_freq": 0, "gto_freq": 1, "ev_loss": 0.2}},
    )
    assert len(decisions) == 2
    assert all("preflop:CO:open_size_assumed_2bb" in d["approx_flags"]
               for d in decisions)
    assert all(d["excluded"] for d in decisions)
    assert decisions[1]["recorded_size_bb"] == 40
    assert row["total_ev_loss_bb"] == 0


def test_live_token_replay_assigns_continuation_actors_without_position_shift():
    """The model supplies lexical facts only; deterministic replay owns seats.

    Regression for Hand 2: CO folds after SB's 3bet, then BTN calls.  Omitting
    BB's implicit fold must not shift CO's fold or BTN's continuation call.
    """
    from live_flow import replay_live_action_tokens

    block = ("Eff 35bb Co raise hero btn call 7s8s sb raise 7bb co fold hero call\n"
             "Ac5c6d b4 call\n"
             "4s x b8 fold")
    tokens = {
        "effective_bb": 35, "hero_position": "BTN", "hero_hand": "7s8s",
        "preflop_actions": [
            {"actor": "CO", "action": "raise"},
            {"actor": "HERO", "action": "call"},
            {"actor": "SB", "action": "raise", "size_bb": 7},
            {"actor": "CO", "action": "fold"},
            {"actor": "HERO", "action": "call"},
        ],
        "streets": [
            {"board_text": "Ac5c6d", "actions": [
                {"action": "bet", "size_bb": 4}, {"action": "call"}]},
            {"board_text": "4s", "actions": [
                {"action": "check"}, {"action": "bet", "size_bb": 8},
                {"action": "fold"}]},
        ],
    }
    hand = replay_live_action_tokens(block, tokens)
    assert_eq(hand["preflop_actions"], "F-F-F-F-R2-C-R7-F-F-C")
    assert_eq([(a["position"], a["action"]) for a in hand["streets"][0]["actions"]],
              [("SB", "R4"), ("BTN", "C")])
    assert_eq([(a["position"], a["action"]) for a in hand["streets"][1]["actions"]],
              [("SB", "X"), ("BTN", "R8"), ("SB", "F")])


def test_live_token_replay_locks_named_preflop_size_to_raw_literal():
    """Regression: Gemini dropped Hero's explicit r10 squeeze size."""
    from live_flow import replay_live_action_tokens

    block = (
        "Eff 55bb UTG raise hj call btn call sb call Hero bb Ad3s r10 "
        "fold call fold fold\n"
        "Ks9s2c pot 28bb, b5 call\n"
        "6h b15 call\n"
        "6c all in 28bb call"
    )
    tokens = {
        "effective_bb": 55, "hero_position": "BB", "hero_hand": "Ad3s",
        "preflop_actions": [
            {"actor": "UTG", "action": "raise", "source": "UTG raise"},
            {"actor": "HJ", "action": "call", "source": "hj call"},
            {"actor": "BTN", "action": "call", "source": "btn call"},
            {"actor": "SB", "action": "call", "source": "sb call"},
            {"actor": "HERO", "action": "raise",
             "source": "Hero bb Ad3s r10"},
            {"action": "fold", "source": "fold"},
            {"action": "call", "source": "call"},
            {"action": "fold", "source": "fold"},
            {"action": "fold", "source": "fold"},
        ],
        "streets": [
            {"board_text": "Ks9s2c", "actions": [
                {"action": "bet", "size_bb": 5}, {"action": "call"}]},
            {"board_text": "6h", "actions": [
                {"action": "bet", "size_bb": 15}, {"action": "call"}]},
            {"board_text": "6c", "actions": [
                {"action": "all_in", "size_bb": 28}, {"action": "call"}]},
        ],
    }
    hand = replay_live_action_tokens(block, tokens)
    assert_eq(hand["preflop_actions"], "R2-F-F-C-F-C-C-R10-F-C-F-F")
    assert_eq(hand["_parse_flags"], [])
    assert_eq(
        [[a["action"] for a in street["actions"]] for street in hand["streets"]],
        [["R5", "C"], ["R15", "C"], ["AI28", "C"]],
    )


def test_live_preflop_grades_multi_caller_squeeze_with_one_caller_approximation():
    """GTOW lacks the exact 3-cold-caller node but supports one caller."""
    import hh_deviation_check as checker

    calls = []
    originals = (
        checker.get_spot_solution, checker._normalize_preflop_action,
        checker._get_preflop_hand_freqs, checker._get_action_evs_preflop,
        checker._get_hand_ev, checker._get_action_label,
    )
    checker.get_spot_solution = lambda **kw: (
        calls.append(kw["preflop_actions"])
        or ({"action_solutions": []}
            if kw["preflop_actions"] == "R2.3-F-F-C-F-F-F" else None)
    )
    checker._normalize_preflop_action = lambda code, *_args, **_kw: {
        "R2": "R2.3", "R10": "R10.9"}.get(code, code)
    checker._get_preflop_hand_freqs = lambda *_args: {"F": 1.0, "R10.9": 0.0}
    checker._get_action_evs_preflop = lambda *_args: {"F": 0.0, "R10.9": -0.638}
    checker._get_hand_ev = lambda *_args, **_kw: 0.0
    checker._get_action_label = lambda _solutions, code: code
    try:
        dev = checker.check_hand({
            "players_at_table": 8, "num_players": 8,
            "effective_bb": 55, "hero_position": "BB", "hero_hand": "Ad3s",
            "preflop_actions": "R2-F-F-C-F-C-C-R10-F-C-F-F",
            "streets": [],
        }, emit_ungraded=True)[0]
    finally:
        (checker.get_spot_solution, checker._normalize_preflop_action,
         checker._get_preflop_hand_freqs, checker._get_action_evs_preflop,
         checker._get_hand_ev, checker._get_action_label) = originals

    assert_eq(calls[:2], ["R2.3-F-F-C-F-C-C", "R2.3-F-F-C-F-F-F"])
    assert_eq(dev["hero_action"], "R10.9")
    assert_eq(dev["ev_loss"], 0.638)
    assert_eq(dev["approximation"], "cold_callers_reduced_one")


def test_live_report_labels_one_caller_preflop_approximation():
    from live_flow import render_session_page

    result = _mk_result(1)
    result["hands"][0]["decisions"] = [{
        "street": "preflop", "idx": 0, "leaf": "BB_vsRaiseCall_vEP_OOP",
        "ev_loss": 0.638, "severity": "❌", "taken": "R10.9", "best": "F",
        "taken_label": "RAISE 10.9bb", "best_label": "Fold", "gto_freq": 1.0,
        "ungraded_reason": None, "discarded": False, "limp_origin": False,
        "depth_escalated": None, "one_caller_approx": True,
    }]
    html = render_session_page(result)[0]
    assert_in("損失 0.64bb（保留一位 caller 近似）", html)


def test_live_token_replay_keeps_explicit_lj_fold_and_hj_call():
    """Regression for Hand 3: explicit LJ fold cannot become a live ghost."""
    from live_flow import replay_live_action_tokens

    block = ("Eff 40bb Lj raise hj call hero co raise 7bb jj Lj fold hj call\n"
             "752r x b10 fold")
    tokens = {
        "effective_bb": 40, "hero_position": "CO", "hero_hand": "JJ",
        "preflop_actions": [
            {"actor": "LJ", "action": "raise"},
            {"actor": "HJ", "action": "call"},
            {"actor": "HERO", "action": "raise", "size_bb": 7},
            {"actor": "LJ", "action": "fold"},
            {"actor": "HJ", "action": "call"},
        ],
        "streets": [{"board_text": "752r", "actions": [
            {"action": "check"}, {"action": "bet", "size_bb": 10},
            {"action": "fold"}]}],
    }
    hand = replay_live_action_tokens(block, tokens)
    assert_eq(hand["preflop_actions"], "F-F-R2-C-R7-F-F-F-F-C")
    assert_eq([(a["position"], a["action"]) for a in hand["streets"][0]["actions"]],
              [("HJ", "X"), ("CO", "R10"), ("HJ", "F")])


def test_live_token_replay_btn_shove_bb_call_is_not_unopened():
    from live_flow import replay_live_action_tokens

    tokens = {
        "effective_bb": 7, "hero_position": "BB", "hero_hand": "Q9o",
        "preflop_actions": [
            {"actor": "BTN", "action": "all_in", "size_bb": 7},
            {"actor": "HERO", "action": "call"},
        ],
        "streets": [],
    }
    hand = replay_live_action_tokens("Btn all in 7bb hero bb call Q9o", tokens)
    assert_eq(hand["preflop_actions"], "F-F-F-F-F-AI7-F-C")


def test_live_token_replay_expands_check_around_over_live_players():
    from live_flow import replay_live_action_tokens

    block = ("Eff 14bb Hero hj raise AQo sb call bb call\n"
             "K82r x around\n"
             "7 sb bet 3bb fold fold")
    tokens = {
        "effective_bb": 14, "hero_position": "HJ", "hero_hand": "AQo",
        "preflop_actions": [
            {"actor": "HERO", "action": "raise"},
            {"actor": "SB", "action": "call"},
            {"actor": "BB", "action": "call"},
        ],
        "streets": [
            {"board_text": "K82r", "actions": [{"action": "check_around"}]},
            {"board_text": "7", "actions": [
                {"actor": "SB", "action": "bet", "size_bb": 3},
                {"action": "fold"}, {"action": "fold"}]},
        ],
    }
    hand = replay_live_action_tokens(block, tokens)
    assert_eq([(a["position"], a["action"]) for a in hand["streets"][0]["actions"]],
              [("SB", "X"), ("BB", "X"), ("HJ", "X")])
    assert_eq([(a["position"], a["action"]) for a in hand["streets"][1]["actions"]],
              [("SB", "R3"), ("BB", "F"), ("HJ", "F")])


def test_live_token_replay_preserves_limp_and_calculates_pot_fraction():
    from live_flow import replay_live_action_tokens

    limp = {
        "effective_bb": 50, "hero_position": "SB", "hero_hand": "76o",
        "preflop_actions": [
            {"actor": "HERO", "action": "limp"},
            {"actor": "BB", "action": "check"},
        ],
        "streets": [{"board_text": "Q72r", "actions": [
            {"action": "check"}, {"action": "check"}]}],
    }
    hand = replay_live_action_tokens(
        "Eff 50bb Hero sb call 76o bb x\nQ72r x x", limp)
    assert_eq(hand["preflop_actions"], "F-F-F-F-F-F-C-X")

    fraction = {
        "effective_bb": 100, "hero_position": "SB", "hero_hand": "Ah6h",
        "preflop_actions": [
            {"actor": "CO", "action": "raise"},
            {"actor": "BTN", "action": "call"},
            {"actor": "HERO", "action": "raise", "size_bb": 10},
            {"actor": "CO", "action": "fold"},
            {"actor": "BTN", "action": "call"},
        ],
        "streets": [{"board_text": "Kc2cJs", "actions": [
            {"actor": "HERO", "action": "bet", "pot_fraction": 0.25},
            {"actor": "BTN", "action": "call"}]}],
    }
    hand2 = replay_live_action_tokens(
        "Eff 100bb co raise btn call hero sb 3b Ah6h co fold btn call\n"
        "Kc2cJs hero bet 1/4 btn call", fraction)
    flop = hand2["streets"][0]["actions"]
    assert_eq(flop[0]["size"], 5.75)
    assert_eq(flop[0]["action"], "R5.75")
    assert_eq(flop[0]["pot_fraction"], 0.25)


def test_live_token_replay_normalizes_fraction_and_percent_literals():
    """Raw fraction literals win over a model's numeric-field guess.

    ``1/4`` is a quarter-pot bet, not 0.25bb, and ``50%`` is half pot, not
    50bb.  The deterministic replay must normalize both from the copied
    source span before calculating the actual BB size.
    """
    from live_flow import replay_live_action_tokens

    block = ("Eff 100bb co raise btn call hero sb 3b Ah6h co fold btn call\n"
             "Kc2cJs hero b 1/4 btn call\n"
             "7d hero b 50% btn fold")
    tokens = {
        "effective_bb": 100, "hero_position": "SB", "hero_hand": "Ah6h",
        "preflop_actions": [
            {"actor": "CO", "action": "raise"},
            {"actor": "BTN", "action": "call"},
            {"actor": "HERO", "action": "raise", "size_bb": 10},
            {"actor": "CO", "action": "fold"},
            {"actor": "BTN", "action": "call"},
        ],
        "streets": [
            {"board_text": "Kc2cJs", "actions": [
                # These are realistic structured-output mistakes: the copied
                # source is authoritative, not either numeric field.
                {"actor": "HERO", "action": "bet", "size_bb": 0.25,
                 "source": "hero b 1/4"},
                {"actor": "BTN", "action": "call", "source": "btn call"},
            ]},
            {"board_text": "7d", "actions": [
                {"actor": "HERO", "action": "bet", "pot_fraction": 50,
                 "source": "hero b 50%"},
                {"actor": "BTN", "action": "fold", "source": "btn fold"},
            ]},
        ],
    }
    hand = replay_live_action_tokens(block, tokens)
    flop = hand["streets"][0]["actions"]
    turn = hand["streets"][1]["actions"]
    assert_eq(flop[0]["action"], "R5.75")
    assert_eq(flop[0]["size"], 5.75)
    assert_eq(flop[0]["pot_fraction"], 0.25)
    assert_eq(turn[0]["action"], "R17.25")
    assert_eq(turn[0]["size"], 17.25)
    assert_eq(turn[0]["pot_fraction"], 0.5)


def test_live_token_replay_preserves_fraction_when_bb_size_is_unresolved():
    """Pot-relative sizing remains first-class JSON even when an earlier
    unsized action makes the real BB pot unknowable."""
    from live_flow import replay_live_action_tokens

    block = (
        "Eff 100bb co raise btn call hero sb 3b Ah6h co fold btn call\n"
        "Kc2cJs hero bet 1/4 btn call\n"
        "7d hero x btn bet 50% hero fold"
    )
    tokens = {
        "effective_bb": 100, "hero_position": "SB", "hero_hand": "Ah6h",
        "preflop_actions": [
            {"actor": "CO", "action": "raise", "source": "co raise"},
            {"actor": "BTN", "action": "call", "source": "btn call"},
            {"actor": "HERO", "action": "raise", "source": "hero sb 3b"},
            {"actor": "CO", "action": "fold", "source": "co fold"},
            {"actor": "BTN", "action": "call", "source": "btn call"},
        ],
        "streets": [
            {"board_text": "Kc2cJs", "actions": [
                {"actor": "HERO", "action": "bet",
                 "source": "hero bet 1/4"},
                {"actor": "BTN", "action": "call", "source": "btn call"},
            ]},
            {"board_text": "7d", "actions": [
                {"actor": "HERO", "action": "check", "source": "hero x"},
                {"actor": "BTN", "action": "bet",
                 "source": "btn bet 50%"},
                {"actor": "HERO", "action": "fold", "source": "hero fold"},
            ]},
        ],
    }
    hand = replay_live_action_tokens(block, tokens)
    flop_bet = hand["streets"][0]["actions"][0]
    turn_bet = hand["streets"][1]["actions"][1]
    assert_eq(flop_bet, {
        "position": "SB", "action": "R", "pot_fraction": 0.25})
    assert_eq(turn_bet, {
        "position": "BTN", "action": "R", "pot_fraction": 0.5})
    assert_in("preflop:SB:size_missing", hand["_parse_flags"])
    assert_true(not any(flag.startswith("street")
                        for flag in hand["_parse_flags"]))


def test_live_parse_block_recovers_percent_size_from_action_source():
    """All requested shorthand forms survive the structured-token boundary:
    ``B1/4``, ``B25%`` and ``bet 50%``."""
    from live_flow import parse_block

    class _Resp:
        def __init__(self, source):
            self.text = json.dumps({
                "effective_bb": 30, "hero_position": "BB", "hero_hand": "AJo",
                "preflop_actions": [
                    {"actor": "BTN", "action": "raise", "source": "btn raise"},
                    {"actor": "HERO", "action": "call", "source": "hero bb call"},
                ],
                "streets": [{"board_text": "K72r", "actions": [
                    {"actor": "HERO", "action": "check", "source": "hero x"},
                    {"actor": "BTN", "action": "bet", "source": source},
                    {"actor": "HERO", "action": "fold", "source": "hero fold"},
                ]}],
            })

    class _Models:
        source = ""

        def generate_content(self, **_kwargs):
            return _Resp(self.source)

    class _Client:
        models = _Models()

    for shorthand, expected in (
            ("B1/4", 1.125), ("B25%", 1.125), ("bet 50%", 2.25)):
        client = _Client()
        client.models.source = f"btn {shorthand}"
        hand = parse_block(
            "Eff 30bb btn raise hero bb call AJo\n"
            f"K72r hero x btn {shorthand} hero fold",
            client=client)
        assert_true(hand is not None and not hand.get("_refused"), shorthand)
        bet = hand["streets"][0]["actions"][1]
        assert_eq(bet["action"], "R" + f"{expected:g}", shorthand)
        assert_eq(bet["size"], expected, shorthand)
        assert_eq(hand["_parse_flags"], [], shorthand)


def test_live_token_replay_refuses_missing_metadata_and_actor_conflicts():
    from live_flow import LiveReplayError, replay_live_action_tokens

    missing = {
        "effective_bb": None, "hero_position": "BB", "hero_hand": "Q9o",
        "preflop_actions": [{"actor": "BTN", "action": "raise"},
                            {"actor": "HERO", "action": "call"}],
        "streets": [],
    }
    try:
        replay_live_action_tokens("Btn raise hero bb call Q9o", missing)
        assert_true(False, "missing effective stack must refuse")
    except LiveReplayError as exc:
        assert_in("effective_bb", str(exc))

    conflict = {
        "effective_bb": 50, "hero_position": "LJ", "hero_hand": "44",
        "preflop_actions": [{"actor": "HERO", "action": "raise"},
                            {"actor": "BB", "action": "call"}],
        "streets": [{"board_text": "4hQh2c", "actions": [
            {"action": "bet", "size_bb": 2.5},
            {"actor": "BB", "action": "raise", "size_bb": 8},
            {"actor": "HERO", "action": "call"}]}],
    }
    try:
        replay_live_action_tokens(
            "Hero 50bb Lj open 44 bb call\n"
            "4hQh2c bet 2.5 bb raise 8bb hero call", conflict)
        assert_true(False, "same actor cannot bet and immediately raise")
    except LiveReplayError as exc:
        assert_in("expected", str(exc))


def test_live_token_replay_completes_forced_hu_call_before_flop():
    from live_flow import replay_live_action_tokens

    raw = (
        "Eff 20bb Sb call hero bb r2.5 32o\n"
        "3d8d6h x x\n"
        "3s b4.5 call\n"
        "5s b6 all in fold"
    )
    tokenized = {
        "effective_bb": 20, "hero_position": "BB", "hero_hand": "32o",
        "preflop_actions": [
            {"actor": "SB", "action": "call"},
            {"actor": "HERO", "action": "raise", "size_bb": 2.5},
        ],
        "streets": [
            {"board_text": "3d8d6h", "actions": [
                {"action": "check"}, {"action": "check"}]},
            {"board_text": "3s", "actions": [
                {"action": "bet", "size_bb": 4.5}, {"action": "call"}]},
            {"board_text": "5s", "actions": [
                {"action": "bet", "size_bb": 6},
                {"action": "all_in"}, {"action": "fold"}]},
        ],
    }

    hand = replay_live_action_tokens(raw, tokenized)
    assert_eq(hand["preflop_actions"], "F-F-F-F-F-F-C-R2.5-C")
    forced = [row for row in hand["_parse_trace"]
              if row.get("resolution") == "forced_call_to_reach_flop"]
    assert_eq(forced, [{
        "street": "preflop", "actor": "SB", "action": "C",
        "resolution": "forced_call_to_reach_flop",
    }])


def test_live_token_replay_drops_only_uniquely_embedded_extra_flop():
    from live_flow import replay_live_action_tokens

    raw = (
        "Eff 70bb +1 raise sb call hero bb call Kh7h\n\n"
        "Jh5h7d x x b1.5 call r7 call foldJh6h3s "
        "x x b2 call r7 call fold\n\n"
        "6h pot 23bb, b8 call\n\n"
        "Tc pot 39bb, All in call\n\nWins JJ"
    )
    tokenized = {
        "effective_bb": 70, "hero_position": "BB", "hero_hand": "Kh7h",
        "preflop_actions": [
            {"actor": "UTG+1", "action": "raise", "source": "+1 raise"},
            {"actor": "SB", "action": "call", "source": "sb call"},
            {"actor": "HERO", "action": "call", "source": "hero bb call"},
        ],
        "streets": [
            {"board_text": "Jh5h7d", "actions": [
                {"action": "check"}, {"action": "check"},
                {"action": "bet", "size_bb": 1.5}, {"action": "call"},
                {"action": "raise", "size_bb": 7}, {"action": "call"},
                {"action": "fold"},
            ]},
            {"board_text": "Jh6h3s", "actions": [
                {"action": "check"}, {"action": "check"},
                {"action": "bet", "size_bb": 2}, {"action": "call"},
                {"action": "raise", "size_bb": 7}, {"action": "call"},
                {"action": "fold"},
            ]},
            {"board_text": "6h", "actions": [
                {"action": "bet", "size_bb": 8}, {"action": "call"},
            ]},
            {"board_text": "Tc", "actions": [
                {"action": "all_in"}, {"action": "call"},
            ]},
        ],
    }

    hand = replay_live_action_tokens(raw, tokenized)
    assert_eq([street.get("board") or street.get("card")
               for street in hand["streets"]], ["Jh5h7d", "6h", "Tc"])
    assert_in("移除黏入的額外街牌：Jh6h3s", hand["_repairs"])


def test_live_partial_multiway_street_is_valid_once_hero_folds():
    from live_flow import (find_ghost, hero_folded_postflop,
                           replay_live_action_tokens)

    raw = (
        "Eff 70bb UTG raise hero +1 call Ah9h btn call\n\n"
        "KdQd3c b3 fold"
    )
    tokenized = {
        "effective_bb": 70, "hero_position": "UTG+1", "hero_hand": "Ah9h",
        "preflop_actions": [
            {"actor": "UTG", "action": "raise"},
            {"actor": "HERO", "action": "call"},
            {"actor": "BTN", "action": "call"},
        ],
        "streets": [{"board_text": "KdQd3c", "actions": [
            {"action": "bet", "size_bb": 3},
            {"action": "fold"},
        ]}],
    }

    hand = replay_live_action_tokens(raw, tokenized)
    assert_eq(hand["streets"][0]["actions"], [
        {"position": "UTG", "action": "R3", "size": 3.0},
        {"position": "UTG+1", "action": "F"},
    ])
    assert_eq(find_ghost(hand), "BTN")
    assert_true(hero_folded_postflop(hand),
                "opponents' omitted action after Hero folds is irrelevant")


def test_live_token_replay_missing_postflop_size_is_flagged_not_invented():
    from live_flow import replay_live_action_tokens

    tokens = {
        "effective_bb": 30, "hero_position": "BB", "hero_hand": "AJo",
        "preflop_actions": [{"actor": "BTN", "action": "raise"},
                            {"actor": "HERO", "action": "call"}],
        "streets": [{"board_text": "K72r", "actions": [
            {"action": "check"}, {"action": "bet"}, {"action": "fold"}]}],
    }
    hand = replay_live_action_tokens(
        "Eff 30bb btn raise hero bb call AJo\nK72r x bet fold", tokens)
    assert_eq(hand["streets"][0]["actions"][1]["action"], "R")
    assert_true(any("size_missing" in flag for flag in hand["_parse_flags"]))


def test_live_parser_diff_compares_exact_sizes_and_emits_review_template():
    from live_parser_diff import field_summary, render_report

    old = {
        "players_at_table": 8, "effective_bb": 35,
        "hero_position": "BTN", "hero_hand": "78s",
        "preflop_actions": "F-F-F-F-R2-C-R7-F-F-C",
        "streets": [{"street": "flop", "board": "Ac5c6d", "actions": [
            {"position": "SB", "action": "R4"},
            {"position": "BTN", "action": "C"}]}],
    }
    new = json.loads(json.dumps(old))
    new["streets"][0]["actions"][0]["size"] = 4.0
    new["streets"][0]["actions"][0]["pot_fraction"] = 0.25
    new["_parse_trace"] = [{"source": "b4", "actor": "SB"}]
    assert_eq(field_summary(old, new), ["streets"])
    report = render_report([{
        "gtow_hand_id": "live:test", "raw_text": "Ac5c6d b4 call",
        "changed_fields": ["streets"], "old": old, "new": new,
    }], "gemini-3.6-flash")
    assert_in("VERDICT: [ ] OLD correct", report)
    assert_in("GOLD_JSON:", report)
    assert_in("TOKEN_TRACE:", report)
    assert_in('"pot_fraction": 0.25', report)


def test_live_process_batch_does_not_run_legacy_actor_repairs_after_replay():
    """Once token replay owns actor attribution, process_batch must persist
    that faithful parse instead of passing it through the old Gemini repair
    heuristics a second time."""
    import live_flow

    replayed = {
        "gametype": "MTTGeneral", "players_at_table": 8,
        "effective_bb": 35.0, "hero_position": "BTN", "hero_hand": "7s8s",
        "preflop_actions": "F-F-F-F-R2-C-R7-F-F-C",
        "streets": [{"street": "flop", "board": "Ac5c6d", "actions": [
            {"position": "SB", "action": "R4", "size": 4.0},
            {"position": "BTN", "action": "C"}]}],
        "_parse_trace": [{"source": "b4", "actor": "SB"}],
        "_parse_flags": [],
    }
    originals = (
        live_flow.parse_block, live_flow.grade_hand_with_escalation,
        live_flow.apply_raw_preflop_actions, live_flow.repair_hu_pot,
        live_flow.time.sleep,
    )
    legacy_called = []
    live_flow.parse_block = lambda _block: json.loads(json.dumps(replayed))
    live_flow.grade_hand_with_escalation = lambda _hand: (
        {}, set(), {"attempted": False})
    live_flow.apply_raw_preflop_actions = lambda *_args: legacy_called.append(
        "raw") or False
    live_flow.repair_hu_pot = lambda hand: legacy_called.append("hu") or hand
    live_flow.time.sleep = lambda _seconds: None
    try:
        result = live_flow.process_batch(
            "Eff 35bb Co raise hero btn call 7s8s sb raise 7bb co fold hero call\n"
            "Ac5c6d b4 call", date_str="2026-07-24", progress=lambda _x: None)
    finally:
        (live_flow.parse_block, live_flow.grade_hand_with_escalation,
         live_flow.apply_raw_preflop_actions, live_flow.repair_hu_pot,
         live_flow.time.sleep) = originals
    assert_eq(legacy_called, [])
    stored = json.loads(result["hands"][0]["hand_row"]["parsed_json"])
    assert_eq(stored["preflop_actions"], replayed["preflop_actions"])
    assert_eq(stored["_parse_trace"], replayed["_parse_trace"])


def test_live_process_batch_skips_solver_for_parse_uncertain_hand():
    import live_flow

    replayed = {
        "gametype": "MTTGeneral", "players_at_table": 8,
        "effective_bb": 30.0, "hero_position": "BB", "hero_hand": "AJo",
        "preflop_actions": "F-F-F-F-F-R2-F-C",
        "streets": [{"street": "flop", "board": "Kc7d2h", "actions": [
            {"position": "BB", "action": "X"},
            {"position": "BTN", "action": "R"},
            {"position": "BB", "action": "F"}]}],
        "_parse_trace": [{"source": "bet", "actor": "BTN"}],
        "_parse_flags": ["street1:BTN:size_missing"],
    }
    originals = (
        live_flow.parse_block, live_flow.grade_hand_with_escalation,
        live_flow.time.sleep,
    )
    live_flow.parse_block = lambda _block: json.loads(json.dumps(replayed))
    live_flow.grade_hand_with_escalation = lambda _hand: (
        (_ for _ in ()).throw(AssertionError("solver must not run")))
    live_flow.time.sleep = lambda _seconds: None
    try:
        result = live_flow.process_batch(
            "Eff 30bb btn raise hero bb call AJo\nK72r x bet fold",
            date_str="2026-07-24", progress=lambda _x: None)
    finally:
        (live_flow.parse_block, live_flow.grade_hand_with_escalation,
         live_flow.time.sleep) = originals
    assert_true(result["hands"][0]["ok"])
    assert_true(all(row["excluded"]
                    for row in result["hands"][0]["dec_rows"]))
    assert_true(all(dec["ungraded_reason"] == "parse_uncertain"
                    for dec in result["hands"][0]["decisions"]))
    html = live_flow.render_session_page(result)[0]
    assert_in("· ❓", html)
    assert_in("解析資訊不足，未納入評分", html)


def test_live_process_batch_attempts_solver_for_unsized_preflop_raise():
    """A preflop-only missing size may resolve to GTOW's unique raise branch.
    Attempt grading, but keep every resulting row excluded from statistics."""
    import live_flow

    replayed = {
        "gametype": "MTTGeneral", "players_at_table": 8,
        "effective_bb": 100.0, "hero_position": "SB", "hero_hand": "Ah6h",
        "preflop_actions": "F-F-F-F-R2-C-R-F-F-C",
        "streets": [{"street": "flop", "board": "Kc2cJs", "actions": [
            {"position": "SB", "action": "R", "pot_fraction": 0.25},
            {"position": "BTN", "action": "C"}]}],
        "_parse_trace": [{"source": "hero bet 1/4", "actor": "SB"}],
        "_parse_flags": ["preflop:SB:size_missing"],
    }
    originals = (
        live_flow.parse_block, live_flow.grade_hand_with_escalation,
        live_flow.time.sleep,
    )
    calls = []
    live_flow.parse_block = lambda _block: json.loads(json.dumps(replayed))
    live_flow.grade_hand_with_escalation = lambda hand: (
        calls.append(hand) or ({}, set(), {"attempted": False}))
    live_flow.time.sleep = lambda _seconds: None
    try:
        result = live_flow.process_batch(
            "Eff 100bb co raise btn call hero sb 3b Ah6h co fold btn call\n"
            "Kc2cJs hero bet 1/4 btn call",
            date_str="2026-07-25", progress=lambda _x: None)
    finally:
        (live_flow.parse_block, live_flow.grade_hand_with_escalation,
         live_flow.time.sleep) = originals
    assert_eq(len(calls), 1)
    assert_true(result["hands"][0]["ok"])
    assert_true(all(row["excluded"]
                    for row in result["hands"][0]["dec_rows"]))


def test_live_process_batch_grades_independent_hands_in_parallel(monkeypatch):
    import threading
    import time
    from types import SimpleNamespace
    import gto_credentials
    import live_flow

    active = 0
    peak = 0
    lock = threading.Lock()

    def fake_grade(_hand):
        nonlocal active, peak
        with lock:
            active += 1
            peak = max(peak, active)
        time.sleep(0.05)
        with lock:
            active -= 1
        return {}, set(), {"attempted": False}

    monkeypatch.setenv("GTOW_USER_ID", "42")
    monkeypatch.setenv("LIVE_GRADE_WORKERS", "3")
    monkeypatch.setattr(
        gto_credentials, "request_credentials",
        lambda **_kwargs: SimpleNamespace(
            access_token="access", client_id="client", user_id=42))
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation", fake_grade)

    text = "\n".join([
        "Eff 8bb btn r2 hero sb fold Q9s",
        "Eff 5bb hero hj all in JTo",
        "Eff 10bb hero co raise AKo bb fold",
    ])
    result = live_flow.process_batch(text, "2026-08-21", progress=lambda _msg: None)

    assert_true(peak >= 2, f"expected concurrent grading, peak={peak}")
    assert_eq([hand["idx"] for hand in result["hands"]], [1, 2, 3])
    assert_eq([hand["raw"] for hand in result["hands"]], text.splitlines())
    monkeypatch.setenv("LIVE_GRADE_WORKERS", "1")
    sequential = live_flow.process_batch(
        text, "2026-08-21", progress=lambda _msg: None)
    assert_eq(result["totals"], sequential["totals"])
    assert_eq([hand["hand_id"] for hand in result["hands"]],
              [hand["hand_id"] for hand in sequential["hands"]])


def test_live_simple_preflop_fallback_parses_terse_fold_row():
    """Single-line live rows like 'Co 15.5bb fold a5o' do not need LLM
    inference; parse them deterministically if Gemini abstains/fails."""
    from live_flow import parse_simple_preflop_block
    hand = parse_simple_preflop_block("Co 15.5bb fold a5o")
    assert_true(hand is not None)
    assert_eq(hand["hero_position"], "CO")
    assert_eq(hand["effective_bb"], 15.5)
    assert_eq(hand["hero_hand"], "A5o")
    assert_eq(hand["preflop_actions"], "F-F-F-F-F-F-F-F")


def test_live_simple_preflop_fallback_parses_multiaction_allin_row():
    """Regression for failed Hand 5: Gemini returned only six preflop tokens
    for ``hero HJ open / CO 3bet / hero jam``.  The deterministic fallback
    pads skipped seats and appends hero's continuation all-in."""
    from live_flow import parse_simple_preflop_block
    from hand_validator import validate_hand

    hand = parse_simple_preflop_block(
        "Eff 25bb hero hj raise qq co raise 6bb hero all in")
    assert_true(hand is not None)
    assert_eq(hand["hero_position"], "HJ")
    assert_eq(hand["hero_hand"], "QQ")
    assert_eq(hand["preflop_actions"], "F-F-F-R2-R6-F-F-F-AI25")
    assert_true(validate_hand(hand).ok)

    # ``all in 55`` means hero has pocket fives, not a 55bb jam.
    hand2 = parse_simple_preflop_block(
        "Eff 14bb Hj raise hero co all in 55 hj fold")
    assert_true(hand2 is not None)
    assert_eq(hand2["hero_position"], "CO")
    assert_eq(hand2["hero_hand"], "55")
    assert_eq(hand2["preflop_actions"], "F-F-F-R2-AI14-F-F-F-F")
    assert_true(validate_hand(hand2).ok)


@pytest.mark.parametrize('actor', ['hero', 'hefo'])
def test_reported_h5_review_reaches_final_preflop_jam(actor, monkeypatch):
    """H5: the second UTG+1 decision must be preserved and linked after LJ's 3bet."""
    from datetime import datetime, timezone
    from urllib.parse import parse_qs, urlparse
    from live_flow import build_hand_rows, parse_simple_preflop_block
    from gtow_solution_url import build_last_hero_hand_url
    from hand_validator import validate_hand

    raw = f'Eff 50bb hero +1 r2 AKo lj r6 {actor} all in'
    hand = parse_simple_preflop_block(raw)
    assert hand is not None
    assert_eq(hand['hero_position'], 'UTG+1')
    assert_eq(hand['hero_hand'], 'AKo')
    assert_eq(hand['preflop_actions'], 'F-R2-R6-F-F-F-F-F-AI50')
    assert_true(validate_hand(hand).ok)

    _row, decisions = build_hand_rows(
        hand, 'live:h5', datetime(2026, 11, 28, tzinfo=timezone.utc), raw,
        {('preflop', 0): {'hero_action': 'R2', 'gto_action': 'R2',
                          'hero_freq': 1, 'gto_freq': 1, 'ev_loss': 0},
         ('preflop', 1): {'hero_action': 'AI50', 'gto_action': 'C',
                          'hero_freq': 0, 'gto_freq': 1}})
    assert_eq([d['decision_idx'] for d in decisions], [0, 1])
    assert_true(decisions[1]['excluded'])
    assert_in('no_ev', decisions[1]['approx_flags'])

    def resolver(_hand, _street, index):
        return {'preflop_actions': ('F' if index == 0 else
                                    'F-R2-R6-F-F-F-F-F'),
                'history_spot': 1 if index == 0 else 8,
                'depth': 50.125, 'gametype': 'MTTGeneral'}

    url = build_last_hero_hand_url(hand, decisions, _resolver=resolver)
    assert_eq(parse_qs(urlparse(url).query)['preflop_actions'],
              ['F-R2-R6-F-F-F-F-F'])
    db_decisions = [dict(d) for d in decisions]
    db_decisions[1]['approx_flags'] = json.dumps(db_decisions[1]['approx_flags'])
    assert_eq(parse_qs(urlparse(build_last_hero_hand_url(
        hand, db_decisions, _resolver=resolver)).query)['preflop_actions'],
              ['F-R2-R6-F-F-F-F-F'])
    no_node = [dict(d) for d in decisions]
    no_node[1]['approx_flags'] = ['unsolved:no_solution']
    assert_eq(parse_qs(urlparse(build_last_hero_hand_url(
        hand, no_node, _resolver=resolver)).query)['preflop_actions'], ['F'])

    import live_flow
    import gtow_action_resolver
    monkeypatch.setattr(gtow_action_resolver, 'resolve_actions_for_deviation', resolver)
    monkeypatch.setattr(live_flow, 'grade_hand_with_escalation', lambda _hand: ({
        ('preflop', 0): {'hero_action': 'R2', 'gto_action': 'R2',
                         'hero_freq': 1, 'gto_freq': 1, 'ev_loss': 0},
        ('preflop', 1): {'hero_action': 'AI50', 'gto_action': 'C',
                         'hero_freq': 0, 'gto_freq': 1},
    }, set(), {}))
    entry = live_flow.process_batch(raw, '2026-11-28', progress=lambda _msg: None)['hands'][0]
    assert_eq([d['idx'] for d in entry['decisions']], [0, 1])
    assert_eq(parse_qs(urlparse(entry['review_url']).query)['preflop_actions'],
              ['F-R2-R6-F-F-F-F-F'])


def test_reported_h5_allin_is_in_mix_without_next_actions(monkeypatch):
    """The reported H5 jam is 85% in GTOW even when next-actions is unavailable."""
    import hh_deviation_check as checker
    import gtow_solution_url
    import live_flow

    idx = checker.HAND_TO_169['AKo']
    def solution(actions, *, with_evs=False):
        rows = []
        for code, frequency, allin in actions:
            strategy = [0.0] * 169
            strategy[idx] = frequency
            row = {'action': {'code': code, 'betsize': '50' if allin else '2',
                              'allin': allin, 'display_name': 'RAISE'},
                   'strategy': strategy}
            if with_evs:
                evs = [0.0] * 169
                evs[idx] = 2.0 if code in {'R2', 'RAI'} else 0.0
                row['evs'] = evs
            rows.append(row)
        return {'players_info': [{'player': {'position': 'UTG+1'},
                                  'range': [1.0] * 169}],
                'action_solutions': rows}

    def no_next_actions(**_kwargs):
        raise RuntimeError('next-actions unavailable')

    def get_solution(**kwargs):
        prefix = kwargs.get('preflop_actions') or ''
        if prefix == 'F':
            return solution([('F', 0, False), ('R2', 1, False)], with_evs=True)
        if prefix == 'F-R2-R6-F-F-F-F-F':
            return solution([('F', 0.15, False), ('RAI', 0.85, True)],
                            with_evs=True)
        return None

    monkeypatch.setattr(checker, 'get_next_actions', no_next_actions)
    monkeypatch.setattr(checker, 'get_spot_solution', get_solution)
    monkeypatch.setattr(gtow_solution_url, 'build_last_hero_hand_url',
                        lambda *_args, **_kwargs: 'https://example.com/h5')
    result = live_flow.process_batch(
        'Eff 50bb hero +1 r2 AKo lj r6 hefo all in', '2026-11-28',
        progress=lambda _message: None)
    hand = result['hands'][0]
    assert hand['ok']
    assert_eq(hand['dec_rows'][1]['taken_code'], 'RAI')
    assert_eq(hand['dec_rows'][1]['taken_freq'], 0.85)
    assert_eq(hand['dec_rows'][1]['ev_loss_bb'], 0.0)
    assert_true(not hand['dec_rows'][1]['excluded'])
    assert_eq(hand['decisions'][1]['gto_freq'], 0.85)
    html, _prev, _next = live_flow.render_session_page(result)
    assert_in('Hand 1</b> · UTG+1 AKo · 50bb · 3B Pot · ✅', html)
    assert_in('preflop 實際動作：RAISE 2bb → All-in 50bb', html)
    assert_not_in('此動作不在這手牌的 solver 策略中', html)


def test_live_simple_preflop_spaced_eff_bb_does_not_create_phantom_bb_action():
    """Regression: the unit in ``Eff 5 bb`` is not a BB actor.

    The phantom actor used to turn LJ shove / hero BB fold into
    ``BB shove / LJ shove / BB fold``, which queried a nonexistent solver node.
    """
    from live_flow import parse_simple_preflop_block
    from hand_validator import validate_hand

    hand = parse_simple_preflop_block(
        "Eff 5 bb Lj all in hero bb fold q7o")

    assert_true(hand is not None)
    assert_eq(hand["hero_position"], "BB")
    assert_eq(hand["effective_bb"], 5.0)
    assert_eq(hand["hero_hand"], "Q7o")
    assert_eq(hand["preflop_actions"], "F-F-AI5-F-F-F-F-F")
    assert_true(validate_hand(hand).ok)

    actor = parse_simple_preflop_block(
        "Eff 5bb Lj raise 2 hero BB fold q7o")
    assert_eq(actor["preflop_actions"], "F-F-R2-F-F-F-F-F")


def test_live_simple_preflop_fallback_parses_compact_squeeze_raise():
    """Regression: ``bb r6`` is a compact raise-to-6 token, not an unknown
    action.  Preserve the squeeze and hero's continuation fold so Hand 11
    reaches the real CO-vs-squeeze solver node instead of being labelled SRP.
    """
    from live_flow import parse_simple_preflop_block
    from hand_validator import validate_hand
    from spot_categorizer import compute_pot_type_from_preflop

    hand = parse_simple_preflop_block(
        "Eff 22bb hero co open 55 btn call bb r6 hero fold")

    assert_true(hand is not None)
    assert_eq(hand["hero_position"], "CO")
    assert_eq(hand["hero_hand"], "55")
    assert_eq(hand["preflop_actions"], "F-F-F-F-R2-C-F-R6-F")
    assert_eq(
        compute_pot_type_from_preflop(hand["preflop_actions"], 8),
        "squeezed",
    )
    assert_true(validate_hand(hand).ok)


def test_live_card_literal_repair_preserves_class_and_rejects_duplicates():
    """Class-only live notes stay class-only (no false exact combo), but exact
    raw duplicates are refused instead of silently reaching the solver."""
    from live_flow import repair_card_literals_from_block
    class_block = "Eff 22bb hero sb r3 AJo bb c\nK36rainbow b2 c\nK x x"
    parsed = {
        "players_at_table": 8, "effective_bb": 22,
        "hero_position": "SB", "hero_hand": "AhJd",
        "preflop_actions": "F-F-F-F-F-F-R3-C",
        "streets": [
            {"board": "Qh3d6s", "actions": [
                {"position": "SB", "action": "R2", "size": 2}, {"position": "BB", "action": "C"}]},
            {"card": "Qd", "actions": [
                {"position": "SB", "action": "X"}, {"position": "BB", "action": "X"}]},
        ],
    }
    fixed, _ = repair_card_literals_from_block(class_block, parsed)
    assert_true(fixed is not None)
    assert_eq(fixed["hero_hand"], "AJo")
    assert_eq(fixed["streets"][0]["board"][0::2], "K36")
    assert_eq(fixed["streets"][1]["card"][0], "K")

    dup, dup_notes = repair_card_literals_from_block(
        "Eff 50bb hero bb Qd7d call\nQd9h3c x x",
        dict(parsed, hero_hand="Qd7d", streets=[{"board": "Qd9h3c", "actions": []}]),
    )
    assert_true(dup is None)
    assert_true(dup_notes)   # refusal always says why (surfaced in the report)


def test_live_card_literal_repair_accepts_street_labels_and_comments():
    """Owner live notes may include Markdown quote coaching comments and
    street labels. Comments are ignored; 'Flop 8s3s2d' still locks the board."""
    from live_flow import repair_card_literals_from_block, split_batch
    text = ("### TMT 前哨 Day 2\n"
            "Eff 17bb lj raise hero bb call 54o\n"
            "Flop 8s3s2d x lj b1.5 hero raise 5 lj c\n"
            "8d hero all in 10bb Lj fold\n"
            "> Turn should bet 20%?\n"
            "Eff20bb Ac8c Lj open bb call\n"
            "9c9s5c x b1.5 c")
    blocks = split_batch(text)
    assert_eq(len(blocks), 2)
    assert_true(">" not in blocks[0] and "###" not in blocks[0])
    fixed, _ = repair_card_literals_from_block(blocks[0], {
        "players_at_table": 8, "effective_bb": 17,
        "hero_position": "BB", "hero_hand": "65o",
        "preflop_actions": "F-F-R2-F-F-F-F-C",
        "streets": [{"board": "9c4d2h", "actions": []}, {"card": "7d", "actions": []}],
    })
    assert_true(fixed is not None)
    assert_eq(fixed["hero_hand"], "54o")
    assert_eq(fixed["streets"][0]["board"], "8s3s2d")
    assert_eq(fixed["streets"][1]["card"], "8d")


def test_live_card_literal_repair_accepts_mixed_suited_flop_token():
    """Flops like 6c4c3 / 4hQh2 mix exact-suit cards with a rank-only card.
    They must still count as the flop literal; otherwise turn/river hints shift
    and create duplicate-card validation failures."""
    from live_flow import repair_card_literals_from_block
    block = ("Eff 30bb Lj raise hj call hero bb call 6s5d\n"
             "6c4c3 x lj bet 4bb hero raise 9bb lj call\n"
             "Ad pot 25bb, x lj bet 10bb hero call\n"
             "Jh x x")
    parsed = {
        "players_at_table": 8, "effective_bb": 30,
        "hero_position": "BB", "hero_hand": "6s5d",
        "preflop_actions": "F-F-R2-C-F-F-F-C",
        "streets": [
            {"card": "Ad", "actions": []},
            {"card": "Jh", "actions": []},
            {"card": "Jh", "actions": []},
        ],
    }
    fixed, _ = repair_card_literals_from_block(block, parsed)
    assert_true(fixed is not None)
    assert_eq(fixed["streets"][0]["board"][0:4], "6c4c")
    assert_eq(fixed["streets"][0]["board"][4], "3")
    assert_eq(fixed["streets"][1]["card"], "Ad")
    assert_eq(fixed["streets"][2]["card"], "Jh")


def test_live_walk_spots_from_parsed():
    """Text-parsed hands classify onto the SAME leaves as the online walker
    (cross-source aggregation), incl. the fully-limped pot -> 'limp'."""
    from spot_taxonomy import walk_spots_from_parsed
    spots = list(walk_spots_from_parsed(_LIVE_HAND1))
    assert_eq([s["leaf"] for s in spots], [
        "BB_vsOpen_EP",
        "flop:SRP:BBvEP:OOP:first_to_act",
        "turn:SRP:BBvEP:OOP:[x-x]:first_to_act",
        "river:SRP:BBvEP:OOP:[x-x|b-c]:first_to_act",
        "river:SRP:BBvEP:OOP:[x-x|b-c]:vs_bet",
    ])
    assert_eq(spots[2]["hero_action_raw"], "R3")
    assert_eq(spots[2]["hero_size"], 3)
    assert_eq(spots[0]["tags"]["depth_band"], "40plus")
    # SB completes, BB checks -> limp pot leaf (matches GTOW 'limp' pot type)
    limp = {"players_at_table": 8, "effective_bb": 50, "hero_position": "SB",
            "hero_hand": "76o", "preflop_actions": "F-F-F-F-F-F-C-X",
            "streets": [{"board": "Qc7d2h", "actions": [
                {"position": "SB", "action": "X"}, {"position": "BB", "action": "X"}]}]}
    ls = list(walk_spots_from_parsed(limp))
    assert_eq(ls[1]["leaf"], "flop:limp:SBvBB:OOP:first_to_act")
    assert_true(ls[1]["limp_origin"])


def test_live_multiway_limp_pot_is_not_recast_as_srp(monkeypatch):
    """Session 19 Hand 7: LJ limp, BTN call, BB check stays a limp pot."""
    from datetime import datetime, timezone
    import hh_deviation_check
    import live_flow

    block = ("Eff 20bb Lj call hero btn call Jd9c bb x\n"
             "7hThJs x b3 call fold\n"
             "2s x b3 call\n"
             "8s x all in fold")
    monkeypatch.setenv("GEMINI_API_KEY", "test")
    hand = live_flow.parse_block(block)
    assert_eq(hand["preflop_actions"], "F-F-C-F-F-C-F-X")

    monkeypatch.setattr(hh_deviation_check, "check_hand", lambda *_a, **_k: [])
    devmap = live_flow.grade_hand(hand)
    assert_true(hand.get("_multiway_unresolved"))
    assert_true(not hand.get("_multiway_projection"))

    hand_row, decisions = live_flow.build_hand_rows(
        hand, "live:2026-08-30:7828caa1d5",
        datetime(2026, 8, 30, tzinfo=timezone.utc), block, devmap)
    assert_eq(hand_row["pot_type"], "limp")
    postflop = [row for row in decisions if row["street"] != "preflop"]
    assert_true(postflop)
    assert_true(all(row["limp_origin"] for row in postflop))
    assert_true(all(row["pot_type"] == "limp" for row in postflop))

    result = {"totals": {"hands": 1, "decisions": len(decisions)}, "queue": [],
              "hands": [{"idx": 7, "ok": True, "hand_row": hand_row,
                         "decisions": [{"street": "flop", "idx": 0,
                                        "ev_loss": None, "severity": "❓",
                                        "discarded": False,
                                        "ungraded_reason": "multiway_unresolved"}]}]}
    html, _prev, _next = live_flow.render_session_page(result, 0)
    assert_in("limp", html)
    assert_not_in("翻後簡化", html)


def test_live_hand_9_bb_q9o_is_iso_pot():
    """SB completes, BB raises to 4bb, SB calls: Hand 9 is an ISO pot."""
    from datetime import datetime, timezone
    from live_flow import build_hand_rows, render_session_page
    from spot_taxonomy import walk_spots_from_parsed

    raw = "Eff 100bb Sb call hero bb Qh9c r4 sb call\n7d3s4h b5 fold"
    hand = {
        "players_at_table": 8, "effective_bb": 100,
        "hero_position": "BB", "hero_hand": "Qh9c",
        "preflop_actions": "F-F-F-F-F-F-C-R4-C",
        "streets": [{"board": "7d3s4h", "actions": [
            {"position": "SB", "action": "R5", "size": 5},
            {"position": "BB", "action": "F"}]}],
    }
    spots = list(walk_spots_from_parsed(hand))
    flop = next(spot for spot in spots if spot["street"] == "flop")
    assert_eq(flop["pot_type"], "iso")
    assert_eq(flop["leaf"], "flop:iso:BBvSB:IP:vs_bet")
    assert_true(flop["limp_origin"])

    hand_row, decisions = build_hand_rows(
        hand, "live:2026-10-23:0f4cb64d66",
        datetime(2026, 10, 23, tzinfo=timezone.utc), raw, {})
    assert_eq(hand_row["pot_type"], "iso")
    assert_eq(next(d for d in decisions if d["street"] == "flop")["pot_type"], "iso")
    result = {"totals": {"hands": 1, "decisions": len(decisions)},
              "queue": [], "hands": [{"idx": 9, "ok": True,
                                      "hand_row": hand_row, "decisions": []}]}
    html, _prev, _next = render_session_page(result, 0)
    assert_in("Hand 9</b> · BB Q9o · 100bb · ISO pot", html)


def test_live_repair_hu_pot_and_ghost():
    """Deterministic parse repairs: phantom checks on folded seats stripped,
    ghost caller folded + missing continuation call appended, HU street
    positions reassigned by alternation; find_ghost flags what repair can't fix."""
    from live_flow import repair_hu_pot, find_ghost
    # hand-5 failure shape: '+1 raise, hero CO 3bets, +1 calls' parsed as a BTN
    # cold-call + phantom SB/BB checks postflop
    bad = {"players_at_table": 8, "effective_bb": 30, "hero_position": "CO",
           "hero_hand": "A9o", "preflop_actions": "F-R2-F-F-R5.5-C-F-F",
           "streets": [
               {"board": "Jc9d7h", "actions": [
                   {"position": "SB", "action": "X"}, {"position": "BB", "action": "X"},
                   {"position": "UTG+1", "action": "X"}, {"position": "CO", "action": "X"}]},
               {"card": "5c", "actions": [
                   {"position": "SB", "action": "X"},
                   {"position": "UTG+1", "action": "X"},
                   {"position": "CO", "action": "R4", "size": 4},
                   {"position": "UTG+1", "action": "C"}]},
           ]}
    fixed = repair_hu_pot(bad)
    assert_eq(fixed["preflop_actions"], "F-R2-F-F-R5.5-F-F-F-C")  # ghost BTN folded, UTG+1 cont-call added
    assert_eq(fixed["preflop_actions_for_pot"],
              "F-R2-F-F-R5.5-C-F-F")  # real/raw contributions survive HU repair
    assert_eq([(a["position"], a["action"]) for a in fixed["streets"][0]["actions"]],
              [("UTG+1", "X"), ("CO", "X")])                       # phantoms stripped + alternation
    assert_true(find_ghost(fixed) is None)
    # a live raiser absent postflop that repair can't re-seat -> ghost flagged
    ghost = {"players_at_table": 8, "effective_bb": 30, "hero_position": "CO",
             "hero_hand": "A9o", "preflop_actions": "F-R2-F-F-R5.5-F-F-C",
             "streets": [{"board": "Jc9d7h", "actions": [
                 {"position": "BB", "action": "X"}, {"position": "CO", "action": "X"}]}]}
    assert_eq(find_ghost(ghost), "UTG+1")


def test_live_repair_hu_pot_continuation_ghost_call():
    """3bet HU shorthand: CO opens, BTN calls, hero SB 3bets, CO folds,
    BTN calls. Gemini can put the post-3bet call on CO, leaving CO as a
    postflop ghost and omitting BTN's continuation call. In a HU pot both
    fixes are forced by the known actors (same determinism contract as the
    round-1 ghost-caller fold), and the change is surfaced as an explicit
    auto-correction marker."""
    from live_flow import repair_hu_pot, find_ghost
    bad = {"players_at_table": 8, "effective_bb": 100, "hero_position": "SB",
           "hero_hand": "Ah6h",
           "preflop_actions": "F-F-F-F-R2-C-R10-F-C",
           "streets": [
               {"board": "Kc2cJs", "actions": [
                   {"position": "SB", "action": "R2.5", "size": 2.5},
                   {"position": "BTN", "action": "C"}]},
               {"card": "7d", "actions": [
                   {"position": "SB", "action": "X"},
                   {"position": "BTN", "action": "R7.5", "size": 7.5},
                   {"position": "SB", "action": "F"}]},
           ]}
    fixed = repair_hu_pot(bad)
    assert_eq(fixed["preflop_actions"], "F-F-F-F-R2-C-R10-F-F-C")
    assert_true(find_ghost(fixed) is None)


def test_live_threeway_raw_line_preserves_real_pot_contributors():
    """A genuine HJ cold-call is folded out of the HU solver history but its
    2bb contribution remains available for percentage-based Trainer sizing.
    """
    from live_flow import preflop_actions_for_pot_from_raw, repair_hu_pot

    raw = ("Eff 30bb Lj raise hj call hero bb call 6s5d\n"
           "6c4c3 x lj bet 4bb hero raise 9bb lj call\n"
           "Ad pot 25bb, x lj bet 10bb hero call\nJh x x")
    hand = {
        "players_at_table": 8, "effective_bb": 30,
        "hero_position": "BB", "hero_hand": "6s5d",
        "preflop_actions": "F-F-R2-C-F-F-F-C",
        "streets": [{"board": "6c4c3d", "actions": [
            {"position": "BB", "action": "X"},
            {"position": "LJ", "action": "R4", "size": 4},
            {"position": "BB", "action": "R9", "size": 9},
            {"position": "LJ", "action": "C"},
        ]}],
    }
    hand["preflop_actions_for_pot"] = preflop_actions_for_pot_from_raw(raw, hand)
    fixed = repair_hu_pot(hand)

    assert_eq(fixed["preflop_actions"], "F-F-R2-F-F-F-F-C")
    assert_eq(fixed["preflop_actions_for_pot"], "F-F-R2-C-F-F-F-C")


def test_live_multiway_postflop_projects_to_deterministic_hu_pair():
    """Observed 7/25 session: keep exact multiway preflop grading, but project
    postflop onto the two players who reach the meaningful HU continuation."""
    from live_flow import project_multiway_postflop

    cases = [
        ({
            "players_at_table": 8, "effective_bb": 70,
            "hero_position": "BB", "hero_hand": "Kh7h",
            "preflop_actions": "F-R2-F-F-F-F-C-C",
            "streets": [
                {"board": "Jh5h7d", "actions": [
                    {"position": "SB", "action": "X"},
                    {"position": "BB", "action": "X"},
                    {"position": "UTG+1", "action": "R1.5", "size": 1.5},
                    {"position": "SB", "action": "C"},
                    {"position": "BB", "action": "R7", "size": 7},
                    {"position": "UTG+1", "action": "C"},
                    {"position": "SB", "action": "F"},
                ]},
            ],
        }, "F-R2-F-F-F-F-F-C", ["UTG+1", "BB"]),
        ({
            "players_at_table": 8, "effective_bb": 70,
            "hero_position": "UTG+1", "hero_hand": "Ah9h",
            "preflop_actions": "R2-C-F-F-F-C-F-F",
            "streets": [{"board": "KdQd3c", "actions": [
                {"position": "UTG", "action": "R3", "size": 3},
                {"position": "UTG+1", "action": "F"},
            ]}],
        }, "R2-C-F-F-F-F-F-F", ["UTG", "UTG+1"]),
        ({
            "players_at_table": 8, "effective_bb": 60,
            "hero_position": "UTG", "hero_hand": "Tc9c",
            "preflop_actions": "R2-F-F-F-C-C-F-C",
            "streets": [
                {"board": "JcJd6h", "actions": [
                    {"position": "BB", "action": "X"},
                    {"position": "UTG", "action": "X"},
                    {"position": "CO", "action": "X"},
                    {"position": "BTN", "action": "X"},
                ]},
                {"card": "7s", "actions": [
                    {"position": "BB", "action": "X"},
                    {"position": "UTG", "action": "R3", "size": 3},
                    {"position": "CO", "action": "F"},
                    {"position": "BTN", "action": "F"},
                    {"position": "BB", "action": "C"},
                ]},
            ],
        }, "R2-F-F-F-F-F-F-C", ["UTG", "BB"]),
    ]

    for hand, expected_preflop, expected_positions in cases:
        projected, meta, reason = project_multiway_postflop(copy.deepcopy(hand))
        assert_true(projected is not None)
        assert_true(reason is None)
        assert_eq(projected["preflop_actions"], expected_preflop)
        assert_eq(meta["positions"], expected_positions)
        assert_eq(meta["label"], " vs ".join(expected_positions))
        actors = {
            action["position"]
            for street in projected["streets"]
            for action in street["actions"]
        }
        assert_true(actors <= set(expected_positions))
        if expected_positions == ["UTG+1", "BB"]:
            bb_raise = projected["streets"][0]["actions"][2]
            assert_eq(bb_raise["position"], "BB")
            assert_true(
                abs(bb_raise["pot_fraction"] - (5.5 / 11.5)) < 1e-9,
                "raise-to 7bb is a 5.5bb increment over the 11.5bb call pot")

    unresolved = {
        "players_at_table": 8, "effective_bb": 60,
        "hero_position": "UTG", "hero_hand": "Tc9c",
        "preflop_actions": "R2-F-F-F-C-C-F-C",
        "streets": [{"board": "JcJd6h", "actions": [
            {"position": "BB", "action": "X"},
            {"position": "UTG", "action": "X"},
            {"position": "CO", "action": "X"},
            {"position": "BTN", "action": "X"},
        ]}],
    }
    projected, meta, reason = project_multiway_postflop(unresolved)
    assert_true(projected is None and meta is None)
    assert_eq(reason, "multiway_unresolved")


def test_live_multiway_hero_fold_facing_bet_projects_to_aggressor():
    """Hand 18: after a three-way flop checks around, SB checks the turn,
    BB bets and hero BTN folds.  The exact node is multiway, but hero's
    decision is attributable to BB's bet and can be honestly recast as
    BB-vs-BTN while preserving the real three-way pot for sizing.
    """
    from live_flow import project_multiway_postflop

    hand = {
        "players_at_table": 8,
        "effective_bb": 40,
        "hero_position": "BTN",
        "hero_hand": "Ah2c",
        "preflop_actions": "F-F-F-F-F-R2-C-C",
        "streets": [
            {"board": "9s6s7h", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "X"},
                {"position": "BTN", "action": "X"},
            ]},
            {"card": "3h", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R4", "size": 4},
                {"position": "BTN", "action": "F"},
            ]},
        ],
    }

    projected, meta, reason = project_multiway_postflop(hand)

    assert_true(projected is not None)
    assert_true(reason is None)
    assert_eq(projected["preflop_actions"], "F-F-F-F-F-R2-F-C")
    assert_eq(projected["preflop_actions_for_pot"], "F-F-F-F-F-R2-C-C")
    assert_eq(meta["positions"], ["BTN", "BB"])
    assert_in("多人底池", meta["note"])
    assert_eq(
        projected["streets"],
        [
            {"board": "9s6s7h", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "BTN", "action": "X"},
            ]},
            {"card": "3h", "actions": [
                {"position": "BB", "action": "R4", "size": 4,
                 "pot_fraction": 4 / 7},
                {"position": "BTN", "action": "F"},
            ]},
        ],
    )


def test_live_multiway_grading_keeps_exact_preflop_and_uses_hu_postflop():
    """The projection must not replace BB's exact squeeze-facing preflop node."""
    import hh_deviation_check
    from live_flow import grade_hand

    hand = {
        "players_at_table": 8, "effective_bb": 70,
        "hero_position": "BB", "hero_hand": "Kh7h",
        "preflop_actions": "F-R2-F-F-F-F-C-C",
        "streets": [{"board": "Jh5h7d", "actions": [
            {"position": "SB", "action": "X"},
            {"position": "BB", "action": "X"},
            {"position": "UTG+1", "action": "R1.5", "size": 1.5},
            {"position": "SB", "action": "C"},
            {"position": "BB", "action": "R7", "size": 7},
            {"position": "UTG+1", "action": "C"},
            {"position": "SB", "action": "F"},
        ]}],
    }
    calls = []
    original = hh_deviation_check.check_hand

    def fake_check(candidate, emit_ungraded=False):
        calls.append(copy.deepcopy(candidate))
        if not candidate.get("streets"):
            return [{"street": "preflop", "source": "exact_multiway"}]
        return [
            {"street": "preflop", "source": "projected_preflop"},
            {"street": "flop", "source": "projected_postflop"},
        ]

    hh_deviation_check.check_hand = fake_check
    try:
        devmap = grade_hand(hand)
    finally:
        hh_deviation_check.check_hand = original

    assert_eq(devmap[("preflop", 0)]["source"], "exact_multiway")
    assert_eq(devmap[("flop", 0)]["source"], "projected_postflop")
    assert_eq(calls[0]["preflop_actions"], "F-R2-F-F-F-F-C-C")
    assert_eq(calls[0]["streets"], [])
    assert_eq(calls[1]["preflop_actions"], "F-R2-F-F-F-F-F-C")
    assert_eq(hand["_multiway_projection"]["label"], "UTG+1 vs BB")


def test_live_hu_grading_uses_real_pot_fraction_like_review_link():
    """Session 19 Hand 9: grader and GTOW review URL must snap the river bet
    from the same 2/7-pot signal instead of absolute bb on different trees."""
    import hh_deviation_check
    from live_flow import grade_hand

    hand = {
        "players_at_table": 8, "effective_bb": 25,
        "hero_position": "BB", "hero_hand": "Ts9h",
        "preflop_actions": "F-F-F-F-F-F-R2-C",
        "streets": [
            {"board": "Qc9cJs", "actions": [
                {"position": "SB", "action": "R1", "size": 1.0},
                {"position": "BB", "action": "C"}]},
            {"card": "6d", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "X"}]},
            {"card": "9s", "actions": [
                {"position": "SB", "action": "R2", "size": 2.0},
                {"position": "BB", "action": "R5", "size": 5.0},
                {"position": "SB", "action": "F"}]},
        ],
    }
    captured = []
    original = hh_deviation_check.check_hand
    hh_deviation_check.check_hand = lambda candidate, **_kwargs: (
        captured.append(candidate) or [])
    try:
        grade_hand(hand)
    finally:
        hh_deviation_check.check_hand = original

    river = captured[0]["streets"][2]["actions"]
    assert_true(abs(river[0]["pot_fraction"] - 2 / 7) < 1e-9)
    assert_true(abs(river[1]["pot_fraction"] - 3 / 11) < 1e-9)


def test_live_icm_grade_passes_partial_stacks_and_average_to_solver():
    """Explicit live ICM metadata reaches check_hand instead of Chip EV."""
    import hh_deviation_check
    import icm_modes
    from live_flow import grade_hand

    hand = {
        "gametype": "MTTGeneral", "tournament_type": "icm",
        "phase": "PCT25", "average_stack_bb": 25,
        "players_at_table": 8,
        "player_stacks": [None, None, None, 28, None, 14, None, None],
        "effective_bb": 14, "hero_position": "HJ", "hero_hand": "ATo",
        "preflop_actions": "F-F-F-R2-F-AI14-F-F-C", "streets": [],
    }
    captured = {}
    original_check = hh_deviation_check.check_hand
    original_find = icm_modes.find_icm_params

    def fake_find(**kwargs):
        captured["find"] = kwargs
        return {
            "gametype": "MTTGeneral_ICM8m1000PTPCT25",
            "depth": "25.125", "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125",
            "solver_average_bb": 25, "approximation_note": "metadata avg 25",
        }

    def fake_check(candidate, icm_params=None, emit_ungraded=False):
        captured["check"] = icm_params
        return [{"street": "preflop", "hero_action": "C"}]

    icm_modes.find_icm_params = fake_find
    hh_deviation_check.check_hand = fake_check
    try:
        devmap = grade_hand(hand)
    finally:
        icm_modes.find_icm_params = original_find
        hh_deviation_check.check_hand = original_check

    assert_eq(captured["find"]["average_stack_bb"], 25)
    assert_eq(captured["find"]["player_stacks"][3], 28)
    assert_eq(captured["find"]["player_stacks"][5], 14)
    assert_eq(captured["check"]["solver_average_bb"], 25)
    assert_eq(devmap[("preflop", 0)]["hero_action"], "C")
    assert_eq(hand["_icm_params"]["solver_average_bb"], 25)

    from datetime import datetime, timezone
    from live_flow import build_hand_rows
    _hand_row, decisions = build_hand_rows(
        hand, "live:icm:test", datetime(2026, 8, 15, tzinfo=timezone.utc),
        "raw", {},
    )
    preflop = [decision for decision in decisions if decision["street"] == "preflop"]
    assert_true(preflop)
    assert_in("icm_grading", preflop[0]["approx_flags"])
    assert_in("icm_partial_stack_distribution", preflop[0]["approx_flags"])
    assert_not_in("live_phase_unknown", preflop[0]["approx_flags"])
    assert_eq(preflop[0]["gametype"], "MTTGeneral_ICM8m1000PTPCT25")


@pytest.mark.parametrize("hero,line,expected", [
    ("SB", "F-F-F-F-F-F-F-F", "MTTGeneral"),
    ("BB", "F-F-F-F-F-F-C-X", "MTTGeneral"),
    ("BB", "F-F-F-F-F-F-R3-F", "MTTGeneral"),
    ("SB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
    ("BB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
])
def test_live_grading_and_ledger_agree_on_blind_tree(monkeypatch, hero, line, expected):
    from datetime import datetime, timezone
    import hh_deviation_check as checker
    from live_flow import build_hand_rows, grade_hand

    calls = []
    monkeypatch.setattr(checker, "_normalize_preflop_action", lambda code, *_: code)
    monkeypatch.setattr(checker, "get_spot_solution", lambda **params: calls.append(params))
    hand = {
        "gametype": "MTTGeneral", "players_at_table": 8, "effective_bb": 14,
        "hero_position": hero, "hero_hand": "AsKh", "preflop_actions": line,
        "streets": [],
    }
    _, decisions = build_hand_rows(
        hand, "live:tree:blinds", datetime(2026, 12, 6, tzinfo=timezone.utc),
        "raw", grade_hand(hand),
    )
    assert calls[0]["gametype"] == expected
    assert decisions[0]["gametype"] == expected


def test_live_decision_metadata_reports_selected_solution_family():
    from datetime import datetime, timezone
    from live_flow import build_hand_rows

    hand = {
        "gametype": "MTTGeneral", "players_at_table": 8,
        "effective_bb": 20, "hero_position": "BB", "hero_hand": "AsKh",
        "preflop_actions": "F-F-F-F-F-R2-F-C",
        "streets": [{"board": "Ts8s2c", "actions": [
            {"position": "BB", "action": "X"},
        ]}],
    }
    _row, decisions = build_hand_rows(
        hand, "live:tree:test", datetime(2026, 12, 6, tzinfo=timezone.utc),
        "raw", {},
    )
    assert_true(decisions)
    assert_true(all(d["gametype"] == "MTTMRonlyGeneral" for d in decisions))

    hand["tournament_type"] = "icm"
    hand["_icm_params"] = {"gametype": "MTTGeneral", "depth": 20.125,
                           "stacks": ""}
    _row, fallback = build_hand_rows(
        hand, "live:tree:icm-fallback", datetime(2026, 12, 6, tzinfo=timezone.utc),
        "raw", {},
    )
    assert_true(all(d["gametype"] == "MTTMRonlyGeneral" for d in fallback))
    assert_true(all(d["strategy_context"] == "chipev" for d in fallback))
    assert_true(all("icm_unavailable_chipev" in d["approx_flags"] for d in fallback))


def test_live_repair_street_actions_restores_dropped_leading_check():
    """Real queue outlier: raw turn '9 x b10 f' was parsed as villain bets
    and hero folds, fabricating a 75bb loss while hero actually bet after a
    check.  Raw HU action hints must restore the leading check before HU
    alternation reassigns positions."""
    from live_flow import repair_street_actions_from_block, repair_hu_pot
    from hand_validator import validate_hand

    block = ("Eff 70bb +1 raise hero co call 77 sb raise 9bb f c\n"
             "733 rainbow b5.5 c\n"
             "9 x b10 f")
    bad = {
        "gametype": "MTTGeneral", "players_at_table": 8, "effective_bb": 70,
        "hero_position": "CO", "hero_hand": "77",
        "preflop_actions": "F-R2-F-F-C-F-R9-F-C",
        "streets": [
            {"street": "flop", "board": "7c3d3h", "actions": [
                {"position": "SB", "action": "R5.5", "size": 5.5},
                {"position": "CO", "action": "C"}]},
            {"street": "turn", "card": "9s", "actions": [
                {"position": "SB", "action": "R10", "size": 10},
                {"position": "CO", "action": "F"}]},
        ],
    }
    repaired, notes = repair_street_actions_from_block(block, bad)
    assert_true(any("補回原文開頭 check" in n for n in notes))
    fixed = repair_hu_pot(repaired)
    assert_eq([(a["position"], a["action"]) for a in fixed["streets"][1]["actions"]],
              [("SB", "X"), ("CO", "R10"), ("SB", "F")])
    assert_true(validate_hand(fixed).ok)


def test_flop_b4_is_bet():
    """Observed Hand 2: lexical b4/call is replayed as SB bet / BTN call."""
    from live_flow import parse_block
    from hand_validator import validate_hand

    block = ("Eff 35bb Co raise hero btn call 7s8s sb raise 7bb co fold hero call\n"
             "Ac5c6d b4 call\n"
             "4s x b8 fold")

    class _Resp:
        text = json.dumps({
            "effective_bb": 35,
            "hero_position": "BTN", "hero_hand": "7s8s",
            "preflop_actions": [
                {"actor": "CO", "action": "raise"},
                {"actor": "HERO", "action": "call"},
                {"actor": "SB", "action": "raise", "size_bb": 7},
                {"actor": "CO", "action": "fold"},
                {"actor": "HERO", "action": "call"},
            ],
            "streets": [
                {"board_text": "Ac5c6d", "actions": [
                    {"action": "bet", "size_bb": 4},
                    {"action": "call"}]},
                {"board_text": "4s", "actions": [
                    {"action": "check"}, {"action": "bet", "size_bb": 8},
                    {"action": "fold"}]},
            ],
        })

    class _Models:
        def generate_content(self, **_kwargs):
            return _Resp()

    class _Client:
        models = _Models()

    h = parse_block(block, client=_Client())
    assert_true(h is not None and not h.get("_refused"), "parses")
    assert_eq(h["preflop_actions"], "F-F-F-F-R2-C-R7-F-F-C")
    rep = validate_hand(h)
    assert_true(rep.ok, f"must be legal: {[i.message for i in rep.hard]}")
    flop = next(s for s in h["streets"] if (s.get("board") or "").startswith("Ac5c6"))
    assert_eq([(a.get("position"), a.get("action"), a.get("size")) for a in flop["actions"]],
              [("SB", "R4", 4.0), ("BTN", "C", None)])
    turn = next(s for s in h["streets"] if s.get("card") == "4s")
    assert_eq([(a.get("position"), a.get("action")) for a in turn["actions"]],
              [("SB", "X"), ("BTN", "R8"), ("SB", "F")])


def test_live_repair_street_actions_does_not_restore_bet_without_raw_hu_proof():
    """The orphan-call [R,C] repair inserts a bettor, so it must be gated by
    exactly two live actors from raw preflop events. Parsed street actors alone
    are not proof; leave the hand for validator/refusal instead of guessing."""
    from live_flow import repair_street_actions_from_block

    block = ("Eff 35bb hero btn 7s8s\n"
             "Ac5c6d b4 call\n"
             "4s x b8 fold")
    bad = {
        "gametype": "MTTGeneral", "players_at_table": 8, "effective_bb": 35,
        "hero_position": "BTN", "hero_hand": "7s8s",
        "preflop_actions": "F-F-F-F-R2-C-R7-F-C",
        "streets": [
            {"street": "flop", "board": "Ac5c6d", "actions": [
                {"position": "SB", "action": "C"}]},
            {"street": "turn", "card": "4s", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BTN", "action": "R8"},
                {"position": "SB", "action": "F"}]},
        ],
    }

    repaired, notes = repair_street_actions_from_block(block, bad)
    assert_true(not any("補回原文開頭 bet" in n for n in notes), str(notes))
    assert_eq(repaired["streets"][0]["actions"], [{"position": "SB", "action": "C"}])


def test_live_hero_folded_but_acts_contradiction():
    """Real batch-1 Hand 18: raw 'hero hj raise … to 5bb' mis-seated by Gemini
    leaves hero folded preflop while acting postflop. That contradiction must
    be detected BEFORE repair_hu_pot strips hero's street actions, so the
    pipeline can reparse with precise feedback (never silently re-seat)."""
    from live_flow import hero_folded_but_acts
    bad = {"players_at_table": 8, "effective_bb": 40,
           "hero_position": "HJ", "hero_hand": "AsKs",
           "preflop_actions": "R2-F-F-F-R5-F-F-F-C",
           "streets": [{"board": "5s6s5d", "actions": [
               {"position": "HJ", "action": "R4", "size": 4},
               {"position": "UTG", "action": "C"}]}]}
    assert_true(hero_folded_but_acts(bad))
    ok = dict(bad, preflop_actions="R2-F-F-R5-F-F-F-F-C")
    assert_true(not hero_folded_but_acts(ok))
    # hero folded and NOT acting postflop is normal, not a contradiction
    quiet = dict(bad, streets=[{"board": "5s6s5d", "actions": [
        {"position": "UTG", "action": "X"}]}])
    assert_true(not hero_folded_but_acts(quiet))


def test_live_report_marks_only_repaired_hand_line_and_refusal_echo():
    """Repairs are auditable as exact diffs, never a vague header marker."""
    from live_flow import render_tg_html
    dec = {"street": "flop", "idx": 0, "leaf": "flop:SRP:BBvEP:OOP:first_to_act",
           "ev_loss": 0.2, "severity": "⚠️", "taken": "X", "best": "R3",
           "taken_label": "Check", "best_label": "Bet 3bb", "gto_freq": 0.7,
           "ungraded_reason": None, "discarded": False, "limp_origin": False}
    result = {
        "date": "2026-07-11",
        "totals": {"hands": 3, "decisions": 2, "graded": 2, "mistakes": 1,
                   "parse_failed": 1},
        "hands": [
            {"idx": 1, "ok": True, "hand_id": "live:d:1", "echo": "BB Qd7d 50bb",
             "repairs": ["hero_hand Jd7d→Qd7d", "flop Jc9d3h→Qc9d3h"],
             "decisions": [dec]},
            {"idx": 2, "ok": True, "hand_id": "live:d:2", "echo": "CO AhKh 30bb",
             "repairs": [], "decisions": [dict(dec, ev_loss=0.0, severity="✅")]},
            {"idx": 3, "ok": False, "error": "literal_conflict",
             "refusal": ["river 出現重複牌"],
             "raw": "Eff 50bb hero co KsJd open bb call\nJd x x",
             "decisions": []},
        ],
        "queue": [],
    }
    html = render_tg_html(result)
    lines = html.splitlines()
    hand1_line = next((line for line in lines if "Hand 1" in line), "")
    hand2_line = next((line for line in lines if "Hand 2" in line), "")
    assert_not_in("已自動校正", hand1_line)
    assert_not_in("已自動校正", hand2_line)
    assert_in("校正：手牌字面校正（以你原文為準）：hero_hand Jd7d→Qd7d", html)
    assert_in("校正：牌面字面校正（以你原文為準）：flop Jc9d3h→Qc9d3h", html)
    assert_in("river 出現重複牌", html)                  # refusal reason surfaced
    assert_in("重傳", html)


def test_live_queue_selection_and_report():
    """Queue: only scored non-limp deviations >= 0.1bb, grouped per leaf;
    report: 'Hand N' labels (never 手N), callbacks + drill URL buttons,
    off-range nodes surfaced, honesty caveat present."""
    from live_flow import (select_queue_items, render_tg_html, report_buttons,
                           severity, QUEUE_EV_MIN)
    assert_eq(severity(None), "❓"); assert_eq(severity(0.05), "✅")
    assert_eq(severity(0.15), "⚠️"); assert_eq(severity(0.5), "❌")
    base = {"spot_category": "turn", "hero_cat": "BB", "villain_cat": "EP",
            "ip_oop": "OOP", "position": "BB", "eff_stack": "medium",
            "pot_type": "SRP", "street": "turn", "excluded": False,
            "discarded": False, "limp_origin": False,
            "spot_leaf": "turn:SRP:BBvEP:OOP:[x-x]:first_to_act"}
    rows = [
        dict(base, gtow_hand_id="live:d:1", ev_loss_bb=0.14),
        dict(base, gtow_hand_id="live:d:2", ev_loss_bb=0.30),        # same leaf -> merged
        dict(base, gtow_hand_id="live:d:3", ev_loss_bb=0.05),        # below threshold
        dict(base, gtow_hand_id="live:d:4", ev_loss_bb=0.50, limp_origin=True),  # limp -> out
        dict(base, gtow_hand_id="live:d:5", ev_loss_bb=None, excluded=True),     # ungraded -> out
        dict(base, gtow_hand_id="live:d:6", ev_loss_bb=0.60, confidence=0.7),    # low confidence -> out
    ]
    # Live postflop drills only expose a button when their exact source hand
    # can build a custom spot; never fall back to a broad turn shortcut.
    import gtow_custom_url
    old = gtow_custom_url.build_custom_spot_url
    gtow_custom_url.build_custom_spot_url = lambda *_args: (
        "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot&fh_hero=BB")
    for row in rows:
        row["_hand"] = {"hero_position": "BB"}
    try:
        items = select_queue_items(rows)
    finally:
        gtow_custom_url.build_custom_spot_url = old
    assert_eq(len(items), 1)
    assert_eq(items[0]["spot_leaf"], base["spot_leaf"])
    assert_eq(len(items[0]["source_hands"]), 2)
    assert_eq(round(items[0]["total_ev_loss_bb"], 2), 0.44)
    assert_true(items[0]["drill_url"] and "fh_hero=BB" in items[0]["drill_url"])
    assert_true(items[0]["label"])
    assert_in("翻牌 x-x", items[0]["label"])
    result = {
        "date": "2026-07-10",
        "totals": {"hands": 2, "decisions": 6, "graded": 4, "mistakes": 1,
                   "parse_failed": 0},
        "hands": [
            {"idx": 1, "ok": True, "hand_id": "live:2026-07-10:aaa",
             "echo": "BB Qd7d 50bb",
             "decisions": [
                 {"street": "turn", "idx": 0, "leaf": base["spot_leaf"],
                  "ev_loss": 0.14, "severity": "⚠️", "taken": "R3.35", "best": "R12.2",
                  "taken_label": "Bet 3.35bb", "best_label": "Bet 12.2bb",
                  "gto_freq": 0.5, "ungraded_reason": None,
                  "discarded": False, "limp_origin": False},
                 {"street": "river", "idx": 0, "leaf": "river:...", "ev_loss": None,
                  "severity": "❓", "taken": "X", "best": None, "taken_label": None,
                  "best_label": None, "gto_freq": None, "ungraded_reason": "offrange",
                  "discarded": False, "limp_origin": False}]},
            {"idx": 2, "ok": False, "error": "parse_inconsistent",
             "validation_hard": ["UTG+1 preflop 未棄牌但翻牌後從未行動"],
             "decisions": []},
        ],
        "queue": items,
    }
    html = render_tg_html(result)
    assert_in("Hand 1", html)
    assert_true("手1" not in html and "手 1" not in html)
    assert_in("未評分", html)                 # off-range surfaced, not hidden
    assert_in("chipEV", html)                 # honesty caveat
    assert_in("Hand 2", html)                 # failed hand surfaced for correction
    btns = report_buttons(result)
    flat = [b for r in btns for b in r]
    assert_eq(flat[0]["text"], "Hand 1 詳細")
    assert_eq(flat[0]["callback_data"], "lvd:live:2026-07-10:aaa")
    assert_true(any(b.get("url", "").startswith("https://app.gtowizard.com/")
                    for b in flat))
    items[0]["queue_id"] = 55
    persisted_flat = [b for row in report_buttons(result) for b in row]
    assert_in("qdet:55:0", [b.get("callback_data") for b in persisted_flat])
    assert_true(not any(b.get("url") == items[0]["drill_url"]
                        for b in persisted_flat))
    assert_true(QUEUE_EV_MIN == 0.10)


def test_live_queue_promotion_filters_one_off_noise_and_reopens_only_on_recurrence():
    """Every 0.1bb+ live mistake remains a session candidate, but the durable
    queue only admits an existing drill, a severe one-off, or a repeated
    spot×depth pattern.  A cleared drill follows the same evidence gate."""
    from queue_feed import (LIVE_QUEUE_PATTERN_MIN_N,
                            LIVE_QUEUE_PATTERN_MIN_TOTAL_BB,
                            LIVE_QUEUE_SEVERE_BB,
                            live_promotion_decision)

    assert_eq(live_promotion_decision(True, 1, 0.11, 0.11), "merge")
    assert_eq(live_promotion_decision(False, 1, 0.99, 0.99), "watchlist")
    assert_eq(live_promotion_decision(False, 1, 1.0, 1.0), "insert")
    assert_eq(live_promotion_decision(False, 2, 0.49, 0.30), "watchlist")
    assert_eq(live_promotion_decision(False, 2, 0.50, 0.30), "insert")
    assert_eq(LIVE_QUEUE_SEVERE_BB, 1.0)
    assert_eq(LIVE_QUEUE_PATTERN_MIN_N, 2)
    assert_eq(LIVE_QUEUE_PATTERN_MIN_TOTAL_BB, 0.5)


def test_enqueue_live_candidates_marks_watchlist_without_inserting():
    """A singleton 0.3bb live error is retained in the result for review but
    must not create a durable queue row or a drill button."""
    import asyncio
    from queue_feed import enqueue_live_candidates
    from live_flow import report_buttons

    class FakeConn:
        def __init__(self):
            self.execs = []

        async def fetchval(self, sql, *_args):
            if "count(*) FROM drill_queue" in sql:
                return 0
            if "max(cleared_at)" in sql:
                return None
            raise AssertionError(sql)

        async def fetchrow(self, sql, *_args):
            if "FROM ledger_decisions" in sql:
                return {"n": 1, "total_ev": 0.3, "max_ev": 0.3}
            raise AssertionError(sql)

        async def execute(self, *args):
            self.execs.append(args)

    item = {
        "spot_leaf": "turn:SRP:BBvLP:OOP:[x-b-c]:vs_bet",
        "spot_category": "turn", "depth_scope": "medium",
        "label": "SRP｜BB OOP｜轉牌 vs Bet｜翻牌 x-b-c",
        "drill_url": "https://example.com/drill", "kind": "drill",
        "source": "live", "source_hands": [{
            "hand_id": "live:1", "street": "turn", "decision_idx": 0,
            "ev_loss_bb": 0.3, "src": "live",
        }], "total_ev_loss_bb": 0.3,
    }
    conn = FakeConn()
    tally = asyncio.run(enqueue_live_candidates(conn, [item]))

    assert_eq(tally, {"merged": 0, "inserted": 0, "noop": 0,
                      "watchlist": 1})
    assert_eq(item["promotion"], "watchlist")
    assert_eq(item["promoted"], False)
    assert_eq(conn.execs, [])
    result = {"hands": [], "queue": [item]}
    assert_eq(report_buttons(result), [])


def test_enqueue_live_candidates_promotes_severe_post_clear_error(monkeypatch):
    """One fresh >=1bb error may reopen a cleared drill immediately, and the
    evidence query must exclude all decisions played before that clear."""
    import asyncio
    from datetime import datetime, timezone
    from queue_feed import enqueue_live_candidates

    cleared_at = datetime(2026, 8, 15, 12, tzinfo=timezone.utc)

    class FixedDateTime(datetime):
        @classmethod
        def now(cls, tz=None):
            return datetime(2026, 8, 16, 12, tzinfo=timezone.utc).astimezone(tz)

    # Keep the fixture's clear inside the lookback window as real time passes.
    monkeypatch.setattr("queue_feed.datetime", FixedDateTime)

    class FakeConn:
        def __init__(self):
            self.evidence_since = None
            self.execs = []

        async def fetchval(self, sql, *_args):
            if "count(*) FROM drill_queue" in sql:
                return 0
            if "max(cleared_at)" in sql:
                return cleared_at
            raise AssertionError(sql)

        async def fetchrow(self, sql, *args):
            if "FROM ledger_decisions d" in sql:
                return {
                    "gtow_hand_id": args[0], "street": args[1],
                    "decision_idx": args[2], "spot_leaf": "UTG_RFI",
                    "spot_category": "RFI", "eff_stack": "short",
                    "taken_code": "F", "best_code": "R",
                }
            if "FROM ledger_decisions" in sql:
                self.evidence_since = args[1]
                return {"n": 1, "total_ev": 1.2, "max_ev": 1.2}
            if "SELECT id, source_hands" in sql:
                return None
            raise AssertionError(sql)

        async def execute(self, sql, *args):
            self.execs.append((sql, args))

    item = {
        "spot_leaf": "UTG_RFI", "spot_category": "RFI",
        "depth_scope": "short", "label": "UTG RFI (≤20bb)",
        "drill_url": "https://example.com/drill", "kind": "drill",
        "source": "live", "source_hands": [{
            "hand_id": "live:severe", "street": "preflop",
            "decision_idx": 0, "ev_loss_bb": 1.2, "src": "live",
        }], "total_ev_loss_bb": 1.2,
    }
    conn = FakeConn()
    tally = asyncio.run(enqueue_live_candidates(conn, [item]))

    assert_eq(tally["inserted"], 1)
    assert_eq(item["promoted"], True)
    assert_eq(item["promotion"], "inserted")
    assert_eq(conn.evidence_since, cleared_at)
    assert_eq(len(conn.execs), 1)


def test_live_queue_labels_include_prior_street_actions():
    """Queue labels should tell the player which action line to drill:
    turn spots show the flop line; river spots show flop + turn."""
    from live_flow import spot_label_zh

    turn = {
        "spot_category": "turn", "street": "turn",
        "spot_leaf": "turn:SRP:BBvLP:OOP:[x-b-c]:vs_bet",
        "hero_cat": "BB", "villain_cat": "LP", "ip_oop": "OOP",
        "position": "BB", "flop_seq": "x-b-c", "turn_seq": None,
    }
    assert_eq(spot_label_zh(turn),
              "SRP｜BB OOP｜轉牌 vs Bet｜翻牌 x-b-c")

    river = {
        "spot_category": "river", "street": "river",
        "spot_leaf": "river:SRP:LPvEP:IP:[x-x|x-b-c]:vs_check",
        "hero_cat": "LP", "villain_cat": "EP", "ip_oop": "IP",
        "position": "BTN", "flop_seq": None, "turn_seq": None,
    }
    assert_eq(spot_label_zh(river),
              "SRP｜LP IP｜河牌 vs X｜翻牌 x-x／轉牌 x-b-c")


def test_compact_drill_names_cover_postflop_and_preflop_special_cases():
    """One compact grammar names queue rows, detail titles, and GTOW Drills."""
    from spot_naming import compact_spot_name

    cases = [
        ({"spot_category": "flop",
          "spot_leaf": "flop:3bet:LPvSB:IP:vs_raise"},
         "3bet｜LP IP｜翻牌 vs XR"),
        ({"spot_category": "turn",
          "spot_leaf": "turn:SRP:BBvLP:OOP:[x-b-r-c]:first_to_act"},
         "SRP｜BB OOP｜轉牌 首動｜翻牌 x-b-r-c"),
        ({"spot_category": "river",
          "spot_leaf": "river:4bet:EPvBB:IP:[x-x|x-b-c]:vs_check"},
         "4bet｜EP IP｜河牌 vs X｜翻牌 x-x／轉牌 x-b-c"),
        ({"spot_category": "RFI", "spot_leaf": "HJ_RFI"}, "HJ RFI"),
        ({"spot_category": "vsOpen", "spot_leaf": "SB_vsOpen_LP"},
         "SB vs LP Open"),
        ({"spot_category": "vsRaiseCall",
          "spot_leaf": "BB_vsRaiseCall_OOP"},
         "BB OOP vs Open+Call"),
        ({"spot_category": "vsSqueeze",
          "spot_leaf": "LP_vsSqueeze_vSB_OOP"},
         "LP OOP vs SB Squeeze"),
        ({"spot_category": "vs3bet",
          "spot_leaf": "LP_vs3bet_vLP_OOP"},
         "LP OOP vs LP 3bet"),
        ({"spot_category": "vsSqueeze",
          "spot_leaf": "LPflat_vsSqueeze_vSB_IP"},
         "LP IP flat vs SB Squeeze"),
        ({"spot_category": "vs4bet",
          "spot_leaf": "EP_vs4bet_vBB_OOP"},
         "EP OOP vs BB 4bet"),
        ({"spot_category": "vsCold4bet",
          "spot_leaf": "EP_vsCold4bet_vBB_OOP"},
         "EP OOP｜Cold vs BB 4bet"),
    ]
    for row, expected in cases:
        assert_eq(compact_spot_name(row), expected)


def test_compact_drill_names_append_only_restricted_stack_band():
    """Depth-restricted drills say so; the all-depth default stays terse."""
    from gtow_trainer_url import build_drill_url, MTT_DEPTHS, DEPTH_BAND_DEPTHS
    from spot_naming import compact_spot_name

    base = {"spot_category": "vsOpen", "spot_leaf": "LJ_vsOpen_EP"}
    cases = [
        (DEPTH_BAND_DEPTHS["short"], "LJ vs EP Open (≤25bb)"),
        (DEPTH_BAND_DEPTHS["medium"], "LJ vs EP Open (30~50bb)"),
        (DEPTH_BAND_DEPTHS["large"], "LJ vs EP Open (≥60bb)"),
        (list(MTT_DEPTHS), "LJ vs EP Open"),
    ]
    for depths, expected in cases:
        url = build_drill_url(
            "vsOpen", "preflop", 20, ["LJ"],
            opponent_positions=["UTG", "UTG+1"], depths=depths)
        assert_eq(compact_spot_name({**base, "drill_url": url}), expected)


def test_compact_drill_name_can_use_live_depth_band_before_url_persistence():
    from spot_naming import compact_spot_name

    assert_eq(compact_spot_name({
        "spot_category": "vsOpen", "spot_leaf": "LJ_vsOpen_EP",
        "eff_stack": "short",
    }), "LJ vs EP Open (≤25bb)")


def test_enqueue_persists_depth_aware_drill_label():
    """Future DB rows store the same depth-aware name shown in Telegram."""
    import asyncio
    from gtow_trainer_url import build_drill_url, DEPTH_BAND_DEPTHS
    from queue_feed import enqueue_one

    class FakeConn:
        def __init__(self):
            self.args = None

        async def fetchrow(self, *_args):
            return None

        async def execute(self, _sql, *args):
            self.args = args

    conn = FakeConn()
    url = build_drill_url(
        "vsOpen", "preflop", 20, ["LJ"],
        opponent_positions=["UTG", "UTG+1"],
        depths=DEPTH_BAND_DEPTHS["short"])
    result = asyncio.run(enqueue_one(conn, {
        "spot_category": "vsOpen", "spot_leaf": "LJ_vsOpen_EP",
        "label": "LJ vs EP Open", "drill_url": url,
        "source_hands": [], "kind": "drill",
    }))

    assert_eq(result, "inserted")
    assert_eq(conn.args[2], "LJ vs EP Open (≤25bb)")
    assert_eq(conn.args[18], "short")


def test_enqueue_looks_up_open_drills_by_leaf_and_depth_scope():
    """The same action line at short and medium depth stays two drills."""
    import asyncio
    from gtow_trainer_url import build_drill_url, DEPTH_BAND_DEPTHS
    from queue_feed import enqueue_one

    class FakeConn:
        def __init__(self):
            self.lookups = []

        async def fetchrow(self, _sql, *args):
            self.lookups.append(args)
            return None

        async def execute(self, *_args):
            pass

    conn = FakeConn()
    for band in ("short", "medium"):
        url = build_drill_url(
            "vsOpen", "preflop", 20, ["LJ"],
            opponent_positions=["UTG", "UTG+1"],
            depths=DEPTH_BAND_DEPTHS[band])
        result = asyncio.run(enqueue_one(conn, {
            "spot_category": "vsOpen", "spot_leaf": "LJ_vsOpen_EP",
            "drill_url": url, "source_hands": [], "kind": "drill",
        }))
        assert_eq(result, "inserted")

    assert_eq(conn.lookups, [
        ("LJ_vsOpen_EP", "short"),
        ("LJ_vsOpen_EP", "medium"),
    ])


def test_live_queue_groups_same_leaf_separately_by_stack_band():
    import live_flow

    old = live_flow.drill_url_for
    live_flow.drill_url_for = lambda d: (
        "https://app.gtowizard.com/practice/trainer?"
        "fh_start_spot=preflop&depth_list="
        + ("10.125%2C12.125%2C14.125%2C17.125%2C20.125"
           if d["eff_stack"] == "short"
           else "25.125%2C30.125%2C35.125%2C40.125"))
    try:
        rows = []
        for idx, band in enumerate(("short", "medium")):
            rows.append({
                "ev_loss_bb": 0.5, "excluded": False, "discarded": False,
                "limp_origin": False, "spot_leaf": "LJ_vsOpen_EP",
                "spot_category": "vsOpen", "eff_stack": band,
                "position": "LJ", "gtow_hand_id": f"live:{idx}",
                "street": "preflop", "decision_idx": 0,
            })
        items = live_flow.select_queue_items(rows)
    finally:
        live_flow.drill_url_for = old

    assert_eq([item["depth_scope"] for item in items], ["short", "medium"])


def test_live_queue_id_lookup_includes_depth_scope():
    """Immediate report buttons must open the matching stack-band Drill."""
    import asyncio
    from live_flow import open_drill_queue_id

    class FakeConn:
        def __init__(self):
            self.calls = []

        async def fetchval(self, _sql, leaf, depth_scope):
            self.calls.append((leaf, depth_scope))
            return {"short": 11, "medium": 22}[depth_scope]

    conn = FakeConn()
    short_id = asyncio.run(open_drill_queue_id(conn, {
        "spot_leaf": "LJ_vsOpen_EP", "depth_scope": "short"}))
    medium_id = asyncio.run(open_drill_queue_id(conn, {
        "spot_leaf": "LJ_vsOpen_EP", "depth_scope": "medium"}))

    assert_eq((short_id, medium_id), (11, 22))
    assert_eq(conn.calls, [
        ("LJ_vsOpen_EP", "short"),
        ("LJ_vsOpen_EP", "medium"),
    ])


def test_live_drill_url_uses_custom_only_without_a_standard_enum():
    """Postflop queue buttons should use the exact custom-spot builder when
    the representative parsed hand is available; bucket URLs can be ignored by
    GTOW and land on preflop/any-action."""
    import gtow_custom_url
    from live_flow import drill_url_for

    calls = []
    old = gtow_custom_url.build_custom_spot_url

    def fake(hand, street, action_index, pot_type):
        calls.append((hand, street, action_index, pot_type))
        return "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot&history_spot=7"

    gtow_custom_url.build_custom_spot_url = fake
    try:
        url = drill_url_for({
            "gtow_hand_id": "live:x", "street": "turn", "decision_idx": 0,
            "spot_category": "turn", "position": "CO", "hero_cat": "LP",
            "villain_cat": "SB", "ip_oop": "IP", "pot_type": "squeezed",
            "eff_stack": "medium", "_hand": {"hero_position": "CO"},
        })
        cold_url = drill_url_for({
            "gtow_hand_id": "live:y", "street": "preflop", "decision_idx": 0,
            "spot_category": "vsSqueeze", "spot_leaf": "BBflat_vsSqueeze_vSB_OOP",
            "position": "BB", "hero_cat": "BB",
            "villain_cat": "SB", "pot_type": "Preflop",
            "eff_stack": "short", "_hand": {"hero_position": "BB"},
        })
        open_url = drill_url_for({
            "gtow_hand_id": "live:z", "street": "preflop", "decision_idx": 0,
            "spot_category": "vsOpen", "spot_leaf": "BB_vsOpen_EP",
            "position": "BB", "hero_cat": "BB",
            "villain_cat": "EP", "pot_type": "SRP",
            "eff_stack": "short", "_hand": {"hero_position": "BB"},
        })
    finally:
        gtow_custom_url.build_custom_spot_url = old
    assert_in("fh_start_spot=custom_spot", url)
    assert_in("fh_start_spot=custom_spot", cold_url)
    assert_in("fh_start_spot=preflop", open_url)
    assert_in("fh_actions=vsSRP", open_url)
    assert_eq(calls[0][1:], ("turn", 0, "squeezed"))
    assert_eq(calls[1][1:], ("preflop", 0, "squeezed"))
    assert_eq(len(calls), 2)


def test_live_drill_url_omits_failed_exact_postflop_link():
    """A failed exact build must not fall back to a different/broad spot."""
    import gtow_custom_url
    from live_flow import drill_url_for

    old = gtow_custom_url.build_custom_spot_url
    gtow_custom_url.build_custom_spot_url = lambda *_args: (_ for _ in ()).throw(
        ValueError("off tree"))
    try:
        url = drill_url_for({
            "street": "turn", "decision_idx": 0, "spot_category": "turn",
            "position": "CO", "hero_cat": "LP", "villain_cat": "SB",
            "ip_oop": "IP", "pot_type": "3bet", "_hand": {"x": 1},
        })
    finally:
        gtow_custom_url.build_custom_spot_url = old
    assert_eq(url, None)


def test_live_exact_preflop_drill_uses_only_solved_depths_in_its_band(monkeypatch):
    """Cold action lines can span a band, but not trees missing that node."""
    import gtow_action_resolver
    import gto_api
    import gtow_custom_url
    from live_flow import drill_url_for

    seen = []
    monkeypatch.setattr(
        gtow_action_resolver, "resolve_actions_for_deviation",
        lambda *_args: {
            "gametype": "MTTGeneral", "depth": 80.125, "hero_pos": "BB",
            "preflop_actions": "F-R2-F-F-F-F-F-R7",
        },
    )

    def solution_loader(**params):
        seen.append(params["depth"])
        return {"available_actions": []} if params["depth"] in (60.125, 80.125) else None

    monkeypatch.setattr(gto_api, "get_spot_solution", solution_loader)
    monkeypatch.setattr(
        gtow_custom_url, "build_custom_spot_url",
        lambda *_args, **kwargs: kwargs.get("depths"),
    )
    result = drill_url_for({
        "street": "preflop", "decision_idx": 0,
        "spot_category": "vsCold3bet", "spot_leaf": "BB_vsCold3bet_EP",
        "position": "BB", "hero_cat": "BB", "villain_cat": "EP",
        "pot_type": "3bet", "eff_stack": "large",
        "_hand": {"gametype": "MTTGeneral", "hero_position": "BB"},
    })

    assert_eq(seen, [60.125, 80.125, 100.125])
    assert_eq(result, [60, 80])


def test_live_icm_drill_url_never_falls_back_to_generic_bucket():
    """Any live ICM drill must use its source hand's exact custom builder."""
    import gtow_custom_url
    from live_flow import drill_url_for

    seen = []
    old = gtow_custom_url.build_custom_spot_url
    gtow_custom_url.build_custom_spot_url = lambda hand, street, idx, pot: (
        seen.append((hand, street, idx, pot))
        or "https://app.gtowizard.com/practice/trainer?gametype=ICM&stacks=x")
    try:
        url = drill_url_for({
            "street": "preflop", "decision_idx": 1,
            "spot_category": "vs3bet", "spot_leaf": "HJ_vs3bet_BTN",
            "position": "HJ", "hero_cat": "HJ", "villain_cat": "BTN",
            "pot_type": "3bet", "eff_stack": "short",
            "_hand": {"tournament_type": "icm", "hero_position": "HJ"},
        })
    finally:
        gtow_custom_url.build_custom_spot_url = old

    assert_in("gametype=ICM", url)
    assert_eq(seen[0][1:], ("preflop", 1, "3bet"))


def test_live_queue_uses_later_valid_source_when_first_custom_spot_fails():
    """A bad first source must not suppress a valid shared-leaf drill button."""
    import gtow_custom_url
    from live_flow import select_queue_items

    old = gtow_custom_url.build_custom_spot_url
    def fake(hand, *_args):
        if not hand.get("valid"):
            raise ValueError("generic action")
        return "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot"
    gtow_custom_url.build_custom_spot_url = fake
    base = {
        "street": "turn", "decision_idx": 0, "spot_category": "turn",
        "spot_leaf": "turn:SRP:BBvEP:OOP:[x-x]:first_to_act",
        "position": "BB", "hero_cat": "BB", "villain_cat": "EP",
        "ip_oop": "OOP", "pot_type": "SRP", "eff_stack": "medium",
        "excluded": False, "discarded": False, "limp_origin": False,
    }
    try:
        items = select_queue_items([
            dict(base, gtow_hand_id="bad", ev_loss_bb=0.2, _hand={"valid": False}),
            dict(base, gtow_hand_id="good", ev_loss_bb=0.3, _hand={"valid": True}),
        ])
    finally:
        gtow_custom_url.build_custom_spot_url = old
    assert_in("fh_start_spot=custom_spot", items[0]["drill_url"])


def test_queue_decision_url_uses_scoped_enum_for_raise_call():
    """Standard enums retain the queue leaf's opponent and position scope."""
    from urllib.parse import parse_qs, urlparse

    import gtow_custom_url
    import queue_feed as qf

    old_builder = gtow_custom_url.build_custom_spot_url
    gtow_custom_url.build_custom_spot_url = lambda *_args, **_kwargs: (_ for _ in ()).throw(
        AssertionError("standard GTOW enum must be preferred"))
    try:
        url = qf.queue_drill_url_for_decision({
            "spot_category": "vsRaiseCall",
            "spot_leaf": "SB_vsRaiseCall_vMP_OOP",
            "street": "preflop", "decision_idx": 0,
            "position": "SB", "hero_cat": "SB", "villain_cat": "MP",
            "ip_oop": "OOP", "eff_stack": "short", "pot_type": "SRP",
        })
    finally:
        gtow_custom_url.build_custom_spot_url = old_builder

    params = parse_qs(urlparse(url).query)
    assert_eq(params["fh_start_spot"], ["preflop"])
    assert_eq(params["fh_actions"], ["possibleSqueeze"])
    assert_eq(params["fh_hero"], ["SB"])
    assert_eq(params["fh_opponent"], ["LJ,HJ"])
    assert_eq(params["fh_rel_positions"], ["OOP"])

    lp = parse_qs(urlparse(qf.queue_drill_url_for_decision({
        "spot_category": "vsRaiseCall", "street": "preflop",
        "position": "CO", "hero_cat": "LP", "eff_stack": "short",
    })).query)
    assert_eq(lp["fh_hero"], ["CO,BTN"])


def test_sb_vs_lp_open_queue_drill_pins_lp_opener():
    """The exact reported queue leaf must not train SB vs every open seat."""
    from urllib.parse import parse_qs, urlparse
    from queue_feed import queue_drill_url_for_decision

    url = queue_drill_url_for_decision({
        "spot_category": "vsOpen", "spot_leaf": "SB_vsOpen_LP",
        "street": "preflop", "position": "SB", "hero_cat": "SB",
        "villain_cat": "LP", "eff_stack": "short",
    })

    params = parse_qs(urlparse(url).query)
    assert_eq(params["fh_actions"], ["vsSRP"])
    assert_eq(params["fh_hero"], ["SB"])
    assert_eq(params["fh_opponent"], ["CO,BTN"])


def test_queue_decision_url_requires_exact_source_for_postflop_and_cold3bet():
    """Queue policy uses custom_spot only when no standard enum is faithful."""
    import queue_feed as qf
    import gtow_custom_url

    seen = []
    old_load = qf._load_source_hand
    old_build = gtow_custom_url.build_custom_spot_url
    qf._load_source_hand = lambda dec: {"hero_position": dec["position"]}
    gtow_custom_url.build_custom_spot_url = lambda hand, street, idx, pot, **kw: (
        seen.append((street, idx, pot, kw)) or
        "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot")
    try:
        post = qf.queue_drill_url_for_decision({
            "spot_category": "turn", "street": "turn", "decision_idx": 1,
            "position": "UTG+1", "pot_type": "3bet",
        })
        cold = qf.queue_drill_url_for_decision({
            "spot_category": "vsSqueeze", "spot_leaf": "BBflat_vsSqueeze_vSB_OOP",
            "street": "preflop", "decision_idx": 0, "position": "BB",
            "pot_type": "Preflop",
        })
    finally:
        qf._load_source_hand = old_load
        gtow_custom_url.build_custom_spot_url = old_build
    assert_in("fh_start_spot=custom_spot", post)
    assert_in("fh_start_spot=custom_spot", cold)
    assert_eq(seen, [
        ("turn", 1, "3bet", {}),
        ("preflop", 0, "squeezed", {}),
    ])


def test_queue_decision_url_requires_exact_source_for_icm():
    """Persisted ICM queue rows must not use a generic Chip EV drill URL."""
    import queue_feed as qf
    import gtow_custom_url

    seen = []
    old_load = qf._load_source_hand
    old_build = gtow_custom_url.build_custom_spot_url
    qf._load_source_hand = lambda _dec: {
        "tournament_type": "icm", "hero_position": "HJ"}
    gtow_custom_url.build_custom_spot_url = lambda hand, street, idx, pot: (
        seen.append((hand, street, idx, pot))
        or "https://app.gtowizard.com/practice/trainer?gametype=ICM&stacks=x")
    try:
        url = qf.queue_drill_url_for_decision({
            "spot_category": "vs3bet", "street": "preflop",
            "decision_idx": 1, "position": "HJ", "pot_type": "3bet",
            "parsed_json": json.dumps({"tournament_type": "icm"}),
        })
    finally:
        qf._load_source_hand = old_load
        gtow_custom_url.build_custom_spot_url = old_build

    assert_in("gametype=ICM", url)
    assert_eq(seen[0][1:], ("preflop", 1, "3bet"))


def test_live_multiway_queue_rebuild_uses_the_graded_hu_projection():
    """Regression for queue row 127: grading correctly projected a 3-way
    HJ/SB/BB pot to HJ-vs-BB, but later URL reconstruction replayed the raw
    3-way parsed_json and therefore could not identify one HU villain.
    """
    import gtow_custom_url
    import queue_feed as qf

    hand = {
        "players_at_table": 8, "effective_bb": 60,
        "hero_position": "BB", "hero_hand": "Ac5d",
        "preflop_actions": "F-F-F-R2.5-F-F-C-C",
        "streets": [
            {"board": "6h4c7s", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "X"},
            ]},
            {"card": "9h", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R5", "size": 5.0},
                {"position": "HJ", "action": "C"},
                {"position": "SB", "action": "F"},
            ]},
            {"card": "4s", "actions": [
                {"position": "BB", "action": "R10", "size": 10.0},
                {"position": "HJ", "action": "F"},
            ]},
        ],
        "_multiway_projection": {
            "positions": ["HJ", "BB"], "label": "HJ vs BB",
            "solver_depth_bb": 50.0,
        },
    }
    dec = {
        "hand_source": "live", "parsed_json": json.dumps(hand),
        "spot_category": "river", "street": "river", "decision_idx": 0,
        "position": "BB", "pot_type": "SRP",
    }

    rebuilt_hand = qf._load_source_hand(dec)
    assert_eq(rebuilt_hand["preflop_actions"], "F-F-F-R2.5-F-F-F-C")
    assert_eq(
        [[a["position"] for a in street["actions"]]
         for street in rebuilt_hand["streets"]],
        [["BB", "HJ"], ["BB", "HJ"], ["BB", "HJ"]],
    )
    seen = []
    old_build = gtow_custom_url.build_custom_spot_url
    gtow_custom_url.build_custom_spot_url = lambda built, *_args: (
        seen.append(built) or
        "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot"
    )
    try:
        url = qf.queue_drill_url_for_decision(dec)
    finally:
        gtow_custom_url.build_custom_spot_url = old_build
    assert_true(url is not None, "the HU-recast river drill must be rebuildable")
    assert_eq(seen[0]["preflop_actions"], "F-F-F-R2.5-F-F-F-C")
    assert_eq(
        [[a["position"] for a in street["actions"]]
         for street in seen[0]["streets"]],
        [["BB", "HJ"], ["BB", "HJ"], ["BB", "HJ"]],
    )


def test_live_multiway_ledger_taxonomy_uses_simplified_hu_action_line():
    """The learning/drill identity must describe the same HU projection that
    produced the EV grade, not the discarded third player's actions.
    """
    from datetime import datetime, timezone
    from live_flow import build_hand_rows, project_multiway_postflop

    hand = {
        "players_at_table": 8, "effective_bb": 60,
        "hero_position": "BB", "hero_hand": "Ac5d",
        "preflop_actions": "F-F-F-R2.5-F-F-C-C",
        "streets": [
            {"board": "6h4c7s", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "X"},
                {"position": "HJ", "action": "X"},
            ]},
            {"card": "9h", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R5", "size": 5.0},
                {"position": "HJ", "action": "C"},
                {"position": "SB", "action": "F"},
            ]},
            {"card": "4s", "actions": [
                {"position": "BB", "action": "R10", "size": 10.0},
                {"position": "HJ", "action": "F"},
            ]},
        ],
    }
    projected, meta, reason = project_multiway_postflop(hand)
    assert_true(projected is not None and reason is None)
    hand["_multiway_projection"] = meta
    hand["_multiway_projected_hand"] = projected
    devmap = {("river", 0): {
        "street": "river", "hero_action": "R7.5", "gto_action": "X",
        "hero_freq": 0.0, "gto_freq": 1.0,
        "hero_action_label": "Bet 7.5bb", "gto_action_label": "Check",
        "all_freqs": {}, "ev_loss": 0.6714,
    }}

    hand_row, decisions = build_hand_rows(
        hand, "live:multiway", datetime(2026, 7, 31, tzinfo=timezone.utc),
        "raw", devmap,
    )
    river = next(d for d in decisions
                 if d["street"] == "river" and d["decision_idx"] == 0)
    assert_eq(
        river["spot_leaf"],
        "river:SRP:BBvMP:OOP:[x-x|b-c]:first_to_act",
    )
    assert_eq(river["flop_seq"], "x-x")
    assert_eq(river["turn_seq"], "b-c")
    assert_eq(river["eff_stack"], "medium")
    assert_in("multiway_recast", river["approx_flags"])
    assert_true(not river["excluded"], "structure-preserved B stays statistical")
    assert_eq(river["ev_loss_bb"], 0.6714)
    assert_true("_multiway_projected_hand" not in json.loads(hand_row["parsed_json"]))


def test_live_multiway_structure_recast_c_is_excluded_from_postflop_stats():
    """0819 Hand 14: 3-bettor/cold-call pot cannot become CO-open vs BB SRP."""
    from datetime import datetime, timezone
    from live_flow import build_hand_rows, project_multiway_postflop

    hand = {
        "players_at_table": 8, "effective_bb": 35,
        "hero_position": "CO", "hero_hand": "AQo",
        "preflop_actions": "F-R2-F-F-R6-F-F-C-C",
        "streets": [
            {"board": "AcKd8h", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "UTG+1", "action": "X"},
                {"position": "CO", "action": "R5", "size": 5},
                {"position": "BB", "action": "C"},
                {"position": "UTG+1", "action": "F"},
            ]},
            {"card": "Js", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "CO", "action": "R6", "size": 6},
                {"position": "BB", "action": "C"},
            ]},
            {"card": "Qc", "actions": [
                {"position": "BB", "action": "AI15", "size": 15},
                {"position": "CO", "action": "C"},
            ]},
        ],
    }
    projected, meta, reason = project_multiway_postflop(hand)
    assert_true(projected is not None and reason is None)
    assert_eq(projected["preflop_actions"].count("R"), 1)
    hand["_multiway_projection"] = meta
    hand["_multiway_projected_hand"] = projected
    devmap = {
        ("preflop", 0): {"hero_action": "R6", "gto_action": "R6",
                          "hero_freq": 1.0, "ev_loss": 0.0},
        ("flop", 0): {"hero_action": "R4.9", "gto_action": "R4.9",
                       "hero_freq": 0.01, "ev_loss": 0.01},
        ("turn", 0): {"hero_action": "R6", "gto_action": "R10.4",
                       "hero_freq": 0.0, "ev_loss": 0.54},
        ("river", 0): {"hero_action": "C", "gto_action": "C",
                        "hero_freq": 1.0, "ev_loss": 0.0},
    }

    hand_row, decisions = build_hand_rows(
        hand, "live:0819:h14", datetime(2026, 8, 19, tzinfo=timezone.utc),
        "raw", devmap,
    )

    postflop = [row for row in decisions if row["street"] != "preflop"]
    assert_true(postflop)
    assert_true(all(row["excluded"] for row in postflop))
    assert_true(all(row["ev_loss_bb"] is None for row in postflop))
    assert_true(all("multiway_structure_recast" in row["approx_flags"]
                    for row in postflop))
    assert_true(any(not row["excluded"] for row in decisions
                    if row["street"] == "preflop"))
    assert_eq(hand_row["total_ev_loss_bb"], 0.0)


def test_queue_source_normalization_repairs_legacy_missing_decision_index():
    """Old live queue rows omitted decision_idx/src; refresh backfills both."""
    import asyncio
    import queue_feed as qf

    class Conn:
        async def fetch(self, sql, hand_id, street):
            assert_eq((hand_id, street), ("live:x", "turn"))
            return [{"decision_idx": 1, "ev_loss_bb": 0.42,
                     "hand_source": "live", "gtow_hand_id": hand_id,
                     "street": street}]

    entries = [{"hand_id": "live:x", "street": "turn", "ev_loss_bb": 0.42}]
    fixed = asyncio.run(qf.normalize_source_entries(Conn(), entries))
    assert_eq(fixed[0]["decision_idx"], 1)
    assert_eq(fixed[0]["src"], "live")


def test_shared_queue_drill_prefers_newest_valid_source_sizing():
    """Link refresh must not revert a newly-added 17bb line to the oldest
    30bb source's unrelated bet sizes; persisted sources are chronological.
    """
    import asyncio
    import gtow_custom_url
    import queue_feed as qf

    old_source = qf._source_decisions
    old_load = qf._load_source_hand
    old_builder = gtow_custom_url.build_custom_spot_url

    async def fake_source(_conn, _entries):
        return [
            {"gtow_hand_id": "old-30bb", "spot_category": "turn"},
            {"gtow_hand_id": "new-17bb", "spot_category": "turn"},
        ]

    qf._source_decisions = fake_source
    qf._load_source_hand = lambda dec, **_kwargs: {"id": dec["gtow_hand_id"]}
    gtow_custom_url.build_custom_spot_url = (
        lambda hand, *_args, **_kwargs: f"https://trainer/{hand['id']}")
    try:
        url = asyncio.run(qf.queue_drill_url_from_sources(None, []))
    finally:
        qf._source_decisions = old_source
        qf._load_source_hand = old_load
        gtow_custom_url.build_custom_spot_url = old_builder

    assert_eq(url, "https://trainer/new-17bb")


def test_queue_url_changes_invalidate_bound_drill_settings_hash():
    """Any sizing/depth URL change must force an in-place GTOW Drill PATCH."""
    import queue_feed as qf

    assert_in("gtow_settings_hash = CASE", qf._MERGE_SQL)
    assert_in("drill_url IS DISTINCT FROM $5::text", qf._MERGE_SQL)
    assert_in("drill_url = COALESCE($5::text, drill_url)", qf._MERGE_SQL)


def test_trainer_refresh_merges_pending_scope_collision():
    """A legacy all-depth row that rebuilds to an occupied band is retired
    without losing its distinct source decisions or aborting the weekly run."""
    import asyncio
    import queue_feed as qf

    class Transaction:
        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return False

    class FakeConn:
        def __init__(self):
            self.execs = []

        async def fetch(self, _sql, *_args):
            return [{
                "id": 144, "spot_leaf": "MP_vs3bet_vMP_OOP",
                "status": "pending", "drill_url": "old-wide",
                "depth_scope": "all",
                "source_hands": [{"hand_id": "h1", "street": "preflop",
                                  "decision_idx": 1, "ev_loss_bb": 1.0,
                                  "src": "online"}],
            }]

        async def fetchrow(self, _sql, *_args):
            return {
                "id": 137,
                "source_hands": [
                    {"hand_id": "h1", "street": "preflop",
                     "decision_idx": 1, "ev_loss_bb": 1.0, "src": "online"},
                    {"hand_id": "h2", "street": "preflop",
                     "decision_idx": 1, "ev_loss_bb": 2.0, "src": "online"},
                ],
            }

        def transaction(self):
            return Transaction()

        async def execute(self, sql, *args):
            self.execs.append((sql, args))

    async def fake_normalize(_conn, entries):
        return entries

    async def fake_rebuild(_conn, _entries, depths=None):
        assert_eq(depths, list(qf.depths_for_scope("all")))
        return ("https://trainer?depth_list="
                "10.125%2C12.125%2C14.125%2C17.125%2C20.125%2C25.125")

    old_normalize = qf.normalize_source_entries
    old_rebuild = qf.queue_drill_url_from_sources
    qf.normalize_source_entries = fake_normalize
    qf.queue_drill_url_from_sources = fake_rebuild
    try:
        conn = FakeConn()
        tally = asyncio.run(qf.refresh_trainer_links(conn))
    finally:
        qf.normalize_source_entries = old_normalize
        qf.queue_drill_url_from_sources = old_rebuild

    assert_eq(tally, {"checked": 1, "updated": 1, "unresolved": 0})
    assert_eq(len(conn.execs), 2)
    assert_in("clear_reason='scope_dedupe'", conn.execs[0][0])
    assert_eq(conn.execs[0][1], (144,))
    assert_eq(conn.execs[1][1][0], 137)
    assert_eq(conn.execs[1][1][2], 2)
    assert_eq(conn.execs[1][1][3], 3.0)
    assert_not_in("gtow_drill_id=NULL", conn.execs[1][0])
    assert_in("gtow_training_started_at=NULL", conn.execs[1][0])
    assert_in("gtow_baseline_totals=NULL", conn.execs[1][0])


def test_trainer_refresh_preserves_working_url_when_rebuild_is_unavailable():
    import asyncio
    import queue_feed as qf

    class FakeConn:
        def __init__(self):
            self.execs = []

        async def fetch(self, _sql, *_args):
            return [{
                "id": 7, "spot_leaf": "BB_vs3bet_vEP_OOP",
                "status": "pending", "drill_url": "https://working",
                "depth_scope": "short", "source_hands": [{"hand_id": "h1"}],
            }]

        async def execute(self, sql, *args):
            self.execs.append((sql, args))

    async def normalize(_conn, entries):
        return [{**entries[0], "decision_idx": 0}]

    async def unavailable(*_args, **_kwargs):
        return None

    old_normalize = qf.normalize_source_entries
    old_rebuild = qf.queue_drill_url_from_sources
    qf.normalize_source_entries = normalize
    qf.queue_drill_url_from_sources = unavailable
    try:
        conn = FakeConn()
        tally = asyncio.run(qf.refresh_trainer_links(conn))
    finally:
        qf.normalize_source_entries = old_normalize
        qf.queue_drill_url_from_sources = old_rebuild

    assert_eq(tally, {"checked": 1, "updated": 1, "unresolved": 1})
    assert_eq(len(conn.execs), 1)
    sql, args = conn.execs[0]
    assert_in("source_hands=$2::jsonb", sql)
    assert_not_in("drill_url", sql)
    assert_not_in("gtow_training_started_at", sql)
    assert_eq(args[0], 7)


def test_live_detail_uses_persisted_parsed_json_not_raw_reparse():
    """Live detail buttons must analyze ledger_hands.parsed_json directly.

    Regression: tapping Hand 4 detail re-sent raw shorthand through the normal
    text parser, and Gemini produced a different hand (AA) than the already
    graded live hand (Js8h).  The callback path now consumes the persisted
    parsed_json and never asks the parser to reinterpret raw shorthand.
    """
    import asyncio
    import copy
    from telegram_bot.bot import PokerWizardBot
    from gemini_session import GeminiSessionManager as GeminiSession

    parsed = {
        "gametype": "MTTGeneral",
        "effective_bb": 12,
        "players_at_table": 8,
        "hero_position": "BB",
        "hero_hand": "Js8h",
        "preflop_actions": "F-F-F-F-F-F-C-X",
        "streets": [
            {"board": "Ts7hQh", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "X"},
            ]},
            {"card": "Kh", "actions": [
                {"position": "SB", "action": "R1.5", "size": 1.5},
                {"position": "BB", "action": "C"},
            ]},
            {"card": "2d", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R2", "size": 2},
                {"position": "SB", "action": "F"},
            ]},
        ],
    }
    calls = []

    def fake_analyze(hand):
        calls.append(copy.deepcopy(hand))
        return {"text": f"GTO data for {hand['hero_hand']}", "hand": hand}

    class SessionStub:
        def __init__(self):
            self.hand_contexts = {}
            self.pending_images = {42: [b"stale"]}
            self.prompt = None

        @staticmethod
        def _prepare_initial_teaching_digest(context):
            context["_teaching_digest"] = {"verified": True}

        @staticmethod
        def _initial_teaching_block(_context):
            return "ENRICHED TEACHING BLOCK"

        async def analyze_parsed_hand(self, chat_id, hand, **kwargs):
            context = fake_analyze(hand)
            self._prepare_initial_teaching_digest(context)
            self.hand_contexts[chat_id] = context
            self.pending_images.pop(chat_id, None)
            return context

        async def coach_parsed_hand(
                self, chat_id, context, *, hand_description, user_text,
                source_instruction, **kwargs):
            self.prompt = "\n".join([
                context["text"], self._initial_teaching_block(context),
                hand_description, source_instruction, user_text,
            ])
            response = "Js8h river bet 偏離。\nFOLLOWUP: BB river bluff 範圍是什麼？"
            clean, followups = GeminiSession.extract_followups(response)
            self.hand_contexts[chat_id]["followup_questions"] = followups
            return clean

    async def run_case():
        bot = PokerWizardBot.__new__(PokerWizardBot)
        bot.session_manager = SessionStub()
        bot._setup_user_token = lambda user_id, refresh_token: None
        bot._clear_user_token = lambda: None
        statuses = []

        async def on_status(msg):
            statuses.append(msg)

        response = await bot._analyze_live_parsed_hand(
            42, 7, "live:2026-07-11:hand4", parsed, on_status, "refresh-token")
        return bot, statuses, response

    bot, statuses, response = asyncio.run(run_case())

    assert_eq(calls[0]["hero_hand"], "Js8h",
              "solver analysis must receive persisted parsed_json hero hand")
    assert_eq(calls[0]["preflop_actions"], "F-F-F-F-F-F-C-X")
    assert_in("Hero BB J♠️8♥️", bot.session_manager.prompt)
    assert_in("ENRICHED TEACHING BLOCK", bot.session_manager.prompt)
    assert_true("AA" not in bot.session_manager.prompt,
                "live detail prompt must not contain a reparse-drifted AA hand")
    assert_true("FOLLOWUP" not in response,
                "visible response strips follow-up markers")
    assert_eq(bot.session_manager.hand_contexts[42]["followup_questions"],
              ["BB river bluff 範圍是什麼？"])
    assert_true(42 not in bot.session_manager.pending_images,
                "stale range images for prior hands are cleared")
    assert_in("live:2026-07-11:hand4", response)
    assert_true(any("GTO" in s for s in statuses))

    assert_eq(PokerWizardBot._decode_live_parsed_json('{"hero_hand":"Js8h"}'),
              {"hero_hand": "Js8h"})
    assert_eq(PokerWizardBot._decode_live_parsed_json("not json"), None)


def test_live_ledger_row_shapes():
    """Live decision rows carry source/grader/honesty + the same taxonomy
    columns online rows have (cross-source leaf equality is the contract)."""
    from live_flow import build_hand_rows
    from datetime import datetime, timezone
    devmap = {("preflop", 0): {"street": "preflop", "hero_action": "C",
                               "gto_action": "C", "hero_freq": 0.9, "gto_freq": 0.9,
                               "hero_action_label": "Call", "gto_action_label": "Call",
                               "all_freqs": {"C": 0.9}, "ev_loss": 0.0},
              ("turn", 0): {"street": "turn", "hero_action": "R3.35",
                            "gto_action": "R12.2", "hero_freq": 0.1, "gto_freq": 0.5,
                            "hero_action_label": "Bet 3.35bb",
                            "gto_action_label": "Bet 12.2bb",
                            "all_freqs": {}, "ev_loss": 0.14},
              ("river", 0): {"street": "river", "ungraded": True, "reason": "offrange"}}
    ts = datetime(2026, 7, 10, 12, 0, tzinfo=timezone.utc)
    hand_row, decs = build_hand_rows(_LIVE_HAND1, "live:2026-07-10:abc", ts,
                                     "raw text", devmap)
    assert_eq(hand_row["source"], "live")
    assert_eq(hand_row["intent_tag"], "uncertain")
    assert_eq(hand_row["boards"], "Jd5d5h2s9h")
    assert_eq(round(hand_row["total_ev_loss_bb"], 2), 0.14)
    by_key = {(d["street"], d["decision_idx"]): d for d in decs}
    t = by_key[("turn", 0)]
    assert_eq(t["source"], "live"); assert_eq(t["grader"], "own_pipeline")
    assert_eq(t["spot_leaf"], "turn:SRP:BBvEP:OOP:[x-x]:first_to_act")
    assert_in("chipev_grading", t["approx_flags"])
    assert_in("live_phase_unknown", t["approx_flags"])
    assert_true(not t["excluded"])
    r0 = by_key[("river", 0)]
    assert_true(r0["excluded"])                       # ungraded -> out of stats
    assert_in("unsolved:offrange", r0["approx_flags"])
    r1 = by_key[("river", 1)]                         # no dev at all
    assert_true(r1["excluded"])
    assert_in("unsolved:not_graded", r1["approx_flags"])
    # confidence is REAL (§7.2): unrepaired parse -> 1.0
    assert_eq(t["confidence"], 1.0)


def test_live_45bb_squeeze_large_preflop_size_snap_is_excluded():
    from datetime import datetime, timezone
    from live_flow import build_hand_rows, parse_block

    raw = ("Eff 45bb btn r2 sb call Hero bb r7 Kh8s btn fold sb call\n"
           "5s8c2c x b8 call\n7s x b14 call\nTd x x")
    hand = parse_block(raw)
    assert hand.get("tournament_type") is None
    assert hand["preflop_actions"] == "F-F-F-F-F-R2-C-R7-F-C"
    assert [a["action"] for a in hand["streets"][0]["actions"]] == ["X", "R8", "C"]
    assert [a["action"] for a in hand["streets"][1]["actions"]] == ["X", "R14", "C"]
    assert [a["action"] for a in hand["streets"][2]["actions"]] == ["X", "X"]
    _row, decisions = build_hand_rows(
        hand, "live:45bb-squeeze", datetime(2026, 12, 6, tzinfo=timezone.utc),
        raw, {("preflop", 0): {"hero_action": "R10.3", "gto_action": "C",
                               "hero_freq": 0, "gto_freq": 1, "ev_loss": 0.071}})
    preflop = next(d for d in decisions if d["street"] == "preflop")
    assert "sizing_snap" in preflop["approx_flags"]
    assert preflop["excluded"] is True
    assert preflop["recorded_action"] == "R7"
    assert preflop["recorded_size_bb"] == 7.0


def test_ungraded_live_node_preserves_queryable_solver_path():
    from datetime import datetime, timezone
    from live_flow import build_hand_rows, parse_block

    raw = ("Eff 45bb btn r2 sb call Hero bb r7 Kh8s btn fold sb call\n"
           "5s8c2c x b8 call")
    hand = parse_block(raw)
    params = {"gametype": "MTTGeneral", "depth": 50.125,
              "preflop_actions": "F-F-F-F-F-R2.3-C-R10.3-F-C",
              "board": "5s8c2c", "flop_actions": "X"}
    _row, decisions = build_hand_rows(
        hand, "live:45bb-offrange", datetime(2026, 12, 6, tzinfo=timezone.utc),
        raw, {("flop", 0): {"ungraded": True, "reason": "offrange",
                             "solver_params": params}})
    flop = next(d for d in decisions if d["street"] == "flop")
    assert flop["excluded"] is True
    assert flop["solver_params"] == params
    assert flop["recorded_size_bb"] == 8.0


def test_depth_escalation_reports_retry_no_solution(monkeypatch):
    import live_flow

    calls = []
    def fake_grade(hand):
        calls.append(hand["effective_bb"])
        return {("flop", 0): {"street": "flop", "ungraded": True,
                              "reason": "offrange" if len(calls) == 1 else "no_solution"}}

    monkeypatch.setattr(live_flow, "grade_hand", fake_grade)
    devmap, rescued, state = live_flow.grade_hand_with_escalation({"effective_bb": 45})
    assert calls == [45, 60.0, 80.0]
    assert rescued == set()
    assert devmap[("flop", 0)]["reason"] == "offrange"
    assert ("flop", 0) in state["no_solution_after_attempt_keys"]
    assert state["retry_trace"][("flop", 0)] == [
        {"depth_bb": 60.0, "status": "no_solution"},
        {"depth_bb": 80.0, "status": "no_solution"},
    ]


def test_depth_escalation_rescues_at_second_higher_depth(monkeypatch):
    import live_flow

    calls = []
    def fake_grade(hand):
        depth = hand["effective_bb"]
        calls.append(depth)
        if depth == 45:
            return {("flop", 0): {"street": "flop", "ungraded": True,
                                  "reason": "offrange"}}
        if depth == 60:
            return {("flop", 0): {"street": "flop", "ungraded": True,
                                  "reason": "no_solution"}}
        return {("flop", 0): {"street": "flop", "hero_action": "X",
                              "gto_action": "X", "hero_freq": 1,
                              "gto_freq": 1, "ev_loss": 0}}

    monkeypatch.setattr(live_flow, "grade_hand", fake_grade)
    devmap, rescued, state = live_flow.grade_hand_with_escalation({"effective_bb": 45})
    assert calls == [45, 60.0, 80.0]
    assert rescued == {("flop", 0)}
    assert not devmap[("flop", 0)].get("ungraded", False)
    assert state["rescued_depths"][("flop", 0)] == 80.0
    assert state["retry_trace"][("flop", 0)][-1] == {
        "depth_bb": 80.0, "status": "solved"}


def test_45bb_hand_graded_at_80bb_is_labeled_approximate_and_excluded():
    from datetime import datetime, timezone
    from live_flow import build_hand_rows, parse_block

    raw = ("Eff 45bb btn r2 sb call Hero bb r7 Kh8s btn fold sb call\n"
           "5s8c2c x b8 call")
    hand = parse_block(raw)
    row, decisions = build_hand_rows(
        hand, "live:depth80", datetime(2026, 12, 6, tzinfo=timezone.utc), raw,
        {("flop", 0): {"hero_action": "R8", "gto_action": "X",
                        "hero_freq": 0.2, "gto_freq": 0.8, "ev_loss": 0.5}},
        {("flop", 0)},
        {"depth": 80, "rescued_depths": {("flop", 0): 80.0},
         "retry_trace": {("flop", 0): [
             {"depth_bb": 60, "status": "no_solution"},
             {"depth_bb": 80, "status": "solved"}]}})
    flop = next(d for d in decisions if d["street"] == "flop")
    assert "depth_escalated:80" in flop["approx_flags"]
    assert "depth_escalation_large_gap" in flop["approx_flags"]
    assert flop["excluded"] is True
    assert flop["depth_retry_trace"][-1]["status"] == "solved"
    assert row["total_ev_loss_bb"] == 0


def test_live_confidence_reflects_repairs():
    """§5.2/§7.2 誠實層: a repaired live parse is a less certain judgment —
    confidence drops 0.1 per visible repair (floor 0.6), never a nominal 1.0."""
    import copy
    from datetime import datetime, timezone
    from live_flow import build_hand_rows
    ts = datetime(2026, 7, 10, 12, 0, tzinfo=timezone.utc)
    hand = copy.deepcopy(_LIVE_HAND1)
    hand["_repairs"] = ["HU pot 動作歸屬修補", "花色補全（rainbow）"]
    _, decs = build_hand_rows(hand, "live:x", ts, "raw", {})
    assert_true(decs, "expected decision rows")
    assert_true(all(d["confidence"] == 0.8 for d in decs),
                f"2 repairs -> 0.8, got {decs[0]['confidence']}")
    hand["_repairs"] = ["r"] * 9
    _, decs = build_hand_rows(hand, "live:x", ts, "raw", {})
    assert_true(all(d["confidence"] == 0.6 for d in decs), "floor at 0.6")


def test_missing_token_size_excludes_live_decisions_from_stats():
    """An attributable but unsized action stays reviewable while §5.2
    excludes every dependent decision from EV statistics."""
    import copy
    from datetime import datetime, timezone
    from live_flow import build_hand_rows

    hand = copy.deepcopy(_LIVE_HAND1)
    hand["_parse_flags"] = ["preflop:UTG+1:size_missing"]
    _, decs = build_hand_rows(
        hand, "live:unsized", datetime(2026, 7, 10, tzinfo=timezone.utc),
        "raw", {})
    assert_true(decs)
    assert_true(all(d["excluded"] for d in decs))
    assert_true(all(d["confidence"] == 0.5 for d in decs))
    assert_true(all("parse_uncertain" in d["approx_flags"] for d in decs))


def test_shared_drill_url_policy():
    """Standard preflop families share GTOW enum shortcuts."""
    from gtow_trainer_url import drill_url_for_spot
    from spot_leaderboard import _drill_url
    from live_flow import drill_url_for
    # a leaderboard row and a live decision describing the SAME spot
    row = {"spot_category": "RFI", "spot_leaf": "BTN_RFI", "hero_pos": "BTN",
           "hero_cat": "LP", "villain_cat": None, "ip_oop": None}
    dec = {"spot_category": "RFI", "position": "BTN", "hero_cat": "LP",
           "villain_cat": None, "ip_oop": None, "pot_type": None, "eff_stack": None}
    u_row = _drill_url(row, None)
    u_dec = drill_url_for(dec)
    assert_true(u_row and u_dec)
    assert_eq(u_row, u_dec)
    assert_in("fh_hero=BTN", u_row)
    assert_in("fh_actions=vsSRP", drill_url_for({**dec, "spot_category": "vsOpen"}))
    # postflop/cold spots require a source hand; unsupported category -> None
    u_pf = drill_url_for_spot("flop", hero_cat="BB", villain_cat="LP",
                              ip_oop="OOP", pot_type="SRP")
    assert_eq(u_pf, None)
    assert_true(drill_url_for_spot("vs3bet", hero_cat="BB"))
    assert_eq(drill_url_for_spot("discarded"), None)


def test_queue_aging_and_single_upsert_policy():
    """Queue lifecycle + single-policy upsert: (a) the weekly plan re-surfaces
    prescribed-but-uncleared items (§14.2); (b) the drain only promotes pending
    rows; (c) the ONE enqueue lives in queue_feed and live_flow re-exports it
    (§5.2, PR #92 dedup spirit) — the merge path only touches OPEN drill rows of
    the same leaf."""
    from scorecard import QUEUE_SQL
    import live_flow
    import queue_feed
    assert_in("status IN ('pending', 'prescribed')", QUEUE_SQL)
    assert_in("prescribed_week", QUEUE_SQL)
    assert_in("(status = 'pending') DESC", QUEUE_SQL)             # pending first
    # single policy: live_flow.enqueue IS queue_feed.enqueue (no second copy)
    assert_true(live_flow.enqueue is queue_feed.enqueue)
    assert_in("kind = 'drill' AND status IN ('pending', 'prescribed')",
              queue_feed._OPEN_DRILL_SQL)                        # merge only into open drill row
    assert_in("ORDER BY (status = 'pending') DESC, last_added DESC LIMIT 1",
              queue_feed._OPEN_DRILL_SQL)                        # single open row, pending-first
    assert_in("$7::jsonb", queue_feed._INSERT_SQL)              # store arrays, not JSON strings
    assert_in("kind, added_by, source", queue_feed._INSERT_SQL)
    assert_in("review_anchor_url, review_anchor_street", queue_feed._INSERT_SQL)


def test_queue_page_runtime_uses_source_isolated_ev_order():
    import asyncio
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    class FakePool:
        async def fetch(self, sql, *_args):
            if "FROM drill_queue" in sql:
                return [
                    {"id": 1, "status": "prescribed", "source": "online",
                     "source_hands": [
                         {"hand_id": "o1", "street": "preflop",
                          "decision_idx": 0, "ev_loss_bb": 5.0},
                         {"hand_id": "o3", "street": "flop",
                          "decision_idx": 0, "ev_loss_bb": 1.0},
                         {"hand_id": "l1", "street": "preflop",
                          "decision_idx": 0, "ev_loss_bb": 4.0}],
                     "total_ev_loss_bb": 10.0},
                    {"id": 2, "status": "pending", "source": "live",
                     "source_hands": [{
                         "hand_id": "l2", "street": "turn",
                         "decision_idx": 0, "ev_loss_bb": 0.2}],
                     "total_ev_loss_bb": 0.2},
                    {"id": 3, "status": "prescribed", "source": "online",
                     "source_hands": [{
                         "hand_id": "o2", "street": "flop",
                         "decision_idx": 0, "ev_loss_bb": 4.0}],
                     "total_ev_loss_bb": 4.0},
                ]
            if "FROM ledger_hands" in sql:
                return [
                    {"gtow_hand_id": "o1", "source": "online"},
                    {"gtow_hand_id": "o2", "source": "online"},
                    {"gtow_hand_id": "o3", "source": "online"},
                    {"gtow_hand_id": "l1", "source": "live"},
                    {"gtow_hand_id": "l2", "source": "live"},
                ]
            raise AssertionError(sql)

    bot = object.__new__(PokerWizardBot)
    bot.db = SimpleNamespace(pool=FakePool())
    rows, total, page = asyncio.run(bot._fetch_queue_page(0))

    assert_eq([row["id"] for row in rows], [1, 3, 2])
    assert_eq([row["track_ev_loss_bb"] for row in rows], [6.0, 4.0, 0.2])
    assert_eq((total, page), (3, 0))


def test_queue_feed_scan_sql_shape():
    """The online scan reuses the leaderboard honesty predicate verbatim, gates
    drills by n>=MIN_N AND total>=MIN_TOTAL over lossy decisions, aggregates
    reviews per hand (worst decision drives leaf/label), and tags every
    source_hands entry with the §5.2 dedupe key + src."""
    import queue_feed as qf
    ds = qf._drill_scan_sql()
    assert_in("NOT excluded AND NOT discarded AND spot_leaf IS NOT NULL "
              "AND source='online'", ds)
    assert_in("confidence >= 0.8", ds)
    assert_in("ev_loss_bb >= $2", ds)                           # lossy floor
    assert_in("HAVING count(*) >= $3 AND sum(ev_loss_bb) >= $4", ds)
    assert_in("ORDER BY sum(ev_loss_bb) DESC", ds)              # EV-weighted, never freq (§7.3)
    for k in ("'hand_id'", "'street'", "'decision_idx'", "'ev_loss_bb'",
              "'taken_code'", "'best_code'", "'src'"):
        assert_in(k, ds)
    assert_in("array_agg(played_at ORDER BY played_at) played_ats", ds)  # for re-open gate
    rs = qf._REVIEW_SCAN_SQL
    assert_in("GROUP BY gtow_hand_id", rs)                      # one review per hand
    assert_in("(array_agg(spot_leaf     ORDER BY ev_loss_bb DESC))[1] spot_leaf", rs)
    assert_in("ev_loss_bb >= $2", rs)
    assert_eq(qf.QUEUE_DRILL_MIN_N, 3)
    assert_eq(qf.QUEUE_DRILL_MIN_TOTAL_BB, 3.0)
    assert_eq(qf.QUEUE_REVIEW_MIN_BB, 5.0)
    assert_eq(qf.QUEUE_SCAN_WINDOW_DAYS, 60)


def test_queue_label_never_embeds_action_tendency():
    """Bias belongs to Telegram training info, never the persisted Drill name."""
    import queue_feed as qf
    row = {"spot_leaf": "HJ_vs3bet_SB_IP", "spot_category": "vs3bet",
           "hero_cat": "MP", "villain_cat": "SB", "ip_oop": "IP",
           "hero_pos": "HJ"}
    bias = {"direction": "overfold", "label": "棄牌過多", "n": 10,
            "ev_loss_bb": 12.69, "share": 0.838}
    assert_eq(qf.drill_label(row, bias), "MP IP vs SB 3bet")
    plain = qf.drill_label(row, None)
    assert_eq(plain, "MP IP vs SB 3bet")


def test_action_bias_queue_migration_is_sparse_and_auditable():
    from pathlib import Path
    root = Path(__file__).resolve().parents[2]
    sql = (root / "supabase/migrations/20260713150000_drill_queue_action_bias.sql").read_text()
    for col in ("bias_key", "bias_direction", "bias_n", "bias_ev_loss_bb", "bias_share"):
        assert_in(col, sql)
    assert_in("bias_direction IS NULL", sql)


def test_queue_feed_dedupe_and_reopen():
    """§5.2 idempotency primitives: entry_key identity, Python-side diff that
    only adds fresh entries' EV, and the re-open route (merge / insert / skip)."""
    from datetime import datetime, timezone, timedelta
    import queue_feed as qf
    e = {"hand_id": "h1", "street": "flop", "decision_idx": 0,
         "ev_loss_bb": 0.5, "src": "online"}
    assert_eq(qf.entry_key(e), ("h1", "flop", 0))
    assert_eq(qf.entry_key({**e, "src": "live", "ev_loss_bb": 0.7}),
              qf.entry_key(e))  # same semantic decision, not two EV samples
    existing = [e]
    incoming = [dict(e), {"hand_id": "h2", "street": "turn", "decision_idx": 1,
                          "ev_loss_bb": 0.3, "src": "online"}]
    fresh, add_ev = qf.diff_new_entries(existing, incoming)
    assert_eq(len(fresh), 1)                                    # h1 deduped
    assert_eq(fresh[0]["hand_id"], "h2")
    assert_eq(add_ev, 0.3)                                      # only NEW ev added
    assert_eq(qf.diff_new_entries(existing, [dict(e)]), ([], 0.0))  # nothing new -> noop
    # dedupe within a single incoming batch
    assert_eq(len(qf.dedupe_entries([dict(e), dict(e)])), 1)
    assert_eq(len(qf.dedupe_entries([dict(e), {**e, "src": "live"}])), 1)
    # re-open routing
    c = datetime(2026, 7, 1, tzinfo=timezone.utc)
    assert_eq(qf.reopen_decision(True, None, []), "merge")     # open row exists
    assert_eq(qf.reopen_decision(False, None, []), "insert")   # never seen
    assert_eq(qf.reopen_decision(False, c, [c + timedelta(days=1)]), "skip")   # 1 new < 2
    assert_eq(qf.reopen_decision(False, c, [c + timedelta(days=1),
                                            c + timedelta(days=2)]), "insert")  # >=2 new
    assert_eq(qf.reopen_decision(False, c, [c - timedelta(days=1)]), "skip")   # pre-clear only


def test_queue_feed_quota_mix():
    """Weekly plan drains a per-kind quota (§7): 3 drill + 2 review, a short kind
    topped up from the other, pending-first / EV-desc order preserved."""
    import queue_feed as qf
    rows = [
        {"kind": "drill", "id": 1}, {"kind": "drill", "id": 2},
        {"kind": "review", "id": 3}, {"kind": "drill", "id": 4},
        {"kind": "drill", "id": 5}, {"kind": "review", "id": 6},
        {"kind": "drill", "id": 7},
    ]
    ids = [r["id"] for r in qf.mix_queue_quota(rows, 3, 2, 5)]
    assert_eq(ids, [1, 2, 3, 4, 6])                             # 3 drill + 2 review, order kept
    alld = [{"kind": "drill", "id": i} for i in range(6)]
    assert_eq([r["id"] for r in qf.mix_queue_quota(alld, 3, 2, 5)], [0, 1, 2, 3, 4])  # backfill
    assert_eq(qf.mix_queue_quota([], 3, 2, 5), [])


def test_queue_feed_qex_submenu_callback_data():
    """qex sub-menu: stable decision keys in callback_data (never the spot_leaf
    string — 64-byte limit), street order, and only material EV loss appears.
    Solver frequency / BEST_MOVE metadata belongs in Study, not this picker."""
    import queue_feed as qf
    decs = [
        {"id": 71, "gtow_hand_id": "TM586000071", "street": "river", "decision_idx": 0, "spot_category": "river",
         "spot_leaf": "river:SRP:SBvBB:OOP:[b-c|x-b-c]:vs_bet", "hero_cat": "SB",
         "villain_cat": "BB", "ip_oop": "OOP", "position": "SB", "ev_loss_bb": 22.7},
        {"id": 70, "gtow_hand_id": "TM586000070", "street": "flop", "decision_idx": 0, "spot_category": "flop",
         "spot_leaf": "flop:SRP:SBvBB:OOP:[b-c]:first_to_act", "hero_cat": "SB",
         "villain_cat": "BB", "ip_oop": "OOP", "position": "SB", "ev_loss_bb": 0.0,
         "taken_freq": 0.023, "correctness": "INACCURACY"},
    ]
    rows = qf.qex_submenu(decs, 123456)
    assert_eq(rows[0]["callback_data"], "qad2:123456:TM586000070:flop:0")  # flop first
    assert_eq(rows[1]["callback_data"], "qad2:123456:TM586000071:river:0")
    assert_true(all(len(r["callback_data"]) <= 64 for r in rows))
    assert_true(all(len(r["text"]) <= 60 for r in rows))
    assert_true(all(term not in rows[0]["text"] for term in
                    ("2.3%", "低頻分支", "主要策略", "GTO 頻率", "EV 差小", "打對")))
    assert_not_in("bb", rows[0]["text"])
    assert_in("損失 22.7bb", rows[1]["text"])


def test_live_add_menu_filters_live_decisions_and_emits_qad2_buttons():
    """lvadd's menu must list only graded live ledger decisions for that hand
    and reuse qex_submenu's stable qad2 callback path with sentinel queue_id=0."""
    import asyncio
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    captured = {}

    class FakePool:
        async def fetch(self, sql, *args):
            captured["sql"] = sql
            captured["args"] = args
            assert_in("source='live'", sql)
            assert_in("NOT excluded", sql)
            assert_in("NOT discarded", sql)
            return [{
                "id": 70,
                "gtow_hand_id": "live:2026-07-24:abc",
                "street": "flop",
                "decision_idx": 0,
                "spot_category": "flop",
                "spot_leaf": "flop:SRP:BBvBTN:OOP:[x-b-c]:vs_bet",
                "hero_cat": "BB",
                "villain_cat": "BTN",
                "ip_oop": "OOP",
                "position": "BB",
                "ev_loss_bb": 0.4,
            }]

    class FakeTgBot:
        def __init__(self):
            self.sent = []

        async def send_message(self, *args, **kwargs):
            self.sent.append((args, kwargs))

    bot = object.__new__(PokerWizardBot)
    bot.db = SimpleNamespace(pool=FakePool())
    tg = FakeTgBot()
    session = {"result": {"hands": [{
        "ok": True,
        "hand_id": "live:2026-07-24:abc",
    }]}}

    asyncio.run(bot._live_add_menu(SimpleNamespace(bot=tg), 99, session, 0))

    assert_eq(captured["args"], ("live:2026-07-24:abc",))
    assert_eq(tg.sent[0][0][0], 99)
    assert_in("Hand 1", tg.sent[0][0][1])
    markup = tg.sent[0][1]["reply_markup"].to_dict()
    flat = [button for row in markup["inline_keyboard"] for button in row]
    assert_eq(flat[0]["callback_data"],
              "qad2:0:live:2026-07-24:abc:flop:0")


def test_lvadd_callback_loads_owner_session_and_opens_live_add_menu():
    """The lvadd callback replaces the temporary guard: it loads the persisted
    live session and routes the requested hand index into _live_add_menu."""
    import asyncio
    import live_flow
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    captured = {"answers": [], "loads": []}

    class FakeAcquire:
        async def __aenter__(self):
            return "conn"

        async def __aexit__(self, exc_type, exc, tb):
            return False

    class FakePool:
        def acquire(self):
            return FakeAcquire()

    class FakeQuery:
        data = "lvadd:77:2"

        async def answer(self, text=None, **kwargs):
            captured["answers"].append((text, kwargs))

    async def fake_load_session(conn, sid):
        captured["loads"].append((conn, sid))
        return {"result": {"hands": [{"ok": True}] * 3}}

    async def fake_live_add_menu(context, chat_id, session, hand_idx):
        captured["menu"] = (chat_id, session, hand_idx)

    bot = object.__new__(PokerWizardBot)
    bot.db = SimpleNamespace(pool=FakePool())
    bot._is_owner = lambda _update: True
    bot._live_add_menu = fake_live_add_menu
    update = SimpleNamespace(
        callback_query=FakeQuery(),
        effective_chat=SimpleNamespace(id=99),
        effective_user=SimpleNamespace(id=556028753),
    )
    original = live_flow.load_session
    live_flow.load_session = fake_load_session
    try:
        asyncio.run(bot.handle_live_button(update, SimpleNamespace(bot=object())))
    finally:
        live_flow.load_session = original

    assert_eq(captured["loads"], [("conn", 77)])
    assert_eq(captured["answers"], [(None, {})])
    assert_eq(captured["menu"][0], 99)
    assert_eq(captured["menu"][2], 2)


def test_qad2_callback_preserves_colonated_live_hand_id():
    """qad2 parses qid from the left and street/decision_idx from the right
    so live:{date}:{hash} hand IDs survive intact."""
    import asyncio
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    captured = {}

    class FakeQuery:
        data = "qad2:0:live:2026-07-24:abc:flop:0"

        async def answer(self, text=None, **kwargs):
            captured["answer"] = (text, kwargs)

    async def fake_queue_add_manual(update, context, queue_id, decision_ref):
        captured["manual"] = (queue_id, decision_ref)

    bot = object.__new__(PokerWizardBot)
    bot._is_owner = lambda _update: True
    bot._queue_add_manual = fake_queue_add_manual
    update = SimpleNamespace(
        callback_query=FakeQuery(),
        effective_chat=SimpleNamespace(id=99),
        effective_user=SimpleNamespace(id=556028753),
    )

    asyncio.run(bot.handle_live_button(update, SimpleNamespace(bot=object())))

    assert_eq(captured["manual"],
              (0, ("live:2026-07-24:abc", "flop", 0)))


def test_queue_feed_qex_submenu_falls_back_for_legacy_unit_rows():
    """Dry-run/unit callers without hand identity can still use the old numeric
    callback; production DB rows should provide gtow_hand_id and use qad2."""
    import queue_feed as qf
    rows = qf.qex_submenu([{
        "id": 70, "street": "flop", "decision_idx": 0,
        "spot_category": "flop", "spot_leaf": "flop:x",
        "hero_cat": "SB", "villain_cat": "BB", "ip_oop": "OOP",
        "position": "SB", "ev_loss_bb": 0.0,
    }], 123456)
    assert_eq(rows[0]["callback_data"], "qad:123456:70")


def test_queue_feed_review_and_manual_items():
    """Review label (combo w/ suits + spot + ⚠近似), review URL fallback, and the
    manual drill item (kind/added_by/source, ev may be 0)."""
    from datetime import datetime, timezone
    import queue_feed as qf
    assert_eq(qf.pretty_hand("Qh8c"), "Q♥️8☘️")                   # four-colour suits
    assert_eq(qf.pretty_hand("AsKd"), "A♠️K🔷")
    assert_eq(qf.pretty_hand("T9s"), "T9s")                     # odd/non-exact passes through
    row = {"spot_category": "river", "spot_leaf": "river:SRP:SBvBB:OOP:[b-c|x-b-c]:vs_bet",
           "hero_cat": "SB", "villain_cat": "BB", "ip_oop": "OOP", "hero_pos": "SB",
           "hero_hand": "Qh8c", "max_ev": 22.7, "approx_flags": ["chipev_grading"],
           "played_at": datetime(2026, 6, 1, 3, 0, tzinfo=timezone.utc), "ref_hand_id": "abc"}
    lbl = qf.review_label(row)
    assert_true(lbl.startswith("復盤 6/1 Q♥️8☘️ "))                # exact combo in the label
    assert_in("−22.7bb", lbl)
    assert_not_in("⚠近似", lbl)                                 # no approx flag -> no warn
    assert_in("⚠近似", qf.review_label(dict(row, approx_flags=["sizing_snap"])))
    assert_in("⚠GTO 低頻路線 0.87%", qf.review_label(dict(
        row, rare_line=True, line_frequency=0.0087)))
    assert_in("⚠GTO 低頻路線 0.000505%", qf.review_label(dict(
        row, rare_line=True, line_frequency=0.00000505)))
    hinted = qf.review_label(dict(row, review_anchor_street="flop"))
    assert_in("（Flop 走了低頻分支，建議從 Flop 開始看）", hinted)
    # no raw_path -> Study link can't build -> day-range Analyze fallback
    assert_true(qf.review_url(row).startswith("https://app.gtowizard.com/analyze"))
    assert_true(qf.review_url({"ref_hand_id": "x"}) is None)   # no played_at -> no link
    # Normalized UTC storage must render GTOW/Taipei date, not raw UTC or +8h double-shift.
    evening = dict(row, played_at=datetime(2026, 7, 22, 11, 35, tzinfo=timezone.utc))
    assert_true(qf.review_label(evening).startswith("復盤 7/22 Q♥️8☘️ "))
    assert_in("2026-07-22", qf.review_url(evening))
    assert_not_in("2026-07-23", qf.review_url(evening))
    dec = {"gtow_hand_id": "h9", "street": "flop", "decision_idx": 1, "spot_category": "flop",
           "spot_leaf": "flop:SRP:BBvLP:OOP:[x-b]:vs_bet", "hero_cat": "BB", "villain_cat": "LP",
           "ip_oop": "OOP", "position": "BB", "pot_type": "SRP", "eff_stack": "medium",
           "ev_loss_bb": 0.0}
    exact = "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot"
    it = qf.manual_drill_item(dec, drill_url=exact)
    assert_eq((it["kind"], it["added_by"], it["source"]), ("drill", "manual", "manual"))
    assert_eq(it["ref_hand_id"], "h9")
    assert_eq(it["total_ev_loss_bb"], 0.0)                      # drilling a spot played right
    assert_eq(it["drill_url"], exact)
    assert_true(it["label"])
    assert_eq(it["source_hands"][0]["src"], "manual")


def test_queue_feed_low_frequency_review_anchor():
    """A review starts at the earliest prior <=5% hero branch, never at the
    lossy decision itself or a later bottleneck."""
    import queue_feed as qf
    decisions = [
        {"street": "preflop", "decision_idx": 0, "taken_freq": 1.0},
        {"street": "flop", "decision_idx": 0, "taken_freq": 0.023},
        {"street": "turn", "decision_idx": 0, "taken_freq": 0.01},
        {"street": "river", "decision_idx": 0, "taken_freq": 0.0},
    ]
    anchor = qf.low_frequency_anchor(decisions, "river", 0)
    assert_eq((anchor["street"], anchor["decision_idx"]), ("flop", 0))
    assert_true(qf.low_frequency_anchor(decisions[:1], "preflop", 0) is None)
    assert_true(qf.low_frequency_anchor(
        [{"street": "flop", "decision_idx": 0, "taken_freq": 0.051}],
        "turn", 0) is None)


def test_build_hand_solution_url_from_archive():
    """The /solutions Study URL is built straight from an archived hand detail's
    solved_action_sequence — pins the exact node the review decision was at,
    refuses (None) when the node is absent or un-solved (caller falls back), and
    for a first-to-act RFI (empty action line) emits the bare gametype+depth
    ROOT node (the opening range) rather than falling back."""
    from gtow_solution_url import build_hand_solution_url

    def gp(street, pos, sas, has_solution=True, selected=True):
        return {"real_game_action": {"position": pos},
                "real_game": {"current_street": {"type": street.upper()},
                              "board": "Kh6h4hQs8s"},
                "analysis_solved": {"available_actions": [{"selected": selected}]},
                "has_solution": has_solution, "depth": 34.692, "gametype": "MTTGeneral",
                "solved_action_sequence": sas}

    sas = {"preflop_actions": ["F", "F", "F", "F", "F", "F", "R3.5", "C"],
           "flop_actions": ["R2", "C"], "turn_actions": ["X", "R9", "C"],
           "river_actions": ["X", "R16.65"]}
    detail = {"game_analysis": {"game_points": [
        gp("preflop", "BB", {"preflop_actions": ["F"], "flop_actions": [],
                             "turn_actions": [], "river_actions": []}, selected=False),
        gp("river", "SB", sas)]}}

    url = build_hand_solution_url(detail, "SB", "river", 0)
    assert_true(url and url.startswith("https://app.gtowizard.com/solutions?"))
    assert_in("soltab=strategy", url)
    assert_in("preflop_actions=F-F-F-F-F-F-R3.5-C", url)
    assert_in("river_actions=X-R16.65", url)                    # exact node: hero faces the bet
    assert_in("board=Kh6h4hQs8s", url)
    assert_in("history_spot=15", url)                           # 8+2+3+2 actions into the node
    assert_true(build_hand_solution_url(detail, "BB", "river", 0) is None)   # wrong hero
    assert_true(build_hand_solution_url(detail, "SB", "turn", 0) is None)    # no such decision
    nosol = {"game_analysis": {"game_points": [gp("river", "SB", sas, has_solution=False)]}}
    assert_true(build_hand_solution_url(nosol, "SB", "river", 0) is None)    # unsolved node
    rfi = {"game_analysis": {"game_points": [gp("preflop", "UTG",
        {"preflop_actions": [], "flop_actions": [], "turn_actions": [], "river_actions": []})]}}
    rfi_url = build_hand_solution_url(rfi, "UTG", "preflop", 0)              # first-in RFI: ROOT node
    assert_true(rfi_url and rfi_url.startswith("https://app.gtowizard.com/solutions?"))
    assert_in("gametype=MTTGeneral", rfi_url)
    assert_in("depth=34.125", rfi_url)                                       # 34.692 → 34.125 (MTT .125 suffix)
    assert_in("soltab=strategy", rfi_url)
    assert_in("history_spot=0", rfi_url)                                     # no action line into the node
    assert_true("preflop_actions=" not in rfi_url)                          # bare root: no line params
    assert_true("board=" not in rfi_url)


def test_review_solution_url_replays_real_line_at_preflop_depth():
    """Queue review links must replay the real Analyze action stream at the
    hand's preflop depth, not reuse Analyzer's approximate solved line/depth.

    Production repro (6/9 Kd7d): real CO open R2.2 at 37.513bb should resolve
    onto the 40bb tree's R2.3 node.  The archived approximation instead says
    30.125bb/R2.1 and the river game-point depth is 29.11; both are wrong URL
    inputs for reviewing the original hand.
    """
    from urllib.parse import parse_qs, urlparse
    from gtow_solution_url import build_hand_solution_url

    def gp(street, pos, code, betsize, board, sas, *, selected=False,
           has_solution=False, depth="30.125"):
        return {
            "real_game_action": {"position": pos, "code": code,
                                 "betsize": str(betsize),
                                 "type": "RAISE" if code.startswith("R") else code},
            "real_game": {"current_street": {"type": street.upper()},
                          "board": board},
            "analysis_solved": {"available_actions": [{"selected": selected}]},
            "has_solution": has_solution, "depth": depth,
            "gametype": "MTTGeneral", "solved_action_sequence": sas,
        }

    stale = {"preflop_actions": ["F", "F", "F", "F", "R2.1", "F", "F", "C"],
             "flop_actions": ["X", "R3.15", "C"], "turn_actions": ["X", "X"],
             "river_actions": ["R23.7"]}
    actions = [
        ("PREFLOP", "UTG", "F", 0), ("PREFLOP", "UTG+1", "F", 0),
        ("PREFLOP", "LJ", "F", 0), ("PREFLOP", "HJ", "F", 0),
        ("PREFLOP", "CO", "R2.2", 2.2), ("PREFLOP", "BTN", "F", 0),
        ("PREFLOP", "SB", "F", 0), ("PREFLOP", "BB", "C", 2.2),
        ("FLOP", "BB", "X", 0), ("FLOP", "CO", "R3.05", 3.05),
        ("FLOP", "BB", "C", 3.05), ("TURN", "BB", "X", 0),
        ("TURN", "CO", "X", 0), ("RIVER", "BB", "RAI", 23.71),
        ("RIVER", "CO", "F", 0),
    ]
    gps = [gp(st, pos, code, size, "7c5c3hJd2d", stale,
              selected=(st == "RIVER" and pos == "CO"),
              has_solution=(st == "RIVER" and pos == "CO"),
              depth="29.11" if st == "RIVER" else "30.125")
           for st, pos, code, size in actions]
    detail = {"players_dealt": 8, "boards": ["7c5c3hJd2d"],
              "game_analysis": {"game_points": gps}}

    captured = {}
    def fake_resolver(hand, street, idx):
        captured.update(hand=hand, street=street, idx=idx)
        return {"preflop_actions": "F-F-F-F-R2.3-F-F-C",
                "flop_actions": "X-R3.3-C", "turn_actions": "X-X",
                "river_actions": "RAI", "history_spot": 14,
                "depth": 40.125, "gametype": "MTTGeneral"}

    url = build_hand_solution_url(
        detail, "CO", "river", 0, preflop_depth_bb=37.513,
        resolver=fake_resolver)
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["depth"], ["40.125"])
    assert_eq(qs["preflop_actions"], ["F-F-F-F-R2.3-F-F-C"])
    assert_eq(captured["hand"]["preflop_actions"], "F-F-F-F-R2.2-F-F-C")
    assert_eq(captured["hand"]["effective_bb"], 37.513)
    assert_eq(captured["hand"]["streets"][2]["actions"][0]["action"], "R23.71")
    assert_true(build_hand_solution_url(
        detail, "CO", "river", 0, preflop_depth_bb=37.513,
        resolver=lambda *_: (_ for _ in ()).throw(RuntimeError("cache miss"))) is None,
        "strict queue path must not fall back to the known-wrong archived line")


def test_review_solution_link_repairs_next_actions_rounding_and_marks_rare_line():
    """Production repro 8bbfdb87: next-actions calls the river bet ``R19``
    while spot-solution addresses the same branch as ``R18.5``.  The review
    link must validate the destination, repair to the solution action code,
    and expose the branch frequency instead of opening a no-solution page.
    """
    from gtow_solution_url import build_hand_solution_link

    sas = {"preflop_actions": ["F", "R2.3", "F", "F", "F", "F", "F", "R9.8", "C"],
           "flop_actions": ["X", "R5.3", "C"], "turn_actions": ["X", "X"],
           "river_actions": ["R18.5"]}
    gp = {
        "real_game_action": {"position": "UTG+1", "code": "F"},
        "real_game": {"current_street": {"type": "RIVER"},
                      "board": "AsTh9dQc3h"},
        "analysis_solved": {"available_actions": [{"selected": True}]},
        "has_solution": True, "depth": "47.72", "gametype": "MTTGeneral",
        "solved_action_sequence": sas,
    }
    preflop_gp = {
        "real_game_action": {"position": "UTG", "code": "F", "betsize": "0"},
        "real_game": {"current_street": {"type": "PREFLOP"}, "board": ""},
        "analysis_solved": {"available_actions": []}, "has_solution": False,
    }
    detail = {"players_dealt": 7, "boards": ["AsTh9dQc3h"],
              "game_analysis": {"game_points": [preflop_gp, gp]}}
    resolved = {
        "preflop_actions": "F-R2.3-F-F-F-F-F-R9.8-C",
        "flop_actions": "X-R5.3-C", "turn_actions": "X-X",
        "river_actions": "R19", "history_spot": 15,
        "depth": 50.125, "gametype": "MTTGeneral",
    }
    calls = []

    def fake_getter(**params):
        calls.append(params.get("river_actions", ""))
        if params.get("river_actions") == "":
            return {"action_solutions": [
                {"action": {"code": "X", "betsize": "0"},
                 "total_frequency": 0.721},
                {"action": {"code": "R11", "betsize": "11"},
                 "total_frequency": 0.0087},
                {"action": {"code": "R18.5", "betsize": "18.5"},
                 "total_frequency": 0.000005},
            ]}
        if params.get("river_actions") == "R18.5":
            return {"action_solutions": [{"action": {"code": "C"}}]}
        return None

    link = build_hand_solution_link(
        detail, "UTG+1", "river", 0, preflop_depth_bb=47.72,
        resolver=lambda *_: resolved, spot_solution_getter=fake_getter)
    assert_true(link is not None)
    assert_in("river_actions=R18.5", link["url"])
    assert_not_in("river_actions=R19", link["url"])
    assert_eq(link["requested_action_code"], "R19")
    assert_eq(link["resolved_action_code"], "R18.5")
    assert_eq(link["line_frequency"], 0.000005)
    assert_true(link["rare_line"])
    assert_eq(calls, ["R19", "", "R18.5"])


def test_queue_review_study_url_passes_decision_effective_depth():
    """queue_feed must pass the ledger decision solver depth into the strict
    real-action review-link builder; ledger_hands.preflop_depth_bb is only the
    hero/list-row stack and can be too deep when short blinds remain."""
    import gzip
    import tempfile
    import gtow_solution_url
    import queue_feed as qf

    with tempfile.NamedTemporaryFile(suffix=".json.gz") as raw:
        with gzip.open(raw.name, "wt") as fh:
            json.dump({"game_analysis": {"game_points": []}}, fh)
        calls = []
        old = gtow_solution_url.build_hand_solution_link
        def fake(detail, hero, street, idx, **kw):
            calls.append((hero, street, idx, kw))
            return {"url": "https://app.gtowizard.com/solutions?depth=40.125",
                    "line_frequency": 0.25, "rare_line": False}
        gtow_solution_url.build_hand_solution_link = fake
        try:
            url = qf._study_solution_url({
                "raw_path": raw.name, "hero_pos": "CO", "worst_street": "river",
                "worst_idx": 0, "preflop_depth_bb": 50.0,
                "played_depth_bb": 50.0, "solver_depth_bb": 11.0,
            })
        finally:
            gtow_solution_url.build_hand_solution_link = old
    assert_in("depth=40.125", url)
    assert_eq(calls, [("CO", "river", 0, {"preflop_depth_bb": 11.0})])


def test_queue_review_study_url_falls_back_to_played_depth_when_solver_missing():
    import queue_feed as qf
    assert_eq(qf._decision_effective_depth({
        "preflop_depth_bb": 50.0, "played_depth_bb": 50.0, "solver_depth_bb": 11.0,
    }), 11.0)
    assert_eq(qf._decision_effective_depth({
        "preflop_depth_bb": 37.5, "played_depth_bb": 37.5, "solver_depth_bb": None,
    }), 37.5)


def test_scorecard_queue_quota_and_weekly_scan():
    """Scorecard §7: QUEUE_SQL exposes kind/ref_hand_id + the freshness columns;
    fetch_drill_queue delegates the slate to plan_scheduler; the weekly run
    scans the online window BEFORE building/draining the plan (§5.4).

    The per-kind mix_queue_quota split was replaced by the two-track slate
    (online 3 / live 2 with backlog rotation): a per-kind quota alone let
    W28/W29 rows re-take every seat and left live rows structurally unpickable.
    """
    from scorecard import QUEUE_SQL, QUEUE_SLOTS
    from plan_scheduler import TRACK_SLOTS
    assert_in("kind, ref_hand_id", QUEUE_SQL)
    assert_in("(status = 'pending') DESC", QUEUE_SQL)
    for column in ("surfaced_count", "last_surfaced_at", "source_hands"):
        assert_in(column, QUEUE_SQL)
    assert_eq((TRACK_SLOTS["online"], TRACK_SLOTS["live"]), (3, 2))
    assert_eq(QUEUE_SLOTS, 5)
    import queue_feed as qf
    assert_in("preflop_depth_bb", qf._HAND_META_SQL)


def test_weekly_payload_review_buttons():
    """Weekly buttons: review items ride 🔍 解法 (Solution URL) + ✔ 完成 (qcl) + ➕ 加練
    (qex) callbacks; drill items open the detail/provisioning menu."""
    from scorecard import weekly_tg_payload
    d = {"per100": 3.0, "delta": 0.0, "weekly_series": [], "focus": [],
         "leaderboard": [], "readback": [], "honesty": {},
         "drill_queue": [
             {"id": 11, "kind": "drill", "label": "BB 面對 SB 開池", "spot_leaf": "x",
              "drill_url": "https://app.gtowizard.com/practice/trainer?a=1",
              "n_sources": 3, "total_ev_loss_bb": 1.2, "status": "pending"},
             {"id": 12, "kind": "review", "label": "復盤 6/1 河牌面對下注 −22.7bb",
              "spot_leaf": "y", "ref_hand_id": "abc",
              "drill_url": "https://app.gtowizard.com/solutions?node=worst",
              "review_anchor_url": "https://app.gtowizard.com/solutions?node=flop",
              "review_anchor_street": "flop",
              "total_ev_loss_bb": 22.7, "status": "pending"},
         ]}
    payload = weekly_tg_payload("2026-W28", d)
    flat = [b for row in payload["buttons"] for b in row]
    cbs = [b.get("callback_data") for b in flat if b.get("callback_data")]
    assert_in("qcl:12:0:completed:plan", cbs)                  # review 完成
    assert_in("qex:12", cbs)                                   # review 加練
    assert_in("qdet:11:0:plan", cbs)
    assert_true(any("🎯" in b["text"] and b.get("callback_data") == "qdet:11:0:plan"
                    for b in flat))
    assert_true(all(len(b["text"]) <= 14 for b in flat))
    assert_true(any("解法" in b["text"] and b.get("url", "").endswith("node=worst")
                    for b in flat))
    assert_true(any("Flop" in b["text"] and b.get("url", "").endswith("node=flop")
                    for b in flat))
    # Both recommendation kinds share one EV-ordered section.
    assert_in("本週建議", payload["html"])
    assert_in("🔍", payload["html"])
    assert_in("🎯", payload["html"])


def test_queue_clear_refreshes_message_with_remaining_items():
    """qcl refreshes the same Telegram message (renumbered buttons included)
    and renders an explicit empty state instead of requiring another /queue."""
    from telegram_bot.bot import _queue_payload

    rows = [
        {"id": 12, "kind": "review", "label": "復盤 A", "spot_leaf": "a",
         "drill_url": "https://example.com/a", "review_anchor_url": "https://example.com/flop",
         "review_anchor_street": "flop", "status": "pending",
         "n_sources": 1, "total_ev_loss_bb": 12.0},
        {"id": 13, "kind": "drill", "label": "練習 B", "spot_leaf": "b",
         "drill_url": "https://example.com/b", "status": "pending",
         "n_sources": 3, "total_ev_loss_bb": 3.0},
    ]
    html, buttons = _queue_payload(rows[1:])
    assert_in("練習佇列</b>（1 項）", html)
    assert_in("qdet:13:0", [b.get("callback_data") for b in buttons[0]])
    assert_in("qcl:13:0:completed",
              [b.get("callback_data") for b in buttons[0]])
    assert_in("✔ 1 完成", [b.get("text") for b in buttons[0]])
    empty_html, empty_buttons = _queue_payload([])
    assert_in("已清空", empty_html)
    assert_eq(empty_buttons, [])

    review_html, review_buttons = _queue_payload(rows[:1])
    review_flat = [b for row in review_buttons for b in row]
    assert_true(any(b.get("url") == "https://example.com/flop" and "Flop" in b["text"]
                    for b in review_flat))
    assert_true(any(b.get("url") == "https://example.com/a" and "損失" in b["text"]
                    for b in review_flat))



def test_queue_drill_row_uses_compact_spot_and_keeps_bias_in_telegram_only():
    """Persisted legacy labels cannot leak verbose prose/bias into Drill names."""
    from telegram_bot.bot import _queue_payload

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
    assert_in("🎯 1. SRP｜BB OOP｜轉牌 vs Bet｜翻牌 x-b-c", html)
    assert_in("明顯傾向：棄牌過多（7 手，共損失 4.20bb）", html)
    title_line = next(line for line in html.splitlines() if line.startswith("🎯 1."))
    assert_not_in("棄牌過多", title_line)


def test_queue_drill_detail_completion_is_direct_and_not_threshold_gated():
    """Completion stays available without a redundant confirmation submenu."""
    from types import SimpleNamespace
    from telegram_bot.bot import _queue_drill_detail_payload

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
    assert_in("SRP｜BB OOP｜轉牌 vs Bet｜翻牌 x-b-c", html)
    assert_not_in("你 BB 在 OOP", html)
    assert_in("明顯傾向：棄牌過多（7 手，共損失 4.20bb）", html)
    assert_in("3/30 hands", html)
    assert_in("尚未達標", html)
    assert_in("隨時完成", html)
    assert_not_in("完成或清除", html)
    assert_true(any(button.get("url") == item["drill_url"] for button in flat))
    assert_in("qsrc:13:0:2", [button.get("callback_data") for button in flat])
    callbacks = [button.get("callback_data") for button in flat]
    assert_in("qcl:13:2:completed", callbacks)
    assert_not_in("qcf:13:2", callbacks)
    assert_true(any(button.get("text") == "✔ 完成" for button in flat))


def test_queue_drill_refresh_shows_visible_success_time():
    """An unchanged GTOW result must still visibly confirm the refresh."""
    from types import SimpleNamespace
    from telegram_bot.bot import _queue_drill_detail_payload

    html, _buttons = _queue_drill_detail_payload(
        {
            "id": 39, "label": "SB OOP vs MP Open+Call (≤20bb)",
            "spot_category": "vsRaiseCall",
            "spot_leaf": "SB_vsRaiseCall_vMP_OOP",
            "drill_url": "https://app.gtowizard.com/practice/trainer?a=1",
            "n_sources": 4, "total_ev_loss_bb": 5.7,
        },
        SimpleNamespace(created=False, name="SB OOP vs MP Open+Call (≤20bb)"),
        SimpleNamespace(total_hands=1, played_moves=1, gto_score=1.0,
                        total_ev_loss_bb=0.0),
        SimpleNamespace(sessions=1, total_hands=1, played_moves=1,
                        gto_score=1.0, total_ev_loss_bb=0.0),
        refreshed_at="01:23:45",
    )

    assert_in("成績已更新：01:23:45", html)



def test_weekly_drill_detail_opens_new_message_without_replacing_plan():
    """A qdet callback from the weekly plan provisions the Drill as usual but
    presents the detail card in a new message. Refreshes on that detail card
    remain in-place, and weekly completion only relabels the tapped button."""
    import asyncio
    from types import SimpleNamespace
    from telegram import InlineKeyboardButton, InlineKeyboardMarkup
    from telegram_bot.bot import (_present_queue_detail,
                                  PokerWizardBot)

    class FakeQuery:
        def __init__(self):
            self.edits = []
        async def edit_message_text(self, *args, **kwargs):
            self.edits.append((args, kwargs))

    class FakeBot:
        def __init__(self):
            self.sends = []
        async def send_message(self, *args, **kwargs):
            self.sends.append((args, kwargs))

    query, bot = FakeQuery(), FakeBot()
    context = SimpleNamespace(bot=bot)
    asyncio.run(_present_queue_detail(
        query, context, 777, "detail", None, new_message=True))
    assert_eq(len(bot.sends), 1)
    assert_eq(query.edits, [])
    asyncio.run(_present_queue_detail(
        query, context, 777, "refreshed", None, new_message=False))
    assert_eq(len(query.edits), 1)

    markup = InlineKeyboardMarkup([[
        InlineKeyboardButton("✔ 1 完成",
                             callback_data="qcl:12:0:completed:plan")]])
    marked = PokerWizardBot._mark_button_done(
        markup, "qcl:12:0:completed:plan", done_text="✅ 已完成")
    assert_eq(marked.inline_keyboard[0][0].text, "✅ 已完成")



def test_queue_detail_ignores_telegram_not_modified():
    """Refreshing an unchanged Drill card is a successful no-op."""
    import asyncio
    from types import SimpleNamespace
    from telegram.error import BadRequest
    from telegram_bot.bot import _present_queue_detail

    class FakeQuery:
        async def edit_message_text(self, *args, **kwargs):
            raise BadRequest(
                "Message is not modified: specified new message content and "
                "reply markup are exactly the same")

    asyncio.run(_present_queue_detail(
        FakeQuery(), SimpleNamespace(bot=None), 777, "same", None))


def test_queue_paginates_long_trainer_urls_below_telegram_markup_limit():
    """Queue renders at most ten items per page with global numbering.

    The old six-item cap protected direct-link keyboards. Queue rows now use
    compact detail callbacks, so ten items remain below Telegram's markup
    limit while reducing unnecessary pagination.
    """
    import json
    from telegram_bot.bot import (_queue_payload, PokerWizardBot,
                                  QUEUE_PAGE_SIZE)
    assert_eq(QUEUE_PAGE_SIZE, 10)
    rows = [{
        "id": i, "kind": "drill", "label": f"練習 {i}",
        "spot_leaf": f"leaf-{i}", "drill_url": "https://example.com/?" + "x" * 1150,
        "status": "pending", "n_sources": 1, "total_ev_loss_bb": 1.0,
    } for i in range(1, 21)]
    html1, buttons1 = _queue_payload(rows[:10], page=0, total=20)
    markup1 = PokerWizardBot._rows_to_markup(buttons1)
    assert_in("第 1/2 頁", html1)
    assert_in("qpg:1", [b.get("callback_data") for row in buttons1 for b in row])
    assert_true(len(markup1.to_json().encode()) < 10_000)

    html2, buttons2 = _queue_payload(rows[10:], page=1, total=20)
    flat2 = [b for row in buttons2 for b in row]
    assert_in("🎯 11.", html2)
    assert_in("qcl:11:1:completed", [b.get("callback_data") for b in flat2])
    assert_in("qpg:0", [b.get("callback_data") for b in flat2])
    assert_true(len(PokerWizardBot._rows_to_markup(buttons2).to_json().encode()) < 10_000)



def test_queue_source_hands_resolve_ledger_source_and_exact_analyze_urls():
    """Queue provenance is per unique hand, EV-desc, and ledger-backed.

    ``src='manual'`` is an enqueue origin, not the hand's real source; the
    ledger join must resolve it back to online before building exact GTOW
    Analyze links.  Duplicate decision entries must not double-count EV.
    """
    import json
    from urllib.parse import parse_qs, urlparse
    import queue_feed as qf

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
    sources = qf.resolve_queue_source_hands(entries, ledger)
    assert_eq([s["hand_id"] for s in sources],
              ["live-high", "manual-online", "online-low"])
    assert_eq(sources[0]["ev_loss_bb"], 4.0)                  # duplicate ignored
    assert_eq(sources[1]["source"], "online")               # never "manual"
    assert_eq(sources[0]["raw_text"], "Eff 30bb ...")
    fallback = qf.resolve_queue_source_hands(
        [], [{"gtow_hand_id": "review-only", "source": "online"}],
        ref_hand_id="review-only")
    assert_eq([(s["hand_id"], s["source"]) for s in fallback],
              [("review-only", "online")])

    urls = qf.gtow_analyze_hands_urls(
        [f"hand-{i:02d}" for i in range(45)])
    assert_eq(len(urls), 3)
    assert_eq([len(ids) for _url, ids in urls], [20, 20, 5])
    decoded = json.loads(parse_qs(urlparse(urls[0][0]).query)["filters"][0])
    assert_eq(decoded, {"hand_id__in": [f"hand-{i:02d}" for i in range(20)]})
    assert_eq(parse_qs(urlparse(urls[0][0]).query)["preselectGamemode"],
              ["TOURNAMENT"])
    assert_true("ordering" not in parse_qs(urlparse(urls[0][0]).query))

def test_queue_source_menu_supports_mixed_sources_and_pagination():
    """The source submenu keeps long provenance off the main /queue markup,
    shows exact online links plus lightweight live raw-text callbacks, and
    paginates without exceeding Telegram's 64-byte callback limit."""
    from telegram_bot.bot import (_queue_source_payload, PokerWizardBot,
                                  QUEUE_SOURCE_PAGE_SIZE)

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
    assert_in("線上 21 手、線下 8 手", html1)
    assert_true(any(button.get("url") and "線上" in button["text"]
                    for button in flat1))
    assert_true(any((button.get("callback_data") or "").startswith("qraw:")
                    for button in flat1))
    assert_true(any(button.get("callback_data") == "qsrc:123:1:4"
                    for button in flat1))
    assert_true(any(button.get("callback_data") == "qdet:123:4"
                    and button["text"] == "⬅ 返回練習詳情"
                    for button in flat1))
    assert_true(all(len(button.get("callback_data", "").encode()) <= 64
                    for button in flat1))
    assert_eq(QUEUE_SOURCE_PAGE_SIZE, 8)

    # Regression: even exact-mappable RFI/vsOpen spots must stay on the queue
    # item's exact source hand ids.  A broad spot filter sorted by whole-hand
    # EV loss lets unrelated later-street losses dominate the list.
    spot_html, spot_buttons = _queue_source_payload(
        123, "BB 面對 LP 開池", sources, page=0)
    spot_flat = [button for row in spot_buttons for button in row]
    spot_urls = [button["url"] for button in spot_flat if button.get("url")]
    assert_eq(len(spot_urls), 2)
    assert_true(all("hand_id__in" in url for url in spot_urls))
    assert_in("線上實際牌局 1–20 / 21", spot_flat[0]["text"])
    assert_in("線上實際牌局 21–21 / 21", spot_flat[1]["text"])
    assert_true(all("spot 損失" not in button["text"] for button in spot_flat))
    assert_not_in("同 spot", spot_html)
    assert_not_in("由高到低", spot_html)

    html2, buttons2 = _queue_source_payload(
        123, "混合來源", sources, page=1, queue_page=4)
    flat2 = [button for row in buttons2 for button in row]
    assert_in("第 2/2 頁", html2)
    assert_true(any(button.get("callback_data") == "qsrc:123:0:4"
                    for button in flat2))

    _review_html, review_buttons = _queue_source_payload(
        124, "復盤來源", sources, kind="review", queue_page=2)
    review_flat = [button for row in review_buttons for button in row]
    assert_true(any(button.get("callback_data") == "qpg:2"
                    and button["text"] == "⬅ 返回 Queue"
                    for button in review_flat))

    stress = [
        {"hand_id": f"{i:08d}-1234-1234-1234-123456789012",
         "source": "online", "ev_loss_bb": 200 - i}
        for i in range(160)
    ]
    _html, stress_buttons = _queue_source_payload(123, "stress", stress)
    markup = PokerWizardBot._rows_to_markup(stress_buttons)
    assert_true(len(markup.to_json().encode()) < 10_000,
                "source-page exact URLs must stay below Telegram markup limit")


def test_every_queue_surface_exposes_source_hands():
    """Both /queue and the weekly plan expose qsrc for review and drill rows;
    qraw stays a lightweight raw-text path rather than invoking deep analysis."""
    from scorecard import weekly_tg_payload
    from telegram_bot.bot import _queue_payload

    rows = [
        {"id": 31, "kind": "review", "label": "復盤 A", "spot_leaf": "a",
         "drill_url": "https://example.com/review", "review_anchor_url": None,
         "status": "pending", "n_sources": 1, "total_ev_loss_bb": 9.0},
        {"id": 32, "kind": "drill", "label": "練習 B", "spot_leaf": "b",
         "drill_url": "https://example.com/drill", "status": "pending",
         "n_sources": 3, "total_ev_loss_bb": 3.0},
    ]
    _html, buttons = _queue_payload(rows)
    callbacks = [button.get("callback_data") for row in buttons for button in row]
    assert_in("qsrc:31", callbacks)
    assert_in("qsrc:32", callbacks)

    weekly = weekly_tg_payload("2026-W29", {
        "per100": 0, "delta": 0, "weekly_series": [], "focus": [],
        "leaderboard": [], "readback": [], "honesty": {},
        "drill_queue": rows,
    })
    weekly_callbacks = [button.get("callback_data")
                        for row in weekly["buttons"] for button in row]
    assert_in("qsrc:31", weekly_callbacks)
    assert_in("qsrc:32", weekly_callbacks)



def test_live_raw_study_url_falls_back_to_last_queryable_hero_hand_spot():
    """A failed final live node falls back to the prior graded hero decision."""
    from urllib.parse import parse_qs, urlparse
    from gtow_solution_url import build_last_hero_hand_url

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
    assert_eq(attempts, [("river", 1), ("turn", 0)])
    qs = parse_qs(urlparse(url).query)
    assert_eq(qs["board"], ["8c5d2h4s"])
    assert_eq(qs["turn_actions"], ["X-R2.5"])


def test_live_review_url_multiway_postflop_uses_hu_projection():
    """A 3-way live hand's review link must resolve its POSTFLOP node against
    the HU projection the grader solved (UTG+1 vs BB), not the raw multiway
    line — GTOW's postflop tree is heads-up, so the raw 3-way line reaches no
    solvable node and the button lands nowhere. Preflop stays on the exact
    multiway node. (H1: Eff 70bb, +1 raise / SB call / BB(hero) Kh7h call.)"""
    from gtow_solution_url import build_last_hero_hand_url

    hand = {
        "gametype": "MTTGeneral", "effective_bb": 70,
        "players_at_table": 8, "hero_position": "BB", "hero_hand": "Kh7h",
        "preflop_actions": "F-R2-F-F-F-F-C-C",
        "streets": [
            {"board": "Jh5h3s", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "X"},
                {"position": "UTG+1", "action": "R1.5", "size": 1.5},
                {"position": "SB", "action": "C"},
                {"position": "BB", "action": "R7", "size": 7},
                {"position": "UTG+1", "action": "C"},
                {"position": "SB", "action": "F"},
            ]},
            {"card": "6h", "actions": [
                {"position": "BB", "action": "R8", "size": 8},
                {"position": "UTG+1", "action": "C"},
            ]},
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
    assert_eq(seen["turn"], "F-R2-F-F-F-F-F-C")

    # Preflop still resolves against the exact multiway node.
    seen.clear()
    build_last_hero_hand_url(
        hand, [{"street": "preflop", "decision_idx": 0}], _resolver=resolver)
    assert_eq(seen["preflop"], "F-R2-F-F-F-F-C-C")


def test_qraw_callback_preserves_navigation_and_colonated_live_hand_id():
    """qraw carries source/queue pages without truncating live:{date}:{hash}."""
    import asyncio
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    captured = {}
    bot = object.__new__(PokerWizardBot)
    bot._is_owner = lambda _update: True

    async def show_raw(_update, _context, hand_id, **kwargs):
        captured.update(hand_id=hand_id, **kwargs)

    bot._queue_send_live_raw = show_raw
    update = SimpleNamespace(
        callback_query=SimpleNamespace(
            data="qraw:123:1:4:live:2026-07-12:1c69c5ba8e"),
        effective_chat=SimpleNamespace(id=99),
        effective_user=SimpleNamespace(id=556028753),
    )
    asyncio.run(bot.handle_live_button(update, SimpleNamespace()))
    assert_eq(captured, {
        "hand_id": "live:2026-07-12:1c69c5ba8e",
        "queue_id": 123, "source_page": 1, "queue_page": 4,
    })


def test_queue_source_callbacks_join_ledger_and_echo_live_raw_text():
    """Runtime smoke for qsrc/qraw: source classification comes from the
    ledger query, and the raw callback includes the latest Study link."""
    import asyncio
    import json
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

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
                return {
                    "raw_text": "Eff 30bb 原始文字",
                    "parsed_json": json.dumps({
                        "hero_hand": "Qh8c", "hero_position": "BB",
                    }),
                }
            raise AssertionError(sql)

        async def fetch(self, sql, *args):
            if "FROM ledger_decisions" in sql:
                assert_in("excluded, approx_flags", sql)
                return [{"street": "turn", "decision_idx": 0,
                         "excluded": False, "approx_flags": []}]
            assert_in("FROM ledger_hands", sql)
            assert_eq(args[0], ["online-1", "live:2026-07-14:abc"])
            return [
                {"gtow_hand_id": "online-1", "source": "online",
                 "raw_text": None, "played_at": None, "position": "CO",
                 "hero_hand": "AsKd"},
                {"gtow_hand_id": "live:2026-07-14:abc", "source": "live",
                 "raw_text": "Eff 30bb 原始文字", "played_at": None,
                 "position": "BB", "hero_hand": "Qh8c"},
            ]

    class FakeQuery:
        def __init__(self):
            self.answers = []
            self.edits = []

        async def answer(self, text=None):
            self.answers.append(text)

        async def edit_message_text(self, *args, **kwargs):
            self.edits.append((args, kwargs))

    class FakeTgBot:
        def __init__(self):
            self.sent = []

        async def send_message(self, *args, **kwargs):
            self.sent.append((args, kwargs))

    bot = object.__new__(PokerWizardBot)
    bot.db = SimpleNamespace(pool=FakePool())
    bot.log = logging.getLogger("test-live-raw-study")
    async def get_token(_user_id):
        return "refresh-token"
    bot._get_user_refresh_token = get_token
    bot._setup_user_token = lambda _user_id, _token: None
    bot._clear_user_token = lambda: None
    query = FakeQuery()
    update = SimpleNamespace(
        callback_query=query,
        effective_chat=SimpleNamespace(id=99),
        effective_user=SimpleNamespace(id=556028753),
    )
    tg = FakeTgBot()
    context = SimpleNamespace(bot=tg)

    asyncio.run(bot._queue_show_sources(update, context, 7))
    assert_eq(query.answers, [None])
    markup = tg.sent[0][1]["reply_markup"].to_dict()
    flat = [button for row in markup["inline_keyboard"] for button in row]
    assert_true(any("hand_id__in" in button.get("url", "")
                    and "online-1" in button.get("url", "") for button in flat))
    assert_true(any(button.get("callback_data")
                    == "qraw:7:0:0:live:2026-07-14:abc"
                    for button in flat))

    import gtow_solution_url
    original = gtow_solution_url.build_last_hero_hand_url
    gtow_solution_url.build_last_hero_hand_url = (
        lambda hand, decisions: "https://app.gtowizard.com/solutions?spot=last")
    try:
        asyncio.run(bot._queue_send_live_raw(
            update, context, "live:2026-07-14:abc",
            queue_id=7, source_page=0, queue_page=0))
    finally:
        gtow_solution_url.build_last_hero_hand_url = original
    assert_eq(len(query.edits), 1)
    assert_in("Eff 30bb 原始文字", query.edits[0][0][0])
    raw_markup = query.edits[0][1]["reply_markup"].to_dict()
    raw_buttons = [button for row in raw_markup["inline_keyboard"] for button in row]
    assert_true(any(button.get("url", "").endswith("spot=last")
                    and button["text"] == "🧙 查看 Study Spot"
                    for button in raw_buttons))
    assert_true(any(button.get("callback_data") == "qsrc:7:0:0"
                    and "返回來源牌局" in button["text"]
                    for button in raw_buttons))


def test_migration_unified_drill_queue():
    """The unified-queue migration exists with the kind/ref_hand_id/added_by/
    cleared_at columns and the per-kind partial unique indexes (§4)."""
    from pathlib import Path
    root = REPO_ROOT
    mig = root / "supabase/migrations/20260712120000_unified_drill_queue.sql"
    assert_true(mig.exists(), "migration file present")
    sql = mig.read_text()
    for col in ("kind TEXT NOT NULL DEFAULT 'drill'", "ref_hand_id TEXT",
                "added_by TEXT NOT NULL DEFAULT 'auto'", "cleared_at TIMESTAMPTZ"):
        assert_in(col, sql)
    assert_in("WHERE status = 'pending' AND kind = 'drill'", sql)
    assert_in("WHERE status = 'pending' AND kind = 'review'", sql)


def test_live_sessions_is_closed_to_the_public_data_api():
    """Supabase advisor regression: live_sessions was the only public table
    without RLS and anon/authenticated had full CRUD grants, exposing chat_id,
    message_id, and result_json through PostgREST."""
    migration = (REPO_ROOT / "supabase/migrations/"
                 "20260729160000_harden_live_sessions_rls.sql")
    assert_true(migration.exists(), "security hardening migration must exist")
    sql = " ".join(migration.read_text().upper().split())
    assert_in("ALTER TABLE PUBLIC.LIVE_SESSIONS ENABLE ROW LEVEL SECURITY", sql)
    assert_in("REVOKE ALL ON TABLE PUBLIC.LIVE_SESSIONS FROM ANON, AUTHENTICATED", sql)
    assert_in(
        "ALTER DEFAULT PRIVILEGES FOR ROLE POSTGRES IN SCHEMA PUBLIC "
        "REVOKE ALL ON TABLES FROM ANON, AUTHENTICATED",
        sql,
    )


def test_future_public_tables_auto_enable_rls():
    """Future-proof the Supabase advisor fix at the database boundary:
    every CREATE TABLE variant in public must trigger ENABLE RLS automatically,
    even when a migration author forgets to include it."""
    migration = (REPO_ROOT / "supabase/migrations/"
                 "20260729190000_auto_enable_public_rls.sql")
    assert_true(migration.exists(), "automatic RLS guardrail migration must exist")
    sql = " ".join(migration.read_text().upper().split())
    assert_in("RETURNS EVENT_TRIGGER", sql)
    assert_in("SECURITY DEFINER SET SEARCH_PATH = PG_CATALOG", sql)
    assert_in("CMD.SCHEMA_NAME = 'PUBLIC'", sql)
    assert_in("OBJECT_TYPE IN ('TABLE', 'PARTITIONED TABLE')", sql)
    assert_in(
        "COMMAND_TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')",
        sql,
    )
    assert_in(
        "ALTER TABLE IF EXISTS %S ENABLE ROW LEVEL SECURITY",
        sql,
    )
    assert_in(
        "REVOKE ALL ON TABLE %S FROM ANON, AUTHENTICATED",
        sql,
    )
    assert_in("CREATE EVENT TRIGGER ENSURE_PUBLIC_TABLE_RLS", sql)
    assert_in("ON DDL_COMMAND_END", sql)
    assert_in(
        "WHEN TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')",
        sql,
    )


def test_migration_path_aware_review_links():
    from pathlib import Path
    root = REPO_ROOT
    sql = (root / "supabase/migrations/20260712180000_path_aware_review_links.sql").read_text()
    assert_in("review_anchor_url TEXT", sql)
    assert_in("review_anchor_street TEXT", sql)


def test_backfill_spots_incremental_selection():
    """Daily backfill is incremental: only archive files for hands still
    missing spot_leaf are read; --full (target_ids=None) keeps the whole
    archive for taxonomy-evolution re-distills."""
    from backfill_spots import select_files
    files = ["/x/2026-06/aaa.json.gz", "/x/2026-06/bbb.json.gz",
             "/x/2026-07/ccc.json.gz"]
    assert_eq(select_files(files, None), files)
    assert_eq(select_files(files, {"bbb"}), ["/x/2026-06/bbb.json.gz"])
    assert_eq(select_files(files, set()), [])
    from backfill_spots import INCREMENTAL_MISSING_SQL
    assert_in("spot_leaf IS NULL", INCREMENTAL_MISSING_SQL)
    assert_in("spot_parent IS NULL", INCREMENTAL_MISSING_SQL)
    assert_in("played_depth_bb IS NULL", INCREMENTAL_MISSING_SQL)
    assert_in("node:solved_partial_hand", INCREMENTAL_MISSING_SQL)
    assert_in("node:no_solution", INCREMENTAL_MISSING_SQL)
    from backfill_spots import READINESS_GAP_SQL
    assert_in("spot_leaf IS NULL", READINESS_GAP_SQL)
    from backfill_spots import UPDATE_SQL, _row
    assert_in("excluded=$24", UPDATE_SQL)
    repair = _row({
        "gtow_hand_id": "h", "street": "preflop", "decision_idx": 0,
        "category": "vsRaiseCall", "leaf": "BB_vsRaiseCall_OOP",
        "keys": {}, "tags": {},
    }, {"confidence": 1.0, "approx_flags": ["node:solved_partial_hand"],
        "excluded": False})
    assert_eq(len(repair), 24)
    assert_eq(repair[-1], False)


def test_leaderboard_fragile_flag():
    """§5.2 敏感度旗標: avg moving >30% without the off-tree-approximated
    samples marks the spot fragile; small clean-n or tiny moves don't."""
    from spot_leaderboard import is_fragile, leader_sql
    sql = leader_sql(None)
    assert_in("confidence >= 0.8", sql)
    assert_true("played_solver_depth_gap" not in sql,
                "physical-vs-binding depth is audit metadata, not dirty grading")
    assert_true("depth_snap_gap" not in sql)
    assert_in("avg_ev_clean", sql)
    base = {"n": 60, "avg_ev": 0.10}
    assert_true(is_fragile(dict(base, n_clean=30, avg_ev_clean=0.05)))   # -50%
    assert_true(not is_fragile(dict(base, n_clean=30, avg_ev_clean=0.09)))  # -10%
    assert_true(not is_fragile(dict(base, n_clean=5, avg_ev_clean=0.01)),
                "clean sample too small to conclude")
    assert_true(not is_fragile(dict(base, n_clean=30, avg_ev_clean=None)))
    assert_true(not is_fragile({"n": 60, "avg_ev": 0.0, "n_clean": 30,
                                "avg_ev_clean": 0.05}), "zero avg guarded")


def test_hierarchical_family_ranking_shrinks_sparse_groups():
    """Parent families recover sparse leaves, but partial pooling prevents a
    barely-qualified noisy family from winning on one inflated raw average."""
    from spot_leaderboard import rank_hierarchical_rows
    rows = [
        {"diagnosis_key": "turn:SRP:vs_bet", "n": 25,
         "total_ev": 5.0, "avg_ev": 0.20},
        {"diagnosis_key": "BB_vsOpen", "n": 100,
         "total_ev": 10.0, "avg_ev": 0.10},
    ]
    ranked = rank_hierarchical_rows(rows, global_avg=0.02, prior_n=100)
    assert_eq(ranked[0]["diagnosis_key"], "BB_vsOpen")
    assert_true(ranked[0]["shrunk_avg_ev"] > ranked[1]["shrunk_avg_ev"])

    from spot_taxonomy import _postflop_spot_base
    oop = _postflop_spot_base("turn", "SRP", "BB", 8, "vs_bet", "BTN", "x-x", None)
    ip = _postflop_spot_base("turn", "SRP", "BTN", 8, "vs_bet", "BB", "x-x", None)
    assert_eq(oop["parent"], "turn:SRP:OOP:vs_bet")
    assert_eq(ip["parent"], "turn:SRP:IP:vs_bet")


def test_hierarchical_sql_uses_parent_and_confidence_gate():
    from spot_leaderboard import family_sql, family_band_sql
    sql = family_sql(None)
    assert_in("spot_parent", sql)
    assert_in("representative_leaf", sql)
    assert_in("confidence >= 0.8", sql)
    assert_in("HAVING count(*) >= $1", sql)
    assert_in("spot_parent=$1", family_band_sql(None))


def test_migration_decision_depth_and_parent_columns():
    from pathlib import Path
    mig = REPO_ROOT / "supabase/migrations/20260713090000_ledger_depth_hierarchy.sql"
    assert_true(mig.exists())
    sql = mig.read_text()
    for col in ("played_depth_bb REAL", "solver_depth_bb REAL", "spot_parent TEXT"):
        assert_in(col, sql)


def test_deploy_runs_resumable_ledger_upgrade_backfill():
    deploy = (REPO_ROOT / "scripts/deploy.sh").read_text()
    db_push = deploy.index("supabase db push")
    backfill = deploy.index("python scripts/backfill_spots.py")
    docker = deploy.index("docker compose build")
    assert_true(db_push < backfill < docker)


def test_docker_torch_install_can_resolve_cuda_dependencies_from_pypi():
    """PyTorch's wheel index can temporarily omit pinned NVIDIA packages.

    Keep PyTorch itself pinned to the official CUDA index while allowing its
    transitive CUDA wheels (such as nvidia-cudnn-cu12==9.1.0.70) to resolve
    from PyPI instead of making production deploys depend on one mirror.
    """
    dockerfile = (REPO_ROOT / "Dockerfile").read_text()
    torch_install = next(
        line for line in dockerfile.splitlines()
        if "pip install --no-cache-dir torch==" in line
    )
    assert_in("torch==2.5.1+cu121", torch_install)
    assert_in("--index-url https://download.pytorch.org/whl/cu121", dockerfile)
    assert_in("--extra-index-url https://pypi.org/simple", dockerfile)


def test_validator_accepts_complete_bb_walk():
    """Eight-player action ends after seven folds; BB wins without acting, so
    N-1 folds is complete rather than a dropped-seat PREFLOP_LEN error."""
    from hand_validator import validate_hand
    result = validate_hand({
        "players_at_table": 8, "effective_bb": 20,
        "hero_position": "BB", "hero_hand": "9c6s",
        "preflop_actions": "F-F-F-F-F-F-F", "streets": [],
    })
    assert_true(result.ok, repr(result))
    assert_true(not any(i.code == "PREFLOP_LEN" for i in result.hard))


def test_fidelity_ignores_analyzer_placeholder_for_bb_walk():
    """The fidelity comparator must not invent an extra hero decision when
    analyze_hand retains a no-action/no-solution presentation placeholder."""
    from analysis_fidelity_check import own_decisions
    own = own_decisions({
        "hero_position": "BB",
        "preflop_actions": "F-F-F-F-F-F-F",
        "hero_spots": [{
            "street": "preflop", "solver_hero_pos": "BB",
            "params": {"depth": 20.125, "preflop_actions": "F-F-F-F-F-F-F"},
        }],
        "solutions": [None],
    }, "9c6s")
    assert_eq(own, [])


# ── Task 4: paginated per-hand renderer ─────────────────────────────────────
from live_flow import (PER_PAGE, list_recent_sessions, render_session_page,
                       result_for_json_out, session_page_buttons)


def _mk_hand(idx, sev="✅", repaired=False, failed=False):
    if failed:
        return {"idx": idx, "ok": False, "error": "validation_failed",
                "refusal": [], "validation_hard": ["這條線不能重播成合法牌局"],
                "raw": "Eff 35bb ...", "decisions": [], "repairs": []}
    ev = {"✅": None, "⚠️": 0.15, "❌": 0.5}[sev]
    decs = ([] if ev is None else [{
        "street": "flop", "idx": 0, "leaf": "l", "ev_loss": ev,
        "severity": sev, "taken": "C", "best": "F", "taken_label": "Call",
        "best_label": "Fold", "gto_freq": 1.0, "ungraded_reason": None,
        "discarded": False, "limp_origin": False, "depth_escalated": None}])
    return {"idx": idx, "ok": True, "hand_id": f"live:x:{idx}",
            "echo": "CO A7s 30bb · ...", "repairs": (["x"] if repaired else []),
            "review_url": "https://app.gtowizard.com/solutions?x", "decisions": decs,
            "hand_row": {"hero_hand": "A7s", "position": "CO",
                         "preflop_depth_bb": 30.0, "pot_type": "single_raised"}}


def _mk_result(n):
    hands = [_mk_hand(i + 1) for i in range(n)]
    return {"totals": {"hands": n, "decisions": n, "graded": n, "mistakes": 0,
                       "parse_failed": 0}, "queue": [], "hands": hands}


def test_recent_live_sessions_are_scoped_to_chat_and_newest_first():
    import asyncio
    from datetime import datetime, timezone

    result = _mk_result(2)

    class Conn:
        async def fetch(self, sql, *args):
            assert_in("WHERE chat_id=$1", sql)
            assert_in("ORDER BY created_at DESC", sql)
            assert_in("LIMIT $2", sql)
            assert_eq(args, (99, 8))
            return [{
                "id": 42, "session_key": "live:2026-07-31:x", "chat_id": 99,
                "message_id": 777, "page": 1,
                "result_json": json.dumps(result),
                "created_at": datetime(2026, 7, 31, 10, 0, tzinfo=timezone.utc),
            }]

    sessions = asyncio.run(list_recent_sessions(Conn(), 99))
    assert_eq(len(sessions), 1)
    assert_eq(sessions[0]["id"], 42)
    assert_eq(sessions[0]["result"]["totals"]["hands"], 2)


def test_recent_live_sessions_command_lists_resend_buttons():
    import asyncio
    from datetime import datetime, timezone
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    class Pool:
        async def fetch(self, sql, *args):
            return [{
                "id": 42, "session_key": "live:2026-07-31:x", "chat_id": 99,
                "message_id": 777, "page": 0,
                "result_json": json.dumps({**_mk_result(3), "date": "2026-07-31"}),
                "created_at": datetime(2026, 7, 31, 10, 0, tzinfo=timezone.utc),
            }]

    class Message:
        text = "/lives"
        sent = []

        async def reply_text(self, *args, **kwargs):
            self.sent.append((args, kwargs))

    bot = object.__new__(PokerWizardBot)
    bot.admin_chat_id = 556028753
    bot.db = SimpleNamespace(pool=Pool())
    bot.log = logging.getLogger("test-live-sessions-command")
    bot._user_label = lambda _update: "owner"
    update = SimpleNamespace(
        effective_user=SimpleNamespace(id=556028753),
        effective_chat=SimpleNamespace(id=99),
        message=Message(),
    )
    asyncio.run(bot.live_sessions_command(update, SimpleNamespace()))

    html = update.message.sent[0][0][0]
    assert_in("最近線下 Sessions", html)
    assert_in("7/31", html)
    assert_in("3 手", html)
    markup = update.message.sent[0][1]["reply_markup"].to_dict()
    buttons = [b for row in markup["inline_keyboard"] for b in row]
    assert_true(any(b.get("callback_data") == "lvs:42" for b in buttons))


def test_recent_live_sessions_command_and_callback_are_registered():
    menu = (REPO_ROOT / "src/main_gemini.py").read_text()
    assert_in('BotCommand("lives", "最近線下 sessions／重傳復盤")', menu)


def test_recent_live_session_button_sends_fresh_first_page_and_tracks_message():
    import asyncio
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot
    import live_flow

    result = _mk_result(PER_PAGE + 1)
    session = {"id": 42, "session_key": "s", "chat_id": 99,
               "message_id": 777, "page": 1, "result": result}
    captured = {}

    class Acquire:
        async def __aenter__(self):
            return object()
        async def __aexit__(self, exc_type, exc, tb):
            return False

    class Pool:
        def acquire(self):
            return Acquire()

    class Query:
        data = "lvs:42"
        answers = []
        async def answer(self, text=None):
            self.answers.append(text)

    class TgBot:
        async def send_message(self, *args, **kwargs):
            captured["send"] = (args, kwargs)
            return SimpleNamespace(message_id=888)

    original_load = live_flow.load_session
    original_set = live_flow.set_session_message
    async def fake_load(_conn, sid):
        assert_eq(sid, 42)
        return session
    async def fake_set(_conn, sid, message_id):
        captured["set"] = (sid, message_id)
    live_flow.load_session = fake_load
    live_flow.set_session_message = fake_set
    try:
        bot = object.__new__(PokerWizardBot)
        bot.admin_chat_id = 556028753
        bot.db = SimpleNamespace(pool=Pool())
        update = SimpleNamespace(
            callback_query=Query(),
            effective_user=SimpleNamespace(id=556028753),
            effective_chat=SimpleNamespace(id=99),
        )
        asyncio.run(bot.handle_live_button(update, SimpleNamespace(bot=TgBot())))
    finally:
        live_flow.load_session = original_load
        live_flow.set_session_message = original_set

    assert_eq(update.callback_query.answers, [None])
    assert_eq(captured["send"][0][0], 99)
    assert_in("第 1/2 頁", captured["send"][0][1])
    markup = captured["send"][1]["reply_markup"].to_dict()
    buttons = [b for row in markup["inline_keyboard"] for b in row]
    assert_true(any(b.get("callback_data") == "lvpg:42:1" for b in buttons))
    assert_eq(captured["set"], (42, 888))


def test_live_report_summary_line_breaks_out_severity_buckets():
    """The session summary must name each emoji and split the old lumped
    count into 錯誤/偏差/低頻, plus a legend documenting every marker
    (user request 2026-07-26: distinguish big vs small vs low-freq mistakes)."""
    import live_flow

    def _dec(sev, ev, taken_freq=1.0, taken="C", best="F", ungraded=None):
        return {"street": "flop", "idx": 0, "leaf": "l", "ev_loss": ev,
                "severity": sev, "taken": taken, "best": best,
                "taken_label": "Call", "best_label": "Fold", "gto_freq": 1.0,
                "taken_freq": taken_freq, "ungraded_reason": ungraded,
                "discarded": False, "limp_origin": False, "depth_escalated": None}

    def _hand(idx, decs):
        return {"idx": idx, "ok": True, "hand_id": f"live:x:{idx}", "echo": "x",
                "repairs": [], "review_url": None, "decisions": decs,
                "hand_row": {"hero_hand": "A7s", "position": "CO",
                             "preflop_depth_bb": 30.0, "pot_type": "single_raised"}}

    hands = [
        _hand(1, [_dec("❌", 0.5)]),                                # 大失誤
        _hand(2, [_dec("⚠️", 0.15)]),                              # 小失誤
        _hand(3, [_dec("✅", 0.03, taken_freq=0.0)]),               # 冷門 (0-freq, low loss)
        _hand(4, [_dec("❓", None, ungraded="offrange")]),          # 無法評分
        _hand(5, [_dec("✅", 0.0, taken="C", best="C")]),           # 標準
    ]
    result = {"totals": {"hands": 5, "decisions": 5, "graded": 4,
                         "mistakes": 2, "parse_failed": 0},
              "queue": [], "hands": hands}
    html, _p, _n = live_flow.render_session_page(result, 0)
    counts = html.splitlines()[1]
    assert_in("❌ 錯誤 1", counts)
    assert_in("⚠️ 偏差 1", counts)
    assert_in("☑️ 低頻 1", counts)
    assert_in("❓ 無法評分 1", counts)
    assert_in("✅", counts)
    assert_not_in("⚠️❌", counts)      # old lumped "⚠️❌ N 偏差" prefix gone
    assert_not_in("待深挖", counts)
    assert_in("圖例", html)            # legend present
    assert_in("近乎無損", html)         # ☑️ meaning spelled out


def test_live_report_uses_compact_pot_labels_and_hides_unopened():
    import live_flow

    expected = {
        "single_raised": "SRP",
        "squeezed": "Squeeze Pot",
        "3bet": "3B Pot",
        "4bet": "4B Pot",
        "limped": "limp",
    }
    for pot_type, label in expected.items():
        result = _mk_result(1)
        result["hands"][0]["hand_row"]["pot_type"] = pot_type
        html, _prev, _next = live_flow.render_session_page(result, 0)
        assert_in(label, html)
        if pot_type == "limped":
            assert_not_in("跛入池", html)

    result = _mk_result(1)
    result["hands"][0]["hand_row"]["pot_type"] = "unopened"
    html, _prev, _next = live_flow.render_session_page(result, 0)
    assert_not_in("unopened", html)
    assert_not_in("未開池", html)


def test_live_9max_utg_call_uses_8max_approx_without_false_checkmark(monkeypatch):
    """Session 20 Hand 8: UTG9 -> UTG is the intended 8-max approximation,
    but ATo call at 0% with no action EV must never render as a standard hand."""
    import gtow_solution_url
    import live_flow

    monkeypatch.setenv("GEMINI_API_KEY", "test")
    monkeypatch.setattr(gtow_solution_url, "build_last_hero_hand_url",
                        lambda *_args, **_kwargs: None)
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation", lambda _hand: ({
        ("preflop", 0): {
            "hero_action": "C", "hero_action_label": "Call", "hero_freq": 0.0,
            "gto_action": "F", "gto_action_label": "Fold", "gto_freq": 1.0,
            "all_freqs": {"F": 1.0},
        },
    }, set(), {"attempted": False}))

    result = live_flow.process_batch(
        "Eff 27bb utg9 r2 hero +1 call ATo",
        date_str="2026-08-30", progress=lambda _message: None)
    hand = result["hands"][0]
    parsed = json.loads(hand["hand_row"]["parsed_json"])
    assert_eq(parsed["players_at_table"], 8)
    assert_eq(parsed["hero_position"], "UTG+1")
    assert_eq(parsed["preflop_actions"], "R2-C-F-F-F-F-F-F")
    assert_eq(hand["decisions"][0]["ungraded_reason"], "off_tree_action")
    assert_eq(hand["decisions"][0]["severity"], "❌")

    # Existing live_sessions payloads have the row flag but not the display
    # reason. Rendering must repair them without requiring another resend.
    hand["decisions"][0]["ungraded_reason"] = None
    hand["decisions"][0]["severity"] = "❓"
    html, _prev, _next = live_flow.render_session_page(result, 0)
    assert_in("Hand 1</b> · UTG+1 ATo · 27bb · SRP · ❌", html)
    assert_in("❌ preflop Call（GTO 0%）→ 建議 Fold（100%）", html)
    assert_in("EV loss 無法可靠計算", html)


def test_live_report_displays_hand_classes_without_exact_suits():
    import live_flow

    result = _mk_result(2)
    result["hands"][0]["hand_row"]["hero_hand"] = "5c5h"
    result["hands"][1]["hand_row"]["hero_hand"] = "Kh8h"
    html, _prev, _next = live_flow.render_session_page(result, 0)
    assert_in("<b>Hand 1</b> · CO 55", html)
    assert_in("<b>Hand 2</b> · CO K8s", html)
    assert_not_in("5☘️5♥️", html)
    assert_not_in("K♥️8♥️", html)


def test_live_report_uses_actual_river_bet_not_solver_bucket():
    """The solver may grade an off-tree 10bb bet through its 12.5bb bucket,
    but the report must echo the player's real action, never rewrite history."""
    from live_flow import _display_taken_label, parse_block
    from spot_taxonomy import walk_spots_from_parsed

    raw = """Eff 35bb Hj raise hero bb call Kc8c

9cQcTs x b1.5 call

Jc x x

As b10 call

Wins"""
    hand = parse_block(raw)
    river = next(
        spot for spot in walk_spots_from_parsed(hand)
        if spot["street"] == "river" and spot["hero_pos"] == "BB"
    )
    assert_eq(river["hero_action_raw"], "R10")
    assert_eq(river["hero_size"], 10.0)

    label = _display_taken_label(
        {"hero_action_label": "BET 12.5bb"}, river)
    assert_eq(label, "BET 10bb")

    result = _mk_result(1)
    result["hands"][0]["hand_row"]["parsed_json"] = json.dumps(hand)
    result["hands"][0]["decisions"] = [{
        "street": "river", "idx": 0, "leaf": river["leaf"],
        "ev_loss": 0.65, "severity": "❌", "taken": "R12.5", "best": "X",
        # Simulate an already-persisted pre-fix live_sessions result. Render
        # must repair it from hand_row.parsed_json without re-grading.
        "taken_label": "BET 12.5bb", "best_label": "Check", "gto_freq": 0.65,
        "ungraded_reason": None, "discarded": False, "limp_origin": False,
        "depth_escalated": None,
    }]
    html, _prev, _next = render_session_page(result, 0)
    assert_in("river BET 10bb", html)
    assert_not_in("river BET 12.5bb", html)


def test_raw_preflop_line_overrides_extra_llm_continuation_fold():
    import live_flow

    raw = (
        "Eff 40bb Lj raise hj call hero co raise 7bb jj Lj fold hj call\n"
        "752r x b10 fold"
    )
    hand = {
        "players_at_table": 8,
        "effective_bb": 40,
        "hero_position": "CO",
        "hero_hand": "JJ",
        # Bad LLM parse: an extra continuation fold moves HJ's call to CO.
        "preflop_actions": "F-F-R2-C-R7-F-F-F-F-F-C",
        "streets": [{
            "board": "7s5h2d",
            "actions": [
                {"position": "HJ", "action": "X"},
                {"position": "CO", "action": "R10", "size": 10},
                {"position": "HJ", "action": "F"},
            ],
        }],
    }

    changed = live_flow.apply_raw_preflop_actions(raw, hand)
    assert_true(changed, "deterministic raw parser should correct the LLM line")
    assert_eq(hand["preflop_actions"], "F-F-R2-C-R7-F-F-F-F-C")
    assert_eq(hand["preflop_actions_for_pot"], hand["preflop_actions"])
    repaired = live_flow.repair_hu_pot(hand)
    assert_true(live_flow.find_ghost(repaired) is None,
                "LJ folded and HJ called, so no live-player ghost remains")


def test_page_split():
    result = _mk_result(23)
    html0, prev0, next0 = render_session_page(result, 0)
    assert_true(not prev0 and next0, "page0 has next, no prev")
    assert_in("(第 1/3 頁)", html0)
    _h1, prev1, next1 = render_session_page(result, 1)
    assert_true(prev1 and next1, "middle page has both")
    _h2, prev2, next2 = render_session_page(result, 2)
    assert_true(prev2 and not next2, "last page no next")


def test_render_session_page_rejects_non_positive_per_page():
    result = _mk_result(1)
    for bad in (0, -3):
        try:
            render_session_page(result, 0, per_page=bad)
        except ValueError as exc:
            assert_in("per_page must be positive", str(exc))
        else:
            raise AssertionError(f"per_page={bad} should raise ValueError")


def test_no_rollup_no_bulk():
    result = _mk_result(2)
    result["hands"][0]["repairs"] = ["HU pot 動作歸屬修補"]
    html, _p, _n = render_session_page(result, 0)
    assert_true("無明顯偏差：" not in html, "roll-up list removed")
    assert_true("已自動校正後送 solver" not in html, "bulk repair section removed")
    assert_not_in("已自動校正", html)
    assert_in("校正：翻後 HU 動作歸屬校正", html)


def test_live_report_shows_first_low_frequency_branch_before_offrange():
    result = _mk_result(1)
    result["hands"][0]["decisions"] = [
        {
            "street": "preflop", "idx": 0, "leaf": "CO_vsOpen_MP",
            "ev_loss": 0.0, "severity": "✅", "taken": "C", "best": "R8",
            "taken_label": "Call", "best_label": "Raise 8bb",
            "gto_freq": 0.665, "taken_freq": 0.335,
            "ungraded_reason": None, "discarded": False,
            "limp_origin": False, "depth_escalated": None,
        },
        {
            "street": "turn", "idx": 0, "leaf": "turn",
            "ev_loss": 0.0521, "severity": "✅",
            "taken": "R3.9", "best": "R14.75",
            "taken_label": "BET 3.9bb", "best_label": "BET 14.75bb",
            "gto_freq": 0.537,
            "ungraded_reason": None, "discarded": False,
            "limp_origin": False, "depth_escalated": None,
        },
        {
            "street": "river", "idx": 0, "leaf": "river",
            "ev_loss": None, "severity": "❓", "taken": "R15", "best": None,
            "taken_label": None, "best_label": None,
            "gto_freq": None, "taken_freq": None,
            "ungraded_reason": "offrange", "discarded": False,
            "limp_origin": False, "depth_escalated": None,
        },
    ]
    result["hands"][0]["dec_rows"] = [
        {"street": "turn", "decision_idx": 0,
         "taken_freq": 0.0050000003539},
    ]
    html, _p, _n = render_session_page(result, 0)
    assert_not_in("ℹ️ preflop", html)
    assert_in("ℹ️ turn BET 3.9bb（GTO 0.5%） → 建議 BET 14.75bb（54%）"
              " · EV 差 0.05bb", html)
    assert_in("❓ river 起未評分", html)


def test_live_report_marks_zero_frequency_low_loss_choice_with_checked_box():
    result = _mk_result(1)
    result["hands"][0]["hand_row"].update({
        "hero_hand": "T9s", "position": "SB", "preflop_depth_bb": 17.0,
    })
    result["hands"][0]["decisions"] = [{
        "street": "preflop", "idx": 0, "leaf": "SB_vsRaiseCall_OOP",
        "ev_loss": 0.052, "severity": "✅", "taken": "F", "best": "RAI",
        "taken_label": "Fold", "best_label": "All-in 17bb",
        "gto_freq": 0.95,
        "ungraded_reason": None, "discarded": False,
        "limp_origin": False, "depth_escalated": None,
    }]
    result["hands"][0]["dec_rows"] = [
        {"street": "preflop", "decision_idx": 0, "taken_freq": 0.0},
    ]
    html, _p, _n = render_session_page(result, 0)
    assert_in("<b>Hand 1</b> · SB T9s · 17bb · SRP · ☑️", html)
    assert_in("☑️ preflop Fold（GTO 0%）→ 建議 All-in 17bb（95%）"
              " · EV 差 0.05bb", html)


def test_live_report_explains_non_offrange_unsolved_start_street():
    result = _mk_result(1)
    result["hands"][0]["decisions"] = [{
        "street": "flop", "idx": 0, "leaf": "flop",
        "ev_loss": None, "severity": "❓", "taken": "F", "best": None,
        "taken_label": None, "best_label": None, "gto_freq": None,
        "ungraded_reason": "no_solution", "discarded": False,
        "limp_origin": False, "depth_escalated": None,
    }]
    html, _p, _n = render_session_page(result, 0)
    assert_in("❓ flop 起未評分：solver 沒有此行動線的可用節點", html)


def test_live_report_shows_hu_projection_and_specific_multiway_failure():
    result = _mk_result(2)
    result["hands"][0]["multiway_projection"] = {
        "positions": ["UTG+1", "BB"], "label": "UTG+1 vs BB"}
    result["hands"][1]["decisions"] = [{
        "street": "flop", "idx": 0, "leaf": "flop",
        "ev_loss": None, "severity": "❓", "taken": "X", "best": None,
        "taken_label": None, "best_label": None, "gto_freq": None,
        "ungraded_reason": "multiway_unresolved", "discarded": False,
        "limp_origin": False, "depth_escalated": None,
    }]
    html, _p, _n = render_session_page(result, 0)
    assert_in("ℹ️ 翻後簡化：UTG+1 vs BB", html)
    assert_in("❓ flop 起未評分：多人池翻後無法可靠簡化", html)


def test_live_report_explains_structure_recast_exclusion():
    result = _mk_result(1)
    result["hands"][0]["decisions"] = [{
        "street": "flop", "idx": 0, "leaf": "flop",
        "ev_loss": None, "severity": "❓", "taken": "R5", "best": None,
        "taken_label": None, "best_label": None, "gto_freq": None,
        "ungraded_reason": "multiway_structure_recast", "discarded": False,
        "limp_origin": False, "depth_escalated": None,
    }]
    html, _p, _n = render_session_page(result, 0)
    assert_in("多人池簡化會改變 pot class 或 Hero／對手角色", html)


def test_clean_hand_line():
    html, _p, _n = render_session_page(_mk_result(1), 0)
    assert_in("Hand 1", html)
    assert_in("✅", html)


def test_live_render_terminology():
    result = _mk_result(1)
    result["hands"][0] = _mk_hand(1, sev="❌")
    result["totals"]["mistakes"] = 1
    html, _p, _n = render_session_page(result, 0)
    assert_in("建議", html)
    assert_true("主線" not in html, "must not contain 主線")


def test_live_hand_11_marks_one_percent_flop_check_as_low_frequency():
    hand = _mk_hand(11)
    hand['decisions'] = [{
        'street': 'flop', 'idx': 0, 'leaf': 'l', 'ev_loss': 0.0,
        'severity': '✅', 'taken': 'X', 'best': 'R1.5',
        'taken_label': 'Check', 'best_label': 'BET 1.5bb',
        'gto_freq': 0.922000050545, 'taken_freq': 0.0110000008717,
        'ungraded_reason': None, 'discarded': False, 'limp_origin': False,
        'depth_escalated': None,
    }]
    result = _mk_result(1)
    result['hands'] = [hand]
    html, _prev, _next = render_session_page(result)
    assert_in('Hand 11</b> · CO A7s · 30bb · SRP · ☑️', html)
    assert_in('☑️ 低頻 1', html)
    assert_in('flop Check（GTO 1.1%）', html)
    assert_in('EV 差 0.00bb', html)


@pytest.mark.parametrize('raw,phase,percent,expected', [
    ('Icm 9% avg 29bb hero lj AQo', '9%', 9, 'ICM 9%'),
    ('Icm near bubble avg 30bb hero lj AQo', '15.2%', 15.2, 'ICM near bubble (15.2%)'),
    ('Icm FT hero lj AQo', 'FT', None, 'ICM FT'),
])
def test_live_hand_title_shows_icm_stage(raw, phase, percent, expected):
    hand = _mk_hand(7)
    hand['raw'] = raw
    hand['hand_row']['parsed_json'] = json.dumps({
        'tournament_type': 'icm', 'phase': phase,
        'players_remaining_percent': percent,
    })
    result = _mk_result(1)
    result['hands'] = [hand]
    html, _prev, _next = render_session_page(result)
    assert_in(f'Hand 7</b> · CO A7s · 30bb · SRP · ✅ · {expected}', html)


def test_live_hand_title_does_not_show_icm_stage_for_chipev():
    hand = _mk_hand(7)
    hand['hand_row']['parsed_json'] = json.dumps({
        'tournament_type': 'chipev', 'phase': '9%',
    })
    result = _mk_result(1)
    result['hands'] = [hand]
    html, _prev, _next = render_session_page(result)
    assert_not_in('ICM 9%', html)


def test_per_hand_buttons():
    result = _mk_result(12)                       # 2 pages
    result["hands"][1]["ok"] = False
    result["hands"][1]["error"] = "validation_failed"
    rows = session_page_buttons(result, session_id=7, page=0)
    flat = [b for row in rows for b in row]
    texts = [b["text"] for b in flat]
    assert_true(any("復盤" in x for x in texts), "復盤 present")
    assert_true(any("加練" in x for x in texts), "加練 present")
    assert_true(any(b.get("callback_data", "").startswith("lvr:7:")
                    for b in flat), "resend callback present")
    assert_true(any(b.get("callback_data", "").startswith("lvpg:7:1")
                    for b in flat), "next-page nav present")
    # failed hand (idx 2) exposes only a resend button, no 復盤/教練/加練
    assert_eq(rows[1], [{"text": "🔁 重傳", "callback_data": "lvr:7:1"}])


def test_icm_hand_buttons_use_two_rows_and_leave_chipev_hand_unchanged():
    from live_flow import session_page_buttons
    result = _mk_result(2)
    icm = result['hands'][0]
    icm['hand_row']['parsed_json'] = json.dumps({'tournament_type': 'icm'})
    icm['review_urls'] = {
        'preflop': 'https://app.gtowizard.com/preflop',
        'postflop': {'street': 'flop', 'url': 'https://app.gtowizard.com/flop'},
    }
    rows = session_page_buttons(result, session_id=7, page=0)
    assert rows[0] == [
        {'text': '翻前 ICM H1', 'url': 'https://app.gtowizard.com/preflop'},
        {'text': '翻後 chipEV · Flop H1', 'url': 'https://app.gtowizard.com/flop'},
    ]
    assert [b['text'] for b in rows[1]] == ['💬 教練', '➕ 加練', '🔁 重傳']
    assert [b['text'] for b in rows[2]] == ['復盤 H2', '💬 教練', '➕ 加練', '🔁 重傳']


def test_icm_review_urls_follow_graded_decision_streets():
    from live_flow import build_icm_review_urls
    calls = []

    def fake_builder(_hand, decisions):
        calls.append([d['street'] for d in decisions])
        return 'https://example.com/' + decisions[-1]['street']

    urls = build_icm_review_urls({'tournament_type': 'icm'}, [
        {'street': 'preflop', 'excluded': False},
        {'street': 'flop', 'excluded': False},
        {'street': 'turn', 'excluded': True},
    ], _builder=fake_builder)
    assert urls == {
        'preflop': 'https://example.com/preflop',
        'postflop': {'street': 'flop', 'url': 'https://example.com/flop'},
    }
    assert calls == [['preflop'], ['flop']]


def test_icm_postflop_review_uses_last_graded_street():
    from live_flow import build_icm_review_urls

    def fake_builder(_hand, decisions):
        return 'https://example.com/' + decisions[-1]['street']

    urls = build_icm_review_urls({'tournament_type': 'icm'}, [
        {'street': 'preflop', 'excluded': False},
        {'street': 'flop', 'excluded': False},
        {'street': 'turn', 'excluded': False},
        {'street': 'river', 'excluded': False},
    ], _builder=fake_builder)
    assert urls['postflop'] == {
        'street': 'river', 'url': 'https://example.com/river',
    }


def test_reported_h11_icm_postflop_button_opens_last_turn_fold():
    """H11: BB Ts6c, 27bb ICM 50%, flop x/b1.5/c, turn Kc x/b6/f."""
    from live_flow import build_icm_review_urls, session_page_buttons

    hand = {
        'tournament_type': 'icm', 'hero_position': 'BB', 'hero_hand': 'Ts6c',
        'effective_bb': 27, 'preflop_actions': 'F-F-F-F-R2-F-F-C',
        'streets': [
            {'board': 'As6hQc', 'actions': [
                {'position': 'BB', 'action': 'X'},
                {'position': 'CO', 'action': 'R1.5'},
                {'position': 'BB', 'action': 'C'}]},
            {'card': 'Kc', 'actions': [
                {'position': 'BB', 'action': 'X'},
                {'position': 'CO', 'action': 'R6'},
                {'position': 'BB', 'action': 'F'}]},
        ],
    }
    decisions = [
        {'street': 'preflop', 'decision_idx': 0, 'excluded': False},
        {'street': 'flop', 'decision_idx': 0, 'excluded': False},
        {'street': 'flop', 'decision_idx': 1, 'excluded': False},
        {'street': 'turn', 'decision_idx': 0, 'excluded': False},
        {'street': 'turn', 'decision_idx': 1, 'excluded': False},
    ]
    calls = []

    def fake_builder(_hand, selected):
        d = selected[-1]
        calls.append((d['street'], d['decision_idx']))
        return f"https://app.gtowizard.com/solutions?spot={d['street']}{d['decision_idx']}"

    urls = build_icm_review_urls(hand, decisions, _builder=fake_builder)
    assert urls['postflop'] == {
        'street': 'turn',
        'url': 'https://app.gtowizard.com/solutions?spot=turn1',
    }
    assert calls[-1] == ('turn', 1)
    result = _mk_result(1)
    result['hands'][0]['idx'] = 11
    result['hands'][0]['hand_row']['parsed_json'] = json.dumps(hand)
    result['hands'][0]['review_urls'] = urls
    rows = session_page_buttons(result, session_id=42, page=0)
    assert rows[0][1] == {
        'text': '翻後 chipEV · Turn H11',
        'url': 'https://app.gtowizard.com/solutions?spot=turn1',
    }


def test_icm_preflop_only_hand_keeps_one_button_row():
    from live_flow import session_page_buttons
    result = _mk_result(1)
    hand = result['hands'][0]
    hand['hand_row']['parsed_json'] = json.dumps({'tournament_type': 'icm'})
    hand['review_urls'] = {'preflop': 'https://app.gtowizard.com/preflop'}
    rows = session_page_buttons(result, session_id=7, page=0)
    assert [b['text'] for b in rows[0]] == ['翻前 ICM H1']
    assert [b['text'] for b in rows[1]] == ['💬 教練', '➕ 加練', '🔁 重傳']


def test_live_json_out_retains_dec_rows_and_still_renders():
    from datetime import datetime, timezone

    result = _mk_result(1)
    result["date"] = "2026-07-24"
    result["hands"][0]["hand_row"]["played_at"] = datetime(2026, 7, 24, tzinfo=timezone.utc)
    result["hands"][0]["dec_rows"] = [{
        "gtow_hand_id": "live:2026-07-24:abc",
        "street": "flop",
        "decision_idx": 0,
        "spot_leaf": "SRP::BB::x-facing-bet",
        "ev_loss_bb": 0.25,
        "created_at": datetime(2026, 7, 24, 12, 0, tzinfo=timezone.utc),
    }]

    payload = result_for_json_out(result)

    assert_true(payload["hands"][0].get("hand_row"), "hand_row retained")
    assert_true(payload["hands"][0].get("dec_rows"), "dec_rows retained")
    assert_eq(payload["hands"][0]["dec_rows"][0]["ev_loss_bb"], 0.25)
    assert_true(isinstance(payload["hands"][0]["dec_rows"][0]["created_at"], str),
                "datetime normalized for JSON/session storage")
    html, _prev, _next = render_session_page(payload, 0)
    assert_in("Hand 1", html)


def test_session_page_buttons_rejects_non_positive_per_page():
    result = _mk_result(1)
    for bad in (0, -3):
        try:
            session_page_buttons(result, session_id=7, page=0, per_page=bad)
        except ValueError as exc:
            assert_in("per_page must be positive", str(exc))
        else:
            raise AssertionError(f"per_page={bad} should raise ValueError")

# ── Task 8: single-hand resend / in-place overwrite ──────────────────────────


def _resend_dec_row(hand_id="new-hand", ev=0.0, excluded=False):
    return {
        "gtow_hand_id": hand_id, "street": "flop", "decision_idx": 0,
        "spot_category": "flop", "spot_leaf": "flop:test",
        "ev_loss_bb": ev, "excluded": excluded, "discarded": False,
        "limp_origin": False, "approx_flags": [], "spot_keys": [],
    }

def test_splice_recompute():
    from live_flow import splice_hand

    result = _mk_result(3)
    new_entry = _mk_hand(2, sev="❌")
    new_entry["dec_rows"] = []          # display path only in this unit
    out = splice_hand(result, 1, new_entry)
    assert_eq(out["hands"][1]["idx"], 2)                 # display idx preserved
    assert_eq(out["hands"][1]["decisions"][0]["severity"], "❌")
    assert_eq(out["totals"]["mistakes"], 1)              # the new ❌ counted


def test_remove_source_hand_recomputes_or_clears_open_rows():
    import asyncio
    import json
    import queue_feed as qf
    from queue_feed import remove_source_hand

    rebuilt_calls = []
    orig_rebuild = qf.queue_drill_url_from_sources

    async def fake_rebuild(_conn, kept, depths=None):
        assert_eq(depths, list(qf.depths_for_scope("all")))
        rebuilt_calls.append(list(kept))
        return "https://rebuilt.example/drill" if kept else None

    qf.queue_drill_url_from_sources = fake_rebuild

    class FakeConn:
        def __init__(self):
            self.execs = []

        async def fetch(self, sql, *args):
            assert_in("source_hands::text LIKE", sql)
            assert_eq(args, ("old-hand",))
            return [
                {"id": 1, "kind": "drill", "added_by": "auto",
                 "drill_url": "https://old.example/drill",
                 "depth_scope": "all",
                 "source_hands": json.dumps([
                     {"hand_id": "old-hand", "ev_loss_bb": 0.25},
                     {"hand_id": "keep-hand", "ev_loss_bb": 0.35},
                 ])},
                {"id": 2, "kind": "drill", "added_by": "live",
                 "drill_url": "https://old-empty.example/drill",
                 "depth_scope": "all",
                 "source_hands": [{"hand_id": "old-hand", "ev_loss_bb": 0.4}]},
                {"id": 3, "kind": "drill", "added_by": "manual",
                 "drill_url": "https://manual.example/drill",
                 "depth_scope": "all",
                 "source_hands": [{"hand_id": "old-hand", "ev_loss_bb": 0.7}]},
            ]

        async def execute(self, sql, *args):
            self.execs.append((sql, args))

    conn = FakeConn()
    try:
        asyncio.run(remove_source_hand(conn, "old-hand"))
    finally:
        qf.queue_drill_url_from_sources = orig_rebuild

    assert_eq(len(conn.execs), 3)
    assert_in("source_hands=$2::jsonb", conn.execs[0][0])
    assert_eq(conn.execs[0][1][0], 1)
    assert_eq(json.loads(conn.execs[0][1][1]), [{"hand_id": "keep-hand", "ev_loss_bb": 0.35}])
    assert_eq(conn.execs[0][1][2:],
              (0.35, 1, "https://rebuilt.example/drill", "all"))
    assert_in("drill_url=$5", conn.execs[0][0])
    assert_in("depth_scope=$6", conn.execs[0][0])
    assert_not_in("gtow_drill_id=NULL", conn.execs[0][0])
    assert_in("gtow_training_started_at=NULL", conn.execs[0][0])
    assert_in("gtow_baseline_totals=NULL", conn.execs[0][0])
    assert_in("clear_reason='resend'", conn.execs[1][0])
    assert_in("source_hands='[]'::jsonb", conn.execs[1][0])
    assert_in("drill_url=NULL", conn.execs[1][0])
    assert_in("gtow_drill_id=NULL", conn.execs[1][0])
    assert_in("n_sources=0", conn.execs[1][0])
    assert_eq(conn.execs[1][1], (2,))
    assert_in("source_hands=$2::jsonb", conn.execs[2][0])
    assert_not_in("drill_url=$5", conn.execs[2][0])
    assert_not_in("gtow_drill_id=NULL", conn.execs[2][0])
    assert_eq(json.loads(conn.execs[2][1][1]), [])
    assert_eq(conn.execs[2][1][2:], (0, 0))
    assert_eq(rebuilt_calls, [
        [{"hand_id": "keep-hand", "ev_loss_bb": 0.35}],
        [],
    ])


def test_remove_source_hand_preserves_old_drill_url_when_rebuild_returns_none():
    import asyncio
    import json
    import queue_feed as qf

    class FakeConn:
        def __init__(self):
            self.execs = []

        async def fetch(self, _sql, *_args):
            return [{
                "id": 10, "kind": "drill", "added_by": "auto",
                "drill_url": "https://old.example/keep",
                "source_hands": [
                    {"hand_id": "old-hand", "ev_loss_bb": 0.2},
                    {"hand_id": "keep-hand", "ev_loss_bb": 0.5},
                ],
            }]

        async def execute(self, sql, *args):
            self.execs.append((sql, args))

    orig_rebuild = qf.queue_drill_url_from_sources
    async def rebuild_none(_conn, _kept):
        return None
    qf.queue_drill_url_from_sources = rebuild_none
    try:
        conn = FakeConn()
        asyncio.run(qf.remove_source_hand(conn, "old-hand"))
    finally:
        qf.queue_drill_url_from_sources = orig_rebuild

    assert_eq(len(conn.execs), 1)
    sql, args = conn.execs[0]
    assert_in("source_hands=$2::jsonb", sql)
    assert_not_in("drill_url=$5", sql)
    assert_not_in("gtow_drill_id=NULL", sql)
    assert_eq(json.loads(args[1]), [{"hand_id": "keep-hand", "ev_loss_bb": 0.5}])
    assert_eq(args[2:], (0.5, 1))


def test_depth_escalation_failure_is_honest_in_state_and_rendering():
    import live_flow

    calls = []
    orig_grade = live_flow.grade_hand
    orig_next = live_flow._next_depth_up
    orig_log_disabled = live_flow.log.disabled

    def fake_grade(hand):
        calls.append(hand.get("effective_bb"))
        if len(calls) == 1:
            return {("flop", 0): {"street": "flop", "ungraded": True,
                                  "reason": "offrange"}}
        raise RuntimeError("GTOW unavailable")

    live_flow.grade_hand = fake_grade
    live_flow._next_depth_up = lambda _bb: 17.0
    live_flow.log.disabled = True
    try:
        devmap, rescued, state = live_flow.grade_hand_with_escalation({"effective_bb": 15})
    finally:
        live_flow.grade_hand = orig_grade
        live_flow._next_depth_up = orig_next
        live_flow.log.disabled = orig_log_disabled

    assert_eq(calls, [15, 17.0])
    assert_eq(rescued, set())
    assert_true(state["failed"], "raised escalation marked failed")
    assert_in(("flop", 0), state["failed_keys"])
    assert_true(devmap[("flop", 0)]["ungraded"], "base offrange preserved")

    result = _mk_result(1)
    result["hands"][0]["decisions"] = [{
        "street": "flop", "idx": 0, "leaf": "l", "ev_loss": None,
        "severity": "❓", "taken": "C", "best": None, "taken_label": None,
        "best_label": None, "gto_freq": None, "ungraded_reason": "offrange",
        "discarded": False, "limp_origin": False, "depth_escalated": None,
        "depth_escalation_failed": True, "depth_escalation_offrange": None,
    }]
    html, _prev, _next = live_flow.render_session_page(result, 0)
    assert_in("升格評分失敗", html)
    assert_not_in("已嘗試升一格近似，仍無範圍", html)


def test_depth_escalation_successful_offrange_hides_internal_retry_detail():
    import live_flow

    result = _mk_result(1)
    result["hands"][0]["decisions"] = [{
        "street": "flop", "idx": 0, "leaf": "l", "ev_loss": None,
        "severity": "❓", "taken": "C", "best": None, "taken_label": None,
        "best_label": None, "gto_freq": None, "ungraded_reason": "offrange",
        "discarded": False, "limp_origin": False, "depth_escalated": None,
        "depth_escalation_failed": False, "depth_escalation_offrange": 17,
    }]
    html, _prev, _next = live_flow.render_session_page(result, 0)
    assert_not_in("已嘗試升一格近似，仍無範圍", html)
    assert_not_in("升格評分失敗", html)


def test_lvr_callback_prompts_for_single_hand_and_records_pending_state():
    import asyncio
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    class Acquire:
        async def __aenter__(self):
            return SimpleNamespace()
        async def __aexit__(self, exc_type, exc, tb):
            return False

    class Pool:
        def acquire(self):
            return Acquire()

    class Query:
        data = "lvr:42:1"
        def __init__(self):
            self.answers = []
        async def answer(self, *args, **kwargs):
            self.answers.append((args, kwargs))

    class ChatBot:
        def __init__(self):
            self.sent = []
        async def send_message(self, *args, **kwargs):
            self.sent.append((args, kwargs))

    import live_flow
    orig_load = live_flow.load_session
    async def fake_load(_conn, sid):
        assert_eq(sid, 42)
        return {"result": {"hands": [
            {"idx": 1, "ok": True, "echo": "H1", "repairs": []},
            {"idx": 2, "ok": True, "echo": "CO A7s", "repairs": ["HU pot 動作歸屬修補"]},
        ]}}
    live_flow.load_session = fake_load
    try:
        bot = object.__new__(PokerWizardBot)
        bot.admin_chat_id = 556028753
        bot.db = SimpleNamespace(pool=Pool())
        bot._live_resend_pending = {}
        update = SimpleNamespace(
            callback_query=Query(),
            effective_chat=SimpleNamespace(id=99),
            effective_user=SimpleNamespace(id=556028753),
        )
        context = SimpleNamespace(bot=ChatBot())
        asyncio.run(bot.handle_live_button(update, context))
    finally:
        live_flow.load_session = orig_load

    assert_eq(bot._live_resend_pending[99], (556028753, 42, 1))
    assert_true(context.bot.sent, "resend prompt sent")
    prompt = context.bot.sent[0][0][1]
    assert_in("Hand 2", prompt)
    assert_in("CO A7s", prompt)
    assert_in("翻後 HU 動作歸屬校正", prompt)


def test_resend_pending_message_intercepts_and_applies_once():
    import asyncio
    import logging
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    called = {}
    async def fake_apply(update, context, sid, hand_idx, block):
        called.update(sid=sid, hand_idx=hand_idx, block=block)

    bot = object.__new__(PokerWizardBot)
    bot.log = logging.getLogger("regression-resend-intercept")
    bot._live_resend_pending = {99: (556028753, 42, 1)}
    bot._live_pending = set()
    bot._user_locks = {}
    bot._user_lock = PokerWizardBot._user_lock.__get__(bot, PokerWizardBot)
    bot._apply_live_resend = fake_apply
    bot.db = None
    bot._user_label = lambda _update: "owner"
    update = SimpleNamespace(
        effective_chat=SimpleNamespace(id=99),
        effective_user=SimpleNamespace(id=556028753),
        message=SimpleNamespace(text="Eff 30bb hero co A7s open"),
    )
    asyncio.run(bot._handle_message_inner(update, SimpleNamespace()))

    assert_eq(called, {"sid": 42, "hand_idx": 1,
                       "block": "Eff 30bb hero co A7s open"})
    assert_true(99 not in bot._live_resend_pending, "pending state consumed")


def test_overwrite_hand_locks_session_and_updates_ledger_queue_session_atomically():
    import asyncio
    import json
    from types import SimpleNamespace
    from live_flow import overwrite_hand

    result = _mk_result(2)
    result["date"] = "2026-07-24"
    result["hands"][0]["hand_id"] = "old-hand"
    new_entry = _mk_hand(1, sev="✅")
    new_entry["hand_id"] = "new-hand"
    new_entry["hand_row"] = {"gtow_hand_id": "new-hand", "source": "live"}
    new_entry["dec_rows"] = [_resend_dec_row("new-hand")]

    class Tx:
        async def __aenter__(self):
            conn.events.append("tx_enter")
            return self
        async def __aexit__(self, exc_type, exc, tb):
            conn.events.append("tx_exit")
            return False

    class Conn:
        def __init__(self):
            self.events = []
            self.execs = []
        def transaction(self):
            return Tx()
        async def fetchrow(self, sql, *args):
            self.events.append(("fetchrow", sql, args))
            assert_in("FOR UPDATE", sql)
            assert_eq(args, (42,))
            return {"id": 42, "session_key": "s", "chat_id": 99,
                    "message_id": 777, "page": 0,
                    "result_json": json.dumps(result)}
        async def fetch(self, sql, *args):
            self.events.append(("fetch", sql, args))
            return []
        async def execute(self, sql, *args):
            self.events.append(("execute", sql, args))
            self.execs.append((sql, args))
        async def fetchval(self, sql, *args):
            self.events.append(("fetchval", sql, args))
            return None

    conn = Conn()
    out = asyncio.run(overwrite_hand(conn, 42, 0, new_entry))

    assert_true(out["ok"], "overwrite succeeds")
    assert_eq(conn.events[0], "tx_enter")
    assert_eq(conn.events[-1], "tx_exit")
    assert_true(any("DELETE FROM ledger_decisions" in sql for sql, _args in conn.execs))
    assert_true(any("INSERT INTO ledger_hands" in sql for sql, _args in conn.execs))
    session_updates = [args for sql, args in conn.execs if "UPDATE live_sessions" in sql]
    assert_eq(len(session_updates), 1)
    assert_eq(session_updates[0][0], 42)
    assert_eq(session_updates[0][2], 0)


def test_overwrite_hand_failed_replacement_is_non_destructive():
    import asyncio
    from live_flow import overwrite_hand

    class Conn:
        def __init__(self):
            self.touched = False
        def transaction(self):
            self.touched = True
            raise AssertionError("failed replacement must not open a transaction")

    conn = Conn()
    out = asyncio.run(overwrite_hand(
        conn, 42, 0, {"ok": False, "error": "parse_failed", "decisions": []}))

    assert_true(not out["ok"], "failed replacement rejected")
    assert_eq(out["error"], "replacement_failed")
    assert_true(not conn.touched, "no DB mutation path touched")


def test_ungraded_resend_can_replace_only_an_ungraded_session_hand():
    from live_flow import resend_entry_can_replace

    corrected = {
        "ok": True,
        "raw": (
            "Eff 100bb +1 call lj r3.5 hero hj call QdTd co call btn call "
            "bb call +1 call\n"
            "Ac9d5d pot 23bb, x x x b6 call r40 fold fold fold fold call\n"
            "Js x all in call"
        ),
        "dec_rows": [_resend_dec_row("corrected", excluded=True)],
        "decisions": [{"street": "preflop", "ungraded_reason": "offrange"}],
    }
    parse_failed = {"ok": False, "error": "parse_failed", "dec_rows": []}
    graded = {"ok": True, "dec_rows": [_resend_dec_row("old-graded")]}
    stale_no_ev = {"ok": True, "dec_rows": [
        _resend_dec_row("old-no-ev", ev=None, excluded=False)
    ]}

    assert_true(
        resend_entry_can_replace(parse_failed, corrected),
        "a parsed correction should replace a parse-failed summary",
    )
    assert_true(
        not resend_entry_can_replace(graded, corrected),
        "an ungraded correction must not erase an already graded hand",
    )
    assert_true(
        resend_entry_can_replace(stale_no_ev, corrected),
        "a no-EV row was never graded and must remain correctable",
    )


def test_apply_live_resend_updates_parse_failed_summary_with_ungraded_correction():
    import asyncio
    import logging
    import os
    import sys
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    import gto_api

    captured = {"acquires": 0}
    result = _mk_result(2)
    result["date"] = "2026-07-24"
    result["hands"][1] = {
        "idx": 2, "ok": False, "error": "parse_failed", "dec_rows": []}
    session = {"id": 42, "chat_id": 99, "message_id": 777,
               "result": result}

    class Acquire:
        async def __aenter__(self):
            captured["acquires"] += 1
            return SimpleNamespace(name=f"conn{captured['acquires']}")
        async def __aexit__(self, exc_type, exc, tb):
            return False

    class Pool:
        def acquire(self):
            return Acquire()

    class StatusMsg:
        async def edit_text(self, text):
            captured["status_edit"] = text
        async def delete(self):
            captured["status_deleted"] = True

    class Message:
        def __init__(self):
            self.replies = []
        async def reply_text(self, *args, **kwargs):
            self.replies.append((args, kwargs))
            return StatusMsg()

    class ChatBot:
        async def edit_message_text(self, *args, **kwargs):
            captured["edit"] = (args, kwargs)

    async def fake_load(_conn, sid):
        assert_eq(sid, 42)
        return session

    def fake_process(block, date):
        captured.update(
            process_block=block, process_date=date,
            acquires_during_process=captured["acquires"],
            token_during_process=getattr(gto_api._thread_local, "access_token", None),
        )
        new = _mk_hand(2)
        new["decisions"] = [{
            "street": "preflop", "idx": 0, "leaf": "l", "ev_loss": None,
            "severity": "❓", "ungraded_reason": "offrange",
            "discarded": False, "limp_origin": False,
        }]
        new["raw"] = block
        new["dec_rows"] = [
            _resend_dec_row("new-hand", ev=None, excluded=True)]
        return new

    async def fake_overwrite(_conn, sid, hand_idx, new_entry):
        captured.update(sid=sid, hand_idx=hand_idx, new_entry=new_entry)
        updated = {**session, "result": new_entry and result}
        result["hands"][hand_idx] = new_entry
        result["totals"]["mistakes"] = 1
        return {"ok": True, "session": session, "result": result, "page": 0}

    async def fake_refresh(user_id):
        captured["refresh_user_id"] = user_id
        return "refresh-token"

    def fake_setup(user_id, refresh_token):
        captured.update(setup_user_id=user_id, setup_refresh=refresh_token)
        gto_api.set_user_token(f"access:{user_id}:{refresh_token}")

    def fake_clear():
        gto_api.clear_user_token()
        captured["token_after_clear"] = getattr(
            gto_api._thread_local, "access_token", None)

    fake_live = SimpleNamespace(
        load_session=fake_load, process_resend_block=fake_process,
        overwrite_hand=fake_overwrite,
        resend_entry_can_replace=lambda _old, entry: bool(
            entry.get("ok") and entry.get("dec_rows")),
        resend_failure_message=lambda _idx, _entry: "failed",
        set_session_message=lambda _conn, _sid, _mid: None,
        render_session_page=lambda res, page: (f"rendered page {page} mistakes {res['totals']['mistakes']}", False, False),
        session_page_buttons=lambda res, sid, page: [[{"text": "ok", "callback_data": "noop:1"}]],
    )
    orig_live = sys.modules.get("live_flow")
    orig_bot_flag = os.environ.get("POKER_BOT_PROCESS")
    sys.modules["live_flow"] = fake_live
    os.environ["POKER_BOT_PROCESS"] = "1"
    try:
        bot = object.__new__(PokerWizardBot)
        bot.db = SimpleNamespace(pool=Pool())
        bot.log = logging.getLogger("regression-apply-resend")
        bot._get_user_refresh_token = fake_refresh
        bot._setup_user_token = fake_setup
        bot._clear_user_token = fake_clear
        update = SimpleNamespace(
            effective_user=SimpleNamespace(id=556028753),
            message=Message(),
        )
        context = SimpleNamespace(bot=ChatBot())
        asyncio.run(bot._apply_live_resend(update, context, 42, 1, "corrected block"))
    finally:
        if orig_bot_flag is None:
            os.environ.pop("POKER_BOT_PROCESS", None)
        else:
            os.environ["POKER_BOT_PROCESS"] = orig_bot_flag
        if orig_live is None:
            sys.modules.pop("live_flow", None)
        else:
            sys.modules["live_flow"] = orig_live

    assert_eq(captured["process_block"], "corrected block")
    assert_eq(captured["process_date"], "2026-07-24")
    assert_eq(captured["refresh_user_id"], 556028753)
    assert_eq(captured["setup_user_id"], 556028753)
    assert_eq(captured["setup_refresh"], "refresh-token")
    assert_eq(captured["token_during_process"],
              "access:556028753:refresh-token")
    assert_eq(captured["token_after_clear"], None)
    assert_eq(captured["acquires_during_process"], 1)  # initial read released before write acquire
    assert_eq(captured["hand_idx"], 1)
    assert_eq(captured["sid"], 42)
    assert_eq(captured["new_entry"]["decisions"][0]["severity"], "❓")
    assert_true(captured["new_entry"]["dec_rows"][0]["excluded"])
    assert_true(captured.get("status_deleted"), "status message removed")
    assert_eq(captured["edit"][1]["chat_id"], 99)
    assert_eq(captured["edit"][1]["message_id"], 777)
    assert_in("Hand 2 已更新", update.message.replies[-1][0][0])


def test_resend_pending_handle_message_no_reentrant_lock_deadlock():
    import asyncio
    import logging
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    called = {}

    async def run_case():
        async def fake_apply(update, context, sid, hand_idx, block):
            called.update(sid=sid, hand_idx=hand_idx, block=block)

        bot = object.__new__(PokerWizardBot)
        bot.log = logging.getLogger("regression-resend-handle-message")
        bot._live_resend_pending = {99: (556028753, 42, 1)}
        bot._live_pending = set()
        bot._user_locks = {}
        bot._user_lock = PokerWizardBot._user_lock.__get__(bot, PokerWizardBot)
        bot._apply_live_resend = fake_apply
        bot._touch_user = lambda _update: asyncio.sleep(0)
        bot._has_gto_token = lambda _user_id: asyncio.sleep(0, result=True)
        bot._user_label = lambda _update: "owner"
        update = SimpleNamespace(
            effective_chat=SimpleNamespace(id=99),
            effective_user=SimpleNamespace(id=556028753),
            message=SimpleNamespace(text="corrected block"),
        )
        await asyncio.wait_for(bot.handle_message(update, SimpleNamespace()), 0.5)

    asyncio.run(run_case())
    assert_eq(called, {"sid": 42, "hand_idx": 1, "block": "corrected block"})


def test_resend_pending_ignores_non_owner_in_shared_chat():
    import asyncio
    import logging
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    called = {"apply": False, "hh": False}

    async def fake_apply(*_args):
        called["apply"] = True

    async def fake_find(_chat_id, _text):
        return {"hand_id": "hh1", "hero_position": "CO", "hero_hand": "AsKd"}

    async def fake_analyze(_update, _hand, _text):
        called["hh"] = True

    bot = object.__new__(PokerWizardBot)
    bot.log = logging.getLogger("regression-resend-shared-chat")
    bot._live_resend_pending = {99: (556028753, 42, 1)}
    bot._live_pending = set()
    bot._apply_live_resend = fake_apply
    bot._find_hh_hand = fake_find
    bot._analyze_hh_hand = fake_analyze
    bot.db = None
    bot._user_label = lambda _update: "other-user"
    update = SimpleNamespace(
        effective_chat=SimpleNamespace(id=99),
        effective_user=SimpleNamespace(id=123456),
        message=SimpleNamespace(text="not the owner"),
    )
    asyncio.run(bot._handle_message_inner(update, SimpleNamespace()))

    assert_true(not called["apply"], "non-owner must not apply resend")
    assert_true(called["hh"], "non-owner continues through normal handling")
    assert_eq(bot._live_resend_pending[99], (556028753, 42, 1))


def test_apply_live_resend_failed_replacement_is_non_destructive():
    import asyncio
    import logging
    import sys
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    captured = {"overwrite": False}
    session = {"id": 42, "chat_id": 99, "message_id": 777,
               "result": {"date": "2026-07-24", "hands": [
                   {"idx": 1, "ok": False, "error": "parse_failed"}]}}

    class Acquire:
        async def __aenter__(self):
            return SimpleNamespace(name="conn")
        async def __aexit__(self, exc_type, exc, tb):
            return False

    class Pool:
        def acquire(self):
            return Acquire()

    class StatusMsg:
        async def edit_text(self, text):
            captured["status_edit"] = text
        async def delete(self):
            captured["status_deleted"] = True

    class Message:
        async def reply_text(self, *args, **kwargs):
            captured["initial_reply"] = args[0]
            return StatusMsg()

    async def fake_load(_conn, _sid):
        return session

    def fake_process(_block, _date):
        return {"ok": False, "error": "validation_failed",
                "validation_hard": ["這條線不能重播成合法牌局"],
                "decisions": [], "repairs": []}

    async def fake_overwrite(*_args):
        captured["overwrite"] = True
        raise AssertionError("failed replacement must not overwrite")

    fake_live = SimpleNamespace(
        load_session=fake_load, process_resend_block=fake_process,
        overwrite_hand=fake_overwrite,
        resend_entry_can_replace=lambda _old, _entry: False,
        resend_failure_message=lambda idx, entry: f"failure {idx} {entry['error']}",
        render_session_page=None, session_page_buttons=None, set_session_message=None,
    )
    orig_live = sys.modules.get("live_flow")
    sys.modules["live_flow"] = fake_live
    try:
        bot = object.__new__(PokerWizardBot)
        bot.db = SimpleNamespace(pool=Pool())
        bot.log = logging.getLogger("regression-resend-failed")
        bot._get_user_refresh_token = lambda _uid: asyncio.sleep(0, result="refresh-token")
        bot._setup_user_token = lambda _uid, _refresh: None
        bot._clear_user_token = lambda: None
        update = SimpleNamespace(
            effective_user=SimpleNamespace(id=556028753),
            message=Message(),
        )
        asyncio.run(bot._apply_live_resend(update, SimpleNamespace(), 42, 0, "bad"))
    finally:
        if orig_live is None:
            sys.modules.pop("live_flow", None)
        else:
            sys.modules["live_flow"] = orig_live

    assert_true(not captured["overwrite"], "failed parse did not touch DB overwrite")
    assert_eq(captured["status_edit"], "failure 0 validation_failed")


def test_apply_live_resend_fallback_persists_new_message_id():
    import asyncio
    import logging
    import sys
    from types import SimpleNamespace
    from telegram_bot.bot import PokerWizardBot

    captured = {}
    result = _mk_result(1)
    result["date"] = "2026-07-24"
    session = {"id": 42, "chat_id": 99, "message_id": 777, "result": result}

    class Acquire:
        async def __aenter__(self):
            return SimpleNamespace(name="conn")
        async def __aexit__(self, exc_type, exc, tb):
            return False

    class Pool:
        def acquire(self):
            return Acquire()

    class SentMessage:
        def __init__(self, message_id):
            self.message_id = message_id
        async def edit_text(self, text):
            captured["status_edit"] = text
        async def delete(self):
            captured["status_deleted"] = True

    class Message:
        def __init__(self):
            self.replies = []
            self.next_id = 900
        async def reply_text(self, *args, **kwargs):
            self.replies.append((args, kwargs))
            self.next_id += 1
            return SentMessage(self.next_id)

    class ChatBot:
        async def edit_message_text(self, *args, **kwargs):
            raise RuntimeError("old message gone")

    async def fake_load(_conn, sid):
        assert_eq(sid, 42)
        return session

    def fake_process(_block, _date):
        return {"ok": True, "decisions": [],
                "dec_rows": [_resend_dec_row("new-hand")], "hand_row": {}}

    async def fake_overwrite(_conn, sid, hand_idx, new_entry):
        captured.update(hand_idx=hand_idx, sid=sid, new_entry=new_entry)
        return {"ok": True, "session": session, "result": result, "page": 0}

    async def fake_set_message(_conn, sid, message_id):
        captured.update(set_sid=sid, set_message_id=message_id)

    fake_live = SimpleNamespace(
        load_session=fake_load, process_resend_block=fake_process,
        overwrite_hand=fake_overwrite, set_session_message=fake_set_message,
        resend_entry_can_replace=lambda _old, entry: bool(
            entry.get("ok") and entry.get("dec_rows")),
        resend_failure_message=lambda _idx, _entry: "failed",
        render_session_page=lambda _res, page: (f"fallback page {page}", False, False),
        session_page_buttons=lambda _res, _sid, _page: [],
    )
    orig_live = sys.modules.get("live_flow")
    sys.modules["live_flow"] = fake_live
    try:
        bot = object.__new__(PokerWizardBot)
        bot.db = SimpleNamespace(pool=Pool())
        bot.log = logging.getLogger("regression-resend-fallback")
        bot.log.disabled = True
        bot._get_user_refresh_token = lambda _uid: asyncio.sleep(0, result="refresh-token")
        bot._setup_user_token = lambda _uid, _refresh: None
        bot._clear_user_token = lambda: None
        update = SimpleNamespace(
            effective_user=SimpleNamespace(id=556028753),
            message=Message(),
        )
        context = SimpleNamespace(bot=ChatBot())
        asyncio.run(bot._apply_live_resend(update, context, 42, 0, "corrected"))
    finally:
        if orig_live is None:
            sys.modules.pop("live_flow", None)
        else:
            sys.modules["live_flow"] = orig_live

    assert_eq(captured["set_sid"], 42)
    assert_eq(captured["set_message_id"], 902)
    assert_in("fallback page 0", update.message.replies[-1][0][0])


def test_live_squeeze_fold_report_preserves_both_preflop_decisions(monkeypatch):
    """Reported 65dd hand: the offrange fold must not disappear behind the call."""
    from datetime import datetime, timezone
    from live_flow import parse_simple_preflop_block, build_hand_rows

    raw = "Eff 27bb lj r2 hero co call 6d5d btn r7 lj fold hero fold"
    hand = parse_simple_preflop_block(raw)
    assert hand is not None
    assert hand["hero_hand"] == "6d5d"
    assert hand["hero_position"] == "CO"
    assert hand["effective_bb"] == 27
    row, decisions = build_hand_rows(hand, "live:test", datetime.now(timezone.utc), raw, {
        ("preflop", 0): {"hero_action": "C", "gto_action": "F", "hero_freq": 0,
                           "gto_freq": 1, "ev_loss": 0.097},
        ("preflop", 1): {"ungraded": True, "reason": "offrange"},
    })
    assert [d["taken_code"] for d in decisions] == ["C", "F"]
    assert decisions[1]["excluded"] is True
    assert decisions[1]["ev_loss_bb"] is None
    result = _mk_result(1)
    result["hands"][0]["hand_row"] = row
    result["hands"][0]["decisions"] = [
        {"street": "preflop", "idx": 0, "taken": "C", "taken_label": "Call",
         "best": "F", "best_label": "Fold", "gto_freq": 1, "taken_freq": 0,
         "ev_loss": 0.097, "severity": "✅", "discarded": False},
        {"street": "preflop", "idx": 1, "taken": "F", "taken_label": None,
         "best": None, "ev_loss": None, "severity": "❓", "discarded": False,
         "ungraded_reason": "offrange"},
    ]
    before = copy.deepcopy(result)
    html, _, _ = render_session_page(result)
    assert "preflop 實際動作：Call → Fold" in html
    assert "☑️ preflop Call" in html  # The first call remains a real deviation.
    assert "preflop 起未評分" in html
    assert "Fold（未評分）" in html
    assert result == before  # Rendering must not fabricate a grade for the fold.
    import live_flow
    monkeypatch.setattr(live_flow, "parse_block", lambda _raw: copy.deepcopy(hand))
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation", lambda _hand: ({
        ("preflop", 0): {"hero_action": "C", "gto_action": "F", "hero_freq": 0,
                           "gto_freq": 1, "ev_loss": 0.097,
                           "hero_action_label": "Call", "gto_action_label": "Fold"},
        ("preflop", 1): {"ungraded": True, "reason": "offrange"},
    }, set(), {}))
    fresh = live_flow.process_batch(raw, "2026-10-03", progress=lambda _msg: None)
    assert fresh["hands"][0]["decisions"][1]["taken_label"] == "Fold"
    assert fresh["totals"]["decisions"] == 2
    assert fresh["totals"]["graded"] == 1


@pytest.mark.parametrize(('block', 'hero', 'cards', 'average', 'stack', 'line'), [
    ('Icm near bubble avg 35bb hero hj has 14bb all in AQs',
     'HJ', 'AQs', 35, 14, 'F-F-F-AI14-F-F-F-F'),
    ('Icm near bubble avg 30bb bb has 80bb, hero lj has 16bb fold 88',
     'LJ', '88', 30, 16, 'F-F-F-F-F-F-F-F'),
    ('Icm near bubble avg 30bb, bb has 80bb, hero hj has 14bb r2 KcQs bb call\n'
     'Ts8c3d x x\nJc x x\n6c b2 fold',
     'HJ', 'KcQs', 30, 14, 'F-F-F-R2-F-F-F-C'),
])
def test_live_reported_near_bubble_hands(block, hero, cards, average, stack, line, monkeypatch):
    import live_flow
    # Exercise parse_block's deterministic paths without credentials or Gemini.
    monkeypatch.setenv('GEMINI_API_KEY', 'offline-test')
    hand = live_flow.parse_block(block)
    assert hand['tournament_type'] == 'icm'
    assert hand['phase'] == '15.2%'
    assert hand['players_remaining_percent'] == 15.2
    assert hand['hero_position'] == hero
    assert hand['hero_hand'] == cards
    assert hand['effective_bb'] == stack
    assert hand['average_stack_bb'] == average
    assert hand['preflop_actions'] == line
    from hh_parser import POSITION_ORDERS
    order = POSITION_ORDERS[8]
    expected = [None] * 8
    expected[order.index(hero)] = stack
    if '80bb' in block:
        expected[-1] = 80
    assert hand['player_stacks'] == expected
    if '\n' in block:
        assert hand['streets'] == [
            {'street': 'flop', 'board': 'Ts8c3d', 'actions': [
                {'position': 'BB', 'action': 'X'}, {'position': 'HJ', 'action': 'X'}]},
            {'street': 'turn', 'card': 'Jc', 'actions': [
                {'position': 'BB', 'action': 'X'}, {'position': 'HJ', 'action': 'X'}]},
            {'street': 'river', 'card': '6c', 'actions': [
                {'position': 'BB', 'action': 'R2', 'size': 2.0},
                {'position': 'HJ', 'action': 'F'}]},
        ]


def test_live_icm_fold_matches_stacks_before_hero_decision(monkeypatch):
    import icm_modes
    import live_flow
    monkeypatch.setattr(icm_modes, '_load_game_modes', lambda: [{
        'name': 'MTTGeneral_ICM8m1000PTBUBBLE152PT', 'players': 8,
        'info': {'tournament_phase': 'BUBBLELATE', 'tournament_players': 1000, 'players_remaining': 152},
        'game_modes': [
            {'depth': '23.125', 'stacks': [f'{s + .125}' for s in [23, 29, 75, 35, 16, 20, 26, 17]],
             'info': {'avg_stack': 30}},
            {'depth': '30.125', 'stacks': [f'{s + .125}' for s in [30, 30, 16, 30, 30, 30, 30, 80]],
             'info': {'avg_stack': 30}},
        ],
    }])
    hand = live_flow.parse_simple_preflop_block(
        'Icm near bubble avg 30bb bb has 80bb, hero lj has 16bb fold 88')
    hand['phase'] = '15.2%'
    result = live_flow._resolve_live_icm_params(hand)
    assert result['solver_stacks'][2] == 16
    assert result['solver_stacks'][7] == 80
    assert result['solver_average_bb'] == 30


def test_live_llm_icm_metadata_survives_replay(monkeypatch):
    import live_flow
    from types import SimpleNamespace
    payload = {
        'effective_bb': 14, 'hero_position': 'HJ', 'hero_hand': 'KcQs',
        'tournament_type': 'icm', 'players_remaining_percent': 15.2, 'average_stack_bb': 30,
        'player_stacks': [ {'position': 'HJ', 'stack_bb': 14},
                           {'position': 'BB', 'stack_bb': 80}],
        'preflop_actions': [{'actor': 'HJ', 'action': 'raise', 'size_bb': 2},
                            {'actor': 'BB', 'action': 'call'}],
        'streets': [{'board_text': 'Ts8c3d', 'actions': [
            {'action': 'check'}, {'action': 'check'}]}],
    }
    client = SimpleNamespace(models=SimpleNamespace(generate_content=lambda **kwargs:
        SimpleNamespace(text=json.dumps(payload))))
    # Natural language not supported by the literal metadata regex.
    hand = live_flow.parse_block(
        'ICM approaching the money, average thirty blinds, hero hj fourteen blinds '
        'r2 KcQs, big blind eighty blinds call\nTs8c3d x x', client=client)
    assert hand['phase'] == '15.2%'
    assert hand['players_remaining_percent'] == 15.2
    assert hand['average_stack_bb'] == 30
    assert hand['player_stacks'] == [None, None, None, 14, None, None, None, 80]


@pytest.mark.parametrize('field,value', [('average_stack_bb', -30), ('average_stack_bb', float('inf')),
                                        ('phase', 'not-a-phase'), ('players_remaining_percent', 0),
                                        ('players_remaining_percent', 101), ('players_remaining_percent', float('nan'))])
def test_live_llm_icm_metadata_rejects_invalid_values(field, value):
    from live_flow import LiveTokenizedHand
    from pydantic import ValidationError
    with pytest.raises(ValidationError):
        LiveTokenizedHand.model_validate({field: value})


@pytest.mark.parametrize('percent', [15, 15.2, 16.4, 18, 30, 100])
def test_live_icm_retains_exact_remaining_percent(percent):
    from live_flow import parse_simple_preflop_block
    hand = parse_simple_preflop_block(
        f'ICM {percent}% avg 30bb hero hj has 14bb all in AQs')
    assert hand['players_remaining_percent'] == percent
    assert hand['phase'] == f'{percent:g}%'


@pytest.mark.parametrize('stage', ['near bubble', 'stone bubble', 'soft bubble'])
def test_live_bubble_aliases_share_one_percent(stage):
    from live_flow import parse_simple_preflop_block
    hand = parse_simple_preflop_block(
        f'ICM {stage} avg 30bb hero hj has 14bb all in AQs')
    assert hand['players_remaining_percent'] == 15.2
    assert hand['phase'] == '15.2%'


@pytest.mark.parametrize('stage', ['FT', 'FT2', 'FT3'])
def test_live_final_tables_are_not_percent_matched(stage):
    from live_flow import parse_simple_preflop_block, split_batch
    raw = f'{stage} 15% avg 30bb hero hj has 14bb all in AQs'
    assert len(split_batch(raw + '\n' + raw)) == 2
    hand = parse_simple_preflop_block(raw)
    assert hand['phase'] == stage
    assert 'players_remaining_percent' not in hand


def test_live_icm_percent_reaches_grading_resolver(monkeypatch):
    import icm_modes
    from live_flow import _resolve_live_icm_params
    seen = {}
    monkeypatch.setattr(icm_modes, 'find_icm_params', lambda **kwargs: seen.update(kwargs) or {})
    _resolve_live_icm_params({
        'tournament_type': 'icm', 'players_remaining_percent': 16.4,
        'players_at_table': 8, 'hero_position': 'HJ', 'effective_bb': 14,
        'player_stacks': [None, None, None, 14, None, None, None, 80],
        'preflop_actions': 'F-F-F-F-F-F-F-F',
    })
    assert seen['players_remaining_percent'] == 16.4


def test_live_llm_percent_takes_precedence_over_generic_bubble_alias():
    import live_flow
    from types import SimpleNamespace
    payload = {
        'effective_bb': 14, 'hero_position': 'HJ', 'hero_hand': 'KcQs',
        'tournament_type': 'icm', 'players_remaining_percent': 16.4,
        'average_stack_bb': 30,
        'preflop_actions': [{'actor': 'HJ', 'action': 'raise', 'size_bb': 2},
                            {'actor': 'BB', 'action': 'call'}],
        'streets': [{'board_text': 'Ts8c3d', 'actions': [
            {'action': 'check'}, {'action': 'check'}]}],
    }
    client = SimpleNamespace(models=SimpleNamespace(generate_content=lambda **kwargs:
        SimpleNamespace(text=json.dumps(payload))))
    hand = live_flow.parse_block(
        'ICM near bubble remaining sixteen point four percent, avg 30bb '
        'hero hj has 14bb r2 KcQs bb call\nTs8c3d x x', client=client)
    assert hand['players_remaining_percent'] == 16.4
    assert hand['phase'] == '16.4%'


def test_live_token_schema_serializes_through_real_openai_client_without_network():
    import httpx
    from openai import OpenAI
    from live_flow import LiveTokenizedHand, LIVE_TOKEN_PROMPT

    requests = []
    def respond(request):
        requests.append(json.loads(request.content))
        return httpx.Response(200, json={
            'id': 'resp_offline', 'object': 'response', 'created_at': 1,
            'model': 'gpt-6-luna', 'status': 'completed',
            'output': [{'id': 'msg_offline', 'type': 'message',
                        'role': 'assistant', 'status': 'completed',
                        'content': [{'type': 'output_text', 'text': '{}',
                                     'annotations': []}]}],
        })
    http = httpx.Client(transport=httpx.MockTransport(respond))
    client = OpenAI(api_key='offline-test', http_client=http)
    try:
        response = client.responses.parse(
            model='gpt-6-luna',
            input=[{'role': 'system', 'content': LIVE_TOKEN_PROMPT},
                   {'role': 'user', 'content': 'offline'}],
            text_format=LiveTokenizedHand,
            reasoning={'effort': 'high'},
            max_output_tokens=6000,
        )
        assert response.output_text == '{}'
        assert len(requests) == 1
        schema = requests[0]['text']['format']['schema']
        assert 'players_remaining_percent' in schema['properties']
    finally:
        client.close()
        http.close()


@pytest.mark.parametrize('payload', [
    {'average_stack_bb': 0}, {'players_remaining_percent': 0},
    {'player_stacks': [{'position': 'HJ', 'stack_bb': 0}]},
])
def test_live_token_schema_still_rejects_zero_amounts(payload):
    from pydantic import ValidationError
    from live_flow import LiveTokenizedHand
    with pytest.raises(ValidationError):
        LiveTokenizedHand.model_validate(payload)


@pytest.mark.parametrize("surface", ["live", "coach", "review_url"])
def test_live_c15e5dccf5_matches_same_hj_decision_across_surfaces(monkeypatch, surface):
    """Reviewing the fold must preserve the actual 14bb actor facing LJ."""
    import icm_modes
    from analyze_hand import analyze_hand_full
    from gtow_action_resolver import resolve_actions_for_deviation
    from live_flow import _resolve_live_icm_params, parse_block

    hand = parse_block(
        "Icm stone bubble avg 17bb, Lj has 22bb hero hj has 14bb co has 20bb "
        "Lj r2 hero hj fold AJo"
    )

    class Matched(Exception):
        pass

    def capture(**kwargs):
        assert kwargs["player_stacks"] == [None, None, 22, 14, 20, None, None, None]
        assert kwargs["average_stack_bb"] == 17
        assert kwargs["preflop_actions"] == "F-F-R2"
        assert kwargs["hero_index"] == 3
        raise Matched

    monkeypatch.setattr(icm_modes, "find_icm_params", capture)
    with pytest.raises(Matched):
        if surface == "live":
            _resolve_live_icm_params(hand)
        elif surface == "coach":
            analyze_hand_full(hand)
        else:
            resolve_actions_for_deviation(hand, "preflop", 0)
