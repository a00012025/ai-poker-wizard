import copy
from datetime import datetime, timezone

from src.live import flow as live_flow
import pytest
from src.live.parser import parse_block
from src.live.report import render_session_page
from src.live.shorthand import preflop_actions_for_pot_from_raw

from .examples import _LIVE_HAND1, _street


@pytest.mark.integration
def test_live_walk_spots_from_parsed():
    """Text-parsed hands classify onto the SAME leaves as the online walker
    (cross-source aggregation), incl. the fully-limped pot -> 'limp'."""
    from src.ledger.spot_taxonomy import walk_spots_from_parsed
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
    limp = {"players_at_table": 8, "effective_bb": 50, "hero_position": "SB",
            "hero_hand": "76o", "preflop_actions": "F-F-F-F-F-F-C-X",
            "streets": [_street("Qc7d2h", ("SB", "X"), ("BB", "X"))]}
    ls = list(walk_spots_from_parsed(limp))
    assert ls[1]["leaf"] == "flop:limp:SBvBB:OOP:first_to_act"
    assert ls[1]["limp_origin"]


@pytest.mark.integration
def test_live_multiway_limp_pot_is_not_recast_as_srp(monkeypatch):
    """Session 19 Hand 7: LJ limp, BTN call, BB check stays a limp pot."""
    from src.hands import hh_deviation_check

    block = ("Eff 20bb Lj call hero btn call Jd9c bb x\n"
             "7hThJs x b3 call fold\n"
             "2s x b3 call\n"
             "8s x all in fold")
    hand = parse_block(block)
    assert hand["preflop_actions"] == "F-F-C-F-F-C-F-X"

    monkeypatch.setattr(hh_deviation_check, "check_hand", lambda *_a, **_k: [])
    devmap = live_flow.grade_hand(hand)
    assert hand.get("_multiway_unresolved")
    assert not hand.get("_multiway_projection")

    hand_row, decisions = live_flow.build_hand_rows(
        hand, "live:2026-08-30:7828caa1d5",
        datetime(2026, 8, 30, tzinfo=timezone.utc), block, devmap)
    assert hand_row["pot_type"] == "limp"
    postflop = [row for row in decisions if row["street"] != "preflop"]
    assert postflop
    assert all(row["limp_origin"] for row in postflop)
    assert all(row["pot_type"] == "limp" for row in postflop)

    result = {"totals": {"hands": 1, "decisions": len(decisions)}, "queue": [],
              "hands": [{"idx": 7, "ok": True, "hand_row": hand_row,
                         "decisions": [{"street": "flop", "idx": 0,
                                        "ev_loss": None, "severity": "❓",
                                        "discarded": False,
                                        "ungraded_reason": "multiway_unresolved"}]}]}
    html, _prev, _next = render_session_page(result, 0)
    assert "limp" in html
    assert "翻後簡化" not in html


@pytest.mark.integration
def test_live_hand_9_bb_q9o_is_iso_pot():
    """SB completes, BB raises to 4bb, SB calls: Hand 9 is an ISO pot."""
    from src.live.flow import build_hand_rows
    from src.ledger.spot_taxonomy import walk_spots_from_parsed

    raw = "Eff 100bb Sb call hero bb Qh9c r4 sb call\n7d3s4h b5 fold"
    hand = {
        "players_at_table": 8, "effective_bb": 100,
        "hero_position": "BB", "hero_hand": "Qh9c",
        "preflop_actions": "F-F-F-F-F-F-C-R4-C",
        "streets": [_street("7d3s4h", ("SB", "R5"), ("BB", "F"))],
    }
    spots = list(walk_spots_from_parsed(hand))
    flop = next(spot for spot in spots if spot["street"] == "flop")
    assert flop["pot_type"] == "iso"
    assert flop["leaf"] == "flop:iso:BBvSB:IP:vs_bet"
    assert flop["limp_origin"]

    hand_row, decisions = build_hand_rows(
        hand, "live:2026-10-23:0f4cb64d66",
        datetime(2026, 10, 23, tzinfo=timezone.utc), raw, {})
    assert hand_row["pot_type"] == "iso"
    assert next(d for d in decisions if d["street"] == "flop")["pot_type"] == "iso"
    result = {"totals": {"hands": 1, "decisions": len(decisions)},
              "queue": [], "hands": [{"idx": 9, "ok": True,
                                      "hand_row": hand_row, "decisions": []}]}
    html, _prev, _next = render_session_page(result, 0)
    assert "Hand 9</b> · BB Q9o · 100bb · ISO pot" in html


