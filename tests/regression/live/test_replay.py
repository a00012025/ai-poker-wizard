import pytest

from src.hands import hh_deviation_check as checker
from src.live.grading import find_ghost, hero_folded_postflop
from src.live.parser import LiveReplayError, parse_block, replay_live_action_tokens
from src.live.report import render_session_page

from .examples import _mk_hand, _mk_result, lexical_hand, move, parsed_hand


def test_live_token_replay_locks_named_preflop_size_to_raw_literal():
    """Regression: OpenAI dropped Hero's explicit r10 squeeze size."""

    block = (
        "Eff 55bb UTG raise hj call btn call sb call Hero bb Ad3s r10 "
        "fold call fold fold\n"
        "Ks9s2c pot 28bb, b5 call\n"
        "6h b15 call\n"
        "6c all in 28bb call"
    )
    tokens = lexical_hand(
        55, 'BB', 'Ad3s',
        [move('raise', 'UTG', source='UTG raise'), move('call', 'HJ', source='hj call'),
         move('call', 'BTN', source='btn call'), move('call', 'SB', source='sb call'),
         move('raise', 'HERO', source='Hero bb Ad3s r10'), move('fold', source='fold'),
         move('call', source='call'), move('fold', source='fold'), move('fold', source='fold')],
        ('Ks9s2c', [move('bet', size_bb=5), move('call')]),
        ('6h', [move('bet', size_bb=15), move('call')]),
        ('6c', [move('all_in', size_bb=28), move('call')]),
    )
    hand = replay_live_action_tokens(block, tokens)
    assert hand["preflop_actions"] == "R2-F-F-C-F-C-C-R10-F-C-F-F"
    assert hand["_parse_flags"] == []
    assert [[a["action"] for a in street["actions"]] for street in hand["streets"]] == [["R5", "C"], ["R15", "C"], ["AI28", "C"]]


@pytest.mark.integration
def test_live_preflop_grades_multi_caller_squeeze_with_one_caller_approximation(monkeypatch):
    """GTOW lacks the exact 3-cold-caller node but supports one caller."""
    calls = []

    def solution(**params):
        line = params["preflop_actions"]
        calls.append(line)
        if line == "R2.3-F-F-C-F-F-F":
            return {
                "players_info": [{"player": {"position": "BB"}, "range": [1.] * 169}],
                "action_solutions": [
                    {"action": {"code": "F"}, "strategy": [1.] * 169, "evs": [0.] * 169},
                    {"action": {"code": "R10.9", "betsize": 10.9}, "strategy": [0.] * 169, "evs": [-.638] * 169},
                ],
            }

    def next_actions(**params):
        size = 10.9 if params["preflop_actions"] else 2.3
        action = {"code": f"R{size}", "betsize": size, "allin": False}
        return {"next_actions": {"available_actions": [{"action": action}]}}

    monkeypatch.setattr(checker, "get_spot_solution", solution)
    monkeypatch.setattr(checker, "get_next_actions", next_actions)
    dev = checker.check_hand(parsed_hand(55, "BB", "Ad3s", "R2-F-F-C-F-C-C-R10-F-C-F-F", num_players=8), emit_ungraded=True)[0]

    assert calls[:2] == ["R2.3-F-F-C-F-C-C", "R2.3-F-F-C-F-F-F"]
    assert dev["hero_action"] == "R10.9"
    assert dev["ev_loss"] == 0.638
    assert dev["approximation"] == "cold_callers_reduced_one"


def test_live_report_labels_one_caller_preflop_approximation():
    result = _mk_result(1)
    hand = _mk_hand(1, sev="❌")
    hand["decisions"][0].update(street="preflop", ev_loss=0.638, one_caller_approx=True,
                                taken="R10.9", taken_label="RAISE 10.9bb")
    result["hands"] = [hand]
    html = render_session_page(result)[0]
    assert "0.64bb" in html and "一位 caller" in html


