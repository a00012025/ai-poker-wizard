import pytest
from src.live.parser import LiveReplayError, parse_block, replay_live_action_tokens
from src.live.report import render_session_page

from .examples import _mk_result, _tokenizer


def test_live_token_replay_assigns_continuation_actors_without_position_shift():
    """The model supplies lexical facts only; deterministic replay owns seats.

    Regression for Hand 2: CO folds after SB's 3bet, then BTN calls.  Omitting
    BB's implicit fold must not shift CO's fold or BTN's continuation call.
    """

    block = ("Eff 35bb Co raise hero btn call 7s8s sb raise 7bb co fold hero call\n"
             "Ac5c6d b4 call\n"
             "4s x b8 fold")
    tokens = {
        "effective_bb": 35, "hero_position": "BTN", "hero_hand": "7s8s",
        "preflop_actions": [
            {"actor": "CO", "action": "raise"},
            {"actor": "HERO", "action": "call"},
            {"actor": "SB", "action": "raise", "size_bb": 7},
            {"actor": "CO", "action": "fold"},
            {"actor": "HERO", "action": "call"},
        ],
        "streets": [
            {"board_text": "Ac5c6d", "actions": [
                {"action": "bet", "size_bb": 4}, {"action": "call"}]},
            {"board_text": "4s", "actions": [
                {"action": "check"}, {"action": "bet", "size_bb": 8},
                {"action": "fold"}]},
        ],
    }
    hand = replay_live_action_tokens(block, tokens)
    assert hand["preflop_actions"] == "F-F-F-F-R2-C-R7-F-F-C"
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [("SB", "R4"), ("BTN", "C")]
    assert [(a["position"], a["action"]) for a in hand["streets"][1]["actions"]] == [("SB", "X"), ("BTN", "R8"), ("SB", "F")]


def test_live_token_replay_locks_named_preflop_size_to_raw_literal():
    """Regression: OpenAI dropped Hero's explicit r10 squeeze size."""

    block = (
        "Eff 55bb UTG raise hj call btn call sb call Hero bb Ad3s r10 "
        "fold call fold fold\n"
        "Ks9s2c pot 28bb, b5 call\n"
        "6h b15 call\n"
        "6c all in 28bb call"
    )
    tokens = {
        "effective_bb": 55, "hero_position": "BB", "hero_hand": "Ad3s",
        "preflop_actions": [
            {"actor": "UTG", "action": "raise", "source": "UTG raise"},
            {"actor": "HJ", "action": "call", "source": "hj call"},
            {"actor": "BTN", "action": "call", "source": "btn call"},
            {"actor": "SB", "action": "call", "source": "sb call"},
            {"actor": "HERO", "action": "raise",
             "source": "Hero bb Ad3s r10"},
            {"action": "fold", "source": "fold"},
            {"action": "call", "source": "call"},
            {"action": "fold", "source": "fold"},
            {"action": "fold", "source": "fold"},
        ],
        "streets": [
            {"board_text": "Ks9s2c", "actions": [
                {"action": "bet", "size_bb": 5}, {"action": "call"}]},
            {"board_text": "6h", "actions": [
                {"action": "bet", "size_bb": 15}, {"action": "call"}]},
            {"board_text": "6c", "actions": [
                {"action": "all_in", "size_bb": 28}, {"action": "call"}]},
        ],
    }
    hand = replay_live_action_tokens(block, tokens)
    assert hand["preflop_actions"] == "R2-F-F-C-F-C-C-R10-F-C-F-F"
    assert hand["_parse_flags"] == []
    assert [[a["action"] for a in street["actions"]] for street in hand["streets"]] == [["R5", "C"], ["R15", "C"], ["AI28", "C"]]


