"""Mapping live and recorded bets to solver actions."""

import pytest

from src.gtow.api import find_closest_action_postflop, find_closest_action_by_pot_fraction
from src.hands.betting import _find_action_by_pot_pct, _find_postflop_allin_action


def _options(*rows):
    return [{"action": {"code": code, "betsize": str(size), "allin": code == "RAI",
                        "betsize_by_pot": str(ratio) if ratio is not None else None}}
            for code, size, ratio in rows]


_CHECK = ("X", 0, None)
_LIVE = _options(_CHECK, ("R1.2", 1.2, .125), ("R3.2", 3.2, .33), ("R4.8", 4.8, .5))


@pytest.mark.parametrize("size,expected", [(26.6, "RAI"), (27.6, "RAI"), (40, "R9.5"), (17.1, "RAI")])
def test_fractional_shove_and_integer_percentage(size, expected):
    """H2760 and H2492: overbets beyond the shorter stack remain shoves."""
    available = _options(_CHECK, ("R2.5", 2.5, .09157509), ("R9.5", 9.5, .34798535),
                         ("RAI", 17.35, .63553114))
    assert find_closest_action_postflop(available, size) == expected


def test_allin_vs_percentage():
    facing_bet = _options(("F", 0, None), ("C", 3, None), ("R6.8", 6.8, .33), ("RAI", 12, .78))
    unopened = _options(_CHECK, ("R6.6", 6.6, .33), ("R10", 10, .5), ("RAI", 40, 2))
    assert find_closest_action_postflop(facing_bet, 11.8) == "RAI"
    assert find_closest_action_postflop(unopened, 33) == "R6.6"


@pytest.mark.parametrize("size", [0, None])
def test_h3870_unsized_allin_never_checks(size):
    assert _find_postflop_allin_action(_options(_CHECK, ("R5", 5, None), ("RAI", 8.35, None)), size) == "RAI"


@pytest.mark.parametrize("bet,expected", [(4.6, "R6"), (1.82, "R3.5"), (10, "R8.5"), (50, "R6")])
def test_h2767_use_real_pot_when_solver_inflates_open(bet, expected):
    # Solver pot 9.8bb, actual pot 9.1bb. Raw distance would pick R3.5 for 4.6bb.
    river = _options(_CHECK, ("R3.5", 3.5, .36), ("R6", 6, .61), ("R8.5", 8.5, .87),
                     ("R14.5", 14.5, 1.48), ("RAI", 34.6, 3.53))
    assert _find_action_by_pot_pct(river, bet, 9.1) == expected


@pytest.mark.parametrize("bet,pot,expected", [(1, 2, "R1"), (1, 3, "R1"), (1.04, 2, "R1"), (1.3, 2, "R2")])
def test_h2797_exact_size_with_missing_ante(bet, pot, expected):
    flop = _options(_CHECK, ("R1", 1, .33333333), ("R2", 2, .66666667),
                    ("R3", 3, 1), ("RAI", 11, 3.66666667))
    assert _find_action_by_pot_pct(flop, bet, pot) == expected


def test_dead_money_changes_the_bucket_for_the_same_bet():
    options = _options(_CHECK, ("R1.4", 1.375, .25), ("R2.75", 2.75, .5),
                       ("R4.1", 4.125, .75), ("RAI", 28, 5.09))
    assert _find_action_by_pot_pct(options, 2.7, 8.0) == "R1.4"
    assert _find_action_by_pot_pct(options, 2.7, 5.5) == "R2.75"


def test_find_closest_action_by_explicit_pot_fraction():
    available = _LIVE + _options(("RAI", 30, 3.1))
    assert find_closest_action_by_pot_fraction(available, .25) == "R3.2"
    assert find_closest_action_by_pot_fraction(available, .50) == "R4.8"


@pytest.mark.integration
@pytest.mark.parametrize("prefix,raw,depth,raises,expected", [
    ("F-F-F-F-F-F", "R2", 40.125, [3.5], "R3.5"),  # H4: Complete is closer, but never a raise.
    ("F-F-F-F-R2.3-R6.9-F-F", "R15", 40.125, [], "R15"),
    ("F-F-F-F-R2-C", "R", 100.125, [10], "R10"),
    ("F-F-F-F-R2-C", "R", 100.125, [10, 12], "R"),
])
def test_only_unambiguous_nonallin_raises_snap(monkeypatch, prefix, raw, depth, raises, expected):
    from src.solver import analyze_hand as ah
    from src.hands import hh_deviation_check as hh

    def next_actions(**kwargs):
        line = kwargs["preflop_actions"]
        if line == prefix:
            call = {"R2": 1, "R15": 6.9, "R": 2}[raw]
            available = _options(("F", 0, None), ("C", call, None), ("RAI", int(depth), None))
            available.extend(_options(*[(f"R{x}", x, None) for x in raises]))
        else:
            code = prefix.split("-")[len(line.split("-")) if line else 0]
            available = _options((code, code[1:], None))
        return {"next_actions": {"available_actions": available}}

    for module in (ah, hh):
        monkeypatch.setattr(module, "get_next_actions", next_actions)
    assert ah._normalize_preflop_actions(f"{prefix}-{raw}", "MTTGeneral", depth) == f"{prefix}-{expected}"
    assert hh._normalize_preflop_action(raw, "MTTGeneral", depth, prefix) == expected


