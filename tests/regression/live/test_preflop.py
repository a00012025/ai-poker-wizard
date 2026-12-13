import json
from unittest.mock import Mock
from urllib.parse import parse_qs, urlparse

import pytest

from src.gtow import action_resolver as gtow_action_resolver
from src.gtow.solution_url import build_last_hero_hand_url
from src.hands import hh_deviation_check as checker
from src.hands.validator import validate_hand
from src.ledger.spot_categorizer import compute_pot_type_from_preflop
from src.live import flow as live_flow
from src.live.report import render_session_page
from src.live.shorthand import parse_simple_preflop_block
from src.solver.fidelity import own_decisions

from .examples import parsed_hand


@pytest.mark.parametrize("raw,position,depth,cards,line", [
    ("Eff 25bb hero hj raise qq co raise 6bb hero all in", "HJ", 25, "QQ", "F-F-F-R2-R6-F-F-F-AI25"),
    ("Eff 22bb hero co open 55 btn call bb r6 hero fold", "CO", 22, "55", "F-F-F-F-R2-C-F-R6-F"),
    ("Co 15.5bb fold a5o", "CO", 15.5, "A5o", "F-F-F-F-F-F-F-F"),
    ("Eff 14bb Hj raise hero co all in 55 hj fold", "CO", 14, "55", "F-F-F-R2-AI14-F-F-F-F"),
    ("Eff 5 bb Lj all in hero bb fold q7o", "BB", 5, "Q7o", "F-F-AI5-F-F-F-F-F"),
    ("Eff 5bb Lj raise 2 hero BB fold q7o", "BB", 5, "Q7o", "F-F-R2-F-F-F-F-F"),
])
def test_stack_unit_and_hole_cards_are_not_actions(raw, position, depth, cards, line):
    hand = parse_simple_preflop_block(raw)
    assert (hand["hero_position"], hand["effective_bb"], hand["hero_hand"]) == (position, depth, cards)
    assert hand["preflop_actions"] == line
    if depth == 22:  # Hand 11
        assert compute_pot_type_from_preflop(line, 8) == "squeezed"
    assert validate_hand(hand).ok


def test_h5_review_can_open_ungraded_jam_only_if_the_node_exists():
    hand = parsed_hand(50, "UTG+1", "AKo", "F-R2-R6-F-F-F-F-F-AI50")
    first = dict(street="preflop", decision_idx=0)
    for flags, expected in [(json.dumps(["no_ev"]), "F-R2-R6-F-F-F-F-F"), (["unsolved:no_solution"], "F")]:
        jam = dict(first, decision_idx=1, excluded=True, approx_flags=flags)
        url = build_last_hero_hand_url(hand, [first, jam], _resolver=_resolve_h5)
        assert parse_qs(urlparse(url).query)["preflop_actions"] == [expected]


def _resolve_h5(_hand, _street, index):
    return {"preflop_actions": ("F", "F-R2-R6-F-F-F-F-F")[index], "depth": 50.125}


@pytest.mark.integration
def test_reported_h5_allin_is_in_mix_without_next_actions(monkeypatch):
    """The reported H5 jam is 85% in GTOW even when next-actions is unavailable."""
    def get_solution(**kwargs):
        prefix = kwargs["preflop_actions"]
        if prefix not in ("F", "F-R2-R6-F-F-F-F-F"):
            return None
        jam = prefix != "F"
        freq = 0.85 if jam else 1
        action = {"code": "RAI" if jam else "R2", "betsize": "50" if jam else "2",
                  "allin": jam, "display_name": "RAISE"}
        return {
            "players_info": [{"player": {"position": "UTG+1"}, "range": [1.0] * 169}],
            "action_solutions": [
                {"action": {"code": "F"}, "strategy": [1-freq] * 169, "evs": [0.0] * 169},
                {"action": action, "strategy": [freq] * 169, "evs": [2.0] * 169},
            ],
        }

    monkeypatch.setattr(checker, "get_next_actions", Mock(side_effect=RuntimeError("unavailable")))
    monkeypatch.setattr(checker, 'get_spot_solution', get_solution)
    monkeypatch.setattr(gtow_action_resolver, "resolve_actions_for_deviation", _resolve_h5)
    result = live_flow.process_batch(
        'Eff 50bb hero +1 r2 AKo lj r6 hefo all in', '2026-11-28',
        progress=lambda _message: None)
    hand = result['hands'][0]
    assert [d["idx"] for d in hand["decisions"]] == [0, 1]
    assert [row["decision_idx"] for row in hand["dec_rows"]] == [0, 1]
    assert parse_qs(urlparse(hand["review_url"]).query)["preflop_actions"] == ["F-R2-R6-F-F-F-F-F"]
    parsed = json.loads(hand["hand_row"]["parsed_json"])
    assert parsed["preflop_actions"] == "F-R2-R6-F-F-F-F-F-AI50"
    assert validate_hand(parsed).ok
    assert hand['dec_rows'][1]['taken_code'] == 'RAI'
    assert hand['dec_rows'][1]['taken_freq'] == 0.85
    assert hand['dec_rows'][1]['ev_loss_bb'] == 0.0
    assert not hand['dec_rows'][1]['excluded']
    assert hand['decisions'][1]['gto_freq'] == 0.85
    html, _prev, _next = render_session_page(result)
    assert "UTG+1 AKo" in html and "3B Pot" in html and "✅" in html
    assert "RAISE 2bb → All-in 50bb" in html
    assert '此動作不在這手牌的 solver 策略中' not in html


def test_validator_accepts_complete_bb_walk():
    result = validate_hand(parsed_hand(20, "BB", "9c6s", "F-F-F-F-F-F-F"))
    assert result.ok, repr(result)


def test_fidelity_ignores_analyzer_placeholder_for_bb_walk():
    """The fidelity comparator must not invent an extra hero decision when
    analyze_hand retains a no-action/no-solution presentation placeholder."""
    own = own_decisions({
        "hero_position": "BB",
        "preflop_actions": "F-F-F-F-F-F-F",
        "hero_spots": [{
            "street": "preflop", "solver_hero_pos": "BB",
            "params": {"depth": 20.125, "preflop_actions": "F-F-F-F-F-F-F"},
        }],
        "solutions": [None],
    }, "9c6s")
    assert own == []
