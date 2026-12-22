"""Prove both turn decisions from the exact published flop action and ranges."""

from collections import defaultdict
from dataclasses import dataclass, replace
from decimal import InvalidOperation
from math import nextafter

from src.solver.strategy import _COMBO_INDEX, _get_board_cards
from src.study.deals import _point as verify_deal
from src.study.equity import DISPLAY_REACH, _legal_combos
from src.study.family_points import (
    TURN_ZERO_REACH,
    Point,
    _action,
    verify_point,
    verify_turn_drift,
)
from src.study.flops import family
from src.study.priced_replies import (
    _behind,
    _candidates,
    _investments,
    _money,
    _path,
    _source_ids,
    _verify_menu,
    _wagers,
    _weights,
    opening_pairs,
    verify_reply,
)
from src.study.turn_routes import Route, routes, valid_flop


@dataclass(frozen=True)
class State:
    key: str
    actor: str
    status: str
    flop_weight: float
    route: Route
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


# Only use suit changes reproduced across both complete ranges. Each
# permutation fixes the flop as an unordered set and maps every card,
# including the newly blocked turn card, in the same direction.
_TURN_SWAPS = {
    "Ks7s2s9c": ("hdcs", "dhcs"),  # AcTs at 30bb, Qh7d at 50bb
    "Ks7s2s7c": ("hdcs", "dhcs"),
    "Ah6d4h6c": ("sdhc",),  # Qh9c becomes Qh9s
    "Ah6d4h9c": ("sdhc",),  # exclude 9s before changing suits
    "KhKdKc9c": ("hdcs",),  # 8h8s becomes 8c8s
    "9h7h3d9c": ("sdhc",),  # KdKc becomes KdKs
}


def _same_deal(origin, code, current, turn, wager):
    board = origin["game"]["board"]
    rounded = origin["game"]["active_position"] if code == "C" else None
    # KKK, 30bb, BTN 1.9bb called. All 719 BB weights are exact. Of
    # 515 BTN hands, 22 use the unrounded wager share on the turn, e.g.
    # TdTc becomes TdTh at 509/1001 instead of .508 after c/h exchange.
    if board + turn == "KhKdKc9c" and rounded == "BB":
        rounded = "BTN"
    for order in _TURN_SWAPS.get(board + turn, ()):
        inverse = str.maketrans(order, "cdhs")
        prior = board + turn.translate(inverse)
        expected = _ranges(origin, prior, code)
        source = _ranges(wager, prior) if wager and rounded else {}
        if expected.keys() == current.keys() and _same_ranges(
            expected, current, str.maketrans("cdhs", order), rounded, source
        ):
            return True
    return False


def _reproduced_bet(before, after, reach):
    # In the 30bb 973 call, seven of 537 BTN weights are rounded on
    # the flop but retain the proportion out of 1001 on the turn.
    if abs(before - after) <= 1e-12:
        return True
    if not reach:
        return False
    fraction = after / reach
    return (
        0 < fraction <= 1
        and abs(fraction - round(fraction * 1001) / 1001) <= 1e-7
        and abs(before / reach - round(fraction, 3)) <= 1e-7
    )


def _same_ranges(expected, current, swap, rounded, source):
    for seat, hands in expected.items():
        renamed = {}
        after = {frozenset((k[:2], k[2:])): v for k, v in current[seat].items()}
        for h, weight in hands.items():
            pair = frozenset((h[:2].translate(swap), h[2:].translate(swap)))
            renamed[pair] = weight
            if seat != rounded:
                reach = source.get(seat, {}).get(h)
                if pair not in after or not _reproduced_bet(weight, after[pair], reach):
                    return False
        try:
            _verify_weights(seat, renamed, after)
        except ValueError:
            return False
    return True


def _verify_crossing(
    expected, current, *, origin=None, code=None, turn=None, wager=None
):
    if origin and turn and _same_deal(origin, code, current, turn, wager):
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
    verify_turn_drift(seat, before.values(), deltas)


def _turn_point(base, paths, route, parent_id, previous, oop, ip, checked):
    pre = previous["line"][0]
    board = route.board + route.turn
    # A caller facing a check-raise has already invested the original bet.
    own, paid = _investments(previous, _behind(previous))
    node = {k: previous[k] for k in ("mode", "gametype", "depth")}
    node.update(
        board=board,
        street="turn",
        parent=parent_id,
        actor=ip if checked else oop,
        pot=float(_money(previous["pot"]) + paid - own),
        line=[pre, route.flop, "X" if checked else ""],
        equity={oop: None, ip: None},
    )
    existing = paths.get(_path(node))
    key = existing or parent_id + (
        "-X" if checked else f"-{route.flop[-1]}-{route.turn}"
    )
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


