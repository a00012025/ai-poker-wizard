"""Same-street responses to actual HU ChipEV bets, without interpolating prices."""

import re
from collections import defaultdict
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation
from math import fsum, isclose

from src.hands.position_constants import POSITION_ORDER
from src.study.deals import _point as verify_deal
from src.study.equity import DISPLAY_REACH, _legal_combos, _solution
from src.study.family_points import POSTFLOP_ORDER, Point, _line, verify_point
from src.study.flops import family

# One main price for each of the six depth lessons, at each depth. In six
# cases the featured physical hand uses a different price often enough to study.
_LESSONS = {
    f"c{depth}-BTN-{board}" + ("" if board == "7d6c5c" else "-X")
    for depth in (20, 30, 50)
    for board in ("Ah6d4h", "Jh8h8d", "Ks7s2s", "Jh9d7c", "Jd5h3h", "7d6c5c")
}
_ALSO = {
    "c20-BTN-7d6c5c": "RAI",
    "c20-BTN-Jh8h8d-X": "R1.8",
    "c30-BTN-Ah6d4h-X": "R4.75",
    "c50-BTN-Ah6d4h-X": "R2",
    "c20-BTN-Jh9d7c-X": "R3",
    "c30-BTN-Jh9d7c-X": "R1.9",
}
TIERS = ("lessons", "high", "mid", "rare", "cross", "alternate")


@dataclass(frozen=True)
class Reply(Point):
    code: str
    tier: str
    primary: bool
    weight: float
    thin: str
    parent: dict


def _path(node):
    return (node["gametype"], node["depth"], node["board"], *node["line"])


def _source_ids(base):
    index = {}
    for key, node in base.items():
        if not node["board"]:
            continue
        path = _path(node)
        if path in index:
            raise ValueError(f"Duplicate solver path: {key} and {index[path]}")
        index[path] = key
    return index


def _turn_origin(root, base):
    """Check the public link only. A turn's own raw ranges start its replay."""
    previous = base.get(root["parent"])
    if not previous:
        raise ValueError(f"Missing turn origin at {root['parent']}")
    pre, flop, _ = root["line"]
    before, _, last = flop.rpartition("-")
    if (
        previous["board"] != root["board"][:6]
        or previous["line"] != [pre, before, ""]
        or previous["street"] != "flop"
        or any(root[k] != previous[k] for k in ("mode", "gametype", "depth"))
        or previous["equity"].keys() != root["equity"].keys()
        or (flop != "X-X" and (not before or last != "C"))
        or not any(
            a["code"] == last and not a["jam"] and a["freq"] > 0
            for a in previous["actions"]
        )
    ):
        raise ValueError(f"Different turn origin at {root['parent']}")


def opening_pairs(base, *, origins=None):
    """Keep both decisions at the start of each actual street, never a prior raise."""
    history = base | origins if origins else base
    after = {}
    roots = []
    for key, node in base.items():
        board = node["board"]
        if not board:
            continue
        if (
            node["mode"] != "ChipEV"
            or len(node["equity"]) != 2
            or node["street"] not in ("flop", "turn")
            or len(board) != (6 if node["street"] == "flop" else 8)
            or not re.fullmatch(r"(?:[AKQJT2-9][cdhs])+", board)
            or len(set(re.findall("..", board))) * 2 != len(board)
            or (len(board) == 6 and node["line"][2])
        ):
            raise ValueError(f"Invalid heads-up street at {key}")
        actions = node["line"][1 if node["street"] == "flop" else 2]
        if actions not in ("", "X"):
            continue
        oop, ip = sorted(node["equity"], key=POSTFLOP_ORDER.index)
        if not actions:
            if node["actor"] != oop:
                raise ValueError(f"Wrong first seat at {key}")
            if len(board) == 6:
                _line(node, base)
            else:
                _turn_origin(node, history)
            roots.append(key)
            continue
        first = base[node["parent"]]
        expected = list(first["line"])
        expected[1 if len(board) == 6 else 2] = "X"
        if (
            node["actor"] != ip
            or node["line"] != expected
            or node["parent"] in after
            or first["equity"].keys() != node["equity"].keys()
            or any(first[k] != node[k] for k in ("board", "gametype", "depth", "pot"))
        ):
            raise ValueError(f"Different prior check at {key}")
        after[node["parent"]] = key
    if after.keys() - set(roots):
        raise ValueError("Check without an opening decision")
    return [(key, after.get(key)) for key in roots]


def _money(value):
    amount = Decimal(str(value))
    if not amount.is_finite() or amount < 0:
        raise ValueError("Invalid bet amount")
    return amount


