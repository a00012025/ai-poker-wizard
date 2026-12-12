"""Parse GGPoker hand history files into analyze_hand_full() input JSON.

Usage:
    python scripts/hh_parser.py 2026-02-17/
    python scripts/hh_parser.py 2026-02-17/file.txt
"""

import re
from itertools import zip_longest
from pathlib import Path

from src.hands.position_constants import POSITION_ORDERS


def _parse_amount(s: str) -> int:
    """Parse chip amount like '2,557' or '500' to int."""
    return int(s.replace(",", ""))


def _split_hands(text: str) -> list[str]:
    return [block for block in re.split(r"(?m)(?=^Poker Hand #)", text) if block.strip()]


def node_effectives(*, positions, pos_to_chips, preflop_actions_ordered,
                    hero_position, bb_size):
    """Per-hero-decision-node effective stacks (D1 semantics), exact from HH.

    open node   : min(hero, max stack of opponents live at hero's first action)
    facing node : min(hero, the facing aggressor's total commitment); for an
                  AI code the size IS the total (HH 'raises X to Y' all-in).
    Returns a list of {node, eff, depth} dicts (eff in bb, 1 decimal).
    """
    from src.gtow.api import nearest_depth
    hero = pos_to_chips.get(hero_position)
    if not hero or not bb_size:
        return []
    folded = set()
    hero_acted = False
    pending = None  # (code, pos)
    nodes = []
    for pos, code in preflop_actions_ordered:
        if pos == hero_position:
            if not hero_acted and code != "F":
                live = [pos_to_chips[p] for i, p in enumerate(positions)
                        if p != hero_position and p not in folded
                        and pos_to_chips.get(p)]
                eff = min(hero, max(live)) / bb_size if live else hero / bb_size
                nodes.append({"node": "open", "eff": round(eff, 1),
                              "depth": int(nearest_depth(eff))})
            elif hero_acted and pending is not None:
                a_code, a_pos = pending
                if a_code.startswith("AI") and len(a_code) > 2:
                    total_bb = float(a_code[2:])
                else:
                    total_bb = (pos_to_chips.get(a_pos) or 0) / bb_size
                if total_bb > 0:
                    eff = min(hero / bb_size, total_bb)
                    nodes.append({
                        "node": ("facing_allin" if a_code.startswith("AI")
                                 else "facing_raise"),
                        "eff": round(eff, 1), "depth": int(nearest_depth(eff)),
                    })
                pending = None
            hero_acted = True
        else:
            if code == "F":
                folded.add(pos)
            elif hero_acted and (code.startswith("R") or code.startswith("AI")):
                pending = (code, pos)
    return nodes


def _action(text, bb, preflop):
    if text in ("checks", "folds") or text.startswith("calls"):
        code = "X" if text == "checks" else "F" if text == "folds" else "C"
        return code if preflop else {"action": code}

    allin = "all-in" in text
    if "raises" in text:
        match = re.search(r"to ([\d,]+)", text)
    elif preflop and allin:
        match = re.search(r"([\d,]+)", text)
    elif not preflop and text.startswith("bets"):
        match = re.search(r"bets ([\d,]+)", text)
    else:
        return None

    if not match:
        if not allin:
            return None
        return "AI" if preflop else {"action": "AI"}
    size = round(_parse_amount(match[1]) / bb, 1)
    if preflop:
        return f"AI{size}" if allin else f"R{size}"
    return {"action": "AI" if allin else f"R{size}", "size": size}


def _rounds(lines, names, bb):
    """GG uses the first bracket for the flop and the second for later cards."""
    preflop = []
    streets = {}
    section = None
    for line in lines:
        line = line.strip()
        if line.startswith("*** "):
            section = line.split(" ***", 1)[0][4:].lower()
            if section in ("flop", "turn", "river"):
                groups = re.findall(r"\[(.+?)\]", line)
                index = 0 if section == "flop" else 1
                card = groups[index].replace(" ", "") if index < len(groups) else None
                key = "board" if section == "flop" else "card"
                streets[section] = {key: card, "actions": []}
            continue
        if section != "hole cards" and section not in streets:
            continue
        name, _, text = line.partition(": ")
        pos = names.get(name.strip())
        if not pos or text.startswith(("shows ", "mucks ", "posts ")):
            continue
        action = _action(text.strip(), bb, section == "hole cards")
        if not action:
            continue
        if section == "hole cards":
            preflop.append((pos, action))
        else:
            streets[section]["actions"].append({"position": pos, **action})
    return preflop, streets


def _ordered_actions(actions, positions):
    """Order each betting round by seat, skipping players no longer acting."""
    by_position = {p: [] for p in positions}
    for pos, code in actions:
        by_position[pos].append(code)
    return [code for turn in zip_longest(*by_position.values()) for code in turn if code]