def _resolve_calls(base, paths, first, choices, selected, read):
    """Compare complete paths, including OOP's prior check and the caller's blockers."""
    ranked = any(r.flop is None for r in selected)
    exact = {r.flop[:-2] for r in selected if r.flop and r.flop != "X-X"}
    raised = defaultdict(set)
    for line in exact:
        if line.count("R") == 2:
            raised[line.rpartition("-")[0]].add(line)
    calls, pending = {}, {}

    def resolve(price, bettor):
        line = price.node["line"][1]
        if not price.published:
            pending[line] = price
            return
        raw = read(price.node)
        verify_reply(price, raw, bettor)
        _physical(raw)
        calls[line] = price.key, raw, price.weight * _weights(raw)["C"][0], bettor

    for line, (price, bettor) in choices.items():
        if price.code != "RAI" and (ranked or line in exact or line in raised):
            resolve(price, bettor)
    if ranked:
        # Resolve the winner once per flop, before applying any turn blocker.
        best = max(calls, key=lambda line: calls[line][2], default=None)
        if best is None or calls[best][2] <= 0:
            raise ValueError(f"No reachable published non-all-in flop call at {first}")
        resolved = {}
        for route, requested in selected.items():
            if route.flop is None:
                route = replace(route, flop=best + "-C")
            resolved[route] = requested or resolved.get(route, False)
        selected = resolved
    # Keep the historical ranking limited to calls of opening bets. A
    # check-raise is requested by its exact price after a verified bet.
    for line, targets in raised.items():
        if line in pending:
            pending.update(dict.fromkeys(targets, pending[line]))
        elif line in calls:
            key, raw, _, _ = calls[line]
            prices, _ = _wagers(
                base, paths, key, base[key], raw, choices[line][0].weight
            )
            for price in prices:
                if price.node["line"][1] in targets:
                    resolve(price, raw)
    unknown = exact - calls.keys() - pending.keys()
    if unknown:
        raise ValueError(f"No exact flop wager at {first}: {sorted(unknown)}")
    return selected, calls, pending


def _verify_turn(point, raw, origin, code, projected, wager):
    previous = origin if point.node["line"][2] else None
    node = verify_point(point, raw, previous=previous)
    _verify_menu(node, raw)
    _physical(raw)
    actual = _ranges(raw, node["board"])
    # Check total discarded mass on the turn too. Same-street nonzero
    # weights have already passed verify_point's stricter per-combo test.
    # The off-suit exchange happens at the street boundary only. The
    # checked-to response must still reproduce this exact turn's ranges.
    board = node["board"][:6]
    flop = node["line"][1]
    reviewed = (
        not node["line"][2]
        and flop.count("R") < 2
        and (
            (
                board == "Ks7s2s"
                and Route(point.label, board, flop) in routes(tiers=["kings"])
            )
            or (
                point.label == "c30-BTN"
                and (
                    board in ("Ah6d4h", "9h7h3d")
                    or (board == "KhKdKc" and flop in ("X-X", "X-R1.9-C"))
                )
            )
        )
    )
    _verify_crossing(
        projected,
        actual,
        origin=origin if reviewed else None,
        code=code,
        turn=node["board"][6:],
        wager=wager if node["board"] == "9h7h3d9c" else None,
    )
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


def _published_routes(published, paths):
    """Rebuild saved histories even if a different price now wins or the slug is old."""
    for key, node in published.items():
        pre, flop, action = node["line"]
        board = node["board"][:6]
        first = paths.get(_path(node | {"board": board, "line": [pre, "", ""]}))
        if (
            not first
            or node["street"] != "turn"
            or action not in ("", "X")
            or not first.endswith("-" + board)
            or not valid_flop(flop)
        ):
            raise ValueError(f"Unknown published turn history at {key}")
        yield Route(first.removesuffix("-" + board), board, flop, node["board"][6:])


def _groups(filters, published, paths):
    # Selected routes can gain a new child. Outside the filters only replay
    # published decisions, even when a sibling is already in the local cache.
    groups = defaultdict(dict)
    for route in routes(**filters):
        groups[route.label, route.board][route] = True
    for route in _published_routes(published, paths):
        groups[route.label, route.board].setdefault(route, False)
    return groups


def scan(
    base,
    read,
    *,
    published=None,
    replay_published=False,
    fetch=None,
    persist=None,
    reject=None,
    **filters,
):
    """Validate dependencies even when the first turn decision already exists."""
    published = published or {}
    base, paths, pairs = _index(base, published)
    states, nodes = [], {}
    groups = _groups(filters, published if replay_published else {}, paths)

    def load(route, point, origin, code, weight, unavailable="", wager=None):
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
                    State(
                        key,
                        actor,
                        block or "missing",
                        weight,
                        route,
                        _boundary(projected),
                    )
                )
                return None
            raw = fetch(point)
            status = "fetched"
        try:
            if block:
                raise ValueError(f"Unavailable prior action ({block})")
            verified, actual = _verify_turn(point, raw, origin, code, projected, wager)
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
        states.append(State(key, actor, status, weight, route, _boundary(actual)))
        return raw

    for (label, board), selected in groups.items():
        first = f"{label}-{board}"
        second = pairs.get(first)
        if not second or base[first]["board"] != board:
            raise ValueError(f"Missing public flop pair at {first}")
        oop, ip = base[first]["actor"], base[second]["actor"]
        choices, checked, xx = _flop_sources(base, paths, read, first, second)
        resolved, calls, pending = _resolve_calls(
            base, paths, first, choices, selected, read
        )
        for route, requested in resolved.items():
            before, _, last = route.flop.rpartition("-")
            parent_id, origin, weight, wager = second, checked, xx, None
            if last == "C":
                if before in pending:
                    price = pending[before]
                    key = price.node["parent"] + "=" + price.code
                    states.append(
                        State(
                            key, price.node["actor"], "needs-price", price.weight, route
                        )
                    )
                    continue
                parent_id, origin, weight, wager = calls[before]
            root = _turn_point(
                base, paths, route, parent_id, base[parent_id], oop, ip, False
            )
            after = _turn_point(base, paths, route, root.key, root.node, oop, ip, True)
            current = load(
                route,
                root,
                origin,
                last,
                weight,
                "unreachable" if weight <= 0 else "",
                wager=wager,
            )
            if requested or after.published:
                load(
                    route,
                    after,
                    current,
                    "X",
                    weight,
                    "conditional" if current is None else "",
                )
    return states, nodes
