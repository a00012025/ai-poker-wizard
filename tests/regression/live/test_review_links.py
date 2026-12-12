import json
from unittest.mock import Mock
from urllib.parse import parse_qs, urlparse

import pytest


@pytest.mark.integration
def test_build_hand_solution_url_from_archive():
    """The /solutions Study URL is built straight from an archived hand detail's
    solved_action_sequence — pins the exact node the review decision was at,
    refuses (None) when the node is absent or un-solved (caller falls back), and
    for a first-to-act RFI (empty action line) emits the bare gametype+depth
    ROOT node (the opening range) rather than falling back."""
    from src.gtow.solution_url import build_hand_solution_url

    def gp(street, pos, sas, has_solution=True, selected=True):
        return {"real_game_action": {"position": pos},
                "real_game": {"current_street": {"type": street.upper()},
                              "board": "Kh6h4hQs8s"},
                "analysis_solved": {"available_actions": [{"selected": selected}]},
                "has_solution": has_solution, "depth": 34.692, "gametype": "MTTGeneral",
                "solved_action_sequence": sas}

    sas = {"preflop_actions": ["F", "F", "F", "F", "F", "F", "R3.5", "C"],
           "flop_actions": ["R2", "C"], "turn_actions": ["X", "R9", "C"],
           "river_actions": ["X", "R16.65"]}
    detail = {"game_analysis": {"game_points": [
        gp("preflop", "BB", {"preflop_actions": ["F"], "flop_actions": [],
                             "turn_actions": [], "river_actions": []}, selected=False),
        gp("river", "SB", sas)]}}

    url = build_hand_solution_url(detail, "SB", "river", 0)
    assert url and url.startswith("https://app.gtowizard.com/solutions?")
    assert "soltab=strategy" in url
    assert "preflop_actions=F-F-F-F-F-F-R3.5-C" in url
    assert "river_actions=X-R16.65" in url                    # exact node: hero faces the bet
    assert "board=Kh6h4hQs8s" in url
    assert "history_spot=15" in url                           # 8+2+3+2 actions into the node
    assert build_hand_solution_url(detail, "BB", "river", 0) is None   # wrong hero
    assert build_hand_solution_url(detail, "SB", "turn", 0) is None    # no such decision
    nosol = {"game_analysis": {"game_points": [gp("river", "SB", sas, has_solution=False)]}}
    assert build_hand_solution_url(nosol, "SB", "river", 0) is None    # unsolved node
    rfi = {"game_analysis": {"game_points": [gp("preflop", "UTG",
        {"preflop_actions": [], "flop_actions": [], "turn_actions": [], "river_actions": []})]}}
    rfi_url = build_hand_solution_url(rfi, "UTG", "preflop", 0)              # first-in RFI: ROOT node
    assert rfi_url and rfi_url.startswith("https://app.gtowizard.com/solutions?")
    assert "gametype=MTTGeneral" in rfi_url
    assert "depth=34.125" in rfi_url                                       # 34.692 → 34.125 (MTT .125 suffix)
    assert "soltab=strategy" in rfi_url
    assert "history_spot=0" in rfi_url                                     # no action line into the node
    assert "preflop_actions=" not in rfi_url                          # bare root: no line params
    assert "board=" not in rfi_url


@pytest.mark.integration
def test_review_solution_url_replays_real_line_at_preflop_depth():
    """Queue review links must replay the real Analyze action stream at the
    hand's preflop depth, not reuse Analyzer's approximate solved line/depth.

    Production repro (6/9 Kd7d): real CO open R2.2 at 37.513bb should resolve
    onto the 40bb tree's R2.3 node.  The archived approximation instead says
    30.125bb/R2.1 and the river game-point depth is 29.11; both are wrong URL
    inputs for reviewing the original hand.
    """
    from src.gtow.solution_url import build_hand_solution_url

    def gp(street, pos, code, betsize, board, sas, *, selected=False,
           has_solution=False, depth="30.125"):
        return {
            "real_game_action": {"position": pos, "code": code,
                                 "betsize": str(betsize),
                                 "type": "RAISE" if code.startswith("R") else code},
            "real_game": {"current_street": {"type": street.upper()},
                          "board": board},
            "analysis_solved": {"available_actions": [{"selected": selected}]},
            "has_solution": has_solution, "depth": depth,
            "gametype": "MTTGeneral", "solved_action_sequence": sas,
        }

    stale = {"preflop_actions": ["F", "F", "F", "F", "R2.1", "F", "F", "C"],
             "flop_actions": ["X", "R3.15", "C"], "turn_actions": ["X", "X"],
             "river_actions": ["R23.7"]}
    actions = [
        ("PREFLOP", "UTG", "F", 0), ("PREFLOP", "UTG+1", "F", 0),
        ("PREFLOP", "LJ", "F", 0), ("PREFLOP", "HJ", "F", 0),
        ("PREFLOP", "CO", "R2.2", 2.2), ("PREFLOP", "BTN", "F", 0),
        ("PREFLOP", "SB", "F", 0), ("PREFLOP", "BB", "C", 2.2),
        ("FLOP", "BB", "X", 0), ("FLOP", "CO", "R3.05", 3.05),
        ("FLOP", "BB", "C", 3.05), ("TURN", "BB", "X", 0),
        ("TURN", "CO", "X", 0), ("RIVER", "BB", "RAI", 23.71),
        ("RIVER", "CO", "F", 0),
    ]
    gps = [gp(st, pos, code, size, "7c5c3hJd2d", stale,
              selected=(st == "RIVER" and pos == "CO"),
              has_solution=(st == "RIVER" and pos == "CO"),
              depth="29.11" if st == "RIVER" else "30.125")
           for st, pos, code, size in actions]
    detail = {"players_dealt": 8, "boards": ["7c5c3hJd2d"],
              "game_analysis": {"game_points": gps}}

    captured = {}
    def fake_resolver(hand, street, idx):
        captured.update(hand=hand, street=street, idx=idx)
        return {"preflop_actions": "F-F-F-F-R2.3-F-F-C",
                "flop_actions": "X-R3.3-C", "turn_actions": "X-X",
                "river_actions": "RAI", "history_spot": 14,
                "depth": 40.125, "gametype": "MTTGeneral"}

    url = build_hand_solution_url(
        detail, "CO", "river", 0, preflop_depth_bb=37.513,
        resolver=fake_resolver)
    qs = parse_qs(urlparse(url).query)
    assert qs["depth"] == ["40.125"]
    assert qs["preflop_actions"] == ["F-F-F-F-R2.3-F-F-C"]
    assert captured["hand"]["preflop_actions"] == "F-F-F-F-R2.2-F-F-C"
    assert captured["hand"]["effective_bb"] == 37.513
    assert captured["hand"]["streets"][2]["actions"][0]["action"] == "R23.71"
    assert build_hand_solution_url(
        detail, "CO", "river", 0, preflop_depth_bb=37.513,
        resolver=lambda *_: (_ for _ in ()).throw(RuntimeError("cache miss"))) is None, (
        "strict queue path must not fall back to the known-wrong archived line"
    )


