"""Only provider contracts need a client. Replay owns the input variations."""
import json

import httpx
import pytest
from openai import OpenAI

from src.hands.validator import validate_hand
from src.live.parser import parse_block, replay_live_action_tokens
from src.live.shorthand import parse_simple_preflop_block, split_batch

from .examples import _tokenizer, ledger_rows, lexical_hand, move


@pytest.mark.integration
def test_live_parse_block_applies_card_literal_gate():
    client = _tokenizer(lexical_hand(
        50, "BB", "Jd7d", [move("raise", "UTG+1"), move("call", "HERO")],
        ("J93", [move("check"), move("check")]),
    ))
    hand = parse_block("Eff 50bb u+1 open hero bb Qd7d call\nQ93 x x", client=client)
    assert hand["hero_hand"] == "Qd7d" and hand["streets"][0]["board"][::2] == "Q93"
    assert any(n.startswith("flop") for n in hand["_repairs"])

    refused = parse_block("Eff 50bb u+1 open hero bb Jd7d call\nJd93 x x", client=client)
    assert refused["_refused"] and "hero_position" not in refused


@pytest.mark.integration
def test_model_request_and_checkthrough_replay_through_openai_sdk(monkeypatch):
    block = ("Eff 30bb Hero utg raise As5s hj call\nKsJ 2 rainbow hero bet 2bb hj call\n"
             "A x x\n2 Hero bet 7bb lj call")
    payload = lexical_hand(
        30, "UTG", "As5s", [move("raise", "HERO"), move("call", "HJ")],
        ("KsJ 2 rainbow", [move("bet", "HERO", size_bb=2), move("call", "HJ")]),
        ("A", [move("check"), move("check")]),
        ("2", [move("bet", "HERO", size_bb=7), move("call", "HJ")]),
    )
    requests = []

    def respond(request):
        requests.append(json.loads(request.content))
        return httpx.Response(200, json={
            "id": "resp_offline", "object": "response", "created_at": 1,
            "model": "test-model", "status": "completed",
            "output": [{"id": "msg_offline", "type": "message", "role": "assistant",
                        "status": "completed", "content": [{"type": "output_text",
                        "text": json.dumps(payload), "annotations": []}]}],
        })

    monkeypatch.setenv("OPENAI_LIVE_PARSE_MODEL", "test-model")
    monkeypatch.setenv("OPENAI_LIVE_PARSE_REASONING_EFFORT", "high")
    with OpenAI(api_key="offline", http_client=httpx.Client(transport=httpx.MockTransport(respond))) as client:
        hand = parse_block(block, client=client)
    request, = requests
    assert request["model"] == "test-model" and request["reasoning"] == {"effort": "high"}
    assert "players_remaining_percent" in request["text"]["format"]["schema"]["properties"]
    assert hand["preflop_actions"] == "R2-F-F-C-F-F-F-F"
    flop, turn, river = hand["streets"]
    assert (flop["board"], turn["card"], river["card"]) == ("KsJc2d", "Ah", "2c")


_FOUR_BET = "有效籌碼 40bb 我在 btn 面對co open 拿 TT raise 到 6bb 後 co raise 到 15bb 我 all in"
_ASSUMPTIONS = ["preflop:CO:open_size_assumed_2bb", "preflop:SB:fold_assumed", "preflop:BB:fold_assumed"]


def _four_bet(**open_size):
    return lexical_hand(40, "BTN", "TT", [
        move("raise", "CO", source="co open", **open_size),
        move("raise", "HERO", size_bb=6, source="raise 到 6bb"),
        move("raise", "CO", size_bb=15, source="co raise 到 15bb"),
        move("all_in", "HERO", source="我 all in"),
    ])


def test_worker_preserves_live_token_schema_and_rules():
    from types import SimpleNamespace

    def respond(**params):
        fmt = params["text"]["format"]
        assert fmt["type"] == "json_schema" and fmt["strict"]
        for obj in [fmt["schema"], *fmt["schema"]["$defs"].values()]:
            assert obj["additionalProperties"] is False
            assert all("default" not in item for item in obj["properties"].values())
            assert set(obj["required"]) == set(obj["properties"])
        return SimpleNamespace(output_text=json.dumps(_four_bet()))

    hand = parse_block(_FOUR_BET, create_response=respond)
    assert hand["hero_position"] == "BTN"
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F-R15-AI40"


