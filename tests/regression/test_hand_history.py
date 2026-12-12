"""Hand history parsing, grading and deviation reports."""

import json
from itertools import combinations

import pytest

from src.hands.hh_parser import parse_hand
from src.hands.hh_deviation_report import format_deviation_report


# ── HH Parser Tests ──

_SAMPLE_HH_PREFLOP = """\
Poker Hand #TM5600279262: Tournament #264809938, ¥220 Satellite to #12: Zodiac Monkey King Wukong, 5 Seats Hold'em No Limit - Level4(100/200) - 2026/02/17 14:37:16
Table '4' 8-max Seat #6 is the button
Seat 3: e0d65ab0 (18,221 in chips)
Seat 4: Hero (2,177 in chips)
Seat 5: dad95b5a (4,836 in chips)
Seat 6: 4337b2cd (5,160 in chips)
Seat 7: f7728f06 (9,474 in chips)
Seat 8: e1f388aa (15,436 in chips)
f7728f06: posts the ante 20
dad95b5a: posts the ante 20
Hero: posts the ante 20
e1f388aa: posts the ante 20
e0d65ab0: posts the ante 20
4337b2cd: posts the ante 20
f7728f06: posts small blind 100
e1f388aa: posts big blind 200
*** HOLE CARDS ***
Dealt to Hero [Ad 9c]
e0d65ab0: folds
Hero: raises 1,957 to 2,157 and is all-in
dad95b5a: folds
4337b2cd: folds
f7728f06: folds
e1f388aa: folds
Uncalled bet (1,957) returned to Hero
*** SUMMARY ***
Total pot 620 | Rake 0"""

_SAMPLE_HH_FOLD = """\
Poker Hand #TM5600279272: Tournament #264809938, ¥220 Satellite to #12: Zodiac Monkey King Wukong, 5 Seats Hold'em No Limit - Level4(100/200) - 2026/02/17 14:36:26
Table '4' 8-max Seat #6 is the button
Seat 3: e0d65ab0 (16,164 in chips)
Seat 4: Hero (2,037 in chips)
Seat 5: dad95b5a (5,856 in chips)
Seat 6: 4337b2cd (5,380 in chips)
Seat 7: f7728f06 (10,811 in chips)
Seat 8: e1f388aa (15,056 in chips)
f7728f06: posts the ante 20
dad95b5a: posts the ante 20
Hero: posts the ante 20
e1f388aa: posts the ante 20
e0d65ab0: posts the ante 20
4337b2cd: posts the ante 20
f7728f06: posts small blind 100
e1f388aa: posts big blind 200
*** HOLE CARDS ***
Dealt to Hero [8s 6d]
e0d65ab0: raises 200 to 400
Hero: folds
dad95b5a: folds
4337b2cd: calls 400
f7728f06: folds
e1f388aa: calls 200
*** FLOP *** [7s Ad 3h]
e1f388aa: checks
e0d65ab0: bets 554
4337b2cd: folds
e1f388aa: folds
*** SUMMARY ***
Total pot 1,520 | Rake 0"""


def test_hh_parser_preflop_basic():
    hand = parse_hand(_SAMPLE_HH_PREFLOP)
    assert hand["hand_id"] == "TM5600279262"
    assert hand["hero_hand"] == "Ad9c"
    assert hand["hero_position"] == "HJ"
    assert (hand["num_players"], hand["table_size"]) == (6, 8)
    assert hand["effective_bb"] == 10.8
    assert "AI" in hand["preflop_actions"]
    assert not hand.get("streets")


def test_fold_filter_preserves_other_players_flop_when_requested():
    assert parse_hand(_SAMPLE_HH_FOLD, include_folds=False) is None
    hand = parse_hand(_SAMPLE_HH_FOLD, include_folds=True)
    assert hand["hero_hand"] == "8s6d"
    assert hand["hero_position"] == "HJ"
    assert hand["preflop_actions"].split("-")[1] == "F"
    assert hand["streets"][0]["board"] == "7sAd3h"


