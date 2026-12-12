"""Regression tests extracted from the legacy monolithic suite."""

import json
from itertools import combinations

import pytest

from hh_deviation_report import format_deviation_report
from regression_tests.harness import assert_eq, assert_in, assert_not_in, assert_true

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
    """HH Parser: parses preflop-only hand correctly."""
    from hh_parser import parse_hand
    result = parse_hand(_SAMPLE_HH_PREFLOP)
    assert_true(result is not None, "should parse hero hand")
    assert_eq(result["hand_id"], "TM5600279262")
    assert_eq(result["hero_hand"], "Ad9c")
    assert_eq(result["hero_position"], "HJ")
    assert_eq(result["num_players"], 6)
    assert_eq(result["table_size"], 8)
    assert_true(result["effective_bb"] > 10, f"ebb={result['effective_bb']}")
    assert_in("AI", result["preflop_actions"])
    assert_true("streets" not in result or len(result.get("streets", [])) == 0)


def test_hh_parser_fold_excluded():
    """HH Parser: hero fold excluded by default."""
    from hh_parser import parse_hand
    result = parse_hand(_SAMPLE_HH_FOLD, include_folds=False)
    assert_true(result is None, "fold hand should be excluded")


def test_hh_parser_fold_included():
    """HH Parser: hero fold included with include_folds=True."""
    from hh_parser import parse_hand
    result = parse_hand(_SAMPLE_HH_FOLD, include_folds=True)
    assert_true(result is not None, "fold hand should be included")
    assert_eq(result["hero_hand"], "8s6d")
    assert_eq(result["hero_position"], "HJ")  # seat 4, button=seat 6, 6 players
    # Hero's action is F (fold) at HJ position (index 1 in 6-player)
    parts = result["preflop_actions"].split("-")
    assert_eq(parts[1], "F", "Hero HJ folds")


def test_hh_parser_postflop_streets():
    """HH Parser: postflop actions parsed from fold hand (other players)."""
    from hh_parser import parse_hand
    result = parse_hand(_SAMPLE_HH_FOLD, include_folds=True)
    assert_true(result is not None)
    # This hand has a flop even though hero folded
    streets = result.get("streets", [])
    if streets:
        assert_eq(streets[0]["board"], "7sAd3h")


# SB 26bb all-in vs BB 10bb — effective should be 10bb (min of involved stacks)
# 8-max, button=seat 1 → seat 2=SB, seat 3=BB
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


def test_hh_parser_effective_stack_min():
    """HH Parser: effective_bb is min of hero and opponent stacks in pot."""
    from hh_parser import parse_hand
    result = parse_hand(_SAMPLE_HH_EFF_STACK)
    assert_true(result is not None, "should parse hand")
    assert_eq(result["hero_position"], "SB")
    # Hero SB = 10400 chips = 26bb, but BB = 4000 chips = 10bb
    # Effective stack should be 10bb (min of the two)
    assert_true(result["effective_bb"] <= 10.0,
                f"effective_bb should be <=10 (BB has 10bb), got {result['effective_bb']}")
    assert_true(result["effective_bb"] >= 9.5,
                f"effective_bb should be ~10, got {result['effective_bb']}")


def test_hh_parser_subtracts_ante():
    """HH Parser: ante is deducted from chip counts so stacks reflect the
    post-ante state going into the betting round (same convention as the
    all-in sizes printed in the action log)."""
    from hh_parser import parse_hand
    # _SAMPLE_HH_EFF_STACK: bb=400, ante=40
    # Hero seat 2 declared 10,400 chips → post-ante 10,360 → 25.9bb
    # BB seat 3 declared  4,000 chips → post-ante  3,960 →  9.9bb
    result = parse_hand(_SAMPLE_HH_EFF_STACK)
    assert_true(result is not None)
    # hero_chips field reports post-ante chips (matches the all-in size logged
    # by the dealer, which is also post-ante).
    assert_eq(result["hero_chips"], 10360, f"hero_chips={result['hero_chips']}")
    # effective_bb = min(hero, BB) / bb_size = 3960 / 400 = 9.9
    assert_true(abs(result["effective_bb"] - 9.9) < 0.05,
                f"effective_bb should be 9.9 (post-ante), got {result['effective_bb']}")
    # stacks_bb reports each position's post-ante stack.
    # SB stack 25.9bb, BB stack 9.9bb at minimum should both appear.
    stacks = result["stacks_bb"]
    assert_true(9.9 in stacks, f"BB 9.9bb missing from stacks_bb={stacks}")
    assert_true(25.9 in stacks, f"Hero SB 25.9bb missing from stacks_bb={stacks}")


