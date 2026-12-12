import copy
from datetime import datetime, timezone

from src.live import flow as live_flow
import pytest
from src.live.parser import parse_block
from src.live.report import render_session_page

from .examples import _street, _tokenizer


@pytest.mark.integration
def test_live_hu_grading_uses_real_pot_fraction_like_review_link(monkeypatch):
    """Session 19 Hand 9: grader and GTOW review URL must snap the river bet
    from the same 2/7-pot signal instead of absolute bb on different trees."""
    from src.hands import hh_deviation_check
    from src.live.flow import grade_hand

    hand = {
        "players_at_table": 8, "effective_bb": 25,
        "hero_position": "BB", "hero_hand": "Ts9h",
        "preflop_actions": "F-F-F-F-F-F-R2-C",
        "streets": [
            _street("Qc9cJs", ("SB", "R1"), ("BB", "C")),
            _street("6d", ("SB", "X"), ("BB", "X")),
            _street("9s", ("SB", "R2"), ("BB", "R5"), ("SB", "F")),
        ],
    }
    from unittest.mock import Mock
    check = Mock(return_value=[])
    monkeypatch.setattr(hh_deviation_check, "check_hand", check)
    grade_hand(hand)
    river = check.call_args.args[0]["streets"][2]["actions"]
    assert abs(river[0]["pot_fraction"] - 2 / 7) < 1e-9
    assert abs(river[1]["pot_fraction"] - 3 / 11) < 1e-9


@pytest.mark.integration
def test_live_icm_grade_passes_partial_stacks_and_average_to_solver(monkeypatch):
    """Explicit live ICM metadata reaches check_hand instead of Chip EV."""
    from src.hands import hh_deviation_check
    from src.solver import icm_modes
    from src.live.flow import grade_hand

    hand = {
        "gametype": "MTTGeneral", "tournament_type": "icm",
        "phase": "PCT25", "average_stack_bb": 25,
        "players_at_table": 8,
        "player_stacks": [None, None, None, 28, None, 14, None, None],
        "effective_bb": 14, "hero_position": "HJ", "hero_hand": "ATo",
        "preflop_actions": "F-F-F-R2-F-AI14-F-F-C", "streets": [],
    }
    captured = {}
    def fake_find(**kwargs):
        captured["find"] = kwargs
        return {
            "gametype": "MTTGeneral_ICM8m1000PTPCT25",
            "depth": "25.125", "stacks": "25.125-37.125-19.125-20.125-16.125-12.125-18.125-53.125",
            "solver_average_bb": 25, "approximation_note": "metadata avg 25",
        }

    def fake_check(candidate, icm_params=None, emit_ungraded=False):
        captured["check"] = icm_params
        return [{"street": "preflop", "hero_action": "C"}]

    monkeypatch.setattr(icm_modes, "find_icm_params", fake_find)
    monkeypatch.setattr(hh_deviation_check, "check_hand", fake_check)
    devmap = grade_hand(hand)
    assert captured["find"]["average_stack_bb"] == 25
    assert captured["find"]["player_stacks"][3] == 28
    assert captured["find"]["player_stacks"][5] == 14
    assert captured["check"]["solver_average_bb"] == 25
    assert devmap[("preflop", 0)]["hero_action"] == "C"
    assert hand["_icm_params"]["solver_average_bb"] == 25

    from src.live.flow import build_hand_rows
    _hand_row, decisions = build_hand_rows(
        hand, "live:icm:test", datetime(2026, 8, 15, tzinfo=timezone.utc),
        "raw", {},
    )
    preflop = [decision for decision in decisions if decision["street"] == "preflop"]
    assert preflop
    assert "icm_grading" in preflop[0]["approx_flags"]
    assert "icm_partial_stack_distribution" in preflop[0]["approx_flags"]
    assert "live_phase_unknown" not in preflop[0]["approx_flags"]
    assert preflop[0]["gametype"] == "MTTGeneral_ICM8m1000PTPCT25"