def parse_hand(text: str, include_folds: bool = False) -> dict | None:
    """Parse a GG history, omitting walks and optionally preflop folds."""
    lines = text.strip().splitlines()
    if len(lines) < 5:
        return None
    level = re.search(r"Level\d+\([\d,]+/([\d,]+)(?:\([\d,]+\))?\)", lines[0])
    button = re.search(r"Seat #(\d+) is the button", lines[1])
    hole = re.search(r"(?m)^Dealt to Hero \[\s*(\S+)\s+(\S+)\s*\]", text)
    if not level or not button or not hole:
        return None
    bb = _parse_amount(level[1])
    table = re.search(r"(\d+)-max", lines[1])
    capacity = int(table[1]) if table else 8
    seats = {}
    for line in lines[2:]:
        if not line.startswith("Seat "):
            break
        seat = re.match(r"Seat (\d+): (.+?) \(([\d,]+) in chips\)", line)
        if seat:
            seats[int(seat[1])] = (seat[2], _parse_amount(seat[3]))
    positions = POSITION_ORDERS.get(len(seats))
    if not positions:
        return None

    # Heads-up the button is SB. Otherwise start the clockwise walk at BTN.
    offset = positions.index("BTN") if len(seats) > 2 else 0
    clockwise = sorted(seats, key=lambda seat: (seat - int(button[1])) % capacity)
    antes = {
        name.strip(): _parse_amount(amount)
        for name, amount in re.findall(r"(?m)^(.+?): posts the ante ([\d,]+)(?: and is all-in)?\r?$", text)
    }
    names, chips = {}, {}
    for seat, pos in zip(clockwise, positions[offset:] + positions[:offset]):
        name, amount = seats[seat]
        names[name] = pos
        chips[pos] = max(0, amount - antes.get(name, 0))
    hero = names.get("Hero")
    if not hero:
        return None

    actions, rounds = _rounds(lines, names, bb)
    first = next((code for pos, code in actions if pos == hero), None)
    has_flop = rounds.get("flop", {}).get("board")
    if (first == "F" and not include_folds) or (first is None and not has_flop):
        return None

    # A partial-ante all-in seat can be absent from the action stream.
    # Once a flop is dealt, exclude anyone that folded on a later preflop round.
    if has_flop:
        live = set(positions) - {p for p, code in actions if code == "F"}
    else:
        live = set(positions[positions.index(hero):])
        for pos, code in actions:
            if pos == hero:
                break
            if code != "F":
                live.add(pos)
    effective = min(chips[p] for p in live | {hero}) / bb
    hand_id = re.search(r"#(TM\d+)", lines[0])
    tournament = re.search(r"Tournament #(\d+)", lines[0])
    result = {
        "hand_id": hand_id[1] if hand_id else "unknown",
        "tournament_id": tournament[1] if tournament else "",
        "table_size": capacity,
        "num_players": len(seats),
        "gametype": "MTTGeneral",
        "effective_bb": round(effective, 1),
        "hero_position": hero,
        "hero_hand": hole[1] + hole[2],
        "preflop_actions": "-".join(_ordered_actions(actions, positions)),
        "stacks_bb": [round(chips[pos] / bb, 1) for pos in positions],
        "avg_stack_chips": round(sum(chips.values()) / len(seats), 1),
        "hero_chips": chips[hero],
        "node_effective_bb": node_effectives(
            positions=positions, pos_to_chips=chips, preflop_actions_ordered=actions,
            hero_position=hero, bb_size=bb,
        ),
    }
    streets = []
    for name in ("flop", "turn", "river"):
        if not rounds.get(name, {}).get("actions"):
            break
        streets.append(rounds[name])
    if streets:
        result["streets"] = streets
    return result


def parse_file(filepath: str | Path, include_folds: bool = False) -> list[dict]:
    """Parse all hands from a single HH file. Returns list of parsed hand dicts."""
    filepath = Path(filepath)
    text = filepath.read_text(encoding="utf-8")
    blocks = _split_hands(text)

    results = []
    for block in blocks:
        parsed = parse_hand(block, include_folds=include_folds)
        if parsed:
            parsed["file"] = filepath.name
            results.append(parsed)
    return results


def parse_directory(dirpath: str | Path, include_folds: bool = False) -> list[dict]:
    """Parse all .txt HH files in a directory. Returns list of parsed hand dicts."""
    dirpath = Path(dirpath)
    all_hands = []
    for filepath in sorted(dirpath.glob("*.txt")):
        hands = parse_file(filepath, include_folds=include_folds)
        all_hands.extend(hands)
    return all_hands