@pytest.mark.integration
def test_live_preflop_grades_multi_caller_squeeze_with_one_caller_approximation():
    """GTOW lacks the exact 3-cold-caller node but supports one caller."""
    from src.hands import hh_deviation_check as checker

    calls = []
    originals = (
        checker.get_spot_solution, checker._normalize_preflop_action,
        checker._get_preflop_hand_freqs, checker._get_action_evs_preflop,
        checker._get_hand_ev, checker._get_action_label,
    )
    checker.get_spot_solution = lambda **kw: (
        calls.append(kw["preflop_actions"])
        or ({"action_solutions": []}
            if kw["preflop_actions"] == "R2.3-F-F-C-F-F-F" else None)
    )
    checker._normalize_preflop_action = lambda code, *_args, **_kw: {
        "R2": "R2.3", "R10": "R10.9"}.get(code, code)
    checker._get_preflop_hand_freqs = lambda *_args: {"F": 1.0, "R10.9": 0.0}
    checker._get_action_evs_preflop = lambda *_args: {"F": 0.0, "R10.9": -0.638}
    checker._get_hand_ev = lambda *_args, **_kw: 0.0
    checker._get_action_label = lambda _solutions, code: code
    try:
        dev = checker.check_hand({
            "players_at_table": 8, "num_players": 8,
            "effective_bb": 55, "hero_position": "BB", "hero_hand": "Ad3s",
            "preflop_actions": "R2-F-F-C-F-C-C-R10-F-C-F-F",
            "streets": [],
        }, emit_ungraded=True)[0]
    finally:
        (checker.get_spot_solution, checker._normalize_preflop_action,
         checker._get_preflop_hand_freqs, checker._get_action_evs_preflop,
         checker._get_hand_ev, checker._get_action_label) = originals

    assert calls[:2] == ["R2.3-F-F-C-F-C-C", "R2.3-F-F-C-F-F-F"]
    assert dev["hero_action"] == "R10.9"
    assert dev["ev_loss"] == 0.638
    assert dev["approximation"] == "cold_callers_reduced_one"


def test_live_report_labels_one_caller_preflop_approximation():

    from .examples import _mk_hand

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
    tokens = {
        "effective_bb": 40, "hero_position": "CO", "hero_hand": "JJ",
        "preflop_actions": [
            {"actor": "LJ", "action": "raise"},
            {"actor": "HJ", "action": "call"},
            {"actor": "HERO", "action": "raise", "size_bb": 7},
            {"actor": "LJ", "action": "fold"},
            {"actor": "HJ", "action": "call"},
        ],
        "streets": [{"board_text": "752r", "actions": [
            {"action": "check"}, {"action": "bet", "size_bb": 10},
            {"action": "fold"}]}],
    }
    hand = replay_live_action_tokens(block, tokens)
    assert hand["preflop_actions"] == "F-F-R2-C-R7-F-F-F-F-C"
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [("HJ", "X"), ("CO", "R10"), ("HJ", "F")]


def test_live_token_replay_btn_shove_bb_call_is_not_unopened():

    tokens = {
        "effective_bb": 7, "hero_position": "BB", "hero_hand": "Q9o",
        "preflop_actions": [
            {"actor": "BTN", "action": "all_in", "size_bb": 7},
            {"actor": "HERO", "action": "call"},
        ],
        "streets": [],
    }
    hand = replay_live_action_tokens("Btn all in 7bb hero bb call Q9o", tokens)
    assert hand["preflop_actions"] == "F-F-F-F-F-AI7-F-C"


def test_live_token_replay_expands_check_around_over_live_players():

    block = ("Eff 14bb Hero hj raise AQo sb call bb call\n"
             "K82r x around\n"
             "7 sb bet 3bb fold fold")
    tokens = {
        "effective_bb": 14, "hero_position": "HJ", "hero_hand": "AQo",
        "preflop_actions": [
            {"actor": "HERO", "action": "raise"},
            {"actor": "SB", "action": "call"},
            {"actor": "BB", "action": "call"},
        ],
        "streets": [
            {"board_text": "K82r", "actions": [{"action": "check_around"}]},
            {"board_text": "7", "actions": [
                {"actor": "SB", "action": "bet", "size_bb": 3},
                {"action": "fold"}, {"action": "fold"}]},
        ],
    }
    hand = replay_live_action_tokens(block, tokens)
    assert [(a["position"], a["action"]) for a in hand["streets"][0]["actions"]] == [("SB", "X"), ("BB", "X"), ("HJ", "X")]
    assert [(a["position"], a["action"]) for a in hand["streets"][1]["actions"]] == [("SB", "R3"), ("BB", "F"), ("HJ", "F")]