@pytest.mark.parametrize("hero,line,expected", [
    ("SB", "F-F-F-F-F-F-F-F", "MTTGeneral"),
    ("BB", "F-F-F-F-F-F-C-X", "MTTGeneral"),
    ("BB", "F-F-F-F-F-F-R3-F", "MTTGeneral"),
    ("SB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
    ("BB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
])
@pytest.mark.integration
def test_live_grading_and_ledger_agree_on_blind_tree(monkeypatch, hero, line, expected):
    from src.hands import hh_deviation_check as checker
    from src.live.flow import build_hand_rows, grade_hand

    calls = []
    monkeypatch.setattr(checker, "_normalize_preflop_action", lambda code, *_: code)
    monkeypatch.setattr(checker, "get_spot_solution", lambda **params: calls.append(params))
    hand = {
        "gametype": "MTTGeneral", "players_at_table": 8, "effective_bb": 14,
        "hero_position": hero, "hero_hand": "AsKh", "preflop_actions": line,
        "streets": [],
    }
    _, decisions = build_hand_rows(
        hand, "live:tree:blinds", datetime(2026, 12, 6, tzinfo=timezone.utc),
        "raw", grade_hand(hand),
    )
    assert calls[0]["gametype"] == expected
    assert decisions[0]["gametype"] == expected


def test_live_decision_metadata_reports_selected_solution_family():
    from src.live.flow import build_hand_rows

    hand = {
        "gametype": "MTTGeneral", "players_at_table": 8,
        "effective_bb": 20, "hero_position": "BB", "hero_hand": "AsKh",
        "preflop_actions": "F-F-F-F-F-R2-F-C",
        "streets": [{"board": "Ts8s2c", "actions": [
            {"position": "BB", "action": "X"},
        ]}],
    }
    _row, decisions = build_hand_rows(
        hand, "live:tree:test", datetime(2026, 12, 6, tzinfo=timezone.utc),
        "raw", {},
    )
    assert decisions
    assert all(d["gametype"] == "MTTMRonlyGeneral" for d in decisions)

    hand["tournament_type"] = "icm"
    hand["_icm_params"] = {"gametype": "MTTGeneral", "depth": 20.125,
                           "stacks": ""}
    _row, fallback = build_hand_rows(
        hand, "live:tree:icm-fallback", datetime(2026, 12, 6, tzinfo=timezone.utc),
        "raw", {},
    )
    assert all(d["gametype"] == "MTTMRonlyGeneral" for d in fallback)
    assert all(d["strategy_context"] == "chipev" for d in fallback)
    assert all("icm_unavailable_chipev" in d["approx_flags"] for d in fallback)


@pytest.mark.integration
def test_real_turn_check_keeps_hero_as_bettor():
    """Losing the opening check changed Hero's bet into a 75bb mistake."""
    block = ("Eff 70bb +1 raise hero co call 77 sb raise 9bb f c\n"
             "733 rainbow b5.5 c\n9 x b10 f")
    hand = parse_block(block, client=_tokenizer({
        "effective_bb": 70, "hero_position": "CO", "hero_hand": "77",
        "preflop_actions": [
            {"actor": "UTG+1", "action": "raise"}, {"actor": "CO", "action": "call"},
            {"actor": "SB", "action": "raise", "size_bb": 9},
            {"action": "fold"}, {"action": "call"},
        ],
        "streets": [
            {"board_text": "733", "actions": [{"action": "bet", "size_bb": 5.5}, {"action": "call"}]},
            {"board_text": "9", "actions": [
                {"action": "check"}, {"action": "bet", "size_bb": 10}, {"action": "fold"}]},
        ],
    }))
    assert [(a["position"], a["action"]) for a in hand["streets"][1]["actions"]] == [
        ("SB", "X"), ("CO", "R10"), ("SB", "F")]


@pytest.mark.integration
def test_flop_b4_is_bet():
    """Observed Hand 2: lexical b4/call is replayed as SB bet / BTN call."""
    from src.hands.validator import validate_hand

    block = ("Eff 35bb Co raise hero btn call 7s8s sb raise 7bb co fold hero call\n"
             "Ac5c6d b4 call\n"
             "4s x b8 fold")

    client = _tokenizer({
        "effective_bb": 35,
        "hero_position": "BTN", "hero_hand": "7s8s",
        "preflop_actions": [
            {"actor": "CO", "action": "raise"},
            {"actor": "HERO", "action": "call"},
            {"actor": "SB", "action": "raise", "size_bb": 7},
            {"actor": "CO", "action": "fold"},
            {"actor": "HERO", "action": "call"},
        ],
        "streets": [
            {"board_text": "Ac5c6d", "actions": [
                {"action": "bet", "size_bb": 4},
                {"action": "call"}]},
            {"board_text": "4s", "actions": [
                {"action": "check"}, {"action": "bet", "size_bb": 8},
                {"action": "fold"}]},
        ],
    })

    h = parse_block(block, client=client)
    assert h is not None and not h.get("_refused"), "parses"
    assert h["preflop_actions"] == "F-F-F-F-R2-C-R7-F-F-C"
    rep = validate_hand(h)
    assert rep.ok, f"must be legal: {[i.message for i in rep.hard]}"
    flop = next(s for s in h["streets"] if (s.get("board") or "").startswith("Ac5c6"))
    assert [(a.get("position"), a.get("action"), a.get("size")) for a in flop["actions"]] == [("SB", "R4", 4.0), ("BTN", "C", None)]
    turn = next(s for s in h["streets"] if s.get("card") == "4s")
    assert [(a.get("position"), a.get("action")) for a in turn["actions"]] == [("SB", "X"), ("BTN", "R8"), ("SB", "F")]


@pytest.mark.integration
def test_live_squeeze_fold_report_preserves_both_preflop_decisions(monkeypatch):
    """Reported 65dd hand: the offrange fold must not disappear behind the call."""
    raw = "Eff 27bb lj r2 hero co call 6d5d btn r7 lj fold hero fold"
    monkeypatch.setattr("src.gtow.solution_url.build_last_hero_hand_url", lambda *_: None)
    monkeypatch.setattr(live_flow, "grade_hand_with_escalation", lambda _hand: ({
        ("preflop", 0): {"hero_action": "C", "gto_action": "F", "hero_freq": 0,
                           "gto_freq": 1, "ev_loss": 0.097,
                           "hero_action_label": "Call", "gto_action_label": "Fold"},
        ("preflop", 1): {"ungraded": True, "reason": "offrange"},
    }, set(), {}))
    fresh = live_flow.process_batch(raw, "2026-10-03", progress=lambda _msg: None)
    assert fresh["hands"][0]["decisions"][1]["taken_label"] == "Fold"
    assert fresh["totals"]["decisions"] == 2
    assert fresh["totals"]["graded"] == 1
    entry = fresh["hands"][0]
    row = entry["hand_row"]
    assert (row["hero_hand"], row["position"], row["preflop_depth_bb"]) == ("6d5d", "CO", 27)
    assert [d["taken_code"] for d in entry["dec_rows"]] == ["C", "F"]
    fold = entry["dec_rows"][1]
    assert fold["excluded"] and fold["ev_loss_bb"] is None
    before = copy.deepcopy(fresh)
    html = render_session_page(fresh)[0]
    assert "Call → Fold" in html and "☑️ preflop Call" in html
    assert "preflop 起未評分" in html and "Fold（未評分）" in html
    assert fresh == before


@pytest.mark.parametrize("surface", ["live", "coach", "review_url"])
@pytest.mark.integration
def test_live_c15e5dccf5_matches_same_hj_decision_across_surfaces(monkeypatch, surface):
    """Reviewing the fold must preserve the actual 14bb actor facing LJ."""
    from src.solver import icm_modes
    from src.solver.analyze_hand import analyze_hand_full
    from src.gtow.action_resolver import resolve_actions_for_deviation
    from src.live.flow import _resolve_live_icm_params

    hand = parse_block(
        "Icm stone bubble avg 17bb, Lj has 22bb hero hj has 14bb co has 20bb "
        "Lj r2 hero hj fold AJo"
    )

    class Matched(Exception):
        pass

    def capture(**kwargs):
        assert kwargs["player_stacks"] == [None, None, 22, 14, 20, None, None, None]
        assert kwargs["average_stack_bb"] == 17
        assert kwargs["preflop_actions"] == "F-F-R2"
        assert kwargs["hero_index"] == 3
        raise Matched

    monkeypatch.setattr(icm_modes, "find_icm_params", capture)
    with pytest.raises(Matched):
        if surface == "live":
            _resolve_live_icm_params(hand)
        elif surface == "coach":
            analyze_hand_full(hand)
        else:
            resolve_actions_for_deviation(hand, "preflop", 0)


@pytest.mark.integration
def test_single_size_text_grading_keeps_tree_through_turn_and_retries(monkeypatch):
    import json
    from src.hands import hh_deviation_check as checker

    hand = {
        "players_at_table": 8, "effective_bb": 25,
        "hero_position": "BTN", "hero_hand": "AsKh",
        "preflop_actions": "F-F-R2-F-F-C-F-F",
        "streets": [
            _street("Qc7s5s", ("LJ", "X"), ("BTN", "X")),
            _street("7d", ("LJ", "R1.6"), ("BTN", "C")),
        ],
    }
    calls = []

    def branches(**params):
        calls.append(params)
        return {"next_actions": {"available_actions": []}}

    monkeypatch.setattr(live_flow, "parse_block", lambda _: hand)
    monkeypatch.setattr(checker, "get_next_actions", branches)
    monkeypatch.setattr(checker, "get_spot_solution", lambda **params: calls.append(params))
    entry, = live_flow.process_batch("25bb LJ open BTN call", solution_size="single")["hands"]
    assert entry["ok"]
    assert json.loads(entry["hand_row"]["parsed_json"])["solution_size"] == "single"
    assert {row["gametype"] for row in entry["dec_rows"]} == {"MTTGeneral_8m"}
    assert any(p.get("board") == "Qc7s5s7d" and p["flop_actions"] == "X-X"
               and p["turn_actions"] == "R1.6" for p in calls)
    assert min(p["depth"] for p in calls) == 25.125 < max(p["depth"] for p in calls)
    for params in calls:
        assert params["gametype"] == "MTTGeneral_8m"
        assert params["stacks"] == "-".join([str(params["depth"])] * 8)


@pytest.mark.integration
def test_text_grading_rejects_unknown_solution_before_solver(monkeypatch):
    from src.solver.tree_policy import UnsupportedSolutionSize

    hand = {
        "players_at_table": 8, "effective_bb": 25,
        "hero_position": "BTN", "hero_hand": "AsKh",
        "preflop_actions": "F-F-R2-F-F-C-F-F", "streets": [],
    }
    monkeypatch.setattr(live_flow, "parse_block", lambda _: hand)
    monkeypatch.setattr(live_flow, "grade_hand", lambda _: pytest.fail("queried a different tree"))
    with pytest.raises(UnsupportedSolutionSize):
        live_flow.process_batch("25bb LJ open BTN call", solution_size="unknown")


@pytest.mark.integration
@pytest.mark.parametrize("in_range", [True, False])
def test_text_auto_selects_single_and_never_escalates_asymmetric_tree(monkeypatch, in_range):
    from src.gtow import api as gto_api
    from src.hands import hh_deviation_check as checker
    from src.solver import icm_modes
    import json

    stacks = [f"{v}.125" for v in (48, 16, 18, 28, 63, 71, 33, 83)]
    monkeypatch.setattr(icm_modes, "_game_modes_cache", [
        {"name": "MTTGeneral_8m", "game_modes": [{"depth": stacks[0], "stacks": stacks}]},
    ])
    action = {"code": "RAI", "allin": True, "betsize": "63"}
    solution = {
        "game": {"active_position": "CO"},
        "players_info": [{"player": {"position": "CO"}, "range": [float(in_range)] * 169}],
        "action_solutions": [
            {"action": action, "strategy": [0.0] * 169, "evs": [1.0] * 169},
            {"action": {"code": "C"}, "strategy": [1.0] * 169, "evs": [2.0] * 169},
        ],
    }
    monkeypatch.setattr(gto_api, "get_spot_solution", lambda **kw: solution)
    monkeypatch.setattr(checker, "get_spot_solution", lambda **kw: solution)
    def next_actions(**params):
        choices = [{"action": action}]
        if params["preflop_actions"] == "F":
            choices = [{"action": dict(action, betsize="16")},
                       {"action": {"code": "R12", "allin": False, "betsize": "12"}}]
        return {"next_actions": {"available_actions": choices}}

    monkeypatch.setattr(checker, "get_next_actions", next_actions)
    batch = live_flow.process_batch("+1 all in 13bb lj has 50bb call hero co has 65bb all in ako")
    entry, = batch["hands"]
    assert entry["ok"]
    parsed = json.loads(entry["hand_row"]["parsed_json"])
    assert parsed["solution_size"] == "single" and parsed["_single_stack_note"]
    row, = entry["dec_rows"]
    assert row["solver_params"] == {
        "gametype": "MTTGeneral_8m", "depth": 48.125, "stacks": "-".join(stacks),
        "preflop_actions": "F-RAI-C-F",
    }
    assert not entry["depth_escalation"]["attempted"]
    assert row["excluded"] and "single_stack_approximation" in row["approx_flags"]
    assert row["ev_loss_bb"] == (1.0 if in_range else None)
    assert parsed["_single_stack_note"] in render_session_page(batch)[0]
    assert not batch["totals"]["graded"] and not batch["queue"]
    assert not batch["totals"]["mistakes"]
    assert entry["decisions"][0]["ev_loss"] is None


@pytest.mark.parametrize("players,hero,actions,expected", [
    (7, "UTG", "R2-F-F-F-F-F-F", "F"),
    (9, "UTG+2", "F-R2-C-F-F-F-F-F-F", "R2"),
])
def test_single_live_seat_mapping_uses_same_actor_as_distribution(monkeypatch, players, hero, actions, expected):
    from src.hands import hh_deviation_check as checker

    calls = []
    monkeypatch.setattr(checker, "get_spot_solution", lambda **kw: calls.append(kw))
    monkeypatch.setattr(checker, "get_next_actions",
                        lambda **kw: {"next_actions": {"available_actions": []}})
    checker.check_hand({
        "num_players": players, "hero_position": hero, "hero_hand": "AsKh",
        "preflop_actions": actions, "solution_size": "single", "effective_bb": 30,
    })
    assert calls[0]["preflop_actions"] == expected
