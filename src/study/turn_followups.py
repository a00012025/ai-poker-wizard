"""Prove both decisions on 9c from the exact published flop action and ranges."""

from collections import defaultdict
from dataclasses import dataclass
from decimal import InvalidOperation
from math import fsum, nextafter

from src.solver.strategy import _COMBO_INDEX, _get_board_cards
from src.study.deals import _point as verify_deal
from src.study.equity import DISPLAY_REACH, _legal_combos
from src.study.family_points import TURN_ZERO_REACH, Point, _action, verify_point
from src.study.flops import family
from src.study.priced_replies import (
    _candidates,
    _money,
    _path,
    _source_ids,
    _verify_menu,
    _weights,
    opening_pairs,
    verify_reply,
)

TIERS = ("first", "core", "kings")
FLOPS = ("Ad6s2h", "7d6c5c")
KINGS = ("Ks7d2h", "Ks7s2s")

# For each board, the largest joint branch among non-all-in bets, measured
# before the caller acts. Include the OOP check when the IP player bets.
_CORE = {
    "c20-BTN": ("X-R3", "R1.8"),
    "c30-BTN": ("X-R3.15", "R1.9"),
    "c50-BTN": ("X-R2", "X-R3.35"),
    "c30-LJ": ("X-R1.15", "R1.9"),
    "c30-BB3": ("R4.5", "R4.5"),
    "c30-SB": ("R4", "X-R4"),
    "f80-co-btn": ("R4.45", "R11.1"),
    "f80-lj-sb": ("X-R4.6", "X-R4.6"),
    "limp": ("R1", "X-R2"),
    "iso": ("X-R2", "R6"),
    "hj": ("X-R1.35", "X-R2.2"),
    "hj3": ("X-R1.5", "X-R3.8"),
}
# The first wave must also preserve the older controlled-price comparisons.
# A bet and a bet after a check remain different even at the same price.
_FIRST = {
    "c30-BB3": ("R4.5", "X-R4.5"),
    "c30-SB": ("R2", "X-R2"),
    "c20-BTN": ("X-R1.8",),
    "c30-BTN": ("X-R1.9",),
    "c50-BTN": ("X-R2",),
    "c30-LJ": ("X-R1.9",),
}


@dataclass(frozen=True)
class Route:
    label: str
    board: str
    flop: str


def _routes():
    for label in ("f80-co-btn", "f80-lj-sb"):
        for board, price in zip(FLOPS, _CORE[label], strict=True):
            yield "first", Route(label, board, price + "-C")
    for label, prices in _FIRST.items():
        for board in FLOPS:
            for price in prices:
                yield "first", Route(label, board, price + "-C")
    for board in KINGS:
        yield "first", Route("c30-BTN", board, "X-R1.9-C")
        yield "first", Route("c30-BTN", board, "X-X")
    for board in reversed(FLOPS):
        for label in _CORE:
            yield "first", Route(label, board, "X-X")
    for label, prices in _CORE.items():
        for board, price in zip(FLOPS, prices, strict=True):
            yield "core", Route(label, board, price + "-C")
            yield "core", Route(label, board, "X-X")
    for label, price in (("c30-BTN", "1.15"), ("c20-BTN", "1.1"), ("c50-BTN", "1.2")):
        for board in KINGS:
            yield "kings", Route(label, board, "X-X")
            yield "kings", Route(label, board, f"X-R{price}-C")
            if label == "c30-BTN":
                yield "kings", Route(label, board, "X-R1.9-C")


def routes(*, tiers=(), lines=(), boards=(), branch=None):
    if (
        set(tiers) - set(TIERS)
        or set(lines) - _CORE.keys()
        or set(boards) - set(FLOPS + KINGS)
        or branch not in (None, "call", "xx")
    ):
        raise ValueError("Unknown turn follow-up selector")
    selected = dict.fromkeys(
        r
        for t, r in _routes()
        if (not tiers or t in tiers)
        and (not lines or r.label in lines)
        and (not boards or r.board in boards)
        and (not branch or (branch == "xx") == (r.flop == "X-X"))
    )
    if not selected:
        raise ValueError("No matching turn follow-ups")
    return list(selected)


@dataclass(frozen=True)
class State:
    key: str
    actor: str
    status: str
    flop_weight: float
    boundary: str = ""


def _physical(raw):
    if raw.get("hand_solve") or raw.get("hands_locked"):
        raise ValueError("Expected a library solution")
    blocked = _get_board_cards(raw["game"]["board"])
    for seat in raw["players_info"]:
        for (a, b), w in zip(_COMBO_INDEX, seat["range"], strict=True):
            if (a in blocked or b in blocked) and w != 0:
                raise ValueError(f"Blocked holding {a}{b}")