def test_live_token_replay_keeps_explicit_lj_fold_and_hj_call():
    """Regression for Hand 3: explicit LJ fold cannot become a live ghost."""

    block = ("Eff 40bb Lj raise hj call hero co raise 7bb jj Lj fold hj call\n"
             "752r x b10 fold")
    tokens = lexical_hand(
        40, 'CO', 'JJ',
        [move('raise', 'LJ'), move('call', 'HJ'), move('raise', 'HERO', size_bb=7),
         move('fold', 'LJ'), move('call', 'HJ')],
        ('752r', [move('check'), move('bet', size_bb=10), move('fold')]),
    )
    hand = replay_live_action_tokens(block, tokens)
    assert hand["preflop_actions"] == "F-F-R2-C-R7-F-F-F-F-C"
    assert find_ghost(hand) is None
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [("HJ", "X"), ("CO", "R10"), ("HJ", "F")]


def test_live_token_replay_btn_shove_bb_call_is_not_unopened():
    tokens = lexical_hand(
        7, 'BB', 'Q9o',
        [move('all_in', 'BTN', size_bb=7), move('call', 'HERO')],
    )
    hand = replay_live_action_tokens("Btn all in 7bb hero bb call Q9o", tokens)
    assert hand["preflop_actions"] == "F-F-F-F-F-AI7-F-C"


def test_live_token_replay_expands_check_around_over_live_players():
    block = ("Eff 14bb Hero hj raise AQo sb call bb call\n"
             "K82r x around\n"
             "7 sb bet 3bb fold fold")
    tokens = lexical_hand(
        14, 'HJ', 'AQo',
        [move('raise', 'HERO'), move('call', 'SB'), move('call', 'BB')],
        ('K82r', [move('check_around')]),
        ('7', [move('bet', 'SB', size_bb=3), move('fold'), move('fold')]),
    )
    hand = replay_live_action_tokens(block, tokens)
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [("SB", "X"), ("BB", "X"), ("HJ", "X")]
    assert [(a["position"], a["action"]) for a in hand["streets"][1]["actions"]] == [("SB", "R3"), ("BB", "F"), ("HJ", "F")]


def test_live_token_replay_preserves_limp():
    limp = lexical_hand(
        50, 'SB', '76o',
        [move('limp', 'HERO'), move('check', 'BB')],
        ('Q72r', [move('check'), move('check')]),
    )
    hand = replay_live_action_tokens(
        "Eff 50bb Hero sb call 76o bb x\nQ72r x x", limp)
    assert hand["preflop_actions"] == "F-F-F-F-F-F-C-X"


@pytest.mark.parametrize("size", [
    {"pot_fraction": 0.25},
    {"size_bb": 0.25, "source": "hero b 1/4"},
])
def test_raw_fraction_prevents_confusing_quarter_pot_with_quarter_bb(size):
    block = ("Eff 100bb co raise btn call hero sb 3b Ah6h co fold btn call\n"
             "Kc2cJs hero b 1/4 btn call\n"
             "7d hero b 50% btn fold")
    tokens = lexical_hand(
        100, 'SB', 'Ah6h',
        [move('raise', 'CO'), move('call', 'BTN'), move('raise', 'HERO', size_bb=10),
         move('fold', 'CO'), move('call', 'BTN')],
        ('Kc2cJs', [move('bet', 'HERO', **size), move('call', 'BTN', source='btn call')]),
        ('7d', [move('bet', 'HERO', pot_fraction=50, source='hero b 50%'),
                move('fold', 'BTN', source='btn fold')]),
    )
    hand = replay_live_action_tokens(block, tokens)
    flop = hand["streets"][0]["actions"]
    turn = hand["streets"][1]["actions"]
    assert flop[0]["action"] == "R5.75"
    assert flop[0]["size"] == 5.75
    assert flop[0]["pot_fraction"] == 0.25
    assert turn[0]["action"] == "R17.25"
    assert turn[0]["size"] == 17.25
    assert turn[0]["pot_fraction"] == 0.5