@pytest.mark.integration
def test_review_solution_link_repairs_next_actions_rounding_and_marks_rare_line():
    """Production repro 8bbfdb87: next-actions calls the river bet ``R19``
    while spot-solution addresses the same branch as ``R18.5``.  The review
    link must validate the destination, repair to the solution action code,
    and expose the branch frequency instead of opening a no-solution page.
    """
    from src.gtow.solution_url import build_hand_solution_link

    sas = {"preflop_actions": ["F", "R2.3", "F", "F", "F", "F", "F", "R9.8", "C"],
           "flop_actions": ["X", "R5.3", "C"], "turn_actions": ["X", "X"],
           "river_actions": ["R18.5"]}
    gp = {
        "real_game_action": {"position": "UTG+1", "code": "F"},
        "real_game": {"current_street": {"type": "RIVER"},
                      "board": "AsTh9dQc3h"},
        "analysis_solved": {"available_actions": [{"selected": True}]},
        "has_solution": True, "depth": "47.72", "gametype": "MTTGeneral",
        "solved_action_sequence": sas,
    }
    preflop_gp = {
        "real_game_action": {"position": "UTG", "code": "F", "betsize": "0"},
        "real_game": {"current_street": {"type": "PREFLOP"}, "board": ""},
        "analysis_solved": {"available_actions": []}, "has_solution": False,
    }
    detail = {"players_dealt": 7, "boards": ["AsTh9dQc3h"],
              "game_analysis": {"game_points": [preflop_gp, gp]}}
    resolved = {
        "preflop_actions": "F-R2.3-F-F-F-F-F-R9.8-C",
        "flop_actions": "X-R5.3-C", "turn_actions": "X-X",
        "river_actions": "R19", "history_spot": 15,
        "depth": 50.125, "gametype": "MTTGeneral",
    }
    calls = []

    def fake_getter(**params):
        calls.append(params.get("river_actions", ""))
        if params.get("river_actions") == "":
            return {"action_solutions": [
                {"action": {"code": "X", "betsize": "0"},
                 "total_frequency": 0.721},
                {"action": {"code": "R11", "betsize": "11"},
                 "total_frequency": 0.0087},
                {"action": {"code": "R18.5", "betsize": "18.5"},
                 "total_frequency": 0.000005},
            ]}
        if params.get("river_actions") == "R18.5":
            return {"action_solutions": [{"action": {"code": "C"}}]}
        return None

    link = build_hand_solution_link(
        detail, "UTG+1", "river", 0, preflop_depth_bb=47.72,
        resolver=lambda *_: resolved, spot_solution_getter=fake_getter)
    assert link is not None
    assert "river_actions=R18.5" in link["url"]
    assert "river_actions=R19" not in link["url"]
    assert link["requested_action_code"] == "R19"
    assert link["resolved_action_code"] == "R18.5"
    assert link["line_frequency"] == 0.000005
    assert link["rare_line"]
    assert calls == ["R19", "", "R18.5"]


@pytest.mark.integration
@pytest.mark.parametrize("solver,played,expected", [
    (11, 37.5, 11), (None, 37.5, 37.5), (None, None, 50),
])
def test_queue_review_uses_effective_depth(tmp_path, monkeypatch, solver, played, expected):
    import gzip

    from src.gtow import solution_url as gtow_solution_url
    from src.training import queue_feed as qf

    raw = tmp_path / "hand.json.gz"
    detail = {"game_analysis": {"game_points": []}}
    raw.write_bytes(gzip.compress(json.dumps(detail).encode()))
    build = Mock(return_value={"url": "https://app.gtowizard.com/solutions"})
    monkeypatch.setattr(gtow_solution_url, "build_hand_solution_link", build)
    url = qf._study_solution_url({
        "raw_path": str(raw), "hero_pos": "CO", "worst_street": "river",
        "worst_idx": 0, "preflop_depth_bb": 50,
        "played_depth_bb": played, "solver_depth_bb": solver,
    })
    assert url == build.return_value["url"]
    build.assert_called_once_with(detail, "CO", "river", 0, preflop_depth_bb=expected)
