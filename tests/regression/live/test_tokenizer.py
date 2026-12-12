import json
from datetime import datetime, timezone

import httpx
import pytest
from openai import OpenAI
from pydantic import ValidationError

from src.hands.validator import validate_hand
from src.live.decisions import build_hand_rows
from src.live.parser import (
    LIVE_TOKEN_PROMPT,
    LiveTokenizedHand,
    parse_block,
    replay_live_action_tokens,
)
from src.live.shorthand import parse_simple_preflop_block, split_batch

from .examples import _tokenizer, lexical_hand, move


@pytest.mark.integration
def test_live_parse_block_applies_card_literal_gate():
    client = _tokenizer(lexical_hand(
        50, 'BB', 'Jd7d',
        [move('raise', 'UTG+1'), move('call', 'HERO')],
        ('J93', [move('check'), move('check')]),
    ))

    hand = parse_block("Eff 50bb u+1 open hero bb Qd7d call\nQ93 x x",
                       client=client)
    assert hand is not None and not hand.get("_refused")
    assert hand["hero_hand"] == "Qd7d"
    assert hand["streets"][0]["board"][0::2] == "Q93"
    assert any(n.startswith("flop") for n in hand["_repairs"])

    # raw duplicates hero's Jd on the flop -> honest refusal sentinel
    refused = parse_block("Eff 50bb u+1 open hero bb Jd7d call\nJd93 x x",
                          client=client)
    assert isinstance(refused, dict) and refused.get("_refused")
    assert "hero_position" not in refused


@pytest.mark.integration
def test_live_parse_block_structured_tokens_keep_checkthrough_streets():
    """The narrow street-token schema keeps 'A x x' as its own street rather
    than letting a full-hand model merge it into the river."""

    block = ("Eff 30bb Hero utg raise As5s hj call\n"
             "KsJ 2 rainbow hero bet 2bb hj call\n"
             "A x x\n"
             "2 Hero bet 7bb lj call")
    client = _tokenizer(lexical_hand(
        30, 'UTG', 'As5s',
        [move('raise', 'HERO'), move('call', 'HJ')],
        ('KsJ 2 rainbow', [move('bet', 'HERO', size_bb=2), move('call', 'HJ')]),
        ('A', [move('check'), move('check')]),
        ('2', [move('bet', 'HERO', size_bb=7), move('call', 'HJ')]),
    ))

    hand = parse_block(block, client=client)
    assert hand is not None and not hand.get("_refused")
    assert len(hand["streets"]) == 3
    assert hand["streets"][1]["card"] == "Ah"
    assert hand["streets"][2]["card"] == "2c"
    client.responses.parse.assert_called_once()


@pytest.mark.integration
def test_live_openai_tokenizer_preserves_replay_and_uses_high_reasoning(monkeypatch):
    """The provider extracts tokens while local replay owns the seat line."""

    client = _tokenizer(lexical_hand(
        25, 'HJ', 'QQ',
        [move('raise', 'HERO'), move('call', 'BB')],
        ('AhKh2c', [move('check'), move('check')]),
    ))

    monkeypatch.setenv("OPENAI_LIVE_PARSE_MODEL", "gpt-6-luna")
    monkeypatch.setenv("OPENAI_LIVE_PARSE_REASONING_EFFORT", "high")
    hand = parse_block(
        "Eff 25bb hero hj raise qq bb call\nAhKh2c x x", client=client)

    assert hand["preflop_actions"] == "F-F-F-R2-F-F-F-C"
    client.responses.parse.assert_called_once()
    request = client.responses.parse.call_args.kwargs
    assert request["model"] == "gpt-6-luna"
    assert request["reasoning"] == {"effort": "high"}
    assert request["text_format"] is LiveTokenizedHand


@pytest.mark.integration
@pytest.mark.parametrize("open_size", [{}, {"size_bb": 2}])
def test_natural_language_40bb_btn_tt_four_bet_line_uses_lexical_replay(open_size):
    """Prose must not be shortcut into a fabricated BTN first-in node."""
    raw = ("有效籌碼 40bb 我在 btn 面對co open 拿 TT raise 到 6bb "
           "後 co raise 到 15bb 我 all in")
    client = _tokenizer(lexical_hand(
        40, 'BTN', 'TT',
        [move('raise', 'CO', source='co open', **open_size),
         move('raise', 'HERO', size_bb=6, source='raise 到 6bb'),
         move('raise', 'CO', size_bb=15, source='co raise 到 15bb'),
         move('all_in', 'HERO', source='我 all in')],
    ))

    assert parse_simple_preflop_block(raw) is None
    hand = parse_block(raw, client=client)
    client.responses.parse.assert_called_once()
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F-R15-AI40"
    assert hand["hero_position"] == "BTN"
    assert hand["hero_hand"] == "TT"
    assert hand["effective_bb"] == 40
    assert hand["_solver_assumptions"] == [
        "preflop:CO:open_size_assumed_2bb",
        "preflop:SB:fold_assumed", "preflop:BB:fold_assumed"]
    assert validate_hand(hand).ok


@pytest.mark.parametrize("raw, token_cards, expected", [
    ("我在 co 有 40bb open 55, btn 3bet 到 6bb 回到我應該怎麼處理", "55", "55"),
    ("我在 CO 有 40bb open，BTN 3bet 到 6bb，CO 整體防守範圍是什麼？", None, None),
    ("我在 CO 有 40bb open，BTN 3bet 到 6bb，CO 整體防守範圍是什麼？", "AA", None),
])
@pytest.mark.integration
def test_pending_co_vs_btn_preserves_missing_hand_even_if_invented(raw, token_cards, expected):
    client = _tokenizer(lexical_hand(
        40, 'CO', token_cards,
        [move('raise', 'HERO', source='open'),
         move('raise', 'BTN', size_bb=6, source='3bet 到 6bb')],
    ))
    assert split_batch(raw) == [raw]
    hand = parse_block(raw, client=client, allow_missing_hand=expected is None)
    assert hand["hero_hand"] == expected
    assert hand["preflop_actions"] == "F-F-F-F-R2-R6-F-F"
    assert hand["_pending_actors"] == ["CO"]
    assert hand["_solver_assumptions"] == [
        "preflop:CO:open_size_assumed_2bb",
        "preflop:SB:fold_assumed", "preflop:BB:fold_assumed"]


def test_english_range_question_without_hand_is_one_spot():
    raw = "CO 40bb open, BTN 3bet to 6bb, what is CO defense range?"
    assert split_batch(raw) == [raw]


def test_natural_language_sentence_with_chinese_punctuation_is_one_hand():
    raw = ("我在 BTN 拿 TT， 有效籌碼 40bb， 面對 CO open， "
           "我加注到 6bb， CO 再加注到 15bb， 我 all in")
    assert split_batch(raw) == [raw]


@pytest.mark.integration
def test_missing_open_size_proxy_is_visible_and_excluded_from_exact_ev():
    raw = "Eff 40bb CO open Hero BTN TT r6 CO r15 Hero all in"
    hand = replay_live_action_tokens(raw, lexical_hand(
        40, 'BTN', 'TT',
        [move('raise', 'CO', source='CO open'), move('raise', 'HERO', size_bb=6),
         move('raise', 'CO', size_bb=15), move('all_in', 'HERO')],
    ))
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


@pytest.mark.integration
def test_live_token_schema_serializes_through_real_openai_client_without_network():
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
    with pytest.raises(ValidationError):
        LiveTokenizedHand.model_validate(payload)