# Partial-ante all-in: a 30-chip short stack at a 100-ante table can only
# post 30 of the 100; their post-ante stack is 0, while everyone else has
# their full ante subtracted.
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
    """HH Parser: short stack that all-in'd on the ante gets 0 post-ante chips;
    everyone else gets the full header ante subtracted."""
    from hh_parser import parse_hand
    result = parse_hand(_SAMPLE_HH_PARTIAL_ANTE, include_folds=True)
    assert_true(result is not None, "should parse")
    # bb=1000, ante=100. alpha 20000-100=19900 → 19.9bb. charlie 30-30=0 → 0.0bb.
    stacks = result["stacks_bb"]
    assert_true(0.0 in stacks, f"partial-ante all-in not at 0bb: {stacks}")
    assert_true(19.9 in stacks, f"alpha not at 19.9bb post-ante: {stacks}")


def test_card_split_preserves_tournaments_without_hand_leakage(tmp_path):
    from collections import Counter
    from ocr.classifier.split import build_split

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
    from hh_deviation_check import HANDS_169, HAND_TO_169

    ranks = "AKQJT98765432"
    hands = [r * 2 for r in ranks] + [a + b + s for a, b in combinations(ranks, 2) for s in "os"]
    assert HANDS_169 == sorted(hands)
    assert HAND_TO_169 == {hand: i for i, hand in enumerate(sorted(hands))}


@pytest.mark.parametrize("players,line,expected", [
    (6, "R2-F-F-F-F-C", "F-F-R2-F-F-F-F-C"),
    (8, "F-R2-F-F-F-F-F-C", "F-R2-F-F-F-F-F-C"),
])
def test_convert_preflop_8max(players, line, expected):
    from hh_deviation_check import _convert_preflop_to_8max
    assert _convert_preflop_to_8max(line, players) == expected


def _report_hand(cards, position, depth, players, actions, hero, best, freqs, **extras):
    from gto_formatter import normalize_hand_name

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
def test_hh_check_hand_preflop():
    """HH Check: check_hand returns deviations for known bad play."""
    from hh_deviation_check import check_hand
    hand = {
        "hand_id": "TEST1",
        "hero_position": "BB",
        "hero_hand": "8s6d",
        "effective_bb": 10.2,
        "num_players": 6,
        "table_size": 8,
        "preflop_actions": "F-R2.0-F-C-F-C",
    }
    devs = check_hand(hand)
    assert_true(len(devs) >= 1, "should have at least 1 spot checked")
    # BB calling LJ open with 86o at 10bb — GTO says fold
    assert_eq(devs[0]["street"], "preflop")
    assert_true(devs[0]["hero_freq"] < 0.05,
                f"86o call should be ~0% GTO, got {devs[0]['hero_freq']:.1%}")


@pytest.mark.gtow
def test_hh_check_hand_correct_play():
    """HH Check: check_hand shows high frequency for correct play."""
    from hh_deviation_check import check_hand
    hand = {
        "hand_id": "TEST2",
        "hero_position": "LJ",
        "hero_hand": "AcKc",
        "effective_bb": 24,
        "num_players": 6,
        "table_size": 8,
        "preflop_actions": "R2.0-F-F-F-F-F",
    }
    devs = check_hand(hand)
    assert_true(len(devs) >= 1, "should have at least 1 spot")
    # AKs opening from LJ at 24bb — should be very high frequency
    assert_true(devs[0]["hero_freq"] > 0.9,
                f"AKs open should be >90% GTO, got {devs[0]['hero_freq']:.1%}")


@pytest.mark.parametrize("position,cards,depth,prefix,action,hu_prefix", [
    ("BTN", "7s8s", 35, "F-F-F-F-R2-C-R7-F-F", "C", None),
    ("LJ", "JJ", 28, "R2-F-R5-F-F-F-F-C-R15", "F", "R2-F-R5-F-F-F-F-F-R15"),
])
def test_second_decision_after_intervening_fold_or_fourbet(
    monkeypatch, position, cards, depth, prefix, action, hu_prefix,
):
    import hh_deviation_check as hdc

    calls = []

    def solution(**kwargs):
        node = kwargs["preflop_actions"]
        calls.append(node)
        if hu_prefix and node == prefix:
            return None
        return {"node": node, "action_solutions": []}

    def frequencies(sol, *_):
        if sol["node"] == (hu_prefix or prefix):
            return {action: 1.0}
        return {"R5": 1.0} if hu_prefix else None

    monkeypatch.setattr(hdc, "get_spot_solution", solution)
    monkeypatch.setattr(hdc, "_normalize_preflop_action", lambda code, *a, **kw: code)
    monkeypatch.setattr(hdc, "_get_preflop_hand_freqs", frequencies)
    monkeypatch.setattr(hdc, "_get_hand_ev", lambda *a, **kw: 0.0)
    monkeypatch.setattr(hdc, "_get_action_evs_preflop", lambda *a, **kw: {"F": 0., "C": -1., "R5": 0.})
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
def test_check_hand_includes_ev():
    """HH Check: check_hand returns hero_ev in deviation dicts."""
    from hh_deviation_check import check_hand
    hand = {
        "hand_id": "TEST_EV",
        "hero_position": "LJ",
        "hero_hand": "AcKc",
        "effective_bb": 24,
        "num_players": 6,
        "table_size": 8,
        "preflop_actions": "R2.0-F-F-F-F-F",
    }
    devs = check_hand(hand)
    assert_true(len(devs) >= 1, "should have at least 1 spot")
    # hero_ev should be present (not None) for a premium hand
    assert_true("hero_ev" in devs[0], "deviation should include hero_ev key")
    # AKs at LJ should have positive EV
    if devs[0]["hero_ev"] is not None:
        assert_true(devs[0]["hero_ev"] > 0,
                    f"AKs open EV should be positive, got {devs[0]['hero_ev']}")