def _behind(node):
    # Raises name the total for that street. Completing the small blind costs 1bb in total.
    pre, flop, _ = node["line"]

    def invested(actions, default):
        for action in reversed(actions.split("-")):
            if action.startswith("R"):
                return _money(action[1:])
        return default

    behind = _money(node["depth"]) - invested(pre, 1)
    if node["street"] == "turn":
        behind -= invested(flop, 0)
    if behind <= 0:
        raise ValueError("Street begins with no remaining stack")
    return behind


def _street_line(node):
    return node["line"][1 if node["street"] == "flop" else 2]


def _raise_size(code, stack, target):
    if not re.fullmatch(r"R(?:AI|[0-9]+(?:\.[0-9]+)?)", code):
        raise ValueError("Invalid raise code")
    amount = stack if code == "RAI" else _money(code[1:])
    if not target < amount <= stack or (amount == stack) != (code == "RAI"):
        raise ValueError("Unexpected raise size")
    return amount


def _investments(node, stack):
    """Current actor then opponent. A raise replaces that player's street total."""
    own = other = Decimal(0)
    line = _street_line(node)
    if line not in ("", "X"):
        for code in line.removeprefix("X-").split("-"):
            own, other = other, _raise_size(code, stack, other)
    return own, other


def _verify_table(node, raw):
    game = raw["game"]
    street = game["current_street"]
    stack = _behind(node)
    own, paid = _investments(node, stack)
    pot = _money(node["pot"])
    seats = {p["position"]: p for p in game["players"]}
    if (
        seats.keys() != set(POSITION_ORDER)
        or _money(street["end_pot"]) != pot
        or _money(street["start_pot"]) != pot - own - paid
    ):
        raise ValueError("Mismatched seats or pot")
    for pos in node["equity"]:
        seat = seats[pos]
        amount = own if pos == node["actor"] else paid
        if (
            _money(seat["chips_on_table"]) != amount
            or _money(seat["current_stack"]) != stack - amount
        ):
            raise ValueError(f"Incorrect investment at {pos}")
    return stack, paid


def _verify_menu(node, raw):
    stack, paid = _verify_table(node, raw)
    seat = node["actor"]
    oop, ip = sorted(node["equity"], key=POSTFLOP_ORDER.index)
    other = ip if seat == oop else oop
    codes = set()
    for row in raw["action_solutions"]:
        a = row["action"]
        code = a["code"]
        amount = _money(a["betsize"])
        codes.add(code)
        if code.startswith("R"):
            price = _raise_size(code, stack, paid)
            kind = "RAISE"
        elif code in ("F", "C", "X"):
            price = paid if code == "C" else 0
            kind = {"F": "FOLD", "C": "CALL", "X": "CHECK"}[code]
        else:
            raise ValueError("Unknown solver action")
        showdown = paid == stack and code == "C"
        advances = (code == "C" and not showdown) or (code == "X" and seat == ip)
        next_seat = None if paid == stack else oop if advances else other
        if (
            a["position"] != seat
            or a["next_position"] != next_seat
            or a["type"] != kind
            or price != amount
            or a["allin"] is not (amount == stack)
            or a["next_street"] is not advances
            or a["is_showdown"] is not showdown
            or a["is_hand_end"] is not (showdown or code == "F")
        ):
            raise ValueError(f"Inconsistent action metadata for {code}")
    if (codes & {"F", "C", "X"}) != ({"F", "C"} if paid else {"X"}):
        raise ValueError("Wrong response menu")


def _weights(raw):
    """Solver frequencies use one seat. Actual branch weights remove card conflicts."""
    seat = raw["game"]["active_position"]
    board = raw["game"]["board"]
    acting, opposing = sorted(
        raw["players_info"], key=lambda p: p["player"]["position"] != seat
    )
    rows = list(_legal_combos(acting, board))
    against = {c: w for _, c, w, _ in _legal_combos(opposing, board)}
    total = fsum(against.values())
    per_card = defaultdict(float)
    for c, w in against.items():
        per_card[c[:2]] += w
        per_card[c[2:]] += w
    masses = []
    for i, c, w, _ in rows:
        live = total - per_card[c[:2]] - per_card[c[2:]] + against.get(c, 0)
        if live < 1e-10:
            # Near total removal, subtraction alone can turn zero into a tiny positive.
            live = fsum(
                v for h, v in against.items() if c[:2] not in h and c[2:] not in h
            )
        masses.append((i, w, w * live))
    denominator = fsum(m for _, _, m in masses)
    single = fsum(w for _, w, _ in masses)
    if denominator <= 0:
        raise ValueError("No compatible hands")
    visible = any(w >= DISPLAY_REACH for w in against.values())
    weights = {}
    for row in raw["action_solutions"]:
        f = row["strategy"]
        weight = fsum(m * f[i] for i, _, m in masses) / denominator
        own = fsum(w * f[i] for i, w, _ in masses) / single
        total_freq = row["total_frequency"]
        if not isclose(own, total_freq, abs_tol=1e-6) or (own > 0) != (total_freq > 0):
            raise ValueError("Incorrect solver frequency")
        shown = any(m > 0 and w * f[i] >= DISPLAY_REACH for i, w, m in masses)
        thin = "responder" if not visible else "bettor" if not shown else ""
        weights[row["action"]["code"]] = (weight, thin)
    return weights


