import json
from unittest.mock import Mock

import pytest

from src.live import flow as live_flow
from src.live.flow import build_icm_review_urls
from src.live.report import session_page_buttons

from .examples import _mk_result

pytestmark = pytest.mark.telegram


def test_per_hand_buttons():
    result = _mk_result(12)                       # 2 pages
    result["hands"][1]["ok"] = False
    result["hands"][1]["error"] = "validation_failed"
    rows = session_page_buttons(result, session_id=7, page=0)
    callbacks = {button.get("callback_data") for row in rows for button in row}
    assert {"lvr:7:0", "lvpg:7:1"} <= callbacks
    assert rows[1] == [{"text": "🔁 重傳", "callback_data": "lvr:7:1"}]


@pytest.mark.parametrize("postflop", [False, True])
def test_icm_buttons_keep_chipev_hand_unchanged(postflop):
    result = _mk_result(2)
    icm = result['hands'][0]
    icm['hand_row']['parsed_json'] = json.dumps({'tournament_type': 'icm'})
    icm["review_urls"] = {"preflop": "https://app.gtowizard.com/preflop"}
    expected = [{"text": "翻前 ICM H1", "url": "https://app.gtowizard.com/preflop"}]
    if postflop:
        icm["review_urls"]["postflop"] = {"street": "flop", "url": "https://app.gtowizard.com/flop"}
        expected.append({"text": "翻後 chipEV · Flop H1", "url": "https://app.gtowizard.com/flop"})
    rows = session_page_buttons(result, session_id=7, page=0)
    assert rows[0] == expected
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
    hand = {"tournament_type": "icm"}
    decisions = [
        {"street": street, "decision_idx": idx, "excluded": False}
        for street, count in (("preflop", 1), ("flop", 2), ("turn", 2))
        for idx in range(count)
    ]

    def fake_builder(_hand, selected):
        d = selected[-1]
        return f"https://app.gtowizard.com/solutions?spot={d['street']}{d['decision_idx']}"

    urls = build_icm_review_urls(hand, decisions, _builder=fake_builder)
    assert urls["postflop"]["street"] == "turn"
    result = _mk_result(1)
    result['hands'][0]['idx'] = 11
    result['hands'][0]['hand_row']['parsed_json'] = json.dumps(hand)
    result['hands'][0]['review_urls'] = urls
    rows = session_page_buttons(result, session_id=42, page=0)
    assert rows[0][1] == {
        'text': '翻後 chipEV · Turn H11',
        'url': 'https://app.gtowizard.com/solutions?spot=turn1',
    }
