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
    assert rows[1] == [{"text": "🔁 重傳 H2", "callback_data": "lvr:7:1"}]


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


@pytest.mark.integration
@pytest.mark.parametrize("icm", [False, True])
def test_session_47_h17_review_uses_saved_turn_without_enabling_drills(icm):
    from urllib.parse import parse_qs, urlsplit

    hand = dict(hero_hand="Kh8s", hero_position="BB", effective_bb=45,
                preflop_actions="F-F-F-F-F-R2-C-R7-F-C",
                streets=[{"board": "5s8c2c"}, {"card": "7s"}, {"card": "Td"}])
    params = dict(gametype="MTTGeneral", depth=80.125, board="5s8c2c7s",
                  preflop_actions="F-F-F-F-F-R2.3-C-R11.5-F-C",
                  flop_actions="X-R13.15-C", turn_actions="X")
    rows = [
        dict(street="preflop", excluded=True, taken_code="R10.3", ev_loss_bb=0.071,
             approx_flags=["sizing_snap"], solver_params=dict(
                 gametype="MTTGeneral", depth=50.125, preflop_actions="F-F-F-F-F-R2.3-C")),
        dict(street="flop", excluded=True, ev_loss_bb=0, approx_flags=["sizing_snap"]),
        dict(street="turn", excluded=True, ev_loss_bb=1.5206, taken_code="R26.3",
             approx_flags=["depth_escalated:80", "depth_escalation_large_gap", "sizing_snap"],
             solver_params=params),
        dict(street="river", excluded=True, taken_code="X", ev_loss_bb=None,
             approx_flags=["unsolved:offrange"], solver_params=dict(params, river_actions="X")),
    ]
    result = _mk_result(1)
    h = result["hands"][0]
    h.update(idx=17, dec_rows=rows, review_url=None,
             decisions=[dict(street="turn", taken_label="BET 14bb")])
    if icm:
        hand["tournament_type"] = "icm"
        rows[0] = dict(street="preflop", excluded=True, approx_flags=["unsolved:no_solution"])
        h["review_urls"] = {}
    h["hand_row"]["parsed_json"] = json.dumps(hand)
    buttons = [b for row in session_page_buttons(result, 47, 0) for b in row]
    link, = [b for b in buttons if "url" in b]
    assert "H17" in link["text"] and "≈" in link["text"]
    if icm:
        assert "chipEV" in link["text"] and "Turn" in link["text"]
    query = parse_qs(urlsplit(link["url"]).query)
    assert query["depth"] == ["80.125"] and query["board"] == ["8c5s2c7s"]
    assert query["flop_actions"] == ["X-R13.15-C"] and query["turn_actions"] == ["X"]
    assert query["history_spot"] == ["14"] and "river_actions" not in query
    assert not any(b.get("callback_data", "").startswith("lvadd:") for b in buttons)
    assert all(d["excluded"] for d in rows)


def test_icm_unavailable_labels_actual_chip_tree_and_keeps_separate_postflop():
    result = _mk_result(1)
    h = result["hands"][0]
    h["hand_row"]["parsed_json"] = {"tournament_type": "icm"}
    h["review_urls"] = {"preflop": "https://review/?gametype=MTTGeneral",
                        "postflop": {"street": "turn", "url": "https://review/turn"}}
    links, _ = session_page_buttons(result, 47, 0)
    assert [b["text"] for b in links] == ["翻前 chipEV H1", "翻後 chipEV · Turn H1"]


def test_missing_link_preserves_hand_number_and_explains_failure():
    result = _mk_result(1)
    result["hands"][0].update(review_url=None, dec_rows=[])
    row, = session_page_buttons(result, 47, 0)
    assert row[0] == {"text": "❓ H1 無解", "callback_data": "lvwhy:47:0"}


@pytest.mark.integration
def test_fresh_icm_keeps_native_root_and_excluded_chip_turn_separate():
    from urllib.parse import parse_qs, urlsplit

    hand = dict(hero_hand="Kh8s", tournament_type="icm",
                streets=[{"board": "5s8c2c"}, {"card": "7s"}])
    root = dict(gametype="MTTGeneral_ICM5m1000PTFT", depth=40.125,
                stacks="40.125-10.125-25.125-30.125-20.125", preflop_actions="")
    turn = dict(gametype="MTTGeneral", depth=80.125,
                preflop_actions="F-F-F-R2-F-F-F-C", flop_actions="X-X", turn_actions="X")
    urls = build_icm_review_urls(hand, [
        dict(street="preflop", solver_params=root),
        dict(street="turn", excluded=True, approx_flags=["depth_escalation_large_gap"],
             ev_loss_bb=1.52, solver_params=turn),
    ])
    pre = parse_qs(urlsplit(urls["preflop"]).query)
    post = parse_qs(urlsplit(urls["postflop"]["url"]).query)
    assert pre["stacks"] == [root["stacks"]] and pre["history_spot"] == ["0"]
    assert post["gametype"] == ["MTTGeneral"] and "stacks" not in post
    assert urls["postflop"]["street"] == "turn" and post["board"] == ["8c5s2c7s"]


@pytest.mark.integration
def test_session_50_h10_assumed_open_reviews_saved_river_without_scoring():
    from src.live.report import render_session_page

    result = _mk_result(1)
    h = result["hands"][0]
    hand = dict(hero_hand="AdJc", hero_position="CO", effective_bb=35,
                preflop_actions="F-R2-F-F-C-F-F-F",
                streets=[{"board": "Kd3h9s"}, {"card": "5s"}, {"card": "5d"}])
    params = dict(gametype="MTTGeneral", depth=35.125, board="Kd3h9s5s5d",
                  preflop_actions="F-R2.2-F-F-C-F-F-F",
                  flop_actions="X-X", turn_actions="X-X", river_actions="X")
    h["hand_row"].update(parsed_json=hand, hero_hand="AdJc", preflop_depth_bb=35)
    row = dict(street="river", decision_idx=0, excluded=True, ev_loss_bb=0,
               approx_flags=["preflop:UTG+1:open_size_assumed_2bb"], solver_params=params)
    h.update(idx=10, review_url=None, dec_rows=[row], decisions=[
        dict(street="river", idx=0, ev_loss=0, severity="❓", discarded=False,
             taken="X", best="X", best_label="Check")])
    buttons, = session_page_buttons(result, 50, 0)
    assert "≈" in buttons[0]["text"] and "river_actions=X" in buttons[0]["url"]
    assert not any(b.get("callback_data", "").startswith("lvadd:") for b in buttons)
    assert "2bb" in render_session_page(result)[0]
    # A costly deviation must still be visible, without entering the totals.
    row["ev_loss_bb"] = 0.45
    h["decisions"][0].update(ev_loss=0.45, taken="R3")
    report = render_session_page(result)[0]
    assert "❌ river" in report and "0.45bb" in report and "❌ 錯誤 1" not in report
    assert row["excluded"]