@pytest.mark.gtow
def test_hh_e2e_parse_check_report():
    """HH E2E: parse hand → check deviations → format report."""
    from hh_parser import parse_hand
    from hh_deviation_check import check_hand
    from hh_deviation_report import format_deviation_report

    # Parse
    hand = parse_hand(_SAMPLE_HH_PREFLOP)
    assert_true(hand is not None)

    # Check
    devs = check_hand(hand)
    assert_true(len(devs) >= 1)

    # Build result for report
    from gto_formatter import normalize_hand_name
    result = {
        **hand,
        "hero_hand_normalized": normalize_hand_name(hand["hero_hand"]),
        "spots_checked": len(devs),
        "deviations": devs,
    }
    report = format_deviation_report([result])
    assert_in("GTO 偏差分析報告", report)
    assert_in("1 手", report)


# ── Combo index + postflop suit-specific tests ──

def test_combo_index_for_hand():
    """Combo index: combo_index_for_hand maps specific combos to correct 1326 index."""
    from gto_formatter import combo_index_for_hand as _combo_index_for_hand
    from gto_formatter import _COMBO_INDEX

    # Ah6h → should map to the correct index
    idx = _combo_index_for_hand("Ah6h")
    assert_true(idx is not None, "Ah6h should have a valid index")
    c1, c2 = _COMBO_INDEX[idx]
    assert_true({c1, c2} == {"Ah", "6h"}, f"index {idx} should be Ah+6h, got {c1}+{c2}")

    # AcKd → different combo
    idx2 = _combo_index_for_hand("AcKd")
    assert_true(idx2 is not None, "AcKd should have a valid index")
    c1, c2 = _COMBO_INDEX[idx2]
    assert_true({c1, c2} == {"Ac", "Kd"}, f"index {idx2} should be Ac+Kd, got {c1}+{c2}")

    # 6hAh (reversed) → should give same index as Ah6h
    idx3 = _combo_index_for_hand("6hAh")
    assert_eq(idx3, idx, "6hAh and Ah6h should map to same combo index")

    # Invalid inputs
    assert_eq(_combo_index_for_hand("A6s"), None, "simplified name should return None")
    assert_eq(_combo_index_for_hand(""), None, "empty string should return None")
    assert_eq(_combo_index_for_hand("AhAh"), None, "same card should return None")


@pytest.mark.gtow
def test_postflop_combo_specific_lookup():
    """HH Check: postflop uses exact combo (Ah6h) not aggregated A6s on flush-draw board."""
    from hh_deviation_check import check_hand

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
    devs = check_hand(hand)

    # Find the flop deviation where hero faces bet (second flop spot)
    flop_devs = [d for d in devs if d["street"] == "flop"]
    assert_true(len(flop_devs) >= 2, "should have 2 flop spots (check + facing bet)")

    # Second flop spot: SB facing BTN's bet — this is where suit matters
    facing_bet = flop_devs[1]
    # Ah6h with nut flush draw should NOT have fold as GTO recommendation
    # Solver says ~89% call for Ah6h specifically
    assert_true(
        facing_bet["gto_action"] != "F",
        f"Ah6h on 7hJhQd should not be told to fold, got gto_action={facing_bet['gto_action']}"
    )
    # Call frequency should be high (>50%) for the flush draw combo
    call_freq = facing_bet["all_freqs"].get("C", 0)
    assert_true(
        call_freq > 0.50,
        f"Ah6h call freq should be >50% (flush draw), got {call_freq*100:.0f}%"
    )


# ── Table size inference + padding tests ──

