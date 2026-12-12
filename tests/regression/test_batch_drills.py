"""RFI batches cover every grouped position × depth and retry safely."""
import logging
import pytest
from unittest.mock import Mock
from src.training.batch_drills import build_specs, provision_drills
from types import SimpleNamespace
from urllib.parse import parse_qs, urlsplit

from tests.regression.test_drill_hand_selector import _solution

SEATS = ('UTG','UTG+1','LJ','HJ','CO','BTN','SB','BB')


def _node(params, continues=None):
    seat = SEATS[len(params['preflop_actions'].split('-')) if params['preflop_actions'] else 0]
    solution = _solution(continues or {'AA': 1})
    solution['players_info'][0]['player']['position'] = seat
    return solution


@pytest.mark.parametrize("batch,prefix", [("RFI", "RFI｜"), ("BB Defend", "BB Defend｜vs ")])
def test_matrix_groups_positions_with_exact_depth_bands(batch, prefix):
    specs = build_specs(batch)
    assert len(specs) == 12
    positions = {'EP': ('UTG','UTG+1'), 'MP': ('LJ','HJ'), 'LP': ('CO','BTN'), 'SB': ('SB',)}
    for category, seats in positions.items():
        rows = [s for s in specs if s.category == category]
        assert all(s.positions == seats for s in rows)
        assert {s.band: s.depths for s in rows} == {
            'short': (8,9,10,12,14,17,20,25), 'medium': (30,35,40,50), 'large': (60,80,100)}
        assert {s.band: s.name for s in rows} == {
            'short': f'{prefix}{category}｜≤25bb',
            'medium': f'{prefix}{category}｜30~50bb',
            'large': f'{prefix}{category}｜≥60bb',
        }


@pytest.mark.parametrize("batch", ["RFI", "BB Defend"])
def test_batch_preserves_partial_success_on_retry(batch):
    specs = [s for s in build_specs(batch) if s.category in ('EP','LP') and s.band == 'large']
    saved = set()
    unavailable = True

    def loader(**params):
        if unavailable and not params["preflop_actions"].startswith("F"):
            return None
        return _node(params)

    def ensure(url, name):
        created = url not in saved
        saved.add(url)
        return SimpleNamespace(created=created)

    actions = Mock(return_value={"next_actions": {"available_actions": [{"action": {"code": "R2"}}]}})
    solve = Mock(side_effect=loader)
    for unavailable, expected in [(True, (1, 0, 1)), (False, (1, 1, 0))]:
        result = provision_drills(batch, solution_loader=solve, next_actions_loader=actions,
                                  ensure_drill=ensure, specs=specs)
        assert (result.created, result.reused, result.failed) == expected
        assert solve.call_count == (7 if unavailable else 12)
        solve.reset_mock()
    query = parse_qs(urlsplit(result.items[0].url).query)
    groups = set(query["fh_groups"][0].split(","))
    assert "AA" in groups and not {"Q7o", "Q6o", "72o"} & groups
    if batch == "BB Defend":
        assert query["fh_hero"] == ["BB"]
        assert query["fh_opponent"] == ["UTG,UTG+1"]
        assert query["fh_actions"] == ["vsSRP"]


def test_all_position_depth_nodes_contribute_continues_and_boundary_folds():
    from src.hands.hh_deviation_check import HANDS_169
    specs = [s for s in build_specs("RFI") if s.category == 'LP' and s.band == 'large']
    contributions = {('F-F-F-F',60.125): ('62o','73o'),
                     ('F-F-F-F',80.125): ('72o','82o'),
                     ('F-F-F-F',100.125): ('92o','T2o'),
                     ('F-F-F-F-F',60.125): ('J3o','Q3o'),
                     ('F-F-F-F-F',80.125): ('J2o','Q2o'),
                     ('F-F-F-F-F',100.125): ('Q7o','Q6o')}
    seen = []
    def loader(**params):
        key = (params['preflop_actions'],params['depth'])
        seen.append(key)
        continuing, boundary = contributions[key]
        solution = _node(params, {'AA':1,continuing:.15})
        solution['action_solutions'][1]['action']['code'] = 'R2'
        solution['action_solutions'][1]['evs'][HANDS_169.index(boundary)] = -.001
        return solution
    result = provision_drills("RFI", solution_loader=loader,
                                 ensure_drill=lambda *a: SimpleNamespace(created=True), specs=specs)
    assert result.created == 1
    assert set(seen) == set(contributions)
    query = parse_qs(urlsplit(result.items[0].url).query)
    assert query['fh_hero'] == ['CO,BTN']
    selected = set(query['fh_groups'][0].split(','))
    assert {h for pair in contributions.values() for h in pair} <= selected


@pytest.mark.parametrize("batch", ["RFI", "BB Defend"])
def test_missing_last_node_never_saves_partial_drill(batch):
    spec = next(s for s in build_specs(batch) if s.category == 'LP' and s.band == 'large')
    save = Mock()
    actions = Mock(return_value={"next_actions": {"available_actions": [{"action": {"code": "R2"}}]}})

    def loader(**params):
        if params["depth"] == 100.125 and params["preflop_actions"].startswith("F-F-F-F-F"):
            return None
        return _node(params)

    result = provision_drills(batch, solution_loader=loader, next_actions_loader=actions,
                              ensure_drill=save, specs=[spec])
    assert result.failed == 1 and result.items[0].name == spec.name
    save.assert_not_called()


def test_shallow_solution_family_and_sb_exception():
    specs = [s for s in build_specs("RFI") if s.band == 'short']
    calls = []
    def loader(**params):
        calls.append(params)
        return _node(params)
    result = provision_drills("RFI", solution_loader=loader,
                                 ensure_drill=lambda *a: SimpleNamespace(created=True), specs=specs)
    assert result.created == 4
    for item in result.items:
        query = parse_qs(urlsplit(item.url).query)
        sb = query['fh_hero'] == ['SB']
        assert query['gametype'] == ['MTTGeneral' if sb else 'MTTMRonlyGeneral']
        assert query['gmff_variant'] == ['with_limps' if sb else 'no_limps']
    assert all(c['gametype'] == ('MTTGeneral' if c['preflop_actions'] == 'F-F-F-F-F-F' else 'MTTMRonlyGeneral') for c in calls)


def test_failure_logs_stage_and_type_without_credentials(caplog):
    def loader(**params):
        raise RuntimeError('secret-token https://provider/?token=private')
    with caplog.at_level(logging.WARNING, logger='src.training.batch_drills'):
        result = provision_drills("RFI", solution_loader=loader, ensure_drill=lambda *a: None, specs=build_specs("RFI")[:1])
    assert result.failed == 1
    assert 'load_solver' in caplog.text and 'RuntimeError' in caplog.text
    assert 'secret-token' not in caplog.text and 'private' not in caplog.text
