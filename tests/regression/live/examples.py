from datetime import datetime, timezone
from unittest.mock import Mock

from src.live.cards import repair_card_literals_from_block
from src.live.decisions import build_hand_rows
from src.live.parser import LiveTokenizedHand


def _street(cards, *actions):
    """Build one parsed street, including the numeric amount of each raise or shove."""
    plays = []
    for position, code in actions:
        play = {"position": position, "action": code}
        if code.startswith(("R", "AI")):
            play["size"] = float(code.lstrip("RAI"))
        plays.append(play)
    key = "board" if len(cards) == 6 else "card"
    return {key: cards, "actions": plays}


_LIVE_HAND1 = {   # Qd7d BB defends vs UTG+1 open 50bb; flop x-x; turn b3 c; river x b7 f
    "players_at_table": 8, "effective_bb": 50,
    "hero_position": "BB", "hero_hand": "Qd7d",
    "preflop_actions": "F-R2-F-F-F-F-F-C",
    "streets": [
        _street("Jd5d5h", ("BB", "X"), ("UTG+1", "X")),
        _street("2s", ("BB", "R3"), ("UTG+1", "C")),
        _street("9h", ("BB", "X"), ("UTG+1", "R7"), ("BB", "F")),
    ],
}


def _repair_cards(raw, hero, *boards):
    streets = [
        {"board" if i == 0 else "card": board, "actions": []}
        for i, board in enumerate(boards)
    ]
    return repair_card_literals_from_block(raw, {"hero_hand": hero, "streets": streets})


def _tokenizer(payload):
    client = Mock()
    client.responses.parse.return_value.output_parsed = LiveTokenizedHand.model_validate(payload)
    return client


def _mk_hand(idx, sev="✅", repaired=False, failed=False):
    if failed:
        return {"idx": idx, "ok": False, "error": "validation_failed",
                "refusal": [], "validation_hard": ["這條線不能重播成合法牌局"],
                "raw": "Eff 35bb ...", "decisions": [], "repairs": []}
    ev = {"✅": None, "⚠️": 0.15, "❌": 0.5}[sev]
    decs = ([] if ev is None else [{
        "street": "flop", "idx": 0, "leaf": "l", "ev_loss": ev,
        "severity": sev, "taken": "C", "best": "F", "taken_label": "Call",
        "best_label": "Fold", "gto_freq": 1.0, "ungraded_reason": None,
        "discarded": False, "limp_origin": False, "depth_escalated": None}])
    return {"idx": idx, "ok": True, "hand_id": f"live:x:{idx}",
            "echo": "CO A7s 30bb · ...", "repairs": (["x"] if repaired else []),
            "review_url": "https://app.gtowizard.com/solutions?x", "decisions": decs,
            "hand_row": {"hero_hand": "A7s", "position": "CO",
                         "preflop_depth_bb": 30.0, "pot_type": "single_raised"}}


def _mk_result(n):
    hands = [_mk_hand(i + 1) for i in range(n)]
    return {"totals": {"hands": n, "decisions": n, "graded": n, "mistakes": 0,
                       "parse_failed": 0}, "queue": [], "hands": hands}


def _resend_dec_row(hand_id="new-hand", ev=0.0, excluded=False):
    return {
        "gtow_hand_id": hand_id, "street": "flop", "decision_idx": 0,
        "spot_category": "flop", "spot_leaf": "flop:test",
        "ev_loss_bb": ev, "excluded": excluded, "discarded": False,
        "limp_origin": False, "approx_flags": [], "spot_keys": [],
    }


def move(action, actor=None, **details):
    """One tokenizer result, keeping an omitted actor distinct from HERO."""
    if actor is not None:
        details["actor"] = actor
    return {"action": action, **details}


def lexical_hand(depth, position, cards, preflop, *streets):
    return {
        "effective_bb": depth, "hero_position": position, "hero_hand": cards,
        "preflop_actions": preflop,
        "streets": [{"board_text": board, "actions": moves} for board, moves in streets],
    }


def parsed_hand(depth, hero, cards, line, *streets, **extra):
    return {
        "players_at_table": 8, "effective_bb": depth, "hero_position": hero,
        "hero_hand": cards, "preflop_actions": line, "streets": list(streets), **extra,
    }


def ledger_rows(hand, deviations=None, *, raw="raw", history=None):
    played = datetime(2026, 7, 10, 12, tzinfo=timezone.utc)
    return build_hand_rows(hand, "live:example", played, raw, deviations or {}, history)
