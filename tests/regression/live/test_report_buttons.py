import json
from unittest.mock import Mock

from src.live import flow as live_flow
import pytest
from src.live.report import session_page_buttons

from .examples import _mk_result

pytestmark = pytest.mark.telegram


def test_per_hand_buttons():
    result = _mk_result(12)                       # 2 pages
    result["hands"][1]["ok"] = False
    result["hands"][1]["error"] = "validation_failed"
    rows = session_page_buttons(result, session_id=7, page=0)
    flat = [b for row in rows for b in row]
    texts = [b["text"] for b in flat]
    assert any("復盤" in x for x in texts), "復盤 present"
    assert any("加練" in x for x in texts), "加練 present"
    assert any(b.get("callback_data", "").startswith("lvr:7:")
                    for b in flat), "resend callback present"
    assert any(b.get("callback_data", "").startswith("lvpg:7:1")
                    for b in flat), "next-page nav present"
    # failed hand (idx 2) exposes only a resend button, no 復盤/教練/加練
    assert rows[1] == [{"text": "🔁 重傳", "callback_data": "lvr:7:1"}]


def test_icm_hand_buttons_use_two_rows_and_leave_chipev_hand_unchanged():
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


@pytest.mark.parametrize("streets,excluded,expected", [
    (["flop", "turn"], "turn", "flop"),
    (["river", "flop", "turn"], None, "river"),
])
def test_icm_review_links_last_graded_street(streets, excluded, expected):
    build = Mock(side_effect=lambda _, rows: "https://example.com/" + rows[0]["street"])
    decisions = [{"street": street, "excluded": street == excluded}
                 for street in ["preflop", *streets]]
    urls = live_flow.build_icm_review_urls({"tournament_type": "icm"}, decisions, _builder=build)
    assert urls == {
        "preflop": "https://example.com/preflop",
        "postflop": {"street": expected, "url": "https://example.com/" + expected},
    }
    assert [[d["street"] for d in call.args[1]] for call in build.call_args_list] == [
        ["preflop"], [expected],
    ]


def test_reported_h11_icm_postflop_button_opens_last_turn_fold():
    """H11: BB Ts6c, 27bb ICM 50%, flop x/b1.5/c, turn Kc x/b6/f."""
    from src.live.flow import build_icm_review_urls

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
    result = _mk_result(1)
    hand = result['hands'][0]
    hand['hand_row']['parsed_json'] = json.dumps({'tournament_type': 'icm'})
    hand['review_urls'] = {'preflop': 'https://app.gtowizard.com/preflop'}
    rows = session_page_buttons(result, session_id=7, page=0)
    assert [b['text'] for b in rows[0]] == ['翻前 ICM H1']
    assert [b['text'] for b in rows[1]] == ['💬 教練', '➕ 加練', '🔁 重傳']