def test_live_token_replay_preserves_fraction_when_bb_size_is_unresolved():
    """Pot-relative sizing remains first-class JSON even when an earlier
    unsized action makes the real BB pot unknowable."""

    block = (
        "Eff 100bb co raise btn call hero sb 3b Ah6h co fold btn call\n"
        "Kc2cJs hero bet 1/4 btn call\n"
        "7d hero x btn bet 50% hero fold"
    )
    tokens = lexical_hand(
        100, 'SB', 'Ah6h',
        [move('raise', 'CO', source='co raise'), move('call', 'BTN', source='btn call'),
         move('raise', 'HERO', source='hero sb 3b'), move('fold', 'CO', source='co fold'),
         move('call', 'BTN', source='btn call')],
        ('Kc2cJs', [move('bet', 'HERO', source='hero bet 1/4'),
                    move('call', 'BTN', source='btn call')]),
        ('7d', [move('check', 'HERO', source='hero x'),
                move('bet', 'BTN', source='btn bet 50%'),
                move('fold', 'HERO', source='hero fold')]),
    )
    hand = replay_live_action_tokens(block, tokens)
    flop_bet = hand["streets"][0]["actions"][0]
    turn_bet = hand["streets"][1]["actions"][1]
    assert flop_bet == {
        "position": "SB", "action": "R", "pot_fraction": 0.25}
    assert turn_bet == {
        "position": "BTN", "action": "R", "pot_fraction": 0.5}
    assert "preflop:SB:size_missing" in hand["_parse_flags"]
    assert not any(flag.startswith("street")
                        for flag in hand["_parse_flags"])


@pytest.mark.parametrize("literal,expected", [("B1/4", 1.125), ("B25%", 1.125), ("bet 50%", 2.25), ("bet", None)])
def test_unpriced_bet_only_uses_fraction_when_present(literal, expected):
    tokens = lexical_hand(30, "BB", "AJo", [move("raise", "BTN"), move("call", "HERO")],
                          ("K72r", [move("check"), move("bet", source=f"btn {literal}"), move("fold")]))
    hand = replay_live_action_tokens(f"Eff 30bb btn raise hero bb call AJo\nK72r x btn {literal} fold", tokens)
    bet = hand["streets"][0]["actions"][1]
    assert bet["action"] == ("R" if expected is None else f"R{expected:g}")
    assert bet.get("size") == expected
    if expected is None:
        assert any("size_missing" in flag for flag in hand["_parse_flags"])
    else:
        assert not hand["_parse_flags"]


def test_live_token_replay_refuses_missing_metadata_and_actor_conflicts():
    missing = lexical_hand(
        None, 'BB', 'Q9o',
        [move('raise', 'BTN'), move('call', 'HERO')],
    )
    with pytest.raises(LiveReplayError, match="effective_bb"):
        replay_live_action_tokens("Btn raise hero bb call Q9o", missing)

    conflict = lexical_hand(
        50, 'LJ', '44',
        [move('raise', 'HERO'), move('call', 'BB')],
        ('4hQh2c', [move('bet', size_bb=2.5), move('raise', 'BB', size_bb=8),
                    move('call', 'HERO')]),
    )
    with pytest.raises(LiveReplayError, match="expected"):
        replay_live_action_tokens(
            "Hero 50bb Lj open 44 bb call\n"
            "4hQh2c bet 2.5 bb raise 8bb hero call", conflict)


def test_live_token_replay_completes_forced_hu_call_before_flop():
    raw = (
        "Eff 20bb Sb call hero bb r2.5 32o\n"
        "3d8d6h x x\n"
        "3s b4.5 call\n"
        "5s b6 all in fold"
    )
    tokenized = lexical_hand(
        20, 'BB', '32o',
        [move('call', 'SB'), move('raise', 'HERO', size_bb=2.5)],
        ('3d8d6h', [move('check'), move('check')]),
        ('3s', [move('bet', size_bb=4.5), move('call')]),
        ('5s', [move('bet', size_bb=6), move('all_in'), move('fold')]),
    )

    hand = replay_live_action_tokens(raw, tokenized)
    assert hand["preflop_actions"] == "F-F-F-F-F-F-C-R2.5-C"
    forced = [row for row in hand["_parse_trace"]
              if row.get("resolution") == "forced_call_to_reach_flop"]
    assert forced == [{
        "street": "preflop", "actor": "SB", "action": "C",
        "resolution": "forced_call_to_reach_flop",
    }]


