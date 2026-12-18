import copy
import json

import pytest

from src.hands import hh_deviation_check
from src.ledger.spot_taxonomy import walk_spots_from_parsed
from src.live import flow, grading
from src.live.grading import project_multiway_postflop
from src.live.parser import parse_block
from src.live.report import render_session_page
from src.live.shorthand import preflop_actions_for_pot_from_raw

from .examples import _LIVE_HAND1, _street, ledger_rows, parsed_hand


def test_live_walk_spots_from_parsed():
    """Text-parsed hands classify onto the SAME leaves as the online walker
    (cross-source aggregation), incl. the fully-limped pot -> 'limp'."""
    spots = list(walk_spots_from_parsed(_LIVE_HAND1))
    assert [s["leaf"] for s in spots] == [
        "BB_vsOpen_EP",
        "flop:SRP:BBvEP:OOP:first_to_act",
        "turn:SRP:BBvEP:OOP:[x-x]:first_to_act",
        "river:SRP:BBvEP:OOP:[x-x|b-c]:first_to_act",
        "river:SRP:BBvEP:OOP:[x-x|b-c]:vs_bet",
    ]
    assert spots[2]["hero_action_raw"] == "R3"
    assert spots[2]["hero_size"] == 3
    assert spots[0]["tags"]["depth_band"] == "40plus"
    # SB completes, BB checks -> limp pot leaf (matches GTOW 'limp' pot type)
    limp = parsed_hand(
        50, "SB", "76o", "F-F-F-F-F-F-C-X",
        _street("Qc7d2h", ("SB", "X"), ("BB", "X")),
    )
    ls = list(walk_spots_from_parsed(limp))
    assert ls[1]["leaf"] == "flop:limp:SBvBB:OOP:first_to_act"
    assert ls[1]["limp_origin"]


@pytest.mark.integration
def test_live_multiway_limp_pot_is_not_recast_as_srp(monkeypatch):
    """Session 19 Hand 7: LJ limp, BTN call, BB check stays a limp pot."""
    block = ("Eff 20bb Lj call hero btn call Jd9c bb x\n"
             "7hThJs x b3 call fold\n"
             "2s x b3 call\n"
             "8s x all in fold")
    monkeypatch.setattr(hh_deviation_check, "check_hand", lambda *args, **kwargs: [])
    monkeypatch.setattr("src.gtow.solution_url.build_last_hero_hand_url", lambda *_: None)
    batch = flow.process_batch(block)
    entry, = batch["hands"]
    assert entry["hand_row"]["pot_type"] == "limp"
    assert "multiway_projection" not in entry
    assert json.loads(entry["hand_row"]["parsed_json"])["preflop_actions"] == "F-F-C-F-F-C-F-X"
    postflop = [d for d in entry["dec_rows"] if d["street"] != "preflop"]
    assert postflop and all(d["limp_origin"] and d["pot_type"] == "limp" for d in postflop)
    assert all("multiway_unresolved" in d["approx_flags"] for d in postflop)
    html = render_session_page(batch)[0]
    assert "limp" in html and "翻後簡化" not in html


@pytest.mark.integration
def test_live_hand_9_bb_q9o_is_iso_pot():
    hand = parse_block("Eff 100bb Sb call hero bb Qh9c r4 sb call\n7d3s4h b5 fold")
    row, decisions = ledger_rows(hand)
    flop = next(d for d in decisions if d["street"] == "flop")
    assert row["pot_type"] == flop["pot_type"] == "iso"
    assert flop["spot_leaf"] == "flop:iso:BBvSB:IP:vs_bet" and flop["limp_origin"]
    result = {"totals": {"hands": 1, "decisions": len(decisions)}, "queue": [],
              "hands": [{"idx": 9, "ok": True, "hand_row": row, "decisions": []}]}
    html = render_session_page(result)[0]
    assert "BB Q9o" in html and "ISO pot" in html


