"""Replay position-ordered preflop tokens after the first orbit."""

from collections.abc import Iterator

from src.hands.position_constants import POSITION_ORDERS


def is_all_in(code):
    return code == "RAI" or code.startswith("AI")


def continuation_turns(parts, players, *, skip_shoves=False):
    """Yield token index, actor and seats still in the hand, including the next turn.

    Explicit solver lines rotate through non-folders. For omitted decisions and
    hand histories, only players who still have chips can owe a response.
    """
    if len(parts) < players:
        return

    def finished(code):
        return code in ("F", "") or (skip_shoves and is_all_in(code))

    seats = [i for i, code in enumerate(parts[:players]) if not finished(code)]
    cursor = 0
    for index in range(players, len(parts) + 1):
        if not seats:
            break
        cursor %= len(seats)
        yield index, seats[cursor], tuple(seats)
        if index == len(parts):
            break
        if parts[index] == "F" or (skip_shoves and is_all_in(parts[index])):
            seats.pop(cursor)
        else:
            cursor += 1


def replay_actors(tokens: list[str], positions: list[str]) -> list[str]:
    """Attribute the opening orbit and later rounds to seats still in the pot."""
    actors = positions[:len(tokens)]
    for index, seat, _ in continuation_turns(tokens, len(positions)):
        if index == len(tokens):
            break
        actors.append(positions[seat])
    return actors


def seat_actions(tokens: list[str], npl: int) -> Iterator[tuple[str, str]]:
    """Empty placeholders consume a seat without emitting an action."""
    order = POSITION_ORDERS.get(npl, POSITION_ORDERS[8])
    for actor, token in zip(replay_actors(tokens, order), tokens):
        if token:
            yield actor, token


def collapse_callers(line, positions, hero, *, villain=None):
    """Keep both heads-up players and all raisers, including short shoves.

    With no designated villain, collapse only callers who later folded (H3480).
    """
    tokens = [t for t in (line or "").split("-") if t]
    actions = list(zip(replay_actors(tokens, positions), tokens))
    callers = {p for p, code in actions if code == "C"}
    raisers = {p for p, code in actions if code.startswith(("R", "AI"))}
    dropped = callers - raisers - {hero, villain}
    if villain is None:
        dropped &= {p for p, last in dict(actions).items() if last == "F"}
    if not dropped:
        return line
    return "-".join("F" if p in dropped else code for i, (p, code) in enumerate(actions)
                    if i < len(positions) or p not in dropped)


def effective_stack(positions, hero, actions, stacks, has_flop):
    """Use live stacks at the flop or, without one, at Hero's first decision."""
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
    return min(stacks[p] for p in live | {hero})