def test_live_token_replay_drops_only_uniquely_embedded_extra_flop():
    raw = (
        "Eff 70bb +1 raise sb call hero bb call Kh7h\n\n"
        "Jh5h7d x x b1.5 call r7 call foldJh6h3s "
        "x x b2 call r7 call fold\n\n"
        "6h pot 23bb, b8 call\n\n"
        "Tc pot 39bb, All in call\n\nWins JJ"
    )
    tokenized = lexical_hand(
        70, 'BB', 'Kh7h',
        [move('raise', 'UTG+1', source='+1 raise'), move('call', 'SB', source='sb call'),
         move('call', 'HERO', source='hero bb call')],
        ('Jh5h7d', [move('check'), move('check'), move('bet', size_bb=1.5), move('call'),
                    move('raise', size_bb=7), move('call'), move('fold')]),
        ('Jh6h3s', [move('check'), move('check'), move('bet', size_bb=2), move('call'),
                    move('raise', size_bb=7), move('call'), move('fold')]),
        ('6h', [move('bet', size_bb=8), move('call')]),
        ('Tc', [move('all_in'), move('call')]),
    )

    hand = replay_live_action_tokens(raw, tokenized)
    assert [street.get("board") or street.get("card")
               for street in hand["streets"]] == ["Jh5h7d", "6h", "Tc"]
    assert "移除黏入的額外街牌：Jh6h3s" in hand["_repairs"]


def test_live_partial_multiway_street_is_valid_once_hero_folds():
    raw = (
        "Eff 70bb UTG raise hero +1 call Ah9h btn call\n\n"
        "KdQd3c b3 fold"
    )
    tokenized = lexical_hand(
        70, 'UTG+1', 'Ah9h',
        [move('raise', 'UTG'), move('call', 'HERO'), move('call', 'BTN')],
        ('KdQd3c', [move('bet', size_bb=3), move('fold')]),
    )

    hand = replay_live_action_tokens(raw, tokenized)
    assert hand["streets"][0]["actions"] == [
        {"position": "UTG", "action": "R3", "size": 3.0},
        {"position": "UTG+1", "action": "F"},
    ]
    assert find_ghost(hand) == "BTN"
    assert hero_folded_postflop(hand), "opponents' omitted action after Hero folds is irrelevant"


def test_missing_call_before_flop_ignores_unmentioned_blinds():
    hand = parse_block("Eff 25bb CO r2 hero BTN r7 AQo\nKd9c2s x x")
    assert hand["preflop_actions"] == "F-F-F-F-R2-R7-F-F-C"
    assert not hand.get("_pending_actors")


def test_check_before_hero_bet_is_not_dropped():
    """Omitting the turn check turned a real Hero bet into a 75bb mistake."""
    hand = replay_live_action_tokens(
        "Eff 70bb +1 raise hero co call 77 sb raise 9bb f c\n733 rainbow b5.5 c\n9 x b10 f",
        lexical_hand(70, "CO", "77", [
            move("raise", "UTG+1"), move("call", "CO"), move("raise", "SB", size_bb=9),
            move("fold"), move("call")],
            ("733", [move("bet", size_bb=5.5), move("call")]),
            ("9", [move("check"), move("bet", size_bb=10), move("fold")])),
    )
    assert [(a["position"], a["action"]) for a in hand["streets"][1]["actions"]] == [
        ("SB", "X"), ("CO", "R10"), ("SB", "F")]


@pytest.mark.integration
def test_b4_records_the_sb_bet_and_turn_passes_to_btn():
    from src.hands.validator import validate_hand

    from .examples import _street

    hand = parse_block("Eff 35bb Co raise hero btn call 7s8s sb raise 7bb co fold hero call\n"
                       "Ac5c6d b4 call\n4s x b8 fold")
    assert hand["preflop_actions"] == "F-F-F-F-R2-C-R7-F-F-C"
    assert validate_hand(hand).ok
    assert hand["streets"] == [
        dict(_street("Ac5c6d", ("SB", "R4"), ("BTN", "C")), street="flop"),
        dict(_street("4s", ("SB", "X"), ("BTN", "R8"), ("SB", "F")), street="turn"),
    ]
