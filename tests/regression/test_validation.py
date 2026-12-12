"""Regression tests extracted from the legacy monolithic suite."""

import pytest
import json

from src.hands.validator import validate_hand

from tests.regression.harness import REPO_ROOT

# ──────────────────────────────────────────────────────────────────────────
# Poker-rules structural validator (src/hands/validator.py)
# Replays each parsed hand as a real Hold'em betting game; any rule the game
# forbids is a parse bug that must never silently reach the solver.
# See docs/handoffs/2026-06-08-poker-rules-validator.md
# ──────────────────────────────────────────────────────────────────────────

def _vhand(**over):
    """Build a minimal, structurally-valid hand dict for validator tests."""
    h = {
        "gametype": "MTTGeneral",
        "effective_bb": 30,
        "players_at_table": 8,
        "hero_position": "CO",
        "hero_hand": "AsKd",
        "preflop_actions": "F-F-F-F-R2-F-F-C",  # CO opens, BB calls
        "streets": [],
    }
    h.update(over)
    return h


def _hard_codes(report):
    return [i.code for i in report.hard]


def _soft_codes(report):
    return [i.code for i in report.soft]


def test_validator_legal_check_bet_call_passes():
    """A clean single-raised pot replayed street-by-street must validate."""
    h = _vhand(streets=[
        {"board": "Js6h5s", "actions": [
            {"position": "BB", "action": "X"},
            {"position": "CO", "action": "R2", "size": 2.0},
            {"position": "BB", "action": "C", "size": 2.0}]},
        {"card": "Kc", "actions": [
            {"position": "BB", "action": "X"},
            {"position": "CO", "action": "X"}]},
    ])
    r = validate_hand(h)
    assert r.ok, f"clean hand flagged: {_hard_codes(r)}"


@pytest.mark.parametrize("code,changes", [
    ("HERO_POS_INVALID", {"hero_position": "UTG+2"}),
    ("PREFLOP_LEN", {"preflop_actions": "F-F-R2-C"}),
    ("EFFECTIVE_BB", {"effective_bb": 0}),
    ("BAD_CARD", {"hero_hand": "ZxKd"}),
    ("DUP_CARD", {"streets": [{"board": "AsQh3c", "actions": []}]}),
    ("BOARD_COUNT", {"streets": [{"board": "JsQh", "actions": []}]}),
])
def test_invalid_hand_blocks_solver(code, changes):
    report = validate_hand(_vhand(**changes))
    assert not report.ok and code in _hard_codes(report)


@pytest.mark.parametrize("code,actions", [
    ("ORPHAN_CALL", [
        {"position": "BB", "action": "X"},
        {"position": "BB", "action": "C", "size": 1.8},
    ]),
    ("ACT_AFTER_FOLD", [
        {"position": "SB", "action": "X"},
        {"position": "BB", "action": "X"},
    ]),
    ("ILLEGAL_CHECK", [
        {"position": "CO", "action": "R2", "size": 2.0},
        {"position": "BB", "action": "X"},
    ]),
    ("NON_MONOTONIC_RAISE", [
        {"position": "BB", "action": "R10", "size": 10.0},
        {"position": "CO", "action": "R8", "size": 8.0},
    ]),
    ("ACTION_AFTER_ALLIN_CALLED", [
        {"position": "CO", "action": "AI20", "size": 20.0, "allin": True},
        {"position": "BB", "action": "C", "size": 20.0, "allin": True},
        {"position": "CO", "action": "R30", "size": 30.0},
    ]),
])
def test_illegal_flop_action_blocks_solver(code, actions):
    report = validate_hand(_vhand(streets=[{"board": "Js6h5s", "actions": actions}]))
    assert not report.ok and code in _hard_codes(report)


@pytest.mark.parametrize("action", ["AI14", "RAI", "R", "AllIn"])
def test_validator_recognizes_all_aggression_codes(action):
    bet = {"position": "CO", "action": action, "size": 14}
    if action == "AllIn":
        bet["allin"] = True
    actions = [{"position": "BB", "action": "X"}, bet, {"position": "BB", "action": "C", "size": 14}]
    report = validate_hand(_vhand(streets=[{"board": "Qd9h4s", "actions": actions}]))
    assert report.ok, report.hard


def test_validator_legal_allin_called_runout_passes():
    """All-in + call + a dealt runout with NO decisions is legal."""
    h = _vhand(streets=[
        {"board": "Js6h5s", "actions": [
            {"position": "CO", "action": "AI20", "size": 20.0, "allin": True},
            {"position": "BB", "action": "C", "size": 20.0, "allin": True}]},
        {"card": "Kc", "actions": []},   # runout, no decisions
        {"card": "2d", "actions": []}])
    r = validate_hand(h)
    assert r.ok, f"legal all-in runout flagged: {_hard_codes(r)}"