def test_absent_preflop_raiser_is_a_ghost():
    hand = dict(_LIVE_HAND1, hero_position="CO", preflop_actions="F-R2-F-F-R5.5-F-F-C",
                streets=[_street("Jc9d7h", ("BB", "X"), ("CO", "X"))])
    assert grading.find_ghost(hand) == "UTG+1"


def test_raw_contributions_include_callers_omitted_from_heads_up_projection():
    raw = "Eff 30bb Lj raise hj call hero bb call 6s5d\n6c4c3 x lj bet 4bb hero raise 9bb lj call"
    assert preflop_actions_for_pot_from_raw(raw, _LIVE_HAND1) == "F-F-R2-C-F-F-F-C"


def test_live_multiway_postflop_projects_to_deterministic_hu_pair():
    """Observed 7/25 session: keep exact multiway preflop grading, but project
    postflop onto the two players who reach the meaningful HU continuation."""
    cases = [
        (_bb_raise(), "F-R2-F-F-F-F-F-C", ["UTG+1", "BB"]),
        (parsed_hand(
            70, "UTG+1", "Ah9h", "R2-C-F-F-F-C-F-F",
            _street("KdQd3c", ("UTG", "R3"), ("UTG+1", "F")),
        ), "R2-C-F-F-F-F-F-F", ["UTG", "UTG+1"]),
        (parsed_hand(
            60, "UTG", "Tc9c", "R2-F-F-F-C-C-F-C",
            _street("JcJd6h", ("BB", "X"), ("UTG", "X"), ("CO", "X"), ("BTN", "X")),
            _street("7s",
                    ("BB", "X"), ("UTG", "R3"), ("CO", "F"), ("BTN", "F"),
                    ("BB", "C")),
        ), "R2-F-F-F-F-F-F-C", ["UTG", "BB"]),
    ]

    for hand, expected_preflop, expected_positions in cases:
        projected, meta, reason = project_multiway_postflop(copy.deepcopy(hand))
        assert projected is not None
        assert reason is None
        assert projected["preflop_actions"] == expected_preflop
        assert meta["positions"] == expected_positions
        assert meta["label"] == " vs ".join(expected_positions)
        actors = {
            action["position"]
            for street in projected["streets"]
            for action in street["actions"]
        }
        assert actors <= set(expected_positions)
        if expected_positions == ["UTG+1", "BB"]:
            bb_raise = projected["streets"][0]["actions"][2]
            assert bb_raise["position"] == "BB"
            assert abs(bb_raise["pot_fraction"] - (5.5 / 11.5)) < 1e-9, (
                "raise-to 7bb is a 5.5bb increment over the 11.5bb call pot"
            )

    # The four-way check-through alone does not identify a heads-up opponent.
    unresolved = cases[-1][0]
    unresolved["streets"].pop()
    projected, meta, reason = project_multiway_postflop(unresolved)
    assert projected is None and meta is None
    assert reason == "multiway_unresolved"


def test_live_multiway_hero_fold_facing_bet_projects_to_aggressor():
    """Hand 18. Only BB bet into BTN, but SB still contributed to the real pot."""
    hand = parsed_hand(
        40, "BTN", "Ah2c", "F-F-F-F-F-R2-C-C",
        _street("9s6s7h", ("SB", "X"), ("BB", "X"), ("BTN", "X")),
        _street("3h", ("SB", "X"), ("BB", "R4"), ("BTN", "F")),
    )

    projected, meta, reason = project_multiway_postflop(hand)

    assert reason is None
    assert projected["preflop_actions"] == "F-F-F-F-F-R2-F-C"
    assert projected["preflop_actions_for_pot"] == "F-F-F-F-F-R2-C-C"
    assert meta["positions"] == ["BTN", "BB"]
    assert "多人底池" in meta["note"]
    flop, turn = projected["streets"]
    assert flop == _street("9s6s7h", ("BB", "X"), ("BTN", "X"))
    expected = _street("3h", ("BB", "R4"), ("BTN", "F"))
    expected["actions"][0]["pot_fraction"] = 4 / 7
    assert turn == expected


