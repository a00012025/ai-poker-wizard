"""Prove both turn decisions from the exact published flop action and ranges."""

import re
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

_LEGACY = ("first", "core", "kings")
TIERS = (*_LEGACY, "families", "compare", "check-raise")
# Teaching contrasts to 9c, in study order. Hold the complete flop history
# fixed for each card. These are examples, not weighted texture averages.
COMPARISONS = {
    "Ad6s2h": ("6c", "Kd", "4h"),  # paired middle, high card, wheel completer
    "7d6c5c": ("Kd", "2h", "7s", "Ac"),  # overcard, low, pair, flush without the 9
    "Ks7d2h": ("7c", "Ac"),
    "Ks7s2s": ("As", "7c"),  # four spades vs paired flop
    "KhKdKc": ("Ks", "Ah"),
    "QhQd6h": ("6d", "Ah"),
    "Jh8h8d": ("Jc", "Ah"),
    "Th8d7c": ("8c", "Ac"),  # pair the middle card vs an overcard
    "Jh9d7c": ("8d", "Ac"),
    "KhTd5h": ("2h", "As"),
    "Ah6d4h": ("2h", "6c"),
    "Jd5h3h": ("Kh", "2c"),
    "9h7h3d": ("2h", "Ts"),
}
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
# Same rainbow K72 and turn as the BTN depth comparisons. The last two
# routes are SB limp/call vs BB iso and HJ call vs BTN 3-bet.
_CHECK_RAISES = {
    "c20-BTN": "X-R1.1-R3.65-C",
    "c30-BTN": "X-R1.15-R3.8-C",
    "c50-BTN": "X-R1.2-R4-C",
    "c30-LJ": "X-R1.15-R3.8-C",
    "iso": "X-R2-R5.95-C",
    "hj3": "X-R3.8-R11.3-C",
}


@dataclass(frozen=True)
class Route:
    label: str
    board: str
    flop: str | None  # None defers the most likely called bet to verified raw data.
    turn: str = "9c"


def _legacy_routes():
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


def _planned(tiers, turns, flop_actions):
    for tier, route in _legacy_routes():
        if tier in tiers:
            yield route
    if "check-raise" in tiers:
        for label, line in _CHECK_RAISES.items():
            for card in turns or ("9c",):
                yield Route(label, "Ks7d2h", line, card)
    if not tiers.intersection(("families", "compare")):
        return
    for label in sorted(_CORE, key=lambda key: key != "c30-BTN"):
        for board, contrasts in COMPARISONS.items():
            cards = []
            if "families" in tiers:
                cards.extend(turns or ("9c",))
            if "compare" in tiers and label == "c30-BTN":
                cards.extend(turns or contrasts)
            for card in cards:
                for line in flop_actions or ("X-X", None):
                    yield Route(label, board, line, card)


def _valid_flop(line):
    price = r"R[0-9]+(?:\.[0-9]+)?"
    return line == "X-X" or bool(re.fullmatch(rf"(?:X-(?:{price}-)?)?{price}-C", line))


def routes(*, tiers=(), lines=(), boards=(), branch=None, turns=(), flop_actions=()):
    """Default to the reviewed historical waves. Extra cards require an explicit tier."""
    tiers = set(tiers or _LEGACY)
    if (
        tiers - set(TIERS)
        or set(lines) - _CORE.keys()
        or set(boards) - COMPARISONS.keys()
        or branch not in (None, "call", "xx")
        or ((turns or flop_actions) and tiers.intersection(_LEGACY))
        or (flop_actions and "check-raise" in tiers)
        or any(not re.fullmatch("[AKQJT2-9][cdhs]", card) for card in turns)
        or any(not _valid_flop(line) for line in flop_actions)
        or any(branch and (branch == "xx") != (line == "X-X") for line in flop_actions)
    ):
        raise ValueError("Unknown or incompatible turn follow-up selector")
    selected = dict.fromkeys(
        r
        for r in _planned(tiers, turns, flop_actions)
        if (not lines or r.label in lines)
        and (not boards or r.board in boards)
        and (not branch or (branch == "xx") == (r.flop == "X-X"))
    )
    if not selected:
        raise ValueError("No matching turn follow-ups")
    for r in selected:
        if r.turn in r.board:
            raise ValueError(f"Blocked turn {r.turn} on {r.board}")
    return list(selected)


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
            or board not in COMPARISONS
            or not _valid_flop(flop)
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
