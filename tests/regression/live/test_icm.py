from src.live import flow as live_flow
import pytest
from src.live.parser import LiveTokenizedHand, parse_block
from src.live.shorthand import (
    _extract_live_icm_metadata,
    parse_simple_preflop_block,
    split_batch,
)

from .examples import _tokenizer


@pytest.mark.parametrize('raw,position,hero_stack,seat_stacks', [
    ('Icm 9% avg 29bb hero has 37bb, sb has 60bb, +1 has 20bb, +1 r2 hero lj r5 AQo sb r11 +1 fold hero fold', 'LJ', 37, {'LJ': 37, 'SB': 60, 'UTG+1': 20}),
    ('Icm 8% avg 30bb hero has 30bb, lj has 50bb, utg has 28bb, Utg r2 lj call hero sb call 66', 'SB', 30, {'SB': 30, 'LJ': 50, 'UTG': 28}),
    ('Icm 7% avg 32bb hero has 26bb hj has 37bb, hj r2 hero bb call Q6o', 'BB', 26, {'BB': 26, 'HJ': 37}),
    ('Icm 6% avg 27bb hj has 20bb hero has 21bb, hj r2 hero btn call AdTh', 'BTN', 21, {'BTN': 21, 'HJ': 20}),
    ('Icm 5% avg 27bb hero has 19bb sb has 40bb, hero hj r2 Ad6d sb call', 'HJ', 19, {'HJ': 19, 'SB': 40}),
    ('Icm 5% avg 27bb, Hero has 16bb, lj has 30bb, hero utg r2 99 lj r6 hero fold', 'UTG', 16, {'UTG': 16, 'LJ': 30}),
])
def test_reported_icm_seat_stacks(raw, position, hero_stack, seat_stacks):
    from src.hands.hh_parser import POSITION_ORDERS
    hand = parse_simple_preflop_block(raw)
    assert hand is not None
    assert hand['hero_position'] == position
    assert hand['effective_bb'] == hero_stack
    expected = [None] * 8
    for seat, stack in seat_stacks.items():
        expected[POSITION_ORDERS[8].index(seat)] = stack
    assert hand['player_stacks'] == expected


@pytest.mark.parametrize('raw,position,hero_stack,opponent,opponent_stack', [
    ('Icm 6% avg 27bb hj has 20bb hero has 21bb, hj r2 hero btn call AdTh\nQd7h4s b2 fold', 'BTN', 21, 'HJ', 20),
    ('Icm 5% avg 27bb hero has 19bb sb has 40bb, hero hj r2 Ad6d sb call\n9h7h4s x x\n7d x x\nJd x x', 'HJ', 19, 'SB', 40),
])
@pytest.mark.integration
def test_reported_icm_multistreet_stacks(raw, position, hero_stack,
                                         opponent, opponent_stack, monkeypatch):
    from src.hands.hh_parser import POSITION_ORDERS
    monkeypatch.setattr("src.live.parser.OpenAI", lambda **_: pytest.fail("unexpected API call"))
    hand = parse_block(raw)
    assert hand['hero_position'] == position
    assert hand['effective_bb'] == hero_stack
    order = POSITION_ORDERS[8]
    assert hand['player_stacks'][order.index(position)] == hero_stack
    assert hand['player_stacks'][order.index(opponent)] == opponent_stack


def test_icm_raw_seat_stacks_override_llm_seat_guess():
    from src.hands.hh_parser import POSITION_ORDERS
    order = POSITION_ORDERS[8]
    guessed = [None] * 8
    guessed[order.index('SB')] = 37
    guessed[order.index('HJ')] = 60
    result = _extract_live_icm_metadata(
        'Icm 9% avg 29bb hero has 37bb, sb has 60bb, +1 has 20bb, +1 r2 hero lj r5 AQo',
        {'hero_position': 'LJ', 'effective_bb': 37, 'player_stacks': guessed})
    expected = [None] * 8
    for seat, stack in {'LJ': 37, 'SB': 60, 'UTG+1': 20}.items():
        expected[order.index(seat)] = stack
    assert result['player_stacks'] == expected


