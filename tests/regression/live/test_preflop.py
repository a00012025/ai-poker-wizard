import json
from datetime import datetime, timezone
from unittest.mock import Mock
from urllib.parse import parse_qs, urlparse

from src.live import flow as live_flow
import pytest
from src.live.parser import parse_block
from src.live.report import render_session_page
from src.live.shorthand import parse_simple_preflop_block


@pytest.mark.integration
@pytest.mark.parametrize("raw,position,depth,cards,line", [
    ("Co 15.5bb fold a5o", "CO", 15.5, "A5o", "F-F-F-F-F-F-F-F"),
    ("Eff 14bb Hj raise hero co all in 55 hj fold", "CO", 14, "55", "F-F-F-R2-AI14-F-F-F-F"),
    ("Eff 5 bb Lj all in hero bb fold q7o", "BB", 5, "Q7o", "F-F-AI5-F-F-F-F-F"),
    ("Eff 5bb Lj raise 2 hero BB fold q7o", "BB", 5, "Q7o", "F-F-R2-F-F-F-F-F"),
])
def test_stack_unit_and_hole_cards_are_not_actions(raw, position, depth, cards, line):
    from src.hands.validator import validate_hand

    hand = parse_simple_preflop_block(raw)
    assert (hand["hero_position"], hand["effective_bb"], hand["hero_hand"]) == (position, depth, cards)
    assert hand["preflop_actions"] == line
    assert validate_hand(hand).ok


@pytest.mark.integration
def test_live_simple_preflop_fallback_parses_multiaction_allin_row():
    """Regression for failed Hand 5: OpenAI returned only six preflop tokens
    for ``hero HJ open / CO 3bet / hero jam``.  The deterministic fallback
    pads skipped seats and appends hero's continuation all-in."""
    from src.hands.validator import validate_hand

    hand = parse_block("Eff 25bb hero hj raise qq co raise 6bb hero all in", client=Mock())
    assert hand is not None
    assert hand["hero_position"] == "HJ"
    assert hand["hero_hand"] == "QQ"
    assert hand["preflop_actions"] == "F-F-F-R2-R6-F-F-F-AI25"
    assert validate_hand(hand).ok


@pytest.mark.parametrize('actor', ['hero', 'hefo'])
@pytest.mark.integration
def test_reported_h5_review_reaches_final_preflop_jam(actor, monkeypatch):
    """H5: the second UTG+1 decision must be preserved and linked after LJ's 3bet."""
    from src.gtow.solution_url import build_last_hero_hand_url
    from src.hands.validator import validate_hand
    from src.live.flow import build_hand_rows

    raw = f'Eff 50bb hero +1 r2 AKo lj r6 {actor} all in'
    hand = parse_simple_preflop_block(raw)
    assert hand is not None
    assert hand['hero_position'] == 'UTG+1'
    assert hand['hero_hand'] == 'AKo'
    assert hand['preflop_actions'] == 'F-R2-R6-F-F-F-F-F-AI50'
    assert validate_hand(hand).ok

    _row, decisions = build_hand_rows(
        hand, 'live:h5', datetime(2026, 11, 28, tzinfo=timezone.utc), raw,
        {('preflop', 0): {'hero_action': 'R2', 'gto_action': 'R2',
                          'hero_freq': 1, 'gto_freq': 1, 'ev_loss': 0},
         ('preflop', 1): {'hero_action': 'AI50', 'gto_action': 'C',
                          'hero_freq': 0, 'gto_freq': 1}})
    assert [d['decision_idx'] for d in decisions] == [0, 1]
    assert decisions[1]['excluded']
    assert 'no_ev' in decisions[1]['approx_flags']

    def resolver(_hand, _street, index):
        return {'preflop_actions': ('F' if index == 0 else
                                    'F-R2-R6-F-F-F-F-F'),
                'history_spot': 1 if index == 0 else 8,
                'depth': 50.125, 'gametype': 'MTTGeneral'}

    url = build_last_hero_hand_url(hand, decisions, _resolver=resolver)
    assert parse_qs(urlparse(url).query)['preflop_actions'] == ['F-R2-R6-F-F-F-F-F']
    db_decisions = [dict(d) for d in decisions]
    db_decisions[1]['approx_flags'] = json.dumps(db_decisions[1]['approx_flags'])
    assert parse_qs(urlparse(build_last_hero_hand_url(
        hand, db_decisions, _resolver=resolver)).query)['preflop_actions'] == ['F-R2-R6-F-F-F-F-F']
    no_node = [dict(d) for d in decisions]
    no_node[1]['approx_flags'] = ['unsolved:no_solution']
    assert parse_qs(urlparse(build_last_hero_hand_url(
        hand, no_node, _resolver=resolver)).query)['preflop_actions'] == ['F']

    from src.gtow import action_resolver as gtow_action_resolver
    monkeypatch.setattr(gtow_action_resolver, 'resolve_actions_for_deviation', resolver)
    monkeypatch.setattr(live_flow, 'grade_hand_with_escalation', lambda _hand: ({
        ('preflop', 0): {'hero_action': 'R2', 'gto_action': 'R2',
                         'hero_freq': 1, 'gto_freq': 1, 'ev_loss': 0},
        ('preflop', 1): {'hero_action': 'AI50', 'gto_action': 'C',
                         'hero_freq': 0, 'gto_freq': 1},
    }, set(), {}))
    entry = live_flow.process_batch(raw, '2026-11-28', progress=lambda _msg: None)['hands'][0]
    assert [d['idx'] for d in entry['decisions']] == [0, 1]
    assert parse_qs(urlparse(entry['review_url']).query)['preflop_actions'] == ['F-R2-R6-F-F-F-F-F']