def test_live_token_replay_preserves_limp():

    limp = {
        "effective_bb": 50, "hero_position": "SB", "hero_hand": "76o",
        "preflop_actions": [
            {"actor": "HERO", "action": "limp"},
            {"actor": "BB", "action": "check"},
        ],
        "streets": [{"board_text": "Q72r", "actions": [
            {"action": "check"}, {"action": "check"}]}],
    }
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
    tokens = {
        "effective_bb": 100, "hero_position": "SB", "hero_hand": "Ah6h",
        "preflop_actions": [
            {"actor": "CO", "action": "raise"},
            {"actor": "BTN", "action": "call"},
            {"actor": "HERO", "action": "raise", "size_bb": 10},
            {"actor": "CO", "action": "fold"},
            {"actor": "BTN", "action": "call"},
        ],
        "streets": [
            {"board_text": "Kc2cJs", "actions": [
                {"actor": "HERO", "action": "bet", **size},
                {"actor": "BTN", "action": "call", "source": "btn call"},
            ]},
            {"board_text": "7d", "actions": [
                {"actor": "HERO", "action": "bet", "pot_fraction": 50,
                 "source": "hero b 50%"},
                {"actor": "BTN", "action": "fold", "source": "btn fold"},
            ]},
        ],
    }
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
    tokens = {
        "effective_bb": 100, "hero_position": "SB", "hero_hand": "Ah6h",
        "preflop_actions": [
            {"actor": "CO", "action": "raise", "source": "co raise"},
            {"actor": "BTN", "action": "call", "source": "btn call"},
            {"actor": "HERO", "action": "raise", "source": "hero sb 3b"},
            {"actor": "CO", "action": "fold", "source": "co fold"},
            {"actor": "BTN", "action": "call", "source": "btn call"},
        ],
        "streets": [
            {"board_text": "Kc2cJs", "actions": [
                {"actor": "HERO", "action": "bet",
                 "source": "hero bet 1/4"},
                {"actor": "BTN", "action": "call", "source": "btn call"},
            ]},
            {"board_text": "7d", "actions": [
                {"actor": "HERO", "action": "check", "source": "hero x"},
                {"actor": "BTN", "action": "bet",
                 "source": "btn bet 50%"},
                {"actor": "HERO", "action": "fold", "source": "hero fold"},
            ]},
        ],
    }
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
        client = _tokenizer({
            "effective_bb": 30, "hero_position": "BB", "hero_hand": "AJo",
            "preflop_actions": [
                {"actor": "BTN", "action": "raise", "source": "btn raise"},
                {"actor": "HERO", "action": "call", "source": "hero bb call"},
            ],
            "streets": [{"board_text": "K72r", "actions": [
                {"actor": "HERO", "action": "check", "source": "hero x"},
                {"actor": "BTN", "action": "bet", "source": f"btn {shorthand}"},
                {"actor": "HERO", "action": "fold", "source": "hero fold"},
            ]}],
        })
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

    missing = {
        "effective_bb": None, "hero_position": "BB", "hero_hand": "Q9o",
        "preflop_actions": [{"actor": "BTN", "action": "raise"},
                            {"actor": "HERO", "action": "call"}],
        "streets": [],
    }
    with pytest.raises(LiveReplayError, match="effective_bb"):
        replay_live_action_tokens("Btn raise hero bb call Q9o", missing)

    conflict = {
        "effective_bb": 50, "hero_position": "LJ", "hero_hand": "44",
        "preflop_actions": [{"actor": "HERO", "action": "raise"},
                            {"actor": "BB", "action": "call"}],
        "streets": [{"board_text": "4hQh2c", "actions": [
            {"action": "bet", "size_bb": 2.5},
            {"actor": "BB", "action": "raise", "size_bb": 8},
            {"actor": "HERO", "action": "call"}]}],
    }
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
    tokenized = {
        "effective_bb": 20, "hero_position": "BB", "hero_hand": "32o",
        "preflop_actions": [
            {"actor": "SB", "action": "call"},
            {"actor": "HERO", "action": "raise", "size_bb": 2.5},
        ],
        "streets": [
            {"board_text": "3d8d6h", "actions": [
                {"action": "check"}, {"action": "check"}]},
            {"board_text": "3s", "actions": [
                {"action": "bet", "size_bb": 4.5}, {"action": "call"}]},
            {"board_text": "5s", "actions": [
                {"action": "bet", "size_bb": 6},
                {"action": "all_in"}, {"action": "fold"}]},
        ],
    }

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
    tokenized = {
        "effective_bb": 70, "hero_position": "BB", "hero_hand": "Kh7h",
        "preflop_actions": [
            {"actor": "UTG+1", "action": "raise", "source": "+1 raise"},
            {"actor": "SB", "action": "call", "source": "sb call"},
            {"actor": "HERO", "action": "call", "source": "hero bb call"},
        ],
        "streets": [
            {"board_text": "Jh5h7d", "actions": [
                {"action": "check"}, {"action": "check"},
                {"action": "bet", "size_bb": 1.5}, {"action": "call"},
                {"action": "raise", "size_bb": 7}, {"action": "call"},
                {"action": "fold"},
            ]},
            {"board_text": "Jh6h3s", "actions": [
                {"action": "check"}, {"action": "check"},
                {"action": "bet", "size_bb": 2}, {"action": "call"},
                {"action": "raise", "size_bb": 7}, {"action": "call"},
                {"action": "fold"},
            ]},
            {"board_text": "6h", "actions": [
                {"action": "bet", "size_bb": 8}, {"action": "call"},
            ]},
            {"board_text": "Tc", "actions": [
                {"action": "all_in"}, {"action": "call"},
            ]},
        ],
    }

    hand = replay_live_action_tokens(raw, tokenized)
    assert [street.get("board") or street.get("card")
               for street in hand["streets"]] == ["Jh5h7d", "6h", "Tc"]
    assert "移除黏入的額外街牌：Jh6h3s" in hand["_repairs"]


