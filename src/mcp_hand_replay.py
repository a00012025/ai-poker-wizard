"""Offline hand replay and decision contexts for the post-session MCP.

Use the same lexical parser/replayer as the existing live CLI, but never
invoke its provider parser or grading/ingest paths from the public sidecar.
"""
from __future__ import annotations

import math
import re
from dataclasses import asdict

from hand_validator import validate_hand
from live_flow import (
    _lex_action, _replay_and_lock_live_tokens, _replay_preflop,
    _tokenize_standard_live_block, split_batch,
)
from position_constants import POSITION_ORDERS

STREETS = ("preflop", "flop", "turn", "river")
SIZED = re.compile(r"(R|B|AI)([0-9]+(?:\.[0-9]+)?)")
PERCENT = re.compile(r"(R|B)([0-9]+(?:\.[0-9]+)?)%")
CARD = re.compile(r"[2-9TJQKA][cdhs]")


def parse_standard(text: str) -> dict:
    if len(split_batch(text)) != 1:
        raise ValueError("specify one completed hand")
    lexical = _tokenize_standard_live_block(text)
    if lexical is None:
        raise ValueError("use standard live shorthand or submit structured hand_json")
    result = _replay_and_lock_live_tokens(text, lexical)
    if result.get("_refused"):
        raise ValueError("; ".join(result["_refused"]))
    return result


def _preflop_events(hand, order, depth, hero):
    supplied = hand.get("preflop_events")
    if supplied is None and hand.get("_parse_trace"):
        supplied = [{"position": row["actor"], "action": row["action"]}
                    for row in hand["_parse_trace"] if row["street"] == "preflop"]
    tokens = (hand.get("preflop_actions") or "").split("-")
    if supplied is None:
        if len(tokens) > len(order) or not hand.get("preflop_actions"):
            raise ValueError("structured preflop continuations require explicit preflop_events")
        supplied = [{"position": pos, "action": code}
                    for pos, code in zip(order, tokens) if code]
    if not 1 <= len(supplied) <= 64:
        raise ValueError("invalid preflop event count")
    lexical = []
    for item in supplied:
        if item["position"] not in order or not re.fullmatch(r"(?:[FCX]|AI|(?:R|AI)\d+(?:\.\d+)?)", item["action"]):
            raise ValueError("invalid preflop position/action")
        lexical.append(_lex_action(item["action"], actor=item["position"], postflop_aggression=True))
    line, state = _replay_preflop(lexical, hero, depth, order, reaches_postflop=bool(hand.get("streets")))
    return line, state


def replay_decisions(hand: dict, ante_total: float, sb_bb: float) -> tuple[list[dict], list[dict], str]:
    order = POSITION_ORDERS[hand["players_at_table"]]
    hero = hand["hero_position"]
    depth = float(hand["effective_bb"])
    if hero not in order or not math.isfinite(depth) or not 0 < depth <= 10000:
        raise ValueError("invalid hero position or effective depth")
    hole_cards = hand["hero_hand"]
    cards = CARD.findall(hole_cards)
    if not (len(cards) == 2 and len(set(cards)) == 2 and "".join(cards) == hole_cards) and (
        not re.fullmatch(r"(?:([2-9TJQKA])\1|[2-9TJQKA][2-9TJQKA][so])", hole_cards)
        or (len(hole_cards) == 3 and hole_cards[0] == hole_cards[1])
    ):
        raise ValueError("invalid Hero hand")
    streets = hand.get("streets") or []
    if len(streets) > 3 or any(len(street.get("actions") or []) > 40 for street in streets):
        raise ValueError("too many streets or actions")
    preflop, pre_state = _preflop_events(hand, order, depth, hero)
    hand = {**hand, "preflop_actions": preflop}
    validation = validate_hand(hand, participants={"folded_preflop": set(order) - pre_state["active"]})
    issues = [asdict(issue) for issue in validation.hard + validation.soft]
    if not validation.ok:
        return [], issues, preflop
    replay_streets = [[{"position": row["actor"], "action": row["action"]}
                      for row in pre_state["trace"]]] + [street.get("actions", []) for street in streets]
    active = set(order)
    pot = ante_total + sb_bb + 1
    boards = ""
    out = []
    lines = {name: [] for name in STREETS}
    for si, actions in enumerate(replay_streets):
        name = STREETS[si]
        if si:
            boards += (streets[si - 1].get("board") if si == 1 else streets[si - 1].get("card")) or ""
            if len(boards) != (si + 2) * 2:
                raise ValueError("missing cumulative board cards")
        investments = {"SB": sb_bb, "BB": 1} if si == 0 else {}
        outstanding = 1.0 if si == 0 else 0.0
        index = 0
        for act in actions:
            position, code = act["position"], act["action"]
            if position not in active:
                raise ValueError("folded or unknown player acted")
            previous = investments.get(position, 0.0)
            to_call = None if outstanding is None else max(0.0, outstanding - previous)
            if position == hero:
                index += 1
                out.append({"street": name, "decision_index": index, "actor": hero, "board": boards,
                            "players_in_pot": len(active), "taken": code, "pot_before_bb": pot,
                            "to_call_bb": to_call, "outstanding_bb": outstanding,
                            "action_prefixes": {key: "-".join(value) for key, value in lines.items()}})
            lines[name].append(code)
            if code == "F":
                active.remove(position)
            elif code == "C":
                pot = pot + to_call if pot is not None and to_call is not None else None
                if outstanding is not None:
                    investments[position] = outstanding
            elif code != "X":
                sized = SIZED.fullmatch(code)
                target = float(sized.group(2)) if sized else None
                if target is None and code == "AI":
                    target = None  # effective depth does not identify this actor's remaining stack
                fraction = PERCENT.fullmatch(code)
                if fraction and pot is not None and to_call is not None:
                    target = outstanding + (pot + to_call) * float(fraction.group(2)) / 100
                if target is not None and (not math.isfinite(target) or not 0 < target <= 10000):
                    raise ValueError("invalid bet amount")
                if target is not None and outstanding is not None and target <= outstanding and not code.startswith("AI"):
                    raise ValueError("raise needs to increase the outstanding bet")
                pot = pot + target - previous if pot is not None and target is not None else None
                outstanding = max(outstanding, target) if outstanding is not None and target is not None else None
                if target is not None:
                    investments[position] = target
    return out, issues, preflop