@pytest.mark.gtow
def test_num_players_inferred_from_preflop():
    """Table size: 6-player with players_at_table=6 pads correctly."""
    from analyze_hand import analyze_hand_full
    hand = {
        "gametype": "MTTGeneral",
        "players_at_table": 6,
        "effective_bb": 30,
        "hero_position": "BB",
        "hero_hand": "AKs",
        "preflop_actions": "F-F-F-R2-F-C",  # 6 actions = 6-player
    }
    result = analyze_hand_full(hand)
    text = result["text"]
    # Should recognize BTN raised (not HJ which would be 8-player mapping)
    assert_in("BTN", text)
    # Should find BB's data (not "找不到 BB")
    assert_in("BB", text)
    assert_true("找不到 BB" not in text, "Should find BB preflop data with 6-player padding")


@pytest.mark.gtow
def test_multiway_preflop_default_8max():
    """Table size: incomplete preflop actions default to 8-max for MTTGeneral."""
    from analyze_hand import analyze_hand_full
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "effective_bb": 25,
        "hero_position": "SB",
        "hero_hand": "88",
        "preflop_actions": "F-R2-F-F-C-F",  # 6 actions, hero SB hasn't acted
    })
    text = result["text"]
    # Should map UTG+1 as raiser (not HJ from wrong 6-max padding)
    assert_in("UTG+1", text, "Should identify UTG+1 as raiser in 8-max")
    assert_true("HJ" not in text, "Should NOT map raiser to HJ (wrong 6-max padding)")


@pytest.mark.gtow
def test_num_players_8p_no_padding():
    """Table size: 8-player hand needs no padding."""
    from analyze_hand import analyze_hand_full
    hand = {
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "hero_position": "BB",
        "hero_hand": "AKs",
        "preflop_actions": "F-F-F-F-F-R2-F-C",  # 8 actions = 8-player
    }
    result = analyze_hand_full(hand)
    text = result["text"]
    assert_in("BTN", text)
    assert_true("找不到 BB" not in text, "Should find BB preflop data for 8-player")


@pytest.mark.gtow
def test_num_players_from_players_at_table():
    """Table size: players_at_table field takes priority over preflop count."""
    from analyze_hand import analyze_hand_full
    hand = {
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "players_at_table": 6,
        "hero_position": "BB",
        "hero_hand": "AKs",
        "preflop_actions": "F-F-F-R2-F-C",
    }
    result = analyze_hand_full(hand)
    text = result["text"]
    assert_in("BTN", text)
    assert_true("找不到 BB" not in text, "Should find BB data with players_at_table=6")


@pytest.mark.gtow
def test_num_players_field_pads_correctly():
    """Table size: num_players field (from hh_parser) triggers correct padding."""
    from analyze_hand import analyze_hand_full
    # 7-player table: BTN opens, SB folds, BB calls
    # Without fix: num_players not read → defaults to 8 → no padding → CO opens instead of BTN
    hand = {
        "gametype": "MTTGeneral",
        "effective_bb": 51.8,
        "num_players": 7,
        "hero_position": "BB",
        "hero_hand": "AcJh",
        "preflop_actions": "F-F-F-F-R2.0-F-C",
    }
    result = analyze_hand_full(hand)
    text = result["text"]
    # Should correctly identify BTN as opener (not CO)
    assert_in("BTN", text)
    assert_not_in("CO raise", text)
    # AJo should NOT be 64% all-in (that was the wrong CO-open solver node)
    assert_not_in("64.2%", text)


def test_postflop_allin_action_matching():
    """Action matching: near-all-in bet matches RAI, not Call."""
    from gto_api import find_closest_action_postflop
    # Simulate available actions: F, C(3bb), R6.8, RAI(12bb)
    available = [
        {"action": {"code": "F", "betsize": "0", "allin": False}},
        {"action": {"code": "C", "betsize": "3.0", "allin": False}},
        {"action": {"code": "R6.8", "betsize": "6.8", "allin": False, "betsize_by_pot": "0.33"}},
        {"action": {"code": "RAI", "betsize": "12.0", "allin": True, "betsize_by_pot": "0.78"}},
    ]
    # 11.8 is very close to all-in (12.0), should match RAI not C
    result = find_closest_action_postflop(available, 11.8)
    assert_eq(result, "RAI")


def test_postflop_pct_bet_still_detected():
    """Action matching: percentage-based bet still detected when far from all-in."""
    from gto_api import find_closest_action_postflop
    # Simulate: pot ~20bb, actions include R6.6 (33%), R10 (50%), RAI(40bb)
    available = [
        {"action": {"code": "X", "betsize": "0", "allin": False}},
        {"action": {"code": "R6.6", "betsize": "6.6", "allin": False, "betsize_by_pot": "0.33"}},
        {"action": {"code": "R10", "betsize": "10.0", "allin": False, "betsize_by_pot": "0.50"}},
        {"action": {"code": "RAI", "betsize": "40.0", "allin": True, "betsize_by_pot": "2.0"}},
    ]
    # 33 could be "33% pot" → 6.6bb. Without fix this matches RAI(40bb).
    # With fix: |40-33|/33 = 21% > 30% threshold, so pct detection kicks in
    result = find_closest_action_postflop(available, 33)
    assert_eq(result, "R6.6")