def test_live_partial_multiway_street_is_valid_once_hero_folds():
    from src.live.flow import find_ghost, hero_folded_postflop

    raw = (
        "Eff 70bb UTG raise hero +1 call Ah9h btn call\n\n"
        "KdQd3c b3 fold"
    )
    tokenized = {
        "effective_bb": 70, "hero_position": "UTG+1", "hero_hand": "Ah9h",
        "preflop_actions": [
            {"actor": "UTG", "action": "raise"},
            {"actor": "HERO", "action": "call"},
            {"actor": "BTN", "action": "call"},
        ],
        "streets": [{"board_text": "KdQd3c", "actions": [
            {"action": "bet", "size_bb": 3},
            {"action": "fold"},
        ]}],
    }

    hand = replay_live_action_tokens(raw, tokenized)
    assert hand["streets"][0]["actions"] == [
        {"position": "UTG", "action": "R3", "size": 3.0},
        {"position": "UTG+1", "action": "F"},
    ]
    assert find_ghost(hand) == "BTN"
    assert hero_folded_postflop(hand), "opponents' omitted action after Hero folds is irrelevant"


def test_live_token_replay_missing_postflop_size_is_flagged_not_invented():

    tokens = {
        "effective_bb": 30, "hero_position": "BB", "hero_hand": "AJo",
        "preflop_actions": [{"actor": "BTN", "action": "raise"},
                            {"actor": "HERO", "action": "call"}],
        "streets": [{"board_text": "K72r", "actions": [
            {"action": "check"}, {"action": "bet"}, {"action": "fold"}]}],
    }
    hand = replay_live_action_tokens(
        "Eff 30bb btn raise hero bb call AJo\nK72r x bet fold", tokens)
    assert hand["streets"][0]["actions"][1]["action"] == "R"
    assert any("size_missing" in flag for flag in hand["_parse_flags"])