_SAMPLE_HH_EFF_STACK = """\
Poker Hand #TM5600280421: Tournament #264809938, ¥220 Hold'em No Limit - Level8(200/400) - 2026/02/17 15:00:00
Table '2' 8-max Seat #1 is the button
Seat 1: a1234567 (12,000 in chips)
Seat 2: Hero (10,400 in chips)
Seat 3: c3456789 (4,000 in chips)
Seat 4: d4567890 (15,000 in chips)
Seat 5: e5678901 (9,000 in chips)
Seat 6: f6789012 (7,000 in chips)
Seat 7: g7890123 (8,000 in chips)
Seat 8: h8901234 (6,000 in chips)
Hero: posts the ante 40
c3456789: posts the ante 40
a1234567: posts the ante 40
d4567890: posts the ante 40
e5678901: posts the ante 40
f6789012: posts the ante 40
g7890123: posts the ante 40
h8901234: posts the ante 40
Hero: posts small blind 200
c3456789: posts big blind 400
*** HOLE CARDS ***
Dealt to Hero [Qd Tc]
d4567890: folds
e5678901: folds
f6789012: folds
g7890123: folds
h8901234: folds
a1234567: folds
Hero: raises 9,960 to 10,160 and is all-in
c3456789: folds
Uncalled bet (9,760) returned to Hero
*** SUMMARY ***
Total pot 1,120 | Rake 0"""


def test_shorter_blind_caps_effective_stack_after_ante():
    hand = parse_hand(_SAMPLE_HH_EFF_STACK)
    assert hand["hero_position"] == "SB"
    assert hand["hero_chips"] == 10360
    assert hand["effective_bb"] == 9.9
    assert {9.9, 25.9} <= set(hand["stacks_bb"])


_SAMPLE_HH_PARTIAL_ANTE = """\
Poker Hand #TM5600281000: Tournament #264809938, ¥220 Hold'em No Limit - Level10(500/1000(100)) - 2026/02/17 16:00:00
Table '3' 8-max Seat #1 is the button
Seat 1: alpha (20000 in chips)
Seat 2: bravo (15000 in chips)
Seat 3: charlie (30 in chips)
Seat 4: Hero (12000 in chips)
Seat 5: echo (8000 in chips)
Seat 6: foxtrot (10000 in chips)
alpha: posts the ante 100
bravo: posts the ante 100
charlie: posts the ante 30 and is all-in
Hero: posts the ante 100
echo: posts the ante 100
foxtrot: posts the ante 100
bravo: posts small blind 500
charlie: posts big blind 0 and is all-in
*** HOLE CARDS ***
Dealt to Hero [Qd Tc]
Hero: folds
echo: folds
foxtrot: folds
alpha: folds
bravo: folds
*** SUMMARY ***
Total pot 530 | Rake 0"""


def test_hh_parser_partial_ante_allin():
    hand = parse_hand(_SAMPLE_HH_PARTIAL_ANTE, include_folds=True)
    assert {0., 19.9} <= set(hand["stacks_bb"])


def test_card_split_preserves_tournaments_without_hand_leakage(tmp_path):
    from collections import Counter
    from src.ocr.classifier.split import build_split

    path = tmp_path / "ground_truth.jsonl"
    tournaments = {f"{t}-{i}": t for t, size in enumerate((9, 10, 20), 1) for i in range(size)}
    path.write_text("".join(
        json.dumps({"hand_id": h, "ground_truth": {"tournament_id": t}}) + "\n"
        for h, t in tournaments.items()
    ))
    split = build_split(path)
    assert Counter(h for key in ("train", "val", "test") for h in split[key]) == Counter(tournaments.keys())
    assert Counter(tournaments[h] for h in split["train"]) == {1: 9, 2: 8, 3: 16}
    for key in ("val", "test"):
        assert Counter(tournaments[h] for h in split[key]) == {2: 1, 3: 2}


def test_169_hand_index_maps_each_combo_in_ascii_order():
    from src.hands.hh_deviation_check import HANDS_169, HAND_TO_169

    ranks = "AKQJT98765432"
    hands = [r * 2 for r in ranks] + [a + b + s for a, b in combinations(ranks, 2) for s in "os"]
    assert HANDS_169 == sorted(hands)
    assert HAND_TO_169 == {hand: i for i, hand in enumerate(sorted(hands))}