def test_validator_multiway_hero_fold_reconcile_clean():
    """H3511: hero folded pre-flop per the raw string but plays the flop.

    The reconciled participant model must NOT flag the hero (or the other flop
    participants) as acting-after-fold — that was the prototype's false positive.
    """
    h = _vhand(
        players_at_table=8, hero_position="BTN", hero_hand="6h7h",
        effective_bb=60,
        preflop_actions="F-F-R2-C-C-F-F-C",  # raw: BTN folded (wrong)
        streets=[
            {"board": "9sJcQh", "actions": [
                {"position": "BB", "action": "X"}, {"position": "LJ", "action": "X"},
                {"position": "CO", "action": "X"}, {"position": "BTN", "action": "X"}]},
            {"card": "Th", "actions": [
                {"position": "LJ", "action": "R", "size": 2.6},
                {"position": "CO", "action": "F"},
                {"position": "BTN", "action": "C", "size": 2.6},
                {"position": "BB", "action": "F"}]},
            {"card": "Ac", "actions": [
                {"position": "LJ", "action": "X"}, {"position": "BTN", "action": "X"}]},
        ])
    r = validate_hand(h)
    assert r.ok, f"reconciled multiway hand false-positived: {_hard_codes(r)}"


@pytest.mark.parametrize("code,changes", [
    ("STACKS_LEN", {"player_stacks": [30, 25, 40]}),
    ("ICM_UNCONFIRMED", {"possible_ft": True}),
    ("SIZE_EXCEEDS_STACK", {"effective_bb": 25, "streets": [
        {"board": "Js6h5s", "actions": [
            {"position": "BB", "action": "X"},
            {"position": "CO", "action": "R80", "size": 80},
        ]},
    ]}),
])
def test_uncertain_parse_warns_without_blocking_solver(code, changes):
    report = validate_hand(_vhand(**changes))
    assert report.ok and code in _soft_codes(report)
    assert code not in _soft_codes(validate_hand(_vhand()))


def test_validator_user_warning_messages():
    """user_warning picks the right zh-TW note for hard / soft / clean reports."""
    from src.hands.validator import user_warning, HARD_WARNING, SOFT_WARNING
    # Hard-invalid → exact contradiction plus the no-GTO stop condition.
    hard = validate_hand(_vhand(streets=[{"board": "2dQh4c", "actions": [
        {"position": "BB", "action": "X"}, {"position": "BB", "action": "C"}]}]))
    hard_warning = user_warning(hard)
    assert hard_warning.startswith(HARD_WARNING), "hard report → hard warning"
    assert "Call" in hard_warning
    assert "不提供 GTO 判定" in hard_warning
    # Soft-only → the low-confidence note; hand still ok.
    soft = validate_hand(_vhand(possible_ft=True))
    assert user_warning(soft) == SOFT_WARNING, "soft-only report → soft warning"
    # Clean → no warning.
    assert user_warning(validate_hand(_vhand())) == "", "clean report → no warning"


def test_h3839_validator_warning_names_the_duplicate_card():
    """H3839: state the real card conflict, not an orphan-call example."""
    from src.hands.validator import user_warning

    report = validate_hand(_vhand(
        hero_position="BB",
        hero_hand="Ks2s",
        players_at_table=6,
        preflop_actions="F-F-F-F-C-X",
        streets=[
            {"board": "9dQc4h", "actions": [
                {"position": "SB", "action": "R1", "size": 1.0},
                {"position": "BB", "action": "C", "size": 1.0},
            ]},
            {"card": "2s", "actions": [
                {"position": "SB", "action": "R3.8", "size": 3.8},
                {"position": "BB", "action": "F"},
            ]},
        ],
    ))
    warning = user_warning(report)
    assert "重複的牌：2s" in warning
    assert "例如出現沒有對象的 call" not in warning
    assert "不提供 GTO 判定" in warning


@pytest.mark.integration
@pytest.mark.gtow
def test_analyze_validation_runs_on_repaired_hand_not_raw_parse():
    """H3660: a raw parse missing effective_bb must NOT surface a HARD warning.

    The OpenAI parse of H3660 arrived with effective_bb=None (a HARD
    EFFECTIVE_BB issue).  _run_analysis then computed the depth (70bb) and
    graded every hero decision ✅✅ — flop cbet and a call-of-an-all-in.
    analyze_hand_full must validate the hand AFTER that normalization so the
    user-facing note reflects the analysed structure; validating the raw
    pre-repair parse falsely told the user "動作解析有矛盾（沒有對象的 call）"
    directly beneath the confident ✅ verdicts.
    """
    from src.solver.analyze_hand import analyze_hand_full
    from src.hands.validator import HARD_WARNING
    result = analyze_hand_full({
        "gametype": "MTTGeneral",
        "hero_hand": "JhJc",
        "effective_bb": None,             # unknown depth in the raw parse
        "hero_position": "SB",
        "player_stacks": [13.9, 94.5, 42.1, 44.6, 73.6, 78.7, 102.8],
        "preflop_actions": "F-F-R2-F-F-R7-F-C",  # MP opens, SB 3bets, MP calls
        "players_at_table": 7,
        "hero_starting_stack": 35.8,
        "streets": [{"board": "Td5c7c", "actions": [
            {"position": "SB", "action": "R7.9", "size": 7.9},
            {"position": "HJ", "action": "R42.8", "size": 42.8, "allin": True},
            {"position": "SB", "action": "C", "size": 20.9, "allin": True}]}],
    })
    v = result.get("validation") or {}
    assert v.get("ok"), (
        f"repaired hand must validate clean, got hard={[h.get('code') for h in v.get('hard', [])]}"
    )
    assert ((v.get("user_warning")) == ("")), ("a hand graded ✅ after depth repair must not warn about a "
              "'contradiction / orphan call'")
    assert HARD_WARNING not in (v.get("user_warning") or ""), (
        "H3660 must not surface the hard 'orphan call' warning"
    )