def test_find_action_by_pot_pct_maps_real_50pct_to_solver_61pct():
    """Action matching: when solver's normalized preflop inflates the pot
    (e.g. 35bb MTT where user's R2 becomes R2.2), a real 50%-pot river
    bet must still match the solver's 61% option — not the 36% option
    that would win by raw-bb distance against the inflated pot.

    H2767 regression: hero bet 4.6bb into real pot 9.1bb (50% pot).
    Solver pot inflated to 9.8bb by preflop R2→R2.2 rewrite. Absolute
    bb matching: |4.6-3.5|=1.1 < |4.6-6|=1.4 → wrongly picks R3.5.
    Pot-pct matching with actual_pot=9.1: target_pct=50.5% → closest
    solver pct is 61% → correctly picks R6.
    """
    from analyze_hand import _find_action_by_pot_pct

    # H2767-exact available actions on the river with solver pot 9.8
    available = [
        {"action": {"code": "X", "betsize": "0", "allin": False}},
        {"action": {"code": "R3.5", "betsize": "3.5", "allin": False, "betsize_by_pot": "0.36"}},
        {"action": {"code": "R6",   "betsize": "6.0", "allin": False, "betsize_by_pot": "0.61"}},
        {"action": {"code": "R8.5", "betsize": "8.5", "allin": False, "betsize_by_pot": "0.87"}},
        {"action": {"code": "R14.5","betsize": "14.5","allin": False, "betsize_by_pot": "1.48"}},
        {"action": {"code": "RAI",  "betsize": "34.6","allin": True,  "betsize_by_pot": "3.53"}},
    ]

    # Real pot 9.1bb (user's actual preflop R2 without solver inflation)
    assert_eq(_find_action_by_pot_pct(available, 4.6, 9.1), "R6")

    # Sanity: 20% pot bet (1.82bb) → solver R3.5 (36%), the closest
    assert_eq(_find_action_by_pot_pct(available, 1.82, 9.1), "R3.5")

    # Overbet 110% pot (10bb into 9.1bb real) → solver 87% is closer in
    # pot-pct terms (|110-87|=23pp < |110-148|=38pp).
    assert_eq(_find_action_by_pot_pct(available, 10.0, 9.1), "R8.5")

    # Guard: percentage-shaped input (bet_size=50 meaning "50% pot", which
    # OCR/LLM parsers sometimes emit unconverted). target_pct > 2.0 so the
    # helper must defer to find_closest_action_postflop which detects the
    # percentage and resolves it to the right raise code, not an all-in.
    result = _find_action_by_pot_pct(available, 50, 9.1)
    assert_eq(result, "R6",
              f"bet_size=50 (interpreted as 50% pot) should match R6 (61%); got {result}")


def test_find_closest_action_by_explicit_pot_fraction():
    """An explicit live ``25%``/``50%`` matches GTOW's nearest
    ``betsize_by_pot`` branch without requiring a reconstructed BB pot."""
    from gto_api import find_closest_action_by_pot_fraction

    available = [
        {"action": {"code": "X", "betsize": "0",
                    "betsize_by_pot": None, "allin": False}},
        {"action": {"code": "R1.2", "betsize": "1.2",
                    "betsize_by_pot": "0.125", "allin": False}},
        {"action": {"code": "R3.2", "betsize": "3.2",
                    "betsize_by_pot": "0.33", "allin": False}},
        {"action": {"code": "R4.8", "betsize": "4.8",
                    "betsize_by_pot": "0.50", "allin": False}},
        {"action": {"code": "RAI", "betsize": "30",
                    "betsize_by_pot": "3.1", "allin": True}},
    ]
    assert_eq(find_closest_action_by_pot_fraction(available, 0.25), "R3.2")
    assert_eq(find_closest_action_by_pot_fraction(available, 0.50), "R4.8")