@pytest.mark.parametrize("players,line,expected", [
    (6, "R2-F-F-F-F-C", "F-F-R2-F-F-F-F-C"),
    (8, "F-R2-F-F-F-F-F-C", "F-R2-F-F-F-F-F-C"),
])
def test_convert_preflop_8max(players, line, expected):
    from src.hands.hh_deviation_check import _convert_preflop_to_8max
    assert _convert_preflop_to_8max(line, players) == expected


def _report_hand(cards, position, depth, players, actions, hero, best, freqs, **extras):
    from src.solver.gto_formatter import normalize_hand_name

    labels = {"F": "Fold", "C": "Call", "RAI": "All-in 12bb"}
    return {
        "hand_id": cards, "hero_position": position, "hero_hand": cards,
        "hero_hand_normalized": normalize_hand_name(cards), "effective_bb": depth,
        "num_players": players, "preflop_actions": actions, "spots_checked": 1,
        "deviations": [{
            "street": "preflop", "spot": "open",
            "hero_action": hero, "hero_action_label": labels.get(hero, "RAISE"),
            "hero_freq": freqs.get(hero, 0), "gto_action": best,
            "gto_action_label": labels.get(best, "RAISE"),
            "gto_freq": freqs[best], "all_freqs": freqs, **extras,
        }],
    }


def test_deviation_report_no_deviations():
    correct = _report_hand("AcKc", "CO", 30, 8, "F-F-F-F-R2-F-F-F", "R2.1", "R2.1", {"R2.1": 1})
    report = format_deviation_report([correct])
    assert "0 處偏差" in report and "嚴重" not in report


def test_deviation_report_filters_moderate_plays():
    severe = _report_hand("8s6d", "BB", 10, 6, "F-R2-F-C-F-C", "C", "F", {"F": 1})
    moderate = _report_hand("AhKh", "SB", 74, 8, "F-F-F-F-F-F-R3-F", "R4", "C", {"C": .66, "R4": .34})
    report = format_deviation_report([severe, moderate])
    assert "嚴重偏差" in report and "1 處偏差" in report
    assert "86o" in report and "Call" in report and "Fold" in report
    assert "AKs" not in report


@pytest.mark.parametrize("hand,expected", [
    (_report_hand("9s3s", "BB", 42, 7, "R2.0-F-F-F-F-R4.8-F-C", "F", "C", {"C": 1}, hero_ev=.3), "93s"),
    (_report_hand("AcKc", "CO", 30, 6, "F-F-F-F-F-F", "F", "R2.1", {"R2.1": 1}, hero_ev=3.5), "AKs"),
    (dict(_report_hand("Kc5d", "SB", 19.6, 8, "F-F-F-F-F-C-R3.0-F", "F", "C",
                       {"C": .58, "R8.5": .42}, hero_ev=.012, spot="facing 3bet"),
          hand_id="TM5614184519", spots_checked=2, icm_phase="25%"), "K5o"),
])
def test_deviation_report_zero_frequency_is_severe_even_at_tiny_ev(hand, expected):
    report = format_deviation_report([hand])
    assert "嚴重偏差" in report and expected in report
    assert hand["deviations"][0]["gto_action_label"] in report


def test_deviation_report_format_structure():
    hand = _report_hand("As8s", "CO", 12.0, 6, "F-R2.0-C-F-C", "R2.0", "RAI", {"RAI": .78, "F": .22})
    report = format_deviation_report([hand])
    assert "Preflop RAISE" in report and "12.0bb" not in report
    assert any("建議" in line and "All-in 12bb" in line and "RAISE" not in line
               for line in report.splitlines())


# ── HH Deviation Check E2E (API) ──


@pytest.mark.gtow
@pytest.mark.integration
@pytest.mark.parametrize("position,cards,depth,line,correct", [
    ("BB", "8s6d", 10.2, "F-R2.0-F-C-F-C", False),
    ("LJ", "AcKc", 24, "R2.0-F-F-F-F-F", True),
])
def test_hh_preflop_grading(position, cards, depth, line, correct):
    from src.hands.hh_deviation_check import check_hand

    spot = check_hand({
        "hero_position": position, "hero_hand": cards, "effective_bb": depth,
        "num_players": 6, "table_size": 8, "preflop_actions": line,
    })[0]
    assert spot["street"] == "preflop"
    if correct:
        assert spot["hero_freq"] > 0.9
        assert spot["hero_ev"] > 0
    else:
        assert spot["hero_freq"] < 0.05