def test_tokenizer_guess_does_not_make_an_unpriced_open_exact():
    hand = replay_live_action_tokens(_FOUR_BET, _four_bet(size_bb=2))
    assert hand["_solver_assumptions"] == _ASSUMPTIONS
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F-R15-AI40"


@pytest.mark.integration
def test_narrative_four_bet_reaches_ledger_without_claiming_exact_ev():
    assert parse_simple_preflop_block(_FOUR_BET) is None
    hand = parse_block(_FOUR_BET, client=_tokenizer(_four_bet()))
    assert (hand["hero_position"], hand["hero_hand"], hand["effective_bb"]) == ("BTN", "TT", 40)
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F-R15-AI40"
    assert hand["_solver_assumptions"] == _ASSUMPTIONS
    assert validate_hand(hand).ok
    row, decisions = ledger_rows(hand, {
        ("preflop", 0): {"hero_action": "R6", "gto_action": "R6", "hero_freq": 1, "gto_freq": 1, "ev_loss": 0},
        ("preflop", 1): {"hero_action": "AI40", "gto_action": "C", "hero_freq": 0, "gto_freq": 1, "ev_loss": .2},
    }, raw=_FOUR_BET)
    first, jam = decisions
    assert all(d["excluded"] and _ASSUMPTIONS[0] in d["approx_flags"] for d in (first, jam))
    assert jam["recorded_size_bb"] == 40 and row["total_ev_loss_bb"] == 0


_RANGE = "我在 CO 有 40bb open，BTN 3bet 到 6bb，CO 整體防守範圍是什麼？"


def _co_open(cards):
    return lexical_hand(40, "CO", cards, [
        move("raise", "HERO", source="open"), move("raise", "BTN", size_bb=6, source="3bet 到 6bb"),
    ])


@pytest.mark.parametrize("raw,token_cards,expected", [
    ("我在 co 有 40bb open 55, btn 3bet 到 6bb 回到我應該怎麼處理", "55", "55"),
    (_RANGE, None, None),
])
def test_pending_co_vs_btn_only_uses_declared_cards(raw, token_cards, expected):
    hand = replay_live_action_tokens(raw, _co_open(token_cards), allow_missing_hand=expected is None)
    assert hand["hero_hand"] == expected
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F"
    assert hand["_pending_actors"] == ["CO"] and hand["_solver_assumptions"] == _ASSUMPTIONS


@pytest.mark.integration
def test_tokenizer_cannot_turn_a_range_question_into_pocket_aces():
    hand = parse_block(_RANGE, client=_tokenizer(_co_open("AA")), allow_missing_hand=True)
    assert hand["hero_hand"] is None and hand["_pending_actors"] == ["CO"]


@pytest.mark.parametrize("raw", [
    "CO 40bb open, BTN 3bet to 6bb, what is CO defense range?",
    "我在 BTN 拿 TT， 有效籌碼 40bb， 面對 CO open， 我加注到 6bb， CO 再加注到 15bb， 我 all in",
])
def test_narrative_punctuation_does_not_split_hands(raw):
    assert split_batch(raw) == [raw]


@pytest.mark.parametrize("opening,assumptions", [
    ("r2", []),
    ("raise 2", []),
    ("open", ["preflop:UTG+1:open_size_assumed_2bb"]),
])
@pytest.mark.parametrize("streets", ["", "\nKd3h9s x x\n5s x x\n5d x x"])
def test_live_h10_preserves_explicit_open_size(opening, assumptions, streets):
    hand = parse_block(f"Eff 35bb +1 {opening} hero co call AdJc{streets}")
    assert hand["preflop_actions"] == "F-R2-F-F-C-F-F-F"
    assert hand.get("_solver_assumptions", []) == assumptions


def test_spaced_decimal_open_is_not_rounded_to_default():
    hand = parse_block("Eff 35bb +1 open 2.5 hero co call AdJc\nKd3h9s x x")
    assert hand["preflop_actions"] == "F-R2.5-F-F-C-F-F-F"
    assert not hand.get("_solver_assumptions")