def test_unsized_preflop_raise_uses_only_unambiguous_solver_branch():
    """A bare preflop ``R`` can advance only when GTOW offers exactly one
    non-all-in raise; multiple raise sizes remain unresolved."""
    import analyze_hand as ah
    import hh_deviation_check as hdc

    one_raise = [
        {"action": {"code": "C", "betsize": "2", "allin": False}},
        {"action": {"code": "R10", "betsize": "10", "allin": False}},
        {"action": {"code": "RAI", "betsize": "100", "allin": True}},
    ]
    two_raises = one_raise + [
        {"action": {"code": "R12", "betsize": "12", "allin": False}}]
    old_ah = ah.get_next_actions
    old_hdc = hdc.get_next_actions
    try:
        def one_by_node(**kwargs):
            available = (
                [{"action": {"code": "R2", "betsize": "2",
                             "allin": False}}]
                if kwargs.get("preflop_actions") == "F-F-F-F"
                else one_raise
            )
            return {"next_actions": {"available_actions": available}}

        ah.get_next_actions = one_by_node
        hdc.get_next_actions = ah.get_next_actions
        assert_eq(ah._normalize_preflop_actions(
            "F-F-F-F-R2-C-R", "MTTGeneral", 100.125),
            "F-F-F-F-R2-C-R10")
        assert_eq(hdc._normalize_preflop_action(
            "R", "MTTGeneral", 100.125, "F-F-F-F-R2-C"), "R10")

        def two_by_node(**kwargs):
            available = (
                [{"action": {"code": "R2", "betsize": "2",
                             "allin": False}}]
                if kwargs.get("preflop_actions") == "F-F-F-F"
                else two_raises
            )
            return {"next_actions": {"available_actions": available}}

        ah.get_next_actions = two_by_node
        hdc.get_next_actions = ah.get_next_actions
        assert_eq(ah._normalize_preflop_actions(
            "F-F-F-F-R2-C-R", "MTTGeneral", 100.125),
            "F-F-F-F-R2-C-R")
        assert_eq(hdc._normalize_preflop_action(
            "R", "MTTGeneral", 100.125, "F-F-F-F-R2-C"), "R")
    finally:
        ah.get_next_actions = old_ah
        hdc.get_next_actions = old_hdc


def test_hh_check_hand_advances_explicit_pot_fraction_on_solver_line():
    """Live grading must advance a villain's 25%-pot action through the
    nearest GTOW branch even when the action JSON has no absolute BB size."""
    import hh_deviation_check as hdc

    solution_calls = []
    originals = {
        "get_spot_solution": hdc.get_spot_solution,
        "get_next_actions": hdc.get_next_actions,
        "_normalize_preflop_action": hdc._normalize_preflop_action,
    }
    available = [
        {"action": {"code": "X", "betsize": "0",
                    "betsize_by_pot": None, "allin": False}},
        {"action": {"code": "R1.2", "betsize": "1.2",
                    "betsize_by_pot": "0.125", "allin": False}},
        {"action": {"code": "R3.2", "betsize": "3.2",
                    "betsize_by_pot": "0.33", "allin": False}},
        {"action": {"code": "R4.8", "betsize": "4.8",
                    "betsize_by_pot": "0.50", "allin": False}},
    ]

    def fake_solution(**kwargs):
        solution_calls.append(dict(kwargs))
        return None

    hdc.get_spot_solution = fake_solution
    hdc.get_next_actions = lambda **_kwargs: {
        "next_actions": {"available_actions": available}}
    hdc._normalize_preflop_action = lambda code, *_args, **_kwargs: code
    try:
        hdc.check_hand({
            "hand_id": "LIVE-PCT",
            "hero_position": "BB",
            "hero_hand": "AJo",
            "effective_bb": 30,
            "num_players": 8,
            "table_size": 8,
            "preflop_actions": "F-F-F-F-F-R2-F-C",
            "streets": [{"street": "flop", "board": "Kc7d2h", "actions": [
                {"position": "BB", "action": "X"},
                {"position": "BTN", "action": "R",
                 "pot_fraction": 0.25},
                {"position": "BB", "action": "F"},
            ]}],
        }, emit_ungraded=True)
    finally:
        for name, value in originals.items():
            setattr(hdc, name, value)

    assert_true(any(
        call.get("flop_actions") == "X-R3.2"
        for call in solution_calls
    ), solution_calls)


def test_hh_check_hand_advances_sized_allin_as_solver_allin():
    """A parser-preserved ``AI19.5`` is semantic all-in, not a 19.5bb bet."""
    import hh_deviation_check as hdc

    solution_calls = []
    originals = {
        "get_spot_solution": hdc.get_spot_solution,
        "get_next_actions": hdc.get_next_actions,
        "_normalize_preflop_action": hdc._normalize_preflop_action,
    }
    available = [
        {"action": {"code": "R19.5", "betsize": "19.5", "allin": False}},
        {"action": {"code": "RAI", "betsize": "22.45", "allin": True}},
    ]

    def fake_solution(**kwargs):
        solution_calls.append(dict(kwargs))
        return None

    hdc.get_spot_solution = fake_solution
    hdc.get_next_actions = lambda **_kwargs: {
        "next_actions": {"available_actions": available}}
    hdc._normalize_preflop_action = lambda code, *_args, **_kwargs: code
    try:
        hdc.check_hand({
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
        }, emit_ungraded=True)
    finally:
        for name, value in originals.items():
            setattr(hdc, name, value)

    assert_true(any(
        call.get("turn_actions") == "RAI"
        for call in solution_calls
    ), solution_calls)