@pytest.mark.parametrize("position,cards,depth,prefix,action,hu_prefix", [
    ("BTN", "7s8s", 35, "F-F-F-F-R2-C-R7-F-F", "C", None),
    ("LJ", "JJ", 28, "R2-F-R5-F-F-F-F-C-R15", "F", "R2-F-R5-F-F-F-F-F-R15"),
])
@pytest.mark.integration
def test_second_decision_after_intervening_fold_or_fourbet(
    monkeypatch, position, cards, depth, prefix, action, hu_prefix,
):
    from src.hands import hh_deviation_check as hdc

    calls = []

    def solution(**kwargs):
        node = kwargs["preflop_actions"]
        calls.append(node)
        if hu_prefix and node == prefix:
            return None
        chosen = action if node == (hu_prefix or prefix) else "R5" if hu_prefix else None
        return {
            "players_info": [{"player": {"position": position}, "range": [1.] * 169}],
            "action_solutions": [
                {"action": {"code": code, "betsize": "5" if code == "R5" else "0"},
                 "strategy": [float(code == chosen)] * 169, "evs": [ev] * 169}
                for code, ev in (("C", -1.), ("F", 0.), ("R5", 0.))
            ],
        }

    monkeypatch.setattr(hdc, "get_spot_solution", solution)
    monkeypatch.setattr(hdc, "_normalize_preflop_action", lambda code, *a, **kw: code)
    second = hdc.check_hand({
        "hero_position": position, "hero_hand": cards, "effective_bb": depth,
        "num_players": 8, "table_size": 8, "preflop_actions": f"{prefix}-{action}",
    }, emit_ungraded=True)[1]

    assert prefix in calls
    assert second["spot"] == "facing 3bet/4bet" and second["hero_action"] == action
    if hu_prefix:
        assert hu_prefix in calls and second["approximation"] == "cold_callers_folded_hu"
    else:
        # A pure solver call is approved despite inconsistent raw EVs.
        assert second["ev_loss"] == 0.0


@pytest.mark.gtow
@pytest.mark.e2e
def test_hh_e2e_parse_check_report():
    from src.solver.gto_formatter import normalize_hand_name
    from src.hands.hh_deviation_check import check_hand

    hand = parse_hand(_SAMPLE_HH_PREFLOP)
    decisions = check_hand(hand)
    assert decisions
    report = format_deviation_report([{
        **hand, "hero_hand_normalized": normalize_hand_name(hand["hero_hand"]),
        "spots_checked": len(decisions), "deviations": decisions,
    }])
    assert "GTO 偏差分析報告" in report and "1 手" in report


@pytest.mark.gtow
@pytest.mark.integration
def test_postflop_combo_specific_lookup():
    """HH Check: postflop uses exact combo (Ah6h) not aggregated A6s on flush-draw board."""
    from src.hands.hh_deviation_check import check_hand

    # TM5628247517: SB Ah6h on 7hJhQd — has nut flush draw
    # Ah6h should have high call/raise freq; other A6s combos fold
    hand = {
        "hand_id": "TEST_COMBO",
        "hero_position": "SB",
        "hero_hand": "6hAh",
        "effective_bb": 54.6,
        "num_players": 8,
        "table_size": 8,
        "preflop_actions": "F-F-F-F-F-R2.2-C-F",
        "streets": [{
            "board": "7hJhQd",
            "actions": [
                {"action": "X", "position": "SB"},
                {"action": "R3.3", "position": "BTN", "size": 3.3},
                {"action": "R8.7", "position": "SB", "size": 8.7},
                {"action": "F", "position": "BTN"},
            ],
        }],
    }

    flop = [d for d in check_hand(hand) if d["street"] == "flop"]
    assert flop[1]["gto_action"] != "F"
    assert flop[1]["all_freqs"]["C"] > .50