@pytest.mark.integration
def test_reported_h5_allin_is_in_mix_without_next_actions(monkeypatch):
    """The reported H5 jam is 85% in GTOW even when next-actions is unavailable."""
    from src.gtow import solution_url as gtow_solution_url
    from src.hands import hh_deviation_check as checker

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
    assert hand['dec_rows'][1]['taken_code'] == 'RAI'
    assert hand['dec_rows'][1]['taken_freq'] == 0.85
    assert hand['dec_rows'][1]['ev_loss_bb'] == 0.0
    assert not hand['dec_rows'][1]['excluded']
    assert hand['decisions'][1]['gto_freq'] == 0.85
    html, _prev, _next = render_session_page(result)
    assert 'Hand 1</b> · UTG+1 AKo · 50bb · 3B Pot · ✅' in html
    assert 'preflop 實際動作：RAISE 2bb → All-in 50bb' in html
    assert '此動作不在這手牌的 solver 策略中' not in html


@pytest.mark.integration
def test_live_simple_preflop_fallback_parses_compact_squeeze_raise():
    """Regression: ``bb r6`` is a compact raise-to-6 token, not an unknown
    action.  Preserve the squeeze and hero's continuation fold so Hand 11
    reaches the real CO-vs-squeeze solver node instead of being labelled SRP.
    """
    from src.hands.validator import validate_hand
    from src.ledger.spot_categorizer import compute_pot_type_from_preflop

    hand = parse_simple_preflop_block(
        "Eff 22bb hero co open 55 btn call bb r6 hero fold")

    assert hand is not None
    assert hand["hero_position"] == "CO"
    assert hand["hero_hand"] == "55"
    assert hand["preflop_actions"] == "F-F-F-F-R2-C-F-R6-F"
    assert compute_pot_type_from_preflop(hand["preflop_actions"], 8) == "squeezed"
    assert validate_hand(hand).ok


def test_validator_accepts_complete_bb_walk():
    """Eight-player action ends after seven folds; BB wins without acting, so
    N-1 folds is complete rather than a dropped-seat PREFLOP_LEN error."""
    from src.hands.validator import validate_hand
    result = validate_hand({
        "players_at_table": 8, "effective_bb": 20,
        "hero_position": "BB", "hero_hand": "9c6s",
        "preflop_actions": "F-F-F-F-F-F-F", "streets": [],
    })
    assert result.ok, repr(result)
    assert not any(i.code == "PREFLOP_LEN" for i in result.hard)


def test_fidelity_ignores_analyzer_placeholder_for_bb_walk():
    """The fidelity comparator must not invent an extra hero decision when
    analyze_hand retains a no-action/no-solution presentation placeholder."""
    from src.solver.fidelity import own_decisions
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
