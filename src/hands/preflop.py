"""Replay position-ordered preflop tokens after the first orbit."""

from collections.abc import Iterator
from itertools import cycle

from src.hands.position_constants import POSITION_ORDERS


def seat_actions(tokens: list[str], npl: int) -> Iterator[tuple[str, str]]:
    """Continuation tokens cycle over first-round non-folders in seat order.

    Empty placeholders consume a seat without emitting an action.
    """
    order = POSITION_ORDERS.get(npl, POSITION_ORDERS[8])
    active = []
    for i, token in enumerate(tokens[:npl]):
        if not token:
            continue
        pos = order[i] if i < len(order) else f"P{i}"
        yield pos, token
        if token != "F":
            active.append(pos)
    for pos, token in zip(cycle(active), tokens[npl:]):
        if token:
            yield pos, token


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