@pytest.mark.integration
@pytest.mark.parametrize("depth,line,icm,expected", [
    (20, "F-F-F-F-F-R2-F-C", False, "MTTMRonlyGeneral"),
    (20, "F-F-F-F-F-F-R2-C", False, "MTTGeneral"),
    (30, "F-F-F-F-F-R2-F-C", False, "MTTGeneral"),
    (20, "F-F-F-F-F-R2-F-C", True, "MTTMRonlyGeneral"),
])
def test_preflop_and_postflop_use_drill_tree_after_icm_fallback(monkeypatch, depth, line, icm, expected):
    from src.hands import hh_deviation_check as hdc

    calls = []
    monkeypatch.setattr(hdc, "get_spot_solution", lambda **kw: calls.append(kw["gametype"]))
    monkeypatch.setattr(hdc, "_normalize_preflop_action", lambda code, *a, **kw: code)
    params = {"gametype": "MTTGeneral_ICM8m1000PTFT", "depth": "20.125",
              "stacks": "-".join(["20.125"] * 8)} if icm else None
    hdc.check_hand({
        "hero_position": "BB", "hero_hand": "AsKh", "effective_bb": depth,
        "num_players": 8, "preflop_actions": line,
        "streets": [{"board": "Ts8s2c", "actions": [{"position": "BB", "action": "X"}]}],
    }, icm_params=params, emit_ungraded=True)
    assert calls == (["MTTGeneral_ICM8m1000PTFT"] if icm else []) + [expected, expected]


@pytest.mark.parametrize(('gametype', 'label'), [
    ('MTTGeneral_ICM8m1000PTBUBBLE152PT', '15.2%'),
    ('MTTGeneral_ICM8m1000PTBUBBLE160PT', '16%'),
    ('MTTGeneral_ICM8m1000PTBUBBLE180PT', '18%'),
    ('MTTGeneral_ICM8m200PTBUBBLE31PT', '15.5%'),
    ('MTTGeneral_ICM8m1000PTFT', '決賽桌'),
    ('MTTGeneral_ICM8m1000PTT2', '兩桌'),
    ('MTTGeneral_ICM8m1000PTT3', '三桌'),
])
def test_icm_report_labels_bubble_solutions_as_percent(gametype, label):
    from src.hands.hh_deviation_report import _extract_icm_phase_label
    assert _extract_icm_phase_label(gametype) == label


def test_preflop_omitted_response_replays_continuations_to_next_hero_actor():
    """H3944: an omitted Hero response uses provided continuation tokens first."""
    from src.solver.analyze_hand import _preflop_omitted_response_prefix

    prefix = _preflop_omitted_response_prefix(
        "R2.1-F-R6.1-RAI-F-F-F-F-F".split("-"),
        num_players=8,
        hero_idx=2,
    )

    assert prefix == "R2.1-F-R6.1-RAI-F-F-F-F-F"


def test_preflop_omitted_response_rejects_actor_mismatch():
    """Do not invent folds to force the next actor to be Hero."""
    from src.solver.analyze_hand import _preflop_omitted_response_prefix

    prefix = _preflop_omitted_response_prefix(
        "R2.1-F-R6.1-RAI-F-F-F-F".split("-"),
        num_players=8,
        hero_idx=2,
    )

    assert prefix == None


def test_best_in_mix_excludes_zero_frequency_noise():
    """Recommendation + EV loss must be measured against actions the solver
    actually plays (freq >= 1%), not a 0%-frequency high-EV noise size.
    H2 turn: hero's R1.9 is in the mix (15%), so best-in-mix is R1.9 itself
    (ev_loss 0), not the 0%-frequency R4.75 that made it a phantom ❌."""
    from src.hands.hh_deviation_check import _best_in_mix
    freqs = {"X": 0.31, "R1.15": 0.52, "R1.9": 0.15, "R3.15": 0.008, "R11.4": 0.007}
    evs = {"X": 2.84, "R1.15": 3.06, "R1.9": 3.31, "R3.15": 3.59,
           "R4.75": 3.83, "R7.1": 2.91, "R11.4": 3.29, "RAI": 2.59}
    best, best_ev = _best_in_mix(freqs, evs, floor=0.01)
    assert best == "R1.9"
    assert abs(best_ev - 3.31) < 1e-9, f"best_ev={best_ev}"


@pytest.mark.parametrize("taken,expected", [
    ("C", ("C", -2.62, -2.62, 0.)),  # A mixed call is approved despite raw EV disagreement.
    ("RAI", ("C", 0., 7.3, 0.)),  # Noisy negative regret clamps to zero.
])
def test_grading_ignores_unsupported_shove(taken, expected):
    from src.hands.hh_deviation_check import _grade_action_choice

    freqs = {"F": .33, "C": .333, "R4.8": .324, "RAI": .001}
    evs = {"F": 0., "C": -2.62, "R4.8": -1.5, "RAI": 7.3}
    assert _grade_action_choice(freqs, evs, taken) == expected