def _bet_line(parent, code):
    street = 1 if parent["street"] == "flop" else 2
    line = list(parent["line"])
    line[street] = "-".join(filter(None, (line[street], code)))
    return line


def _quote(base, paths, parent_id, parent, wager, tier, primary, weight, thin):
    code = wager["code"]
    own, _ = _investments(parent, _behind(parent))
    node = {
        field: parent[field]
        for field in ("mode", "gametype", "depth", "board", "street")
    }
    node.update(
        parent=parent_id,
        actor=wager["next_position"],
        line=_bet_line(parent, code),
        pot=float(_money(parent["pot"]) + _money(wager["betsize"]) - own),
        equity=dict.fromkeys(parent["equity"]),
    )
    existing = paths.get(_path(node))
    key = existing or f"{parent_id}-vs-{code.replace('.', 'p')}"
    if existing:
        if (
            any(
                base[key][field] != value
                for field, value in node.items()
                if field != "equity"
            )
            or base[key]["equity"].keys() != node["equity"].keys()
        ):
            raise ValueError(f"Wrong parent for {key}")
        node = base[key]
    elif key in base:
        raise ValueError(f"Duplicate reader ID {key}")
    return Reply(
        key,
        parent_id,
        family(parent["board"][:6]),
        node,
        bool(existing),
        code,
        tier,
        primary,
        weight,
        thin,
        parent,
    )


def _wagers(base, paths, key, node, raw, prior):
    weights = _weights(raw)
    bets = [
        a
        for a in raw["action_solutions"]
        if a["action"]["code"].startswith("R") and weights[a["action"]["code"]][0] > 0
    ]
    check = weights["X"][0] if "X" in weights else None
    if not bets:
        return [], check
    main = max(bets, key=lambda a: a["total_frequency"])
    joint = max(bets, key=lambda a: weights[a["action"]["code"]][0])
    entries = []
    for row in bets:
        price = row["action"]
        code = price["code"]
        conditional, thin = weights[code]
        weight = prior * conditional
        if check is None:
            tier = "raise"
        elif (key in _LESSONS and row is main) or _ALSO.get(key) == code:
            tier = "lessons"
        elif row is main:
            tier = "high" if weight >= 0.05 else "mid" if weight >= 0.01 else "rare"
        elif row is joint:
            tier = "cross"
        else:
            tier = "alternate"
        entries.append(
            _quote(base, paths, key, node, price, tier, row is main, weight, thin)
        )
    return entries, check


def _candidates(base, paths, key, raw, previous, prior):
    node = base[key]
    point = Point(key, key, family(node["board"][:6]), node, True)
    verify_point(point, raw, previous=previous)
    _verify_menu(node, raw)
    return _wagers(base, paths, key, node, raw, prior)


def _has_cached_price(node, cached):
    return cached and any(
        cached(dict(node, line=_bet_line(node, a["code"])))
        for a in node["actions"]
        if a["code"].startswith("R")
    )


def _turn_sources(base, turns, needed, expand, cached):
    """Opt in to follow-ups, but always replay their saved or cached responses."""
    if base.keys() & turns.keys():
        raise ValueError("Duplicate turn IDs")
    if expand:
        return base | turns
    # Rebuilding old flop prices must still work without the downstream turn
    # caches. Probe only the file names of potential same-street responses.
    selected = turns.keys() & needed
    for key, node in turns.items():
        if _has_cached_price(node, cached):
            selected.add(key)
        if key in selected and node["line"][2] == "X":
            selected.add(node["parent"])
    return base | {k: n for k, n in turns.items() if k in selected}


def _raise_parents(sources, required, cached):
    """Trace only named raises and replays back to the original betting decision."""
    pending = required & sources.keys()
    if cached:
        pending.update(
            k
            for k, n in sources.items()
            if n["board"] and "R" in _street_line(n) and _has_cached_price(n, cached)
        )
    parents = set()
    while pending:
        key = pending.pop()
        node = sources[key]
        if key in parents or not node["board"] or "R" not in _street_line(node):
            continue
        parents.add(key)
        if node["parent"] not in sources:
            raise ValueError(f"Missing prior wager at {key}")
        pending.add(node["parent"])
    return parents


