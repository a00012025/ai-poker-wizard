"""Additional verified ICM preflop nodes for a single live decision."""
import logging

from src.gtow import api
from src.hands.position_constants import POSITION_ORDERS
from src.hands.preflop import is_all_in, replay_actors
from src.solver.icm_modes import _parse_stacks, find_stacks

log = logging.getLogger(__name__)


def _candidates(hand, decision_idx, resolved):
    game = resolved["gametype"]
    if not game.startswith("MTTGeneral_ICM") or any(
        resolved.get(key) for key in ("flop_actions", "turn_actions", "river_actions")
    ):
        return
    original = _parse_stacks(resolved["stacks"].split("-"))
    seats = POSITION_ORDERS[len(original)]
    hero = resolved["hero_pos"]
    if hero != hand["hero_position"] or int(hand.get("players_at_table") or len(seats)) != len(seats):
        return

    line = resolved["preflop_actions"]
    codes = line.split("-") if line else []
    raw = hand["preflop_actions"].split("-")
    actors = replay_actors(raw, seats)
    stop = len(codes)
    if actors[stop] != hero or actors[:stop].count(hero) != decision_idx:
        return
    # The source solver may have approximated a short jam as a regular raise.
    # Never carry such a change in betting structure into a new exercise.
    numeric_jams = {}
    for i, (pos, token, code) in enumerate(zip(actors, raw, codes)):
        seat = seats.index(pos)
        if code.startswith("R") and not is_all_in(code) and float(code[1:]) == original[seat]:
            # GTOW also encodes a jam as R<stack excluding ante>.
            if not is_all_in(token) and token != code:
                return
            numeric_jams[i] = seat
            continue
        if is_all_in(token) != is_all_in(code):
            return
        if not is_all_in(token) and token != code and not (
            token.startswith("R") and code.startswith("R")
        ):
            return

    if len(set(original)) > 1:
        yield resolved

    involved = {hero, *(pos for pos, code in zip(actors, codes) if code != "F")}
    targets = [bb if pos in involved else None for pos, bb in zip(seats, original)]
    excluded = {resolved["stacks"]}
    for _ in range(4):
        try:
            depth, stacks = find_stacks(
                game, targets, line, unequal_only=True, excluded_stacks=excluded,
                target_average_bb=hand.get("average_stack_bb"),
            )
        except ValueError:
            break
        excluded.add(stacks)
        variant = _parse_stacks(stacks.split("-"))
        # Keep each participant close to the source depth, including the jammer.
        if any(bb and not 0.67 * bb <= actual <= 1.5 * bb for actual, bb in zip(variant, targets)):
            continue
        if any(i not in numeric_jams and code.startswith("R") and not is_all_in(code)
               and float(code[1:]) >= variant[seats.index(pos)]
               for i, (pos, code) in enumerate(zip(actors, codes))):
            continue
        actions = codes.copy()
        for index, seat in numeric_jams.items():
            actions[index] = f"R{variant[seat]:g}"
        yield dict(resolved, depth=depth, stacks=stacks, preflop_actions="-".join(actions))


def icm_nodes(hand: dict, decision_idx: int, resolved: dict) -> list[dict]:
    """Verify the original distribution and at most four asymmetric alternatives."""
    result = []
    try:
        for node in _candidates(hand, decision_idx, resolved):
            solution = api.get_spot_solution(
                gametype=node["gametype"], depth=node["depth"], stacks=node["stacks"],
                preflop_actions=node["preflop_actions"],
            )
            if (solution and solution.get("warning") != "ZERO_RANGE"
                    and solution.get("action_solutions")
                    and solution.get("game", {}).get("active_position") == node["hero_pos"]):
                result.append(node)
                if len(result) == 3:
                    break
    except Exception as exc:
        log.warning("ICM practice variants unavailable (%s)", type(exc).__name__)
    return result