def test_grade_action_choice_recommends_dominant_mix_for_off_tree_raise():
    """Session 19 Hand 9: recommend the 55%-frequency 12.5bb raise, not the
    22%-frequency all-in whose raw combo EV is only numerically highest."""
    from src.hands.hh_deviation_check import _grade_action_choice

    freqs = {"C": 0.22, "R12.5": 0.55, "RAI": 0.219}
    evs = {"C": 8.56, "R5": 9.1637, "R12.5": 9.2848, "RAI": 9.2901}

    recommendation, best_ev, hero_ev, loss = _grade_action_choice(
        freqs, evs, "R5")

    assert recommendation == "R12.5"
    assert best_ev == 9.2901
    assert hero_ev == 9.1637
    assert abs(loss - 0.1264) < 1e-9


@pytest.mark.integration
def test_hh_cli_detects_starting_stack_before_limit_and_preserves_json(monkeypatch, tmp_path, capsys):
    from scripts import hh_deviation_check as cli
    from src.hands import hh_deviation_report as report
    from src.solver import icm_modes

    history = tmp_path / "history.txt"
    history.write_text(_SAMPLE_HH_PREFLOP + "\n\n" + _SAMPLE_HH_FOLD)
    output = tmp_path / "results.json"
    calls = []
    monkeypatch.setattr(icm_modes, "find_icm_params", lambda **kw: calls.append(kw) or {"gametype": "MTTGeneral"})
    moderate = _report_hand("Ad9c", "HJ", 10.8, 6, "F-RAI-F-F-F-F", "RAI", "F", {"RAI": .34, "F": .66})
    monkeypatch.setattr(report, "check_hand", lambda hand, icm_params: moderate["deviations"])
    cli.main([str(history), "-n", "1", "-d", "0", "--tournament-size", "200", "-o", str(output)])

    [row] = json.loads(output.read_text())
    assert row["hand_id"] == "TM5600279262" and row["hero_hand_normalized"] == "A9o"
    assert row["spots_checked"] == 1 and row["deviations"] == moderate["deviations"]
    # Telegram hides moderate deviations. CLI still summarizes them.
    assert "34% GTO" in capsys.readouterr().out
    assert "0 處偏差" in report.format_deviation_report([row])
    assert "icm_phase" not in row and "tournament_id" not in row
    [lookup] = calls
    assert len(lookup["player_stacks"]) == 8
    # Earliest hand has 2037 chips minus 20 ante, even though omitted by -n.
    assert lookup["players_remaining"] == round(200 * 2017 / parse_hand(_SAMPLE_HH_PREFLOP)["avg_stack_chips"])


@pytest.mark.integration
def test_batch_isolates_icm_estimates_and_continues_after_failure(monkeypatch):
    from src.hands import hh_deviation_report as report
    from src.solver import icm_modes

    remaining, progress = [], []

    def lookup(**kwargs):
        remaining.append(kwargs["players_remaining"])
        return {"gametype": "MTTGeneral_ICM8m1000PTPCT25"}

    def grade(hand, icm_params):
        if hand["hand_id"] == "first":
            raise ValueError("bad hand")
        return []

    monkeypatch.setattr(icm_modes, "find_icm_params", lookup)
    monkeypatch.setattr(report, "check_hand", grade)
    base = parse_hand(_SAMPLE_HH_PREFLOP)
    hands = [dict(base, tournament_id=tid, hand_id=hid, avg_stack_chips=avg)
             for tid, hid, avg in [("A", "first", 4000), ("B", "second", 1000), ("A", "last", 2000)]]
    rows = report.analyze_hands(hands, delay=0, starting_stack=1000,
                                on_progress=lambda i, total, info: progress.append((i, total)))
    assert remaining == [250, 1000, 250]
    assert progress == [(1, 3), (2, 3), (3, 3)]
    assert rows[0]["error"] == "bad hand" and rows[0]["spots_checked"] == 0
    assert rows[1]["tournament_id"] == "B" and rows[2]["icm_phase"] == "25%"
