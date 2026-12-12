import pytest

from src.hands import hh_deviation_check as checker
from src.live.grading import find_ghost, hero_folded_postflop
from src.live.parser import LiveReplayError, parse_block, replay_live_action_tokens
from src.live.report import render_session_page

from .examples import _mk_hand, _mk_result, _tokenizer, lexical_hand, move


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
    monkeypatch.setattr(checker, "get_spot_solution", lambda **kw: (
        calls.append(kw["preflop_actions"])
        or ({"action_solutions": []}
            if kw["preflop_actions"] == "R2.3-F-F-C-F-F-F" else None)
    ))
    monkeypatch.setattr(checker, "_normalize_preflop_action", lambda code, *_args, **_kw: {
        "R2": "R2.3", "R10": "R10.9"}.get(code, code))
    monkeypatch.setattr(checker, "_get_preflop_hand_freqs", lambda *_args: {"F": 1.0, "R10.9": 0.0})
    monkeypatch.setattr(checker, "_get_action_evs_preflop", lambda *_args: {"F": 0.0, "R10.9": -0.638})
    monkeypatch.setattr(checker, "_get_hand_ev", lambda *_args, **_kw: 0.0)
    monkeypatch.setattr(checker, "_get_action_label", lambda _solutions, code: code)
    dev = checker.check_hand({
        "players_at_table": 8, "num_players": 8,
        "effective_bb": 55, "hero_position": "BB", "hero_hand": "Ad3s",
        "preflop_actions": "R2-F-F-C-F-C-C-R10-F-C-F-F",
        "streets": [],
    }, emit_ungraded=True)[0]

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


@pytest.mark.integration
def test_live_parse_block_recovers_percent_size_from_action_source():
    """All requested shorthand forms survive the structured-token boundary:
    ``B1/4``, ``B25%`` and ``bet 50%``."""

    for shorthand, expected in (
            ("B1/4", 1.125), ("B25%", 1.125), ("bet 50%", 2.25)):
        client = _tokenizer(lexical_hand(
            30, 'BB', 'AJo',
            [move('raise', 'BTN', source='btn raise'),
             move('call', 'HERO', source='hero bb call')],
            ('K72r', [move('check', 'HERO', source='hero x'),
                      move('bet', 'BTN', source=f'btn {shorthand}'),
                      move('fold', 'HERO', source='hero fold')]),
        ))
        hand = parse_block(
            "Eff 30bb btn raise hero bb call AJo\n"
            f"K72r hero x btn {shorthand} hero fold",
            client=client)
        assert hand is not None and not hand.get("_refused"), shorthand
        bet = hand["streets"][0]["actions"][1]
        assert bet["action"] == "R" + f"{expected:g}", shorthand
        assert bet["size"] == expected, shorthand
        assert hand["_parse_flags"] == [], shorthand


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


def test_live_token_replay_missing_postflop_size_is_flagged_not_invented():
    tokens = lexical_hand(
        30, 'BB', 'AJo',
        [move('raise', 'BTN'), move('call', 'HERO')],
        ('K72r', [move('check'), move('bet'), move('fold')]),
    )
    hand = replay_live_action_tokens(
        "Eff 30bb btn raise hero bb call AJo\nK72r x bet fold", tokens)
    assert hand["streets"][0]["actions"][1]["action"] == "R"
    assert any("size_missing" in flag for flag in hand["_parse_flags"])


def test_missing_call_before_flop_ignores_unmentioned_blinds():
    hand = parse_block("Eff 25bb CO r2 hero BTN r7 AQo\nKd9c2s x x")
    assert hand["preflop_actions"] == "F-F-F-F-R2-R7-F-F-C"
    assert not hand.get("_pending_actors")