def _ranges(raw, board, code=None):
    """All surviving physical hands, including those omitted from display."""
    result = {}
    for seat in raw["players_info"]:
        pos = seat["player"]["position"]
        condition = code and pos == raw["game"]["active_position"]
        strategy = _action(raw, code)["strategy"] if condition else None
        weights = {}
        for i, hand, reach, _ in _legal_combos(seat, board):
            value = reach * strategy[i] if condition else reach
            if value:
                weights[hand] = value
        result[pos] = weights
    return result


def _boundary(ranges):
    return " ".join(
        f"{pos}[<0.005:{sum(v < DISPLAY_REACH for v in ws.values())},"
        f"=0.005:{sum(v == DISPLAY_REACH for v in ws.values())}]"
        for pos, ws in ranges.items()
    )


def _availability(ranges, actor):
    against = next(hands for seat, hands in ranges.items() if seat != actor)
    status = "unreachable"
    for hand, reach in ranges[actor].items():
        if not any(
            hand[:2] not in other and hand[2:] not in other for other in against
        ):
            continue
        # Allow a one-ULP product error only in the pre-fetch projection.
        # verify_point applies the unmodified cutoff to the actual solution.
        if reach >= nextafter(DISPLAY_REACH, 0):
            return ""
        status = "thin"
    return status


def _same_monotone_deal(origin, code, current):
    # Ks7s2s fixes spades. Filter the turn blocker before renaming. A 9h
    # branch becomes 9c in two ways. 30bb swaps clubs and hearts (AcTs),
    # 50bb cycles all three off suits (Qh7d). Never choose by hand or seat.
    expected = _ranges(origin, "Ks7s2s9h", code)
    caller = origin["game"]["active_position"] if code == "C" else None
    return expected.keys() == current.keys() and any(
        _same_ranges(expected, current, str.maketrans("chd", order), caller)
        for order in ("hcd", "dch")
    )


def _same_ranges(expected, current, swap, caller):
    for seat, hands in expected.items():
        renamed = {
            frozenset((k[:2].translate(swap), k[2:].translate(swap))): value
            for k, value in hands.items()
        }
        after = {frozenset((k[:2], k[2:])): v for k, v in current[seat].items()}
        if seat == caller:
            # Only the last caller's range was multiplied by an independently
            # quantised call rate. Keep the other seat exact under the same map.
            try:
                _verify_weights(seat, renamed, after)
            except ValueError:
                return False
        elif renamed.keys() != after.keys() or any(
            abs(renamed[k] - v) > 1e-12 for k, v in after.items()
        ):
            return False
    return True


def _verify_crossing(expected, current, *, origin=None, code=None):
    if (
        origin
        and origin["game"]["board"] == "Ks7s2s"
        and _same_monotone_deal(origin, code, current)
    ):
        return
    for seat, before in expected.items():
        _verify_weights(seat, before, current[seat])


def _verify_weights(seat, before, after):
    # Flop strategies are independently quantised. Replaying 21 established
    # turns gives max |delta| 0.000632, relative error 0.00310, and seat L1
    # drift 0.000126. Never renormalise or replace a returned hand weight.
    if after.keys() - before.keys():
        raise ValueError(f"New turn holding for {seat}")
    deltas = []
    for hand, predicted in before.items():
        observed = after.get(hand, 0)
        delta = abs(observed - predicted)
        if (not observed and predicted > TURN_ZERO_REACH) or (
            observed and delta > min(0.001, 0.004 * predicted)
        ):
            raise ValueError(f"Wrong turn reach for {seat} {hand}")
        deltas.append(delta)
    if fsum(deltas) > 0.0005 * fsum(before.values()):
        raise ValueError(f"Excess aggregate turn drift at {seat}")


def _turn_point(base, paths, route, parent_id, previous, oop, ip, checked):
    pre = previous["line"][0]
    board = route.board + "9c"
    price = 0 if checked or route.flop == "X-X" else route.flop.split("-")[-2][1:]
    node = {k: previous[k] for k in ("mode", "gametype", "depth")}
    node.update(
        board=board,
        street="turn",
        parent=parent_id,
        actor=ip if checked else oop,
        pot=float(_money(previous["pot"]) + _money(price)),
        line=[pre, route.flop, "X" if checked else ""],
        equity={oop: None, ip: None},
    )
    existing = paths.get(_path(node))
    key = existing or parent_id + ("-X" if checked else "-" + route.flop[-1] + "-9c")
    if existing:
        current = base[key]
        if (
            any(current[k] != v for k, v in node.items() if k != "equity")
            or current["equity"].keys() != node["equity"].keys()
        ):
            raise ValueError(f"Unexpected published turn at {key}")
        node = current
    elif key in base:
        raise ValueError(f"Duplicate reader ID {key}")
    return Point(key, route.label, family(route.board), node, bool(existing))