def test_absent_preflop_raiser_is_a_ghost():
    hand = dict(_LIVE_HAND1, hero_position="CO", preflop_actions="F-R2-F-F-R5.5-F-F-C",
                streets=[_street("Jc9d7h", ("BB", "X"), ("CO", "X"))])
    assert live_flow.find_ghost(hand) == "UTG+1"


def test_raw_contributions_include_callers_omitted_from_heads_up_projection():
    raw = "Eff 30bb Lj raise hj call hero bb call 6s5d\n6c4c3 x lj bet 4bb hero raise 9bb lj call"
    assert preflop_actions_for_pot_from_raw(raw, _LIVE_HAND1) == "F-F-R2-C-F-F-F-C"


def test_live_multiway_postflop_projects_to_deterministic_hu_pair():
    """Observed 7/25 session: keep exact multiway preflop grading, but project
    postflop onto the two players who reach the meaningful HU continuation."""
    from src.live.flow import project_multiway_postflop

    cases = [
        (_bb_raise(), "F-R2-F-F-F-F-F-C", ["UTG+1", "BB"]),
        ({
            "players_at_table": 8, "effective_bb": 70,
            "hero_position": "UTG+1", "hero_hand": "Ah9h",
            "preflop_actions": "R2-C-F-F-F-C-F-F",
            "streets": [_street("KdQd3c", ("UTG", "R3"), ("UTG+1", "F"))],
        }, "R2-C-F-F-F-F-F-F", ["UTG", "UTG+1"]),
        ({
            "players_at_table": 8, "effective_bb": 60,
            "hero_position": "UTG", "hero_hand": "Tc9c",
            "preflop_actions": "R2-F-F-F-C-C-F-C",
            "streets": [
                _street("JcJd6h", ("BB", "X"), ("UTG", "X"), ("CO", "X"), ("BTN", "X")),
                _street("7s",
                    ("BB", "X"), ("UTG", "R3"), ("CO", "F"), ("BTN", "F"),
                    ("BB", "C")),
            ],
        }, "R2-F-F-F-F-F-F-C", ["UTG", "BB"]),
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
    """Hand 18: after a three-way flop checks around, SB checks the turn,
    BB bets and hero BTN folds.  The exact node is multiway, but hero's
    decision is attributable to BB's bet and can be honestly recast as
    BB-vs-BTN while preserving the real three-way pot for sizing.
    """
    from src.live.flow import project_multiway_postflop

    hand = {
        "players_at_table": 8,
        "effective_bb": 40,
        "hero_position": "BTN",
        "hero_hand": "Ah2c",
        "preflop_actions": "F-F-F-F-F-R2-C-C",
        "streets": [
            _street("9s6s7h", ("SB", "X"), ("BB", "X"), ("BTN", "X")),
            _street("3h", ("SB", "X"), ("BB", "R4"), ("BTN", "F")),
        ],
    }

    projected, meta, reason = project_multiway_postflop(hand)

    assert projected is not None
    assert reason is None
    assert projected["preflop_actions"] == "F-F-F-F-F-R2-F-C"
    assert projected["preflop_actions_for_pot"] == "F-F-F-F-F-R2-C-C"
    assert meta["positions"] == ["BTN", "BB"]
    assert "多人底池" in meta["note"]
    assert projected["streets"] == [
            _street("9s6s7h", ("BB", "X"), ("BTN", "X")),
            {"card": "3h", "actions": [
                {"position": "BB", "action": "R4", "size": 4,
                 "pot_fraction": 4 / 7},
                {"position": "BTN", "action": "F"},
            ]},
        ]


def _bb_raise():
    return {
        "players_at_table": 8, "effective_bb": 70,
        "hero_position": "BB", "hero_hand": "Kh7h",
        "preflop_actions": "F-R2-F-F-F-F-C-C",
        "streets": [_street("Jh5h7d",
            ("SB", "X"), ("BB", "X"), ("UTG+1", "R1.5"), ("SB", "C"),
            ("BB", "R7"), ("UTG+1", "C"), ("SB", "F"))],
    }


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
    devmap = live_flow.grade_hand(hand)
    assert devmap[("preflop", 0)]["source"] == "exact_multiway"
    assert devmap[("flop", 0)]["source"] == "projected_postflop"
    assert calls[0]["preflop_actions"] == "F-R2-F-F-F-F-C-C"
    assert calls[0]["streets"] == []
    assert calls[1]["preflop_actions"] == "F-R2-F-F-F-F-F-C"
    assert hand["_multiway_projection"]["label"] == "UTG+1 vs BB"