def test_validator_parser_feedback_localizes_the_spot():
    """to_parser_feedback renders the failing street + repair hint for re-parse."""
    from src.hands.validator import to_parser_feedback
    r = validate_hand(_vhand(streets=[{"board": "2dQh4c", "actions": [
        {"position": "BB", "action": "X"}, {"position": "BB", "action": "C"}]}]))
    fb = to_parser_feedback(r)
    assert "2dQh4c" in fb, "feedback must name the street"
    assert "Call" in fb, "feedback must describe the orphan call"


def test_validator_hero_folded_but_plays_with_continuation_tokens_clean():
    """H2823: hero folded pre-flop but plays — even with 3-bet continuation tokens.

    `_reconcile_preflop_with_streets` bails when the line has continuation
    tokens (len != table size), so the participant model must independently
    trust that a hero who acts post-flop did not fold (else false ACT_AFTER_FOLD).
    """
    h = _vhand(
        players_at_table=7, hero_position="HJ", hero_hand="Ac4c",
        preflop_actions="F-F-F-R2.2-R7-F-F-F-C",  # raw folds HJ; has cont token
        streets=[
            {"board": "9sAd7s", "actions": [
                {"position": "HJ", "action": "X"},
                {"position": "CO", "action": "R8", "size": 8.0},
                {"position": "HJ", "action": "C", "size": 8.0}]},
            {"card": "2h", "actions": [
                {"position": "HJ", "action": "X"}, {"position": "CO", "action": "X"}]},
        ])
    r = validate_hand(h)
    assert r.ok, f"hero-plays-after-raw-fold false-positived: {_hard_codes(r)}"


def test_validator_unknown_hero_hand_is_not_a_card_error():
    """An 'XX' placeholder (hero folded pre-flop, cards unknown) is not BAD_CARD."""
    r = validate_hand(_vhand(hero_hand="XX", preflop_actions="F-F-F-F-F-R2.5-R12-F",
                             streets=[]))
    assert "BAD_CARD" not in _hard_codes(r), "unknown-hero placeholder wrongly flagged"


# Known triaged hands whose stored parse legitimately violates the rules — every
# one is a confirmed silent parse bug (position mislabel, duplicate card, orphan
# call, or dropped pre-flop seat). The deterministic corpus gate below asserts
# the validator flags nothing outside this set in committed snapshots. Live DB
# findings belong in scripts/validation_report.py, not the offline test suite.
KNOWN_VALIDATOR_FLAGS = {
    # ACT_AFTER_FOLD — a live player's action mislabeled onto a folded seat:
    "H2492", "H2496", "H2543", "H2548", "H2549", "H2630", "H2838",
    # DUP_CARD — the same card parsed into hero's hand and the board (impossible):
    "H2534", "H2551", "H2615", "H2626", "H2686", "H2849", "H3542",
    # ILLEGAL_CHECK — parser emitted a check while facing an outstanding bet:
    "H3544",
    # ORPHAN_CALL — a Call with no preceding bet on that street:
    "H2554", "H2565", "H2764", "H3485", "H3592",
    # PREFLOP_LEN — a pre-flop seat dropped from the action line:
    "H2527", "H2651", "H2835", "H3494", "H3623",
}


def test_validator_corpus_no_new_false_positives():
    """Committed snapshots guard validator behavior without a mutable DB."""

    snapshots = REPO_ROOT / "tests" / "snapshots"
    manifest = json.loads((snapshots / "manifest.json").read_text())
    assert manifest, "snapshot corpus must not be empty"
    flagged = {}
    checked = 0
    for entry in manifest:
        hand_id = entry["hand_id"]
        path = snapshots / hand_id / "expected.json"
        if not path.exists():
            continue
        checked += 1
        report = validate_hand(json.loads(path.read_text()))
        if not report.ok:
            flagged[hand_id] = sorted({issue.code for issue in report.hard})
    assert checked > 0, "snapshot corpus has no expected hands to validate"

    new_fps = {h: c for h, c in flagged.items() if h not in KNOWN_VALIDATOR_FLAGS}
    assert ((new_fps) == ({})), ("validator produced NEW false positives outside the triaged set — "
              "fix the participant model/aggression handling, do not just add them here")
