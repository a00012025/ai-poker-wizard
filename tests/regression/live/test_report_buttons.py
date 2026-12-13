import json

import pytest

from src.live.flow import build_icm_review_urls
from src.live.report import session_page_buttons

from .examples import _mk_result

pytestmark = pytest.mark.telegram


def test_per_hand_buttons():
    result = _mk_result(12)                       # 2 pages
    result["hands"][1]["ok"] = False
    result["hands"][1]["error"] = "validation_failed"
    preflop_only = result["hands"][2]
    preflop_only["hand_row"]["parsed_json"] = {"tournament_type": "icm"}
    preflop_only["review_urls"] = {"preflop": "https://review/preflop"}
    missing = result["hands"][3]
    missing["hand_row"]["parsed_json"] = {"tournament_type": "icm"}
    missing["review_urls"] = {"preflop": None}
    rows = session_page_buttons(result, session_id=7, page=0)
    assert [b.get("url") for b in rows[2]] == ["https://review/preflop"]
    assert rows[4] and all("callback_data" in button for button in rows[4])
    callbacks = {button.get("callback_data") for row in rows for button in row}
    assert {"lvr:7:0", "lvpg:7:1"} <= callbacks
    assert rows[1] == [{"text": "🔁 重傳", "callback_data": "lvr:7:1"}]


@pytest.mark.parametrize("streets,excluded,expected", [
    (["flop", "turn"], "turn", "flop"),
    (["river", "flop", "turn"], None, "river"),
    (["flop"], "flop", None),
])
def test_icm_links_last_graded_street(streets, excluded, expected):
    decisions = [dict(street=street, excluded=street == excluded) for street in ["preflop", *streets]]
    urls = build_icm_review_urls({"tournament_type": "icm"}, decisions,
                                 _builder=lambda _, rows: rows[0]["street"])
    assert urls["preflop"] == "preflop"
    assert urls.get("postflop") == (dict(street=expected, url=expected) if expected else None)


@pytest.mark.integration
def test_h11_icm_links_last_turn_fold_and_keeps_next_hand_chipev():
    hand = {"tournament_type": "icm"}
    decisions = [dict(street=street, decision_idx=i)
                 for street, count in (("preflop", 1), ("flop", 2), ("turn", 2)) for i in range(count)]

    def link(_, selected):
        node = selected[-1]
        return f"https://review/{node['street']}{node['decision_idx']}"

    result = _mk_result(2)
    icm = result["hands"][0]
    icm.update(idx=11, review_urls=build_icm_review_urls(hand, decisions, _builder=link))
    icm["hand_row"]["parsed_json"] = json.dumps(hand)
    links, actions, chip = session_page_buttons(result, session_id=42, page=0)
    assert links == [
        {"text": "翻前 ICM H11", "url": "https://review/preflop0"},
        {"text": "翻後 chipEV · Turn H11", "url": "https://review/turn1"},
    ]
    assert [b["callback_data"] for b in actions] == [f"lvd:{icm['hand_id']}", "lvadd:42:10", "lvr:42:10"]
    assert chip[0]["url"] == result["hands"][1]["review_url"]
    assert [b["text"] for b in chip[1:]] == [b["text"] for b in actions]