def _walk_prices(base, paths, sources, parents, choices, previous, read):
    """A published response is usable as an aggressor only after full replay."""
    for bet in choices:
        yield bet
        key = bet.key
        if key not in parents:
            continue
        parents.remove(key)
        node = sources[key]
        try:
            raw = read(node)
        except FileNotFoundError:
            raise ValueError(f"Missing published cache entry: {key}") from None
        if verify_reply(bet, raw, previous) != node:
            raise ValueError(f"Published response changed at {key}")
        raises, _ = _wagers(base, paths, key, node, raw, bet.weight)
        yield from _walk_prices(base, paths, sources, parents, raises, raw, read)


def reply_plan(
    base,
    read,
    *,
    street=None,
    tiers=(),
    prices=(),
    include_cached=None,
    min_weight=0.0,
    turns=None,
    published=None,
):
    """Scope new prices separately from mandatory replays of prior responses."""
    wanted = set(prices)
    if set(tiers) - set(TIERS) or street not in (None, "flop", "turn"):
        raise ValueError("Unknown tier or street")
    if not 0 <= min_weight <= 1:
        raise ValueError("Expected a joint weight between 0 and 1")
    published = published or {}
    replay = {n.get("parent") for n in published.values()}
    keys = {price.partition("=")[0] for price in wanted}
    limited = bool(tiers or prices)
    if "lessons" in tiers:
        keys.update(_LESSONS)
    restrict = limited and not (set(tiers) - {"lessons"})
    if turns:
        expand = street == "turn" or (not street and "alternate" in tiers)
        base = _turn_sources(base, turns, keys | replay, expand, include_cached)
    sources = base | published
    if published.keys() & base.keys() or replay - sources.keys():
        raise ValueError("Duplicate response IDs or missing published parent")
    parents = _raise_parents(sources, keys | replay, include_cached)
    replay.update(sources[k]["parent"] for k in parents)
    paths = _source_ids(base)
    selected, closed = [], []
    for root, checked in opening_pairs(base, origins=published):
        active = {
            k
            for k in (root, checked)
            if k
            and (not street or base[k]["street"] == street)
            and (not restrict or k in keys)
        }
        if not active and root not in replay and checked not in replay:
            continue
        previous, prior = None, 1
        for key in (root, checked):
            if not key or (key == checked and key not in active and key not in replay):
                continue
            raw = read(base[key])
            try:
                choices, prior = _candidates(base, paths, key, raw, previous, prior)
            except (
                KeyError,
                ValueError,
                TypeError,
                IndexError,
                AttributeError,
                InvalidOperation,
            ) as exc:
                raise ValueError(f"Invalid wager parent {key}: {exc}") from exc
            previous = raw
            if not choices and key in active:
                closed.append(key)
            for p in _walk_prices(base, paths, sources, parents, choices, raw, read):
                opening = p.tier != "raise"
                if opening and key not in active and p.key not in published:
                    continue
                exact = p.label + "=" + p.code
                pinned = exact in wanted and (not street or street == p.node["street"])
                if pinned:
                    wanted.remove(exact)
                eligible = opening and (
                    p.tier in tiers
                    or ("alternate" in tiers and not p.primary)
                    or (not limited and p.tier != "alternate")
                )
                if (
                    pinned
                    or p.key in published
                    or (eligible and (p.published or p.weight >= min_weight))
                    or (include_cached and not p.published and include_cached(p.node))
                ):
                    selected.append((not pinned, p))
    if parents:
        raise ValueError(f"Unreplayable raise parents: {sorted(parents)}")
    if wanted:
        raise ValueError(f"Unknown or unreachable price: {sorted(wanted)}")
    selected.sort(
        key=lambda item: (
            item[0],
            (*TIERS, "raise").index(item[1].tier),
            -item[1].weight,
            item[1].key,
        )
    )
    return [p for _, p in selected], closed


def verify_reply(quote, raw, previous):
    """No substitutions. Challenge both the preceding price and the actual raw response."""
    try:
        # A low-mass bettor is the non-acting seat. The equity reader can
        # retain that seat's unrounded reaches, but the responding seat
        # needs at least one visible decision to teach.
        if quote.thin and quote.thin != "bettor":
            raise ValueError(f"No visible {quote.thin} combinations")
        _solution(quote.parent, lambda **_: previous)
        _verify_menu(quote.parent, previous)
        node = verify_point(quote, raw, previous=previous)
        _verify_menu(node, raw)
        _weights(raw)
        verify_deal(node, raw)
        return node
    except (
        KeyError,
        ValueError,
        TypeError,
        IndexError,
        AttributeError,
        InvalidOperation,
    ) as exc:
        raise ValueError(f"Rejected priced reply {quote.key}: {exc}") from exc
