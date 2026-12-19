"""Resolve a live MTT chipEV drill against a reachable Hero decision."""
import logging

from src.gtow import api
from src.gtow.action_resolver import STREET_ORDER, resolve_actions_for_deviation
from src.gtow.solution_url import canonical_board_through_street
from src.hands.position_constants import POSITION_ORDERS
from src.hands.preflop import is_all_in, seat_actions
from src.solver.icm_modes import _parse_stacks, find_stacks
from src.solver.tree_policy import SINGLE_SIZE_GAMETYPE, match_single_stacks, supports_single_size

log = logging.getLogger(__name__)


def _participants(hand, street, idx):
    count = int(hand.get("players_at_table") or hand.get("num_players") or 8)
    seats = POSITION_ORDERS[count]
    hero = hand["hero_position"]
    known = hand.get("player_stacks") or [None] * count
    if len(known) != count:
        raise ValueError("Misaligned stacks")
    involved = {hero}
    values = list(known)
    prefix = []
    for pos, code in seat_actions(hand["preflop_actions"].split("-"), count):
        if street == "preflop" and pos == hero:
            if idx == 0:
                break
            idx -= 1
        prefix.append(code)
        if code != "F":
            involved.add(pos)
        if code.startswith("AI") and code[2:]:
            values[seats.index(pos)] = float(code[2:])
    stacks = [float(v) if v and p in involved else None for p, v in zip(seats, values)]
    if any(is_all_in(code) for code in prefix) and not stacks[seats.index(hero)]:
        stacks[seats.index(hero)] = float(hand["effective_bb"])
    return stacks, prefix


def _candidates(hand, stacks, prefix):
    unequal = len(set(filter(None, stacks))) > 1
    if not unequal:
        yield dict(hand, gametype="MTTGeneral", stacks="")

    excluded = set()
    if unequal:
        tree = match_single_stacks(dict(hand, solution_size="single", player_stacks=stacks))
        if tree:
            excluded.add(tree.stacks)
            yield dict(hand, gametype=tree.gametype, depth=tree.depth, stacks=tree.stacks)
    offset = 8 - len(stacks)
    targets = ([None] * offset + stacks)[-8:]
    if not any(targets):
        hero = POSITION_ORDERS[len(stacks)].index(hand["hero_position"]) + offset
        targets[hero] = float(hand["effective_bb"])
    line = "-".join((["F"] * offset + prefix)[max(0, -offset):])
    for _ in range(3):
        depth, distribution = find_stacks(
            SINGLE_SIZE_GAMETYPE, targets, line, unequal_only=True, excluded_stacks=excluded)
        excluded.add(distribution)
        yield dict(hand, gametype=SINGLE_SIZE_GAMETYPE, depth=float(depth), stacks=distribution)


def _verified(candidate, street, idx, prefix):
    node = resolve_actions_for_deviation(candidate, street, idx)
    board = canonical_board_through_street(candidate, street)
    if street == "preflop":
        offset = 8 - int(candidate.get("players_at_table") or 8)
        raw = (["F"] * offset + prefix)[max(0, -offset):]
        solved = list(seat_actions(node["preflop_actions"].split("-"), 8))
        depths = (_parse_stacks(node["stacks"].split("-")) if node["stacks"]
                  else [node["depth"] - .125] * 8)
        for token, (pos, code) in zip(raw, solved, strict=True):
            stack = depths[POSITION_ORDERS[8].index(pos)]
            jam = is_all_in(code) or (code.startswith("R") and float(code[1:]) == stack)
            if token != code and is_all_in(token) != jam:
                return None
    if len(board) != {"preflop": 0, "flop": 6, "turn": 8, "river": 10}[street]:
        return None
    solution = api.get_spot_solution(
        gametype=node["gametype"], stacks=node["stacks"], depth=node["depth"], board=board,
        **{f"{s}_actions": node[f"{s}_actions"] for s in STREET_ORDER})
    if (solution and solution.get("warning") != "ZERO_RANGE" and solution.get("action_solutions")
            and solution.get("game", {}).get("active_position") == node["hero_pos"]):
        return node
    return None


def chip_node(hand, street, idx):
    """Try the symmetric tree first when it can preserve the involved stack roles."""
    try:
        if not supports_single_size(hand):
            return None
        stacks, prefix = _participants(hand, street, idx)
        hand = dict(hand, players_at_table=len(stacks))
        for candidate in _candidates(hand, stacks, prefix):
            try:
                node = _verified(candidate, street, idx, prefix)
            except ValueError:
                continue
            if node:
                return node
    except Exception as exc:
        log.warning("chipEV practice node unavailable (%s)", type(exc).__name__)
    return None