@pytest.mark.parametrize("action,size,pot_fraction,expected", [
    ("AI", 0, None, "RAI"),
    ("R14", 14, None, "R15"),
    ("R", 0, 0.75, "R20"),
])
def test_postflop_raise_uses_increment_after_call(action, size, pot_fraction, expected):
    from src.hands.betting import resolve_postflop_raise

    # At a 15bb pot facing 5bb, raising to 14 adds 9 into 20, closest to half pot.
    options = _options(("C", 5, None), ("R15", 15, .5), ("R20", 20, .75), ("RAI", 40, None))
    assert resolve_postflop_raise(
        options, action, size, pot_fraction, allin=False,
        pot=15, outstanding=5, invested=0,
    ) == expected


@pytest.fixture
def grading_solver(monkeypatch):
    from unittest.mock import Mock
    from src.hands import hh_deviation_check as hdc

    def grade(available, hand):
        solution = Mock(return_value=None)
        next_actions = Mock(return_value={"next_actions": {"available_actions": available}})
        monkeypatch.setattr(hdc, "get_spot_solution", solution)
        monkeypatch.setattr(hdc, "get_next_actions", next_actions)
        monkeypatch.setattr(hdc, "_normalize_preflop_action", lambda code, *args, **kwargs: code)
        return solution, next_actions, hdc.check_hand(hand, emit_ungraded=True)

    return grade


@pytest.mark.integration
def test_explicit_live_fraction_advances_solver_line(grading_solver):
    solution, _, _ = grading_solver(_LIVE, {
        "hero_position": "BB", "hero_hand": "AJo", "effective_bb": 30,
        "preflop_actions": "F-F-F-F-F-R2-F-C",
        "streets": [{"board": "Kc7d2h", "actions": [
            {"position": "BB", "action": "X"},
            {"position": "BTN", "action": "R", "pot_fraction": .25},
            {"position": "BB", "action": "F"},
        ]}],
    })
    assert any(call.kwargs.get("flop_actions") == "X-R3.2" for call in solution.call_args_list)


@pytest.mark.integration
def test_hh_check_hand_advances_sized_allin_as_solver_allin(grading_solver):
    """A parser-preserved ``AI19.5`` is semantic all-in, not a 19.5bb bet."""
    available = _options(("R19.5", 19.5, None), ("RAI", 22.45, None))
    solution, _, _ = grading_solver(available, {
        "hero_position": "CO", "hero_hand": "AsKh", "effective_bb": 28,
        "num_players": 8, "table_size": 8,
        "preflop_actions": "F-F-F-F-R2-F-C-F",
        "streets": [
            {"board": "Ts8s2c", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "CO", "action": "R2", "size": 2},
                {"position": "SB", "action": "R6.5", "size": 6.5},
                {"position": "CO", "action": "C"},
            ]},
            {"card": "3d", "actions": [
                {"position": "SB", "action": "AI19.5", "size": 19.5},
                {"position": "CO", "action": "F"},
            ]},
        ],
    })
    assert any(call.kwargs.get("turn_actions") == "RAI" for call in solution.call_args_list)


@pytest.mark.integration
def test_hh_check_hand_reuses_hero_bet_resolution_when_advancing(grading_solver):
    """One hero bet needs one next-actions lookup, not the same lookup twice."""
    available = _options(("R2", 2, None))
    _, next_actions, _ = grading_solver(available, {
        "hero_position": "BB", "hero_hand": "AJo", "effective_bb": 30,
        "num_players": 8, "table_size": 8,
        "preflop_actions": "F-F-F-F-F-R2-F-C",
        "streets": [{"board": "Kc7d2h", "actions": [
            {"position": "BB", "action": "R2", "size": 2},
            {"position": "BTN", "action": "F"},
        ]}],
    })
    next_actions.assert_called_once()


@pytest.mark.integration
def test_nonallin_turn_bet_never_snaps_to_terminal_allin(grading_solver):
    """45bb squeeze: a 14bb turn bet must not create a fictitious all-in river."""

    hand = {
        "players_at_table": 8, "effective_bb": 45,
        "hero_position": "BB", "hero_hand": "Kh8s",
        "preflop_actions": "F-F-F-F-F-R2-C-R7-F-C",
        "streets": [
            {"board": "5s8c2c", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R8", "size": 8,
                 "pot_fraction": 0.5},
                {"position": "SB", "action": "C"}]},
            {"card": "7s", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "R14", "size": 14,
                 "pot_fraction": 0.42},
                {"position": "SB", "action": "C"}]},
            {"card": "Td", "actions": [
                {"position": "SB", "action": "X"},
                {"position": "BB", "action": "X"}]},
        ],
    }
    available = _options(_CHECK, ("R11.95", 11.95, .25), ("RAI", 27.75, .58))
    _, _, deviations = grading_solver(available, hand)
    river = next(d for d in deviations if d["street"] == "river")
    assert river["solver_params"]["turn_actions"] == "X-R11.95-C"
    turn = next(d for d in deviations if d["street"] == "turn")
    assert turn["normalized_action"] == "R11.95"


def test_street_replay_counts_only_new_chips_and_ignores_duplicate_call_badge():
    from src.solver.street import replay_street

    def next_actions(**params):
        assert params["stacks"] == "25-30"
        return {"next_actions": {"available_actions": _options(("RAI", 8, None))}}

    spots, line, pot, terminal = replay_street(
        [{"position": "BB", "action": "X"}, {"position": "BTN", "action": "AI8"},
         {"position": "BB", "action": "C"}, {"position": "BB", "action": "R8"}],
        street="turn", header="Turn", params={"turn_actions": "", "stacks": "25-30"},
        hero="BB", solver_position="BB", display_position="BB", pot=12, next_actions=next_actions,
    )
    assert (line, pot, terminal) == ("X-RAI-C", 28, True)
    check, call = spots
    assert check["street_actions_before_hero"] == []
    assert call["params"]["turn_actions"] == "X-RAI" and call["facing_allin"]
    assert call["street_actions_before_hero"][-1]["size"] == 8