@pytest.mark.parametrize("depth, expected", [(15, 17), (100, None)])
def test_next_depth_up(depth, expected):
    assert live_flow._next_depth_up(depth) == expected


@pytest.mark.parametrize(('block', 'hero', 'cards', 'average', 'stack', 'line'), [
    ('Icm near bubble avg 35bb hero hj has 14bb all in AQs',
     'HJ', 'AQs', 35, 14, 'F-F-F-AI14-F-F-F-F'),
    ('Icm near bubble avg 30bb bb has 80bb, hero lj has 16bb fold 88',
     'LJ', '88', 30, 16, 'F-F-F-F-F-F-F-F'),
    ('Icm near bubble avg 30bb, bb has 80bb, hero hj has 14bb r2 KcQs bb call\n'
     'Ts8c3d x x\nJc x x\n6c b2 fold',
     'HJ', 'KcQs', 30, 14, 'F-F-F-R2-F-F-F-C'),
])
@pytest.mark.integration
def test_live_reported_near_bubble_hands(block, hero, cards, average, stack, line, monkeypatch):
    # Exercise parse_block's deterministic paths without credentials or OpenAI.
    hand = parse_block(block)
    assert hand['tournament_type'] == 'icm'
    assert hand['phase'] == '15.2%'
    assert hand['players_remaining_percent'] == 15.2
    assert hand['hero_position'] == hero
    assert hand['hero_hand'] == cards
    assert hand['effective_bb'] == stack
    assert hand['average_stack_bb'] == average
    assert hand['preflop_actions'] == line
    from src.hands.hh_parser import POSITION_ORDERS
    order = POSITION_ORDERS[8]
    expected = [None] * 8
    expected[order.index(hero)] = stack
    if '80bb' in block:
        expected[-1] = 80
    assert hand['player_stacks'] == expected
    if '\n' in block:
        assert hand['streets'] == [
            {'street': 'flop', 'board': 'Ts8c3d', 'actions': [
                {'position': 'BB', 'action': 'X'}, {'position': 'HJ', 'action': 'X'}]},
            {'street': 'turn', 'card': 'Jc', 'actions': [
                {'position': 'BB', 'action': 'X'}, {'position': 'HJ', 'action': 'X'}]},
            {'street': 'river', 'card': '6c', 'actions': [
                {'position': 'BB', 'action': 'R2', 'size': 2.0},
                {'position': 'HJ', 'action': 'F'}]},
        ]


@pytest.mark.integration
def test_live_icm_fold_matches_stacks_before_hero_decision(monkeypatch):
    from src.solver import icm_modes
    monkeypatch.setattr(icm_modes, '_load_game_modes', lambda: [{
        'name': 'MTTGeneral_ICM8m1000PTBUBBLE152PT', 'players': 8,
        'info': {'tournament_phase': 'BUBBLELATE', 'tournament_players': 1000, 'players_remaining': 152},
        'game_modes': [
            {'depth': '23.125', 'stacks': [f'{s + .125}' for s in [23, 29, 75, 35, 16, 20, 26, 17]],
             'info': {'avg_stack': 30}},
            {'depth': '30.125', 'stacks': [f'{s + .125}' for s in [30, 30, 16, 30, 30, 30, 30, 80]],
             'info': {'avg_stack': 30}},
        ],
    }])
    hand = parse_simple_preflop_block(
        'Icm near bubble avg 30bb bb has 80bb, hero lj has 16bb fold 88')
    hand['phase'] = '15.2%'
    result = live_flow._resolve_live_icm_params(hand)
    assert result['solver_stacks'][2] == 16
    assert result['solver_stacks'][7] == 80
    assert result['solver_average_bb'] == 30