def _flop_sources(base, paths, read, first, second):
    """Verify both street openings once, including the preceding OOP check."""
    choices = {}
    previous, prior = None, 1
    for key in (first, second):
        node = base[key]
        raw = read(node)
        bets, check = _candidates(base, paths, key, raw, previous, prior)
        _physical(raw)
        verify_deal(node, raw)
        for bet in bets:
            choices[bet.node["line"][1]] = bet, raw
        previous, prior = raw, prior * check
    return choices, previous, prior


def _verify_turn(point, raw, origin, code, projected):
    previous = origin if point.node["line"][2] else None
    node = verify_point(point, raw, previous=previous)
    _verify_menu(node, raw)
    _physical(raw)
    actual = _ranges(raw, node["board"])
    # Check total discarded mass on the turn too. Same-street nonzero
    # weights have already passed verify_point's stricter per-combo test.
    _verify_crossing(projected, actual, origin=origin, code=code)
    _weights(raw)
    verify_deal(node, raw)
    return node, actual


def _index(base, published):
    if base.keys() & published.keys():
        raise ValueError("Duplicate published turn IDs")
    base = base | published
    for key, node in base.items():
        if not node["board"]:
            continue
        parent = base[node["parent"]]
        if any(node[k] != parent[k] for k in ("gametype", "depth", "mode")):
            raise ValueError(f"Wrong source tree at {key}")
    return base, _source_ids(base), dict(opening_pairs(base))


def scan(
    base,
    read,
    *,
    published=None,
    fetch=None,
    persist=None,
    reject=None,
    **filters,
):
    """Validate dependencies even when the first turn decision already exists."""
    published = published or {}
    base, paths, pairs = _index(base, published)
    states, nodes = [], {}
    groups = defaultdict(list)
    for route in routes(**filters):
        groups[route.label + "-" + route.board].append(route)

    def load(point, origin, code, weight, unavailable=""):
        key, node = point.key, point.node
        actor = node["actor"]
        projected = _ranges(origin, node["board"], code) if origin else {}
        block = unavailable or _availability(projected, actor)
        try:
            raw = read(node)
            status = "published" if point.published else "cached"
        except FileNotFoundError:
            if point.published:
                raise ValueError(f"Missing published cache entry: {key}") from None
            if block or not fetch:
                states.append(
                    State(key, actor, block or "missing", weight, _boundary(projected))
                )
                return None
            raw = fetch(point)
            status = "fetched"
        try:
            if block:
                raise ValueError(f"Unavailable prior action ({block})")
            verified, actual = _verify_turn(point, raw, origin, code, projected)
        except (
            KeyError,
            ValueError,
            IndexError,
            TypeError,
            AttributeError,
            InvalidOperation,
        ) as exc:
            if status == "fetched" and reject:
                reject(point, exc)
            raise ValueError(f"Rejected turn {key}: {exc}") from exc
        if status == "fetched":
            persist(point, raw, verified)
        if not point.published or key in published:
            nodes[key] = verified
        states.append(State(key, actor, status, weight, _boundary(actual)))
        return raw

    for first, selected in groups.items():
        second = pairs.get(first)
        if not second or base[first]["board"] != selected[0].board:
            raise ValueError(f"Missing public flop pair at {first}")
        oop, ip = base[first]["actor"], base[second]["actor"]
        choices, checked, xx = _flop_sources(base, paths, read, first, second)
        for route in selected:
            before, _, last = route.flop.rpartition("-")
            parent_id, origin, weight = second, checked, xx
            if last == "C":
                if before not in choices:
                    raise ValueError(f"No exact flop wager at {first} {before}")
                price, bettor = choices[before]
                if not price.published:
                    key = price.node["parent"] + "=" + price.code
                    states.append(
                        State(key, price.node["actor"], "needs-price", price.weight)
                    )
                    continue
                parent_id, origin = price.key, read(price.node)
                verify_reply(price, origin, bettor)
                _physical(origin)
                weight = price.weight * _weights(origin)["C"][0]
            root = _turn_point(
                base, paths, route, parent_id, base[parent_id], oop, ip, False
            )
            after = _turn_point(base, paths, route, root.key, root.node, oop, ip, True)
            current = load(
                root, origin, last, weight, "unreachable" if weight <= 0 else ""
            )
            load(after, current, "X", weight, "conditional" if current is None else "")
    return states, nodes