def _bb_raise():
    return parsed_hand(
        70, "BB", "Kh7h", "F-R2-F-F-F-F-C-C",
        _street("Jh5h7d",
            ("SB", "X"), ("BB", "X"), ("UTG+1", "R1.5"), ("SB", "C"),
            ("BB", "R7"), ("UTG+1", "C"), ("SB", "F")),
    )


@pytest.mark.integration
def test_live_multiway_grading_keeps_exact_preflop_and_uses_hu_postflop(monkeypatch):
    hand = _bb_raise()
    calls = []

    def fake_check(candidate, emit_ungraded=False):
        calls.append(copy.deepcopy(candidate))
        if not candidate.get("streets"):
            return [{"street": "preflop", "source": "exact_multiway"}]
        return [
            {"street": "preflop", "source": "projected_preflop"},
            {"street": "flop", "source": "projected_postflop"},
        ]

    monkeypatch.setattr("src.hands.hh_deviation_check.check_hand", fake_check)
    devmap = grading.grade_hand(hand)
    assert devmap[("preflop", 0)]["source"] == "exact_multiway"
    assert devmap[("flop", 0)]["source"] == "projected_postflop"
    assert calls[0]["preflop_actions"] == "F-R2-F-F-F-F-C-C"
    assert calls[0]["streets"] == []
    assert calls[1]["preflop_actions"] == "F-R2-F-F-F-F-F-C"
    assert hand["_multiway_projection"]["label"] == "UTG+1 vs BB"


@pytest.mark.integration
def test_live_session_52_bb_fold_after_bet_and_call_is_ungraded(monkeypatch):
    block = "Eff 24bb lj r2 hj call hero bb call Ac8s\n\nAh4s2c x b3 call fold"

    def check_hand(candidate, **kwargs):
        assert not candidate["streets"]
        assert candidate["preflop_actions"] == "F-F-R2-C-F-F-F-C"
        return [dict(street="preflop", hero_action="C", gto_action="C", ev_loss=0)]

    monkeypatch.setattr(hh_deviation_check, "check_hand", check_hand)
    monkeypatch.setattr("src.gtow.solution_url.build_last_hero_hand_url", lambda *_: None)
    batch = flow.process_batch(block)
    entry, = batch["hands"]
    assert entry["ok"], entry["error"]
    parsed = json.loads(entry["hand_row"]["parsed_json"])
    assert parsed["players_at_table"] == 8 and parsed["effective_bb"] == 24
    assert (parsed["hero_position"], parsed["hero_hand"]) == ("BB", "Ac8s")
    assert parsed["preflop_actions"] == "F-F-R2-C-F-F-F-C"
    assert parsed["streets"] == [dict(_street(
        "Ah4s2c", ("BB", "X"), ("LJ", "R3"), ("HJ", "C"), ("BB", "F"),
    ), street="flop")]
    assert "multiway_projection" not in entry
    pre, check, fold = entry["dec_rows"]
    assert pre["ev_loss_bb"] == 0 and not pre["excluded"]
    for row in (check, fold):
        assert row["excluded"] and row["ev_loss_bb"] is None and row["best_code"] is None
    assert batch["totals"]["mistakes"] == 0 and not batch["queue"]
    assert "多人池翻後無法可靠簡化" in render_session_page(batch)[0]


def test_live_fold_facing_bet_and_raise_has_no_single_opponent():
    hand = parsed_hand(
        24, "BB", "Ac8s", "F-F-R2-C-F-F-F-C",
        _street("Ah4s2c", ("BB", "X"), ("LJ", "R3"), ("HJ", "R9"), ("BB", "F")),
    )
    assert project_multiway_postflop(hand) == (None, None, "multiway_unresolved")
