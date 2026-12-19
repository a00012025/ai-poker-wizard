"""Rank live decision families, preserving the exact node of each drill."""
from __future__ import annotations

import json
import logging
from collections import defaultdict

from src.hands.preflop import is_all_in, seat_actions
from src.ledger.action_bias import LOSSY_MIN_BB
from src.ledger.spot_taxonomy import street_seq, walk_spots_from_parsed
from src.live.grading import training_hand_for_postflop
from src.training.queue_feed import live_promotion_decision

log = logging.getLogger(__name__)

LIVE_TOPIC_LIMIT = 3


def _role_line(actions, hero):
    """Replace seats by roles, retaining re-actions by the original raiser or callers."""
    players = {hero: "Hero"}
    roles = []
    for pos, code in actions:
        if code == "F" and pos not in players:
            continue
        actor = players.setdefault(pos, f"V{len(players)}")
        roles.append((actor, "AI" if is_all_in(code) else code[0]))
    return tuple(roles)


def _preflop_label(category, roles):
    if roles[:3] == (("V1", "R"), ("Hero", "C"), ("V2", "R")) and len(roles) == 4:
        actor, response = roles[-1]
        if actor == "V1":
            action = {"F": "Fold", "C": "Call", "R": "4bet", "AI": "All-in"}[response]
            return f"跟注後面對 Squeeze · 原開池者 {action}"
    if roles == (("Hero", "R"), ("V1", "R")):
        return "開池後面對 3bet"
    if roles == (("Hero", "R"), ("V1", "AI")):
        return "開池後面對 All-in"
    if not roles:
        return "翻前首次開池"
    return category + " · " + " → ".join(f"{actor} {code}" for actor, code in roles)


def _line(dec):
    hand = dec["parsed_json"]
    if isinstance(hand, str):
        hand = json.loads(hand)
    street, idx = dec["street"], dec["decision_idx"]
    if street != "preflop":
        hand = training_hand_for_postflop(hand)
    node = next((s for s in walk_spots_from_parsed(hand)
                 if s["street"] == street and s["decision_idx"] == idx), None)
    if not node or node.get("discarded"):
        return None
    hero = hand["hero_position"]
    seats = hand.get("players_at_table") or hand.get("num_players") or 8
    tokens = [t for t in hand["preflop_actions"].split("-") if t]
    pre = list(seat_actions(tokens, seats))
    if street == "preflop":
        pre = pre[:len(node["acts_before"])]
    roles = _role_line(pre, hero)
    flags = dec.get("approx_flags") or []
    icm = (street == "preflop" and dec.get("strategy_context") == "icm"
           and "icm_unavailable_chipev" not in flags)
    mode = "ICM（近似）" if icm else "chipEV"
    depth = hand.get("effective_bb") or dec.get("played_depth_bb")
    parts = [f"{float(depth):g}bb"]
    if icm and hand.get("players_remaining_percent") is not None:
        parts.append(f"剩 {hand['players_remaining_percent']}%")
    if "icm_unavailable_chipev" in flags:
        parts.append("ICM 無解，採 chipEV")
    if dec.get("strategy_context") == "icm_postflop_chipev":
        parts.append("ICM 翻後採 chipEV")
    entered = set()
    for pos, code in pre:
        if code != "F" or pos in entered:
            parts.append(f"{pos} {code}")
            entered.add(pos)
    if street == "preflop":
        topic = _preflop_label(node["category"], roles)
    else:
        sequences = []
        for name, run in zip(("flop", "turn", "river"), hand["streets"]):
            parts.append(run.get("board") or run.get("card") or run.get("cards"))
            actions = run["actions"]
            if name == street:
                actions = actions[:len(node["acts_before"])]
            for act in actions:
                code = act["action"]
                if code in ("R", "B", "AI") and act.get("size") is not None:
                    code += str(act["size"])
                parts.append(f"{act['position']} {code}")
            if name == street:
                seq = street_seq([(a["position"], a["action"]) for a in node["acts_before"]])
                sequences.append(seq)
                break
            sequences.append(node[f"{name}_seq"] or "-")
        aggressor = next((p for p, c in reversed(pre) if c.startswith(("R", "AI"))), None)
        role = "主動加注" if hero == aggressor else "跟注"
        topic = (f"{node['pot_type']} {role} {node['ip_oop']} · {street.title()} "
                 + " / ".join(sequences))
    parts.append(f"{hero} ?")
    label = " → ".join(parts)
    key = (seats, tuple(pre), label, dec.get("gametype"), dec.get("solver_depth_bb"),
           tuple(hand.get("player_stacks") or ()), hand.get("average_stack_bb"), hand.get("phase"))
    return (icm, node["category"], roles, f"{mode} · {topic}"), key, label


def group_live_lines(decisions):
    """Rank up to three chipEV themes and one independent ICM theme in the supplied window."""
    families = defaultdict(dict)
    seen = set()
    for d in decisions:
        if (d.get("source", "live") != "live"
                or any(d.get(k) for k in ("excluded", "discarded", "limp_origin"))
                or float(d.get("confidence") or 0) < .8
                or float(d.get("ev_loss_bb") or 0) < LOSSY_MIN_BB):
            continue
        identity = (d["gtow_hand_id"], d["street"], d["decision_idx"])
        if identity in seen:
            continue
        try:
            line = _line(d)
        except (KeyError, ValueError, TypeError, AttributeError, IndexError) as exc:
            log.warning("Cannot replay live decision %s (%s)", identity, type(exc).__name__)
            continue
        if not line:
            log.warning("No replayable live decision at %s", identity)
            continue
        seen.add(identity)
        family, key, label = line
        item = families[family].setdefault(key, {"label": label, "decisions": []})
        item["decisions"].append(d)

    topics = []
    icm_topics = []
    for (icm, _, _, title), lines in families.items():
        losses = []
        for line in lines.values():
            values = [float(d["ev_loss_bb"]) for d in line["decisions"]]
            line["total_ev_loss_bb"] = round(sum(values), 4)
            losses.extend(values)
        total = round(sum(losses), 4)
        if icm or live_promotion_decision(False, len(losses), total, max(losses)) == "insert":
            if icm and len(losses) == 1:
                title += "（單手複習）"
            target = icm_topics if icm else topics
            target.append({"label": title, "total_ev_loss_bb": total, "n": len(losses),
                           "lines": sorted(lines.values(), key=lambda x: -x["total_ev_loss_bb"])})
    selected = sorted(topics, key=lambda x: -x["total_ev_loss_bb"])[:LIVE_TOPIC_LIMIT]
    if icm_topics:
        selected.append(max(icm_topics, key=lambda x: x["total_ev_loss_bb"]))
    return selected