def test_hh_check_hand_reuses_hero_bet_resolution_when_advancing():
    """One hero bet needs one next-actions lookup, not the same lookup twice."""
    import hh_deviation_check as hdc

    next_calls = []
    originals = {
        "get_spot_solution": hdc.get_spot_solution,
        "get_next_actions": hdc.get_next_actions,
        "_normalize_preflop_action": hdc._normalize_preflop_action,
    }

    def fake_next(**kwargs):
        next_calls.append(dict(kwargs))
        return {"next_actions": {"available_actions": [
            {"action": {"code": "R2", "betsize": "2", "allin": False}}
        ]}}

    hdc.get_spot_solution = lambda **_kwargs: None
    hdc.get_next_actions = fake_next
    hdc._normalize_preflop_action = lambda code, *_args, **_kwargs: code
    try:
        hdc.check_hand({
            "hero_position": "BB", "hero_hand": "AJo", "effective_bb": 30,
            "num_players": 8, "table_size": 8,
            "preflop_actions": "F-F-F-F-F-R2-F-C",
            "streets": [{"board": "Kc7d2h", "actions": [
                {"position": "BB", "action": "R2", "size": 2},
                {"position": "BTN", "action": "F"},
            ]}],
        }, emit_ungraded=True)
    finally:
        for name, value in originals.items():
            setattr(hdc, name, value)

    assert_eq(len(next_calls), 1, "hero bet branch should be resolved once")


@pytest.mark.parametrize("depth,line,expected", [
    (20, "F-F-F-F-F-R2-F-C", "MTTMRonlyGeneral"),
    (20, "F-F-F-F-F-F-R2-C", "MTTGeneral"),
    (30, "F-F-F-F-F-R2-F-C", "MTTGeneral"),
])
def test_hh_check_hand_uses_drill_tree_for_preflop_and_postflop(
    monkeypatch, depth, line, expected,
):
    """Live hand grading follows the same depth/SB solution family as drills."""
    import hh_deviation_check as hdc

    calls = []
    monkeypatch.setattr(hdc, "get_spot_solution", lambda **kw: calls.append(kw) or None)
    monkeypatch.setattr(hdc, "_normalize_preflop_action", lambda code, *_a, **_k: code)
    hdc.check_hand({
        "hero_position": "BB", "hero_hand": "AsKh", "effective_bb": depth,
        "num_players": 8, "preflop_actions": line,
        "streets": [{"board": "Ts8s2c", "actions": [
            {"position": "BB", "action": "X"},
        ]}],
    }, emit_ungraded=True)
    assert [call["gametype"] for call in calls] == [expected, expected]


def test_hh_check_hand_keeps_icm_preflop_and_uses_no_limp_chipev_fallback(monkeypatch):
    """A missing ICM node falls back visibly within the selected chip-EV tree."""
    import hh_deviation_check as hdc

    calls = []
    monkeypatch.setattr(hdc, "get_spot_solution", lambda **kw: calls.append(kw) or None)
    monkeypatch.setattr(hdc, "_normalize_preflop_action", lambda code, *_a, **_k: code)
    hdc.check_hand({
        "hero_position": "BB", "hero_hand": "AsKh", "effective_bb": 20,
        "num_players": 8, "preflop_actions": "F-F-F-F-F-R2-F-C",
        "streets": [{"board": "Ts8s2c", "actions": [
            {"position": "BB", "action": "X"},
        ]}],
    }, icm_params={
        "gametype": "MTTGeneral_ICM8m1000PTFT", "depth": "20.125",
        "stacks": "20.125-20.125-20.125-20.125-20.125-20.125-20.125-20.125",
    }, emit_ungraded=True)
    assert [call["gametype"] for call in calls] == [
        "MTTGeneral_ICM8m1000PTFT", "MTTMRonlyGeneral", "MTTMRonlyGeneral",
    ]