@pytest.mark.integration
def test_live_llm_icm_metadata_survives_replay(monkeypatch):
    payload = {
        'effective_bb': 14, 'hero_position': 'HJ', 'hero_hand': 'KcQs',
        'tournament_type': 'icm', 'players_remaining_percent': 15.2, 'average_stack_bb': 30,
        'player_stacks': [ {'position': 'HJ', 'stack_bb': 14},
                           {'position': 'BB', 'stack_bb': 80}],
        'preflop_actions': [{'actor': 'HJ', 'action': 'raise', 'size_bb': 2},
                            {'actor': 'BB', 'action': 'call'}],
        'streets': [{'board_text': 'Ts8c3d', 'actions': [
            {'action': 'check'}, {'action': 'check'}]}],
    }
    client = _tokenizer(payload)
    # Natural language not supported by the literal metadata regex.
    hand = parse_block(
        'ICM approaching the money, average thirty blinds, hero hj fourteen blinds '
        'r2 KcQs, big blind eighty blinds call\nTs8c3d x x', client=client)
    assert hand['phase'] == '15.2%'
    assert hand['players_remaining_percent'] == 15.2
    assert hand['average_stack_bb'] == 30
    assert hand['player_stacks'] == [None, None, None, 14, None, None, None, 80]


@pytest.mark.parametrize('field,value', [('average_stack_bb', -30), ('average_stack_bb', float('inf')),
                                        ('phase', 'not-a-phase'), ('players_remaining_percent', 0),
                                        ('players_remaining_percent', 101), ('players_remaining_percent', float('nan'))])
def test_live_llm_icm_metadata_rejects_invalid_values(field, value):
    from pydantic import ValidationError
    with pytest.raises(ValidationError):
        LiveTokenizedHand.model_validate({field: value})


@pytest.mark.parametrize('percent', [15, 15.2, 16.4, 18, 30, 100])
def test_live_icm_retains_exact_remaining_percent(percent):
    hand = parse_simple_preflop_block(
        f'ICM {percent}% avg 30bb hero hj has 14bb all in AQs')
    assert hand['players_remaining_percent'] == percent
    assert hand['phase'] == f'{percent:g}%'


@pytest.mark.parametrize('stage', ['near bubble', 'stone bubble', 'soft bubble'])
def test_live_bubble_aliases_share_one_percent(stage):
    hand = parse_simple_preflop_block(
        f'ICM {stage} avg 30bb hero hj has 14bb all in AQs')
    assert hand['players_remaining_percent'] == 15.2
    assert hand['phase'] == '15.2%'


@pytest.mark.parametrize('stage', ['FT', 'FT2', 'FT3'])
def test_live_final_tables_are_not_percent_matched(stage):
    raw = f'{stage} 15% avg 30bb hero hj has 14bb all in AQs'
    assert len(split_batch(raw + '\n' + raw)) == 2
    hand = parse_simple_preflop_block(raw)
    assert hand['phase'] == stage
    assert 'players_remaining_percent' not in hand


@pytest.mark.integration
def test_live_icm_percent_reaches_grading_resolver(monkeypatch):
    from src.solver import icm_modes
    from src.live.flow import _resolve_live_icm_params
    seen = {}
    monkeypatch.setattr(icm_modes, 'find_icm_params', lambda **kwargs: seen.update(kwargs) or {})
    _resolve_live_icm_params({
        'tournament_type': 'icm', 'players_remaining_percent': 16.4,
        'players_at_table': 8, 'hero_position': 'HJ', 'effective_bb': 14,
        'player_stacks': [None, None, None, 14, None, None, None, 80],
        'preflop_actions': 'F-F-F-F-F-F-F-F',
    })
    assert seen['players_remaining_percent'] == 16.4


@pytest.mark.integration
def test_live_llm_percent_takes_precedence_over_generic_bubble_alias():
    payload = {
        'effective_bb': 14, 'hero_position': 'HJ', 'hero_hand': 'KcQs',
        'tournament_type': 'icm', 'players_remaining_percent': 16.4,
        'average_stack_bb': 30,
        'preflop_actions': [{'actor': 'HJ', 'action': 'raise', 'size_bb': 2},
                            {'actor': 'BB', 'action': 'call'}],
        'streets': [{'board_text': 'Ts8c3d', 'actions': [
            {'action': 'check'}, {'action': 'check'}]}],
    }
    client = _tokenizer(payload)
    hand = parse_block(
        'ICM near bubble remaining sixteen point four percent, avg 30bb '
        'hero hj has 14bb r2 KcQs bb call\nTs8c3d x x', client=client)
    assert hand['players_remaining_percent'] == 16.4
    assert hand['phase'] == '16.4%'