def test_find_action_by_pot_pct_exact_betsize_wins_over_pot_pct():
    """When hero's bb amount equals an available betsize exactly, return it
    even if pot-pct conversion would tie at a midpoint.

    H2797 regression: 7-max MTT, hero limped SB and bet 1bb into the 3bb
    flop pot. Solver pot 3.0 (with ante), but the local actual_pot
    computation excludes ante and lands at 2.0. Pot-pct math:
    target_pct = 1.0/2.0 = 0.5 → solver_bet = 0.5 * 3.0 = 1.5, dead
    midpoint between R1 (1bb, 33%) and R2 (2bb, 67%). Float error tipped
    the tie to R2, falsely flagging hero's standard 33% c-bet as a 67%
    bet. The exact-betsize shortcut returns R1 directly.
    """
    from analyze_hand import _find_action_by_pot_pct

    # H2797 flop: 12bb solver, SB cbets 1bb into pot 3.0
    available = [
        {"action": {"code": "X", "betsize": "0", "allin": False}},
        {"action": {"code": "R1", "betsize": "1.0", "allin": False, "betsize_by_pot": "0.33333333"}},
        {"action": {"code": "R2", "betsize": "2.0", "allin": False, "betsize_by_pot": "0.66666667"}},
        {"action": {"code": "R3", "betsize": "3.0", "allin": False, "betsize_by_pot": "1.00000000"}},
        {"action": {"code": "RAI", "betsize": "11.0", "allin": True, "betsize_by_pot": "3.66666667"}},
    ]

    # actual_pot=2.0 (missing ante) — exact betsize match should win
    assert_eq(_find_action_by_pot_pct(available, 1.0, 2.0), "R1")
    # Same with the correct actual_pot=3.0
    assert_eq(_find_action_by_pot_pct(available, 1.0, 3.0), "R1")
    # 5% tolerance: 1.04bb still matches R1
    assert_eq(_find_action_by_pot_pct(available, 1.04, 2.0), "R1")
    # Outside tolerance: 1.3bb falls through to pot-pct logic
    # target=1.3, actual_pot=2.0 → pct=0.65 → solver_bet=1.95 → R2
    assert_eq(_find_action_by_pot_pct(available, 1.3, 2.0), "R2")


def test_find_action_by_pot_pct_dead_money_pot_ignores_exact_betsize():
    """In a multiway dead-money pot the exact-betsize shortcut must NOT fire.

    The collapsed HU node models a 5.5bb pot, but the REAL multiway pot is 8bb
    (cold-callers' dead money). Hero bets 2.7bb = 1/3 of the real pot, which by
    pot ratio is the 25% bucket (R1.4). The raw 2.7 happens to sit within 5% of
    the solver's 50% bucket (2.75), so the absolute exact-match shortcut would
    wrongly pick R2.75. The shortcut is only trustworthy when the solver pot
    matches the real pot, so it is skipped once the real pot exceeds the solver
    pot by >15% — pot ratio then drives the bucket.
    """
    from analyze_hand import _find_action_by_pot_pct

    avail = [
        {"action": {"code": "X",     "betsize": 0,     "betsize_by_pot": 0}},
        {"action": {"code": "R1.4",  "betsize": 1.375, "betsize_by_pot": 0.25}},
        {"action": {"code": "R2.75", "betsize": 2.75,  "betsize_by_pot": 0.50}},
        {"action": {"code": "R4.1",  "betsize": 4.125, "betsize_by_pot": 0.75}},
        {"action": {"code": "RAI",   "betsize": 28.0,  "betsize_by_pot": 5.09,
                    "allin": True}},
    ]
    # Dead-money pot (real 8 >> solver 5.5): pot ratio → 25% bucket.
    assert_eq(_find_action_by_pot_pct(avail, 2.7, 8.0), "R1.4",
              "1/3-of-real-pot bet must snap by pot ratio, not absolute size")
    # No dead money (real ≈ solver pot): exact-betsize shortcut still applies.
    assert_eq(_find_action_by_pot_pct(avail, 2.7, 5.5), "R2.75",
              "without dead money, a bet equal to a bucket size keeps that bucket")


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
    from hh_deviation_report import _extract_icm_phase_label
    assert _extract_icm_phase_label(gametype) == label


def test_preflop_omitted_response_replays_continuations_to_next_hero_actor():
    """H3944: an omitted Hero response uses provided continuation tokens first."""
    from analyze_hand import _preflop_omitted_response_prefix

    prefix = _preflop_omitted_response_prefix(
        "R2.1-F-R6.1-RAI-F-F-F-F-F".split("-"),
        num_players=8,
        hero_idx=2,
    )

    assert_eq(prefix, "R2.1-F-R6.1-RAI-F-F-F-F-F")


def test_preflop_omitted_response_rejects_actor_mismatch():
    """Do not invent folds to force the next actor to be Hero."""
    from analyze_hand import _preflop_omitted_response_prefix

    prefix = _preflop_omitted_response_prefix(
        "R2.1-F-R6.1-RAI-F-F-F-F".split("-"),
        num_players=8,
        hero_idx=2,
    )

    assert_eq(prefix, None)
